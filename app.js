import * as THREE from 'three';
import {createHandInput} from './labs/hand-tracking.js?v=20261225-1';

const $ = (selector) => document.querySelector(selector);
const video = $('#camera');
const lab = $('#lab');
const sceneHost = $('#scene');
const cursorCanvas = $('#hand-cursor');
const cursorCtx = cursorCanvas.getContext('2d');
const handInput = createHandInput();

const state = {
  x: -2.15, targetX: -2.15, velocity: 0, turns: 120, speed: 1,
  current: 0, emf: 0, previousFlux: 0, lastTime: performance.now(),
  cameraOn: false, tracking: false, tracker: null, stream: null,
  hands: [], pinch: false, wasPinching: false, cursor: null,
  twoOpen: false, vSince: 0, vLatched: false, lastReset: 0, holdSince: 0,
  tutorial: true, step: 0, lastStepAdvance: 0, dragging: false,
  toastTimer: 0
};

const steps = [
  {bn:'চুম্বকটি ধরুন',en:'Grab the magnet',instruction:'আপনার বুড়ো আঙুল ও তর্জনী কাছাকাছি এনে চুম্বকটি ধরুন।',english:'Pinch your thumb and index finger to grab the magnet.',next:'কয়েলের ভেতরে নিন',nextEn:'Move the magnet into the coil',status:'PINCH TO GRAB THE MAGNET'},
  {bn:'কয়েলের ভেতরে নিন',en:'Move into the coil',instruction:'চুম্বকটি কয়েলের মাঝখানে নিয়ে আসুন।',english:'Move the magnet into the centre of the coil.',next:'স্থির রাখুন',nextEn:'Hold the magnet still',status:'MOVE THE MAGNET TOWARD THE COIL'},
  {bn:'এবার স্থির রাখুন',en:'Hold it still',instruction:'চুম্বকটি না নাড়িয়ে কিছুক্ষণ অপেক্ষা করুন।',english:'Hold the magnet still. The induced current falls to zero.',next:'চুম্বকটি বাইরে টানুন',nextEn:'Pull the magnet out',status:'HOLD STILL · CURRENT APPROACHES ZERO'},
  {bn:'চুম্বকটি বাইরে টানুন',en:'Pull the magnet out',instruction:'চুম্বকটি কয়েল থেকে বাইরে সরান। প্রবাহের দিক উল্টে যাবে।',english:'Pull the magnet out. The induced current reverses direction.',next:'আরও দ্রুত সরান',nextEn:'Move the magnet faster',status:'PULL THE MAGNET OUT OF THE COIL'},
  {bn:'আরও দ্রুত সরান',en:'Move it faster',instruction:'এবার চুম্বকটি দ্রুত সরিয়ে EMF-এর পরিবর্তন লক্ষ্য করুন।',english:'Move the magnet faster and observe the larger induced EMF.',next:'পাকের সংখ্যা বদলান',nextEn:'Change the number of turns',status:'MOVE FASTER TO INCREASE INDUCED EMF'},
  {bn:'পাকের সংখ্যা বদলান',en:'Change coil turns',instruction:'কয়েলের পাকের সংখ্যা বাড়ান বা কমান এবং ফলাফল তুলনা করুন।',english:'Change the number of turns and compare the induced EMF.',next:'পরীক্ষা সম্পন্ন',nextEn:'Experiment complete',status:'ADJUST THE COIL TURNS'}
];

function showToast(message) {
  const el=$('#toast'); el.textContent=message; el.classList.add('show');
  clearTimeout(state.toastTimer); state.toastTimer=setTimeout(()=>el.classList.remove('show'),1900);
}
function setStep(index) {
  state.step=Math.max(0,Math.min(5,index));
  const s=steps[state.step];
  $('#step-count').innerHTML='ধাপ '+(state.step+1)+' <span>/ ৬</span>';
  $('#step-title').textContent=s.bn;
  $('#step-bn').textContent=s.instruction;
  $('#step-en').textContent=s.english;
  $('#next-title').textContent=s.next;
  $('#next-en').textContent=s.nextEn;
  $('#gesture-status').textContent=s.status;
  $('#step-progress').innerHTML=steps.map((_,i)=>'<i class="'+(i<=state.step?'done':'')+'"></i>').join('');
}
function nextStep(){setStep((state.step+1)%6);state.lastStepAdvance=performance.now();}
function setTutorial(on) {
  state.tutorial=on; $('#tutorial-toggle').classList.toggle('active',on);
  $('#tutorial-state').textContent=on?'ON':'OFF';
  $('#step-card').style.display=on?'block':'none';
  showToast(on?'Tutorial enabled':'Tutorial hidden');
}
function toggleTutorial(){setTutorial(!state.tutorial);}
$('#tutorial-toggle').addEventListener('click',toggleTutorial);
$('#step-close').addEventListener('click',()=>setTutorial(false));
$('#next-step').addEventListener('click',nextStep);
$('#turns').addEventListener('input',e=>{state.turns=Number(e.target.value);$('#turn-label').textContent=state.turns;if(state.step===5&&state.tutorial)$('#gesture-status').textContent='COIL TURNS UPDATED';});

const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(38,innerWidth/innerHeight,.1,100);
camera.position.set(0,.45,10.8);
const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(innerWidth,innerHeight);
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.25;
sceneHost.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xc9fff0,0x102426,2.15));
const keyLight=new THREE.DirectionalLight(0xb8ffeb,2.2);keyLight.position.set(-3,5,7);scene.add(keyLight);
const rimLight=new THREE.PointLight(0x37cdb4,24,12);rimLight.position.set(2,1,3);scene.add(rimLight);
const warmLight=new THREE.PointLight(0xe6a16c,8,8);warmLight.position.set(-3,-1,2);scene.add(warmLight);

const apparatus=new THREE.Group();scene.add(apparatus);
const coil=new THREE.Group();apparatus.add(coil);
const copper=new THREE.MeshStandardMaterial({color:0xc98251,metalness:.82,roughness:.23,emissive:0x321306,emissiveIntensity:.18});
for(let i=0;i<34;i++){
  const loop=new THREE.Mesh(new THREE.TorusGeometry(.78,.022,8,96),copper);
  loop.position.x=(i-16.5)*.027;
  coil.add(loop);
}
const core=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,1.15,24),new THREE.MeshStandardMaterial({color:0x304c4a,metalness:.4,roughness:.5,transparent:true,opacity:.48}));
core.rotation.z=Math.PI/2;coil.add(core);
const ringGlow=new THREE.Mesh(new THREE.TorusGeometry(.82,.009,6,96),new THREE.MeshBasicMaterial({color:0x74e6ce,transparent:true,opacity:.42}));
coil.add(ringGlow);

const magnet=new THREE.Group();apparatus.add(magnet);
const redMat=new THREE.MeshStandardMaterial({color:0xe05f61,metalness:.45,roughness:.26,emissive:0x3c0709,emissiveIntensity:.25});
const blueMat=new THREE.MeshStandardMaterial({color:0x5a8de0,metalness:.45,roughness:.26,emissive:0x071a42,emissiveIntensity:.25});
const halfA=new THREE.Mesh(new THREE.CylinderGeometry(.19,.19,.76,48),redMat);
const halfB=new THREE.Mesh(new THREE.CylinderGeometry(.19,.19,.76,48),blueMat);
halfA.rotation.z=Math.PI/2;halfB.rotation.z=Math.PI/2;halfA.position.x=-.38;halfB.position.x=.38;
magnet.add(halfA,halfB);
const capA=new THREE.Mesh(new THREE.CircleGeometry(.19,48),redMat);capA.position.x=-.765;capA.rotation.y=-Math.PI/2;magnet.add(capA);
const capB=new THREE.Mesh(new THREE.CircleGeometry(.19,48),blueMat);capB.position.x=.765;capB.rotation.y=Math.PI/2;magnet.add(capB);
function labelSprite(text,color){
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=96;
  const ctx=canvas.getContext('2d');ctx.fillStyle='rgba(6,20,22,.78)';ctx.beginPath();ctx.roundRect(10,10,236,76,18);ctx.fill();
  ctx.font='bold 35px Arial';ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,128,49);
  const texture=new THREE.CanvasTexture(canvas);const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthTest:false}));
  sprite.scale.set(.82,.31,1);return sprite;
}
const plus=labelSprite('N · NORTH','#ffd6d4');plus.position.set(-.34,.42,.1);magnet.add(plus);
const minus=labelSprite('S · SOUTH','#c7d8ff');minus.position.set(.34,.42,.1);magnet.add(minus);

const meterGroup=new THREE.Group();apparatus.add(meterGroup);meterGroup.position.set(2.1,-1.18,.15);
const meterBody=new THREE.Mesh(new THREE.BoxGeometry(1.25,.72,.14),new THREE.MeshStandardMaterial({color:0x142b2c,metalness:.3,roughness:.4}));
meterGroup.add(meterBody);
const dial=new THREE.Mesh(new THREE.CircleGeometry(.47,64),new THREE.MeshBasicMaterial({color:0xc4ddd4}));dial.position.z=.081;meterGroup.add(dial);
const needle=new THREE.Group();needle.position.set(0,-.24,.1);meterGroup.add(needle);
const needleShape=new THREE.Mesh(new THREE.BoxGeometry(.018,.46,.018),new THREE.MeshBasicMaterial({color:0xb55f42}));needleShape.position.y=.22;needle.add(needleShape);
const pivot=new THREE.Mesh(new THREE.CircleGeometry(.045,20),new THREE.MeshBasicMaterial({color:0x152624}));pivot.position.z=.13;meterGroup.add(pivot);
const dialText=labelSprite('GALVANOMETER','#9ce8d7');dialText.position.set(0,-.52,.11);dialText.scale.set(.82,.2,1);meterGroup.add(dialText);

const floorGrid=new THREE.GridHelper(12,48,0x24564e,0x163a37);floorGrid.position.y=-1.55;floorGrid.material.transparent=true;floorGrid.material.opacity=.28;apparatus.add(floorGrid);
const halo=new THREE.Mesh(new THREE.TorusGeometry(2.6,.006,4,128),new THREE.MeshBasicMaterial({color:0x2b8b7a,transparent:true,opacity:.25}));halo.rotation.x=Math.PI/2;halo.position.y=-1.53;apparatus.add(halo);

function resize(){
  const w=innerWidth,h=innerHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);
  const dpr=Math.min(devicePixelRatio,2);cursorCanvas.width=Math.round(w*dpr);cursorCanvas.height=Math.round(h*dpr);
  cursorCanvas.style.width=w+'px';cursorCanvas.style.height=h+'px';cursorCtx.setTransform(dpr,0,0,dpr,0,0);
  const mobile=w<620;apparatus.scale.setScalar(mobile?.78:1);
  apparatus.position.set(mobile?0:.65,mobile?.15:-.05,0);
}
addEventListener('resize',resize);resize();

function setTargetFromScreen(clientX){
  const nx=(clientX/innerWidth)*2-1;
  state.targetX=THREE.MathUtils.clamp(nx*3.15,-2.65,2.65);
}
function setMagnetTarget(x){state.targetX=THREE.MathUtils.clamp(x,-2.65,2.65);}
renderer.domElement.style.pointerEvents='auto';
renderer.domElement.addEventListener('pointerdown',e=>{state.dragging=true;renderer.domElement.setPointerCapture(e.pointerId);setTargetFromScreen(e.clientX);});
renderer.domElement.addEventListener('pointermove',e=>{if(state.dragging)setTargetFromScreen(e.clientX);});
renderer.domElement.addEventListener('pointerup',()=>state.dragging=false);
renderer.domElement.addEventListener('pointercancel',()=>state.dragging=false);
renderer.domElement.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>0)setMagnetTarget(state.targetX+Math.sign(e.deltaY)*.12);},{passive:true});

function drawHandCursor(){
  const ctx=cursorCtx;ctx.clearRect(0,0,innerWidth,innerHeight);
  if(!state.cursor)return;
  const {x,y,pinch}=state.cursor;ctx.save();
  ctx.strokeStyle=pinch?'#f3c18d':'#8af1d7';ctx.fillStyle=pinch?'rgba(243,193,141,.15)':'rgba(138,241,215,.12)';
  ctx.lineWidth=1.5;ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=16;
  ctx.beginPath();ctx.arc(x,y,pinch?19:14,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.moveTo(x-27,y);ctx.lineTo(x-9,y);ctx.moveTo(x+9,y);ctx.lineTo(x+27,y);ctx.moveTo(x,y-27);ctx.lineTo(x,y-9);ctx.moveTo(x,y+9);ctx.lineTo(x,y+27);ctx.stroke();
  if(pinch){ctx.beginPath();ctx.arc(x,y,25,0,Math.PI*2);ctx.strokeStyle='rgba(243,193,141,.35)';ctx.stroke();}
  ctx.restore();
}
function fingerUp(lm,tip,pip){return lm[tip].y<lm[pip].y-.015;}
function isOpenHand(lm){return fingerUp(lm,8,6)&&fingerUp(lm,12,10)&&fingerUp(lm,16,14)&&fingerUp(lm,20,18);}
function isVSign(lm){return fingerUp(lm,8,6)&&fingerUp(lm,12,10)&&!fingerUp(lm,16,14)&&!fingerUp(lm,20,18);}
function handPoint(lm){return {x:1-lm[8].x,y:lm[8].y};}
function handleHands(hands,now){
  state.hands=hands;
  const input=hands.length?handInput.update(hands[0],now):handInput.lost(now);
  if(!input.visible){
    state.cursor=null;state.pinch=false;
    if(input.released){state.wasPinching=false;$('#gesture-status').textContent='MAGNET RELEASED';}
    else $('#gesture-status').textContent=state.tutorial?steps[state.step].status:'HAND NOT DETECTED';
    return;
  }
  const primary=hands[0],p=input.point,screenX=p.x*innerWidth;
  state.cursor={x:screenX,y:p.y*innerHeight,pinch:input.pinch};
  if(input.pinch){if(!input.resumed)setTargetFromScreen(screenX);state.pinch=true;$('#gesture-status').textContent='MAGNET GRABBED · MOVE YOUR HAND';if(state.tutorial&&state.step===0)setStep(1);}
  else {state.pinch=false;if(input.released)$('#gesture-status').textContent='MAGNET RELEASED';}
  state.wasPinching=input.pinch;
  if(hands.length){
    const bothOpen=hands.length>=2&&isOpenHand(hands[0])&&isOpenHand(hands[1]);
    if(bothOpen&&!state.twoOpen&&now-state.lastReset>1800){setMagnetTarget(-2.15);state.lastReset=now;showToast('Experiment reset');}
    state.twoOpen=bothOpen;
    const v=isVSign(primary);
    if(v){if(!state.vSince)state.vSince=now;if(now-state.vSince>1200&&!state.vLatched){toggleTutorial();state.vLatched=true;}}
    else {state.vSince=0;state.vLatched=false;}
  }
}
let lastVideoTime=-1,handLoop=false;
async function startCamera(){
  if(!navigator.mediaDevices?.getUserMedia){showToast('Camera is not available in this browser');return;}
  try{
    $('#enable-camera').disabled=true;$('#camera-toggle').disabled=true;
    state.stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'user',width:{ideal:1280},height:{ideal:720}}});
    video.srcObject=state.stream;await video.play();video.classList.add('ready');
    // Load MediaPipe with a CDN fallback so a single blocked host does not stop camera setup.
    let vision;
    try {
      vision=await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm');
    } catch (cdnError) {
      console.warn('jsDelivr MediaPipe import failed; trying unpkg',cdnError);
      vision=await import('https://unpkg.com/@mediapipe/tasks-vision@0.10.14/+esm');
    }
    let files;
    try {
      files=await vision.FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm');
    } catch (cdnError) {
      console.warn('jsDelivr MediaPipe WASM failed; trying unpkg',cdnError);
      files=await vision.FilesetResolver.forVisionTasks('https://unpkg.com/@mediapipe/tasks-vision@0.10.14/wasm');
    }
    const modelUrl='https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';
    const options={runningMode:'VIDEO',numHands:2,minHandDetectionConfidence:.55,minHandPresenceConfidence:.55,minTrackingConfidence:.55};
    try {
      state.tracker=await vision.HandLandmarker.createFromOptions(files,{...options,baseOptions:{modelAssetPath:modelUrl,delegate:'GPU'}});
    } catch (gpuError) {
      console.warn('GPU hand tracking unavailable; retrying on CPU',gpuError);
      state.tracker=await vision.HandLandmarker.createFromOptions(files,{...options,baseOptions:{modelAssetPath:modelUrl,delegate:'CPU'}});
    }
    state.cameraOn=true;state.tracking=true;$('#camera-state').classList.add('on');$('#camera-state span').textContent='ক্যামেরা চালু';
    $('#camera-toggle').textContent='◉';$('#camera-toggle').setAttribute('aria-label','Stop camera');
    $('#permission-screen').classList.add('hidden');showToast('ক্যামেরা প্রস্তুত · চিমটি দিয়ে ধরুন');
    runHandLoop();
  }catch(error){
    console.error(error);stopCamera();$('#permission-screen').classList.remove('hidden');
    const reason=error.name==='NotAllowedError'?'ক্যামেরার অনুমতি দেওয়া হয়নি। ব্রাউজারের Site settings থেকে অনুমতি দিন।':error.name==='NotFoundError'?'এই ডিভাইসে কোনো ক্যামেরা পাওয়া যায়নি।':error.name==='NotReadableError'?'অন্য অ্যাপে ক্যামেরা ব্যবহৃত হচ্ছে। সেটি বন্ধ করে আবার চেষ্টা করুন।':error.name==='SecurityError'?'ক্যামেরার জন্য নিরাপদ HTTPS সংযোগ প্রয়োজন।':'ক্যামেরা চালু হয়নি: '+(error.message||error.name||'অজানা সমস্যা');
    showToast(reason);
    $('#enable-camera').disabled=false;$('#camera-toggle').disabled=false;
  }
}
function runHandLoop(){
  if(handLoop)return;handLoop=true;
  const loop=()=>{
    if(!state.tracking){handLoop=false;return;}
    if(video.readyState>=2&&video.currentTime!==lastVideoTime){
      lastVideoTime=video.currentTime;
      const result=state.tracker.detectForVideo(video,performance.now());
      handleHands(result.landmarks||[],performance.now());
    }
    drawHandCursor();requestAnimationFrame(loop);
  };requestAnimationFrame(loop);
}
function stopCamera(){
  state.tracking=false;state.cameraOn=false;handLoop=false;state.cursor=null;state.hands=[];state.wasPinching=false;state.pinch=false;handInput.reset();
  if(state.stream)state.stream.getTracks().forEach(t=>t.stop());state.stream=null;
  if(state.tracker){state.tracker.close();state.tracker=null;}
  video.srcObject=null;video.classList.remove('ready');$('#camera-state').classList.remove('on');
  $('#camera-state span').textContent='ক্যামেরা বন্ধ';$('#camera-toggle').textContent='◎';
  $('#camera-toggle').setAttribute('aria-label','Enable camera');$('#enable-camera').disabled=false;$('#camera-toggle').disabled=false;
  drawHandCursor();
}
$('#enable-camera').addEventListener('click',startCamera);
$('#camera-toggle').addEventListener('click',()=>state.cameraOn?stopCamera():startCamera());
$('#continue-mouse').addEventListener('click',()=>$('#permission-screen').classList.add('hidden'));
addEventListener('beforeunload',stopCamera);

function updateTutorialProgress(now){
  if(!state.tutorial)return;
  if(state.step===1&&Math.abs(state.x)<.72){setStep(2);state.holdSince=now;return;}
  if(state.step===2){
    if(Math.abs(state.x)>.9){state.holdSince=now;return;}
    if(!state.holdSince)state.holdSince=now;
    if(now-state.holdSince>1400&&Math.abs(state.velocity)<.04){setStep(3);state.holdSince=0;return;}
  }
  if(state.step===3&&Math.abs(state.x)>1.45){setStep(4);return;}
  if(state.step===4&&Math.abs(state.velocity)>1.05){setStep(5);return;}
}
function updateGrabHighlight(){
  let near=false;
  if(state.cursor){
    const world=magnet.getWorldPosition(new THREE.Vector3()).project(camera);
    const sx=(world.x*.5+.5)*innerWidth, sy=(-world.y*.5+.5)*innerHeight;
    near=Math.hypot(state.cursor.x-sx,state.cursor.y-sy)<105;
  }
  const intensity=near&&!state.pinch ? .8 : .25;
  redMat.emissiveIntensity=intensity;blueMat.emissiveIntensity=intensity;
  magnet.scale.setScalar(near?1.045:1);
}
function updatePhysics(dt){
  const oldX=state.x;
  const smooth=1-Math.exp(-dt*10);
  state.x+= (state.targetX-state.x)*smooth;
  state.velocity=(state.x-oldX)/Math.max(dt,.001);
  const sigma=.92;
  const flux=Math.exp(-(state.x*state.x)/(2*sigma*sigma));
  const dFluxDx=-(state.x/(sigma*sigma))*flux;
  const normalizedEmf=-state.turns*dFluxDx*state.velocity*.115;
  state.emf=normalizedEmf;
  state.current=normalizedEmf*.72;
  if(Math.abs(state.velocity)<.025){state.emf=0;state.current=0;}
  $('#current').textContent=state.current.toFixed(2);
  $('#emf').textContent=state.emf.toFixed(2);
  $('#current-bar').style.width=Math.min(100,Math.abs(state.current)*8)+'%';
  const direction=$('#direction');
  direction.textContent=Math.abs(state.current)<.025?'No induced current':state.current>0?'Current direction: clockwise':'Current direction: counter-clockwise';
  direction.parentElement.classList.toggle('active',Math.abs(state.current)>=.025);
  needle.rotation.z=THREE.MathUtils.damp(needle.rotation.z,THREE.MathUtils.clamp(state.current*.13,-.65,.65),8,dt);
  updateTutorialProgress(performance.now());updateGrabHighlight();
  magnet.position.x=state.x;
  magnet.position.y=.03+Math.sin(performance.now()*.0014)*.025;
  const pulse=1+Math.min(.08,Math.abs(state.current)*.012);
  ringGlow.scale.setScalar(pulse);
}
function animate(now){
  requestAnimationFrame(animate);
  const dt=Math.min(.04,Math.max(.001,(now-state.lastTime)/1000));state.lastTime=now;
  updatePhysics(dt);
  coil.rotation.x=Math.sin(now*.00025)*.018;
  renderer.render(scene,camera);
  if(!state.tracking)drawHandCursor();
}
requestAnimationFrame(animate);
setStep(0);
