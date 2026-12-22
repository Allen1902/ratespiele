// Liste der Spiele auf dem Startbildschirm.
// regeln: kurze Erklärung nach der Auswahl, auch auf den Handys der Mitspieler
// nurHost: läuft nur auf dem Handy des Gastgebers, ohne Einladen
// felder: welche Einstellungen vor dem Start erscheinen (IDs aus index.html)
export const SPIELE=[
  {id:'wer',name:'Wer bin ich?',text:'Wer falsch rät, trinkt. Wer richtig rät, lässt trinken.',min:1,felder:['runden'],regeln:[
    'Gesucht ist eine berühmte Person. Es gibt bis zu fünf Hinweise, von schwer bis leicht.',
    'Wer es weiß, drückt auf "Ich weiß es!" und sagt oder tippt den Namen.',
    'Richtig geraten: Du bekommst Punkte und bestimmst, wer trinkt. Falsch geraten: Du trinkst selbst.',
    'Kommt niemand darauf, trinken alle.']},
  {id:'nie',name:'Ich hab noch nie',text:'Geheim gebeichtet, öffentlich getrunken. Ab 2\u00a0Personen.',min:2,felder:['variante','runden'],regeln:[
    'Auf allen Handys steht derselbe Satz: "Ich hab noch nie ..."',
    'Jede Person antwortet geheim auf dem eigenen Handy.',
    'Wer es schon getan hat, trinkt, und alle sehen den Namen.',
    'Mit "Sag ich nicht" behältst du dein Geheimnis und trinkst nicht.']},
  {id:'lachen',name:'Nicht lachen!',text:'Wasser in den Mund, das Handy erzählt Witze. Wer lacht, trinkt. Ein Handy reicht.',min:1,nurHost:true,felder:['variante','runden'],varianten:['l','c','e'],regeln:[
    'Ihr braucht nur dieses Handy. Legt es in die Mitte und stellt den Ton laut.',
    'Alle nehmen einen kleinen Schluck Wasser und behalten ihn im Mund, am besten im Sitzen.',
    'Das Handy erzählt Witze. Wer lacht, trinkt und nimmt danach neues Wasser.',
    'Weiter geht es mit "Nächster Witz".']},
];

// Varianten wählt der Gastgeber vor dem Start, sie gelten für alle. Ein Spiel nutzt sie,
// sobald 'variante' in seinen Feldern steht.
// Ein Spiel kann mit varianten eigene angeben, sonst gelten Lustig und Erotisch.
export const VARIANTEN={l:'Lustig',c:'Chuck Norris',e:'Erotisch'};
export const varianten=spiel=>(spiel.varianten||['l','e']).map(v=>[v,VARIANTEN[v]]);

// Angaben zur Person. Weitere Angaben oder Auswahlmöglichkeiten einfach ergänzen,
// Startbildschirm und Übertragung richten sich danach.
export const ANGABEN=[
  {id:'geschlecht',name:'Ich bin',werte:[['w','weiblich'],['m','männlich']]},
];
export const pruefeAngaben=a=>Object.fromEntries(ANGABEN.map(({id,werte})=>[id,werte.some(([w])=>w===a?.[id])?a[id]:'']));

// Die Gruppe ergibt sich aus den Angaben aller Personen. Fehlt eine Angabe, gilt die Runde als gemischt.
export const GRUPPEN={frauen:'Frauenrunde',maenner:'Männerrunde',gemischt:'Gemischte Gruppe'};
export function gruppe(spieler){
  const alle=g=>spieler.length>0&&spieler.every(p=>p.angaben.geschlecht===g);
  return alle('w')?'frauen':alle('m')?'maenner':'gemischt';
}
