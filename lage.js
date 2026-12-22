// Ruhige Verankerung der Figur: Der Lagesensor des Handys weiß, wo unten ist.
// Damit steht die Figur auf einem liegenden Marker immer senkrecht, und
// Bewegungen des Handys werden sofort ausgeglichen statt nachgezogen.
const GRAD=Math.PI/180;
let roh=null;
export function sensorStart(){ // muss direkt aus einem Fingertipp aufgerufen werden (iPhone)
  if(sensorStart.an)return;
  const D=window.DeviceOrientationEvent;if(!D)return;
  if(!sensorStart.hoert){sensorStart.hoert=true;addEventListener('deviceorientation',e=>{if(e.beta!=null&&e.gamma!=null)roh=e})}
  // iPhone und neuere Browser fragen nach Erlaubnis, sonst kommen die Werte von selbst
  sensorStart.an=true;
  D.requestPermission?.().then(a=>{if(a!=='granted')sensorStart.an=false}).catch(()=>{sensorStart.an=false});
}
export const sensorDa=()=>!!roh;

export function createLage(THREE){
  const V=THREE.Vector3,Q=THREE.Quaternion;
  const OBEN=new V(0,1,0),X=new V(1,0,0),Z=new V(0,0,1),kipp=new Q().setFromAxisAngle(X,-Math.PI/2);
  const geraet=new Q(),zurueck=new Q(),ort=new V(),dreh=new Q(),P=new V(),R=new Q();
  let S=1,zuletzt=-1e9,jetztDa=false,liegt=true,schief=0,vorher=0;
  function sensorLage(){
    if(!roh)return geraet.identity();
    geraet.setFromEuler(new THREE.Euler(roh.beta*GRAD,(roh.alpha||0)*GRAD,-roh.gamma*GRAD,'YXZ')).multiply(kipp);
    const bild=(screen.orientation?.angle??window.orientation??0)*GRAD;
    return geraet.multiply(new Q().setFromAxisAngle(Z,-bild));
  }
  // gemessen: {ort,dreh,mass} im Kamerabild oder null. Ergebnis: Lage im Kamerabild oder null.
  return function(gemessen,ms){
    const dt=Math.min(.1,Math.max(.001,(ms-vorher)/1000));vorher=ms;
    sensorLage();zurueck.copy(geraet).invert();
    if(gemessen){
      ort.copy(gemessen.ort).applyQuaternion(geraet);
      dreh.copy(geraet).multiply(gemessen.dreh);
      if(sensorDa()){
        const hoch=new V(0,0,1).applyQuaternion(dreh),winkel=hoch.angleTo(OBEN);
        // Liegt der Marker? Erst nach mehreren eindeutigen Messungen umschalten.
        schief=Math.max(0,Math.min(30,schief+(winkel>(liegt?50:30)*GRAD?1:-1)*(liegt?1:-1)));
        if(schief>=30){liegt=!liegt;schief=0}
        if(liegt){
          const rechts=new V(1,0,0).applyQuaternion(dreh);rechts.y=0;
          if(rechts.lengthSq()>1e-6){rechts.normalize();
            dreh.setFromRotationMatrix(new THREE.Matrix4().makeBasis(rechts,new V().crossVectors(OBEN,rechts),OBEN))}
        }
      }
      if(!jetztDa){P.copy(ort);R.copy(dreh);S=gemessen.mass;jetztDa=true}
      else{
        // Zittern (kleine Abweichung) stark dämpfen, echte Bewegung zügig folgen
        const weg=P.distanceTo(ort)/S,dw=R.angleTo(dreh);
        const tempo=(k,a)=>1-Math.exp(-dt*Math.min(20,k+a));
        P.lerp(ort,tempo(1.2,Math.max(0,weg-.03)*60));
        R.slerp(dreh,tempo(1,Math.max(0,dw-.05)*25));
        S+=(gemessen.mass-S)*tempo(1.5,0);
      }
      zuletzt=ms;
    }else if(!jetztDa||ms-zuletzt>(sensorDa()?2500:300)){jetztDa=false;return null}
    return{ort:P.clone().applyQuaternion(zurueck),dreh:zurueck.clone().multiply(R),mass:S};
  };
}
