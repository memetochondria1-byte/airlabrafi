import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

/*
 * Protiva LABS unified hand engine.
 * Shared by custom labs and experiment-lab.js routes. Camera frames are processed
 * locally. Labs provide pickTarget/onGesture hooks; this module owns tracking,
 * gesture state, cursor, dwell activation, drag transforms and camera controls.
 */
export function createLabEngine({
  host, scene, camera, renderer, interactionRoot=null, onGesture=()=>{}, onReset=()=>{},
  cameraButton: externalCameraButton=null, resetButton: externalResetButton=null,
  statusElement=null, pickTarget=null, pointerControls=true,
  onCameraState=()=>{}, onCameraError=()=>{},
  disposeScene=true, disposeRenderer=true, dwellEnabled=true
}) {
  if(!host||!scene||!camera||!renderer) throw new Error('createLabEngine requires host, scene, camera and renderer');
  let disposed=false,stream=null,tracker=null,raf=0,lastVideoTime=-1,tracking=false;
  let pinch=false,lastPinch=false,smoothed=null,previousAngle=null,grabTilt=null;
  let dragTarget=null,dragPlane=new THREE.Plane(),dragOffset=new THREE.Vector3(),dragPoint=new THREE.Vector3();
  let openPoint=null,lastHandSpan=null,zoomDistance=null,dragStart=null,dragMoved=0,vSince=0,vLatched=false;
  let dwellTarget=null,dwellStart=0,dwellFired=false;
  const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2(),cameraTarget=new THREE.Vector3();
  const uiRoot=interactionRoot||host.closest('.faraday-experiment-shell')||host;
  const video=document.createElement('video');video.autoplay=true;video.playsInline=true;video.muted=true;
  Object.assign(video.style,{position:'absolute',right:'16px',top:'58px',width:'clamp(110px,18%,170px)',aspectRatio:'4/3',objectFit:'cover',transform:'scaleX(-1)',borderRadius:'12px',border:'1px solid rgba(126,231,202,.5)',opacity:'0',zIndex:'5',background:'#102629',pointerEvents:'none'});
  const cursor=document.createElement('canvas');cursor.width=uiRoot.clientWidth||640;cursor.height=uiRoot.clientHeight||420;
  Object.assign(cursor.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none',zIndex:'7'});
  const ctx=cursor.getContext('2d');
  const bar=document.createElement('div');bar.className='lab-engine-controls';
  Object.assign(bar.style,{position:'absolute',top:'12px',right:'12px',zIndex:'8',display:'flex',gap:'7px',flexWrap:'wrap',alignItems:'center'});
  const miniStatus=document.createElement('span');miniStatus.textContent='CAMERA OFF';
  Object.assign(miniStatus.style,{padding:'7px 9px',borderRadius:'9px',background:'rgba(5,20,22,.86)',color:'#bcebdc',font:'10px monospace'});
  const proxyCamera=ownProxyButton('Enable camera'),proxyReset=ownProxyButton('Reset lab');
  function ownProxyButton(label){const b=document.createElement('button');b.type='button';b.textContent=label;Object.assign(b.style,{padding:'8px 10px',borderRadius:'9px',border:'1px solid rgba(124,228,199,.3)',background:'#102b2b',color:'#e8fff5',cursor:'pointer'});return b;}
  const ownStatus=!statusElement;const status=statusElement||document.createElement('span');status.textContent='CAMERA OFF · MOUSE/TOUCH READY';
  Object.assign(status.style,{padding:'8px 10px',borderRadius:'9px',background:'rgba(5,20,22,.86)',color:'#bcebdc',font:'10px monospace'});
  const cameraButton=externalCameraButton||document.createElement('button');
  const resetButton=externalResetButton||document.createElement('button');
  const ownCamera=!externalCameraButton,ownReset=!externalResetButton;
  cameraButton.type='button';if(ownCamera)cameraButton.textContent='Enable hand tracking';else{cameraButton.setAttribute('aria-label','Enable hand tracking');cameraButton.title='Enable hand tracking';}
  resetButton.type='button';if(ownReset)resetButton.textContent='Reset lab';
  for(const b of [cameraButton,resetButton])Object.assign(b.style,{padding:'8px 10px',borderRadius:'9px',border:'1px solid rgba(124,228,199,.3)',background:'#102b2b',color:'#e8fff5',cursor:'pointer'});
  bar.append(miniStatus,ownCamera?cameraButton:proxyCamera,ownReset?resetButton:proxyReset);
  host.style.position='relative';if(getComputedStyle(uiRoot).position==='static')uiRoot.style.position='relative';
  host.append(video,bar);uiRoot.append(cursor);
  const setStatus=s=>{status.textContent=s;miniStatus.textContent=s;};
  function pointFromLandmarks(lm){
    const raw={x:(1-lm[8].x)*uiRoot.clientWidth,y:lm[8].y*uiRoot.clientHeight};
    if(!smoothed)smoothed=raw;
    smoothed={x:smoothed.x*.68+raw.x*.32,y:smoothed.y*.68+raw.y*.32};
    return smoothed;
  }
  function pointInHost(p){const rootRect=uiRoot.getBoundingClientRect(),hostRect=host.getBoundingClientRect();return{x:p.x-(hostRect.left-rootRect.left),y:p.y-(hostRect.top-rootRect.top)};}
  function drawCursor(p,isPinching,progress=0){
    ctx.clearRect(0,0,cursor.width,cursor.height);if(!p)return;
    ctx.save();ctx.strokeStyle=isPinching?'#f0b982':'#86f0d4';ctx.fillStyle=isPinching?'rgba(240,185,130,.15)':'rgba(134,240,212,.12)';ctx.lineWidth=2;ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=14;
    ctx.beginPath();ctx.arc(p.x,p.y,isPinching?18:13,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.moveTo(p.x-25,p.y);ctx.lineTo(p.x-8,p.y);ctx.moveTo(p.x+8,p.y);ctx.lineTo(p.x+25,p.y);ctx.moveTo(p.x,p.y-25);ctx.lineTo(p.x,p.y-8);ctx.moveTo(p.x,p.y+8);ctx.lineTo(p.x,p.y+25);ctx.stroke();
    if(progress>0){ctx.beginPath();ctx.strokeStyle='#f0c98d';ctx.lineWidth=4;ctx.arc(p.x,p.y,23,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,progress));ctx.stroke();}
    ctx.restore();
  }
  function openHand(lm){return [8,12,16,20].every((tip,i)=>lm[tip].y<lm[[6,10,14,18][i]].y-.012);}
  function vSign(lm){return lm[8].y<lm[6].y-.012&&lm[12].y<lm[10].y-.012&&lm[16].y>lm[14].y-.012&&lm[20].y>lm[18].y-.012;}
  function setRayFromPoint(p){
    pointer.set((p.x/Math.max(1,host.clientWidth))*2-1,-(p.y/Math.max(1,host.clientHeight))*2+1);
    raycaster.setFromCamera(pointer,camera);
  }
  function findDraggable(p){
    if(typeof pickTarget==='function')return pickTarget(p,raycaster,setRayFromPoint)||null;
    setRayFromPoint(p);
    const hits=raycaster.intersectObjects(scene.children,true);
    for(const hit of hits){
      let node=hit.object,blocked=false,allowed=false;
      for(let parent=node;parent&&parent!==scene;parent=parent.parent){
        if(parent.userData?.handDraggable===false){blocked=true;break;}
        if(parent.userData?.handDraggable===true){node=parent;allowed=true;break;}
      }
      if(!allowed&&!blocked&&hit.object?.isMesh){node=hit.object;allowed=true;}
      if(allowed&&!blocked&&node!==scene&&node.visible!==false&&node.position)return node;
    }
    return null;
  }
  function beginDrag(p){
    dragTarget=findDraggable(p);dragMoved=0;dragStart={x:p.x,y:p.y};
    if(!dragTarget)return null;
    dragTarget.updateWorldMatrix(true,false);
    const world=new THREE.Vector3();dragTarget.getWorldPosition(world);
    dragPlane.setFromNormalAndCoplanarPoint(camera.getWorldDirection(new THREE.Vector3()),world);
    setRayFromPoint(p);
    if(raycaster.ray.intersectPlane(dragPlane,dragPoint))dragOffset.copy(world).sub(dragPoint);else dragOffset.set(0,0,0);
    return dragTarget;
  }
  function moveDrag(p){
    if(!dragTarget)return;
    setRayFromPoint(p);
    if(!raycaster.ray.intersectPlane(dragPlane,dragPoint))return;
    const world=dragPoint.clone().add(dragOffset);
    if(dragTarget.parent){dragTarget.parent.updateWorldMatrix(true,false);dragTarget.parent.worldToLocal(world);}
    dragTarget.position.copy(world);
    if(dragStart)dragMoved=Math.hypot(p.x-dragStart.x,p.y-dragStart.y);
  }
  function snapOnRelease(target){
    const snap=target?.userData?.snapPosition;
    if(!snap)return;
    const p=snap.isVector3?snap:new THREE.Vector3(snap.x??snap[0]??0,snap.y??snap[1]??0,snap.z??snap[2]??0);
    const distance=target.position.distanceTo(p);
    if(distance<=Number(target.userData.snapDistance||.35))target.position.copy(p);
  }
  function endDrag(){if(dragTarget)snapOnRelease(dragTarget);const target=dragTarget;dragTarget=null;dragStart=null;return target;}
  function zoomCamera(span){
    if(lastHandSpan!==null&&zoomDistance!==null){
      const ratio=span/Math.max(.001,lastHandSpan),next=THREE.MathUtils.clamp(zoomDistance/ratio,3.2,18);
      const direction=camera.position.clone().sub(cameraTarget).normalize();
      camera.position.copy(cameraTarget).addScaledVector(direction,next);camera.lookAt(cameraTarget);
    }
    lastHandSpan=span;zoomDistance=camera.position.distanceTo(cameraTarget);
  }
  function updateDwell(p,now){
    if(!dwellEnabled)return 0;
    const rect=uiRoot.getBoundingClientRect(),el=document.elementFromPoint(rect.left+p.x,rect.top+p.y);
    const range=el?.closest?.('input[type="range"]:not(:disabled)');
    if(range){
      if(range!==dwellTarget){dwellTarget=range;dwellStart=now;dwellFired=false;}
      const progress=Math.min(1,(now-dwellStart)/180);
      if(progress>=1){
        const r=range.getBoundingClientRect(),ratio=THREE.MathUtils.clamp((rect.left+p.x-r.left)/Math.max(1,r.width),0,1);
        const min=Number(range.min||0),max=Number(range.max||100),step=range.step==='any'?0:Number(range.step||1);
        let value=min+(max-min)*ratio;if(step>0)value=min+Math.round((value-min)/step)*step;
        value=THREE.MathUtils.clamp(value,min,max);
        if(Number(range.value)!==value){range.value=String(value);range.dispatchEvent(new Event('input',{bubbles:true}));range.dispatchEvent(new Event('change',{bubbles:true}));}
      }
      return progress;
    }
    if(pinch)return 0;
    const target=el?.closest?.('button:not(:disabled),[role="button"]:not([aria-disabled="true"]),input[type="button"]:not(:disabled),input[type="submit"]:not(:disabled)');
    if(!target){
      dwellTarget=null;dwellStart=0;dwellFired=false;return 0;
    }
    if(target!==dwellTarget){dwellTarget=target;dwellStart=now;dwellFired=false;}
    const progress=Math.min(1,(now-dwellStart)/900);
    if(progress>=1&&!dwellFired){dwellFired=true;target.click();onGesture({type:'dwell',element:target,source:'hand'});}
    return progress;
  }
  function handleHands(hands){
    const now=performance.now();
    if(!hands.length){
      drawCursor(null,false);onGesture({type:'lost',source:'hand'});
      if(lastPinch){const target=endDrag();onGesture({type:'release',target,source:'hand',lost:true,moved:dragMoved});lastPinch=false;pinch=false;}
      openPoint=null;lastHandSpan=null;zoomDistance=null;dwellTarget=null;dwellStart=0;dwellFired=false;vSince=0;vLatched=false;return;
    }
    const lm=hands[0],uiPoint=pointFromLandmarks(lm),p=pointInHost(uiPoint);
    const pinchDistance=Math.hypot(lm[4].x-lm[8].x,lm[4].y-lm[8].y);
    const palmWidth=Math.max(.035,Math.hypot(lm[5].x-lm[17].x,lm[5].y-lm[17].y));
    const ratio=pinchDistance/palmWidth;
    pinch=lastPinch?(ratio<.48):(ratio<.34);
    const v=vSign(lm);if(v){if(!vSince)vSince=now;if(now-vSince>1200&&!vLatched){vLatched=true;onGesture({type:'v-sign',source:'hand'});}}else{vSince=0;vLatched=false;}
    const dwell=updateDwell(uiPoint,now);drawCursor(uiPoint,pinch,dwell);
    if(pinch&&!lastPinch){
      const target=beginDrag(p);
      onGesture({type:'press',target,...p,source:'hand'});
    }
    const hoverTarget=pinch?dragTarget:findDraggable(p);
    onGesture({type:'hover',target:hoverTarget,...p,source:'hand'});
    if(pinch&&lastPinch){moveDrag(p);onGesture({type:'move',target:dragTarget,moved:dragMoved,...p,source:'hand'});}
    if(!pinch&&lastPinch){
      const target=endDrag();onGesture({type:'release',target,moved:dragMoved,...p,source:'hand'});
      grabTilt=null;previousAngle=null;
    }
    const angle=Math.atan2(lm[8].y-lm[0].y,lm[8].x-lm[0].x);
    const palmTilt=Math.atan2(lm[9].y-lm[0].y,lm[9].x-lm[0].x);
    if(pinch&&!lastPinch){grabTilt=palmTilt;previousAngle=angle;}
    if(pinch&&previousAngle!==null){
      let delta=angle-previousAngle;while(delta>Math.PI)delta-=Math.PI*2;while(delta< -Math.PI)delta+=Math.PI*2;
      if(Math.abs(delta)>.12)onGesture({type:'twist',target:dragTarget,delta,...p,source:'hand'});
    }
    previousAngle=angle;
    if(pinch&&grabTilt!==null){
      let delta=palmTilt-grabTilt;while(delta>Math.PI)delta-=Math.PI*2;while(delta< -Math.PI)delta+=Math.PI*2;
      if(Math.abs(delta)>.2)onGesture({type:'tilt',target:dragTarget,angle:palmTilt,delta,...p,source:'hand'});
    }
    const bothOpen=hands.length>1&&openHand(hands[0])&&openHand(hands[1]);
    if(bothOpen){
      const a=hands[0][9],b=hands[1][9],span=Math.hypot(a.x-b.x,a.y-b.y);zoomCamera(span);
      onGesture({type:'zoom',span,source:'hand'});
    }else{
      lastHandSpan=null;zoomDistance=null;
      const inScene=p.x>=0&&p.y>=0&&p.x<=host.clientWidth&&p.y<=host.clientHeight;
      if(openHand(lm)&&!pinch&&inScene){
        if(openPoint){const dx=p.x-openPoint.x,dy=p.y-openPoint.y;scene.rotation.y+=dx/Math.max(1,host.clientWidth)*2.8;scene.rotation.x=THREE.MathUtils.clamp(scene.rotation.x+dy/Math.max(1,host.clientHeight)*2,-.8,.8);}
        openPoint=p;onGesture({type:'rotate',source:'hand'});
      }else{openPoint=null;}
    }
    lastPinch=pinch;
  }
  async function stopCamera(){
    tracking=false;if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;
    if(tracker){tracker.close();tracker=null;}video.pause();video.srcObject=null;video.style.opacity='0';
    if(dragTarget){const target=endDrag();onGesture({type:'release',target,source:'hand',lost:true,moved:dragMoved});}
    if(ownCamera)cameraButton.textContent='Enable hand tracking';else{cameraButton.setAttribute('aria-label','Enable hand tracking');cameraButton.title='Enable hand tracking';}
    proxyCamera.textContent='Enable camera';setStatus('CAMERA OFF · MOUSE/TOUCH READY');onCameraState(false);
  }
  const timed=(promise,label,ms=18000)=>Promise.race([promise,new Promise((_,reject)=>setTimeout(()=>reject(new Error(label+' timed out. Check permission and connection, then retry.')),ms))]);
  async function startCamera(){
    cameraButton.disabled=true;setStatus('REQUESTING CAMERA PERMISSION…');
    try{
      if(!navigator.mediaDevices?.getUserMedia)throw new Error('Camera API unavailable. Use HTTPS or a supported browser.');
      let requestExpired=false;
      const cameraRequest=navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'user',width:{ideal:960},height:{ideal:540}}});
      cameraRequest.then(lateStream=>{if(requestExpired||disposed)lateStream.getTracks().forEach(track=>track.stop());}).catch(()=>{});
      try{stream=await timed(cameraRequest,'Camera request',20000);}catch(error){if(/timed out/i.test(error.message||''))requestExpired=true;throw error;}
      if(disposed){stream.getTracks().forEach(track=>track.stop());stream=null;return;}
      video.srcObject=stream;await timed(video.play(),'Camera playback',12000);
      let vision;try{vision=await timed(import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm'),'Hand tracker download');}
      catch(e){vision=await timed(import('https://unpkg.com/@mediapipe/tasks-vision@0.10.14/+esm'),'Hand tracker fallback download');}
      let files;try{files=await timed(vision.FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'),'Hand tracker WASM');}
      catch(e){files=await timed(vision.FilesetResolver.forVisionTasks('https://unpkg.com/@mediapipe/tasks-vision@0.10.14/wasm'),'Hand tracker fallback WASM');}
      const model='https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';
      try{tracker=await timed(vision.HandLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:model,delegate:'GPU'},runningMode:'VIDEO',numHands:2}),'GPU hand tracker');}
      catch(e){tracker=await timed(vision.HandLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:model,delegate:'CPU'},runningMode:'VIDEO',numHands:2}),'CPU hand tracker');}
      tracking=true;video.style.opacity='.94';if(ownCamera)cameraButton.textContent='Stop camera';else{cameraButton.setAttribute('aria-label','Stop camera');cameraButton.title='Stop camera';}
      proxyCamera.textContent='Stop camera';setStatus('CAMERA LIVE · LOCAL HAND TRACKING');onCameraState(true);
      const loop=()=>{if(disposed||!tracking)return;if(video.readyState>=2&&video.currentTime!==lastVideoTime){lastVideoTime=video.currentTime;const result=tracker.detectForVideo(video,performance.now());handleHands(result.landmarks||[]);}raf=requestAnimationFrame(loop);};loop();
    }catch(e){
      await stopCamera();setStatus(e.name==='NotAllowedError'?'PERMISSION DENIED · ALLOW CAMERA IN SITE SETTINGS':e.name==='NotFoundError'?'NO CAMERA FOUND':e.name==='NotReadableError'?'CAMERA BUSY IN ANOTHER APP':'TRACKER/CAMERA FAILED · '+(e.message||'CHECK LIGHT AND CONNECTION'));
      onCameraError(e);console.warn('Protiva LABS camera unavailable:',e);
    }finally{cameraButton.disabled=false;}
  }
  const cameraClick=()=>tracking?stopCamera():startCamera(),resetClick=()=>onReset();
  const proxyCameraClick=()=>cameraClick(),proxyResetClick=()=>resetClick();
  cameraButton.addEventListener('click',cameraClick);resetButton.addEventListener('click',resetClick);
  proxyCamera.addEventListener('click',proxyCameraClick);proxyReset.addEventListener('click',proxyResetClick);
  let pointerDown=false;
  const pointerPosition=e=>{const r=renderer.domElement.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top};};
  const down=e=>{pointerDown=true;const p=pointerPosition(e);const target=beginDrag(p);onGesture({type:'press',target,...p,source:'pointer'});};
  const move=e=>{const p=pointerPosition(e);onGesture({type:'hover',...p,source:'pointer'});if(pointerDown){moveDrag(p);onGesture({type:'move',target:dragTarget,moved:dragMoved,...p,source:'pointer'});}};
  const up=e=>{if(pointerDown){const target=endDrag();onGesture({type:'release',target,moved:dragMoved,...pointerPosition(e),source:'pointer'});}pointerDown=false;};
  if(pointerControls){
    renderer.domElement.addEventListener('pointerdown',down);renderer.domElement.addEventListener('pointermove',move);renderer.domElement.addEventListener('pointerup',up);renderer.domElement.addEventListener('pointercancel',up);renderer.domElement.addEventListener('lostpointercapture',up);
  }
  const resize=()=>{cursor.width=Math.max(1,uiRoot.clientWidth);cursor.height=Math.max(1,uiRoot.clientHeight);};const ro=new ResizeObserver(resize);ro.observe(uiRoot);
  function dispose(){
    if(disposed)return;disposed=true;cancelAnimationFrame(raf);stopCamera();ro.disconnect();
    if(pointerControls){renderer.domElement.removeEventListener('pointerdown',down);renderer.domElement.removeEventListener('pointermove',move);renderer.domElement.removeEventListener('pointerup',up);renderer.domElement.removeEventListener('pointercancel',up);renderer.domElement.removeEventListener('lostpointercapture',up);}
    cameraButton.removeEventListener('click',cameraClick);resetButton.removeEventListener('click',resetClick);
    proxyCamera.removeEventListener('click',proxyCameraClick);proxyReset.removeEventListener('click',proxyResetClick);
    if(disposeScene)scene.traverse(o=>{o.geometry?.dispose?.();if(Array.isArray(o.material))o.material.forEach(m=>m.dispose?.());else o.material?.dispose?.();});
    if(disposeRenderer)renderer.dispose();
    video.remove();cursor.remove();bar.remove();
  }
  return{dispose,setStatus,stopCamera,startCamera,toggleCamera:()=>tracking?stopCamera():startCamera()};
}
