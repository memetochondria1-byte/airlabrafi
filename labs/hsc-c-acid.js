import { THREE, configureLabRenderer, createLabMaterials, createLabStudio, roundedApparatusBox, createBanglaLabel, addGlowParticles, updateGlowParticles } from './visuals.js?v=20261224-7';
import {createLabEngine} from './engine.js?v=20261224-7';

const material=(color,metalness=.3,roughness=.34,transparent=false,opacity=1)=>new THREE.MeshStandardMaterial({color,metalness,roughness,transparent,opacity});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

export function mount(item){
  const host=document.querySelector('#lab3d');if(!host)throw new Error('3D lab stage not found');
  host.innerHTML='';
  const scene=new THREE.Scene();scene.background=null;
  const camera=new THREE.PerspectiveCamera(36,1,.1,100);camera.position.set(0,1.15,8.9);camera.lookAt(0,.2,0);
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
  configureLabRenderer(renderer,host);renderer.domElement.classList.add('lab3d-renderer');host.append(renderer.domElement);
  const studio=createLabStudio(scene,renderer,host,0xc17bd6);
  const mats=createLabMaterials(0x9473d1);
  const steel=mats.polishedSteel,dark=mats.darkSteel,glass=mats.glass,copper=mats.copper;
  const acid=mats.liquid,base=mats.bench,indicator=mats.liquid;
  const endpointIndicator=mats.liquidEndpoint,overshotIndicator=mats.liquidOvershot;
  const add=(geo,mat,x,y,z,parent=scene)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;};
  // Precision glass burette with graduated scale, a machined stand and a conical flask.
  const standFoot=roundedApparatusBox(1.55,.16,.58,dark,.07);standFoot.position.set(-1.72,-1.25,0);scene.add(standFoot);
  const rod=add(new THREE.CylinderGeometry(.052,.052,3.15,32),steel,-1.72,.12,0);
  const clamp=roundedApparatusBox(.78,.13,.18,steel,.055);clamp.position.set(-1.25,1.4,0);scene.add(clamp);
  const clampJaw=roundedApparatusBox(.18,.36,.19,copper,.045);clampJaw.position.set(-1.05,.25,0);scene.add(clampJaw);
  const burette=add(new THREE.CylinderGeometry(.105,.105,1.4,64,1,true),glass,-.95,.5,0);
  const buretteRim=add(new THREE.TorusGeometry(.105,.018,12,64),mats.glassEdge,-.95,1.2,0);buretteRim.rotation.x=Math.PI/2;
  const buretteBottom=add(new THREE.TorusGeometry(.105,.014,12,64),mats.glassEdge,-.95,-.2,0);buretteBottom.rotation.x=Math.PI/2;
  const fluid=add(new THREE.CylinderGeometry(.082,.082,.92,48),acid,-.95,.48,.004);
  const scale=add(new THREE.CylinderGeometry(.113,.113,1.4,64,1,true),mats.glassEdge,-.95,.5,0);scale.material=scale.material.clone();scale.material.transparent=true;scale.material.opacity=.18;scale.material.side=THREE.DoubleSide;
  for(let i=0;i<=20;i++){
    const tick=roundedApparatusBox(i%5===0?.18:.09,.014,.018,steel,.006);
    tick.position.set(-1.08+(i%5===0?-.04:0),1.16-i*.066,.105);scene.add(tick);
  }
  const tap=new THREE.Group();tap.position.set(-.95,-.3,0);scene.add(tap);
  const tapBody=roundedApparatusBox(.5,.13,.16,copper,.055);tap.add(tapBody);
  const tapStem=add(new THREE.CylinderGeometry(.05,.05,.3,32),steel,0,-.19,0,tap);
  const tapHandle=roundedApparatusBox(.42,.08,.11,mats.accent,.035);tapHandle.position.set(.05,.1,.02);tap.add(tapHandle);
  const tip=add(new THREE.ConeGeometry(.045,.3,32),steel,-.95,-.55,0);tip.rotation.z=Math.PI;
  const flask=new THREE.Group();flask.position.set(.15,-.9,0);flask.scale.setScalar(.6);scene.add(flask);
  const flaskBody=add(new THREE.CylinderGeometry(.31,.52,.62,64,1,true),glass,0,-.23,0,flask);
  flaskBody.scale.x=1.08;
  add(new THREE.CylinderGeometry(.12,.12,.55,40,1,true),glass,0,.34,0,flask);
  add(new THREE.TorusGeometry(.12,.024,16,64),mats.glassEdge,0,.62,0,flask);
  const flaskBase=add(new THREE.CylinderGeometry(.48,.48,.045,64),mats.glassEdge,0,-.55,0,flask);
  const liquid=add(new THREE.CylinderGeometry(.36,.48,.25,64),indicator,0,-.42,0,flask);
  const meniscus=add(new THREE.TorusGeometry(.38,.012,12,64),endpointIndicator,0,-.29,0,flask);meniscus.rotation.x=Math.PI/2;
  const drop=add(new THREE.SphereGeometry(.042,24,18),acid,-.95,-.5,0);drop.visible=false;
  const stream=add(new THREE.CylinderGeometry(.018,.03,1,16),acid,-.95,-.54,0);stream.visible=false;
  const glow=add(new THREE.TorusGeometry(.28,.018,12,64),mats.accent,-.95,-.3,.03);glow.rotation.x=Math.PI/2;
  const labelBurette=createBanglaLabel('বিউরেট · আয়তনের পাঠ',{accent:'#c99ce8'});labelBurette.position.set(-2.65,.95,.35);labelBurette.scale.set(1.55,.36,1);scene.add(labelBurette);
  const labelFlask=createBanglaLabel('কনিক্যাল ফ্লাস্ক',{accent:'#eaa4c8'});labelFlask.position.set(1.35,-.65,.4);labelFlask.scale.set(1.42,.34,1);scene.add(labelFlask);
  const labelTap=createBanglaLabel('স্টপকক',{accent:'#d7b4ee'});labelTap.position.set(-1.9,-.15,.5);labelTap.scale.set(.92,.24,1);scene.add(labelTap);
  const bubbles=Array.from({length:10},(_,i)=>{const b=add(new THREE.SphereGeometry(.018+(i%3)*.006,12,10),mats.liquidEndpoint,.15+(Math.random()-.5)*.48,-.42+Math.random()*.18,.12+(Math.random()-.5)*.2,flask);b.visible=false;return b;});
  const ray=new THREE.Raycaster(),v=new THREE.Vector2();
  const state={open:false,volume:0,step:0,complete:false,observations:[],tapIdentified:false,flaskGrab:false,dragStart:null,dragDistance:0,recorded:false,celebration:null};
  const steps=[
    ['বিউরেট শনাক্ত করুন','বিউরেটের স্টপকক অংশে click বা pinch করুন।','Identify the burette stopcock.'],
    ['স্টপকক খুলুন','স্টপককে দ্বিতীয়বার click বা pinch করে প্রবাহ চালু করুন।','Turn the stopcock to begin delivery.'],
    ['সমতুল্যতা পর্যন্ত দ্রবণ দিন','সূচক ও আয়তন লক্ষ্য করুন; ১০.০০ mL-এর কাছাকাছি থামুন।','Deliver solution and watch for the ideal endpoint near 10.00 mL.'],
    ['স্টপকক বন্ধ করুন','সমতুল্যতার রং দেখা গেলে স্টপকক click করে বন্ধ করুন।','Close the stopcock at the endpoint.'],
    ['ফ্লাস্ক ঘুরিয়ে মিশ্রণ করুন','ফ্লাস্কটি ধরে সামান্য টেনে ঘুরিয়ে মিশ্রণ করুন।','Grab and swirl the flask to mix the contents.'],
    ['পাঠ নথিভুক্ত করুন','Record reading চাপুন এবং পর্যবেক্ষণ সারণি দেখুন।','Record the final reading in the observation table.']
  ];
  const panel=document.createElement('section');
  panel.className='titration-live-panel';
  panel.setAttribute('aria-live','polite');
  panel.innerHTML='<div class="titration-panel-heading"><span>QUANTITATIVE TITRATION</span><b>LIVE MODEL</b></div><div class="titration-readings"><div><small>DELIVERED VOLUME</small><strong id="titration-volume">0.00 mL</strong></div><div><small>MOLE RATIO</small><strong id="titration-ratio">0.000</strong></div></div><div class="titration-endpoint"><span>IDEAL ENDPOINT</span><b>10.00 mL</b></div><p id="titration-state">স্টপকক বন্ধ · ০.০০ mL</p><p id="titration-result">ছাত্রের action-এর অপেক্ষায়</p>';
  const infoPanel=document.querySelector('.faraday-experiment-info');
  (infoPanel||host).append(panel);
  const $=s=>panel.querySelector(s);
  function emitStep(step,title,bn,en,next,nextEn,toast,recordEnabled=false){
    state.step=step;
    window.dispatchEvent(new CustomEvent('protiva:lab-step',{detail:{step,title,bn,en,next,nextEn,toast,recordEnabled}}));
  }
  function update(){
    $('titration-volume').textContent=state.volume.toFixed(2)+' mL';
    const ratio=state.volume/10;$('titration-ratio').textContent=ratio.toFixed(3);
    $('titration-state').textContent=(state.open?'স্টপকক খোলা':'স্টপকক বন্ধ')+' · '+state.volume.toFixed(2)+' mL';
    $('titration-result').textContent=state.recorded?'পাঠ নথিভুক্ত · '+(state.complete?'আদর্শ সমতুল্যতা':'সমতুল্যতার বাইরে'):state.complete?'সমতুল্যতা অর্জিত · আদর্শ ১:১ মোল অনুপাত':state.volume>10.32?'সমতুল্যতা অতিক্রম করেছে':'ছাত্রের action-এর অপেক্ষায়';
    const result=document.querySelector('#result'),unit=document.querySelector('#unit'),explanation=document.querySelector('#explanation');
    if(result)result.textContent=state.volume.toFixed(2);
    if(unit)unit.textContent='mL';
    if(explanation)explanation.textContent='CₐVₐ = CᵦVᵦ · আদর্শ ০.১০ mol/L একযোজী acid/base model; endpoint volume ১০.০০ mL।';
  }
  function reset(){
    state.open=false;state.volume=0;state.step=0;state.complete=false;state.recorded=false;celebrated=false;state.tapIdentified=false;state.flaskGrab=false;state.dragStart=null;state.dragDistance=0;
    liquid.material=indicator;liquid.scale.y=1;liquid.position.y=-.42;tap.rotation.z=0;flask.rotation.set(0,0,0);drop.visible=false;stream.visible=false;bubbles.forEach(b=>b.visible=false);if(state.celebration){scene.remove(state.celebration);state.celebration.geometry.dispose();state.celebration.material.dispose();state.celebration=null;}
    emitStep(0,steps[0][0],steps[0][1],steps[0][2],steps[1][0],steps[1][2],'পরীক্ষা নতুন করে শুরু হয়েছে।',false);
    const observe=document.querySelector('#lab-step-observe'),adjust=document.querySelector('#lab-step-adjust'),record=document.querySelector('#lab-record-reading');
    observe?.classList.add('plab-internal-step');adjust?.classList.add('plab-internal-step');if(record)record.disabled=true;
    update();
  }
  function act(g){
    const rect=renderer.domElement.getBoundingClientRect(),nx=(g.x/Math.max(1,rect.width))*2-1,ny=-(g.y/Math.max(1,rect.height))*2+1;
    v.set(nx,ny);ray.setFromCamera(v,camera);
    const hit=ray.intersectObjects([tap,flask],true);
    const onTap=hit.some(h=>h.object===tap||tap.children.includes(h.object)||h.object.parent===tap);
    const onFlask=hit.some(h=>h.object===flask||flask.children.includes(h.object)||h.object.parent===flask);
    if(g.type==='press'){
      if(onTap&&state.step===0){
        state.tapIdentified=true;
        emitStep(1,steps[1][0],steps[1][1],steps[1][2],steps[2][0],steps[2][2],'স্টপকক শনাক্ত হয়েছে। এবার এটি খুলুন।');
      }else if(onTap&&state.step===1&&!state.open){
        state.open=true;tap.rotation.z=-.38;stream.visible=true;
        emitStep(2,steps[2][0],steps[2][1],steps[2][2],steps[3][0],steps[3][2],'দ্রবণ প্রবাহ শুরু হয়েছে।');
      }else if(onTap&&state.step===2&&state.volume>=9.55&&state.volume<=10.45){
        state.open=false;tap.rotation.z=0;state.complete=true;stream.visible=false;
        emitStep(3,steps[3][0],steps[3][1],steps[3][2],steps[4][0],steps[4][2],'সমতুল্যতার কাছাকাছি পাঠে প্রবাহ বন্ধ হয়েছে।');
      }else if(onTap&&state.step===2&&state.volume<9.68){
        window.dispatchEvent(new CustomEvent('protiva:lab-toast',{detail:{message:'আরও দ্রবণ দিন; এখনো সমতুল্যতার কাছাকাছি পৌঁছায়নি।'}}));
      }else if(onTap&&state.step===2&&state.volume>10.45){
        window.dispatchEvent(new CustomEvent('protiva:lab-toast',{detail:{message:'সমতুল্যতা অতিক্রম হয়েছে। Retry দিয়ে আবার শুরু করুন।'}}));
      }else if(onFlask&&state.step===3){
        state.flaskGrab=true;state.dragStart={x:g.x,y:g.y};state.dragDistance=0;
      }else{
        window.dispatchEvent(new CustomEvent('protiva:lab-toast',{detail:{message:'ভুল অংশে action হয়েছে। নির্দেশিত যন্ত্রাংশে কাজ করুন।'}}));
      }
    }
    if(g.type==='move'&&state.flaskGrab&&state.dragStart){
      const dx=g.x-state.dragStart.x,dy=g.y-state.dragStart.y;
      state.dragDistance=Math.max(state.dragDistance,Math.hypot(dx,dy));
      flask.rotation.z=clamp(dx*.008,-.32,.32);
      liquid.rotation.y=dx*.012;
      liquid.position.y=-.42+Math.sin(dx*.025)*.018;
    }
    if(g.type==='release'&&state.flaskGrab){
      state.flaskGrab=false;
      if(state.dragDistance>18){
        state.recorded=false;
        emitStep(4,steps[4][0],steps[4][1],steps[4][2],steps[5][0],steps[5][2],'ফ্লাস্ক মিশ্রিত হয়েছে। এখন পাঠ নথিভুক্ত করুন।',true);
        document.querySelector('#lab-step-observe')?.click();
        document.querySelector('#lab-step-adjust')?.click();
        const record=document.querySelector('#lab-record-reading');if(record)record.disabled=false;
      }else{
        window.dispatchEvent(new CustomEvent('protiva:lab-toast',{detail:{message:'ফ্লাস্কটি একটু টেনে ঘুরিয়ে মিশ্রণ করুন।'}}));
      }
    update();
    }
  }
  const engine=createLabEngine({host,scene,camera,renderer,onGesture:act,onReset:reset});
  document.querySelector('#lab-step-observe')?.classList.add('plab-internal-step');
  document.querySelector('#lab-step-adjust')?.classList.add('plab-internal-step');
  const resetSimButton=document.querySelector('#reset-sim');
  const recordButton=document.querySelector('#lab-record-reading');
  const recordClick=()=>{if(state.step!==4)return;state.recorded=true;emitStep(5,'পাঠ নথিভুক্ত হয়েছে','পর্যবেক্ষণ সারণিতে আয়তন ও মোল অনুপাত যোগ হয়েছে।','The observation has been recorded.','পরীক্ষা সম্পন্ন','Experiment complete','ফলাফল সারণিতে যোগ হয়েছে।',true);update();};
  recordButton?.addEventListener('click',recordClick);
  resetSimButton?.addEventListener('click',reset);
  let previous=performance.now(),raf=0,celebrated=false;
  function frame(now){if(engine){const dt=Math.min(.05,(now-previous)/1000);previous=now;
    if(state.open){
      state.volume=Math.min(20,state.volume+dt*.28);drop.visible=true;stream.visible=true;
      const progress=Math.min(1,state.volume/10);
      drop.position.y=-.5+Math.sin(now*.014)*.02;
      stream.scale.y=Math.max(.03,progress*.13);stream.position.y=-.54-stream.scale.y*.48;
      const endpoint=Math.abs(state.volume-10)<.45;
      liquid.material=endpoint?endpointIndicator:state.volume>10?overshotIndicator:indicator;
      liquid.scale.y=1+state.volume*.012;liquid.position.y=-.42+(state.volume*.0015);
      bubbles.forEach((b,i)=>{b.visible=state.volume>0.8;b.position.y=-.38+((now*.00035+i*.13)%0.62);b.position.x=.15+Math.sin(now*.001+i)*.16;});
      state.complete=endpoint;update();
    }else{drop.visible=false;stream.visible=false;if(state.volume>0)bubbles.forEach(b=>b.visible=true);}
    if(state.complete&&!celebrated){celebrated=true;state.celebration=addGlowParticles(scene,new THREE.Vector3(.15,.15,.25),0xe9b5d6,32);}
    if(state.celebration)updateGlowParticles(state.celebration);
    tapHandle.rotation.z=state.open?Math.sin(now*.004)*.025:0;
    renderer.render(scene,camera);raf=requestAnimationFrame(frame);
  }}
  const resize=()=>{const w=host.clientWidth,h=host.clientHeight;camera.aspect=w/Math.max(1,h);camera.updateProjectionMatrix();renderer.setSize(w,h);};const ro=new ResizeObserver(resize);ro.observe(host);
  frame(previous);
  const originalDispose=engine.dispose;
  return{dispose(){cancelAnimationFrame(raf);ro.disconnect();recordButton?.removeEventListener('click',recordClick);resetSimButton?.removeEventListener('click',reset);panel.remove();[labelBurette,labelFlask,labelTap].forEach(x=>x.userData.dispose?.());studio.dispose();originalDispose();},reset};
}
