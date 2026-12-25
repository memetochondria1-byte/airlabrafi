import * as THREE from 'three';
import {createLabEngine} from './labs/engine.js?v=20261225-01';

const $ = (selector) => document.querySelector(selector);
const lab = $('#lab');
const sceneHost = $('#scene');

const state = {
  x: -2.15, targetX: -2.15, velocity: 0, turns: 120, speed: 1,
  current: 0, emf: 0, previousFlux: 0, lastTime: performance.now(),
  cameraOn: false, pinch: false, cursor: null, holdSince: 0,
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

const handEngine=createLabEngine({
  host:sceneHost,scene,camera,renderer,interactionRoot:lab,
  cameraButton:$('#camera-toggle'),
  pointerControls:false,
  pickTarget:()=>null,
  dwellEnabled:true,
  onReset:()=>{setMagnetTarget(-2.15);state.pinch=false;},
  onCameraState:live=>{
    state.cameraOn=live;if(!live){state.cursor=null;state.pinch=false;}
    $('#camera-state').classList.toggle('on',live);
    $('#camera-state span').textContent=live?'Camera live':'Camera off';
    $('#camera-toggle').setAttribute('aria-label',live?'Stop camera':'Enable camera');
    if(live){$('#permission-screen').classList.add('hidden');showToast('Camera ready · pinch to grab');}
  },
  onCameraError:error=>{
    $('#permission-screen').classList.remove('hidden');
    const reason=error?.name==='NotAllowedError'?'Camera permission denied. Allow camera access in Chrome site settings.':error?.name==='NotFoundError'?'No camera was found on this device.':error?.name==='NotReadableError'?'Camera is busy in another app. Close other camera apps and retry.':'Camera setup failed: '+(error?.message||'unknown error');
    showToast(reason);
  },
  onGesture:event=>{
    const rect=sceneHost.getBoundingClientRect(),clientX=rect.left+(event.x||0);
    if(event.type==='lost')state.cursor=null;
    if(event.type==='hover')state.cursor={x:clientX,y:rect.top+(event.y||0),pinch:state.pinch};
    if(event.type==='press'){
      state.pinch=true;setTargetFromScreen(clientX);
      if(state.tutorial&&state.step===0)setStep(1);
      $('#gesture-status').textContent='MAGNET GRABBED · MOVE YOUR HAND';
    }else if(event.type==='move'&&state.pinch){
      setTargetFromScreen(clientX);
    }else if(event.type==='release'){
      state.pinch=false;$('#gesture-status').textContent='MAGNET RELEASED';
    }else if(event.type==='twist'){
      magnet.rotation.z+=event.delta;
    }else if(event.type==='tilt'){
      magnet.rotation.y+=event.delta;
    }else if(event.type==='rotate'){
      $('#gesture-status').textContent='OPEN PALM · ROTATE THE SCENE';
    }else if(event.type==='zoom'){
      $('#gesture-status').textContent='TWO HANDS · CAMERA ZOOM';
    }else if(event.type==='v-sign'){
      toggleTutorial();
    }
  }
});
$('#enable-camera').addEventListener('click',()=>handEngine.startCamera());
$('#continue-mouse').addEventListener('click',()=>$('#permission-screen').classList.add('hidden'));
addEventListener('beforeunload',()=>handEngine.dispose());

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
}
requestAnimationFrame(animate);
setStep(0);
