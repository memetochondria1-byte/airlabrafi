import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

/* Shared camera + hand interaction layer for custom Protiva LABS.
   Camera frames are processed locally. Every mounted lab gets pinch-drag,
   open-palm rotation and two-hand camera zoom without experiment-specific code. */
export function createLabEngine({host,scene,camera,renderer,onGesture=()=>{},onReset=()=>{}}){
  let disposed=false,stream=null,tracker=null,raf=0,lastVideoTime=-1,tracking=false;
  let pinch=false,lastPinch=false,lastReset=0,smoothed=null,previousAngle=null,grabTilt=null;
  let dragTarget=null,dragPlane=new THREE.Plane(),dragOffset=new THREE.Vector3(),dragPoint=new THREE.Vector3();
  let previousOpenPoint=null,lastHandSpan=null,zoomDistance=null;
  const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2(),cameraTarget=new THREE.Vector3();
  const video=document.createElement('video');
  video.autoplay=true;video.playsInline=true;video.muted=true;
  Object.assign(video.style,{position:'absolute',right:'16px',top:'58px',width:'clamp(110px,18%,170px)',aspectRatio:'4/3',objectFit:'cover',transform:'scaleX(-1)',borderRadius:'12px',border:'1px solid rgba(126,231,202,.5)',opacity:'0',zIndex:'5',background:'#102629'});
  const cursor=document.createElement('canvas');cursor.width=host.clientWidth||640;cursor.height=host.clientHeight||420;
  Object.assign(cursor.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none',zIndex:'7'});
  const ctx=cursor.getContext('2d');
  const bar=document.createElement('div');bar.className='lab-engine-controls';
  Object.assign(bar.style,{position:'absolute',top:'12px',right:'12px',zIndex:'8',display:'flex',gap:'7px',flexWrap:'wrap',alignItems:'center'});
  const status=document.createElement('span');status.textContent='CAMERA OFF · MOUSE/TOUCH READY';
  Object.assign(status.style,{padding:'8px 10px',borderRadius:'9px',background:'rgba(5,20,22,.86)',color:'#bcebdc',font:'10px monospace'});
  const cameraButton=document.createElement('button');cameraButton.type='button';cameraButton.textContent='Enable hand tracking';
  const resetButton=document.createElement('button');resetButton.type='button';resetButton.textContent='Reset lab';
  for(const b of [cameraButton,resetButton])Object.assign(b.style,{padding:'8px 10px',borderRadius:'9px',border:'1px solid rgba(124,228,199,.3)',background:'#102b2b',color:'#e8fff5',cursor:'pointer'});
  bar.append(status,cameraButton,resetButton);host.style.position='relative';host.append(video,cursor,bar);
  const setStatus=s=>{status.textContent=s;};
  function pointFromLandmarks(lm){
    const raw={x:(1-lm[8].x)*host.clientWidth,y:lm[8].y*host.clientHeight};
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
  function setRayFromPoint(p){
    pointer.set((p.x/Math.max(1,host.clientWidth))*2-1,-(p.y/Math.max(1,host.clientHeight))*2+1);
    raycaster.setFromCamera(pointer,camera);
  }
  function findDraggable(p){
    setRayFromPoint(p);
    const hits=raycaster.intersectObjects(scene.children,true);
    for(const hit of hits){
      let node=hit.object,blocked=false;
      for(let parent=node;parent&&parent!==scene;parent=parent.parent){
        if(parent.userData?.handDraggable===false){blocked=true;break;}
        if(parent.userData?.handDraggable===true){node=parent;break;}
      }
      if(!blocked&&node!==scene&&node.visible!==false&&node.position)return node;
    }
    return null;
  }
  function beginDrag(p){
    dragTarget=findDraggable(p);if(!dragTarget)return;
    dragTarget.updateWorldMatrix(true,false);
    const world=new THREE.Vector3();dragTarget.getWorldPosition(world);
    dragPlane.setFromNormalAndCoplanarPoint(camera.getWorldDirection(new THREE.Vector3()),world);
    setRayFromPoint(p);
    if(raycaster.ray.intersectPlane(dragPlane,dragPoint))dragOffset.copy(world).sub(dragPoint);
    else dragOffset.set(0,0,0);
  }
  function moveDrag(p){
    if(!dragTarget)return;
    setRayFromPoint(p);
    if(!raycaster.ray.intersectPlane(dragPlane,dragPoint))return;
    const world=dragPoint.clone().add(dragOffset);
    if(dragTarget.parent){dragTarget.parent.updateWorldMatrix(true,false);dragTarget.parent.worldToLocal(world);}
    dragTarget.position.copy(world);
  }
  function endDrag(){dragTarget=null;previousOpenPoint=null;}
  function zoomCamera(span){
    if(lastHandSpan!==null&&zoomDistance!==null){
      const ratio=span/Math.max(.001,lastHandSpan);
      const next=THREE.MathUtils.clamp(zoomDistance/ratio,3.2,18);
      const direction=camera.position.clone().sub(cameraTarget).normalize();
      camera.position.copy(cameraTarget).addScaledVector(direction,next);
      camera.lookAt(cameraTarget);
    }
    lastHandSpan=span;zoomDistance=camera.position.distanceTo(cameraTarget);
  }
  function handleHands(hands){
    const now=performance.now();
    if(!hands.length){
      drawCursor(null,false);if(lastPinch){onGesture({type:'release',source:'hand'});endDrag();lastPinch=false;}
      previousOpenPoint=null;lastHandSpan=null;zoomDistance=null;return;
    }
    const lm=hands[0],p=pointFromLandmarks(lm),d=Math.hypot(lm[4].x-lm[8].x,lm[4].y-lm[8].y);
    pinch=lastPinch?(d<.068):(d<.045);drawCursor(p,pinch);
    if(pinch&&!lastPinch){onGesture({type:'press',...p,source:'hand'});beginDrag(p);}
    onGesture({type:'hover',...p,source:'hand'});
    if(pinch&&lastPinch){onGesture({type:'move',...p,source:'hand'});moveDrag(p);}
    if(!pinch&&lastPinch){onGesture({type:'release',...p,source:'hand'});endDrag();grabTilt=null;previousAngle=null;}
    const angle=Math.atan2(lm[8].y-lm[0].y,lm[8].x-lm[0].x);
    const palmTilt=Math.atan2(lm[9].y-lm[0].y,lm[9].x-lm[0].x);
    if(pinch&&!lastPinch){grabTilt=palmTilt;previousAngle=angle;}
    if(pinch&&previousAngle!==null){let delta=angle-previousAngle;while(delta>Math.PI)delta-=Math.PI*2;while(delta< -Math.PI)delta+=Math.PI*2;if(Math.abs(delta)>.16)onGesture({type:'twist',delta,...p,source:'hand'});}
    previousAngle=angle;
    if(pinch&&grabTilt!==null){let tiltDelta=palmTilt-grabTilt;while(tiltDelta>Math.PI)tiltDelta-=Math.PI*2;while(tiltDelta< -Math.PI)tiltDelta+=Math.PI*2;if(Math.abs(tiltDelta)>.28)onGesture({type:'tilt',angle:palmTilt,delta:tiltDelta,...p,source:'hand'});}
    const bothOpen=hands.length>1&&openHand(hands[0])&&openHand(hands[1]);
    if(bothOpen){
      const a=hands[0][9],b=hands[1][9],span=Math.hypot(a.x-b.x,a.y-b.y);
      zoomCamera(span);setStatus('TWO HANDS · MOVE APART / TOGETHER TO ZOOM');
      if(now-lastReset>1800&&span<.12){lastReset=now;onReset();setStatus('TWO HANDS · RESET');}
    }else{
      lastHandSpan=null;zoomDistance=null;
      const isOpen=openHand(lm)&&!pinch;
      if(isOpen){
        if(previousOpenPoint){const dx=p.x-previousOpenPoint.x,dy=p.y-previousOpenPoint.y;scene.rotation.y+=dx/Math.max(1,host.clientWidth)*2.8;scene.rotation.x=THREE.MathUtils.clamp(scene.rotation.x+dy/Math.max(1,host.clientHeight)*2,-.8,.8);}
        previousOpenPoint=p;setStatus('OPEN PALM · ROTATE 3D MODEL');
      }else{previousOpenPoint=null;setStatus(pinch?(dragTarget?'PINCH · OBJECT GRABBED':'PINCH · NO OBJECT UNDER HAND'):'HAND TRACKED · PINCH TO GRAB');}
    }
    lastPinch=pinch;
  }
  async function stopCamera(){
    tracking=false;if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;
    if(tracker){tracker.close();tracker=null;}video.pause();video.srcObject=null;video.style.opacity='0';
    endDrag();cameraButton.textContent='Enable hand tracking';setStatus('CAMERA OFF · MOUSE/TOUCH READY');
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
      tracking=true;video.style.opacity='.94';cameraButton.textContent='Stop camera';setStatus('CAMERA LIVE · LOCAL HAND TRACKING');
      const loop=()=>{if(disposed||!tracking)return;if(video.readyState>=2&&video.currentTime!==lastVideoTime){lastVideoTime=video.currentTime;const r=tracker.detectForVideo(video,performance.now());handleHands(r.landmarks||[]);}raf=requestAnimationFrame(loop);};loop();
    }catch(e){await stopCamera();setStatus(e.name==='NotAllowedError'?'PERMISSION DENIED · ALLOW CAMERA IN SITE SETTINGS':e.name==='NotFoundError'?'NO CAMERA FOUND':e.name==='NotReadableError'?'CAMERA BUSY IN ANOTHER APP':'TRACKER/CAMERA FAILED · '+(e.message||'CHECK LIGHT AND CONNECTION'));console.warn('Protiva LABS camera unavailable:',e);}
    finally{cameraButton.disabled=false;}
  }
  function pointerPosition(e){const r=renderer.domElement.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top};}
  let pointerDown=false,pointerDrag=null;
  const down=e=>{pointerDown=true;renderer.domElement.setPointerCapture?.(e.pointerId);const p=pointerPosition(e);onGesture({type:'press',...p,source:'pointer'});pointerDrag=findDraggable(p);if(pointerDrag){dragTarget=pointerDrag;dragTarget.updateWorldMatrix(true,false);const world=new THREE.Vector3();dragTarget.getWorldPosition(world);dragPlane.setFromNormalAndCoplanarPoint(camera.getWorldDirection(new THREE.Vector3()),world);setRayFromPoint(p);if(raycaster.ray.intersectPlane(dragPlane,dragPoint))dragOffset.copy(world).sub(dragPoint);}};
  const move=e=>{const p=pointerPosition(e);onGesture({type:'hover',...p,source:'pointer'});if(pointerDown){onGesture({type:'move',...p,source:'pointer'});moveDrag(p);}};
  const up=e=>{if(pointerDown)onGesture({type:'release',...pointerPosition(e),source:'pointer'});pointerDown=false;pointerDrag=null;endDrag();};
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