// Figuren mit Mimik, Blickkontakt und kurzen Wegen
export function createFiguren(THREE,scene){
const S=Math.sin,klemm=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k;
let mood='idle',talkUntil=0,t=0,start=null,jetzt=0,who='prof';
// Die Zeit beginnt bei jeder neuen Stimmung bei null, so bewegt sich die Figur auf allen Handys gleich
const setMood=m=>{mood=m;start=jetzt;t=0;talkUntil=0};
const talk=sek=>{talkUntil=t+sek};

scene.add(new THREE.HemisphereLight(0xffffff,0x8a7f9a,1.7));
const sun=new THREE.DirectionalLight(0xfff2e0,1.6);sun.position.set(3,6,5);scene.add(sun);
const rim=new THREE.DirectionalLight(0x9fc4ff,.9);rim.position.set(-4,3,-3);scene.add(rim);
const ramp=new THREE.DataTexture(new Uint8Array([135,200,255]),3,1,THREE.RedFormat);ramp.needsUpdate=true;
const cache={};
const mat=c=>cache[c]||(cache[c]=new THREE.MeshToonMaterial({color:c,gradientMap:ramp}));
const flach=c=>new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide});
const line=new THREE.MeshBasicMaterial({color:0x2b1d1d,side:THREE.BackSide});
function mesh(g,c,p,x=0,y=0,z=0,kontur=true){
  const o=new THREE.Mesh(g,typeof c==='object'?c:mat(c));o.position.set(x,y,z);p.add(o);
  if(kontur){const e=new THREE.Mesh(g,line);e.scale.setScalar(1.04);o.add(e)}return o;
}
const ball=(r,c,p,x,y,z,k)=>mesh(new THREE.SphereGeometry(r,28,20),c,p,x,y,z,k);
const grp=(p,x=0,y=0,z=0)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g};
const box=(w,h,d,c,p,x,y,z,k=false)=>mesh(new THREE.BoxGeometry(w,h,d),c,p,x,y,z,k);
const cyl=(a,b,h,c,p,x,y,z,k)=>mesh(new THREE.CylinderGeometry(a,b,h,28),c,p,x,y,z,k);
const cone=(r,h,c,p,x,y,z,k)=>mesh(new THREE.ConeGeometry(r,h,16),c,p,x,y,z,k);
const torus=(r,w,c,p,x,y,z,arc)=>mesh(new THREE.TorusGeometry(r,w,10,32,arc),c,p,x,y,z,false);
const kapsel=(r,l,c,p,x,y,z,k)=>mesh(new THREE.CapsuleGeometry(r,l,6,16),c,p,x,y,z,k);
const glied=(r,l,c,p)=>kapsel(r,l,c,p,0,-l/2-r/2,0);

const boden=cyl(1.55,1.65,.14,0x8d7bb5,scene,0,-.07,0,false);
const ring=torus(1.3,.035,0xe8dcff,scene,0,.012,0);ring.rotation.x=Math.PI/2;

let man,body,head,aL,aR,lL,lR,gesicht,special;
function arm(s,aermel,hand,w){
  const a=grp(body,s*w,.8,0);ball(.11,aermel,a,0,0,0,false);glied(.09,.34,aermel,a);
  const f=grp(a,0,-.45,0);glied(.075,.3,aermel,f);
  const h=grp(f,0,-.47,0);ball(.12,hand,h,0,0,0).scale.set(1,1.15,.75);ball(.05,hand,h,-s*.11,.02,.04);
  return{a,f,h,s};
}
function bein(s,huefte,hose,schuh,r=.11){
  const l=grp(man,s*huefte,1.2,0);glied(r,.42,hose,l);
  const k=grp(l,0,-.55,0);glied(r*.82,.42,hose,k);
  kapsel(.12,.2,schuh,k,0,-.55,.1).rotation.x=Math.PI/2;
  return{l,k};
}

// ---------- Gesicht ----------
// f: Kopfmitte y und Radien, Augen, Mund. Alles liegt auf der Kopfoberfläche.
function machGesicht(f){
  const flaeche=(x,y,plus=0)=>f.rz*Math.sqrt(Math.max(.02,1-(x/f.rx)**2-((y-f.cy)/f.ry)**2))+plus;
  const augen=[-1,1].map(s=>{
    const r=f.auge,e=grp(head,s*f.abstand,f.augeY,flaeche(s*f.abstand,f.augeY)-r*.5);
    ball(r,0xfffdf8,e,0,0,0,false);
    const blick=grp(e);
    ball(r*.55,f.iris,blick,0,0,r*.62,false).scale.z=.75;
    ball(r*.3,0x120c10,blick,0,0,r*.96,false).scale.z=.45;
    ball(r*.11,flach(0xffffff),blick,r*.2,r*.2,r*1.08,false);
    const kappe=(oben,farbe)=>mesh(new THREE.SphereGeometry(r*1.13,28,14,0,Math.PI*2,oben?0:Math.PI/2,Math.PI/2),
      new THREE.MeshToonMaterial({color:farbe,gradientMap:ramp,side:THREE.DoubleSide}),e,0,0,0,false);
    const oben=kappe(true,f.lid),unten=kappe(false,f.haut);
    const rand=torus(r*1.13,.012,0x3a2326,oben,0,0,0,Math.PI);rand.rotation.x=Math.PI/2;
    const braue=grp(head,s*f.abstand,f.augeY+r+.09,flaeche(s*f.abstand,f.augeY+r+.09,.07));
    const bogen=torus(f.auge*1.15,f.braueDick,f.braue,braue,0,-f.auge*1.0,0,Math.PI*.64);bogen.rotation.z=Math.PI*.18;
    return{s,e,blick,oben,unten,braue,by:braue.position.y};
  });
  // Mund: wird jedes Bild neu geformt (Breite, Öffnung, Lächeln, Schiefe)
  const N=18,teil=(farbe,ord)=>{
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array((N+1)*6),3));
    const idx=[];for(let i=0;i<N;i++){const a=i*2;idx.push(a,a+1,a+2,a+2,a+1,a+3)}g.setIndex(idx);
    const m=new THREE.Mesh(g,flach(farbe));m.frustumCulled=false;m.renderOrder=ord;head.add(m);return g;
  };
  const innen=teil(0x4a0f17,1),zunge=teil(0xd8606a,2),zaehne=teil(f.zahn,2),lippeO=teil(f.lippe,3),lippeU=teil(f.lippe,3);
  function mund(o,laecheln,breit,schief){
    const w=f.mundB*breit,auf=Math.max(0,o)*f.mundH;
    const band=(g,oben,unten,plus)=>{
      const a=g.attributes.position;
      for(let i=0;i<=N;i++){const u=i/N*2-1,x=u*w;
        const basis=f.mundY+laecheln*w*.55*(u*u-.45)+schief*u*w*.32,form=Math.sqrt(Math.max(0,1-u*u));
        const yo=basis+auf*.28*form,yu=basis-auf*.72*form;
        const p=oben(yo,yu,form),q=unten(yo,yu,form);
        a.setXYZ(i*2,x,p,flaeche(x,p,plus));a.setXYZ(i*2+1,x,q,flaeche(x,q,plus));
      }
      a.needsUpdate=true;
    };
    const d=f.lippeDick;
    band(innen,yo=>yo,(yo,yu)=>yu,.012);
    band(lippeO,(yo,yu,k)=>yo+d*(.4+k*.6),yo=>yo,.022);
    band(lippeU,(yo,yu)=>yu,(yo,yu,k)=>yu-d*(.4+k*.6),.022);
    band(zaehne,yo=>yo,(yo,yu,k)=>yo-Math.min(auf*.3,.05)*(k>.25?1:0),.018);
    band(zunge,(yo,yu,k)=>yu+(yo-yu)*.38*k*k,(yo,yu)=>yu,.016);
  }
  return{augen,mund};
}

const make={
prof(){
  const haut=0xf0bd96,haar=0xeceaf2,kittel=0xf6f4ee;
  body=grp(man,0,1.15,0);
  cyl(.3,.52,.95,kittel,body,0,.4,0);box(.19,.58,.05,0xc8323c,body,0,.5,.37).rotation.x=-.22;
  for(const s of[-1,1]){cone(.1,.22,0xc8323c,body,s*.1,.8,.37,false).rotation.z=s*Math.PI/2;ball(.04,0x2f4a7a,body,s*.25,.2,.4,false).scale.z=.4}
  const fleck=ball(.07,0x6fbf4a,body,.24,.5,.34,false);fleck.scale.set(1,.7,.3);
  head=grp(body,0,.92,0);ball(.52,haut,head,0,.48,0);
  for(let i=0;i<34;i++){const a=i*2.4,u=.1+(i%9)*.11,x=S(a)*.5*Math.cos(u*.6),z=Math.cos(a)*.34-.2;
    if(z>.02&&u<.75)continue;cone(.14,.52,haar,head,x,.62+u*.48,z,false).rotation.set(Math.cos(a)*.7,0,-S(a)*1.15)}
  for(const s of[-1,1]){ball(.12,haut,head,s*.52,.45,0);for(let i=0;i<4;i++)cone(.09,.3,haar,head,s*(.5+i*.012),.55-i*.11,-.1,false).rotation.z=-s*(1.3+i*.25)}
  gesicht=machGesicht({cy:.48,rx:.52,ry:.52,rz:.52,auge:.135,abstand:.19,augeY:.6,iris:0x3c7fd6,haut,lid:0xdfa682,
    braue:0x8d88a3,braueDick:.045,mundY:.17,mundB:.16,mundH:.2,lippe:0xa85a4e,lippeDick:.022,zahn:0xf7f2e4});
  ball(.12,0xe59a80,head,0,.42,.55);
  for(const s of[-1,1])kapsel(.055,.2,haar,head,s*.13,.31,.52,false).rotation.z=s*1.2;
  for(const s of[-1,1])torus(.14,.02,0x5b4636,head,s*.17,1.0,.37).rotation.x=-.75;
  box(.08,.022,.03,0x5b4636,head,0,1.0,.39);
  aL=arm(-1,kittel,haut,.36);aR=arm(1,kittel,haut,.36);
  const fl=grp(aR.h,0,-.08,.08);cone(.15,.3,new THREE.MeshToonMaterial({color:0xbfe8ff,gradientMap:ramp,transparent:true,opacity:.6}),fl,0,0,0,false);
  cone(.12,.2,0x6fdc52,fl,0,-.05,0,false);cyl(.045,.045,.14,0xbfe8ff,fl,0,.2,0,false);
  lL=bein(-1,.2,0x3a4a6b,0x5a3724);lR=bein(1,.2,0x3a4a6b,0xc8323c);
},
lehr(){
  const haut=0xeeb48e,haar=0x8a3218,anzug=0x1f7a74;
  body=grp(man,0,1.2,0);
  cyl(.27,.24,.42,anzug,body,0,.21,0);cyl(.31,.27,.45,anzug,body,0,.62,0);
  box(.16,.32,.04,0xfff8ee,body,0,.68,.29);
  for(let i=0;i<3;i++)ball(.028,0xf0b132,body,0,.45-i*.13,.28-i*.012,false);
  torus(.19,.07,0xf0a22c,body,0,.88,0).rotation.x=Math.PI/2;box(.12,.32,.05,0xf0a22c,body,.09,.7,.33).rotation.z=.22;
  head=grp(body,0,.94,0);ball(.43,haut,head,0,.43,0);
  for(let i=0;i<30;i++){const a=Math.PI*.46+(i%15)/14*Math.PI*1.08,y=i<15?.64:.34;ball(.18,haar,head,S(a)*.41,y,Math.cos(a)*.4,false)}
  for(const[x,y,z]of[[0,.86,-.02],[-.22,.8,.12],[.02,.86,.14],[.23,.78,.11],[.34,.66,.1]])ball(.18,haar,head,x,y,z,false);
  gesicht=machGesicht({cy:.43,rx:.43,ry:.43,rz:.43,auge:.11,abstand:.155,augeY:.49,iris:0x2f9d55,haut,lid:0x9a6a9e,
    braue:0x6d2613,braueDick:.022,mundY:.19,mundB:.13,mundH:.17,lippe:0xc0334a,lippeDick:.03,zahn:0xfffaf0});
  ball(.055,0xe59a7c,head,0,.35,.44,false);
  for(const s of[-1,1]){
    const glas=torus(.135,.017,0x2b2b3a,head,s*.165,.485,.485);glas.scale.y=.82;
    ball(.045,0xf0b132,head,s*.44,.27,.04,false);
  }
  box(.07,.017,.02,0x2b2b3a,head,0,.51,.49);
  aL=arm(-1,anzug,haut,.31);aR=arm(1,anzug,haut,.31);
  cyl(.028,.028,.24,0xfff8ee,aR.h,0,-.08,.08,false).rotation.x=1.2;
  lL=bein(-1,.15,0x2d2f45,0x8d1f35,.1);lR=bein(1,.15,0x2d2f45,0x8d1f35,.1);
  const tafel=grp(man,0,0,-.95);box(2.1,1.3,.08,0xa9743f,tafel,0,1.9,0,true);box(1.96,1.16,.02,0x2f5c48,tafel,0,1.9,.05);
  for(const[x,y,w]of[[-.55,2.3,.6],[.45,2.15,.75],[-.5,1.75,.7]])box(w,.022,.01,0xe9f2e4,tafel,x,y,.07);
  for(const s of[-1,1])box(.08,1.3,.08,0xa9743f,tafel,s*.9,.65,0);
},
gob(){
  const haut=0x86b84c,dunkel=0x6c9a38;
  body=grp(man,0,1.15,0);
  ball(.42,haut,body,0,.28,.06);
  for(const s of[-1,1])box(.24,.66,.5,0x84512c,body,s*.31,.45,.02,true).rotation.z=s*.1;
  box(.14,.14,.03,0xd9a441,body,.3,.33,.29);cyl(.36,.46,.3,0x6b4f86,body,0,-.02,0);torus(.4,.045,0x3b2518,body,0,.13,.02).rotation.x=Math.PI/2;
  box(.13,.11,.05,0xf0c24a,body,0,.12,.45,true);
  head=grp(body,0,.62,.08);ball(.5,haut,head,0,.42,0).scale.set(1.12,.94,1);
  for(const s of[-1,1]){const e=cone(.21,.85,haut,head,s*.86,.52,-.05);e.rotation.z=-s*1.3;e.scale.z=.35;
    const i=cone(.12,.62,0xd98f8a,head,s*.82,.52,.03,false);i.rotation.z=-s*1.3;i.scale.z=.2;torus(.075,.02,0xf0c24a,head,s*.82,.36,.04)}
  for(let i=0;i<7;i++)cone(.055,.32,0x2e2030,head,(i-3)*.07,.91,-.02,false).rotation.z=-(i-3)*.22;
  gesicht=machGesicht({cy:.42,rx:.56,ry:.47,rz:.5,auge:.15,abstand:.21,augeY:.55,iris:0xf2b81e,haut,lid:dunkel,
    braue:0x2e2030,braueDick:.038,mundY:.17,mundB:.25,mundH:.22,lippe:0x4f6f2a,lippeDick:.024,zahn:0xf3e9c4});
  ball(.13,dunkel,head,0,.37,.55).scale.set(1,.95,1.5);ball(.03,0x5a7d30,head,.07,.42,.72,false);
  const zaehne=[-1,1].map(s=>cone(.035,.12,0xf3e9c4,head,s*.15,.16,.5,false));
  special=ball(.09,0xd8606a,head,0,.05,.52,false);special.scale.set(1,1.7,.5);
  aL=arm(-1,haut,haut,.44);aR=arm(1,haut,haut,.44);
  lL=bein(-1,.23,haut,0x4a2f1c,.12);lR=bein(1,.23,haut,0x4a2f1c,.12);
}};
const GROESSE={prof:[1,1,1],lehr:[1,1.04,1],gob:[.95,.82,.95]};
const BODEN={prof:0x7d8fd0,lehr:0x9c7fb8,gob:0x8a7a52};
let cur={};
function build(id){
  if(man)scene.remove(man);who=id;special=null;man=grp(scene);make[id]();man.scale.set(...GROESSE[id]);
  boden.material=mat(BODEN[id]);cur={};
}
build('prof');

function teilchen(n,geo,farben){return Array.from({length:n},(_,i)=>{const p=new THREE.Mesh(geo,flach(farben[i%farben.length]));p.visible=false;p.userData.i=i/n;scene.add(p);return p})}
const tears=teilchen(20,new THREE.SphereGeometry(.045,8,8),[0x55b7f0]);
const dampf=teilchen(16,new THREE.SphereGeometry(.1,10,8),[0xf2f2f7]);
const konfetti=teilchen(110,new THREE.PlaneGeometry(.08,.14),[0xe8434f,0xf6b92b,0x2aa9e0,0x52c06a,0x9b59d0]);

// ---------- Mimik je Stimmung ----------
// lid: Augen offen (0 zu, 1 normal, 1.3 weit) · lach: untere Lider · hoch: Brauen · boese: + wütend, - traurig
// schraeg: eine Braue hoch · lae: Mundwinkel · auf: Mund offen · breit · schief · bx/by: Blick zur Seite
const NEUTRAL={lid:1,lach:0,hoch:0,boese:0,schraeg:0,lae:.45,auf:0,breit:1,schief:0,bx:0,by:0,nah:0,zwinker:0};
function mimik(){
  const m={...NEUTRAL},z=t%6;
  if(mood==='idle'){if(z>3.5&&z<4.6)m.bx=.5}
  if(mood==='hallo'){Object.assign(m,{lae:1,breit:1.15,hoch:.04,lach:.35,auf:.18,nah:.45})}
  if(mood==='hint'){Object.assign(m,{hoch:.04,lae:.3,lid:1.1,nah:.55})}
  if(mood==='frech'){Object.assign(m,{lid:.62,schraeg:1,schief:.9,lae:.6,boese:.25,nah:1});
    if(z>1.6&&z<2.5)m.bx=.55;if(z>3&&z<3.5)m.zwinker=1;if(z>4.4){m.hoch=.09;m.schraeg=0;m.lid=1.15}}
  if(mood==='bored'){Object.assign(m,{lid:.48,lae:-.25,breit:.85,schief:-.35,nah:.85});
    if(z>1.5&&z<3){const k=(z-1.5)/1.5*Math.PI*2;m.bx=-Math.cos(k/2)*.6;m.by=S(k/2)*.7;m.lid=.85}
    if(z>4.3){m.auf=1.1;m.breit=.65;m.lid=.05;m.hoch=.08}}
  if(mood==='rage'){Object.assign(m,{boese:1,lid:1.15,lae:-.9,auf:.7,breit:1.25,hoch:-.02,nah:.6})}
  if(mood==='hair'){Object.assign(m,{boese:-.7,lid:1.3,hoch:.1,lae:-.6,auf:.45,nah:.4});m.bx=S(t*9)*.4}
  if(mood==='joy'){Object.assign(m,{lach:.85,hoch:.09,lae:1.2,auf:.85,breit:1.2,nah:.1})}
  if(mood==='cry'){Object.assign(m,{boese:-1,lid:.3,lach:.5,lae:-1.2,auf:.55+S(t*14)*.15,hoch:.03,nah:.55})}
  if(mood==='laugh'){Object.assign(m,{lid:.25,lach:.9,hoch:.06,lae:1.15,auf:.8+Math.abs(S(t*13))*.3,breit:1.25,nah:.7})}
  if(mood==='sulk'){Object.assign(m,{boese:.55,lid:.5,lae:-.85,breit:.7,schief:.4,nah:.3,bx:age()>2&&z<3?0:.7})}
  if(t%3.7<.13)m.lid=0;
  if(t<talkUntil){const k=Math.abs(S(t*15))*(.55+.45*Math.abs(S(t*5.3)));m.auf=Math.max(m.auf*.35,0)+k*.75}
  return m;
}
const age=()=>t;

// ---------- Körper je Stimmung: Arme [seit, vor, Ellbogen], Beine [Hüfte, Knie] ----------
function haltung(){
  const p={x:0,z:0,y:S(t*2.2)*.012,dreh:0,spin:0,vor:0,kx:0,ky:0,kz:0,L:[.22,0,-.15],R:[.22,0,-.15],l:[0,0],r:[0,0]};
  const gehen=(tempo,weit)=>{const c=S(t*tempo);p.l=[c*weit,Math.max(0,-S(t*tempo+1))*weit*1.4];p.r=[-c*weit,Math.max(0,S(t*tempo+1))*weit*1.4];
    p.L[1]=-c*weit*.6;p.y=Math.abs(Math.cos(t*tempo))*.035};
  if(mood==='idle'){p.kz=S(t*.7)*.06}
  if(mood==='hallo'){p.R=[2.35+S(t*9)*.3,-.25,-.35];p.kz=.14;p.dreh=S(t*1.4)*.12}
  if(mood==='hint'){p.x=S(t*.8)*.22;gehen(3.4,.22);p.R=[.5,-.9+S(t*3.1)*.2,-1.5];p.dreh=S(t*.8)*.15;p.vor=.07}
  if(mood==='frech'){p.vor=.2;p.kz=.2+S(t*1.7)*.05;p.L=[.75,.1,-1.9];p.R=(t%6>3)?[.35,-1.35,-1.2+S(t*7)*.15]:[.75,.1,-1.9]}
  if(mood==='bored'){p.r=[-.2+Math.max(0,S(t*11))*-.14,0];p.L=[.25,-1,-1.6];p.R=[.55,-.35,-2.35];p.kz=.22;
    if(t%6>4.3){p.kx=-.25;p.R=[.45,-1.7,-1.8]}}
  if(mood==='rage'){p.x=S(t*23)*.05;p.y=Math.abs(S(t*8))*.14;p.l=[S(t*16)>0?-.7:0,S(t*16)>0?1.1:0];p.r=[S(t*16)<0?-.7:0,S(t*16)<0?1.1:0];
    p.L=[1.9+S(t*25)*.35,-.5,-1.5];p.R=[1.9+S(t*25+2)*.35,-.5,-1.5];p.ky=S(t*26)*.14;p.vor=.14}
  if(mood==='hair'){p.x=S(t*2.6)*.3;gehen(10,.45);p.L=[2.45,-.6+S(t*26)*.16,-2.1];p.R=[2.45,-.6-S(t*26)*.16,-2.1];p.kz=S(t*18)*.1}
  if(mood==='joy'){const j=(t%1)/1;p.y=S(j*Math.PI)*.45;p.spin=(t%3<1)?j*Math.PI*2:0;p.L=[2.5+S(t*14)*.3,0,-.3];p.R=[2.5-S(t*14)*.3,0,-.3];p.l=[-.3*S(j*Math.PI),.7*S(j*Math.PI)];p.r=p.l}
  if(mood==='cry'){p.y=-.04;p.vor=.14;p.kx=.14+S(t*4)*.07;p.kz=S(t*1.8)*.1;const w=S(t*9)*.12;p.L=[.3,-1.15+w,-2.05];p.R=[.3,-1.15-w,-2.05];
    if(t%4>2.6){p.L=[.25,0,-.15];p.R=[.25,0,-.15];p.kx=-.2}}
  if(mood==='laugh'){p.vor=-.16+S(t*14)*.07;p.y=Math.abs(S(t*14))*.045;p.kx=-.14;p.R=[.55,-1.45,-.35];p.L=[.4,-.55,-1.9];
    if(t%3.5>2){p.vor=.3;p.kx=.1;p.L=[.3,-.8+S(t*12)*.4,-1]}}
  if(mood==='sulk'){p.dreh=1.9;p.ky=-.5;p.L=[.1,-.9,-1.9];p.R=[.1,-.9,-1.9];p.kx=-.14;p.r=[Math.max(0,S(t*5))*-.14,0]}
  if(who==='gob'){p.vor+=.2;p.kx-=.16;if(mood==='idle'){p.L=[.2,-1.1,-1.4];p.R=[.2,-1.1,-1.4];p.y=Math.abs(S(t*3))*.06}}
  if(who==='lehr'&&mood==='idle')p.L=[.75,0,-1.9];
  return p;
}

const weich=(k,v,r)=>cur[k]=cur[k]===undefined?v:mix(cur[k],v,r);
const ziel=new THREE.Vector3(),kopfOrt=new THREE.Vector3();
let zuvor=0;
// kamera: Position, zu der die Figur schaut
function update(ms,kamera){
  jetzt=ms;if(start===null)start=ms;t=Math.max(0,ms-start)/1000;
  const r=klemm((ms-zuvor)/1000*9,0,1);zuvor=ms;
  const p=haltung(),m=mimik();
  man.position.set(weich('x',p.x,r),weich('y',p.y,r*2>1?1:r*2),weich('z',p.z,r));
  man.rotation.y=weich('dreh',p.dreh,r)+p.spin;
  body.rotation.x=weich('vor',p.vor,r);
  for(const[o,n,v]of[[aL,'L',p.L],[aR,'R',p.R]]){o.a.rotation.set(weich(n+1,v[1],r),0,o.s*weich(n+0,v[0],r));o.f.rotation.x=weich(n+2,v[2],r)}
  lL.l.rotation.x=weich('a',p.l[0],r);lL.k.rotation.x=weich('b',p.l[1],r);lR.l.rotation.x=weich('c',p.r[0],r);lR.k.rotation.x=weich('d',p.r[1],r);
  // Der Kopf wendet sich dem Spieler zu, die Augen erledigen den Rest
  let zy=0,zx=0;
  if(kamera){ziel.copy(kamera);scene.updateWorldMatrix(true,true);body.worldToLocal(ziel);
    zy=klemm(Math.atan2(ziel.x-head.position.x,ziel.z),-.9,.9);zx=klemm(-Math.atan2(ziel.y-head.position.y-.5,ziel.z),-.4,.4)}
  head.rotation.set(weich('kx',p.kx+zx*.6,r),weich('ky',p.ky+zy*.7,r),weich('kz',p.kz,r));
  head.updateWorldMatrix(true,true);
  for(const a of gesicht.augen){
    let y=0,x=0;
    if(kamera){ziel.copy(kamera);head.worldToLocal(ziel).sub(a.e.position);y=Math.atan2(ziel.x,ziel.z);x=-Math.atan2(ziel.y,Math.hypot(ziel.x,ziel.z))}
    a.blick.rotation.set(klemm(x,-.4,.4)-weich('by',m.by,r*1.4>1?1:r*1.4)*.6,klemm(y,-.5,.5)+weich('bx',m.bx,r)*.7,0);
    const zu=m.zwinker&&a.s>0;
    const offen=weich('lid'+a.s,zu?0:m.lid,klemm(r*3,0,1)),lach=weich('lach'+a.s,zu?.7:m.lach,r*1.5>1?1:r*1.5);
    a.oben.rotation.x=mix(1.45,-.75,Math.min(1,offen))-Math.max(0,offen-1)*1.1;
    a.unten.rotation.x=mix(.95,.12,lach)+(offen<.05?-.95:0);
    const hoch=weich('h'+a.s,m.hoch+(a.s>0?m.schraeg*.1:-m.schraeg*.025),r),boese=weich('g'+a.s,m.boese,r);
    a.braue.position.y=a.by+hoch-Math.max(0,boese)*.045;a.braue.rotation.z=a.s*boese*.42;
  }
  gesicht.mund(weich('auf',m.auf,klemm(r*3.5,0,1)),weich('lae',m.lae,r),weich('breit',m.breit,r),weich('schief',m.schief,r));
  if(special)special.visible=mood==='laugh'||mood==='frech'&&t%6>4.4;

  head.getWorldPosition(kopfOrt);scene.worldToLocal(kopfOrt);
  tears.forEach((o,i)=>{o.visible=mood==='cry';const k=(t*1.5+o.userData.i*2)%1,s=i%2?1:-1;
    o.position.set(kopfOrt.x+s*(.22+k*(.35+o.userData.i*.3)),kopfOrt.y+.56+k*.4-k*k*1.6,kopfOrt.z+.55)});
  dampf.forEach((o,i)=>{o.visible=mood==='rage'||mood==='hair';const k=(t*1.3+o.userData.i*3)%1,s=i%2?1:-1;
    o.position.set(kopfOrt.x+s*(.55+k*.35),kopfOrt.y+.7+k*.6,kopfOrt.z);o.scale.setScalar(.35+k*.8)});
  konfetti.forEach((o,i)=>{o.visible=mood==='joy';const k=(t*.4+o.userData.i*7.3)%1;
    o.position.set(S(i*12.9)*1.5,3.8-k*3.8,S(i*7.7)*1.1);o.rotation.set(t*4+i,t*3,i)});
  return weich('nah',m.nah,r*.35);
}
return{update,setMood,talk,build};
}
