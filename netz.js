// Verbindung der Handys über einen öffentlichen Vermittlungsserver (MQTT über WebSocket).
// Übertragen werden nur Spielernamen, Antworten und der Spielstand.
const SERVER=window.TEST_SERVER||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];

function verbinde(nr,optionen){
  return new Promise((ok,nein)=>{
    const c=mqtt.connect(SERVER[nr],{connectTimeout:8000,reconnectPeriod:2000,keepalive:30,...optionen});
    const uhr=setTimeout(()=>{c.end(true);nein(new Error('keine Verbindung'))},9000);
    c.once('connect',()=>{clearTimeout(uhr);ok(c)});
  });
}
const lies=b=>{try{const m=JSON.parse(b.toString());return m&&typeof m==='object'?m:null}catch(e){return null}};

export async function gastgeberNetz(raum,beiNachricht){
  const basis=`ratefiguren/${raum}`;
  for(let nr=0;nr<SERVER.length;nr++){
    let c;try{c=await verbinde(nr)}catch(e){continue}
    c.on('message',(thema,b)=>{const m=lies(b);if(m)beiNachricht(thema.split('/')[3],m)});
    await c.subscribeAsync(`${basis}/an/+`,{qos:1});
    return{server:nr,send:(id,d)=>c.publish(`${basis}/von/${id}`,JSON.stringify(d),{qos:1})};
  }
  throw new Error('kein Server');
}

export async function spielerNetz(raum,id,nr,beiNachricht,beiRueckkehr){
  const basis=`ratefiguren/${raum}`,hin=`${basis}/an/${id}`;
  const c=await verbinde(SERVER[nr]?nr:0,{will:{topic:hin,payload:JSON.stringify({art:'weg'}),qos:1}});
  c.on('message',(t,b)=>{const m=lies(b);if(m)beiNachricht(m)});
  await c.subscribeAsync(`${basis}/von/${id}`,{qos:1});
  c.on('connect',beiRueckkehr); // nach kurzem Netzausfall wieder anmelden
  return{send:d=>c.publish(hin,JSON.stringify(d),{qos:1}),ende:()=>c.end(true)};
}
