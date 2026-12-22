// Spielleitung für "Nicht lachen!" (läuft nur beim Gastgeber).
import {WITZE} from './witze.js?v=23';
import {vorrat} from './vorrat.js?v=23';

const lager=vorrat('witze-gespielt');
// spieler(): aktuelle Liste, zeige(z): Spielstand an alle, sage(texte,danach): vorlesen, dann weitermachen, halt(): Vorlesen abbrechen
export function starteNichtLachen({spieler,zeige,sage,halt,von,variante}){
  const offen=lager.ziehen(WITZE[variante],von);
  von=offen.length;
  let runde=0,phase='',bereit=[],lacher=[],alarme=[],nr=Date.now();
  const alle=()=>spieler().every(p=>bereit.includes(p.id));

  // Alle nehmen Wasser in den Mund. Nach einem Lacher füllen nur die nach, die gelacht haben.
  function wasser(){phase='wasser';zeige({phase,runde,von,bereit,lacher:[],alarme,aufbau:'',pointe:'',spruch:''})}
  function witz(){
    if(phase!=='wasser'&&phase!=='pointe')return;
    const w=offen.pop();if(!w)return ende();
    runde++;phase='witz';lacher=[];lager.merken(w[0]);
    zeige({phase,runde,von,bereit,lacher,alarme,aufbau:w[0],pointe:''});
    // Die Pointe steht erst auf den Handys, wenn die Stimme sie gesprochen hat
    sage(w,()=>{phase='pointe';zeige({phase,pointe:w[1]})});
  }
  function ende(){
    phase='ende';halt();
    const min=Math.min(...spieler().map(p=>p.punkte)),namen=spieler().filter(p=>p.punkte===min).map(p=>p.name).join(' und ');
    zeige({phase,lacher:[],alarme:[],aufbau:'',pointe:'',spruch:min===Math.max(...spieler().map(p=>p.punkte))?'Unentschieden. Ihr seid alle gleich standhaft.':`Am standhaftesten: ${namen}.`});
  }
  const pruefe=()=>{if(phase==='wasser'&&spieler().length&&alle())witz()};
  wasser();
  return{
    los(){if(phase==='wasser')witz()},
    weiter(){
      if(phase!=='pointe')return;
      halt();
      if(!offen.length)return ende();
      if(!lacher.length)return witz();
      bereit=bereit.filter(id=>!lacher.includes(id));wasser();
    },
    bereit(id){if(phase!=='wasser'||bereit.includes(id))return;bereit=[...bereit,id];alarme=alarme.filter(a=>a.id!==id);zeige({bereit,alarme});pruefe()},
    // Antippen meldet einen Lacher, nochmal antippen nimmt die Meldung zurück
    gelacht(id){
      const p=spieler().find(p=>p.id===id);if(!p||(phase!=='witz'&&phase!=='pointe'))return;
      if(lacher.includes(id)){lacher=lacher.filter(l=>l!==id);p.punkte--;alarme=alarme.filter(a=>a.id!==id)}
      else{lacher=[...lacher,id];p.punkte++;alarme=[...alarme.filter(a=>a.id!==id),{id,nr:++nr,text:'Du hast gelacht'}]}
      zeige({lacher,alarme});
    },
    getrunken(id){alarme=alarme.filter(a=>a.id!==id);zeige({alarme})},
    weg(id){bereit=bereit.filter(b=>b!==id);lacher=lacher.filter(l=>l!==id);alarme=alarme.filter(a=>a.id!==id);zeige({bereit,lacher,alarme});pruefe()},
  };
}
