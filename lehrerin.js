// Die Lehrerin: realistisches Modell (siehe modelle/LIZENZ.txt), sitzt am kleinen Schreibtisch und steht manchmal auf
export function createLehrerin(THREE){
const V=(x,y,z)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion(),S=Math.sin,klemm=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k;
const wurzel=new THREE.Group();wurzel.scale.setScalar(1.85);wurzel.position.x=.5;
const figur=new THREE.Group();wurzel.add(figur);

// ---------- Möbel ----------
const mat=(c,r=.7,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const teil=(g,c,x,y,z,p=wurzel,r,m)=>{const o=new THREE.Mesh(g,mat(c,r,m));o.position.set(x,y,z);p.add(o);return o};
const kiste=(w,h,d,c,x,y,z,p,r)=>teil(new THREE.BoxGeometry(w,h,d),c,x,y,z,p,r);
const rohr=(h,c,x,y,z,p,dick=.016)=>teil(new THREE.CylinderGeometry(dick,dick,h,12),c,x,y,z,p,.35,.6);
teil(new THREE.CylinderGeometry(1.05,1.1,.05,64),0x9b6b43,0,-.027,.1);
const stuhl=new THREE.Group();wurzel.add(stuhl);
kiste(.46,.05,.4,0x7c2d3a,0,.475,-.04,stuhl);kiste(.44,.36,.05,0x7c2d3a,0,.82,-.25,stuhl);
for(const x of[-.2,.2]){rohr(.47,0x333338,x,.235,.12,stuhl);rohr(.47,0x333338,x,.235,-.2,stuhl);rohr(.36,0x333338,x,.64,-.24,stuhl)}
const tisch=new THREE.Group();wurzel.add(tisch);
kiste(.58,.03,.36,0x6e4a2c,0,.718,.37,tisch,.45);
for(const x of[-.27,.27])for(const z of[.21,.53])rohr(.71,0x2c2c30,x,.355,z,tisch,.012);
kiste(.11,.035,.13,0x274b73,.22,.751,.46,tisch);kiste(.1,.028,.12,0x8c2f2f,.22,.783,.46,tisch).rotation.y=.25;
teil(new THREE.CylinderGeometry(.03,.026,.08,20),0xf2efe8,-.23,.773,.48,tisch,.3);
teil(new THREE.SphereGeometry(.032,20,14),0xb3202c,-.14,.765,.5,tisch,.3);

// ---------- Modell laden ----------
const knochen={},gesichter=[],aktionen={};let da=false,mischer=null,dauer=4;
(async()=>{
  const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
  const g=await new GLTFLoader().loadAsync('modelle/lehrerin.glb?v=2');
  g.scene.traverse(o=>{
    if(o.isBone){knochen[o.name.replace(/^Bip01_?/,'').replace(/_/g,'')||'Wurzel']=o}
    if(o.isMesh){o.frustumCulled=false;const m=o.material;m.metalness=0;m.roughness=.72;
      if(/opacity/.test(m.name)){m.transparent=false;m.alphaTest=.35;m.side=THREE.DoubleSide;m.depthWrite=true}
      if(o.morphTargetDictionary)gesichter.push(o)}
  });
  figur.add(g.scene);wurzel.updateWorldMatrix(true,true);
  mischer=new THREE.AnimationMixer(g.scene);
  for(const c of g.animations){const x=mischer.clipAction(c);x.setLoop(THREE.LoopPingPong,Infinity);x.setEffectiveWeight(0);x.play();aktionen[c.name]=x}
  aktionen.aufstehen.timeScale=0;dauer=aktionen.aufstehen.getClip().duration;da=true;
})().catch(e=>console.error('Lehrerin konnte nicht geladen werden',e));

// ---------- Skelett ----------
const wp=o=>o.getWorldPosition(V(0,0,0)),wq=o=>o.getWorldQuaternion(Q());
function setzeWelt(b,q){b.quaternion.copy(wq(b.parent).invert().multiply(q));b.updateWorldMatrix(false,true)}
// Drehung in Achsen der Figur (x nicken, y drehen, z neigen)
function dreh(b,x,y,z){const f=wq(figur),r=f.clone().multiply(Q().setFromEuler(new THREE.Euler(x,y,z))).multiply(f.clone().invert());setzeWelt(b,r.multiply(wq(b)))}
function richte(b,kind,ziel){const a=wp(b),von=wp(kind).sub(a).normalize(),nach=ziel.clone().sub(a).normalize();setzeWelt(b,Q().setFromUnitVectors(von,nach).multiply(wq(b)))}

// ---------- Bewegungen ----------
// Welche aufgenommenen Bewegungen zu welcher Stimmung passen
const WAHL={
  idle:['sitz_locker','sitz_haar','sitz_ruhig'],hint:['sitz_denken','sitz_haar'],bored:['sitz_warten','sitz_gaehnen'],
  cry:['sitz_gesicht'],sulk:['sitz_schulter','sitz_warten'],
  hallo:['steh_winken','steh_reden1'],frech:['steh_haar','steh_reden2','steh_reden1'],rage:['steh_sauer'],hair:['steh_sauer'],
  joy:['steh_klatschen'],laugh:['steh_lachen']};
const gewicht={};let stimmung='',nummer=0,zeit=0,sitzt='sitz_locker',steht='steh_ruhig',u=0;
function bewege(mood,dt){
  const liste=WAHL[mood]||WAHL.idle,stehen=liste[0].startsWith('steh');
  if(mood!==stimmung){stimmung=mood;nummer=0;zeit=0}
  zeit+=dt;
  const laenge=aktionen[liste[nummer]].getClip().duration;
  if(zeit>laenge&&liste.length>1){nummer=(nummer+1)%liste.length;zeit=0}
  const name=liste[nummer];
  if(stehen){if(steht!==name){steht=name;if(!gewicht[name])aktionen[name].time=0}}
  else if(sitzt!==name){sitzt=name;if(!gewicht[name])aktionen[name].time=0}
  u=klemm(u+(stehen?1:-1)*dt*1.8/dauer,0,1);
  const wSitz=klemm(1-u/.15,0,1),wSteh=klemm((u-.82)/.18,0,1);
  for(const[art,aktiv,faktor]of[['sitz',sitzt,wSitz],['steh',steht,wSteh]]){
    const namen=Object.keys(aktionen).filter(n=>n.startsWith(art));let summe=0;
    for(const n of namen){gewicht[n]=klemm((gewicht[n]??(n===aktiv?1:0))+(n===aktiv?1:-1)*dt/.6,0,1);summe+=gewicht[n]}
    for(const n of namen)aktionen[n].setEffectiveWeight(faktor*gewicht[n]/(summe||1));
  }
  aktionen.aufstehen.setEffectiveWeight(1-wSitz-wSteh);aktionen.aufstehen.time=u*(dauer-.01);
  mischer.update(dt);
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

const kamera=V(0,0,0),gemerkt=[];
let zuvor=0,kopfHoehe=2.2,kopfX=.5,blickY=0,blickX=0;
function update(ms,mood,t,spricht,cam){
  const dt=klemm((ms-zuvor)/1000,0,.05),r=dt*7;zuvor=ms;
  if(!da)return;
  for(const[b,q]of gemerkt)b.quaternion.copy(q);
  bewege(mood,dt);
  gemerkt.length=0;for(const b of[knochen.Neck,knochen.Head])gemerkt.push([b,b.quaternion.clone()]);
  wurzel.updateWorldMatrix(true,true);
  // Blick zum Spieler
  kamera.copy(cam||V(0,3,6));figur.worldToLocal(kamera);
  const kopfJetzt=figur.worldToLocal(wp(knochen.Head)),quer=figur.worldToLocal(wp(knochen.LUpperArm)).sub(figur.worldToLocal(wp(knochen.RUpperArm)));
  const koerper=Math.atan2(-quer.z,quer.x);
  const zy=klemm(Math.atan2(kamera.x-kopfJetzt.x,kamera.z-kopfJetzt.z)-koerper,-.6,.6);
  const zx=klemm(-Math.atan2(kamera.y-kopfJetzt.y-.05,Math.hypot(kamera.x-kopfJetzt.x,kamera.z-kopfJetzt.z)),-.25,.25);
  blickY=mix(blickY,zy*.6,klemm(r*.5,0,1));blickX=mix(blickX,zx*.5,klemm(r*.5,0,1));
  dreh(knochen.Neck,blickX*.4,blickY*.4,0);dreh(knochen.Head,blickX*.6,blickY*.6,0);
  mimik(mood,t,spricht,r*1.3);
  const oben=wp(knochen.Head);wurzel.parent.worldToLocal(oben);
  kopfHoehe=mix(kopfHoehe,oben.y,klemm(r*.4,0,1));kopfX=mix(kopfX,oben.x,klemm(r*.3,0,1));
}
// Kameraeinstellung: nah=0 ganze Szene, nah=1 Gesicht und Oberkörper
const sicht=nah=>({x:mix(kopfX*.45,kopfX,nah),y:mix(2.7,kopfHoehe+.12,nah),blick:mix(1.6,kopfHoehe-.08,nah),weit:mix(5.1,2.6,nah)});
return{gruppe:wurzel,update,sicht,geladen:()=>da};
}
