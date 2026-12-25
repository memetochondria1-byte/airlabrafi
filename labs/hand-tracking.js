/* Shared normalized hand input for all Protiva LABS camera experiences. */
class OneEuro {
  constructor({minCutoff=1,beta=.012,dCutoff=1}={}){this.minCutoff=minCutoff;this.beta=beta;this.dCutoff=dCutoff;this.x=null;this.dx=0;this.t=null;}
  alpha(cutoff,dt){const tau=1/(2*Math.PI*cutoff);return 1/(1+tau/dt);}
  filter(value,time){
    if(this.t===null){this.t=time;this.x=value;return value;}
    const dt=Math.max(1/240,(time-this.t)/1000);this.t=time;
    const derivative=(value-this.x)/dt;
    this.dx+=this.alpha(this.dCutoff,dt)*(derivative-this.dx);
    const cutoff=this.minCutoff+this.beta*Math.abs(this.dx);
    this.x+=this.alpha(cutoff,dt)*(value-this.x);
    return this.x;
  }
  reset(){this.x=null;this.dx=0;this.t=null;}
}
export function createHandInput({pinchStart=.34,pinchEnd=.44,graceMs=220}={}){
  const xFilter=new OneEuro(),yFilter=new OneEuro();
  let pinching=false,lastSeen=0,lastPoint=null,released=false;
  function update(lm,time=performance.now()){
    const wrist=lm[0],middleMcp=lm[9],thumb=lm[4],index=lm[8];
    const palm=Math.max(.025,Math.hypot(wrist.x-middleMcp.x,wrist.y-middleMcp.y));
    const ratio=Math.hypot(thumb.x-index.x,thumb.y-index.y)/palm;
    const resumed=!!lastSeen&&!lastPoint;
    const was=pinching;pinching=was?ratio<pinchEnd:ratio<pinchStart;
    // While pinching, anchor the cursor between thumb and index fingertip (the actual grasp point).
    const anchor=pinching?{x:(thumb.x+index.x)/2,y:(thumb.y+index.y)/2}:index;
    const point={x:xFilter.filter(1-anchor.x,time),y:yFilter.filter(anchor.y,time)};
    lastPoint=point;lastSeen=time;released=false;
    return {point,pinch:pinching,pressed:pinching&&!was,released:!pinching&&was,visible:true,ratio,resumed};
  }
  function lost(time=performance.now()){
    if(!lastSeen||time-lastSeen<=graceMs)return {point:lastPoint,pinch:pinching,pressed:false,released:false,visible:!!lastPoint};
    const was=pinching;pinching=false;lastPoint=null;xFilter.reset();yFilter.reset();
    const fire=was&&!released;released=true;
    return {point:null,pinch:false,pressed:false,released:fire,visible:false};
  }
  function reset(){pinching=false;lastSeen=0;lastPoint=null;released=false;xFilter.reset();yFilter.reset();}
  return {update,lost,reset};
}
