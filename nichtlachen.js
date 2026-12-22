// "Nicht lachen!" wird auf dem Handy des Gastgebers gesteuert und vorgelesen.
// Bilder und Clips erscheinen auf allen verbundenen Handys.
import {WITZE} from './witze.js?v=25';
import {BILDER} from './bilder.js?v=27';
import {vorrat,mischen} from './vorrat.js?v=23';

const lager=vorrat('witze-gespielt');
const KATEGORIEN={...WITZE,b:BILDER};
// Sekunden zwischen Aufbau und Pointe. Nach einer Frage bleibt Zeit zum Raten
const pause=aufbau=>/\?$/.test(aufbau)?3:1.2;
// Jede gewählte Kategorie kommt etwa gleich oft vor, die kleinen zuerst, damit die großen auffüllen können
export function ziehen(varianten,von){
  const nachGroesse=[...varianten].sort((a,b)=>KATEGORIEN[a].length-KATEGORIEN[b].length),liste=[];
  nachGroesse.forEach((v,i)=>{
    const anteil=Math.ceil((von-liste.length)/(nachGroesse.length-i));
    liste.push(...lager.ziehen(KATEGORIEN[v],anteil).map(([text,zusatz])=>({v,text,zusatz})));
  });
  return mischen(liste);
}
// zeige(z): Anzeige, sage(texte,pause,variante,danach): vorlesen, dann weitermachen
export function starteNichtLachen({zeige,sage,von,varianten}){
  const offen=ziehen(varianten,von);
  von=offen.length;
  let runde=0,spricht=false;
  // Das nächste Bild wird schon geladen, damit es überall gleichzeitig erscheint
  const vorladen=()=>offen.findLast(w=>w.v==='b')?.text;
  zeige({phase:'wasser',runde,von,vorladen:vorladen()});
  return{
    weiter(){
      if(spricht)return;
      const w=offen.pop();if(!w)return zeige({phase:'ende',runde,von});
      lager.merken(w.text);runde++;
      if(w.v==='b')return zeige({phase:'bild',runde,von,bild:w.text,beschreibung:w.zusatz,vorladen:vorladen()});
      const z={phase:'witz',runde,von,aufbau:w.text,pointe:'',vorladen:vorladen()};
      spricht=true;zeige(z);
      // Die Pointe erscheint erst, wenn die Stimme sie gesprochen hat
      sage([w.text,w.zusatz],pause(w.text),w.v,()=>{spricht=false;zeige({...z,phase:'pointe',pointe:w.zusatz})});
    },
  };
}
