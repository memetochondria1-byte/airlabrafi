/* Dedicated SSC slide-calipers lab. Built, untested until camera confirmation. */
import * as THREE from 'three';
import {createLabEngine} from './engine.js?v=20261224-12';

const ID='ssc-p-measure';
const STEPS=[
 {title:'নমুনা বসান',bn:'সোনালি নমুনাটি pinch করে তুলে দুই jaw-এর মাঝখানে রাখুন।',en:'Pinch and place the brass sample between the fixed and moving jaws.',next:'চলমান jaw সরান',nextEn:'Slide the vernier jaw'},
 {title:'চলমান jaw সরান',bn:'চলমান jaw ধরে নমুনার গায়ে আলতোভাবে আনুন।',en:'Drag the moving jaw until it touches the sample.',next:'লক স্ক্রু ঘোরান',nextEn:'Twist the locking screw'},
 {title:'লক স্ক্রু ঘোরান',bn:'লক স্ক্রু pinch করে কবজি ঘুরিয়ে ক্যালিপার্স লক করুন।',en:'Pinch the lock screw and twist your wrist to lock the caliper.',next:'ম্যাগনিফায়ার মিলান',nextEn:'Move the magnifier to the scale'},
 {title:'ম্যাগনিফায়ার মিলান',bn:'ম্যাগনিফায়ারটি স্কেলের পাঠের কাছে টেনে আনুন।',en:'Drag the magnifier over the main and vernier scale marks.',next:'স্কেল পাঠ নিন',nextEn:'Select the aligned scale mark'},
 {title:'স্কেল পাঠ নিন',bn:'ম্যাগনিফায়ারের নিচে মিলে যাওয়া দাগে pinch/click করে পাঠ নিন।',en:'Pinch or click the aligned scale mark to calculate the reading.',next:'পরীক্ষণ সম্পন্ন',nextEn:'Experiment complete'}
];

export function mount(item){
 if(!item||item.id!==ID)throw new Error('Experiment route mismatch: '+ID);
 const host=document.querySelector('#lab3d'),root=document.querySelector('.faraday-experiment-shell');
 if(!host||!root)throw new Error('Caliper stage is missing');
 root.querySelector('.faraday-experiment-controls')?.setAttribute('hidden','');
 root.querySelector('.faraday-tutorial-strip')?.setAttribute('hidden','');
 root.querySelector('.plab-step-buttons')?.setAttribute('hidden','');
 const result=document.querySelector('#result'),unit=document.querySelector('#unit'),formula=document.querySelector('#formula'),explain=document.querySelector('#explanation');
 if(formula)formula.textContent='Reading = Main scale + (Vernier coincidence × 0.1 mm)';
 if(explain)explain.textContent='Virtual instrument model · least count 0.1 mm';
 if(unit)unit.textContent='mm';
 if(result)result.textContent='—';

 const scene=new THREE.Scene();
 scene.fog=new THREE.Fog(0x071323,8,18);
 const camera=new THREE.PerspectiveCamera(34,1,.1,80);
 camera.position.set(0,1.25,7.8);camera.lookAt(0,0,0);
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
 renderer.domElement.className='lab3d-renderer';
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.7));
 renderer.setSize(host.clientWidth||800,host.clientHeight||600);
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
 host.append(renderer.domElement);
 scene.add(new THREE.HemisphereLight(0xcfeaff,0x293247,2.0));
 const key=new THREE.DirectionalLight(0xffe4b8,3.1);key.position.set(-3,5,5);scene.add(key);
 const rim=new THREE.PointLight(0x328dff,22,9);rim.position.set(2,2,2);scene.add(rim);
 const mat=(color,metalness=.2,roughness=.32,emissive=0)=>new THREE.MeshStandardMaterial({color,metalness,roughness,emissive,emissiveIntensity:.32});
 const steel=mat(0x9caeb9,.9,.22),dark=mat(0x101d2c,.45,.4),blue=mat(0x247bd4,.45,.25,0x063b88),gold=mat(0xdcae45,.72,.2),ruby=mat(0xb82d4b,.35,.22),white=mat(0xe5f1f8,.15,.28),glow=mat(0x43c8ff,.25,.18,0x087bff);
 const glass=new THREE.MeshPhysicalMaterial({color:0xb8eaff,metalness:.05,roughness:.08,transmission:.75,transparent:true,opacity:.32,thickness:.3});
 // Generous invisible hit targets make bare-hand pinch selection forgiving; visual meshes stay unchanged.
 const hitMaterial=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false,colorWrite:false,side:THREE.DoubleSide});
 const group=new THREE.Group();scene.add(group);
 const add=(geo,material,x,y,z=0,parent=group)=>{const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);parent.add(m);return m;};
 const box=(x,y,z,w,h,d,material,parent=group)=>add(new THREE.BoxGeometry(w,h,d),material,x,y,z,parent);
 const line=(points,color=0x7bdcff)=>{const g=new THREE.BufferGeometry().setFromPoints(points.map(p=>new THREE.Vector3(...p)));const o=new THREE.Line(g,new THREE.LineBasicMaterial({color}));group.add(o);return o;};
 const label=(text,x,y,color='#d5eaff')=>{const c=document.createElement('canvas');c.width=512;c.height=96;const ctx=c.getContext('2d');ctx.fillStyle='rgba(5,17,34,.82)';ctx.roundRect(4,4,504,88,18);ctx.fill();ctx.font='600 34px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(text,256,50);const tex=new THREE.CanvasTexture(c);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthTest:false}));s.position.set(x,y,.35);s.scale.set(1.8,.34,1);group.add(s);return s;};
 // Deep navy work mat with a brushed-metal rail.
 box(0,-.92,-.35,5.8,.12,2.35,dark);
 box(0,-.82,0,4.45,.16,.48,steel);
 box(0,-.715,.26,4.35,.025,.035,blue);
 for(let i=0;i<=50;i++){
   const x=-2.05+i*.082;
   box(x,-.67,.285,.012,i%5===0?.2:.095,.018,i%5===0?gold:white);
   if(i%10===0)label(String(i/10),x,-.49,'#b9d9ef');
 }
 // Fixed jaw and movable vernier carriage.
 const fixedJaw=box(-.45,-.12,.02,.2,1.05,.36,steel);
 box(-.45,.42,.02,.7,.16,.36,steel);box(-.45,-.64,.02,.7,.16,.36,steel);
 const carriage=new THREE.Group();group.add(carriage);
 box(-.1,-.12,.02,.2,1.05,.36,steel,carriage);
 box(-.1,.42,.02,.7,.16,.36,steel,carriage);box(-.1,-.64,.02,.7,.16,.36,steel,carriage);
 box(-.1,-.29,.29,1.12,.025,.025,gold,carriage);
 for(let i=0;i<=10;i++)box(-.62+i*.104,-.23,.31,.012,.11,.018,i%5===0?gold:white,carriage);
 carriage.position.x=1.25;
 const lock=add(new THREE.CylinderGeometry(.13,.13,.16,32),gold,-.1,.62,.12,carriage);lock.rotation.z=Math.PI/2;
 const lockCore=add(new THREE.CylinderGeometry(.045,.045,.19,24),dark,-.1,.62,.12,carriage);lockCore.rotation.z=Math.PI/2;
 // Gold cylinder and ruby sphere are separate, tangible study objects.
 const sampleGroup=new THREE.Group();group.add(sampleGroup);sampleGroup.position.set(-1.55,-.25,.48);
 const sample=add(new THREE.CylinderGeometry(.25,.25,.52,48),gold,0,0,0,sampleGroup);sample.rotation.z=Math.PI/2;
 const sampleRim=add(new THREE.TorusGeometry(.245,.018,12,48),white,0,0,.02,sampleGroup);sampleRim.rotation.y=Math.PI/2;
 const sphere=add(new THREE.SphereGeometry(.2,32,24),ruby,-1.65,-.48,.5);sphere.visible=false;
 // Magnifier: glass disc, steel rim and handle.
 const magnifier=new THREE.Group();group.add(magnifier);magnifier.position.set(-1.45,.75,.55);
 const lens=add(new THREE.CircleGeometry(.34,48),glass,0,0,0,magnifier);
 const rimRing=add(new THREE.TorusGeometry(.34,.035,12,64),gold,0,0,.02,magnifier);
 const handle=box(.25,-.27,.0,.12,.52,.09,steel,magnifier);handle.rotation.z=-.55;
 const lensGlow=add(new THREE.TorusGeometry(.29,.012,8,48),glow,0,0,.04,magnifier);
 // Verifier line and magnified coincidence ticks.
 const highlight=box(-.35,-.59,.39,.055,.34,.035,glow);highlight.visible=false;
 const sampleHit=add(new THREE.SphereGeometry(.46,24,18),hitMaterial,0,0,0,sampleGroup);sampleHit.userData.gestureKind='sample';
 const jawHit=add(new THREE.BoxGeometry(.66,1.48,.72),hitMaterial,-.1,-.12,.18,carriage);jawHit.userData.gestureKind='jaw';
 const lockHit=add(new THREE.SphereGeometry(.29,20,16),hitMaterial,-.1,.62,.24,carriage);lockHit.userData.gestureKind='lock';
 const magnifierHit=add(new THREE.SphereGeometry(.49,24,18),hitMaterial,0,0,.02,magnifier);magnifierHit.userData.gestureKind='magnifier';
 const markHit=add(new THREE.BoxGeometry(.62,.54,.45),hitMaterial,-.35,-.59,.42);markHit.userData.gestureKind='readmark';
 label('VERNIER CALIPER · 0.1 mm LEAST COUNT',0,1.22,'#a8dcff');
 label('FIXED JAW',-1.2,.75,'#c7d8e6');label('MOVING JAW',1.0,.75,'#c7d8e6');
 const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2(),plane=new THREE.Plane(new THREE.Vector3(0,0,1),0);
 let step=0,active=null,dragOffset=new THREE.Vector3(),twistTotal=0,lastGestureX=0,locked=false,reading=null,disposed=false,raf=0;
 let samplePlaced=false,jawClosed=false,magnifierAligned=false;
 const picks=[sampleHit,jawHit,lockHit,magnifierHit,markHit];
 const worldPoint=(x,y)=>{pointer.set((x/Math.max(1,host.clientWidth))*2-1,-(y/Math.max(1,host.clientHeight))*2+1);raycaster.setFromCamera(pointer,camera);const p=new THREE.Vector3();raycaster.ray.intersectPlane(plane,p);return p;};
 const hitAt=(x,y)=>{pointer.set((x/Math.max(1,host.clientWidth))*2-1,-(y/Math.max(1,host.clientHeight))*2+1);raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects(picks,true);return hits[0]?.object||null;};
 const owner=o=>{for(let n=o;n;n=n.parent){if(n.userData?.gestureKind)return n.userData.gestureKind;if(n===sampleGroup)return 'sample';if(n===carriage)return 'jaw';if(n===magnifier)return 'magnifier';}return null;};
 const emit=(index,message='')=>{const s=STEPS[Math.min(index,4)];window.dispatchEvent(new CustomEvent('protiva:lab-step',{detail:{step:index,total:5,title:s.title,bn:s.bn,en:s.en,next:s.next,nextEn:s.nextEn,toast:message}}));};
 const toast=message=>window.dispatchEvent(new CustomEvent('protiva:lab-toast',{detail:{message}}));
 const guidance=document.querySelector('#plab-gesture-status');
 const status=message=>{if(guidance)guidance.textContent=message;const caption=document.querySelector('#lab3d-gesture');if(caption)caption.textContent=message;};
 const mm=()=>Math.max(0,(carriage.position.x+.15)*10);
 const showReading=()=>{
   const total=mm(),main=Math.floor(total+1e-7),vernier=Math.round((total-main)*10),value=main+vernier*.1;
   reading={main,vernier,value};
   if(result)result.textContent=value.toFixed(1);
   if(unit)unit.textContent='mm';
   if(explain)explain.textContent='Main scale: '+main+' mm · Vernier coincidence: '+vernier+' × 0.1 mm';
   highlight.visible=true;highlight.position.x=-.35+main*.1;highlight.position.y=-.59;markHit.position.x=highlight.position.x;markHit.position.y=highlight.position.y;
   toast('পাঠ নেওয়া হয়েছে: '+value.toFixed(1)+' mm');
   root.classList.add('plab-lab-success');
   setTimeout(()=>root.classList.remove('plab-lab-success'),900);
 };
 const onGesture=g=>{
   if(disposed)return;
   if(g.type==='press'){
     const obj=hitAt(g.x,g.y),kind=obj?owner(obj):null;
     const allowed=step===0?kind==='sample':step===1?kind==='jaw':step===2?kind==='lock':step===3?kind==='magnifier':step===4?kind==='readmark':false;
     if(!allowed){status('TARGET THE HIGHLIGHTED APPARATUS PART');return;}
     active=kind;const p=worldPoint(g.x,g.y);status('GRABBED · '+({sample:'GOLD SAMPLE',jaw:'MOVING JAW',lock:'LOCK SCREW',magnifier:'MAGNIFIER',readmark:'SCALE MARK'}[kind]||kind).toUpperCase());
     if(kind==='sample')dragOffset.copy(sampleGroup.position).sub(p);
     if(kind==='jaw')dragOffset.set(carriage.position.x-p.x,carriage.position.y-p.y,0);
     if(kind==='magnifier')dragOffset.copy(magnifier.position).sub(p);lastGestureX=g.x||0;
     if(step===4&&kind==='readmark'){showReading();step=5;status('EXPERIMENT COMPLETE · READING RECORDED');emit(4,'Experiment complete');}
     
   }else if(g.type==='move'&&active){
     const p=worldPoint(g.x,g.y);
     if(active==='sample'&&step===0){sampleGroup.position.x=THREE.MathUtils.clamp(p.x+dragOffset.x,-1.9,-.05);sampleGroup.position.y=THREE.MathUtils.clamp(p.y+dragOffset.y,-.5,.15);}
     if(active==='jaw'&&step===1&&!locked){carriage.position.x=THREE.MathUtils.clamp(p.x+dragOffset.x,.25,1.25);}
     if(active==='lock'&&step===2){twistTotal+=Math.abs((g.x||lastGestureX)-lastGestureX)*.018;lastGestureX=g.x||lastGestureX;if(twistTotal>.62){locked=true;status('LOCK SCREW SECURED');}}
     if(active==='magnifier'&&(step===3||step===4)){magnifier.position.x=THREE.MathUtils.clamp(p.x+dragOffset.x,-1.5,1.35);magnifier.position.y=THREE.MathUtils.clamp(p.y+dragOffset.y,-.15,1.05);}
   }else if(g.type==='twist'&&active==='lock'&&step===2){
     twistTotal+=Math.abs(g.delta||0);lock.rotation.x+=g.delta||0;
     if(twistTotal>.62){locked=true;status('LOCK SCREW SECURED');}
   }else if(g.type==='release'){
     if(active==='sample'&&step===0){
       if(sampleGroup.position.x>-.48&&sampleGroup.position.x<.28&&sampleGroup.position.y>-.42&&sampleGroup.position.y<.12){samplePlaced=true;step=1;status('SAMPLE POSITIONED BETWEEN JAWS');emit(step,'নমুনা সঠিকভাবে বসেছে।');}
       else status('PLACE THE SAMPLE BETWEEN THE JAWS');
     }else if(active==='jaw'&&step===1){
       if(carriage.position.x<.42&&carriage.position.x>.3){jawClosed=true;step=2;status('JAWS TOUCH THE SAMPLE · READY TO LOCK');emit(step,'Jaw position captured.');}
       else status('MOVE THE JAW UNTIL IT MEETS THE SAMPLE');
     }else if(active==='lock'&&step===2){
       if(locked){step=3;status('CALIPER LOCKED');emit(step,'Lock secured.');}
       else status('TWIST THE LOCK SCREW FURTHER');
     }else if(active==='magnifier'&&step===3){
       if(Math.abs(magnifier.position.x-(-.35+Math.floor(mm())*.1))<.28&&magnifier.position.y<.55){magnifierAligned=true;highlight.visible=true;step=4;status('MAGNIFIER ALIGNED · SELECT THE SCALE MARK');emit(step,'Magnifier aligned with the vernier scale.');}
       else status('ALIGN THE MAGNIFIER WITH THE SCALE MARKS');
     }
     active=null;
   }
 };
 const engine=createLabEngine({host,scene,camera,renderer,onGesture,onReset:reset});
 function reset(){
   step=0;active=null;twistTotal=0;locked=false;reading=null;samplePlaced=false;jawClosed=false;magnifierAligned=false;
   sampleGroup.position.set(-1.55,-.25,.48);carriage.position.x=1.25;lock.rotation.set(0,0,Math.PI/2);magnifier.position.set(-1.45,.75,.55);highlight.visible=false;markHit.position.set(-.35,-.59,.42);
   if(result)result.textContent='—';if(explain)explain.textContent='Virtual instrument model · least count 0.1 mm';
   status('RESET · PINCH TO PLACE THE SAMPLE');emit(0,'Lab reset');
 }
 const resize=()=>{const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);};
 const ro=new ResizeObserver(resize);ro.observe(host);
 const animate=()=>{if(disposed)return;raf=requestAnimationFrame(animate);lensGlow.material.emissiveIntensity=.24+Math.sin(performance.now()*.002)*.12;renderer.render(scene,camera);};
 emit(0,'Pinch to begin');status('PINCH TO GRAB THE GOLD SAMPLE');
 animate();
 return{dispose(){if(disposed)return;disposed=true;cancelAnimationFrame(raf);ro.disconnect();engine.dispose();renderer.domElement.remove();}};
}
