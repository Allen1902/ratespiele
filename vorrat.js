// Vorrat ohne Wiederholung: Was am Abend schon dran war, kommt erst wieder, wenn alles andere gespielt ist.
// Merkt es sich auch, wenn der Gastgeber die Seite neu lädt. Nach 12 Stunden beginnt ein neuer Abend.
export const mischen=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
export function vorrat(speicher){
  const gespielt=new Set();
  try{const m=JSON.parse(localStorage.getItem(speicher));if(m&&Date.now()-m.zeit<12*3600e3)m.saetze.forEach(s=>gespielt.add(s))}catch(e){}
  return{
    merken(satz){gespielt.add(satz);try{localStorage.setItem(speicher,JSON.stringify({zeit:Date.now(),saetze:[...gespielt]}))}catch(e){}},
    // auswahl: Einträge, deren erstes Feld der Text ist. bevorzugt(eintrag): kommt sicher vor, höchstens die Hälfte
    ziehen(auswahl,anzahl,bevorzugt=()=>false){
      const n=Math.min(anzahl,auswahl.length),alle=mischen([...auswahl]),frisch=alle.filter(s=>!gespielt.has(s[0]));
      if(frisch.length<n){
        alle.forEach(s=>gespielt.delete(s[0]));
        return mischen([...frisch,...alle.filter(s=>!frisch.includes(s)).slice(0,n-frisch.length)]);
      }
      const zuerst=frisch.filter(bevorzugt).slice(0,Math.ceil(n/2));
      return mischen([...zuerst,...frisch.filter(s=>!zuerst.includes(s)).slice(0,n-zuerst.length)]);
    },
  };
}
