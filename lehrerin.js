// Die Lehrerin: realistisches Modell (siehe modelle/LIZENZ.txt), stehend mit aufgenommenen Bewegungen
export function createLehrerin(THREE){
const V=(x,y,z)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion(),S=Math.sin,klemm=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k;
const wurzel=new THREE.Group();wurzel.scale.setScalar(1.85);
const figur=new THREE.Group();wurzel.add(figur);

// ---------- Boden ----------
const boden=new THREE.Mesh(new THREE.CylinderGeometry(.75,.8,.05,64),new THREE.MeshStandardMaterial({color:0x2a2018,roughness:.7}));
boden.position.y=-.027;wurzel.add(boden);

// ---------- Modell laden ----------
const knochen={},gesichter=[],aktionen={};let da=false,mischer=null;
(async()=>{
  const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
  const g=await new GLTFLoader().loadAsync('modelle/lehrerin.glb?v=4');
  g.scene.traverse(o=>{
    if(o.isBone){knochen[o.name.replace(/^Bip01_?/,'').replace(/_/g,'')||'Wurzel']=o}
    if(o.isMesh){o.frustumCulled=false;const m=o.material;if(m.name==='rock')m.side=THREE.DoubleSide;m.metalness=0;m.roughness=.72;
      if(/opacity/.test(m.name)){m.transparent=false;m.alphaTest=.35;m.side=THREE.DoubleSide;m.depthWrite=true}
      if(o.morphTargetDictionary)gesichter.push(o)}
  });
  figur.add(g.scene);wurzel.updateWorldMatrix(true,true);
  mischer=new THREE.AnimationMixer(g.scene);
  for(const c of g.animations){const x=mischer.clipAction(c);x.setLoop(THREE.LoopPingPong,Infinity);x.setEffectiveWeight(0);x.play();aktionen[c.name]=x}
  da=true;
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
  idle:['steh_ruhig','steh_haar'],hint:['steh_reden1','steh_reden2'],bored:['steh_haar','steh_ruhig'],
  cry:['steh_ruhig'],sulk:['steh_ruhig'],hallo:['steh_winken','steh_reden1'],frech:['steh_haar','steh_reden2','steh_reden1'],
  rage:['steh_sauer'],hair:['steh_sauer'],joy:['steh_klatschen'],laugh:['steh_lachen'],kuss:['steh_ruhig'],tanz:['steh_ruhig']};
const gewicht={};let stimmung='',nummer=0,zeit=0;
function bewege(mood,dt){
  const liste=WAHL[mood]||WAHL.idle;
  if(mood!==stimmung){stimmung=mood;nummer=0;zeit=0}
  zeit+=dt;
  if(zeit>aktionen[liste[nummer]].getClip().duration&&liste.length>1){nummer=(nummer+1)%liste.length;zeit=0}
  const name=liste[nummer];let summe=0;
  if(!gewicht[name])aktionen[name].time=0;
  for(const n in aktionen){gewicht[n]=klemm((gewicht[n]??(n===name?1:0))+(n===name?1:-1)*dt/.6,0,1);summe+=gewicht[n]}
  for(const n in aktionen)aktionen[n].setEffectiveWeight(gewicht[n]/(summe||1));
  mischer.update(dt);
}

// ---------- Belohnungen: Luftkuss und Partytanz (berechnet, liegen über der ruhigen Haltung) ----------
const stufe=(a,b,x)=>{const k=klemm((x-a)/(b-a),0,1);return k*k*(3-2*k)};
const welt=v=>figur.localToWorld(v),lokal=o=>figur.worldToLocal(wp(o));
// Arm oder Bein so beugen, dass das Ende am Ziel liegt. pol: Richtung, in die Ellbogen oder Knie zeigen
function beuge(a,b,c,ziel,pol){
  const A=lokal(a),l1=lokal(b).distanceTo(A),l2=lokal(c).distanceTo(lokal(b)),r=ziel.clone().sub(A);
  const d=klemm(r.length(),.05,(l1+l2)*.998);r.normalize();
  const x=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x)),p=pol.clone().addScaledVector(r,-pol.dot(r)).normalize();
  const ende=A.clone().addScaledVector(r,d);
  richte(a,b,welt(A.addScaledVector(r,x).addScaledVector(p,h)));richte(b,c,welt(ende));
}
const kuss={arm:0},tanz={k:0};
function luftkuss(mood,t,dt){
  const z=t%9,an=mood==='kuss'?stufe(.3,1,z)*(1-stufe(3,3.9,z)):0;
  kuss.arm=mix(kuss.arm,an,klemm(dt*10,0,1));if(kuss.arm<.01)return;
  const kopf=lokal(knochen.Head),hand=lokal(knochen.RHand),weg=stufe(1.7,2.3,z);
  // Erst Fingerspitzen an die Lippen, dann öffnet sich der Arm nach vorn
  const lippen=kopf.clone().add(V(-.06,-.055,.2)),vorn=kopf.clone().add(V(-.22,-.1,.42));
  beuge(knochen.RUpperArm,knochen.RForearm,knochen.RHand,hand.lerp(lippen.lerp(vorn,weg),kuss.arm),V(-.6,-1,0));
  const h=lokal(knochen.RHand),q=knochen.RHand.quaternion.clone();
  richte(knochen.RHand,knochen.RFinger2,welt(h.add(V(mix(.6,.1,weg),mix(.75,.9,weg),mix(-.25,.5,weg)))));
  knochen.RHand.quaternion.copy(q.slerp(knochen.RHand.quaternion,kuss.arm));knochen.RHand.updateWorldMatrix(false,true);
}
function partytanz(mood,t,dt){
  tanz.k=mix(tanz.k,mood==='tanz'?1:0,klemm(dt*4,0,1));if(tanz.k<.01)return;
  const k=tanz.k,schlag=t*2,p=schlag*Math.PI,seite=S(p/2),wippen=Math.abs(S(p)),b=knochen;
  // Füße merken, Becken wippen lassen, Beine wieder auf die Füße stellen
  const fuss=['L','R'].map(s=>({s,ort:lokal(b[s+'Foot']),q:wq(b[s+'Foot'])}));
  const w=b.Pelvis,neu=welt(lokal(w).add(V(seite*.06*k,-(.02+.045*wippen)*k,0)));
  w.position.copy(w.parent.worldToLocal(neu));w.updateWorldMatrix(false,true);
  for(const f of fuss){
    const hoch=Math.max(0,f.s==='L'?-seite:seite)*.05*k;
    beuge(b[f.s+'Thigh'],b[f.s+'Calf'],b[f.s+'Foot'],f.ort.add(V(0,hoch,0)),V(0,0,1));setzeWelt(b[f.s+'Foot'],f.q);
  }
  dreh(b.Spine1,0,S(p/2)*.16*k,-seite*.05*k);dreh(b.Spine2,.03*wippen*k,S(p/2)*.12*k,-seite*.05*k);
  dreh(b.Head,.06*wippen*k,0,seite*.1*k);
  // Alle acht Schläge wechseln: Arme oben schwenken, dann Fäuste abwechselnd nach vorn
  const oben=stufe(-.15,.15,S(p/8+.3));
  for(const [s,v] of [['L',1],['R',-1]]){
    const sch=lokal(b[s+'UpperArm']),hand=lokal(b[s+'Hand']);
    const a=sch.clone().add(V(v*.14+seite*.14,.42+.04*wippen,.1)),pump=S(p/2+(v>0?0:Math.PI));
    const c=sch.clone().add(V(v*.1,-.1+pump*.12,.26+pump*.06));
    beuge(b[s+'UpperArm'],b[s+'Forearm'],b[s+'Hand'],hand.lerp(c.lerp(a,oben),k),V(v,-.5,-.1));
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
  if(mood==='tanz')Object.assign(m,{laecheln:.95,braue:.4,squint:.4,mund:.2});
  if(mood==='kuss'){Object.assign(m,{laecheln:.7,braue:.25,squint:.25});if(t%9>2.7&&t%9<3.4)m.zwinker=1}
  const kuesst=mood==='kuss'&&t%9>.9&&t%9<2.2;
  if(kuesst)Object.assign(m,{laecheln:.1,kuss:1,lid:.3});
  else if(spricht){m.mund=Math.max(m.mund*.4,Math.abs(S(t*13))*(.18+.2*Math.abs(S(t*4.7))));m.kuss*=.4}
  const blinzeln=t%3.9<.12?1:0,w=(n,tempo=1)=>weich(n,m[n],r*tempo);
  const lae=w('laecheln'),sch=w('schief'),tr=w('traurig'),bo=w('boese'),br=w('braue'),ei=w('einseitig'),sq=w('squint'),wt=w('weit');
  const lid=w('lid'),zw=w('zwinker',2.5),mu=w('mund',3),ku=w('kuss'),bx=w('bx'),by=w('by'),o=Math.max(0,by),u=Math.max(0,-by),l=Math.max(0,bx),re=Math.max(0,-bx);
  const vo=S(t*7.3),gew=[Math.max(0,vo),Math.max(0,-vo)],sp=spricht&&!kuesst?1:0;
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

// Knochen, die nach den aufgenommenen Bewegungen noch verändert werden
const BEWEGT=['Pelvis','Spine1','Spine2','Neck','Head',...['L','R'].flatMap(s=>['UpperArm','Forearm','Hand','Thigh','Calf','Foot'].map(n=>s+n))];
const kamera=V(0,0,0),gemerkt=[];
let zuvor=0,kopfHoehe=2.2,kopfX=0,blickY=0,blickX=0;
function update(ms,mood,t,spricht,cam){
  const dt=klemm((ms-zuvor)/1000,0,.05),r=dt*7;zuvor=ms;
  if(!da)return;
  for(const[b,q,o]of gemerkt){b.quaternion.copy(q);b.position.copy(o)}
  bewege(mood,dt);
  gemerkt.length=0;for(const b of BEWEGT.map(n=>knochen[n]))gemerkt.push([b,b.quaternion.clone(),b.position.clone()]);
  wurzel.updateWorldMatrix(true,true);
  partytanz(mood,t,dt);luftkuss(mood,t,dt);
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
