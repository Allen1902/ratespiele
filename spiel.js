import {SPRUECHE,GRUSS,NACH} from './sprueche.js?v=23';
import PERSONEN from './personen.js';
import {passt} from './antwort.js';
import {gastgeberNetz,spielerNetz,neuerSchluessel} from './netz.js?v=14';
import {SPIELE,VARIANTEN,varianten,einHandy,regelnFuer,ANGABEN,GRUPPEN,gruppe,pruefeAngaben} from './spiele.js?v=27';
import {alarm} from './alarm.js?v=15';
import {zeigeTreffer} from './treffer.js?v=20';
import {starteNochNie} from './nochnie.js?v=23';
import {stimmeBereit,sprich,lache,stille} from './stimme.js?v=27';
import {starteNichtLachen} from './nichtlachen.js?v=27';
import {istClip} from './bilder.js?v=27';

const $=id=>document.getElementById(id);
const zeige=id=>{['s-alter','s-start','s-lobby','s-warten','s-spiel','s-nie','s-lachen'].forEach(s=>$(s).hidden=s!==id);$('hostleiste').hidden=!(istHost&&['s-spiel','s-nie','s-lachen'].includes(id))};
const MAX_SPIELER=8;
const raum=new URLSearchParams(location.search).get('raum');
let istHost=false,netz,gewaehlt=SPIELE[0],ich='host',spieler=[],conns={},punktestand={},zustand=null;

// ---------- Kurze Töne ----------
let ctx;
function tonStart(){ctx=ctx||new AudioContext();ctx.resume()}

// ---------- Anzeige des Spielstands (alle Handys) ----------
function darstellen(z){
  zustand=z;alarm(z.trinker,ich,ctx);
  zeigeTreffer(z.treffer,ich,istHost&&ctx);
  if(z.spiel!=='lachen')bildWeg();
  if(z.phase==='lobby'){if(istHost)lobbyAnzeige();else wartebild();return}
  if(z.spiel==='lachen'&&!istHost&&!z.lachen){wartebild();return}
  wachBleiben();
  $('neu').hidden=z.phase!=='ende';
  if(z.spiel==='nie'){darstellenNie(z);return}
  if(z.spiel==='lachen'){darstellenLachen(istHost?G.witz:z.lachen);return}
  zeige('s-spiel');
  $('verteilen').hidden=z.verteiler?.id!==ich;
  if(z.verteiler?.id===ich){
    $('verteilentitel').textContent=`Wer trinkt ${schlucke(z.verteiler.n)}?`;
    $('verteilenliste').replaceChildren(...z.spieler.filter(p=>p.id!==ich).map(p=>{
      const b=document.createElement('button');b.className='voll';b.textContent=p.name;b.onclick=()=>an({art:'verteilen',an:p.id});return b}));
  }
  $('trinkt').hidden=!z.trinkt;$('trinkt').textContent=z.trinkt||'';
  $('runde').textContent=z.phase==='ende'?'Spielende':z.runde?`Runde ${z.runde} von ${z.von}${z.hinweise.length?`, Hinweis ${z.hinweise.length}`:''}`:'';
  $('wert').textContent=z.wert?`Für ${z.wert} ${z.wert===1?'Punkt':'Punkte'}`:'';
  $('karte').textContent=z.karte;
  $('hinweise').replaceChildren(...(z.hinweise||[]).filter(h=>h!==z.karte).map(h=>li(h)));
  $('punkte').replaceChildren(...[...z.spieler].sort((a,b)=>b.punkte-a.punkte).map(p=>li(p.name,p.punkte)));
  $('bubble').textContent=z.text;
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
  zeige('s-warten');
  const spiel=SPIELE.find(s=>s.id===(zustand?.wahl||zustand?.spiel)),nurHost=spiel&&einHandy(spiel,zustand.varianten),arten=(zustand?.varianten||[]).map(v=>VARIANTEN[v]).filter(Boolean);
  $('wartetext').textContent=nurHost?`${spiel.name} läuft auf dem Handy des Gastgebers. Leg dein Handy weg und hör zu.`:spiel?`Gleich startet: ${spiel.name}${arten.length?`, ${arten.length>1?'Varianten':'Variante'}: ${arten.join(', ')}`:''}`:'Der Gastgeber wählt ein Spiel aus.';
  $('warteregeln').replaceChildren(...(spiel?regelnFuer(spiel,zustand.varianten):[]).map(r=>li(r)));$('wartespiel').hidden=!spiel||!!nurHost;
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

// ---------- Anzeige "Nicht lachen!" ----------
// Bilder und Clips auf allen Handys, der Ton von Clips nur beim Gastgeber
const bildWeg=()=>{const v=$('bild').querySelector('video');v?.pause();$('bild').replaceChildren()};
const geholt={};
function vorladen(datei){if(datei&&!geholt[datei]){geholt[datei]=true;fetch(`bilder/${datei}`).then(r=>r.blob()).then(b=>geholt[datei]=URL.createObjectURL(b)).catch(()=>delete geholt[datei])}}
function bildZeigen({bild,beschreibung,runde}){
  if($('bild').dataset.runde===`${runde} ${bild}`&&$('bild').firstChild)return;
  bildWeg();$('bild').dataset.runde=`${runde} ${bild}`;
  const quelle=typeof geholt[bild]==='string'?geholt[bild]:`bilder/${bild}`;
  if(!istClip(bild)){const i=new Image();i.alt=beschreibung;i.src=quelle;$('bild').append(i);return}
  const v=document.createElement('video');v.loop=v.autoplay=v.playsInline=true;v.muted=!istHost;v.setAttribute('aria-label',beschreibung);v.src=quelle;$('bild').append(v);
  v.play().catch(()=>{v.muted=true;v.play().catch(()=>{v.controls=true})});
}
function darstellenLachen(w){
  zeige('s-lachen');
  $('lachrunde').textContent=w.phase==='ende'?'Spielende':w.runde?`${w.mitAllen?'Runde':'Witz'} ${w.runde} von ${w.von}`:`${w.von} ${w.mitAllen?'Runden':'Witze'}`;
  $('wasserbox').hidden=w.phase!=='wasser';$('witzbox').hidden=!['witz','pointe','bild'].includes(w.phase);$('lachende').hidden=w.phase!=='ende';
  $('aufbau').textContent=w.aufbau||'';$('aufbau').parentElement.classList.toggle('lang',(w.aufbau||'').length>140);$('pointe').textContent=w.pointe||'';
  vorladen(w.vorladen);
  const bild=w.phase==='bild';$('bild').hidden=!bild;$('aufbau').parentElement.hidden=bild;if(bild)bildZeigen(w);else bildWeg();
  $('lachlos').hidden=$('stimminfo').hidden=$('lachweiter').hidden=!istHost;
  $('lachlos').textContent=w.mitAllen?'Los geht es':'Ersten Witz abspielen';
  $('lachweiter').disabled=w.phase==='witz';$('lachweiter').textContent=w.runde===w.von?'Fertig':w.mitAllen?'Weiter':'Nächster Witz';
}

// ---------- Spielleitung (nur Gastgeber) ----------
let G={z:{phase:'lobby',szene:0,wahl:null}},uhren=[],lauf=0;
const nach=(sek,f)=>uhren.push(setTimeout(f,sek*1000));
const halt=()=>{lauf++;uhren.forEach(clearTimeout);uhren=[]};
// f erst ausführen, wenn alle den Text der Szene lesen konnten, plus Pause
const dann=(pause,f)=>nach(G.lesen+pause,f);
const lesezeit=text=>text?1+text.length*.06:0;
const zufall=a=>a[Math.random()*a.length|0];
const spruch=m=>zufall(SPRUECHE[m]);
function sende(){const z={...G.z,spieler:spieler.map(({id,name,punkte})=>({id,name,punkte}))};Object.values(conns).forEach(c=>c.send(z));darstellen(z)}
// text: Spruch unter der Karte. extra.karte: neuer Text auf der Karte
function szene(text,extra={}){
  G.lesen=lesezeit(text)+lesezeit(extra.karte);
  G.z={...G.z,trinkt:'',verteiler:null,trinker:null,treffer:null,...extra,text,szene:G.z.szene+1};sende();
}
// Zurück in die Lobby. wahl: ID des gewählten Spiels oder null, solange der Gastgeber in der Liste ist
function lobby(wahl){
  halt();stille();G={z:{phase:'lobby',szene:G.z.szene,wahl,varianten:wahl&&gewaehlt.felder.includes('variante')?varianten_():null}};spieler.forEach(p=>p.punkte=0);sende();
}
function spielStart(){
  halt();stille();punktestand={};spieler.forEach(p=>p.punkte=0);
  ({wer:werStart,nie:nieStart,lachen:lachenStart})[gewaehlt.id]();
}
function nieStart(){
  G={z:{phase:'pause',szene:G.z.szene,spiel:'nie'}};
  G.nie=starteNochNie({spieler:()=>spieler,von:+$('runden').value,variante:varianten_()[0],gruppe:()=>gruppe(spieler),
    zeige:z=>{G.z={...G.z,...z};sende()}});
}
function lachenStart(){
  const arten=varianten_(),mitAllen=!einHandy(gewaehlt,arten);
  G={z:{phase:'pause',szene:G.z.szene,spiel:'lachen',varianten:arten}};stimmeBereit(arten.filter(v=>v!=='b'));
  G.lachen=starteNichtLachen({von:+$('runden').value,varianten:arten,
    zeige:w=>{
      G.witz={...w,mitAllen};G.z.phase=w.phase==='ende'?'ende':'pause';
      // Witze hören die anderen nur, ihr Handy zeigt so lange einen Hinweis
      G.z.lachen=mitAllen?{...G.witz,aufbau:'Hört zu! Der Witz kommt vom Handy des Gastgebers.',pointe:''}:null;sende();
    },
    sage:(texte,pause,variante,danach)=>sprich(ctx,texte,pause,variante).then(fertig=>{if(fertig){danach();lache(ctx,variante)}})});
}
// ---------- Trinkregeln "Wer bin ich?" ----------
let alarmNr=Date.now();
const schlucke=n=>`${n} ${n===1?'Schluck':'Schlucke'}`;
function werStart(){
  G={von:+$('runden').value,runde:0,offen:PERSONEN.map((_,i)=>i).sort(()=>Math.random()-.5),z:{szene:G.z.szene,spiel:'wer',gesperrt:[],von:+$('runden').value}};
  const [hallo,los]=GRUSS[spieler.length>1?'v':'e'];
  szene(`${hallo} ${los}`,{phase:'pause',karte:'Wer bin ich?',runde:0,hinweise:[],buzzer:null,falsch:null,wert:0,pid:null});
  dann(1.5,naechsteRunde);
}
function naechsteRunde(){
  halt();
  if(G.runde>=G.von||!G.offen.length){
    const best=Math.max(...spieler.map(p=>p.punkte));
    const sieger=spieler.filter(p=>p.punkte===best).map(p=>p.name).join(' und ');
    szene(spruch('joy'),{phase:'ende',karte:`Gewonnen: ${sieger}`,hinweise:[],buzzer:null,falsch:null,wert:0,pid:null});return;
  }
  G.runde++;G.pid=G.offen.pop();G.idx=-1;G.z.runde=G.runde;hinweis();
}
function hinweis(){
  halt();G.idx++;
  const p=PERSONEN[G.pid],letzter=G.idx===4;
  // Erst der Hinweis allein, der Spruch kommt später dazu
  szene('',{karte:p[3][G.idx],hinweise:p[3].slice(0,G.idx+1),phase:'hinweis',pid:G.pid,buzzer:null,falsch:null,gesperrt:[],wert:5-G.idx});
  dann(3.5,()=>{
    szene(letzter?spruch('hair'):zufall(NACH));
    warten();
  });
}
function warten(){
  const weiter=()=>G.idx<4?hinweis():aufloesen();
  dann(6,()=>{
    szene(spruch('bored'),{falsch:null});
    dann(4,()=>{
      if(G.idx>=2&&G.idx<4){szene(spruch('rage'));dann(3,weiter)}
      else weiter();
    });
  });
}
function aufloesen(){
  halt();
  szene(spruch('sulk'),{phase:'pause',karte:`Es war ${PERSONEN[G.pid][0]}.`,trinkt:spieler.length>1?'Keiner wusste es. Alle trinken 1 Schluck.':'Nicht gewusst. Du trinkst 1 Schluck.',buzzer:null,falsch:null,wert:0});
  dann(3,naechsteRunde);
}
function buzz(id){
  if(G.z.phase!=='hinweis'||G.z.gesperrt.includes(id))return;
  halt();const n=spieler.find(p=>p.id===id).name;
  szene(`${n}! Na dann. Sag den Namen.`,{phase:'antwort',buzzer:id,falsch:null});
  nach(15,()=>pruefe(id,''));
}
function richtig(id,punkte){
  halt();const p=spieler.find(s=>s.id===id);p.punkte+=punkte;
  // Früher Treffer: mehr Schlucke zum Verteilen (3, 3, 2, 2, 1)
  const n=Math.ceil((punkte+1)/2);
  // Erst "Richtig!" auf allen Handys, danach Spruch und Auswahl, wer trinkt
  alarmNr++;G.z={...G.z,phase:'pause',buzzer:null,falsch:null,wert:0,trinkt:'',treffer:{id,nr:alarmNr,name:p.name,loesung:PERSONEN[G.pid][0],punkte}};sende();
  nach(4,()=>nachTreffer(p,n));
}
function nachTreffer(p,n){
  const id=p.id,verteilt=spieler.length>1;
  if(!spieler.includes(p))return naechsteRunde();
  szene(`${p.name}! ${spruch('joy')}`,{phase:'pause',buzzer:null,falsch:null,wert:0,trinkt:verteilt?`${p.name} verteilt ${schlucke(n)}.`:'',verteiler:verteilt?{id,n}:null});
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
  szene(`${n}! ${spruch(m)}`,{phase:'pause',buzzer:null,trinkt:`${n} trinkt 1 Schluck.`,gesperrt:[...G.z.gesperrt,id],falsch:liste.length?{id,name:n,gesagt:liste[0],punkte:5-G.idx}:null});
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
  if(G.z.buzzer===id){G.z.phase='hinweis';G.z.buzzer=null;halt();G.lesen=0;warten()}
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
  gewaehlt=spiel;istHost=true;tonStart();
  const selbst={name:name_()||'Gastgeber',angaben:angaben_()},host=spieler.find(p=>p.id==='host');
  if(host)Object.assign(host,selbst);else spieler.unshift({id:'host',punkte:0,...selbst});
  $('titel').textContent=spiel.name;
  $('runden').parentElement.hidden=!spiel.felder.includes('runden');
  const vorher=varianten_(),moeglich=varianten(spiel);
  $('variante').querySelectorAll('label').forEach(l=>l.remove());auswahl($('variante'),'variante',spiel.mehrfach?[...moeglich,['alle','Alles gemischt']]:moeglich,spiel.mehrfach?'checkbox':'radio');
  const wieder=moeglich.map(([v])=>v).filter(v=>vorher.includes(v));
  (wieder.length?spiel.mehrfach?wieder:wieder.slice(0,1):['l']).forEach(v=>variantenfeld(v).checked=true);
  $('variante').querySelector('legend').textContent=spiel.mehrfach?'Was soll drankommen? Mehreres geht auch.':'Variante';
  $('variante').hidden=!spiel.felder.includes('variante');
  variantenAnzeige();zeige('s-lobby');lobby(spiel.id);
}
// Regeln und Einladen richten sich danach, ob alle ihr Handy brauchen
function variantenAnzeige(){
  const arten=varianten_(),nurHost=einHandy(gewaehlt,arten),alle=variantenfeld('alle');
  if(alle)alle.checked=arten.length===varianten(gewaehlt).length;
  $('regeln').replaceChildren(...regelnFuer(gewaehlt,arten).map(r=>li(r)));
  $('rundenname').textContent=nurHost?'Witze':'Runden';$('einladen').hidden=nurHost;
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
function auswahl(feld,id,werte,typ='radio'){
  feld.append(...werte.map(([wert,text])=>{const x=document.createElement('label'),i=document.createElement('input');i.type=typ;i.name=id;i.value=wert;x.append(i,text);return x}));
  return feld;
}
$('angaben').replaceChildren(...ANGABEN.map(({id,name,werte})=>{
  const f=document.createElement('fieldset'),l=document.createElement('legend');l.textContent=name;f.append(l);
  return auswahl(f,id,werte);
}));
const variantenfeld=v=>document.querySelector(`input[name=variante][value=${v}]`);
const varianten_=()=>[...document.querySelectorAll('input[name=variante]:checked')].map(i=>i.value).filter(v=>v!=='alle');
$('variante').onchange=e=>{
  // "Alles gemischt" wählt alles an oder wieder ab, eine Variante bleibt immer gewählt
  if(e.target.value==='alle')varianten(gewaehlt).forEach(([v])=>variantenfeld(v).checked=e.target.checked||v==='l');
  else if(!varianten_().length)e.target.checked=true;
  variantenAnzeige();G.z.varianten=varianten_();sende();
};
$('spiele').replaceChildren(...SPIELE.map(s=>{
  const b=document.createElement('button'),n=document.createElement('strong'),t=document.createElement('span');
  b.className='voll spiel';b.dataset.spiel=s.id;n.textContent=s.name;t.textContent=s.text;b.append(n,t);b.onclick=()=>spielWaehlen(s);return b;
}));
if(raum){$('join').hidden=false;$('wahl').hidden=true}
let alt=false;try{alt=localStorage.getItem('ab18')==='ja'}catch(e){}
if(alt)zeige('s-start');
$('ab18').onclick=()=>{try{localStorage.setItem('ab18','ja')}catch(e){}zeige('s-start')};
$('host').onclick=eroeffnen;
$('join').onclick=()=>{$('join').disabled=true;tonStart();beitreten()};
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
$('lachlos').onclick=$('lachweiter').onclick=()=>G.lachen.weiter();
$('buzz').onclick=()=>an({art:'buzz'});
$('antwort').onsubmit=e=>{e.preventDefault();const t=$('text').value.trim();if(t)an({art:'antwort',liste:[t]})};
$('gilt').onclick=()=>{const f=G.z.falsch;if(f){G.z.gesperrt=[];richtig(f.id,f.punkte)}};
$('mikro').onclick=()=>{
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){$('mikro').textContent='Keine Spracheingabe, bitte tippen';return}
  const r=new SR();r.lang='de-DE';r.maxAlternatives=5;
  $('mikro').textContent='Ich höre ...';
  r.onresult=e=>{const liste=[...e.results[0]].map(a=>a.transcript);$('mikro').textContent='Verstanden: '+liste[0];an({art:'antwort',liste})};
  r.onerror=()=>$('mikro').textContent='Nicht verstanden. Nochmal';
  r.onend=()=>{if($('mikro').textContent==='Ich höre ...')$('mikro').textContent='Nichts gehört. Nochmal'};
  r.start();
};
