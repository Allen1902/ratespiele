// "Du musst trinken": Vibration, und wo es sie nicht gibt (iPhone), Ton und blinkender Bildschirm.
const $=id=>document.getElementById(id);
let gezeigt=0;
function piepen(ctx){
  if(!ctx)return;ctx.resume();
  for(let i=0;i<3;i++){
    const o=ctx.createOscillator(),g=ctx.createGain(),ab=ctx.currentTime+.05+i*.4;
    o.type='square';o.frequency.value=i%2?660:880;g.gain.setValueAtTime(.25,ab);g.gain.exponentialRampToValueAtTime(.001,ab+.3);
    o.connect(g).connect(ctx.destination);o.start(ab);o.stop(ab+.3);
  }
}
// auftrag: {id, nr, text} oder null. nr steigt mit jedem Auftrag, damit er nur einmal Alarm schlägt
export function alarm(auftrag,ich,ctx){
  const dran=auftrag?.id===ich;
  $('alarm').hidden=!dran;
  if(!dran||auftrag.nr===gezeigt)return;
  gezeigt=auftrag.nr;$('alarmtext').textContent=auftrag.text;
  const vibriert=!!navigator.vibrate?.([400,150,400,150,700]);
  $('alarm').classList.toggle('blinkt',!vibriert);
  if(!vibriert)piepen(ctx);
}
