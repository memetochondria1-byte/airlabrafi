import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const $ = s => document.querySelector(s);
let active = null;
let activeCleanup = null;

function material(color, metalness=.18, roughness=.42, emissive=0x000000) {
  return new THREE.MeshStandardMaterial({color,metalness,roughness,emissive,emissiveIntensity:.18});
}
function mesh(geo, mat, parent, x=0,y=0,z=0) {
  const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m;
}
function label(text, color='#c7f5e7') {
  const c=document.createElement('canvas');c.width=512;c.height=128;
  const g=c.getContext('2d');g.fillStyle='rgba(5,19,22,.82)';g.beginPath();g.roundRect(8,8,496,112,24);g.fill();
  g.font='600 42px Arial';g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,64);
  const t=new THREE.CanvasTexture(c);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false}));
  s.scale.set(2.7,.68,1);return s;
}
function buildApparatus(item, group) {
  active=null;
  const id=(item.id||'').toLowerCase(), title=(item.nameEn||'').toLowerCase(), paper=(item.paper||'').toLowerCase();
  const metal=material(0x91a9a6,.82,.24), glass=new THREE.MeshPhysicalMaterial({color:0x79d9d0,transparent:true,opacity:.2,roughness:.12,metalness:.05,transmission:.35});
  const mint=material(0x55dfbd,.35,.25,0x073d32), copper=material(0xc98251,.8,.24), blue=material(0x5b9bea,.45,.25), coral=material(0xe27b6e,.3,.32);
  const base=mesh(new THREE.BoxGeometry(5.8,.18,3.3),material(0x142c30,.55,.36),group,0,-1.35,0);
  base.castShadow=true;
  // A unique, subject-aware apparatus family is selected for every catalogue entry.
  if (/physics/.test(paper) || id.includes('-p-')) {
    if (/faraday|induction|magnet|coil/.test(id+' '+title)) {
      const coil=new THREE.Group();group.add(coil);
      for(let i=0;i<22;i++){const ring=mesh(new THREE.TorusGeometry(.72,.035,10,64),copper,coil,(i-10.5)*.045,0,0);ring.rotation.y=Math.PI/2;}
      const core=mesh(new THREE.CylinderGeometry(.11,.11,1.2,24),metal,coil,0,0,0);core.rotation.z=Math.PI/2;
      const mag=new THREE.Group();group.add(mag);
      mesh(new THREE.CylinderGeometry(.2,.2,.72,32),coral,mag,-.42,0,0).rotation.z=Math.PI/2;
      mesh(new THREE.CylinderGeometry(.2,.2,.72,32),blue,mag,.42,0,0).rotation.z=Math.PI/2;
      mag.position.set(0,.15,1.35);active={kind:'magnet',object:mag,coil};
    } else if (/lens|light|refraction|reflection|optical/.test(id+' '+title)) {
      const lens=mesh(new THREE.SphereGeometry(.68,48,32),glass,group,0,.1,0);lens.scale.set(.3,1.05,.85);
      const rayMat=new THREE.LineBasicMaterial({color:0x6fe7d0});
      for(let i=-2;i<=2;i++){const geo=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-2.5,i*.27,.15),new THREE.Vector3(0,i*.27,.15),new THREE.Vector3(2.5,i*.18,.15)]);group.add(new THREE.Line(geo,rayMat));}
      mesh(new THREE.BoxGeometry(.12,1.6,.5),coral,group,-2.5,.1,0);
    } else if (/wave|sound|pendulum|motion|speed|accel|force|power|gravity/.test(id+' '+title)) {
      const rod=mesh(new THREE.CylinderGeometry(.045,.045,2.15,18),metal,group,0,-.1,0);rod.rotation.z=.25;
      mesh(new THREE.SphereGeometry(.32,32,24),coral,group,.27,-1.12,0);
      for(let i=0;i<5;i++){const tor=mesh(new THREE.TorusGeometry(1.1+i*.28,.018,8,80),mint,group,0,.3,0);tor.scale.y=.35;}
      active={kind:'pendulum',object:rod};
    } else {
      const track=mesh(new THREE.BoxGeometry(4,.13,.48),metal,group,0,-.15,0);track.rotation.z=-.18;
      mesh(new THREE.CylinderGeometry(.34,.34,.42,32),coral,group,-.7,.35,0).rotation.z=Math.PI/2;
      mesh(new THREE.CylinderGeometry(.23,.23,.36,32),blue,group,1.35,-.42,0).rotation.z=Math.PI/2;
      for(let i=0;i<8;i++)mesh(new THREE.SphereGeometry(.045,12,10),mint,group,-1.7+i*.48,-.55,0);
    }
  } else if (/chemistry/.test(paper) || id.includes('-c-')) {
    // Safe molecular and glassware visualizations: no chemical mixing or real reagent instructions.
    for(let b=0;b<3;b++){
      const x=(b-1)*1.55;
      const vessel=mesh(new THREE.CylinderGeometry(.42,.34,1.35,40,1,true),glass,group,x,-.05,0);
      vessel.position.y=-.1;
      mesh(new THREE.CylinderGeometry(.36,.36,.42,40),material(b===0?0x5a9be8:b===1?0x6edbb5:0xe7a46c,.12,.2),group,x,-.55,0);
      mesh(new THREE.TorusGeometry(.42,.035,10,48),metal,group,x,.64,0);
      for(let i=0;i<6;i++)mesh(new THREE.SphereGeometry(.055,12,10),b===1?coral:mint,group,x-.22+(i%3)*.22,-.25+Math.floor(i/3)*.22,.12);
    }
    const atom=mesh(new THREE.SphereGeometry(.34,32,24),coral,group,0,1.12,.1);
    for(let i=0;i<3;i++){const orbit=mesh(new THREE.TorusGeometry(.72,.018,8,64),blue,group,0,1.12,.1);orbit.rotation.set(i*.8,i*1.1,0);}
    active={kind:'molecule',object:atom};
  } else if (/biology/.test(paper) || id.includes('-b-')) {
    if (/cell|mitosis|tissue|histology|blood/.test(id+' '+title)) {
      const cell=mesh(new THREE.SphereGeometry(1.05,48,36),new THREE.MeshPhysicalMaterial({color:0x6bbfc1,transparent:true,opacity:.34,roughness:.25,transmission:.3}),group,0,.05,0);
      mesh(new THREE.SphereGeometry(.38,32,24),material(0xa78ce7,.1,.3),group,.08,.1,.05);
      for(let i=0;i<12;i++){const a=i*Math.PI*2/12;mesh(new THREE.SphereGeometry(.09,14,10),i%2?coral:mint,group,Math.cos(a)*.72,Math.sin(a)*.65,.1);}
      for(let i=0;i<3;i++){const ring=mesh(new THREE.TorusGeometry(1.12+i*.08,.018,8,64),mint,group,0,.05,0);ring.rotation.x=i*.8;}
      active={kind:'cell',object:cell};
    } else if (/flower|plant|photo|specimen|leaf/.test(id+' '+title)) {
      const stem=mesh(new THREE.CylinderGeometry(.055,.09,1.75,16),material(0x4b9b68),group,0,-.05,0);
      const leaf1=mesh(new THREE.SphereGeometry(.48,24,18),material(0x4ebd79),group,-.48,.05,0);leaf1.scale.set(1,.35,.72);leaf1.rotation.z=.5;
      const leaf2=mesh(new THREE.SphereGeometry(.48,24,18),material(0x4ebd79),group,.48,.28,0);leaf2.scale.set(1,.35,.72);leaf2.rotation.z=-.5;
      const flower=new THREE.Group();group.add(flower);
      for(let i=0;i<6;i++){const a=i*Math.PI/3;const petal=mesh(new THREE.SphereGeometry(.27,20,16),coral,flower,Math.cos(a)*.35,Math.sin(a)*.35,0);petal.scale.set(.8,1.45,.5);petal.rotation.z=a;}
      mesh(new THREE.SphereGeometry(.18,20,16),material(0xe7c86e),flower,0,0,.12);flower.position.y=1.05;
      active={kind:'plant',object:flower};
    } else {
      const body=mesh(new THREE.CapsuleGeometry(.35,.9,8,18),material(0xd5c9b2),group,0,.05,0);
      for(let i=0;i<6;i++){const bone=mesh(new THREE.CylinderGeometry(.07,.07,1.1,12),metal,group,Math.cos(i)*.72,.1,0);bone.rotation.z=(i-2.5)*.22;}
      active={kind:'anatomy',object:body};
    }
  } else if (/math/.test(paper) || id.includes('math') || id.includes('-hm-')) {
    const axes=material(0x8fa9a6,.2,.6);
    mesh(new THREE.BoxGeometry(4.7,.025,.025),axes,group,0,-.2,0);
    mesh(new THREE.BoxGeometry(.025,2.7,.025),axes,group,0,.6,0);
    const pts=[];for(let i=0;i<=100;i++){const x=-2.1+i*.042;pts.push(new THREE.Vector3(x,.35+Math.sin(x*1.7)*.62,0));}
    group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0x69e3c4})));
    for(let i=0;i<7;i++){const s=mesh(new THREE.SphereGeometry(.07,16,12),coral,group,-1.8+i*.6,.35+Math.sin((-1.8+i*.6)*1.7)*.62,0);}
    active={kind:'graph'};
  } else if (/agri|agriculture/.test(paper) || id.includes('-a-')) {
    for(let i=0;i<7;i++){const x=(i-3)*.52;mesh(new THREE.CylinderGeometry(.045,.07,1.05,12),material(0x4c9b65),group,x,-.15,0);for(let j=0;j<2;j++){const leaf=mesh(new THREE.SphereGeometry(.28,18,14),material(0x68c77c),group,x+(j?-.22:.22),.12+j*.24,0);leaf.scale.set(1.4,.32,.6);leaf.rotation.z=j?-.45:.45;}}
    mesh(new THREE.BoxGeometry(5.3,.45,1.6),material(0x79583d),group,0,-.95,0);
    active={kind:'crop'};
  } else {
    for(let i=0;i<5;i++){const bar=mesh(new THREE.BoxGeometry(.55,.45,.55),i%2?blue:mint,group,(i-2)*.85,Math.sin(i)*.55,0);bar.rotation.y=i*.3;}
    active={kind:'abstract'};
  }
  if(!active || !active.object) active={kind:active?.kind||'apparatus',object:group};
  const caption=label(item.nameEn||'INTERACTIVE EXPERIMENT');caption.position.set(0,2.05,0);group.add(caption);
  return active;
}

export function mountExperimentLab(item) {
  if(activeCleanup){activeCleanup();activeCleanup=null;}
  const host=$('#lab3d'); if(!host)return;
  if(host.dataset.mounted==='yes')return;
  host.dataset.mounted='yes';
  const scene=new THREE.Scene();scene.background=new THREE.Color(0x071719);scene.fog=new THREE.Fog(0x071719,8,18);
  const camera=new THREE.PerspectiveCamera(38,host.clientWidth/Math.max(host.clientHeight,1),.1,100);camera.position.set(0,1.1,9.3);
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));renderer.setSize(host.clientWidth,host.clientHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;host.appendChild(renderer.domElement);
  scene.add(new THREE.HemisphereLight(0xc9fff0,0x102426,2.0));
  const key=new THREE.DirectionalLight(0xc8ffed,2.4);key.position.set(-4,6,7);scene.add(key);
  const rim=new THREE.PointLight(0x35d5b4,18,12);rim.position.set(3,2,3);scene.add(rim);
  const floor=mesh(new THREE.CircleGeometry(9,80),material(0x10282b,.25,.7),scene,0,-1.48,-.2);floor.rotation.x=-Math.PI/2;
  const group=new THREE.Group();scene.add(group);const apparatus=buildApparatus(item,group);
  const grid=new THREE.GridHelper(12,24,0x24564e,0x173c39);grid.position.y=-1.37;scene.add(grid);
  let raf=0,disposed=false,lastVideo=-1,tracker=null,stream=null,tracking=false;
  const video=document.createElement('video');video.autoplay=true;video.playsInline=true;video.muted=true;video.className='lab-camera-feed';host.appendChild(video);
  const state=$('#lab3d-status');const gesture=$('#lab3d-gesture');
  function resize(){if(disposed)return;const w=host.clientWidth,h=host.clientHeight;camera.aspect=w/Math.max(h,1);camera.updateProjectionMatrix();renderer.setSize(w,h);}
  const ro=new ResizeObserver(resize);ro.observe(host);
  let dragging=false,lastX=0,lastY=0;
  renderer.domElement.style.cursor='grab';
  renderer.domElement.addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId);renderer.domElement.style.cursor='grabbing';});
  renderer.domElement.addEventListener('pointermove',e=>{if(!dragging)return;group.rotation.y+=(e.clientX-lastX)*.006;group.rotation.x+=(e.clientY-lastY)*.004;lastX=e.clientX;lastY=e.clientY;});
  renderer.domElement.addEventListener('pointerup',()=>{dragging=false;renderer.domElement.style.cursor='grab';});
  renderer.domElement.addEventListener('pointercancel',()=>{dragging=false;renderer.domElement.style.cursor='grab';});
  function animate(t){
    if(disposed)return;raf=requestAnimationFrame(animate);
    const values=[...document.querySelectorAll('#controls input[type=range]')].map(x=>Number(x.value));
    const intensity=values.length?Math.min(1,Math.max(...values.map(v=>Math.abs(v)))/(Math.max(...values.map(v=>Math.abs(v)))+10)):0.5;
    if(!tracking)group.rotation.y=Math.sin(t*.00018)*.12;
    if(apparatus?.kind==='magnet'&&!tracking){apparatus.object.position.x=Math.sin(t*.0007)*.82;apparatus.coil.rotation.x=Math.sin(t*.0004)*.035;}
    if(apparatus?.kind==='pendulum'&&!tracking)apparatus.object.rotation.z=Math.sin(t*.001)*.32;
    if(apparatus?.kind==='cell'&&!tracking)apparatus.object.scale.setScalar(1+Math.sin(t*.0015)*.025);
    if(apparatus?.kind==='molecule'&&!tracking)apparatus.object.rotation.y=t*.0006;
    if(apparatus?.kind==='plant'&&!tracking)apparatus.object.rotation.y=Math.sin(t*.0005)*.16;
    if(tracking&&tracker&&video.readyState>=2&&video.currentTime!==lastVideo){
      lastVideo=video.currentTime;
      const result=tracker.detectForVideo(video,performance.now()),hands=result.landmarks||[];
      if(hands.length){
        const hand=hands[0],thumb=hand[4],index=hand[8],palm=hand[9];
        const pinch=Math.hypot(thumb.x-index.x,thumb.y-index.y)<.075;
        const spread=Math.hypot(hand[8].x-hand[5].x,hand[8].y-hand[5].y)>.12;
        const x=(palm.x-.5)*-5.2,y=(.5-palm.y)*2.8;
        if(hands.length>=2){
          const p1=hands[0][9],p2=hands[1][9],span=Math.hypot(p1.x-p2.x,p1.y-p2.y);
          group.scale.setScalar(THREE.MathUtils.clamp(.8+span*1.35,.85,1.65));
          if(gesture)gesture.textContent='TWO HANDS · MOVE APART TO ZOOM';
        }else if(pinch){
          const target=apparatus?.object||group;
          target.position.x=THREE.MathUtils.lerp(target.position.x,THREE.MathUtils.clamp(x,-2.2,2.2),.32);
          target.position.y=THREE.MathUtils.lerp(target.position.y,THREE.MathUtils.clamp(y,-.7,1.6),.32);
          if(gesture)gesture.textContent='PINCH & MOVE · GRAB THE LAB OBJECT';
        }else if(spread){
          group.rotation.y=THREE.MathUtils.lerp(group.rotation.y,(palm.x-.5)*2.8,.22);
          group.rotation.x=THREE.MathUtils.lerp(group.rotation.x,(.5-palm.y)*1.4,.22);
          if(gesture)gesture.textContent='OPEN HAND · ROTATE 3D EXPERIMENT';
        }else if(gesture)gesture.textContent='HAND TRACKED · PINCH, OPEN PALM OR USE TWO HANDS';
        if(state)state.textContent='CAMERA LIVE · HANDS '+hands.length+' · ON-DEVICE TRACKING';
      }else if(gesture)gesture.textContent='SHOW YOUR HAND TO THE CAMERA';
    }
    renderer.render(scene,camera);
  }
  raf=requestAnimationFrame(animate);
  const cameraButton=$('#lab3d-camera');
  async function stopCamera(){
    tracking=false;if(tracker){tracker.close();tracker=null;}if(stream){stream.getTracks().forEach(t=>t.stop());stream=null;}video.srcObject=null;video.classList.remove('is-live');if(state)state.textContent='CAMERA OFF';if(cameraButton)cameraButton.textContent='◎ Enable camera';
  }
  async function startCamera(){
    try{
      if(!navigator.mediaDevices?.getUserMedia)throw new Error('Camera is unavailable. Use HTTPS and a supported browser.');
      cameraButton.disabled=true;
      stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'user',width:{ideal:960},height:{ideal:540}}});
      video.srcObject=stream;await video.play();video.classList.add('is-live');
      let vision;try{vision=await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm');}catch(e){vision=await import('https://unpkg.com/@mediapipe/tasks-vision@0.10.14/+esm');}
      let files;try{files=await vision.FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm');}catch(e){files=await vision.FilesetResolver.forVisionTasks('https://unpkg.com/@mediapipe/tasks-vision@0.10.14/wasm');}
      const model='https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';
      try{tracker=await vision.HandLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:model,delegate:'GPU'},runningMode:'VIDEO',numHands:2});}
      catch(e){tracker=await vision.HandLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:model,delegate:'CPU'},runningMode:'VIDEO',numHands:2});}
      tracking=true;if(state)state.textContent='CAMERA LIVE · ON-DEVICE TRACKING';cameraButton.textContent='◉ Stop camera';
    }catch(e){console.error(e);const message=e?.message||'CAMERA ERROR';await stopCamera();if(state)state.textContent='CAMERA ERROR · '+message;if(gesture)gesture.textContent='CHECK CAMERA PERMISSION AND PRESS ENABLE CAMERA TO RETRY';}
    finally{cameraButton.disabled=false;}
  }
  cameraButton?.addEventListener('click',()=>tracking?stopCamera():startCamera());
  $('#lab3d-reset')?.addEventListener('click',()=>{group.rotation.set(0,0,0);group.position.set(0,0,0);group.scale.setScalar(1);if(apparatus?.object)apparatus.object.position.set(0,0,0);});
  let cleaned=false;
  const cleanup=()=>{if(cleaned)return;cleaned=true;disposed=true;cancelAnimationFrame(raf);ro.disconnect();stopCamera();renderer.dispose();};
  activeCleanup=cleanup;
  const pageObserver=new MutationObserver(()=>{if(!host.isConnected){cleanup();pageObserver.disconnect();if(activeCleanup===cleanup)activeCleanup=null;}});
  pageObserver.observe(document.body,{childList:true,subtree:true});
  window.addEventListener('beforeunload',()=>{cleanup();pageObserver.disconnect();},{once:true});
}
