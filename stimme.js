// Stimme für "Nicht lachen!". Sie spricht nur auf dem Handy des Gastgebers.
// Aufnahmen: voices/witze_l.json (lustig) und witze_e.json (erotisch), {Text: mp3 als Base64}. Texte ohne Aufnahme liest das Handy selbst vor.
const geladen={};
let aufnahmen,quelle,auftrag=0;
const warte=sek=>new Promise(ok=>setTimeout(ok,sek*1000));
const laenge=text=>1+text.length*.07;

// Direkt beim Antippen von "Starten" aufrufen, sonst bleibt das Vorlesen auf dem iPhone stumm
export function stimmeBereit(variante){
  aufnahmen=geladen[variante]=geladen[variante]||fetch(`voices/witze_${variante}.json?v=23`).then(r=>r.ok?r.json():{}).catch(()=>({}));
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
// Spricht die Texte nacheinander, dazwischen pause Sekunden. Ergebnis: true, wenn nichts dazwischenkam
export async function sprich(ctx,texte,pause){
  stille();const meins=auftrag,clips=await aufnahmen;
  for(let i=0;i<texte.length;i++){
    if(i)await warte(pause);
    const start=clips[texte[i]]&&await abspielen(ctx,clips[texte[i]]).catch(()=>null);
    if(meins!==auftrag)return false;
    await(start?start():vorlesen(texte[i]));
    if(meins!==auftrag)return false;
  }
  return true;
}
