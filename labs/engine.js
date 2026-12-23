import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

/* Shared hand + pointer interaction layer for Protiva LABS.
   Camera frames stay local. The host module owns experiment-specific physics. */
export function createLabEngine({host,scene,camera,renderer,onGesture=()=>{},onReset=()=>{}}){
  let disposed=false,stream=null,tracker=null,raf=0,lastVideoTime=-1,tracking=false;
  let pinch=false,lastPinch=false,lastReset=0,smoothed=null,previousAngle=null,grabAngle=null,grabTilt=null;
  const video=document.createElement('video');
  video.autoplay=true;video.playsInline=true;video.muted=true;
  Object.assign(video.style,{position:'absolute',inset:'0',width:'100%',height:'100%',objectFit:'cover',transform:'scaleX(-1)',borderRadius:'0',border:'0',opacity:'0',zIndex:'0',background:'#102629',pointerEvents:'none'});
  const cursor=document.createElement('canvas');cursor.width=host.clientWidth||640;cursor.height=host.clientHeight||420;
  Object.assign(cursor.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none',zIndex:'7'});
  const ctx=cursor.getContext('2d');
  const bar=document.createElement('div');bar.className='lab-engine-controls';
  Object.assign(bar.style,{position:'absolute',top:'12px',right:'12px',zIndex:'8',display:'flex',gap:'7px',flexWrap:'wrap'});
  const status=document.createElement('span');status.textContent='CAMERA OFF · MOUSE/TOUCH READY';
  Object.assign(status.style,{padding:'8px 10px',borderRadius:'9px',background:'rgba(5,20,22,.86)',color:'#bcebdc',font:'10px monospace'});
  const cameraButton=document.createElement('button');cameraButton.type='button';cameraButton.textContent='Enable hand tracking';
  const resetButton=document.createElement('button');resetButton.type='button';resetButton.textContent='Reset lab';
  for(const b of [cameraButton,resetButton])Object.assign(b.style,{padding:'8px 10px',borderRadius:'9px',border:'1px solid rgba(124,228,199,.3)',background:'#102b2b',color:'#e8fff5',cursor:'pointer'});
  bar.append(status,cameraButton,resetButton);host.style.position='relative';host.append(video,cursor,bar);
  const setStatus=s=>{status.textContent=s;const external=host.closest('.protiva-lab-shell')?.querySelector('#lab3d-status');if(external)external.textContent=s;};
  function pointFromLandmarks(lm){
    const w=host.clientWidth||640,h=host.clientHeight||420,vw=video.videoWidth||w,vh=video.videoHeight||h,scale=Math.max(w/vw,h/vh),rw=vw*scale,rh=vh*scale,cropX=(rw-w)/2,cropY=(rh-h)/2;\n    const raw={x:(1-lm[8].x)*rw-cropX,y:lm[8].y*rh-cropY};
    if(!smoothed)smoothed=raw;
    smoothed={x:smoothed.x*.68+raw.x*.32,y:smoothed.y*.68+raw.y*.32};
    return smoothed;
  }
  function drawCursor(p,isPinching){
    ctx.clearRect(0,0,cursor.width,cursor.height);if(!p)return;
    ctx.save();ctx.strokeStyle=isPinching?'#f0b982':'#86f0d4';ctx.fillStyle=isPinching?'rgba(240,185,130,.15)':'rgba(134,240,212,.12)';ctx.lineWidth=2;ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=14;
    ctx.beginPath();ctx.arc(p.x,p.y,isPinching?18:13,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.moveTo(p.x-25,p.y);ctx.lineTo(p.x-8,p.y);ctx.moveTo(p.x+8,p.y);ctx.lineTo(p.x+25,p.y);ctx.moveTo(p.x,p.y-25);ctx.lineTo(p.x,p.y-8);ctx.moveTo(p.x,p.y+8);ctx.lineTo(p.x,p.y+25);ctx.stroke();ctx.restore();
  }
  function openHand(lm){return [8,12,16,20].every((tip,i)=>lm[tip].y<lm[[6,10,14,18][i]].y-.01);}
  function handleHands(hands){
    const now=performance.now();
    if(!hands.length){drawCursor(null,false);if(lastPinch){onGesture({type:'release'});lastPinch=false;}return;}
    const lm=hands[0],p=pointFromLandmarks(lm),d=Math.hypot(lm[4].x-lm[8].x,lm[4].y-lm[8].y);
    pinch=lastPinch?(d<.068):(d<.045);drawCursor(p,pinch);
    if(pinch&&!lastPinch)onGesture({type:'press',...p,source:'hand'});
    onGesture({type:'hover',...p,source:'hand'});if(pinch)onGesture({type:'move',...p,source:'hand'});
    if(!pinch&&lastPinch){onGesture({type:'release',...p,source:'hand'});grabAngle=null;grabTilt=null;previousAngle=null;}
    const angle=Math.atan2(lm[8].y-lm[0].y,lm[8].x-lm[0].x);
    const palmTilt=Math.atan2(lm[9].y-lm[0].y,lm[9].x-lm[0].x);
    if(pinch&&!lastPinch){grabAngle=angle;grabTilt=palmTilt;previousAngle=angle;}
    if(pinch&&previousAngle!==null){let delta=angle-previousAngle;while(delta>Math.PI)delta-=Math.PI*2;while(delta< -Math.PI)delta+=Math.PI*2;if(Math.abs(delta)>.16)onGesture({type:'twist',delta,...p,source:'hand'});}
    previousAngle=angle;
    if(pinch&&grabTilt!==null){let tiltDelta=palmTilt-grabTilt;while(tiltDelta>Math.PI)tiltDelta-=Math.PI*2;while(tiltDelta< -Math.PI)tiltDelta+=Math.PI*2;if(Math.abs(tiltDelta)>.28)onGesture({type:'tilt',angle:palmTilt,delta:tiltDelta,...p,source:'hand'});}
    if(hands.length>1&&openHand(hands[0])&&openHand(hands[1])&&now-lastReset>1800){lastReset=now;onReset();setStatus('TWO OPEN HANDS · RESET');}
    else setStatus(pinch?'HAND PINCH · GRABBED':'HAND TRACKED · PINCH TO INTERACT');
    lastPinch=pinch;
  }
  async function stopCamera(){
    tracking=false;if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;
    if(tracker){tracker.close();tracker=null;}video.pause();video.srcObject=null;video.style.opacity='0';
    cameraButton.textContent='Enable hand tracking';setStatus('CAMERA OFF · MOUSE/TOUCH READY');
  }
  async function startCamera(){
    cameraButton.disabled=true;setStatus('REQUESTING CAMERA PERMISSION…');
    try{
      if(!navigator.mediaDevices?.getUserMedia)throw new Error('Camera API unavailable. Use HTTPS or a supported browser.');
      stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'user',width:{ideal:960},height:{ideal:540}}});
      video.srcObject=stream;await video.play();
      let vision;try{vision=await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm');}
      catch(e){vision=await import('https://unpkg.com/@mediapipe/tasks-vision@0.10.14/+esm');}
      let files;try{files=await vision.FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm');}
      catch(e){files=await vision.FilesetResolver.forVisionTasks('https://unpkg.com/@mediapipe/tasks-vision@0.10.14/wasm');}
      const model='https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';
      try{tracker=await vision.HandLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:model,delegate:'GPU'},runningMode:'VIDEO',numHands:2});}
      catch(e){tracker=await vision.HandLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:model,delegate:'CPU'},runningMode:'VIDEO',numHands:2});}
      tracking=true;video.style.opacity='.34';cameraButton.textContent='Stop camera';setStatus('CAMERA LIVE · LOCAL HAND TRACKING');
      const loop=()=>{if(disposed||!tracking)return;if(video.readyState>=2&&video.currentTime!==lastVideoTime){lastVideoTime=video.currentTime;const r=tracker.detectForVideo(video,performance.now());handleHands(r.landmarks||[]);}raf=requestAnimationFrame(loop);};loop();
    }catch(e){await stopCamera();setStatus(e.name==='NotAllowedError'?'PERMISSION DENIED · ALLOW CAMERA IN SITE SETTINGS':e.name==='NotFoundError'?'NO CAMERA FOUND':e.name==='NotReadableError'?'CAMERA BUSY IN ANOTHER APP':'TRACKER/CAMERA FAILED · '+(e.message||'CHECK LIGHT AND CONNECTION'));console.warn('Protiva LABS camera unavailable:',e);}
    finally{cameraButton.disabled=false;}
  }
  function pointerPosition(e){const r=renderer.domElement.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top};}
  let pointerDown=false;
  const down=e=>{pointerDown=true;renderer.domElement.setPointerCapture?.(e.pointerId);onGesture({type:'press',...pointerPosition(e),source:'pointer'});};
  const move=e=>{const p=pointerPosition(e);onGesture({type:'hover',...p,source:'pointer'});if(pointerDown)onGesture({type:'move',...p,source:'pointer'});};
  const up=e=>{if(pointerDown)onGesture({type:'release',...pointerPosition(e),source:'pointer'});pointerDown=false;};
  renderer.domElement.addEventListener('pointerdown',down);renderer.domElement.addEventListener('pointermove',move);renderer.domElement.addEventListener('pointerup',up);renderer.domElement.addEventListener('pointercancel',up);
  cameraButton.addEventListener('click',()=>tracking?stopCamera():startCamera());resetButton.addEventListener('click',onReset);
  const resize=()=>{cursor.width=Math.max(1,host.clientWidth);cursor.height=Math.max(1,host.clientHeight);};const ro=new ResizeObserver(resize);ro.observe(host);
  function dispose(){
    if(disposed)return;disposed=true;cancelAnimationFrame(raf);stopCamera();ro.disconnect();
    renderer.domElement.removeEventListener('pointerdown',down);renderer.domElement.removeEventListener('pointermove',move);renderer.domElement.removeEventListener('pointerup',up);renderer.domElement.removeEventListener('pointercancel',up);
    cameraButton.removeEventListener('click',startCamera);resetButton.removeEventListener('click',onReset);
    scene.traverse(o=>{o.geometry?.dispose?.();if(Array.isArray(o.material))o.material.forEach(m=>m.dispose?.());else o.material?.dispose?.();});
    renderer.dispose();video.remove();cursor.remove();bar.remove();
  }
  return{dispose,setStatus,stopCamera,startCamera,toggleCamera:()=>tracking?stopCamera():startCamera()};
}
