// Stimme für "Nicht lachen!". Sie spricht nur auf dem Handy des Gastgebers.
// Aufnahmen: voices/witze_<Variante>.json, {Text: mp3 als Base64}. Texte ohne Aufnahme liest das Handy selbst vor.
const geladen={};
let lacher,letzter,quelle,auftrag=0;
const warte=sek=>new Promise(ok=>setTimeout(ok,sek*1000));
const laenge=text=>1+text.length*.07;

// Direkt beim Antippen von "Starten" aufrufen, sonst bleibt das Vorlesen auf dem iPhone stumm
export function stimmeBereit(varianten){
  for(const v of varianten)geladen[v]=geladen[v]||fetch(`voices/witze_${v}.json?v=26`).then(r=>r.ok?r.json():{}).catch(()=>({}));
  // Der Kobold erzählt alles außer den erotischen Witzen, nur er lacht selbst
  if(varianten.some(v=>v!=='e'))lacher=lacher||Promise.all([1,2,3,4,5].map(n=>fetch(`voices/lachen_${n}.mp3?v=26`).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null)));
  try{speechSynthesis.speak(new SpeechSynthesisUtterance(''))}catch(e){}
}
export function stille(){
  auftrag++;try{quelle?.stop()}catch(e){}quelle=null;try{speechSynthesis.cancel()}catch(e){}
}
function vorlesen(text){
  const gelesen=new Promise(ok=>{
    const u=new SpeechSynthesisUtterance(text);u.lang='de-DE';u.rate=.95;u.onend=u.onerror=ok;
    setTimeout(ok,laenge(text)*1800);try{speechSynthesis.speak(u)}catch(e){ok()}
  });
  // Bleibt das Handy stumm, reicht die Zeit trotzdem zum Lesen
  return Promise.all([gelesen,warte(laenge(text)*.6)]);
}
async function abspielen(ctx,mp3){
  const q=ctx.createBufferSource();q.buffer=await ctx.decodeAudioData(Uint8Array.from(atob(mp3),x=>x.charCodeAt(0)).buffer);
  return()=>new Promise(ok=>{quelle=q;q.onended=ok;q.connect(ctx.destination);q.start()});
}
// Ab und zu lacht die Stimme über ihren eigenen Witz, nie zweimal gleich hintereinander
export async function lache(ctx,variante){
  if(variante==='e'||!lacher||Math.random()>.4)return;
  const meins=auftrag,da=(await lacher).filter(l=>l&&l!==letzter);if(!da.length)return;
  letzter=da[Math.random()*da.length|0];
  const b=await ctx.decodeAudioData(letzter.slice(0)).catch(()=>null);
  if(!b||meins!==auftrag)return;
  quelle=ctx.createBufferSource();quelle.buffer=b;quelle.connect(ctx.destination);quelle.start();
}
// Spricht die Texte nacheinander, dazwischen pause Sekunden. Ergebnis: true, wenn nichts dazwischenkam
export async function sprich(ctx,texte,pause,variante){
  stille();const meins=auftrag,clips=await geladen[variante];
  for(let i=0;i<texte.length;i++){
    if(i)await warte(pause);
    const start=clips[texte[i]]&&await abspielen(ctx,clips[texte[i]]).catch(()=>null);
    if(meins!==auftrag)return false;
    await(start?start():vorlesen(texte[i]));
    if(meins!==auftrag)return false;
  }
  return true;
}
