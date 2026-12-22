// Liste der Spiele auf dem Startbildschirm.
// felder: welche Einstellungen vor dem Start erscheinen (IDs aus index.html)
export const SPIELE=[
  {id:'wer',name:'Wer bin ich?',text:'Wer falsch rät, trinkt. Wer richtig rät, lässt trinken. Mit Moderatorin.',min:1,felder:['figur','runden']},
  {id:'nie',name:'Ich hab noch nie',text:'Geheim gebeichtet, öffentlich getrunken. Ab 2\u00a0Personen.',min:2,felder:['variante','runden']},
];

// Varianten wählt der Gastgeber vor dem Start, sie gelten für alle. Ein Spiel nutzt sie,
// sobald 'variante' in seinen Feldern steht.
export const VARIANTEN={l:'Lustig',e:'Erotisch'};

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
