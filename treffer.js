// "Richtig!" über den ganzen Bildschirm, gleichzeitig auf allen Handys.
const $=id=>document.getElementById(id);
let gezeigt=0;
// Kurzer Jubel: drei Töne aufwärts, dann ein Akkord
function jubel(ctx){
  if(!ctx)return;ctx.resume();
  const ton=(hz,ab,dauer)=>{
    const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+.03+ab;
    o.type='triangle';o.frequency.value=hz;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.2,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+dauer);
    o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+dauer);
  };
  [523,659,784].forEach((hz,i)=>ton(hz,i*.13,.25));[523,659,784,1047].forEach(hz=>ton(hz,.42,1.1));
}
// treffer: {id, nr, name, loesung, punkte} oder null. ctx nur übergeben, wenn dieses Handy jubeln soll (Gastgeber)
export function zeigeTreffer(treffer,ich,ctx){
  $('treffer').hidden=!treffer;
  if(!treffer||treffer.nr===gezeigt)return;
  gezeigt=treffer.nr;
  $('trefferwer').textContent=treffer.id===ich?'Du hast es gewusst':`${treffer.name} hat es gewusst`;
  $('trefferloesung').textContent=treffer.loesung;
  $('trefferpunkte').textContent=`+${treffer.punkte} ${treffer.punkte===1?'Punkt':'Punkte'}`;
  $('konfetti').replaceChildren(...Array.from({length:48},()=>{
    const k=document.createElement('i'),z=(a,b)=>a+Math.random()*(b-a);
    k.style.cssText=`left:${z(0,100)}%;width:${z(6,11)}px;height:${z(10,18)}px;animation-delay:${z(0,.9)}s;animation-duration:${z(1.8,3)}s;--weg:${z(-60,60)}px;--dreh:${z(300,900)}deg`;
    return k;
  }));
  jubel(ctx);
}
