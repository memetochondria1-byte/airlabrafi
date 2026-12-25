import {createHandInput} from './hand-tracking.js?v=20261225-4';
/* Shared hand + pointer interaction layer for Protiva LABS.
   Camera frames stay local. Experiment modules own their physics and actions. */
export function createLabEngine({host,scene,camera,renderer,onGesture=()=>{},onReset=()=>{}}){
  let disposed=false,stream=null,tracker=null,raf=0,lastVideoTime=-1,tracking=false;
  let cameraState='off',cameraTask=null,cameraGeneration=0;
  let pinch=false,lastPinch=false,lastReset=0,smoothed=null;
  let lastTwistAngle=null,lastTiltAngle=null;
  const handInput=createHandInput();
  const video=document.createElement('video');
  video.autoplay=true;video.playsInline=true;video.muted=true;
  Object.assign(video.style,{position:'absolute',inset:'0',width:'100%',height:'100%',objectFit:'cover',transform:'scaleX(-1)',borderRadius:'0',border:'0',opacity:'0',zIndex:'0',background:'#102629',pointerEvents:'none'});
  const cursor=document.createElement('canvas');cursor.width=host.clientWidth||640;cursor.height=host.clientHeight||420;
  cursor.className='lab3d-hand-cursor';
  Object.assign(cursor.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none',zIndex:'7'});
  const ctx=cursor.getContext('2d');
  const bar=document.createElement('div');bar.className='lab-engine-controls';
  Object.assign(bar.style,{position:'absolute',top:'12px',right:'12px',zIndex:'8',display:'flex',gap:'7px',flexWrap:'wrap'});
  const shellRoot=host.closest('.faraday-experiment-shell');
  const externalStatus=shellRoot?.querySelector('.faraday-experiment-topbar #lab3d-status');
  const externalCamera=shellRoot?.querySelector('.faraday-experiment-topbar #lab3d-camera');
  const externalReset=shellRoot?.querySelector('.faraday-experiment-topbar #lab3d-reset');
  const status=externalStatus||document.createElement('span');
  if(!externalStatus){status.id='lab3d-status';status.textContent='ক্যামেরা বন্ধ · মাউস/টাচ প্রস্তুত';Object.assign(status.style,{padding:'8px 10px',borderRadius:'9px',background:'rgba(5,20,22,.86)',color:'#bcebdc',font:'10px monospace'});bar.append(status);}
  const cameraButton=externalCamera||document.createElement('button');
  if(!externalCamera){cameraButton.type='button';cameraButton.textContent='হাত ট্র্যাকিং চালু করুন';Object.assign(cameraButton.style,{padding:'8px 10px',borderRadius:'9px',border:'1px solid rgba(124,228,199,.3)',background:'#102b2b',color:'#e8fff5',cursor:'pointer'});bar.append(cameraButton);}
  const resetButton=externalReset||document.createElement('button');
  if(!externalReset){resetButton.type='button';resetButton.textContent='ল্যাব রিসেট';Object.assign(resetButton.style,{padding:'8px 10px',borderRadius:'9px',border:'1px solid rgba(124,228,199,.3)',background:'#102b2b',color:'#e8fff5',cursor:'pointer'});bar.append(resetButton);}
  host.style.position='relative';host.append(video,cursor,bar);
  const setStatus=s=>{status.textContent=s;};
  const wrapAngle=a=>{while(a>Math.PI)a-=Math.PI*2;while(a< -Math.PI)a+=Math.PI*2;return a;};
  function pointFromLandmarks(lm,normalized){
    const w=host.clientWidth||640,h=host.clientHeight||420,vw=video.videoWidth||w,vh=video.videoHeight||h;
    const scale=Math.max(w/vw,h/vh),rw=vw*scale,rh=vh*scale,cropX=(rw-w)/2,cropY=(rh-h)/2;
    const p=normalized||{x:1-lm[8].x,y:lm[8].y};
    return {x:p.x*rw-cropX,y:p.y*rh-cropY};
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
    const input=hands.length?handInput.update(hands[0],now):handInput.lost(now);
    if(!input.visible){
      drawCursor(null,false);
      if(input.released)onGesture({type:'release',source:'hand'});
      lastPinch=false;pinch=false;lastTwistAngle=null;lastTiltAngle=null;
      setStatus('হাত দেখা যাচ্ছে না · ক্যামেরার সামনে হাত আনুন');return;
    }
    const p=pointFromLandmarks(hands[0]||null,input.point);
    pinch=input.pinch;drawCursor(p,pinch);
    if(input.pressed)onGesture({type:'press',...p,source:'hand'});
    if(hands.length){
      onGesture({type:'hover',...p,source:'hand'});if(pinch&&!input.resumed)onGesture({type:'move',...p,source:'hand'});
      if(input.released)onGesture({type:'release',...p,source:'hand'});
      const lm=hands[0],twistAngle=Math.atan2(lm[17].y-lm[5].y,lm[17].x-lm[5].x),tiltAngle=Math.atan2(lm[9].y-lm[0].y,lm[9].x-lm[0].x);
      if(input.pressed){lastTwistAngle=twistAngle;lastTiltAngle=tiltAngle;}
      else if(pinch&&lastPinch){
        if(lastTwistAngle!==null){const delta=wrapAngle(twistAngle-lastTwistAngle);if(Math.abs(delta)>.035)onGesture({type:'twist',angle:twistAngle,delta,...p,source:'hand'});}
        if(lastTiltAngle!==null){const delta=wrapAngle(tiltAngle-lastTiltAngle);if(Math.abs(delta)>.035)onGesture({type:'tilt',angle:tiltAngle,delta,...p,source:'hand'});}
        lastTwistAngle=twistAngle;lastTiltAngle=tiltAngle;
      }else if(!pinch){lastTwistAngle=null;lastTiltAngle=null;}
      if(hands.length>1&&openHand(hands[0])&&openHand(hands[1])&&now-lastReset>1800){lastReset=now;onReset();setStatus('দুই হাত খোলা · রিসেট');}
      else setStatus(pinch?'চিমটি ধরা · বস্তু সরান':'হাত শনাক্ত · ধরতে চিমটি করুন');
    }
    lastPinch=pinch;
  }
  function releaseMedia(){
    tracking=false;
    if(stream){stream.getTracks().forEach(track=>track.stop());stream=null;}
    if(tracker){try{tracker.close();}catch{}tracker=null;}
    video.pause();video.srcObject=null;video.style.opacity='0';video.classList.remove('is-live');
    cameraButton.textContent='হাত ট্র্যাকিং চালু করুন';
    cameraButton.disabled=false;
    drawCursor(null,false);
    lastPinch=false;pinch=false;lastTwistAngle=null;lastTiltAngle=null;smoothed=null;handInput.reset();
  }
  async function stopCamera(){
    cameraGeneration++;
    cameraTask=null;
    cameraState='off';
    cancelAnimationFrame(raf);raf=0;
    releaseMedia();
    setStatus('ক্যামেরা বন্ধ · মাউস/টাচ প্রস্তুত');
    return false;
  }
  async function startCamera(){
    if(disposed)return false;
    if(cameraState==='on')return true;
    if(cameraTask)return cameraTask;
    const generation=++cameraGeneration;
    const current=()=>!disposed&&generation===cameraGeneration;
    cameraState='starting';cameraButton.disabled=true;setStatus('ক্যামেরার অনুমতি চাওয়া হচ্ছে…');
    let task;
    task=(async()=>{
      let localStream=null,localTracker=null;
      try{
        if(!navigator.mediaDevices?.getUserMedia)throw new Error('Camera API unavailable. Use HTTPS or a supported browser.');
        const mediaRequest=navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'user',width:{ideal:960},height:{ideal:540}}});
        // A pending browser permission prompt must not leave the camera button disabled forever.
        // If the user later grants permission, stop that stale stream instead of activating it.
        mediaRequest.then(lateStream=>{if(!current())lateStream.getTracks().forEach(track=>track.stop());}).catch(()=>{});
        let permissionTimer;
        try{
          localStream=await Promise.race([mediaRequest,new Promise((_,reject)=>{
            permissionTimer=setTimeout(()=>{
              if(current()){
                cameraGeneration++;cameraState='off';cameraButton.disabled=false;
                setStatus('ক্যামেরার অনুমতি পাওয়া যায়নি · Chrome site settings-এ Camera Allow করে আবার চাপুন');
              }
              reject(new Error('Camera permission prompt timed out'));
            },15000);
          })]);
        }finally{clearTimeout(permissionTimer);}
        if(!current()){localStream.getTracks().forEach(track=>track.stop());return false;}
        stream=localStream;video.srcObject=localStream;await video.play();
        let vision;
        try{vision=await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm');}
        catch(e){vision=await import('https://unpkg.com/@mediapipe/tasks-vision@0.10.14/+esm');}
        if(!current())return false;
        let files;
        try{files=await vision.FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm');}
        catch(e){files=await vision.FilesetResolver.forVisionTasks('https://unpkg.com/@mediapipe/tasks-vision@0.10.14/wasm');}
        if(!current())return false;
        const model='https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';
        try{localTracker=await vision.HandLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:model,delegate:'GPU'},runningMode:'VIDEO',numHands:2});}
        catch(e){localTracker=await vision.HandLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:model,delegate:'CPU'},runningMode:'VIDEO',numHands:2});}
        if(!current()){try{localTracker.close();}catch{}return false;}
        tracker=localTracker;tracking=true;cameraState='on';video.style.opacity='.34';video.classList.add('is-live');cameraButton.textContent='ক্যামেরা বন্ধ করুন';
        setStatus('ক্যামেরা চালু · হাত ডিভাইসেই প্রসেস হচ্ছে');
        const loop=()=>{
          if(disposed||generation!==cameraGeneration||cameraState!=='on')return;
          if(video.readyState>=2&&video.currentTime!==lastVideoTime){
            lastVideoTime=video.currentTime;
            try{const result=tracker?.detectForVideo(video,performance.now());handleHands(result?.landmarks||[]);}
            catch(error){console.warn('Protiva LABS hand tracking frame failed:',error);setStatus('ট্র্যাকিং থেমেছে · ক্যামেরা আবার চালু করুন');}
          }
          raf=requestAnimationFrame(loop);
        };
        loop();return true;
      }catch(error){
        if(current()){
          if(localTracker){try{localTracker.close();}catch{}}
          releaseMedia();cameraState='off';
          setStatus(error.name==='NotAllowedError'?'ক্যামেরার অনুমতি নেই · Chrome site settings-এ Camera Allow করুন':error.name==='NotFoundError'?'কোনো ক্যামেরা পাওয়া যায়নি':error.name==='NotReadableError'?'অন্য অ্যাপে ক্যামেরা ব্যবহৃত হচ্ছে':error.message==='Camera permission prompt timed out'?'ক্যামেরার অনুমতি অপেক্ষার সময় শেষ · Site settings থেকে Camera Allow করে আবার চেষ্টা করুন':'ক্যামেরা/ট্র্যাকার চালু হয়নি · সাইটের অনুমতি, সংযোগ ও ক্যামেরা পরীক্ষা করুন');
          console.warn('Protiva LABS camera unavailable:',error);
        }else if(localStream)localStream.getTracks().forEach(track=>track.stop());
        return false;
      }finally{
        if(cameraTask===task)cameraTask=null;
        if(!disposed&&cameraState==='starting')cameraButton.disabled=false;
      }
    })();
    cameraTask=task;
    return task;
  }
  async function toggleCamera(){
    if(cameraState==='on'||cameraState==='starting'){await stopCamera();return false;}
    return startCamera();
  }
  function pointerPosition(e){const r=renderer.domElement.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top};}
  let pointerDown=false;
  const down=e=>{pointerDown=true;renderer.domElement.setPointerCapture?.(e.pointerId);onGesture({type:'press',...pointerPosition(e),source:'pointer'});};
  const move=e=>{const p=pointerPosition(e);onGesture({type:'hover',...p,source:'pointer'});if(pointerDown)onGesture({type:'move',...p,source:'pointer'});};
  const up=e=>{if(pointerDown)onGesture({type:'release',...pointerPosition(e),source:'pointer'});pointerDown=false;};
  const cameraClick=()=>{void toggleCamera();};
  const resetClick=()=>onReset();
  renderer.domElement.addEventListener('pointerdown',down);renderer.domElement.addEventListener('pointermove',move);renderer.domElement.addEventListener('pointerup',up);renderer.domElement.addEventListener('pointercancel',up);
  cameraButton.addEventListener('click',cameraClick);resetButton.addEventListener('click',resetClick);
  const resize=()=>{cursor.width=Math.max(1,host.clientWidth);cursor.height=Math.max(1,host.clientHeight);};
  const ro=new ResizeObserver(resize);ro.observe(host);
  function dispose(){
    if(disposed)return;disposed=true;
    renderer.domElement.removeEventListener('pointerdown',down);renderer.domElement.removeEventListener('pointermove',move);renderer.domElement.removeEventListener('pointerup',up);renderer.domElement.removeEventListener('pointercancel',up);
    cameraButton.removeEventListener('click',cameraClick);resetButton.removeEventListener('click',resetClick);
    ro.disconnect();cancelAnimationFrame(raf);void stopCamera();
    scene.traverse(o=>{o.geometry?.dispose?.();if(Array.isArray(o.material))o.material.forEach(m=>m.dispose?.());else o.material?.dispose?.();});
    renderer.dispose();video.remove();cursor.remove();bar.remove();
  }
  return{dispose,setStatus,stopCamera,startCamera,toggleCamera};
}
