// Spielleitung für "Ich hab noch nie" (läuft nur beim Gastgeber).
// Wer mit Nein antwortet oder nichts sagen will, wird nie angezeigt.
import {SAETZE,BELOHNUNG} from './nochnie_saetze.js?v=22';

const zufall=a=>a[Math.random()*a.length|0];
const mischen=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
// Gespielte Sätze merken, auch wenn der Gastgeber die Seite neu lädt. Nach 12 Stunden beginnt ein neuer Abend.
const SPEICHER='nochnie-gespielt',gespielt=new Set();
try{const m=JSON.parse(localStorage.getItem(SPEICHER));if(m&&Date.now()-m.zeit<12*3600e3)m.saetze.forEach(s=>gespielt.add(s))}catch(e){}
function merken(satz){gespielt.add(satz);try{localStorage.setItem(SPEICHER,JSON.stringify({zeit:Date.now(),saetze:[...gespielt]}))}catch(e){}}
const trifft=(p,fuer)=>!fuer||Object.entries(fuer).every(([k,v])=>p.angaben[k]===v);

// spieler(): aktuelle Liste, zeige(z): Spielstand an alle senden
export function starteNochNie({spieler,zeige,von,variante,gruppe}){
  // Nur Sätze der gewählten Variante, die für jemanden in der Runde passen
  const auswahl=mischen(SAETZE.filter(s=>s[1]===variante&&spieler().some(p=>trifft(p,s[2]))));
  von=Math.min(von,auswahl.length);
  const offen=ziehen();
  // Schon gespielte Sätze kommen erst wieder, wenn alle passenden einmal dran waren
  function ziehen(){
    const frisch=auswahl.filter(s=>!gespielt.has(s[0]));
    if(frisch.length<von){
      auswahl.forEach(s=>gespielt.delete(s[0]));
      return mischen([...frisch,...auswahl.filter(s=>!frisch.includes(s)).slice(0,von-frisch.length)]);
    }
    // Reine Frauen- und Männerrunden: passende Sätze kommen sicher vor
    const passend=gruppe()==='gemischt'?[]:frisch.filter(s=>s[2]).slice(0,Math.ceil(von/2));
    return mischen([...passend,...frisch.filter(s=>!passend.includes(s)).slice(0,von-passend.length)]);
  }
  let runde=0,phase='',dran=[],antworten={};
  const fertig=()=>dran.filter(id=>id in antworten);
  const stand=()=>zeige({fertig:fertig()});

  function weiter(){
    if(phase==='frage'||phase==='ende')return;
    // Sätze überspringen, für die niemand in der Runde passt
    let satz;do satz=offen.pop();while(satz&&!spieler().some(p=>trifft(p,satz[2])));
    if(runde>=von||!satz)return ende();
    runde++;antworten={};merken(satz[0]);phase='frage';
    dran=spieler().filter(p=>trifft(p,satz[2])).map(p=>p.id);
    zeige({phase,runde,von,satz:satz[0],fuer:gruppe()==='gemischt'&&satz[2]||null,dran,fertig:[],ja:[],spruch:''});
  }
  function aufloesen(){
    if(phase!=='frage')return;
    phase='aufloesung';
    const ja=spieler().filter(p=>antworten[p.id]===true);
    ja.forEach(p=>p.punkte++);
    const art=!ja.length?'keiner':ja.length===1?'einer':ja.length===dran.length?'alle':'einige';
    zeige({phase,ja:ja.map(p=>p.name),spruch:zufall(BELOHNUNG[art])});
  }
  function ende(){
    phase='ende';
    const best=Math.max(...spieler().map(p=>p.punkte));
    const namen=spieler().filter(p=>p.punkte===best).map(p=>p.name).join(' und ');
    zeige({phase,ja:[],spruch:best?`Am meisten erlebt: ${namen}.`:'Niemand hat etwas zugegeben. Glauben wir das?'});
  }
  const pruefe=()=>{if(phase==='frage'&&fertig().length===dran.length)aufloesen()};
  weiter();
  return{
    weiter,aufloesen,
    antwort(id,ja){if(phase!=='frage'||!dran.includes(id)||id in antworten)return;antworten[id]=ja===true;stand();pruefe()},
    weg(id){dran=dran.filter(d=>d!==id);if(phase==='frage'){zeige({dran,fertig:fertig()});pruefe()}},
  };
}
