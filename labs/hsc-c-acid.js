import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import {createLabEngine} from './engine.js?v=20261225-01';

const material=(color,metalness=.3,roughness=.34,transparent=false,opacity=1)=>new THREE.MeshStandardMaterial({color,metalness,roughness,transparent,opacity});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

export function mount(item){
  const host=document.querySelector('#lab3d');if(!host)throw new Error('3D lab stage not found');
  host.innerHTML='';
  const scene=new THREE.Scene();scene.background=new THREE.Color(0x071719);
  const camera=new THREE.PerspectiveCamera(36,1,.1,100);camera.position.set(0,1.2,8.6);camera.lookAt(0,.25,0);
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.setSize(host.clientWidth,host.clientHeight);host.append(renderer.domElement);
  scene.add(new THREE.HemisphereLight(0xd7fff2,0x14272a,2.1));
  const key=new THREE.DirectionalLight(0xffe2bd,2.4);key.position.set(-3,5,6);scene.add(key);
  const rim=new THREE.PointLight(0x54d9b4,18,12);rim.position.set(3,2,3);scene.add(rim);
  const steel=material(0xaebfbd,.86,.2),dark=material(0x1b292c,.55,.3),glass=new THREE.MeshPhysicalMaterial({color:0x9ce5df,metalness:.05,roughness:.08,transmission:.72,transparent:true,opacity:.28,thickness:.25}),copper=material(0xc98251,.86,.22),acid=material(0x62b6d8,.12,.22,true,.72),base=material(0x1b3434,.3,.5),indicator=material(0x6dba88,.1,.2,true,.72),endpointIndicator=material(0xf0c86a,.12,.18,true,.82),overshotIndicator=material(0xd77d91,.12,.2,true,.78);
  const add=(geo,mat,x,y,z,parent=scene)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m;};
  // Dedicated titration stand, burette, stopcock, delivery tip, conical flask and meniscus.
  add(new THREE.BoxGeometry(4.9,.16,1.25),base,0,-1.35,0);
  add(new THREE.CylinderGeometry(.055,.055,3.1,24),steel,-1.72,.15,0);
  add(new THREE.BoxGeometry(.9,.1,.12),steel,-1.25,1.45,0);
  const burette=add(new THREE.CylinderGeometry(.105,.105,2.35,48,1,true),glass,-.95,.1,0);
  add(new THREE.CylinderGeometry(.082,.082,1.55,32),acid,-.95,-.25,.005);
  const scale=add(new THREE.CylinderGeometry(.112,.112,2.35,48,1,true),steel,-.95,.1,0);scale.material=material(0xd7eee5,.4,.35,true,.23);
  for(let i=0;i<=20;i++)add(new THREE.BoxGeometry(i%5===0?.19:.09,.012,.018),steel,-1.08+(i%5===0?-.04:0),1.18-i*.108,.09);
  const tap=new THREE.Group();tap.position.set(-.95,-1.18,0);scene.add(tap);
  tap.userData.handDraggable=false;
  add(new THREE.BoxGeometry(.48,.12,.13),copper,0,0,0,tap);add(new THREE.CylinderGeometry(.055,.055,.32,24),steel,0,-.18,0,tap);
  const tip=add(new THREE.ConeGeometry(.055,.28,24),steel,-.95,-1.43,0);
  const flask=new THREE.Group();flask.position.set(.15,-.63,0);scene.add(flask);
  flask.userData.handDraggable=true;
  flask.userData.snapPosition=new THREE.Vector3(.15,-.63,0);flask.userData.snapDistance=.55;
  add(new THREE.CylinderGeometry(.32,.55,.62,48,1,true),glass,0,-.23,0,flask);
  add(new THREE.CylinderGeometry(.12,.12,.55,32),glass,0,.34,0,flask);
  add(new THREE.TorusGeometry(.12,.025,12,48),steel,0,.62,0,flask);
  const liquid=add(new THREE.CylinderGeometry(.36,.48,.25,48),indicator,0,-.42,0,flask);
  const drop=add(new THREE.SphereGeometry(.045,20,16),acid,-.95,-1.64,0);drop.visible=false;
  const glow=add(new THREE.TorusGeometry(.28,.018,12,64),material(0x72e7ca,.2,.25,true,.7),-.95,-1.18,.02);glow.rotation.x=Math.PI/2;glow.visible=false;
  const ray=new THREE.Raycaster(),v=new THREE.Vector2();
  const state={open:false,volume:0,step:0,complete:false,observations:[]};
  const steps=[
    ['যন্ত্রাংশ শনাক্ত করুন','বিউরেট, স্টপকক ও কনিক্যাল ফ্লাস্কের অবস্থান লক্ষ্য করুন।','Hover/pinch the burette tap to identify the control.'],
    ['স্টপকক নিয়ন্ত্রণ করুন','স্টপককের উপর pinch বা click করে প্রবাহ শুরু/বন্ধ করুন।','Pinch or click the stopcock to start and stop the virtual flow.'],
    ['সমতুল্যতার রং পর্যবেক্ষণ করুন','আদর্শ মডেলে নির্দিষ্ট আয়তনের কাছে সূচকের রং বদলায়।','Observe the idealized indicator transition near the equivalence volume.'],
    ['পাঠ নথিভুক্ত করুন','প্রবাহ বন্ধ করে ব্যবহৃত আয়তন ও মোল অনুপাত দেখুন।','Close the tap and record the delivered volume and mole ratio.']
  ];
  const panel=document.createElement('div');panel.innerHTML='<div style="position:absolute;left:16px;bottom:16px;z-index:6;max-width:310px;padding:13px 15px;border:1px solid #315b52;border-radius:12px;background:#071d1de8;color:#e8fff5;font:12px Hind Siliguri, sans-serif"><b id="titration-step">ধাপ ১ · যন্ত্রাংশ শনাক্ত করুন</b><p id="titration-instruction" style="margin:7px 0;color:#a9cfc0">বিউরেট, স্টপকক ও কনিক্যাল ফ্লাস্কের অবস্থান লক্ষ্য করুন।</p><small id="titration-state">স্টপকক বন্ধ · ০.০০ mL</small></div><div style="position:absolute;right:16px;bottom:16px;z-index:6;width:210px;padding:13px;border:1px solid #315b52;border-radius:12px;background:#071d1de8;color:#e8fff5;font:11px monospace"><b>OBSERVATION</b><p>Delivered volume: <strong id="titration-volume">0.00 mL</strong></p><p>Ideal endpoint: 10.00 mL</p><p>Mole ratio: <strong id="titration-ratio">0.00</strong></p><p id="titration-result">Awaiting student action</p></div>';
  host.append(panel);
  const $=s=>panel.querySelector(s);
  function update(){
    $('titration-step').textContent='ধাপ '+(state.step+1)+' / ৪ · '+steps[state.step][0];
    $('titration-instruction').textContent=steps[state.step][1];
    $('titration-volume').textContent=state.volume.toFixed(2)+' mL';
    const ratio=state.volume/10;$('titration-ratio').textContent=ratio.toFixed(3);
    $('titration-state').textContent=(state.open?'স্টপকক খোলা':'স্টপকক বন্ধ')+' · '+state.volume.toFixed(2)+' mL';
    $('titration-result').textContent=state.complete?'সমতুল্যতা অর্জিত · আদর্শ ১:১ মোল অনুপাত':state.volume>10?'সমতুল্যতা অতিক্রম করেছে':'ছাত্রের action-এর অপেক্ষায়';
  }
  function reset(){state.open=false;state.volume=0;state.step=0;state.complete=false;flask.position.set(.15,-.63,0);liquid.material=indicator;liquid.scale.y=1;liquid.position.y=-.42;tap.rotation.z=0;glow.visible=false;flask.scale.setScalar(1);drop.visible=false;update();}
  function act(g){
    const rect=renderer.domElement.getBoundingClientRect(),nx=(g.x/Math.max(1,rect.width))*2-1,ny=-(g.y/Math.max(1,rect.height))*2+1;
    v.set(nx,ny);ray.setFromCamera(v,camera);
    const hit=ray.intersectObjects([tap,flask],true);
    if(g.type==='hover'){
      const overTap=hit.some(h=>tap===h.object||h.object.parent===tap),overFlask=hit.some(h=>flask===h.object||flask.children.includes(h.object)||h.object.parent===flask);
      glow.visible=overTap;flask.scale.setScalar(overFlask?1.035:1);return;
    }
    if(g.type==='press'){
      if(hit.some(h=>tap===h.object||tap.children.includes(h.object)||h.object.parent===tap)){
        state.open=!state.open;tap.rotation.z=state.open?-.38:0;glow.visible=state.open;state.step=state.open?Math.max(state.step,1):(state.volume>0?3:state.step);update();
      }
    }
  }
  const pickTitrationObject=(p,ray,setRay)=>{setRay(p);return ray.intersectObject(flask,true).length?flask:null;};
  const cameraControl=document.querySelector('#lab3d-camera'),resetControl=document.querySelector('#lab3d-reset'),statusControl=document.querySelector('#lab3d-status');
  const engine=createLabEngine({host,scene,camera,renderer,onGesture:act,onReset:reset,cameraButton:cameraControl,resetButton:resetControl,statusElement:statusControl,pickTarget:pickTitrationObject});
  let previous=performance.now(),raf=0;
  function frame(now){if(engine){const dt=Math.min(.05,(now-previous)/1000);previous=now;
    if(state.open){state.volume=Math.min(20,state.volume+dt*.85);drop.visible=true;drop.position.y=-1.5+Math.sin(now*.014)*.07;
      const endpoint=Math.abs(state.volume-10)<.32;
      liquid.material=endpoint?endpointIndicator:state.volume>10?overshotIndicator:indicator;
      liquid.scale.y=1+state.volume*.012;liquid.position.y=-.42+(state.volume*.0015);
      state.complete=endpoint;if(endpoint)state.step=2;
      update();
    }else drop.visible=false;
    renderer.render(scene,camera);raf=requestAnimationFrame(frame);
  }}
  const resize=()=>{const w=host.clientWidth,h=host.clientHeight;camera.aspect=w/Math.max(1,h);camera.updateProjectionMatrix();renderer.setSize(w,h);};const ro=new ResizeObserver(resize);ro.observe(host);
  frame(previous);
  const originalDispose=engine.dispose;
  return{dispose(){cancelAnimationFrame(raf);ro.disconnect();panel.remove();resetControl?.removeEventListener('click',reset);originalDispose();},reset};
}
