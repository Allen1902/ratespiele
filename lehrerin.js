// Die Lehrerin: realistisches Modell (siehe modelle/LIZENZ.txt), sitzt am kleinen Schreibtisch und steht manchmal auf
export function createLehrerin(THREE){
const V=(x,y,z)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion(),S=Math.sin,klemm=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k;
const wurzel=new THREE.Group();wurzel.scale.setScalar(1.85);
const figur=new THREE.Group();wurzel.add(figur);

// ---------- Möbel ----------
const mat=(c,r=.7,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const teil=(g,c,x,y,z,p=wurzel,r,m)=>{const o=new THREE.Mesh(g,mat(c,r,m));o.position.set(x,y,z);p.add(o);return o};
const kiste=(w,h,d,c,x,y,z,p,r)=>teil(new THREE.BoxGeometry(w,h,d),c,x,y,z,p,r);
const rohr=(h,c,x,y,z,p,dick=.016)=>teil(new THREE.CylinderGeometry(dick,dick,h,12),c,x,y,z,p,.35,.6);
teil(new THREE.CylinderGeometry(1.05,1.1,.05,64),0x9b6b43,0,-.027,.1);
const stuhl=new THREE.Group();wurzel.add(stuhl);
kiste(.46,.05,.42,0x7c2d3a,0,.475,-.1,stuhl);kiste(.44,.36,.05,0x7c2d3a,0,.82,-.33,stuhl);
for(const x of[-.2,.2]){rohr(.47,0x333338,x,.235,.08,stuhl);rohr(.47,0x333338,x,.235,-.28,stuhl);rohr(.36,0x333338,x,.64,-.32,stuhl)}
const tisch=new THREE.Group();wurzel.add(tisch);
kiste(.66,.035,.4,0x6e4a2c,-.33,.722,.47,tisch,.45);
for(const x of[-.63,-.03])for(const z of[.3,.64])rohr(.71,0x2c2c30,x,.355,z,tisch);
kiste(.19,.045,.14,0x274b73,-.52,.762,.5,tisch);kiste(.18,.035,.13,0x8c2f2f,-.52,.802,.5,tisch).rotation.y=.25;
teil(new THREE.CylinderGeometry(.036,.032,.09,20),0xf2efe8,-.5,.785,.34,tisch,.3);
teil(new THREE.SphereGeometry(.042,20,14),0xb3202c,-.37,.782,.56,tisch,.3);
kiste(.2,.006,.15,0xf4f1e6,-.24,.743,.43,tisch).rotation.y=-.2;

// ---------- Modell laden ----------
const knochen={},ruhe=[],gesichter=[];let da=false,beckenRuhe=1;
(async()=>{
  const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
  const g=await new GLTFLoader().loadAsync('modelle/lehrerin.glb?v=1');
  g.scene.traverse(o=>{
    if(o.isBone){knochen[o.name.replace(/^Bip01_?/,'').replace(/_/g,'')||'Wurzel']=o;ruhe.push([o,o.quaternion.clone(),o.position.clone()])}
    if(o.isMesh){o.frustumCulled=false;const m=o.material;m.metalness=0;m.roughness=.72;
      if(/opacity/.test(m.name)){m.transparent=false;m.alphaTest=.35;m.side=THREE.DoubleSide;m.depthWrite=true}
      if(o.morphTargetDictionary)gesichter.push(o)}
  });
  figur.add(g.scene);wurzel.updateWorldMatrix(true,true);
  beckenRuhe=figur.worldToLocal(knochen.Pelvis.getWorldPosition(V(0,0,0))).y;da=true;
})().catch(e=>console.error('Lehrerin konnte nicht geladen werden',e));

// ---------- Skelett ----------
const wp=o=>o.getWorldPosition(V(0,0,0)),wq=o=>o.getWorldQuaternion(Q());
function setzeWelt(b,q){b.quaternion.copy(wq(b.parent).invert().multiply(q));b.updateWorldMatrix(false,true)}
// Drehung in Achsen der Figur (x nicken, y drehen, z neigen)
function dreh(b,x,y,z){const f=wq(figur),r=f.clone().multiply(Q().setFromEuler(new THREE.Euler(x,y,z))).multiply(f.clone().invert());setzeWelt(b,r.multiply(wq(b)))}
function richte(b,kind,ziel){const a=wp(b),von=wp(kind).sub(a).normalize(),nach=ziel.clone().sub(a).normalize();setzeWelt(b,Q().setFromUnitVectors(von,nach).multiply(wq(b)))}
// Zwei Gelenke so beugen, dass Hand oder Fuß am Ziel ankommt
function greif(a,b,c,zielFig,polFig){
  const T=figur.localToWorld(zielFig.clone()),A=wp(a),l1=A.distanceTo(wp(b)),l2=wp(b).distanceTo(wp(c));
  const richtung=T.clone().sub(A),d=klemm(richtung.length(),Math.abs(l1-l2)+.01,l1+l2-.001);richtung.normalize();
  const pol=polFig.clone().applyQuaternion(wq(figur));pol.addScaledVector(richtung,-pol.dot(richtung)).normalize();
  const cos=klemm((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1);
  richte(a,b,A.clone().addScaledVector(richtung,l1*cos).addScaledVector(pol,l1*Math.sqrt(1-cos*cos)));
  richte(b,c,A.clone().addScaledVector(richtung,d));
}

// ---------- Posen ----------
function pose(mood,t){
  const p={auf:0,vor:0,seit:0,drehung:0,kx:0,ky:0,kz:.07,beine:1,links:'schoss',rechts:'kinn',wippen:0};
  const z=t%8;
  if(mood==='idle'){p.vor=.1;p.kz=.1+S(t*.6)*.05;if(z>5)p.links='haar'}
  if(mood==='hallo'){p.auf=1;p.links='huefte';p.rechts=t<3.2?'winken':t<5.5?'kuss':'locker';p.seit=.05;p.kz=.14}
  if(mood==='hint'){p.vor=.12;p.rechts=z<4?'zeig':'kinn';p.links=z<4?'schoss':'haar';p.kz=.05}
  if(mood==='frech'){p.auf=1;p.links='huefte';p.rechts=t%7>4.6?'kuss':'haar';p.seit=.07+S(t*1.6)*.035;p.drehung=-.18+S(t*.8)*.08;p.kz=-.17;p.kx=.08}
  if(mood==='bored'){p.vor=-.04;p.kz=.2;p.links='schoss';p.beine=(t%9<5)?1:0;if(z>5.6){p.rechts='mund';p.kx=-.2}}
  if(mood==='rage'){p.auf=1;p.vor=.3;p.links='huefte';p.rechts='zeig';p.drehung=-.2;p.kx=-.2;p.ky=S(t*19)*.07;p.kz=0}
  if(mood==='hair'){p.auf=1;p.links='huefte';p.rechts='zeig';p.vor=.1;p.kz=.1}
  if(mood==='joy'){p.auf=1;p.links=p.rechts='klatsch';p.wippen=Math.abs(S(t*6))*.035;p.kz=S(t*5)*.09}
  if(mood==='cry'){p.vor=.1;p.links=p.rechts=t%5<3.2?'gesicht':'schoss';p.kx=.14;p.kz=.14;p.beine=0}
  if(mood==='laugh'){p.vor=-.04+S(t*13)*.035;p.rechts='mund';p.links='schoss';p.kx=-.12;p.kz=.16}
  if(mood==='sulk'){p.drehung=.55;p.ky=t%6>4?-.5:.25;p.links=p.rechts='arme';p.vor=-.03;p.kx=-.08}
  return p;
}
function hand(art,seite,t,kopf,becken){ // seite: +1 linke Hand, -1 rechte Hand
  const s=seite,k=(x,y,z)=>kopf.clone().add(V(x,y,z)),b=(x,y,z)=>becken.clone().add(V(x,y,z));
  switch(art){
    case 'kinn':return[k(s*.035,-.085,.085),V(s*.25,-1,.35),V(-s*.35,1,0)];
    case 'haar':return[k(s*.115,-.03+S(t*2.3)*.025,.0),V(s,-.5,.15),V(-s*.3,1,-.3)];
    case 'huefte':return[b(s*.17,.07,.02),V(s,.1,-.55),V(-s*.3,-1,.5)];
    case 'winken':return[k(s*(.27+S(t*9)*.07),.0,.1),V(s*.6,-1,-.1),V(s*S(t*9)*.4,1,.1)];
    case 'kuss':{const weg=klemm(S(t*3.3)*1.6,0,1);return[k(s*(.02+weg*.1),-.11-weg*.03,.13+weg*.3),V(s*.5,-1,0),V(-s*.2,.5,1)]}
    case 'locker':return[b(s*.24,-.09,.05),V(s*.3,0,-1),V(0,-1,.2)];
    case 'zeig':return[k(s*(.2+S(t*2.7)*.03),-.17+S(t*5)*.015,.24),V(s*.5,-1,0),V(0,1,.25)];
    case 'mund':return[k(s*.02,-.095,.115),V(s*.7,-1,.1),V(-s,.4,0)];
    case 'klatsch':return[k(s*(.035+Math.abs(S(t*11))*.06),-.24,.24),V(s,-.8,0),V(-s*.4,.7,.5)];
    case 'gesicht':return[k(s*.055,-.045,.11),V(s*.35,-1,.2),V(0,1,0)];
    case 'arme':return[b(-s*.1,.27+s*.015,.15),V(s,-.3,.2),V(-s,0,.2)];
    default:return[b(s*.075,.055,.23),V(s,-.2,-.35),V(-s*.35,-.3,1)];
  }
}

// ---------- Mimik ----------
const werte={};
const weich=(n,v,r)=>werte[n]=werte[n]===undefined?v:mix(werte[n],v,klemm(r,0,1));
function mimik(mood,t,spricht,r){
  const m={laecheln:.3,schief:0,traurig:0,boese:0,braue:0,einseitig:0,lid:.08,squint:0,weit:0,mund:0,kuss:0,bx:0,by:0,zwinker:0};
  const z=t%6;
  if(mood==='idle'){m.lid=.18;if(z>3.6&&z<4.6)m.bx=.6}
  if(mood==='hallo'){Object.assign(m,{laecheln:.65,braue:.3,squint:.2});if(t>1.2&&t<1.7)m.zwinker=1;if(t>3.2&&t<5.5)m.kuss=klemm(1-S(t*3.3),0,1)}
  if(mood==='hint'){Object.assign(m,{laecheln:.25,braue:.25})}
  if(mood==='frech'){Object.assign(m,{laecheln:.35,schief:.45,lid:.34,einseitig:.8,squint:.15});if(z>2.6&&z<3.1)m.zwinker=1;if(z>1&&z<2)m.bx=.55;if(t%7>4.6)m.kuss=1}
  if(mood==='bored'){Object.assign(m,{laecheln:0,schief:-.2,lid:.45,einseitig:.3});if(z<2.5){m.bx=-.7;m.by=.5}if(t%8>5.6){m.mund=.8;m.lid=.85}}
  if(mood==='rage'){Object.assign(m,{laecheln:0,boese:.9,traurig:.45,weit:.5,mund:.2})}
  if(mood==='hair'){Object.assign(m,{laecheln:0,braue:.7,weit:.55})}
  if(mood==='joy'){Object.assign(m,{laecheln:.95,braue:.45,squint:.45,mund:.22})}
  if(mood==='cry'){Object.assign(m,{laecheln:0,traurig:.9,braue:.85,lid:.45,kuss:.25,by:-.5})}
  if(mood==='laugh'){Object.assign(m,{laecheln:1,lid:.45,squint:.8,mund:.35+Math.abs(S(t*13))*.2})}
  if(mood==='sulk'){Object.assign(m,{laecheln:0,traurig:.4,boese:.4,kuss:.45,lid:.3,bx:t%6>4?.9:-.4})}
  if(spricht){m.mund=Math.max(m.mund*.4,Math.abs(S(t*13))*(.18+.2*Math.abs(S(t*4.7))));m.kuss*=.4}
  const blinzeln=t%3.9<.12?1:0,w=(n,tempo=1)=>weich(n,m[n],r*tempo);
  const lae=w('laecheln'),sch=w('schief'),tr=w('traurig'),bo=w('boese'),br=w('braue'),ei=w('einseitig'),sq=w('squint'),wt=w('weit');
  const lid=w('lid'),zw=w('zwinker',2.5),mu=w('mund',3),ku=w('kuss'),bx=w('bx'),by=w('by'),o=Math.max(0,by),u=Math.max(0,-by),l=Math.max(0,bx),re=Math.max(0,-bx);
  const vo=S(t*7.3),gew=[Math.max(0,vo),Math.max(0,-vo)],sp=spricht?1:0;
  const f={BrowDownLeft:bo,BrowDownRight:bo,BrowInnerUp:br,BrowOuterUpLeft:br*.6,BrowOuterUpRight:br*.6+ei*.8,
    EyeBlinkLeft:Math.max(blinzeln,lid,zw),EyeBlinkRight:Math.max(blinzeln,lid),EyeSquintLeft:sq,EyeSquintRight:sq,EyeWideLeft:wt,EyeWideRight:wt,
    MouthSmileLeft:lae*1.35+Math.max(0,sch)+zw*.25,MouthSmileRight:lae*1.35+Math.max(0,-sch),MouthDimpleLeft:lae*.4,MouthDimpleRight:lae*.4,MouthUpperUpLeft:Math.max(0,lae-.5)*.6,MouthUpperUpRight:Math.max(0,lae-.5)*.6,NoseSneerLeft:bo*.6,NoseSneerRight:bo*.6,MouthFrownLeft:tr,MouthFrownRight:tr,
    MouthPucker:ku,JawOpen:mu*.55,MouthFunnel:sp*gew[1]*.25,CheekSquintLeft:sq*.5,CheekSquintRight:sq*.5,
    EyeLookOutLeft:l,EyeLookInRight:l,EyeLookInLeft:re,EyeLookOutRight:re,EyeLookUpLeft:o,EyeLookUpRight:o,EyeLookDownLeft:u,EyeLookDownRight:u,
    aa:sp*gew[0]*.3,O:sp*gew[1]*.3,E:sp*Math.abs(S(t*3.1))*.2};
  for(const g of gesichter)for(const[name,i]of Object.entries(g.morphTargetDictionary)){
    const kurz=name.startsWith('AK_')?name.slice(6):name.startsWith('AA_VI')?name.split('_').pop():'';
    g.morphTargetInfluences[i]=klemm(f[kurz]||0,0,1);
  }
}

const sitzBecken=V(0,.6,-.09),kamera=V(0,0,0);
let auf=0,zuvor=0,kopfHoehe=2.2,kopfX=0;
function update(ms,mood,t,spricht,cam){
  const r=klemm((ms-zuvor)/1000*7,0,1);zuvor=ms;
  if(!da)return;
  for(const[b,q,o]of ruhe){b.quaternion.copy(q);b.position.copy(o)}
  wurzel.updateWorldMatrix(true,true);
  const p=pose(mood,t);
  auf=mix(auf,p.auf,klemm(r*.55,0,1));const s=auf*auf*(3-2*auf),w=(n,v,tempo=1)=>weich('p'+n,v,r*tempo);
  const stehen=V(w('stx',p.stx||.4),beckenRuhe-.015+p.wippen,.08),becken=sitzBecken.clone().lerp(stehen,s);
  becken.x+=w('seit',p.seit)*s;
  const P=knochen.Pelvis;P.position.copy(P.parent.worldToLocal(figur.localToWorld(becken.clone())));P.updateWorldMatrix(false,true);
  const drehung=w('drehung',p.drehung),vor=w('vor',p.vor)+4*s*(1-s)*.35,seit=w('seit2',p.seit)*s;
  dreh(P,0,drehung,seit);
  dreh(knochen.Spine1,vor*.55,drehung*.25,-seit*.8);dreh(knochen.Spine2,vor*.45+S(t*1.9)*.008,drehung*.2,-seit*.6);
  // Blick zum Spieler
  kamera.copy(cam||V(0,3,6));figur.worldToLocal(kamera);
  const kopfJetzt=figur.worldToLocal(wp(knochen.Head));
  const zy=klemm(Math.atan2(kamera.x-kopfJetzt.x,kamera.z-kopfJetzt.z)-drehung,-.7,.7);
  const zx=klemm(-Math.atan2(kamera.y-kopfJetzt.y-.05,Math.hypot(kamera.x-kopfJetzt.x,kamera.z-kopfJetzt.z)),-.3,.3);
  const kx=w('kx',p.kx+zx*.7-vor*.7),ky=w('ky',p.ky+zy),kz=w('kz',p.kz);
  dreh(knochen.Neck,kx*.4,ky*.4,kz*.4);dreh(knochen.Head,kx*.6,ky*.6,kz*.6);
  // Beine: sitzend übereinandergeschlagen oder nebeneinander
  const kreuz=w('beine',p.beine,.6)*(1-s),knoechel=.085;
  const fussL=V(.1,knoechel,.3).lerp(V(.45,knoechel,.1),s),fussR=V(-.1,knoechel,.3).lerp(V(.31,knoechel,.16),s);
  fussR.lerp(V(.2,.2,.34),kreuz);
  greif(knochen.LThigh,knochen.LCalf,knochen.LFoot,fussL,V(.1,.3,1));
  greif(knochen.RThigh,knochen.RCalf,knochen.RFoot,fussR,V(-.1+kreuz*.55,.3+kreuz*.8,1));
  for(const fuss of[knochen.LFoot,knochen.RFoot]){const zehe=fuss.children.find(c=>c.isBone);if(zehe)richte(fuss,zehe,figur.localToWorld(figur.worldToLocal(wp(fuss)).add(V(0,-.06,.11))))}
  // Arme
  const kopf=figur.worldToLocal(wp(knochen.Head)).add(V(0,.04,0)),mitte=figur.worldToLocal(wp(P));
  for(const[S_,seite,art]of[['L',1,p.links],['R',-1,p.rechts]]){
    const[ziel,pol,finger]=hand(art,seite,t,kopf,mitte),n=S_;
    const hz=weich(n+'x',ziel.x,r),hy=weich(n+'y',ziel.y,r),hzz=weich(n+'z',ziel.z,r);
    const po=V(weich(n+'px',pol.x,r),weich(n+'py',pol.y,r),weich(n+'pz',pol.z,r));
    greif(knochen[n+'UpperArm'],knochen[n+'Forearm'],knochen[n+'Hand'],V(hz,hy,hzz),po);
    const h=knochen[n+'Hand'],fi=knochen[n+'Finger2'];
    if(fi)richte(h,fi,wp(h).add(V(weich(n+'fx',finger.x,r),weich(n+'fy',finger.y,r),weich(n+'fz',finger.z,r)).applyQuaternion(wq(figur)).multiplyScalar(.1)));
  }
  mimik(mood,t,spricht,r*1.3);
  const oben=wp(knochen.Head);wurzel.parent.worldToLocal(oben);
  kopfHoehe=mix(kopfHoehe,oben.y,r*.4);kopfX=mix(kopfX,oben.x,r*.3);
}
// Kameraeinstellung: nah=0 ganze Szene, nah=1 Gesicht und Oberkörper
const sicht=nah=>({x:mix(kopfX*.45,kopfX,nah),y:mix(2.7,kopfHoehe+.12,nah),blick:mix(1.6,kopfHoehe-.08,nah),weit:mix(5.1,2.6,nah)});
return{gruppe:wurzel,update,sicht,geladen:()=>da};
}
