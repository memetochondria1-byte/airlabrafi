/* Dedicated SSC inclined-plane average-speed lab.
   Each interaction targets a separate apparatus object; the camera never moves the scene. */
import * as THREE from 'three';
import {createLabEngine} from './engine.js?v=20261224-12';

const ID='ssc-p-speed';
const STEPS=[
 {title:'কার্ট প্রারম্ভিক স্থানে বসান',bn:'কার্টটি pinch করে ঢালুর উপরের START চিহ্নে এনে ছেড়ে দিন।',en:'Pinch the cart, move it to the upper START mark and release.'},
 {title:'স্টপওয়াচ চালু করুন',bn:'স্টপওয়াচের মুকুট/knob pinch করে কবজি ঘুরিয়ে সময় চালু করুন।',en:'Pinch the stopwatch crown and twist your wrist to start timing.'},
 {title:'কার্ট finish-এ নিন',bn:'কার্টটি আলাদা করে pinch করে ঢাল বরাবর নিচের FINISH চিহ্নে টেনে নিন।',en:'Pinch the cart separately and drag it down the ramp to FINISH.'},
 {title:'স্টপওয়াচ থামান',bn:'স্টপওয়াচের মুকুট আবার pinch করে বিপরীত দিকে ঘুরিয়ে সময় থামান।',en:'Pinch the crown again and twist it back to stop the timer.'},
 {title:'পর্যবেক্ষণ সংরক্ষণ করুন',bn:'রিডিং কার্ডটি pinch করে Observation tray-তে ছেড়ে দিন।',en:'Pinch the reading card and release it into the Observation tray.'}
];

export function mount(item){
 if(!item||item.id!==ID)throw new Error('Experiment route mismatch: '+ID);
 const host=document.querySelector('#lab3d'),root=document.querySelector('.faraday-experiment-shell');
 if(!host||!root)throw new Error('Inclined-plane stage is missing');
 root.querySelector('.faraday-experiment-controls')?.setAttribute('hidden','');
 root.querySelector('.faraday-tutorial-strip')?.setAttribute('hidden','');
 root.querySelector('.plab-step-buttons')?.setAttribute('hidden','');
 const result=root.querySelector('#result'),unit=root.querySelector('#unit'),formula=root.querySelector('#formula'),explain=root.querySelector('#explanation');
 if(formula)formula.textContent='Average speed = measured distance ÷ elapsed time';
 if(explain)explain.textContent='Virtual inclined-plane model · student-operated cart and stopwatch';
 if(unit)unit.textContent='m/s';if(result)result.textContent='—';

 const scene=new THREE.Scene();scene.background=new THREE.Color(0x071522);scene.fog=new THREE.Fog(0x071522,10,24);
 const camera=new THREE.PerspectiveCamera(34,1,.1,80);camera.position.set(0,2.35,9.5);camera.lookAt(0,-.15,0);
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
 renderer.domElement.className='lab3d-renderer';renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.7));renderer.setSize(host.clientWidth||800,host.clientHeight||600);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;host.append(renderer.domElement);
 scene.add(new THREE.HemisphereLight(0xd8edff,0x263346,2.1));
 const key=new THREE.DirectionalLight(0xffe2bd,3);key.position.set(-3,6,7);scene.add(key);
 const rim=new THREE.PointLight(0x36aaff,18,10);rim.position.set(2,2,3);scene.add(rim);
 const mat=(color,metalness=.25,roughness=.35,emissive=0)=>new THREE.MeshStandardMaterial({color,metalness,roughness,emissive,emissiveIntensity:.35});
 const steel=mat(0x9baebc,.82,.24),dark=mat(0x142638,.5,.38),blue=mat(0x2189df,.45,.22,0x073d82),gold=mat(0xe6b65b,.72,.2),rubber=mat(0x18212b,.1,.72),white=mat(0xe9f4ff,.1,.3),green=mat(0x32c997,.35,.22,0x08744d),red=mat(0xd65363,.35,.24,0x641522);
 const glowMat=new THREE.MeshBasicMaterial({color:0x75f0ce,transparent:true,opacity:.16,depthWrite:false,side:THREE.DoubleSide});
 const root3d=new THREE.Group();scene.add(root3d);
 const box=(parent,x,y,z,w,h,d,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);parent.add(o);return o;};
 const cylinder=(parent,x,y,z,r1,r2,h,m,segments=32)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,segments),m);o.position.set(x,y,z);parent.add(o);return o;};
 const line=(points,color=0x5a91b9,width=2)=>{const g=new THREE.BufferGeometry().setFromPoints(points.map(p=>new THREE.Vector3(...p)));const o=new THREE.Line(g,new THREE.LineBasicMaterial({color,linewidth:width}));root3d.add(o);return o;};
 const label=(text,x,y,color='#d8edff',scale=1)=>{const c=document.createElement('canvas');c.width=512;c.height=112;const ctx=c.getContext('2d');ctx.fillStyle='rgba(5,18,31,.88)';ctx.beginPath();ctx.roundRect(5,5,502,102,20);ctx.fill();ctx.font='700 34px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(text,256,56);const tex=new THREE.CanvasTexture(c);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthTest:false}));s.position.set(x,y,.5);s.scale.set(1.55*scale,.34*scale,1);root3d.add(s);return s;};

 // Workbench and inclined track: static; no scene-rotation gesture is registered.
 box(root3d,0,-1.22,-.55,6.5,.18,2.4,dark);
 const track=new THREE.Group();root3d.add(track);track.position.set(0,-.12,0);
 const railA=box(track,0,0,0,4.45,.14,.18,steel);railA.rotation.z=-.34;
 const railB=box(track,0,0,-.42,4.45,.14,.18,steel);railB.rotation.z=-.34;
 const deck=box(track,0,0,-.2,4.35,.12,.52,blue);deck.rotation.z=-.34;
 for(let i=0;i<=10;i++){const x=-2+i*.4,y=.72-i*.28;box(root3d,x,y,.12,.025,.18,.04,i===0?green:i===10?red:white);}
 label('START',-2.05,1.05,'#6ff0c2',.8);label('FINISH',2.0,-1.05,'#ff929d',.8);
 // Finish flag and start marker are distinct non-draggable visual targets.
 const startMarker=new THREE.Group();root3d.add(startMarker);startMarker.position.set(-2,.72,.18);
 const finishMarker=new THREE.Group();root3d.add(finishMarker);finishMarker.position.set(2,-.68,.18);
 cylinder(startMarker,0,.15,0,.035,.035,.3,gold);cylinder(finishMarker,0,.15,0,.035,.035,.3,gold);
 box(startMarker,0,.31,0,.22,.13,.025,green);box(finishMarker,0,.31,0,.22,.13,.025,red);

 // Individual cart object with oversized invisible hit volume.
 const cart=new THREE.Group();root3d.add(cart);cart.position.set(-2.45,1.28,.42);
 box(cart,0,.15,0,.7,.18,.42,gold);
 box(cart,0,.28,0,.42,.08,.34,steel);
 for(const x of [-.24,.24]){const wheel=cylinder(cart,x,.02,0,.13,.13,.11,rubber,32);wheel.rotation.z=Math.PI/2;const hub=cylinder(cart,x,.02,.06,.045,.045,.115,gold,24);hub.rotation.z=Math.PI/2;}
 const cartTop=box(cart,0,.38,.02,.45,.08,.34,blue);
 const cartHit=new THREE.Mesh(new THREE.BoxGeometry(1.25,.9,.95),glowMat);cartHit.position.set(0,.18,0);cart.add(cartHit);cartHit.userData.owner='cart';

 // Stopwatch is fixed; its crown is a separately grabbable/twistable object.
 const watch=new THREE.Group();root3d.add(watch);watch.position.set(-2.25,-.68,.55);
 const body=cylinder(watch,0,0,0,.48,.48,.16,dark,64);body.rotation.x=Math.PI/2;
 const face=new THREE.Mesh(new THREE.CircleGeometry(.405,64),white);face.position.z=.105;watch.add(face);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(.45,.045,14,64),gold);ring.position.z=.12;watch.add(ring);
 for(let i=0;i<12;i++){const a=i*Math.PI/6;const tick=box(watch,Math.sin(a)*.32,Math.cos(a)*.32,.13,.025,.09,.025,blue);tick.rotation.z=-a;}
 const hand=box(watch,0,.12,.16,.025,.24,.025,red);
 const crown=new THREE.Group();watch.add(crown);crown.position.set(.55,.02,.05);
 const crownStem=cylinder(crown,0,0,0,.085,.085,.2,steel,32);crownStem.rotation.z=Math.PI/2;
 const crownKnob=cylinder(crown,.13,0,0,.14,.14,.13,gold,32);crownKnob.rotation.z=Math.PI/2;
 const crownHit=new THREE.Mesh(new THREE.SphereGeometry(.34,24,18),glowMat);crownHit.position.x=.12;crown.add(crownHit);crownHit.userData.owner='crown';
 label('STOPWATCH',-2.2,-1.28,'#c5e0f5',.75);

 // Reading card and observation tray are distinct draggable/target objects.
 const card=new THREE.Group();root3d.add(card);card.position.set(2.55,1.0,.45);
 const cardFace=box(card,0,0,0,1.15,.72,.09,white);
 const cardAccent=box(card,0,.25,.055,1.15,.12,.025,blue);
 label('AVERAGE SPEED',2.52,1.53,'#d7ecff',.65);
 const cardHit=new THREE.Mesh(new THREE.BoxGeometry(1.45,1.0,.55),glowMat);card.add(cardHit);cardHit.userData.owner='card';
 const tray=box(root3d,2.15,-1.18,.2,1.65,.12,.8,green);
 label('OBSERVATION TRAY',2.15,-.87,'#78f0c7',.65);
 const trayHit=new THREE.Mesh(new THREE.BoxGeometry(1.9,.65,.9),glowMat);trayHit.position.set(2.15,-1.12,.2);root3d.add(trayHit);trayHit.userData.owner='tray';

 const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2(),plane=new THREE.Plane(new THREE.Vector3(0,0,1),0);
 let step=0,active=null,offset=new THREE.Vector3(),lastX=0,twist=0,timerStart=0,elapsed=0,reading=null,recorded=false,disposed=false,raf=0,hovered=null;
 const targets=[cartHit,crownHit,cardHit,trayHit];
 const point=(x,y)=>{pointer.set(x/Math.max(1,host.clientWidth)*2-1,-(y/Math.max(1,host.clientHeight))*2+1);raycaster.setFromCamera(pointer,camera);const p=new THREE.Vector3();raycaster.ray.intersectPlane(plane,p);return p;};
 const hitAt=(x,y)=>{pointer.set(x/Math.max(1,host.clientWidth)*2-1,-(y/Math.max(1,host.clientHeight))*2+1);raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects(targets,false);return hits[0]?.object?.userData.owner||null;};
 const hitMaterials=new Map(targets.map(o=>[o,new THREE.MeshBasicMaterial({color:0x75f0ce,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide})]));targets.forEach(o=>o.material=hitMaterials.get(o));
 const setHighlight=id=>{hovered=id;targets.forEach(o=>{hitMaterials.get(o).opacity=o.userData.owner===id?.34:0;});};
 const status=message=>{const n=root.querySelector('#plab-gesture-status')||root.querySelector('#lab3d-gesture');if(n)n.textContent=message;};
 const toast=message=>window.dispatchEvent(new CustomEvent('protiva:lab-toast',{detail:{message}}));
 const emit=(message='')=>{const s=STEPS[Math.min(step,STEPS.length-1)];window.dispatchEvent(new CustomEvent('protiva:lab-step',{detail:{step,total:STEPS.length,title:s.title,bn:s.bn,en:s.en,next:STEPS[Math.min(step+1,STEPS.length-1)].title,toast:message}}));};
 const snapCart=(x,y)=>{const nearStart=Math.hypot(x+2,y-.72)<.85,nearFinish=Math.hypot(x-2,y+.68)<.9;if(step===0&&nearStart){cart.position.set(-2,.72,.42);return 'start';}if(step===2&&nearFinish){cart.position.set(2,-.68,.42);return 'finish';}return null;};
 const begin=(id,g)=>{active=id;const p=point(g.x,g.y);if(id==='cart')offset.copy(cart.position).sub(p);if(id==='card')offset.copy(card.position).sub(p);if(id==='crown'){twist=0;lastX=g.x||0;}};
 const onGesture=g=>{
  if(disposed)return;
  if(g.type==='hover'){setHighlight(hitAt(g.x,g.y));return;}
  if(g.type==='press'){
   const id=hitAt(g.x,g.y);
   const allowed=(step===0||step===2)?id==='cart':(step===1||step===3)?id==='crown':step===4?id==='card':false;
   if(!allowed){status('PINCH THE HIGHLIGHTED OBJECT FOR THIS STEP');return;}
   begin(id,g);status('GRABBED · '+id.toUpperCase());return;
  }
  if(g.type==='move'&&active){
   const p=point(g.x,g.y);
   if(active==='cart'&&(step===0||step===2)){cart.position.x=THREE.MathUtils.clamp(p.x+offset.x,-2.5,2.5);cart.position.y=THREE.MathUtils.clamp(p.y+offset.y,-.95,1.5);cart.position.z=.42;cart.rotation.z=THREE.MathUtils.clamp((cart.position.y-.72)*-.12,-.18,.18);}
   if(active==='card'&&step===4){card.position.x=THREE.MathUtils.clamp(p.x+offset.x,-2.7,2.7);card.position.y=THREE.MathUtils.clamp(p.y+offset.y,-1.35,1.7);}
   return;
  }
  if(g.type==='twist'&&active==='crown'&&(step===1||step===3)){
   twist+=Math.abs(g.delta||0);crown.rotation.x+=(g.delta||0)*1.4;hand.rotation.z=step===1?-.45:.45;
   if(twist>.72){
    if(step===1){timerStart=performance.now();elapsed=0;step=2;status('STOPWATCH RUNNING · GRAB THE CART');toast('স্টপওয়াচ চালু হয়েছে');emit('Timer started by twisting the crown.');}
    else{elapsed=Math.max(.1,(performance.now()-timerStart)/1000);reading=Number(document.querySelector('#d')?.value||2)/elapsed;if(result)result.textContent=reading.toFixed(3);if(unit)unit.textContent='m/s';if(explain)explain.textContent='Distance: '+Number(document.querySelector('#d')?.value||2).toFixed(2)+' m · Elapsed time: '+elapsed.toFixed(2)+' s';step=4;status('TIME CAPTURED · MOVE THE READING CARD TO THE TRAY');toast('সময় থামানো হয়েছে: '+elapsed.toFixed(2)+' s');emit('Stopwatch stopped by twisting the crown.');}
    active=null;twist=0;
   }
   return;
  }
  if(g.type==='tilt'&&active==='cart'&&(step===0||step===2)){cart.rotation.z=THREE.MathUtils.clamp(cart.rotation.z+(g.delta||0)*.45,-.35,.35);return;}
  if(g.type==='release'&&active){
   const id=active;active=null;
   if(id==='cart'&&step===0){const placed=snapCart(cart.position.x,cart.position.y);if(placed==='start'){step=1;status('CART SNAPPED TO START · TWIST THE STOPWATCH CROWN');toast('কার্ট প্রারম্ভিক স্থানে বসেছে');emit('Cart placed at START.');}else status('DROP THE CART CLOSE TO THE START MARKER');}
   else if(id==='cart'&&step===2){const placed=snapCart(cart.position.x,cart.position.y);if(placed==='finish'){step=3;status('CART AT FINISH · TWIST THE CROWN TO STOP');toast('কার্ট FINISH-এ পৌঁছেছে');emit('Cart released at FINISH.');}else status('MOVE THE CART TO THE FINISH MARKER');}
   else if(id==='card'&&step===4){if(Math.hypot(card.position.x-2.15,card.position.y+1.12)<1.05){card.position.set(2.15,-1.12,.55);recorded=true;step=5;status('OBSERVATION RECORDED · EXPERIMENT COMPLETE');if(explain)explain.textContent='Recorded average speed: '+(reading||0).toFixed(3)+' m/s';toast('পর্যবেক্ষণ সংরক্ষিত');emit('Reading card placed in the observation tray.');}else status('DROP THE READING CARD INSIDE THE OBSERVATION TRAY');}
  }
 };
 function reset(){step=0;active=null;twist=0;timerStart=0;elapsed=0;reading=null;recorded=false;cart.position.set(-2.45,1.28,.42);cart.rotation.set(0,0,0);crown.rotation.set(0,0,0);hand.rotation.set(0,0,0);card.position.set(2.55,1,.45);if(result)result.textContent='—';if(unit)unit.textContent='m/s';if(explain)explain.textContent='Virtual inclined-plane model · student-operated cart and stopwatch';status('RESET · PINCH THE CART AND PLACE IT AT START');emit('Lab reset.');}
 const engine=createLabEngine({host,scene,camera,renderer,onGesture,onReset:reset});
 root.querySelector('#reset-sim')?.addEventListener('click',reset);
 const resize=()=>{const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);};
 const ro=new ResizeObserver(resize);ro.observe(host);
 const animate=()=>{if(disposed)return;raf=requestAnimationFrame(animate);if(timerStart&&step>=2&&step<=3)hand.rotation.z=Math.sin(performance.now()*.006)*.05;renderer.render(scene,camera);};animate();
 emit('Pinch the cart and release it at START.');
 status('PINCH TO GRAB THE CART · RELEASE AT START');
 return{dispose(){if(disposed)return;disposed=true;cancelAnimationFrame(raf);ro.disconnect();engine.dispose();renderer.domElement.remove();},reset};
}
