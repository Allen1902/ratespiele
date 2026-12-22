// Vergleich der gesprochenen Antwort mit dem Namen
const norm=s=>s.toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').normalize('NFD').replace(/[^a-z0-9 ]/g,'').replace(/\s+/g,' ').trim();
function abstand(a,b){
  let z=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){const n=[i];for(let j=1;j<=b.length;j++)n[j]=Math.min(z[j]+1,n[j-1]+1,z[j-1]+(a[i-1]!==b[j-1]));z=n}
  return z[b.length];
}
export function passt(gesagt,person){
  const w=norm(gesagt).split(' ');
  return [person[0],...person[2]].map(norm).some(ziel=>{
    const n=ziel.split(' ').length;
    for(let i=0;i+n<=w.length;i++){
      const teil=w.slice(i,i+n).join(' ');
      if(abstand(teil,ziel)<=(ziel.length<5?0:Math.floor(ziel.length/5)))return true;
    }
    return false;
  });
}
