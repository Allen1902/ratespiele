import * as THREE from 'three';
import {createFiguren} from './figuren.js?v=19';
import {L,INTRO,EXTRA,GRUSS,ANSAGE,NACH} from './sprueche.js?v=14';
import PERSONEN from './personen.js';
import {passt} from './antwort.js';
import {gastgeberNetz,spielerNetz,neuerSchluessel} from './netz.js?v=14';
import {SPIELE,VARIANTEN,ANGABEN,GRUPPEN,gruppe,pruefeAngaben} from './spiele.js?v=21';
import {alarm} from './alarm.js?v=15';
import {zeigeTreffer} from './treffer.js?v=20';
import {starteNochNie} from './nochnie.js?v=22';

const $=id=>document.getElementById(id);
const zeige=id=>{['s-alter','s-start','s-lobby','s-warten','s-spiel','s-nie'].forEach(s=>$(s).hidden=s!==id);$('hostleiste').hidden=!(istHost&&(id==='s-spiel'||id==='s-nie'))};
const MAX_SPIELER=8;
const raum=new URLSearchParams(location.search).get('raum');
const STIMME={prof:'karlsson',lehr:'kerstin',gob:'quietsch'};
let istHost=false,netz,gewaehlt=SPIELE[0],ich='host',spieler=[],conns={},punktestand={},zustand=null;

// ---------- Ton (nur dort, wo er eingeschaltet ist) ----------
let ctx,quellen=[],auftrag=0,tonAn=false;const clips={};
const lade=u=>clips[u]||(clips[u]=fetch(u).then(r=>r.ok?r.json():{}).catch(()=>({})));
function stille(){auftrag++;quellen.forEach(q=>{try{q.stop()}catch(e){}});quellen=[];try{speechSynthesis.cancel()}catch(e){}}
async function sprich(z){
  stille();const geschaetzt=z.teile.reduce((s,t)=>s+t[1].split('|').pop().length*.075+.6,0);if(!tonAn)return geschaetzt;
  const meins=auftrag,v=STIMME[z.figur];
  const saetze=await lade(`voices/${v}/saetze.json?v=9`);
  const person=z.pid!=null?await lade(`voices/${v}/p${z.pid}.json`):{};
  const bufs=[];
  for(const [art,text,pause=0] of z.teile){
    const c=art==='h'?person[text]:saetze[text];
    if(c&&ctx)bufs.push([await ctx.decodeAudioData(Uint8Array.from(atob(c),x=>x.charCodeAt(0)).buffer),pause]);
    else bufs.push(text);
  }
  if(meins!==auftrag)return geschaetzt;
  let ab=ctx?ctx.currentTime+.05:0;
  for(const b of bufs){
    if(typeof b==='string'){ // eigene Personen ohne Aufnahme: Vorlesefunktion
      const u=new SpeechSynthesisUtterance(b.split('|').pop());u.lang='de-DE';try{speechSynthesis.speak(u)}catch(e){}
    }else{const [puffer,pause]=b,q=ctx.createBufferSource();q.buffer=puffer;q.connect(ctx.destination);ab+=pause;q.start(ab);quellen.push(q);ab+=puffer.duration+.15}
  }
  const sek=ctx?Math.max(0,ab-ctx.currentTime):0;
  if(sek){figuren?.talk(sek);return sek}
  return geschaetzt;
}
function tonStart(){ctx=ctx||new AudioContext();ctx.resume()}
$('stumm').onclick=()=>{tonAn=!tonAn;$('stumm').setAttribute('aria-pressed',tonAn);if(tonAn)tonStart();else stille()};

// ---------- Ansicht ----------
let figuren,figurJetzt;
function starteAnsicht(){
  const mix=(a,b,k)=>a+(b-a)*k;let nah=0;
  const box=$('stage'),buehne=new THREE.Group();
  const r=new THREE.WebGLRenderer({antialias:true,alpha:true}),sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,1,.1,100);
  r.setPixelRatio(Math.min(devicePixelRatio,2));box.appendChild(r.domElement);sc.add(buehne);
  figuren=createFiguren(THREE,buehne);
  r.setAnimationLoop(ms=>{
    const w=box.clientWidth,h=box.clientHeight;if(!w)return;
    r.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();
    // Bei Sprüchen fährt die Kamera näher ans Gesicht
    const eng=Math.max(1,.82/cam.aspect),v=figuren.sicht(nah);
    cam.position.set(v.x,v.y,v.weit*eng);cam.lookAt(v.x,v.blick,0);
    nah=figuren.update(ms,cam.position);r.render(sc,cam);
  });
}

// ---------- Anzeige des Spielstands (alle Handys) ----------
let letzteSzene=-1,ansicht=false;
function oeffneAnsicht(){
  if(ansicht)return;ansicht=true;
  try{starteAnsicht();figurJetzt='prof'}
  catch(e){console.error(e);$('meldung').textContent='Die Figur kann auf diesem Gerät nicht angezeigt werden. Das Spiel läuft trotzdem.'}
}
function darstellen(z){
  zustand=z;alarm(z.trinker,ich,ctx);
  if(z.treffer)stille();zeigeTreffer(z.treffer,ich,tonAn&&ctx);
  if(z.phase==='lobby'){if(istHost)lobbyAnzeige();else wartebild();return}
  wachBleiben();
  $('neu').hidden=z.phase!=='ende';
  if(z.spiel==='nie'){darstellenNie(z);return}
  zeige('s-spiel');oeffneAnsicht();
  $('verteilen').hidden=z.verteiler?.id!==ich;
  if(z.verteiler?.id===ich){
    $('verteilentitel').textContent=`Wer trinkt ${schlucke(z.verteiler.n)}?`;
    $('verteilenliste').replaceChildren(...z.spieler.filter(p=>p.id!==ich).map(p=>{
      const b=document.createElement('button');b.className='voll';b.textContent=p.name;b.onclick=()=>an({art:'verteilen',an:p.id});return b}));
  }
  $('trinkt').hidden=!z.trinkt;$('trinkt').textContent=z.trinkt||'';
  $('runde').textContent=z.phase==='ende'?'Spielende':`Runde ${z.runde} von ${z.von}`;
  $('wert').textContent=z.wert?`Für ${z.wert} ${z.wert===1?'Punkt':'Punkte'}`:'';
  $('hinweise').replaceChildren(...(z.hinweise||[]).map(h=>li(h)));
  $('punkte').replaceChildren(...[...z.spieler].sort((a,b)=>b.punkte-a.punkte).map(p=>li(p.name,p.punkte)));
  if(figuren){
    if(figurJetzt!==z.figur){figurJetzt=z.figur;figuren.build(z.figur);$('stage').dataset.figur=z.figur}
    if(z.szene!==letzteSzene){figuren.setMood(z.mood);figuren.talk(Math.min(6,z.text.length*.065))}
  }
  if(z.szene!==letzteSzene){letzteSzene=z.szene;$('bubble').textContent=z.text;const p=sprich(z).catch(()=>4);if(istHost)G.spricht=p}
  const dran=z.buzzer===ich;
  $('buzz').disabled=!(z.phase==='hinweis'&&!z.gesperrt.includes(ich));
  $('buzz').textContent=z.buzzer&&!dran?`${z.spieler.find(p=>p.id===z.buzzer)?.name} antwortet`:z.gesperrt.includes(ich)?'Gesperrt bis zum nächsten Hinweis':'Ich weiß es!';
  if(dran&&$('antwort').hidden){$('text').value='';$('mikro').textContent='Namen sagen'}
  $('antwort').hidden=!dran;
  $('gilt').hidden=!(istHost&&z.falsch);
  if(z.falsch)$('gilt').textContent=`Gilt doch: ${z.falsch.name} sagte „${z.falsch.gesagt}“`;
}
function li(a,b=''){const e=document.createElement('li'),x=document.createElement('span'),y=document.createElement('span');x.textContent=a;y.textContent=b;e.append(x,y);return e}
function lobbyAnzeige(){
  $('liste').replaceChildren(...spieler.map(p=>li(p.name,'dabei')));
  $('gruppe').textContent=spieler.length>1?GRUPPEN[gruppe(spieler)]:'';
  const fehlen=gewaehlt.min-spieler.length;
  $('los').disabled=fehlen>0;
  $('los').textContent=fehlen>0?`Es ${fehlen===1?'fehlt':'fehlen'} noch ${fehlen} ${fehlen===1?'Person':'Personen'}`:'Starten';
}
function wartebild(){
  stille();zeige('s-warten');
  const spiel=SPIELE.find(s=>s.id===zustand?.wahl);
  $('wartetext').textContent=spiel?`Gleich startet: ${spiel.name}${VARIANTEN[zustand.variante]?`, Variante: ${VARIANTEN[zustand.variante]}`:''}`:'Der Gastgeber wählt ein Spiel aus.';
  $('warteliste').replaceChildren(...(zustand?.spieler||[]).map(p=>li(p.name,'dabei')));
}
let wach=false;
function wachBleiben(){if(wach)return;wach=true;navigator.wakeLock?.request('screen').catch(()=>{wach=false})}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&wach){wach=false;wachBleiben()}});

// ---------- Anzeige "Ich hab noch nie" ----------
const FUER={w:'Diese Runde ist nur für die Frauen',m:'Diese Runde ist nur für die Männer'};
let meineAntwort=null,meineRunde=0;
function darstellenNie(z){
  zeige('s-nie');
  if(z.runde!==meineRunde||z.phase!=='frage'){meineRunde=z.runde;meineAntwort=null}
  const frage=z.phase==='frage',ende=z.phase==='ende',dran=frage&&z.dran.includes(ich),fertig=z.fertig.includes(ich);
  $('nierunde').textContent=ende?'Spielende':`Runde ${z.runde} von ${z.von}`;
  $('niestand').textContent=frage?`${z.fertig.length} von ${z.dran.length} haben geantwortet`:'';
  $('niefuer').textContent=ende?'':FUER[z.fuer?.geschlecht]||'';
  $('niesatz').textContent=ende?z.spruch:`Ich hab noch nie ${z.satz}`;
  $('nieknoepfe').hidden=!dran;
  ['nieja','nienein','nieweiss'].forEach(k=>{$(k).disabled=fertig||!!meineAntwort;$(k).setAttribute('aria-pressed',meineAntwort===k)});
  $('nieergebnis').hidden=z.phase!=='aufloesung';
  const wer=z.ja.join(', ');
  $('nietrinkt').textContent=!wer?'Niemand gibt es zu.':`${wer} ${z.ja.length>1?'trinken':'trinkt'} einen Schluck.`;
  $('niespruch').textContent=ende?'':z.spruch;
  $('nieaufloesen').hidden=!(istHost&&frage);
  $('nieweiter').hidden=!(istHost&&z.phase==='aufloesung');
  $('niepunkte').hidden=!ende;
  $('niepunkte').replaceChildren(...[...z.spieler].sort((a,b)=>b.punkte-a.punkte).map(p=>li(p.name,p.punkte)));
}

// ---------- Spielleitung (nur Gastgeber) ----------
let G={z:{phase:'lobby',szene:0,wahl:null}},uhren=[],lauf=0;
const nach=(sek,f)=>uhren.push(setTimeout(f,sek*1000));
const halt=()=>{lauf++;uhren.forEach(clearTimeout);uhren=[]};
// f erst ausführen, wenn die Figur ausgesprochen hat, plus Pause
function dann(pause,f){const meins=lauf;G.spricht.then(sek=>{if(meins===lauf)nach(sek+pause,f)})}
const zufall=a=>a[Math.random()*a.length|0];
const spruch=m=>{const f=G.figur;return zufall((EXTRA[f]||L)[m])};
const S=(m,t)=>['s',`${m}|${t}`];
function sende(){const z={...G.z,spieler:spieler.map(({id,name,punkte})=>({id,name,punkte}))};Object.values(conns).forEach(c=>c.send(z));darstellen(z)}
function szene(mood,teile,extra={},vorweg=''){
  G.z={...G.z,trinkt:'',verteiler:null,trinker:null,treffer:null,...extra,mood,teile,text:vorweg+teile.map(t=>t[1].split('|').pop()).join(' '),szene:G.z.szene+1};sende();
}
// Zurück in die Lobby. wahl: ID des gewählten Spiels oder null, solange der Gastgeber in der Liste ist
function lobby(wahl){
  halt();stille();G={z:{phase:'lobby',szene:G.z.szene,wahl,variante:wahl&&gewaehlt.felder.includes('variante')?variante_():null}};spieler.forEach(p=>p.punkte=0);sende();
}
function spielStart(){
  halt();stille();punktestand={};spieler.forEach(p=>p.punkte=0);
  if(gewaehlt.id==='nie')nieStart();else werStart();
}
function nieStart(){
  G={z:{phase:'pause',szene:G.z.szene,spiel:'nie'}};
  G.nie=starteNochNie({spieler:()=>spieler,von:+$('runden').value,variante:variante_(),gruppe:()=>gruppe(spieler),
    zeige:z=>{G.z={...G.z,...z};sende()}});
}
// Belohnung bei Treffer und Sieg. Weitere Arten hier ergänzen und in BELOHNUNG auswählen.
// mood: Bewegung der Figur, sprueche: Gruppe in sprueche.js
const BELOHNUNGEN={jubel:{mood:'joy',sprueche:'joy'},kuss:{mood:'kuss',sprueche:'joy'},tanz:{mood:'tanz',sprueche:'joy'}};
const BELOHNUNG={treffer:'kuss',sieg:'tanz'};
function belohnen(anlass,extra,vorweg){const b=BELOHNUNGEN[BELOHNUNG[anlass]];szene(b.mood,[S(b.sprueche,spruch(b.sprueche))],extra,vorweg)}
// ---------- Trinkregeln "Wer bin ich?" ----------
let alarmNr=Date.now();
const schlucke=n=>`${n} ${n===1?'Schluck':'Schlucke'}`;
function werStart(){
  const figur=$('figur').value;
  G={figur,von:+$('runden').value,runde:0,offen:PERSONEN.map((_,i)=>i).sort(()=>Math.random()-.5),z:{szene:G.z.szene,spiel:'wer',figur,gesperrt:[],von:+$('runden').value}};
  const [hallo,los]=GRUSS[spieler.length>1?'v':'e'];
  szene('hallo',[S('sag',hallo),S('hint',INTRO[figur]),[...S('sag',los),.6]],{phase:'pause',runde:0,hinweise:[],buzzer:null,falsch:null,wert:0,pid:null});
  dann(1.5,naechsteRunde);
}
function naechsteRunde(){
  halt();
  if(G.runde>=G.von||!G.offen.length){
    const best=Math.max(...spieler.map(p=>p.punkte));
    const sieger=spieler.filter(p=>p.punkte===best).map(p=>p.name).join(' und ');
    belohnen('sieg',{phase:'ende',hinweise:[],buzzer:null,falsch:null,wert:0,pid:null},`Gewonnen: ${sieger}. `);return;
  }
  G.runde++;G.pid=G.offen.pop();G.idx=-1;G.z.runde=G.runde;hinweis();
}
function hinweis(){
  halt();G.idx++;
  const p=PERSONEN[G.pid],letzter=G.idx===4;
  // 1. ansagen und Hinweis allein, 2. kurz warten, 3. erst dann der Spruch
  szene('hint',[S('sag',ANSAGE[G.idx]),['h',p[3][G.idx],.8]],{hinweise:p[3].slice(0,G.idx+1),phase:'hinweis',pid:G.pid,buzzer:null,falsch:null,gesperrt:[],wert:5-G.idx});
  dann(3.5,()=>{
    if(letzter)szene('hair',[S('hair',spruch('hair'))]);
    else szene('frech',[S('nach',zufall(NACH[G.figur]))]);
    warten();
  });
}
function warten(){
  const weiter=()=>G.idx<4?hinweis():aufloesen();
  dann(6,()=>{
    szene('bored',[S('bored',spruch('bored'))],{falsch:null});
    dann(4,()=>{
      if(G.idx>=2&&G.idx<4){szene('rage',[S('rage',spruch('rage'))]);dann(3,weiter)}
      else weiter();
    });
  });
}
function aufloesen(){
  halt();
  szene('sulk',[S('sulk',spruch('sulk')),['h',`Es war ${PERSONEN[G.pid][0]}.`,.8]],{phase:'pause',trinkt:spieler.length>1?'Keiner wusste es. Alle trinken 1 Schluck.':'Nicht gewusst. Du trinkst 1 Schluck.',buzzer:null,falsch:null,wert:0});
  dann(3,naechsteRunde);
}
function buzz(id){
  if(G.z.phase!=='hinweis'||G.z.gesperrt.includes(id))return;
  halt();const n=spieler.find(p=>p.id===id).name;
  szene('bored',[S('bored','Na dann. Sag den Namen.')],{phase:'antwort',buzzer:id,falsch:null},n+'! ');
  nach(15,()=>pruefe(id,''));
}
function richtig(id,punkte){
  halt();const p=spieler.find(s=>s.id===id);p.punkte+=punkte;
  // Früher Treffer: mehr Schlucke zum Verteilen (3, 3, 2, 2, 1)
  const n=Math.ceil((punkte+1)/2);
  // Erst "Richtig!" auf allen Handys, danach Belohnung und Auswahl, wer trinkt
  alarmNr++;G.z={...G.z,phase:'pause',buzzer:null,falsch:null,wert:0,trinkt:'',treffer:{id,nr:alarmNr,name:p.name,loesung:PERSONEN[G.pid][0],punkte}};sende();
  nach(4,()=>nachTreffer(p,n));
}
function nachTreffer(p,n){
  const id=p.id,verteilt=spieler.length>1;
  if(!spieler.includes(p))return naechsteRunde();
  belohnen('treffer',{phase:'pause',buzzer:null,falsch:null,wert:0,trinkt:verteilt?`${p.name} verteilt ${schlucke(n)}.`:'',verteiler:verteilt?{id,n}:null},`${p.name}! `);
  if(verteilt)dann(30,()=>verteilen(id,null));else dann(3,naechsteRunde);
}
// ziel: ID einer anderen Person, sonst entscheidet der Zufall
function verteilen(id,ziel){
  const v=G.z.verteiler;if(v?.id!==id)return;
  halt();const andere=spieler.filter(p=>p.id!==id);
  if(!andere.length)return naechsteRunde();
  const p=andere.find(p=>p.id===ziel)||zufall(andere),von=spieler.find(p=>p.id===id)?.name;
  const text=von?`${schlucke(v.n)} von ${von}`:schlucke(v.n);
  alarmNr++;G.z={...G.z,verteiler:null,trinkt:`${p.name} trinkt ${schlucke(v.n)}.`,trinker:{id:p.id,nr:alarmNr,text}};sende();
  nach(20,naechsteRunde);
}
function getrunken(id){
  if(G.z.trinker?.id!==id)return;
  halt();G.z={...G.z,trinker:null};sende();nach(2,naechsteRunde);
}
function pruefe(id,antworten){
  if(G.z.phase!=='antwort'||G.z.buzzer!==id)return;
  const liste=[].concat(antworten).filter(Boolean).map(a=>String(a).slice(0,80));
  if(liste.some(a=>passt(a,PERSONEN[G.pid])))return richtig(id,5-G.idx);
  halt();const n=spieler.find(p=>p.id===id).name,m=Math.random()<.5?'cry':'laugh';
  szene(m,[S(m,spruch(m))],{phase:'pause',buzzer:null,trinkt:`${n} trinkt 1 Schluck.`,gesperrt:[...G.z.gesperrt,id],falsch:liste.length?{id,name:n,gesagt:liste[0],punkte:5-G.idx}:null},n+'! ');
  dann(2,()=>{
    if(spieler.every(p=>G.z.gesperrt.includes(p.id))){G.idx<4?hinweis():aufloesen();return}
    G.z.phase='hinweis';G.z.falsch=null;sende();warten();
  });
}
function befehl(id,m){
  if(G.z.phase==='lobby')return;
  if(G.z.spiel==='nie'){if(m.art==='nie')G.nie.antwort(id,m.ja);return}
  if(m.art==='buzz')buzz(id);
  if(m.art==='antwort')pruefe(id,m.liste);
  if(m.art==='verteilen')verteilen(id,m.an);
  if(m.art==='getrunken')getrunken(id);
}
const an=m=>istHost?befehl('host',m):netz?.send(m);

// ---------- Verbindung ----------
const name_=()=>$('name').value.trim().slice(0,14);
function entferne(id){
  if(!conns[id])return;
  punktestand[id]=spieler.find(p=>p.id===id)?.punkte||0;
  delete conns[id];spieler=spieler.filter(p=>p.id!==id);
  if(G.z.spiel==='nie')G.nie.weg(id);
  if(G.z.verteiler?.id===id)verteilen(id,null);
  if(G.z.trinker?.id===id)getrunken(id);
  if(G.z.buzzer===id){G.z.phase='hinweis';G.z.buzzer=null;halt();G.spricht=Promise.resolve(0);warten()}
  sende();
}
function vonSpieler(id,m){
  if(m.art==='weg')return entferne(id);
  if(m.art!=='neu'){if(conns[id])befehl(id,m);return}
  if(!conns[id]){
    const bekannt=id in punktestand;
    if(spieler.length>=MAX_SPIELER||(G.z.phase!=='lobby'&&!bekannt)){netz.send(id,{phase:'voll'});return}
    conns[id]={send:d=>netz.send(id,d)};
    spieler.push({id,name:String(m.name||'').slice(0,14)||'Spieler '+(spieler.length+1),punkte:punktestand[id]||0,angaben:pruefeAngaben(m.angaben)});
  }
  netz.send(id,{du:id});sende();
}
// Gastgeber hat in der Liste ein Spiel angetippt
function spielWaehlen(spiel){
  gewaehlt=spiel;istHost=true;tonAn=true;$('stumm').setAttribute('aria-pressed',true);tonStart();
  const selbst={name:name_()||'Gastgeber',angaben:angaben_()},host=spieler.find(p=>p.id==='host');
  if(host)Object.assign(host,selbst);else spieler.unshift({id:'host',punkte:0,...selbst});
  $('titel').textContent=spiel.name;$('beschreibung').textContent=spiel.text;
  ['figur','runden'].forEach(f=>$(f).parentElement.hidden=!spiel.felder.includes(f));
  $('variante').hidden=!spiel.felder.includes('variante');
  if(spiel.id==='wer')modellLaden();
  zeige('s-lobby');lobby(spiel.id);
}
async function eroeffnen(){
  const code=Math.random().toString(36).slice(2,10),schluessel=neuerSchluessel();
  $('lobbyinfo').textContent='Verbinde mit dem Server ...';$('host').disabled=true;
  try{netz=await gastgeberNetz(code,schluessel,vonSpieler)}
  catch(e){$('lobbyinfo').textContent='Kein Server erreichbar. Bitte Internet prüfen.';$('host').disabled=false;return}
  $('lobbyinfo').textContent=`Bis zu ${MAX_SPIELER} Personen. Der Code gilt für den ganzen Abend.`;
  const url=`${location.origin}${location.pathname}?raum=${code}&s=${netz.server}#${schluessel}`;
  const q=qrcode(0,'M');q.addData(url);q.make();$('qr').innerHTML=q.createSvgTag({scalable:true});
  $('link').textContent=url;$('link').href=url;$('host').hidden=true;$('hostbox').hidden=false;
}
async function beitreten(){
  $('info').textContent='Verbinde mit dem Server ...';
  let id=null;try{id=sessionStorage.getItem('ich')}catch(e){}
  id=id||'s'+Math.random().toString(36).slice(2,10);
  try{sessionStorage.setItem('ich',id)}catch(e){}
  let drin=false,versuche=0;
  const fehler=t=>{zeige('s-start');$('info').textContent=t;$('join').disabled=false};
  try{
    netz=await spielerNetz(raum,location.hash.slice(1),id,Number(new URLSearchParams(location.search).get('s'))||0,m=>{
      if(m.du){ich=m.du;if(!drin){drin=true;$('info').textContent='';wartebild()}return}
      if(m.phase==='voll'){drin=true;fehler('Das Spiel ist voll oder läuft schon.');return}
      darstellen(m);
    },()=>netz?.send({art:'neu',name:name_(),angaben:angaben_()}));
  }catch(e){fehler('Kein Server erreichbar. Bitte Internet prüfen und nochmal tippen.');return}
  $('info').textContent='Suche den Gastgeber ...';
  const melden=()=>{
    if(drin)return;
    if(++versuche>5){netz.ende();fehler('Der Gastgeber antwortet nicht. Ist sein Spiel noch geöffnet?');return}
    netz.send({art:'neu',name:name_(),angaben:angaben_()});setTimeout(melden,2500);
  };
  melden();
}

// ---------- Bedienung ----------
const angaben_=()=>Object.fromEntries(ANGABEN.map(({id})=>[id,document.querySelector(`input[name=${id}]:checked`)?.value||'']));
function auswahl(feld,id,werte){
  feld.append(...werte.map(([wert,text])=>{const x=document.createElement('label'),i=document.createElement('input');i.type='radio';i.name=id;i.value=wert;x.append(i,text);return x}));
  return feld;
}
$('angaben').replaceChildren(...ANGABEN.map(({id,name,werte})=>{
  const f=document.createElement('fieldset'),l=document.createElement('legend');l.textContent=name;f.append(l);
  return auswahl(f,id,werte);
}));
auswahl($('variante'),'variante',Object.entries(VARIANTEN)).querySelector('input').checked=true;
const variante_=()=>document.querySelector('input[name=variante]:checked').value;
$('variante').onchange=()=>{G.z.variante=variante_();sende()};
$('spiele').replaceChildren(...SPIELE.map(s=>{
  const b=document.createElement('button'),n=document.createElement('strong'),t=document.createElement('span');
  b.className='voll spiel';b.dataset.spiel=s.id;n.textContent=s.name;t.textContent=s.text;b.append(n,t);b.onclick=()=>spielWaehlen(s);return b;
}));
if(raum){$('join').hidden=false;$('wahl').hidden=true}
let alt=false;try{alt=localStorage.getItem('ab18')==='ja'}catch(e){}
if(alt)zeige('s-start');
$('ab18').onclick=()=>{try{localStorage.setItem('ab18','ja')}catch(e){}zeige('s-start')};
$('host').onclick=eroeffnen;
$('join').onclick=()=>{$('join').disabled=true;tonStart();modellLaden();beitreten()};
$('los').onclick=()=>{tonStart();spielStart()};
$('zufall').onclick=()=>an({art:'verteilen',an:null});
$('getrunken').onclick=()=>an({art:'getrunken'});
$('neu').onclick=()=>{tonStart();spielStart()};
const zurListe=()=>{lobby(null);zeige('s-start')};
$('zurueck').onclick=zurListe;$('ende').onclick=zurListe;
const nieAntwort=(knopf,ja)=>$(knopf).onclick=()=>{meineAntwort=knopf;darstellen(zustand);an({art:'nie',ja})};
nieAntwort('nieja',true);nieAntwort('nienein',false);nieAntwort('nieweiss',null);
$('nieaufloesen').onclick=()=>G.nie.aufloesen();
$('nieweiter').onclick=()=>G.nie.weiter();
$('buzz').onclick=()=>an({art:'buzz'});
// Modell der Moderatorin schon beim Auswählen laden
function modellLaden(){if($('figur').value==='lehr')fetch('modelle/lehrerin.glb?v=4').catch(()=>{})}
$('figur').onchange=modellLaden;
$('antwort').onsubmit=e=>{e.preventDefault();const t=$('text').value.trim();if(t)an({art:'antwort',liste:[t]})};
$('gilt').onclick=()=>{const f=G.z.falsch;if(f){G.z.gesperrt=[];richtig(f.id,f.punkte)}};
$('mikro').onclick=()=>{
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){$('mikro').textContent='Keine Spracheingabe, bitte tippen';return}
  stille();const r=new SR();r.lang='de-DE';r.maxAlternatives=5;
  $('mikro').textContent='Ich höre ...';
  r.onresult=e=>{const liste=[...e.results[0]].map(a=>a.transcript);$('mikro').textContent='Verstanden: '+liste[0];an({art:'antwort',liste})};
  r.onerror=()=>$('mikro').textContent='Nicht verstanden. Nochmal';
  r.onend=()=>{if($('mikro').textContent==='Ich höre ...')$('mikro').textContent='Nichts gehört. Nochmal'};
  r.start();
};
