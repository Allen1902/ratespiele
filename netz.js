// Verbindung der Handys über einen öffentlichen Vermittlungsserver (MQTT über WebSocket).
// Übertragen werden Spielernamen, Angaben zur Person, Antworten und der Spielstand.
// Alles ist verschlüsselt (AES-GCM). Der Schlüssel steht nur im QR-Code hinter dem #
// und wird nie an einen Server gesendet.
const SERVER=window.TEST_SERVER||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];

function verbinde(nr,optionen){
  return new Promise((ok,nein)=>{
    const c=mqtt.connect(SERVER[nr],{connectTimeout:8000,reconnectPeriod:2000,keepalive:30,...optionen});
    const uhr=setTimeout(()=>{c.end(true);nein(new Error('keine Verbindung'))},9000);
    c.once('connect',()=>{clearTimeout(uhr);ok(c)});
  });
}

export const neuerSchluessel=()=>[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('');
async function tresor(text){
  const roh=Uint8Array.from(text.match(/../g)||[],h=>parseInt(h,16));
  const k=await crypto.subtle.importKey('raw',roh,'AES-GCM',false,['encrypt','decrypt']);
  return{
    async zu(d){
      const iv=crypto.getRandomValues(new Uint8Array(12));
      const c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(JSON.stringify(d))));
      const a=new Uint8Array(12+c.length);a.set(iv);a.set(c,12);return a;
    },
    async auf(b){
      try{
        const m=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},k,b.slice(12))));
        return m&&typeof m==='object'?m:null;
      }catch(e){return null}
    },
  };
}
// Verschlüsseln dauert unterschiedlich lange, die Reihenfolge muss aber bleiben
const reihe=()=>{let r=Promise.resolve();return f=>r=r.then(f).catch(e=>console.error(e))};

export async function gastgeberNetz(raum,schluessel,beiNachricht){
  const basis=`ratefiguren/${raum}`,t=await tresor(schluessel),raus=reihe(),rein=reihe();
  for(let nr=0;nr<SERVER.length;nr++){
    let c;try{c=await verbinde(nr)}catch(e){continue}
    c.on('message',(thema,b)=>rein(async()=>{const m=await t.auf(b);if(m)beiNachricht(thema.split('/')[3],m)}));
    await c.subscribeAsync(`${basis}/an/+`,{qos:1});
    return{server:nr,send:(id,d)=>{const text=structuredClone(d);raus(async()=>c.publish(`${basis}/von/${id}`,await t.zu(text),{qos:1}))}};
  }
  throw new Error('kein Server');
}

export async function spielerNetz(raum,schluessel,id,nr,beiNachricht,beiRueckkehr){
  const basis=`ratefiguren/${raum}`,hin=`${basis}/an/${id}`,t=await tresor(schluessel),raus=reihe(),rein=reihe();
  const c=await verbinde(SERVER[nr]?nr:0,{will:{topic:hin,payload:await t.zu({art:'weg'}),qos:1}});
  c.on('message',(_,b)=>rein(async()=>{const m=await t.auf(b);if(m)beiNachricht(m)}));
  await c.subscribeAsync(`${basis}/von/${id}`,{qos:1});
  c.on('connect',beiRueckkehr); // nach kurzem Netzausfall wieder anmelden
  return{send:d=>raus(async()=>c.publish(hin,await t.zu(d),{qos:1})),ende:()=>c.end(true)};
}
