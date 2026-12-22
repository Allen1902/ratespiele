// Figuren und Animationen
export function createFiguren(THREE,scene,{aufMarker=false}={}){
let mood='idle',since=0,talkUntil=0,t=0;
// Die Zeit beginnt bei jeder neuen Stimmung bei null, so bewegt sich die Figur auf allen Handys gleich
let start=null,jetzt=0;
const setMood=m=>{mood=m;start=jetzt;t=0;since=0;talkUntil=0};
const talk=sek=>{talkUntil=t*1000+sek*1000};
scene.add(new THREE.HemisphereLight(0xffffff,0x777777,1.6));
const sun=new THREE.DirectionalLight(0xffffff,1.7);sun.position.set(3,7,5);scene.add(sun);
const ramp=new THREE.DataTexture(new Uint8Array([90,170,255]),3,1,THREE.RedFormat);ramp.needsUpdate=true;
const mat=c=>new THREE.MeshToonMaterial({color:c,gradientMap:ramp});
const white=mat(0xf4f4f4),skin=mat(0xd6d6d6),hair=mat(0x9a9a9a),dark=mat(0x2a2a2a),black=mat(0x111111);
const line=new THREE.MeshBasicMaterial({color:0x000000,side:THREE.BackSide});
function mesh(g,m,p,x=0,y=0,z=0,outline=true){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;p.add(o);
  if(outline){const e=new THREE.Mesh(g,line);e.scale.setScalar(1.05);o.add(e)}return o}
const ball=(r,m,p,x,y,z,o)=>mesh(new THREE.SphereGeometry(r,24,18),m,p,x,y,z,o);
const limb=(r,l,m,p)=>mesh(new THREE.CapsuleGeometry(r,l,6,14),m,p,0,-l/2-r/2,0);
const grp=(p,x=0,y=0,z=0)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g};

const floor=mesh(new THREE.CylinderGeometry(2.3,2.3,.1,64),mat(0xbdbdbd),scene,0,-.05,0,false);floor.receiveShadow=true;
if(aufMarker){floor.scale.set(.7,1,.7);floor.material.transparent=true;floor.material.opacity=.55}
const smooth=mat(0xc4c4c4),grey=mat(0x6e6e6e);
let man,body,head,aL,aR,lL,lR,eyes,brows,mouth,mouthBase,mouthW,special,who3='prof';
const box3=(w,h,d,m,p,x,y,z,o=false)=>mesh(new THREE.BoxGeometry(w,h,d),m,p,x,y,z,o);
const cyl=(a,b,h,m,p,x,y,z,o)=>mesh(new THREE.CylinderGeometry(a,b,h,24),m,p,x,y,z,o);
const cone=(r,h,m,p,x,y,z,o)=>mesh(new THREE.ConeGeometry(r,h,16),m,p,x,y,z,o);
const torus=(r,w,m,p,x,y,z,arc)=>mesh(new THREE.TorusGeometry(r,w,8,28,arc),m,p,x,y,z,false);
function arm(s,sleeve,hand,w){
  const a=grp(body,s*w,.8,0);limb(.085,.34,sleeve,a);
  const f=grp(a,0,-.45,0);limb(.07,.3,sleeve,f);ball(.11,hand,f,0,-.46,0);
  return{a,f,s};
}
function leg(s,hip,pants,shoe,r=.11){
  const l=grp(man,s*hip,1.2,0);limb(r,.42,pants,l);
  const k=grp(l,0,-.55,0);limb(r*.8,.42,pants,k);
  mesh(new THREE.CapsuleGeometry(.11,.2,6,12),shoe,k,0,-.56,.1).rotation.x=Math.PI/2;
  return{l,k};
}
function face(skinM,y,z,gap,r){
  eyes=[];brows=[];
  for(const s of[-1,1]){
    const e=grp(head,s*gap,y,z);ball(r,white,e,0,0,0,false);ball(r*.48,black,e,0,0,r*.85,false);eyes.push(e);
    brows.push(box3(.23,.05,.07,black,head,s*gap,y+.21,z+.06));
  }
}
const make={
prof(){
  body=grp(man,0,1.15,0);
  cyl(.3,.52,.95,white,body,0,.4,0);box3(.2,.6,.05,dark,body,0,.52,.37).rotation.x=-.22;
  for(const s of[-1,1])cone(.09,.2,black,body,s*.1,.8,.36,false).rotation.z=s*Math.PI/2;
  for(const[x,y]of[[-.22,.25],[.27,.5],[.15,.08]])ball(.055,grey,body,x,y,.43-y*.18,false).scale.z=.3;
  head=grp(body,0,.92,0);ball(.52,skin,head,0,.48,0);
  for(let i=0;i<22;i++){const a=i*2.4,u=.15+(i%7)*.13;cone(.13,.5,hair,head,Math.sin(a)*.5*Math.cos(u*.6),.62+u*.5,Math.cos(a)*.3-.22,false).rotation.set(Math.cos(a)*.6,0,-Math.sin(a)*1.1)}
  face(skin,.53,.45,.18,.11);
  for(const s of[-1,1]){torus(.13,.022,black,head,s*.18,.87,.47);mesh(new THREE.CapsuleGeometry(.07,.24,4,10),hair,head,s*.15,.27,.52).rotation.z=s*1.15;ball(.11,skin,head,s*.52,.45,0)}
  box3(.1,.025,.03,black,head,0,.87,.49);ball(.13,skin,head,0,.4,.54);
  mouth=ball(.1,black,head,0,.14,.45,false);
  aL=arm(-1,white,skin,.36);aR=arm(1,white,skin,.36);
  const fl=grp(aR.f,0,-.55,.08);cone(.14,.28,smooth,fl,0,0,0);cyl(.045,.045,.14,smooth,fl,0,.19,0);
  lL=leg(-1,.2,black,black);lR=leg(1,.2,black,white);
},
lehr(){
  body=grp(man,0,1.2,0);
  cyl(.27,.24,.42,dark,body,0,.21,0);cyl(.31,.27,.45,dark,body,0,.62,0);
  box3(.16,.3,.04,white,body,0,.7,.29);
  torus(.19,.065,grey,body,0,.88,0).rotation.x=Math.PI/2;box3(.11,.32,.05,grey,body,.08,.7,.33).rotation.z=.2;
  head=grp(body,0,.94,0);ball(.4,skin,head,0,.42,0);
  for(let i=0;i<26;i++){const a=Math.PI*.42+(i%13)/12*Math.PI*1.16,y=i<13?.62:.32;ball(.17,dark,head,Math.sin(a)*.38,y,Math.cos(a)*.38,false)}
  for(const[x,y,z]of[[0,.82,0],[-.2,.77,.17],[.02,.8,.2],[.22,.74,.17]])ball(.18,dark,head,x,y,z,false);
  face(skin,.46,.34,.14,.085);
  for(const s of[-1,1]){torus(.09,.022,smooth,head,s*.42,.25,.05).rotation.y=Math.PI/2;box3(.13,.018,.03,black,head,s*.14,.55,.4)}
  ball(.06,skin,head,0,.35,.4);mouth=ball(.085,black,head,0,.19,.36,false);
  aL=arm(-1,dark,skin,.31);aR=arm(1,dark,skin,.31);
  cyl(.03,.03,.22,white,aR.f,0,-.54,.08).rotation.x=1.2;
  lL=leg(-1,.15,dark,black,.1);lR=leg(1,.15,dark,black,.1);
  const board=grp(man,0,0,-1.1);box3(2.1,1.3,.08,black,board,0,2,0,true);
  for(const[x,y,w]of[[-.4,2.35,.8],[.1,2.1,1.3],[-.2,1.85,.9]])box3(w,.025,.01,smooth,board,x,y,.05);
  for(const s of[-1,1])box3(.08,1.4,.08,grey,board,s*.9,.7,0);
},
gob(){
  const g=mat(0x8c8c8c);
  body=grp(man,0,1.15,0);
  ball(.42,g,body,0,.28,.06);
  for(const s of[-1,1])box3(.24,.66,.5,dark,body,s*.31,.45,.02,true).rotation.z=s*.1;
  box3(.13,.13,.03,smooth,body,.3,.33,.29);cyl(.36,.46,.28,grey,body,0,-.02,0);torus(.4,.04,black,body,0,.12,.02).rotation.x=Math.PI/2;
  head=grp(body,0,.62,.08);ball(.5,g,head,0,.42,0).scale.set(1.12,.9,1);
  for(const s of[-1,1]){const e=cone(.2,.85,g,head,s*.86,.52,-.05);e.rotation.z=-s*1.3;e.scale.z=.35;torus(.07,.018,white,head,s*.82,.37,.02)}
  for(let i=0;i<7;i++)cone(.05,.3,black,head,(i-3)*.07,.9,-.02,false).rotation.z=-(i-3)*.22;
  face(g,.52,.42,.19,.12);
  ball(.14,g,head,0,.36,.55).scale.set(1,1,1.5);
  mouth=ball(.15,black,head,0,.14,.43,false);
  for(const s of[-1,1])cone(.04,.14,white,head,s*.12,.17,.52,false);
  special=ball(.09,smooth,head,0,.04,.55,false);special.scale.set(1,1.7,.5);
  aL=arm(-1,g,g,.44);aR=arm(1,g,g,.44);
  lL=leg(-1,.23,g,g,.12);lR=leg(1,.23,g,g,.12);
}};
const SIZE={prof:[1,1,1],lehr:[1,1.04,1],gob:[.95,.8,.95]},MOUTH={prof:1.35,lehr:1.25,gob:1.7};
function build(id){
  if(man)scene.remove(man);who3=id;special=null;man=grp(scene);make[id]();man.scale.set(...SIZE[id]);mouthW=MOUTH[id];
}
build('prof');
function particles(n,geo,m){return Array.from({length:n},(_,i)=>{const p=new THREE.Mesh(geo,m);p.visible=false;p.userData.i=i/n;scene.add(p);return p})}
const tears=particles(24,new THREE.SphereGeometry(.05,8,8),mat(0x888888));
const steam=particles(20,new THREE.SphereGeometry(.12,10,8),new THREE.MeshBasicMaterial({color:0x999999,transparent:true,opacity:.55}));
const conf=[...particles(60,new THREE.PlaneGeometry(.09,.15),new THREE.MeshBasicMaterial({color:0x111111,side:2})),...particles(60,new THREE.PlaneGeometry(.09,.15),new THREE.MeshBasicMaterial({color:0x999999,side:2}))];

const cur={};
function update(ms){
  jetzt=ms;if(start===null)start=ms;t=Math.max(0,ms-start)/1000;const age=t-since,S=Math.sin;
  // Zielhaltung: Position, Körper, Kopf, Arme [seit, vor, Ellbogen], Beine [Hüfte, Knie]
  const p={x:0,z:0,y:0,face:0,lean:0,roll:0,spin:0,hx:0,hy:0,hz:0,L:[.25,0,-.2],R:[.25,0,-.2],l:[0,0],r:[0,0],brow:0,mo:.25};
  const walk=(speed,amp)=>{const c=S(t*speed);p.l=[c*amp,Math.max(0,-S(t*speed+1))*amp*1.4];p.r=[-c*amp,Math.max(0,S(t*speed+1))*amp*1.4];
    p.L[1]=-c*amp*.8;p.R[1]=c*amp*.8;p.y=Math.abs(Math.cos(t*speed))*.07};
  const path=(w,rx,rz)=>{p.x=S(t*w)*rx;p.z=S(t*w*2)*rz;p.face=Math.atan2(Math.cos(t*w)*rx,Math.cos(t*w*2)*2*rz)};
  if(mood==='idle'){p.hy=S(t*.8)*.4;p.y=S(t*2)*.02}
  if(mood==='hint'){path(.9,1.2,.35);walk(6,.55);p.R=[2.4+S(t*5)*.15,-.3,-.7];p.face*=.7;p.brow=-.15}
  if(mood==='bored'){p.z=.7;p.r=[-.25+Math.max(0,S(t*11))*-.12,0];p.L=[.3,-1.1,-1.5];p.R=[.9,0,-1.9];p.hz=S(t*1.3)*.3;p.hx=(age%4<1.4)?.45:0;
    if(age%5>3){p.mo=1.9;p.hx=-.35;p.R=[.5,-2,-1.6]}}
  if(mood==='rage'){p.x=S(t*7)*.5;p.z=.6;p.y=Math.abs(S(t*9))*.3;p.l=[S(t*18)>0?-.9:0,S(t*18)>0?1.4:0];p.r=[S(t*18)<0?-.9:0,S(t*18)<0?1.4:0];
    p.L=[2.3+S(t*25)*.4,-.3,-1.2];p.R=[2.3+S(t*25+2)*.4,-.3,-1.2];p.hy=S(t*30)*.25;p.brow=.5;p.mo=1.7}
  if(mood==='hair'){path(3.2,1.1,.5);walk(13,.8);p.L=[2.5,-.6+S(t*30)*.2,-2];p.R=[2.5,-.6-S(t*30)*.2,-2];p.brow=.3;p.mo=1.5;p.hz=S(t*20)*.15}
  if(mood==='joy'){const j=(age%1.1)/1.1;p.z=.4;p.y=S(j*Math.PI)*.8;p.spin=(age%3.3<1.1)?j*Math.PI*2:0;p.L=[2.6+S(t*14)*.35,0,-.2];p.R=[2.6-S(t*14)*.35,0,-.2];
    p.l=[-.4*S(j*Math.PI),.9*S(j*Math.PI)];p.r=p.l;p.brow=-.3;p.mo=1.8}
  if(mood==='cry'){p.z=.5;p.y=-.5;p.l=[-.1,1.7];p.r=[-.1,1.7];p.lean=.3+S(t*3)*.1;p.hx=age%3<1.5?-.4:.35;const b=Math.max(0,S(t*10));
    p.L=age%3<1.5?[2.2,-.2,-1]:[.3,-1-b*.6,-.3];p.R=age%3<1.5?[2.2,-.2,-1]:[.3,-1.6+b*.6,-.3];p.brow=-.5;p.mo=1.3+S(t*16)*.4}
  if(mood==='laugh'){p.z=.7;p.lean=-.25+S(t*16)*.12;p.y=Math.abs(S(t*16))*.08;p.R=[.2,-1.6,-.1];p.L=[.5,-.7,-1.9];p.hx=-.3;p.brow=-.3;p.mo=1.6+S(t*16)*.5;
    if(age%3.5>2){p.lean=.6;p.L=[.2,-.9+S(t*12)*.5,-.8]}}
  if(mood==='sulk'){p.x=-.3;p.z=-.3;p.face=Math.PI;p.L=[.1,-.9,-1.9];p.R=[.1,-.9,-1.9];p.r=[-.2+Math.max(0,S(t*5))*-.1,0];p.hy=age%4>3?1.4:0;p.hx=-.2;p.brow=.35}
  if(t*1000<talkUntil)p.mo=.4+Math.abs(S(t*17))*1.1;

  if(who3==='gob'){p.lean+=.22;p.hx-=.18;if(mood==='idle'){p.y=Math.abs(S(t*3))*.12;p.L=[.2,-1.1,-1.4];p.R=[.2,-1.1,-1.4]}}
  if(who3==='lehr'&&mood==='idle'){p.L=[.75,0,-1.9];p.face=S(t*.5)*.3;p.hz=.12}
  const flat=[p.x,p.z,p.y,p.lean,p.hx,p.hy,p.hz,...p.L,...p.R,...p.l,...p.r,p.brow];
  flat.forEach((v,i)=>cur[i]=cur[i]===undefined?v:cur[i]+(v-cur[i])*.22);
  const[x,z,y,lean,hx,hy,hz,a0,a1,a2,b0,b1,b2,c0,c1,d0,d1,brow]=Object.values(cur);
  let d=p.face-(cur.face||0);d=Math.atan2(S(d),Math.cos(d));cur.face=(cur.face||0)+d*.18;
  const eng=aufMarker?.4:1;man.position.set(x*eng,y,z*eng);man.rotation.y=cur.face+p.spin;
  body.rotation.x=lean;head.rotation.set(hx,hy,hz);
  for(const[o,s0,s1,s2]of[[aL,a0,a1,a2],[aR,b0,b1,b2]]){o.a.rotation.set(s1,0,o.s*s0);o.f.rotation.x=s2}
  lL.l.rotation.x=c0;lL.k.rotation.x=c1;lR.l.rotation.x=d0;lR.k.rotation.x=d1;
  brows[0].rotation.z=-brow;brows[1].rotation.z=brow;
  mouth.scale.set(mouthW,p.mo,.5);
  eyes.forEach(e=>e.scale.y=(t%3.7<.12)?.1:(mood==='laugh'?.35:1));
  if(special)special.visible=mood==='laugh'||mood==='bored';

  const hp=new THREE.Vector3();head.getWorldPosition(hp);scene.worldToLocal(hp);
  tears.forEach((o,i)=>{o.visible=mood==='cry';const k=(t*1.6+o.userData.i*2)%1,s=i%2?1:-1;
    o.position.set(hp.x+s*(.3+k*(.5+o.userData.i*.4)),hp.y+.6+k*.7-k*k*2.2,hp.z+.5)});
  steam.forEach((o,i)=>{o.visible=mood==='rage'||mood==='hair';const k=(t*1.3+o.userData.i*3)%1,s=i%2?1:-1;
    o.position.set(hp.x+s*(.6+k*.5),hp.y+.7+k*.9,hp.z);o.scale.setScalar(.4+k)});
  conf.forEach((o,i)=>{o.visible=mood==='joy';const k=(t*.45+o.userData.i*7.3)%1;
    o.position.set(S(i*12.9)*2,4-k*4,S(i*7.7)*1.3);o.rotation.set(t*4+i,t*3,i)});

}
return{update,setMood,talk,build};
}
