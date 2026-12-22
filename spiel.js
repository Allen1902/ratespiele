import * as THREE from 'three';
import {createFiguren} from './figuren.js?v=5';
import {L,INTRO,EXTRA,GRUSS,ANSAGE,NACH} from './sprueche.js?v=6';
import PERSONEN from './personen.js';
import {passt} from './antwort.js';
import {gastgeberNetz,spielerNetz} from './netz.js';
import {sensorStart,sensorDa,createLage} from './lage.js?v=5';

const $=id=>document.getElementById(id);
const zeige=id=>['s-start','s-lobby','s-spiel'].forEach(s=>$(s).hidden=s!==id);
const raum=new URLSearchParams(location.search).get('raum');
const STIMME={prof:'karlsson',lehr:'kerstin',gob:'quietsch'};
let istHost=false,netz,ich='host',spieler=[],conns={},punktestand={},zustand=null;

// ---------- Ton (nur dort, wo er eingeschaltet ist) ----------
let ctx,quellen=[],auftrag=0,tonAn=false;const clips={};
const lade=u=>clips[u]||(clips[u]=fetch(u).then(r=>r.ok?r.json():{}).catch(()=>({})));
function stille(){auftrag++;quellen.forEach(q=>{try{q.stop()}catch(e){}});quellen=[];try{speechSynthesis.cancel()}catch(e){}}
async function sprich(z){
  stille();const geschaetzt=z.teile.reduce((s,t)=>s+t[1].split('|').pop().length*.075+.6,0);if(!tonAn)return geschaetzt;
  const meins=auftrag,v=STIMME[z.figur];
  const saetze=await lade(`voices/${v}/saetze.json?v=6`);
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
let figuren,figurJetzt,dreh=0;
async function starteAnsicht(mitAR){
  const box=$('stage'),buehne=new THREE.Group();
  if(mitAR){
    const {MindARThree}=await import('https://cdn.jsdelivr.net/npm/mind-ar@1.2.5/dist/mindar-image-three.prod.js');
    box.classList.add('ar');
    for(let i=0;i<10&&!sensorDa();i++)await new Promise(r=>setTimeout(r,60));
    // mit Lagesensor glättet lage.js, dann darf der Bildfilter schnell sein
    const filter=sensorDa()?{filterMinCF:0.001,filterBeta:10}:{filterMinCF:0.0001,filterBeta:0.001};
    const ar=new MindARThree({container:box,imageTargetSrc:'marker.mind?v=4',uiScanning:'no',uiLoading:'no',uiError:'no',warmupTolerance:3,missTolerance:6,...filter});
    const anker=ar.addAnchor(0),halter=new THREE.Group(),ruhig=new THREE.Group();
    const suche=document.createElement('p');suche.id='suche';suche.textContent='Richte die Kamera auf den Marker';box.appendChild(suche);
    anker.onTargetFound=()=>suche.hidden=true;anker.onTargetLost=()=>suche.hidden=false;
    halter.rotation.x=Math.PI/2;halter.scale.setScalar(.2);halter.add(buehne);
    ruhig.add(halter);ar.scene.add(ruhig);ruhig.visible=false;
    figuren=createFiguren(THREE,buehne,{aufMarker:true});
    await ar.start();
    const glaetten=createLage(THREE),ort=new THREE.Vector3(),drehung=new THREE.Quaternion(),mass=new THREE.Vector3(),blick=new THREE.Vector3();
    ar.renderer.setAnimationLoop(ms=>{
      let gemessen=null;
      if(anker.group.visible){anker.group.matrix.decompose(ort,drehung,mass);gemessen={ort,dreh:drehung,mass:mass.x}}
      const l=glaetten(gemessen,ms);ruhig.visible=!!l;
      if(l){
        ruhig.position.copy(l.ort);ruhig.quaternion.copy(l.dreh);ruhig.scale.setScalar(l.mass);
        // Figur zum Betrachter drehen
        halter.updateWorldMatrix(true,false);blick.set(0,0,0);halter.worldToLocal(blick);
        const ziel=Math.atan2(blick.x,blick.z),ab=Math.atan2(Math.sin(ziel-buehne.rotation.y),Math.cos(ziel-buehne.rotation.y));
        if(Math.abs(ab)>.25)buehne.rotation.y+=ab*.03;
      }
      figuren.update(ms);ar.renderer.render(ar.scene,ar.camera);
    });
  }else{
    const r=new THREE.WebGLRenderer({antialias:true,alpha:true}),sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,1,.1,100);
    r.setPixelRatio(Math.min(devicePixelRatio,2));box.appendChild(r.domElement);sc.add(buehne);
    figuren=createFiguren(THREE,buehne);
    let x=null;box.onpointerdown=e=>x=e.clientX;box.onpointermove=e=>{if(x!==null){dreh+=(e.clientX-x)*.01;x=e.clientX}};box.onpointerup=box.onpointercancel=()=>x=null;
    r.setAnimationLoop(ms=>{
      const w=box.clientWidth,h=box.clientHeight;if(!w)return;
      r.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();
      cam.position.set(Math.sin(dreh)*8.2,2.8,Math.cos(dreh)*8.2);cam.lookAt(0,1.5,0);
      figuren.update(ms);r.render(sc,cam);
    });
  }
}

// ---------- Anzeige des Spielstands (alle Handys) ----------
let letzteSzene=-1,ansicht;
function oeffneAnsicht(){
  return ansicht||(ansicht=(async()=>{
    navigator.wakeLock?.request('screen').catch(()=>{});
    const mitAR=$('ar').checked;$('meldung').textContent=mitAR?'Kamera wird gestartet ...':'';
    try{await starteAnsicht(mitAR);$('meldung').textContent=mitAR&&!sensorDa()?'Kein Lagesensor: Die Figur kann etwas wackeln. Bitte Zugriff auf Bewegung erlauben.':''}
    catch(e){console.error(e);$('stage').replaceChildren();$('stage').classList.remove('ar');await starteAnsicht(false);$('meldung').textContent='Die Kamera konnte nicht gestartet werden. Bitte Kamerazugriff für diese Seite erlauben. Es geht ohne Marker weiter.'}
    $('ar').disabled=true;figurJetzt='prof';
    if(zustand&&zustand.phase!=='lobby'){letzteSzene=-1;darstellen(zustand)}
  })());
}
function darstellen(z){
  if(z.phase==='zurueck'){zustand=null;wartebild();return}
  zustand=z;
  if(z.phase==='lobby'){liste(z.spieler);if(!istHost)$('punkte').replaceChildren(...z.spieler.map(p=>li(p.name,'dabei')));return}
  zeige('s-spiel');
  $('runde').textContent=z.phase==='ende'?'Spielende':`Runde ${z.runde} von ${z.von}`;
  $('wert').textContent=z.wert?`Für ${z.wert} ${z.wert===1?'Punkt':'Punkte'}`:'';
  $('hinweise').replaceChildren(...(z.hinweise||[]).map(h=>li(h)));
  $('punkte').replaceChildren(...[...z.spieler].sort((a,b)=>b.punkte-a.punkte).map(p=>li(p.name,p.punkte)));
  if(figuren){
    if(figurJetzt!==z.figur){figurJetzt=z.figur;figuren.build(z.figur)}
    if(z.szene!==letzteSzene){figuren.setMood(z.mood);figuren.talk(Math.min(6,z.text.length*.065))}
  }
  if(z.szene!==letzteSzene){letzteSzene=z.szene;$('bubble').textContent=z.text;const p=sprich(z).catch(()=>4);if(istHost)G.spricht=p}
  const dran=z.buzzer===ich;
  $('buzz').disabled=!(z.phase==='hinweis'&&!z.gesperrt.includes(ich));
  $('buzz').textContent=z.buzzer&&!dran?`${z.spieler.find(p=>p.id===z.buzzer)?.name} antwortet`:z.gesperrt.includes(ich)?'Gesperrt bis zum nächsten Hinweis':'BUZZER';
  if(dran&&$('antwort').hidden){$('text').value='';$('mikro').textContent='Namen sagen'}
  $('antwort').hidden=!dran;
  $('gilt').hidden=!(istHost&&z.falsch);
  if(z.falsch)$('gilt').textContent=`Gilt doch: ${z.falsch.name} sagte „${z.falsch.gesagt}“`;
  $('neu').hidden=!(istHost&&z.phase==='ende');
}
function li(a,b=''){const e=document.createElement('li'),x=document.createElement('span'),y=document.createElement('span');x.textContent=a;y.textContent=b;e.append(x,y);return e}
function liste(s){$('liste').replaceChildren(...s.map(p=>li(p.name,'dabei')))}
function wartebild(){
  stille();zeige('s-spiel');$('runde').textContent='';$('wert').textContent='';$('hinweise').replaceChildren();
  $('bubble').textContent='Du bist dabei. Warte, bis der Gastgeber startet.';$('buzz').disabled=true;$('buzz').textContent='BUZZER';$('antwort').hidden=true;
}

// ---------- Spielleitung (nur Gastgeber) ----------
let G,uhren=[],lauf=0;
const nach=(sek,f)=>uhren.push(setTimeout(f,sek*1000));
const halt=()=>{lauf++;uhren.forEach(clearTimeout);uhren=[]};
// f erst ausführen, wenn die Figur ausgesprochen hat, plus Pause
function dann(pause,f){const meins=lauf;G.spricht.then(sek=>{if(meins===lauf)nach(sek+pause,f)})}
const zufall=a=>a[Math.random()*a.length|0];
const spruch=m=>{const f=G.figur;return zufall((G.ton==='frech'&&f!=='prof'?EXTRA[f]:L[G.ton])[m])};
const S=(m,t)=>['s',`${m}|${t}`];
function sende(){const z={...G.z,spieler:spieler.map(({id,name,punkte,bereit})=>({id,name,punkte,bereit}))};Object.values(conns).forEach(c=>c.open&&c.send(z));darstellen(z)}
function szene(mood,teile,extra={},vorweg=''){
  G.z={...G.z,...extra,mood,teile,text:vorweg+teile.map(t=>t[1].split('|').pop()).join(' '),szene:G.z.szene+1};sende();
}
const lobby=()=>{if(!G||G.z.phase==='lobby'){G={z:{phase:'lobby',szene:0}};sende()}else sende()};
function spielStart(){
  const figur=$('figur').value;
  G={figur,ton:$('ton').value,von:+$('runden').value,runde:0,offen:PERSONEN.map((_,i)=>i).sort(()=>Math.random()-.5),z:{szene:G.z.szene,figur,gesperrt:[],von:+$('runden').value}};
  spieler.forEach(p=>p.punkte=0);
  const [hallo,los]=GRUSS[spieler.length>1?'v':'e'][G.ton];
  szene('hint',[S('sag',hallo),S('hint',INTRO[figur]),[...S('sag',los),.6]],{phase:'pause',runde:0,hinweise:[],buzzer:null,falsch:null,wert:0,pid:null});
  dann(1.5,naechsteRunde);
}
function naechsteRunde(){
  halt();
  if(G.runde>=G.von||!G.offen.length){
    const best=Math.max(...spieler.map(p=>p.punkte));
    const sieger=spieler.filter(p=>p.punkte===best).map(p=>p.name).join(' und ');
    szene('joy',[S('joy',spruch('joy'))],{phase:'ende',hinweise:[],buzzer:null,falsch:null,wert:0,pid:null},`Gewonnen: ${sieger}. `);return;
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
    else szene(G.ton==='frech'?'laugh':'idle',[S('nach',zufall(NACH[G.ton==='frech'?G.figur:'nett']))]);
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
  szene('sulk',[S('sulk',spruch('sulk')),['h',`Es war ${PERSONEN[G.pid][0]}.`,.8]],{phase:'pause',buzzer:null,falsch:null,wert:0});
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
  szene('joy',[S('joy',spruch('joy'))],{phase:'pause',buzzer:null,falsch:null,wert:0},`${p.name}! ${PERSONEN[G.pid][0]} ist richtig. `);
  dann(3,naechsteRunde);
}
function pruefe(id,antworten){
  if(G.z.phase!=='antwort'||G.z.buzzer!==id)return;
  const liste=[].concat(antworten).filter(Boolean).map(a=>String(a).slice(0,80));
  if(liste.some(a=>passt(a,PERSONEN[G.pid])))return richtig(id,5-G.idx);
  halt();const n=spieler.find(p=>p.id===id).name,m=Math.random()<.5?'cry':'laugh';
  szene(m,[S(m,spruch(m))],{phase:'pause',buzzer:null,gesperrt:[...G.z.gesperrt,id],falsch:liste.length?{id,name:n,gesagt:liste[0],punkte:5-G.idx}:null},n+'! ');
  dann(2,()=>{
    if(spieler.every(p=>G.z.gesperrt.includes(p.id))){G.idx<4?hinweis():aufloesen();return}
    G.z.phase='hinweis';G.z.falsch=null;sende();warten();
  });
}
function befehl(id,m){
  if(m.art==='bereit'){const p=spieler.find(s=>s.id===id);if(p){p.bereit=true;sende()}}
  if(m.art==='buzz'&&G.z.phase!=='lobby')buzz(id);
  if(m.art==='antwort'&&G.z.phase!=='lobby')pruefe(id,m.liste);
}
const an=m=>istHost?befehl('host',m):netz?.send(m);

// ---------- Verbindung ----------
const name_=()=>$('name').value.trim().slice(0,14);
function entferne(id){
  if(!conns[id])return;
  punktestand[id]=spieler.find(p=>p.id===id)?.punkte||0;
  delete conns[id];spieler=spieler.filter(p=>p.id!==id);
  if(G.z.buzzer===id){G.z.phase='hinweis';G.z.buzzer=null;halt();G.spricht=Promise.resolve(0);warten()}
  sende();
}
function vonSpieler(id,m){
  if(m.art==='weg')return entferne(id);
  if(m.art!=='neu'){if(conns[id])befehl(id,m);return}
  if(!conns[id]){
    const bekannt=id in punktestand;
    if(spieler.length>=4||(G.z.phase!=='lobby'&&!bekannt)){netz.send(id,{phase:'voll'});return}
    conns[id]={open:true,send:d=>netz.send(id,d)};
    spieler.push({id,name:String(m.name||'').slice(0,14)||'Spieler '+(spieler.length+1),punkte:punktestand[id]||0});
  }
  netz.send(id,{du:id});sende();
}
function einstellungen(mitFreunden){
  istHost=true;tonAn=true;$('stumm').setAttribute('aria-pressed',true);
  spieler=[{id:'host',name:name_()||(mitFreunden?'Gastgeber':'Du'),punkte:0}];
  $('titel').textContent=mitFreunden?'Freunde einladen':'Alleine spielen';
  $('hostbox').hidden=!mitFreunden;zeige('s-lobby');lobby();
}
async function eroeffnen(){
  const code=Math.random().toString(36).slice(2,10);
  $('info').textContent='Verbinde mit dem Server ...';$('host').disabled=$('allein').disabled=true;
  try{netz=await gastgeberNetz(code,vonSpieler)}
  catch(e){$('info').textContent='Kein Server erreichbar. Bitte Internet prüfen.';$('host').disabled=$('allein').disabled=false;return}
  $('info').textContent='';
  const url=`${location.origin}${location.pathname}?raum=${code}&s=${netz.server}`;
  const q=qrcode(0,'M');q.addData(url);q.make();$('qr').innerHTML=q.createSvgTag({scalable:true});
  $('link').textContent=url;$('link').href=url;einstellungen(true);
}
async function beitreten(){
  $('info').textContent='Verbinde mit dem Server ...';
  let id=null;try{id=sessionStorage.getItem('ich')}catch(e){}
  id=id||'s'+Math.random().toString(36).slice(2,10);
  try{sessionStorage.setItem('ich',id)}catch(e){}
  let drin=false,versuche=0;
  const fehler=t=>{zeige('s-start');$('info').textContent=t;$('join').disabled=false};
  try{
    netz=await spielerNetz(raum,id,Number(new URLSearchParams(location.search).get('s'))||0,m=>{
      if(m.du){ich=m.du;if(!drin){drin=true;$('info').textContent='';wartebild();oeffneAnsicht()}return}
      if(m.phase==='voll'){drin=true;fehler('Das Spiel ist voll oder läuft schon.');return}
      darstellen(m);
    },()=>netz?.send({art:'neu',name:name_()}));
  }catch(e){fehler('Kein Server erreichbar. Bitte Internet prüfen und nochmal tippen.');return}
  $('info').textContent='Suche den Gastgeber ...';
  const melden=()=>{
    if(drin)return;
    if(++versuche>5){netz.ende();fehler('Der Gastgeber antwortet nicht. Ist sein Spiel noch geöffnet?');return}
    netz.send({art:'neu',name:name_()});setTimeout(melden,2500);
  };
  melden();
}

// ---------- Bedienung ----------
if(raum){$('join').hidden=false;$('wahl').hidden=true}
$('allein').onclick=()=>{tonStart();sensorStart();einstellungen(false)};
$('host').onclick=()=>{tonStart();sensorStart();eroeffnen()};
$('join').onclick=()=>{$('join').disabled=true;tonStart();sensorStart();beitreten()};
$('los').onclick=async()=>{
  $('los').disabled=true;tonStart();sensorStart();zeige('s-spiel');
  $('bubble').textContent='Gleich geht es los.';$('buzz').disabled=true;
  await oeffneAnsicht();$('los').disabled=false;spielStart();
};
$('neu').onclick=()=>{halt();stille();G={z:{phase:'lobby',szene:G.z.szene}};zeige('s-lobby');spieler.forEach(p=>p.punkte=0);Object.values(conns).forEach(c=>c.send({phase:'zurueck'}));sende()};
$('buzz').onclick=()=>an({art:'buzz'});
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
