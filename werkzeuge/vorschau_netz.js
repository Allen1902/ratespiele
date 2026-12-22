// Nur für die Vorschau: statt echter Handys spielen Berta und Carla als simulierte Mitspielerinnen mit.
import PERSONEN from './personen.js';
export const neuerSchluessel=()=>'vorschau';
export const spielerNetz=()=>Promise.reject(new Error('In der Vorschau nicht möglich'));
export async function gastgeberNetz(raum,schluessel,an){
  const zufall=(a,b)=>a+Math.random()*(b-a),warte=(id,sek,f)=>setTimeout(f,sek*1000);
  const letzte={},stand={};
  ['Berta','Carla'].forEach((name,i)=>warte(name,.8+i*.9,()=>an(name,{art:'neu',name,angaben:{geschlecht:'w'}})));
  function denke(id,z){
    if(!z.phase)return;stand[id]=z;
    const einmal=(k,f)=>{if(letzte[id+k.split(':')[0]]!==k){letzte[id+k.split(':')[0]]=k;f()}};
    if(z.spiel==='nie'&&z.phase==='frage'&&z.dran.includes(id))einmal(`nie:${z.satz}`,()=>warte(id,zufall(1,3),()=>an(id,{art:'nie',ja:Math.random()<.5})));
    if(z.spiel!=='wer')return;
    // Berta buzzert ab dem zweiten Hinweis manchmal
    if(id==='Berta'&&z.phase==='hinweis'&&z.hinweise.length>1)einmal(`buzz:${z.runde}.${z.hinweise.length}`,()=>{if(Math.random()<.4)warte(id,zufall(8,12),()=>{if(stand[id].phase==='hinweis')an(id,{art:'buzz'})})});
    if(z.buzzer===id)einmal(`antwort:${z.szene}`,()=>warte(id,2.5,()=>an(id,{art:'antwort',liste:[Math.random()<.6?PERSONEN[z.pid][0]:'Keine Ahnung']})));
    if(z.verteiler?.id===id)einmal(`gib:${z.szene}`,()=>warte(id,4,()=>an(id,{art:'verteilen',an:'host'})));
    if(z.trinker?.id===id)einmal(`trink:${z.trinker.nr}`,()=>warte(id,3,()=>an(id,{art:'getrunken'})));
  }
  return{server:0,send:(id,d)=>{const z=structuredClone(d);setTimeout(()=>denke(id,z))}};
}
