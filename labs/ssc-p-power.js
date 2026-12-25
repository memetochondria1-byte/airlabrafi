/* SSC power lab: individually manipulated load, stopwatch crown and reading card.
   The apparatus stays fixed; all progress is gated by the student's hand actions. */
import * as THREE from 'three';
import {createLabEngine} from './engine.js?v=20261225-1';

const ID='ssc-p-power';
const STEPS=[
 {title:'ভারটি প্ল্যাটফর্মে বসান',bn:'ভারটি pinch করে ধরে নিচের প্ল্যাটফর্মের মাঝখানে ছেড়ে দিন।',en:'Pinch the load and release it on the lower platform.'},
 {title:'স্টপওয়াচ চালু করুন',bn:'স্টপওয়াচের crown pinch করে কবজি ঘুরিয়ে timer চালু করুন।',en:'Pinch and twist the stopwatch crown to start the timer.'},
 {title:'ভারটি উপরে তুলুন',bn:'ভারটি আবার pinch করে উপরের HIGHER mark পর্যন্ত তুলুন, তারপর ছেড়ে দিন।',en:'Grab the load again, lift it to the upper height mark and release.'},
 {title:'স্টপওয়াচ থামান',bn:'crown আবার pinch করে ঘুরিয়ে timer থামান।',en:'Pinch and twist the crown again to stop the timer.'},
 {title:'রিডিং সংরক্ষণ করুন',bn:'Reading card pinch করে Observation tray-এর মধ্যে ছেড়ে দিন।',en:'Pinch the reading card and release it inside the observation tray.'}
];
export function mount(item){
 if(!item||item.id!==ID)throw new Error('Experiment route mismatch: '+ID);
 const host=document.querySelector('#lab3d'),shell=document.querySelector('.faraday-experiment-shell');
 if(!host||!shell)throw new Error('Power lab stage is missing');
 shell.querySelector('.faraday-experiment-controls')?.setAttribute('hidden','');
 shell.querySelector('.faraday-tutorial-strip')?.setAttribute('hidden','');
 shell.querySelector('.plab-step-buttons')?.setAttribute('hidden','');
 const result=shell.querySelector('#result'),unit=shell.querySelector('#unit'),formula=shell.querySelector('#formula'),explain=shell.querySelector('#explanation');
 if(formula)formula.textContent='P = m × g × Δh ÷ t';
 if(explain)explain.textContent='Student-operated virtual lifting rig and stopwatch · no scene movement';
 if(result)result.textContent='—';if(unit)unit.textContent='W';
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x071522);scene.fog=new THREE.Fog(0x071522,11,25);
 const camera=new THREE.PerspectiveCamera(34,1,.1,80);camera.position.set(0,2.1,9.8);camera.lookAt(0,.05,0);
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
 renderer.domElement.className='lab3d-renderer';
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.7));renderer.setSize(host.clientWidth||800,host.clientHeight||600);
 renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;host.append(renderer.domElement);
 scene.add(new THREE.HemisphereLight(0xd9efff,0x243246,2));
 const key=new THREE.DirectionalLight(0xffe5c2,3.1);key.position.set(-4,6,7);scene.add(key);
 const rim=new THREE.PointLight(0x42baff,16,12);rim.position.set(3,2,3);scene.add(rim);
 const mat=(color,metalness=.25,roughness=.35,emissive=0)=>new THREE.MeshStandardMaterial({color,metalness,roughness,emissive,emissiveIntensity:.32});
 const steel=mat(0x9eb2c1,.82,.22),dark=mat(0x15283a,.55,.36),blue=mat(0x238bdc,.48,.24,0x073e82),gold=mat(0xe8b85f,.72,.2),rubber=mat(0x17212b,.1,.7),white=mat(0xeaf4ff,.08,.3),green=mat(0x35c99a,.35,.22,0x08744d),red=mat(0xd75d6a,.35,.24,0x641522);
 const rig=new THREE.Group();scene.add(rig);
 const box=(parent,x,y,z,w,h,d,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);parent.add(o);return o;};
 const cyl=(parent,x,y,z,r,h,m,n=36)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,n),m);o.position.set(x,y,z);parent.add(o);return o;};
 const makeLabel=(text,x,y,color='#d8edff',scale=1)=>{const c=document.createElement('canvas');c.width=512;c.height=112;const ctx=c.getContext('2d');ctx.fillStyle='rgba(5,18,31,.9)';ctx.beginPath();ctx.roundRect(5,5,502,102,18);ctx.fill();ctx.font='700 32px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(text,256,56);const tex=new THREE.CanvasTexture(c);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthTest:false}));s.position.set(x,y,.65);s.scale.set(1.7*scale,.37*scale,1);rig.add(s);return s;};
 // Fixed frame, platform and guide rail.
 box(rig,0,-1.22,-.5,6.8,.18,2.2,dark);
 box(rig,-1.72,-.72,0,.9,.18,.72,steel);
 box(rig,-1.72,-.58,.03,.68,.1,.54,green);
 box(rig,-1.72,1.42,0,.9,.12,.72,red);
 box(rig,-1.72,.35,-.32,.12,2.25,.12,steel);
 box(rig,-1.25,.35,-.32,.12,2.25,.12,steel);
 for(let i=0;i<=10;i++)box(rig,-1.72,.0+i*.14,.1,.48,.018,.025,i===0?green:i===10?red:white);
 makeLabel('LOWER · START',-1.72,-1.02,'#75e9c1',.65);
 makeLabel('HIGHER · FINISH',-1.72,1.78,'#ff9ca6',.65);
 // Pulley and cord are decorative; the load remains a separate draggable object.
 const pulley=cyl(rig,-1.49,1.72,-.05,.28,.12,gold,48);pulley.rotation.z=Math.PI/2;
 const cord=box(rig,-1.49,.73,.18,.035,1.85,.035,white);
 // Load and oversized invisible hit volume.
 const load=new THREE.Group();rig.add(load);load.position.set(-2.25,-.28,.48);
 box(load,0,0,0,.62,.5,.52,gold);box(load,0,.29,0,.42,.09,.38,steel);
 for(const x of [-.2,.2])cyl(load,x,-.12,.27,.055,.08,dark,24);
 const loadHit=new THREE.Mesh(new THREE.BoxGeometry(1.28,1.18,1.05),new THREE.MeshBasicMaterial({color:0x72f0cf,transparent:true,opacity:.015,depthWrite:false}));load.add(loadHit);loadHit.userData.owner='load';
 // Stopwatch and separately grabbable crown.
 const watch=new THREE.Group();rig.add(watch);watch.position.set(-2.25,-.78,.55);
 const watchBody=cyl(watch,0,0,0,.48,.16,dark,64);watchBody.rotation.x=Math.PI/2;
 const face=new THREE.Mesh(new THREE.CircleGeometry(.4,64),white);face.position.z=.105;watch.add(face);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(.45,.04,14,64),gold);ring.position.z=.12;watch.add(ring);
 for(let i=0;i<12;i++){const a=i*Math.PI/6;const tick=box(watch,Math.sin(a)*.31,Math.cos(a)*.31,.13,.022,.075,.02,blue);tick.rotation.z=-a;}
 const hand=box(watch,0,.12,.16,.025,.23,.025,red);
 const crown=new THREE.Group();watch.add(crown);crown.position.set(.55,.03,.04);
 const crownStem=cyl(crown,.04,0,0,.075,.2,steel,28);crownStem.rotation.z=Math.PI/2;
 const knob=cyl(crown,.16,0,0,.14,.13,gold,32);knob.rotation.z=Math.PI/2;
 const crownHit=new THREE.Mesh(new THREE.SphereGeometry(.36,24,18),new THREE.MeshBasicMaterial({color:0x72f0cf,transparent:true,opacity:.015,depthWrite:false}));crownHit.position.x=.13;crown.add(crownHit);crownHit.userData.owner='crown';
 makeLabel('STOPWATCH',-2.2,-1.42,'#c5e0f5',.7);
 // Card and drop tray.
 const card=new THREE.Group();rig.add(card);card.position.set(2.5,.85,.45);
 box(card,0,0,0,1.35,.86,.09,white);box(card,0,.3,.06,1.35,.13,.025,blue);
 const cardHit=new THREE.Mesh(new THREE.BoxGeometry(1.65,1.18,.6),new THREE.MeshBasicMaterial({color:0x72f0cf,transparent:true,opacity:.015,depthWrite:false}));card.add(cardHit);cardHit.userData.owner='card';
 makeLabel('POWER READING',2.5,1.42,'#d7ecff',.65);
 box(rig,2.12,-1.18,.2,1.8,.14,.85,green);makeLabel('OBSERVATION TRAY',2.12,-.82,'#78f0c7',.62);
 const trayHit=new THREE.Mesh(new THREE.BoxGeometry(2.05,.7,1),new THREE.MeshBasicMaterial({color:0x72f0cf,transparent:true,opacity:.015,depthWrite:false}));trayHit.position.set(2.12,-1.1,.2);rig.add(trayHit);trayHit.userData.owner='tray';
 const ray=new THREE.Raycaster(),pointer=new THREE.Vector2(),plane=new THREE.Plane(new THREE.Vector3(0,0,1),0);
 const hits=[loadHit,crownHit,cardHit,trayHit];const hitMaterials=new Map(hits.map(o=>[o,o.material]));
 let step=0,active=null,offset=new THREE.Vector3(),twist=0,timerStart=0,elapsed=0,baseY=load.position.y,lift=0,power=0,disposed=false,raf=0,hovered=null,recorded=false;
 const status=msg=>{const n=shell.querySelector('#plab-gesture-status')||shell.querySelector('#lab3d-status');if(n)n.textContent=msg;};
 const toast=msg=>window.dispatchEvent(new CustomEvent('protiva:lab-toast',{detail:{message:msg}}));
 const emit=msg=>{const s=STEPS[Math.min(step,STEPS.length-1)];window.dispatchEvent(new CustomEvent('protiva:lab-step',{detail:{step,total:STEPS.length,title:s.title,bn:s.bn,en:s.en,next:STEPS[Math.min(step+1,STEPS.length-1)].title,toast:msg||''}}));};
 const point=(x,y)=>{pointer.set(x/Math.max(1,host.clientWidth)*2-1,-(y/Math.max(1,host.clientHeight))*2+1);ray.setFromCamera(pointer,camera);const p=new THREE.Vector3();ray.ray.intersectPlane(plane,p);return p;};
 const hitAt=(x,y)=>{pointer.set(x/Math.max(1,host.clientWidth)*2-1,-(y/Math.max(1,host.clientHeight))*2+1);ray.setFromCamera(pointer,camera);return ray.intersectObjects(hits,false)[0]?.object?.userData.owner||null;};
 const highlight=id=>{hovered=id;hits.forEach(o=>{const m=hitMaterials.get(o);m.opacity=o.userData.owner===id?.32:.015;});};
 const begin=(id,p)=>{active=id;const at=point(p.x,p.y);if(id==='load')offset.copy(load.position).sub(at);if(id==='card')offset.copy(card.position).sub(at);if(id==='crown')twist=0;};
 const snapLoad=(expected)=>{const target=expected==='base'?new THREE.Vector2(-1.72,-.28):new THREE.Vector2(-1.72,1.42);return Math.hypot(load.position.x-target.x,load.position.y-target.y)<.72;};
 const finishPower=()=>{const mass=Number(document.querySelector('#m')?.value||60),height=Number(document.querySelector('#h')?.value||1.5);const measuredHeight=lift>0?lift:height;power=mass*9.81*measuredHeight/Math.max(.1,elapsed);if(result)result.textContent=power.toFixed(2);if(unit)unit.textContent='W';if(explain)explain.textContent='Mass: '+mass.toFixed(1)+' kg · Vertical lift: '+measuredHeight.toFixed(2)+' m · Time: '+elapsed.toFixed(2)+' s';};
 const onGesture=g=>{
  if(disposed)return;
  if(g.type==='hover'){highlight(hitAt(g.x,g.y));return;}
  if(g.type==='press'){
   const id=hitAt(g.x,g.y),allowed=(step===0||step===2)?id==='load':(step===1||step===3)?id==='crown':step===4?id==='card':false;
   if(!allowed){status('PINCH THE HIGHLIGHTED OBJECT FOR THIS STEP');return;}
   begin(id,g);status('GRABBED · '+id.toUpperCase());return;
  }
  if(g.type==='move'&&active){
   const p=point(g.x,g.y);
   if(active==='load'){load.position.x=THREE.MathUtils.clamp(p.x+offset.x,-2.3,-1.05);load.position.y=THREE.MathUtils.clamp(p.y+offset.y,-.65,1.9);load.position.z=.48;}
   if(active==='card'){card.position.x=THREE.MathUtils.clamp(p.x+offset.x,-2.8,2.8);card.position.y=THREE.MathUtils.clamp(p.y+offset.y,-1.35,1.7);}
   return;
  }
  if(g.type==='twist'&&active==='crown'&&(step===1||step===3)){
   twist+=Math.abs(g.delta||0);crown.rotation.x+=(g.delta||0)*1.35;hand.rotation.z=step===1?-.45:.45;
   if(twist>.72){
    if(step===1){timerStart=performance.now();step=2;status('TIMER RUNNING · LIFT THE LOAD');toast('স্টপওয়াচ চালু হয়েছে');emit('Timer started by wrist twist.');}
    else{elapsed=Math.max(.1,(performance.now()-timerStart)/1000);finishPower();step=4;status('TIME CAPTURED · MOVE THE READING CARD TO THE TRAY');toast('সময় থামানো হয়েছে');emit('Timer stopped by wrist twist.');}
    active=null;twist=0;
   }return;
  }
  if(g.type==='tilt'&&active==='load'){load.rotation.z=THREE.MathUtils.clamp(load.rotation.z+(g.delta||0)*.25,-.2,.2);return;}
  if(g.type==='release'&&active){
   const id=active;active=null;
   if(id==='load'&&step===0){if(snapLoad('base')){load.position.set(-1.72,-.28,.48);baseY=load.position.y;step=1;status('LOAD PLACED · TWIST THE STOPWATCH CROWN');toast('ভার প্ল্যাটফর্মে বসেছে');emit('Load released on the lower platform.');}else status('DROP THE LOAD ON THE LOWER PLATFORM');}
   else if(id==='load'&&step===2){if(snapLoad('upper')){load.position.set(-1.72,1.42,.48);lift=Number(document.querySelector('#h')?.value||1.5);step=3;status('LOAD AT HIGHER MARK · TWIST TO STOP TIMER');toast('ভার নির্ধারিত উচ্চতায় পৌঁছেছে');emit('Load released at the upper height mark.');}else status('LIFT THE LOAD TO THE UPPER HEIGHT MARK');}
   else if(id==='card'&&step===4){if(Math.hypot(card.position.x-2.12,card.position.y+1.1)<1.12){card.position.set(2.12,-1.1,.5);recorded=true;step=5;status('POWER READING RECORDED · EXPERIMENT COMPLETE');toast('ক্ষমতার পাঠ সংরক্ষিত');emit('Reading card released in the observation tray.');}else status('DROP THE CARD INSIDE THE OBSERVATION TRAY');}
  }
 };
 const reset=()=>{step=0;active=null;twist=0;timerStart=0;elapsed=0;lift=0;power=0;recorded=false;baseY=-.28;load.position.set(-2.25,-.28,.48);load.rotation.set(0,0,0);crown.rotation.set(0,0,0);hand.rotation.set(0,0,0);card.position.set(2.5,.85,.45);if(result)result.textContent='—';if(unit)unit.textContent='W';if(explain)explain.textContent='Student-operated virtual lifting rig and stopwatch';status('RESET · PINCH THE LOAD AND PLACE IT ON THE LOWER PLATFORM');emit('Lab reset.');};
 const engine=createLabEngine({host,scene,camera,renderer,onGesture,onReset:reset});
 shell.querySelector('#reset-sim')?.addEventListener('click',reset);
 const resize=()=>{const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);};
 const observer=new ResizeObserver(resize);observer.observe(host);
 const animate=()=>{if(disposed)return;raf=requestAnimationFrame(animate);renderer.render(scene,camera);};animate();
 emit('Pinch the load and release it on the lower platform.');status('PINCH TO GRAB THE LOAD · RELEASE ON LOWER PLATFORM');
 return{dispose(){if(disposed)return;disposed=true;cancelAnimationFrame(raf);observer.disconnect();engine.dispose();renderer.domElement.remove();},reset};
}
