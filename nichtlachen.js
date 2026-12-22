// "Nicht lachen!" läuft komplett auf dem Handy des Gastgebers, die anderen hören nur zu.
import {WITZE} from './witze.js?v=25';
import {vorrat} from './vorrat.js?v=23';

const lager=vorrat('witze-gespielt');
// Sekunden zwischen Aufbau und Pointe. Nach einer Frage bleibt Zeit zum Raten
const pause=aufbau=>/\?$/.test(aufbau)?3:1.2;
// zeige(z): Anzeige, sage(texte,pause,danach): vorlesen, dann weitermachen
export function starteNichtLachen({zeige,sage,von,variante}){
  const offen=lager.ziehen(WITZE[variante],von);
  von=offen.length;
  let runde=0,spricht=false;
  zeige({phase:'wasser',runde,von});
  return{
    weiter(){
      if(spricht)return;
      const w=offen.pop();if(!w)return zeige({phase:'ende',runde,von});
      const z={phase:'witz',runde:++runde,von,aufbau:w[0],pointe:''};
      spricht=true;lager.merken(w[0]);zeige(z);
      // Die Pointe erscheint erst, wenn die Stimme sie gesprochen hat
      sage(w,pause(w[0]),()=>{spricht=false;zeige({...z,phase:'pointe',pointe:w[1]})});
    },
  };
}
