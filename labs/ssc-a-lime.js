import { THREE, configureLabRenderer, createLabMaterials, createLabStudio, createBanglaLabel } from './visuals.js?v=20261224-7';
import { createLabEngine } from './engine.js?v=20261224-7';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const emit=(step,title,bn,en,next,nextEn,toast,recordEnabled=false)=>window.dispatchEvent(new CustomEvent('protiva:lab-step',{detail:{step,title,bn,en,next,nextEn,toast,recordEnabled}}));
const toast=message=>window.dispatchEvent(new CustomEvent('protiva:lab-toast',{detail:{message}}));
export function mount(item){
 if(!item||item.id!=='ssc-a-lime')throw new Error('Experiment route mismatch: ssc-a-lime');
 const host=document.querySelector('#lab3d');if(!host)throw new Error('3D lab stage not found');host.innerHTML='';
 const scene=new THREE.Scene();scene.background=null;
 const camera=new THREE.PerspectiveCamera(35,1,.1,100);camera.position.set(.1,2.8,10.4);camera.lookAt(0,-.2,0);
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});configureLabRenderer(renderer,host);renderer.domElement.classList.add('lab3d-renderer');host.append(renderer.domElement);
 const studio=createLabStudio(scene,renderer,host,0x67b9c4),m=createLabMaterials(0x67b9c4);
 const add=(geo,mat,x,y,z,parent=scene)=>{const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;};
 const mat=(color,roughness=.5,metalness=.04)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
 const earth=mat(0x806347,.92),grass=mat(0x547d56,.82),water=new THREE.MeshPhysicalMaterial({color:0x318fa3,metalness:.16,roughness:.12,transmission:.12,transparent:true,opacity:.82,clearcoat:1,clearcoatRoughness:.08}),sand=mat(0xd0b887,.86),ceramic=mat(0xd7e3df,.24,.08),lime=mat(0xe7e6d8,.82),fert=mat(0x8d7752,.85),brass=mat(0xc9a45e,.22,.72),dark=mat(0x263b3d,.32,.55);
 // Cross-section pond basin: sloped banks, water plane, ripples and perimeter survey markers.
 const basin=add(new THREE.BoxGeometry(5.6,.42,2.25),earth,0,-.92,0);
 const waterPlane=add(new THREE.PlaneGeometry(5.1,1.9,1,1),water,0,-.62,0);waterPlane.rotation.x=-Math.PI/2;waterPlane.position.y=-.66;
 const bankLeft=add(new THREE.BoxGeometry(.65,.42,2.45),grass,-2.95,-.77,0);bankLeft.rotation.z=-.18;
 const bankRight=add(new THREE.BoxGeometry(.65,.42,2.45),grass,2.95,-.77,0);bankRight.rotation.z=.18;
 for(let i=0;i<5;i++){const ripple=add(new THREE.TorusGeometry(.35+i*.18,.009,8,72),new THREE.MeshBasicMaterial({color:0x9ee4df,transparent:true,opacity:.35-i*.045}),-.35+i*.18,-.64,-.05);ripple.rotation.x=Math.PI/2;ripple.scale.set(1,.7,1);}
 for(let i=0;i<8;i++){const reed=add(new THREE.CylinderGeometry(.018,.035,.6+(i%3)*.12,10),mat(0x6f9b63),-2.8+(i%4)*.13,-.35,-.75+(i%2)*.3);reed.rotation.z=(i%2?-.18:.18);}
 // Survey grid above the pond surface.
 const grid=new THREE.Group();grid.position.set(0,-.54,.12);scene.add(grid);
 for(let i=0;i<=10;i++){const x=-2.35+i*.47;const line=add(new THREE.BoxGeometry(.012,.012,1.72),brass,x,0,0,grid);line.material=mat(0xd0d9c5,.5,.35);}
 for(let j=0;j<=4;j++){const z=-.82+j*.41;add(new THREE.BoxGeometry(4.7,.012,.012),brass,0,0,z,grid);}
 const boundaryStake=new THREE.Group();boundaryStake.position.set(-2.1,.05,.85);scene.add(boundaryStake);boundaryStake.userData.kind='stake';
 add(new THREE.CylinderGeometry(.045,.06,.62,20),brass,0,0,0,boundaryStake);
 add(new THREE.ConeGeometry(.11,.17,20),grass,0,.34,0,boundaryStake);
 const boundaryTarget=add(new THREE.CylinderGeometry(.15,.15,.05,32),m.accent,2.1,-.5,.85);boundaryTarget.material=mat(0x5b9c83,.35,.2);
 // Area tile is a floating transparent footprint that fits into the survey grid.
 const areaTile=new THREE.Group();areaTile.position.set(-1.9,.22,.58);scene.add(areaTile);areaTile.userData.kind='tile';
 const tile=add(new THREE.BoxGeometry(.72,.035,.5),new THREE.MeshPhysicalMaterial({color:0x80c6b4,transparent:true,opacity:.5,roughness:.2,metalness:.1}),0,0,0,areaTile);
 const tileEdge=add(new THREE.BoxGeometry(.76,.05,.54),brass,0,-.025,0,areaTile);tileEdge.material.transparent=true;tileEdge.material.opacity=.7;
 // Two clearly separate specimen stations: no real-world application sequence is represented.
 function sampleJar(x,color,label){
  const g=new THREE.Group();g.position.set(x,-.15,1.02);scene.add(g);
  const body=add(new THREE.CylinderGeometry(.18,.2,.48,40,1,true),m.glass,x*0,.02,0,g);
  const base=add(new THREE.CylinderGeometry(.2,.2,.035,40),ceramic,0,-.22,0,g);
  const neck=add(new THREE.CylinderGeometry(.11,.11,.12,32,1,true),m.glass,0,.31,0,g);
  const cap=add(new THREE.CylinderGeometry(.12,.12,.05,32),brass,0,.4,0,g);
  const granules=[];for(let i=0;i<24;i++){const p=add(new THREE.SphereGeometry(.025+(i%3)*.005,10,8),color,(Math.random()-.5)*.24,-.13+Math.random()*.12,(Math.random()-.5)*.22,g);granules.push(p);}
  g.userData.kind='sample';g.userData.label=label;return g;
 }
 const limeJar=sampleJar(-1.3,lime,'lime');const fertJar=sampleJar(1.3,fert,'fertilizer');
 const trayL=add(new THREE.BoxGeometry(.78,.07,.56),m.accent,-1.3,-.94,1.05);trayL.material=mat(0x365c58,.45,.2);
 const trayR=add(new THREE.BoxGeometry(.78,.07,.56),m.accent,1.3,-.94,1.05);trayR.material=mat(0x365c58,.45,.2);
 // A measuring cylinder and tape sit beside the basin.
 const cylinder=new THREE.Group();cylinder.position.set(-2.4,-.48,1.28);scene.add(cylinder);
 add(new THREE.CylinderGeometry(.13,.13,.78,36,1,true),m.glass,0,0,0,cylinder);
 add(new THREE.CylinderGeometry(.13,.13,.025,36),ceramic,0,-.39,0,cylinder);
 for(let i=0;i<8;i++)add(new THREE.BoxGeometry(i%2===0?.12:.065,.012,.018),brass,.05-i*.005,-.31+i*.085,.13,cylinder);
 const tape=add(new THREE.BoxGeometry(1.5,.035,.09),brass,0,-1.05,1.42);for(let i=0;i<15;i++)add(new THREE.BoxGeometry(.012,i%5===0?.13:.07,.02),dark,-.72+i*.103,-1.02,1.48);
 // Illustrative rate selector with a distinct dial, not a prescribed dose.
 const dialBase=add(new THREE.CylinderGeometry(.34,.34,.09,48),dark,.25,.58,1.12);dialBase.rotation.x=Math.PI/2;
 const dialRing=add(new THREE.TorusGeometry(.29,.025,12,64),brass,.25,.58,1.18);dialRing.rotation.x=Math.PI/2;
 const rateKnob=add(new THREE.SphereGeometry(.12,24,18),m.accent,.32,.58,1.2);rateKnob.userData.kind='rate';
 for(let i=0;i<=10;i++){const a=Math.PI*.15+i*Math.PI*.7/10;add(new THREE.BoxGeometry(.025,.12,.025),brass,.25+Math.cos(a)*.39,.58+Math.sin(a)*.39,1.17);}
 const labelPond=createBanglaLabel('পুকুরের ক্ষেত্রফল · নমুনা মানচিত্র',{accent:'#9ce1d8'});labelPond.position.set(0,.62,-.2);labelPond.scale.set(2.1,.38,1);scene.add(labelPond);
 const labelLime=createBanglaLabel('চুনের নমুনা',{accent:'#e5e7d8'});labelLime.position.set(-1.3,.75,1.12);labelLime.scale.set(.9,.25,1);scene.add(labelLime);
 const labelFert=createBanglaLabel('সারের নমুনা',{accent:'#d6b47e'});labelFert.position.set(1.3,.75,1.12);labelFert.scale.set(.9,.25,1);scene.add(labelFert);
 const labelDial=createBanglaLabel('কাল্পনিক হার · g/m²',{accent:'#9ce1d8'});labelDial.position.set(.25,1.15,1.15);labelDial.scale.set(1.3,.28,1);scene.add(labelDial);
 const panel=document.createElement('section');panel.className='pond-live-panel';panel.innerHTML='<div class="pond-kicker">AGRI · POND AREA MODEL</div><div class="pond-grid"><div><small>POND AREA</small><strong id="pond-area">1,000 m²</strong></div><div><small>ILLUSTRATIVE RATE</small><strong id="pond-rate">20 g/m²</strong></div><div><small>CALCULATED MASS</small><strong id="pond-mass">20.0 kg</strong></div></div><p id="pond-note">পুকুরের সীমানা পর্যবেক্ষণের অপেক্ষায়</p><small class="pond-disclaimer">হারটি কেবল ব্যবহারকারীর কাল্পনিক ইনপুট; বাস্তব প্রয়োগ-পরামর্শ বা সুপারিশ নয়।</small>';
 const style=document.createElement('style');style.textContent='.pond-live-panel{margin:14px 0;padding:16px;border:1px solid rgba(103,185,196,.25);border-radius:16px;background:linear-gradient(145deg,rgba(17,37,40,.97),rgba(9,23,27,.97));color:#e6f2ed}.pond-kicker{font:10px monospace;letter-spacing:.16em;color:#91d5d0}.pond-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:12px 0}.pond-grid div{padding:10px;border-radius:10px;background:rgba(255,255,255,.045)}.pond-grid small{display:block;color:#9bb9b4;font:9px monospace}.pond-grid strong{display:block;margin-top:5px;font:600 18px system-ui;color:#a9e2d9}.pond-live-panel p{margin:8px 0;color:#c5d8d1;font-size:13px}.pond-disclaimer{color:#9aafaa;font-size:10px}@media(max-width:520px){.pond-grid{grid-template-columns:1fr}}';document.head.append(style);(document.querySelector('.faraday-experiment-info')||host).append(panel);
 const $=s=>panel.querySelector(s),state={step:0,area:1000,rate:20,recorded:false,drag:null};
 function update(){const mass=state.area*state.rate/1000;$('#pond-area').textContent=state.area.toLocaleString()+' m²';$('#pond-rate').textContent=state.rate.toFixed(1)+' g/m²';$('#pond-mass').textContent=mass.toFixed(1)+' kg';$('#pond-note').textContent=state.recorded?'পাঠ নথিভুক্ত · কাল্পনিক মোট ভর '+mass.toFixed(1)+' kg':'গণনা: '+state.area.toLocaleString()+' × '+state.rate.toFixed(1)+' ÷ ১০০০';const r=document.querySelector('#result'),u=document.querySelector('#unit'),e=document.querySelector('#explanation');if(r)r.textContent=mass.toFixed(1);if(u)u.textContent='kg (illustrative)';if(e)e.textContent='ব্যবহারকারীর দেওয়া কাল্পনিক হার × পুকুরের ক্ষেত্রফল; বাস্তব প্রয়োগের হার নির্ধারণ করে না।';}
 const steps=[['পুকুরের সীমানা চিহ্নিত','boundary stake-টি ধরে বিপরীত সীমানার marker-এ সরান।','Move the survey stake to the opposite boundary marker.'],['ক্ষেত্রফলের grid বসান','স্বচ্ছ area tile-টি grid-এর মাঝখানে বসান।','Place the transparent area tile on the pond grid.'],['চুনের নমুনা শনাক্ত','চুনের নমুনার জারটি বাম tray-তে সরান।','Move the lime sample jar to its separate inspection tray.'],['সারের নমুনা শনাক্ত','সারের নমুনার জারটি ডান tray-তে সরান।','Move the fertilizer sample jar to its separate inspection tray.'],['কাল্পনিক হার নির্বাচন','ডায়ালের knob-টি টেনে একটি শিক্ষামূলক ইনপুট নির্বাচন করুন।','Drag the dial knob to choose an illustrative input rate.']];
 function next(i,msg){state.step=i;const s=steps[Math.min(i,4)],last=i>=5;emit(i,s[0],s[1],s[2],last?'পাঠ নথিভুক্ত করুন':steps[i+1][0],last?'Record the observation':steps[i+1][2],msg,last);update();}
 const ray=new THREE.Raycaster(),v=new THREE.Vector2(),plane=new THREE.Plane(new THREE.Vector3(0,0,1),0),p=new THREE.Vector3(),roots=[boundaryStake,areaTile,limeJar,fertJar,rateKnob];
 function rootOf(o){while(o&&o.parent&&!roots.includes(o))o=o.parent;return o;}
 function hit(g){const r=renderer.domElement.getBoundingClientRect();v.set(g.x/Math.max(1,r.width)*2-1,-(g.y/Math.max(1,r.height))*2+1);ray.setFromCamera(v,camera);return ray.intersectObjects(roots,true)[0]||null;}
 function act(g){
  if(g.type==='press'){const h=hit(g);if(!h){toast('বর্তমান ধাপের বস্তুতে click বা pinch করুন।');return;}const root=rootOf(h.object),valid=(state.step===0&&root===boundaryStake)||(state.step===1&&root===areaTile)||(state.step===2&&root===limeJar)||(state.step===3&&root===fertJar)||(state.step===4&&root===rateKnob);if(!valid){toast('বর্তমান ধাপের জন্য নির্দেশিত বস্তুটি ধরুন।');return;}state.drag={root,start:root.position.clone(),startX:g.x};}
  if(g.type==='move'&&state.drag){const root=state.drag.root,dx=(g.x-state.drag.startX)/Math.max(1,renderer.domElement.clientWidth);if(root===rateKnob){root.position.x=clamp(state.drag.start.x+dx*2.8,-.02,.78);state.rate=5+(root.position.x+.02)/.8*35;}else{const r=renderer.domElement.getBoundingClientRect(),ndc=new THREE.Vector2(g.x/Math.max(1,r.width)*2-1,-(g.y/Math.max(1,r.height))*2+1);ray.setFromCamera(ndc,camera);if(ray.ray.intersectPlane(plane,p)){root.position.x=clamp(p.x,-2.8,2.8);root.position.y=clamp(p.y,-.98,.9);}}update();}
  if(g.type==='release'&&state.drag){const root=state.drag.root;let ok=false;if(state.step===0)ok=Math.hypot(root.position.x-2.1,root.position.y+.5)<.85;if(state.step===1)ok=Math.hypot(root.position.x,root.position.y+.54)<.95;if(state.step===2)ok=Math.hypot(root.position.x+1.3,root.position.y+.94)<.85;if(state.step===3)ok=Math.hypot(root.position.x-1.3,root.position.y+.94)<.85;if(state.step===4){ok=true;state.rate=Math.round(clamp(state.rate,5,40)*2)/2;rateKnob.position.x=.32+(state.rate-5)/35*.8;}state.drag=null;if(ok)next(state.step+1,state.step===4?'সব ধাপ সম্পন্ন। ফলাফল নথিভুক্ত করুন।':'নমুনা সঠিক স্থানে রাখা হয়েছে। পরের ধাপে যান।');else toast('নির্দেশিত tray বা target-এর কাছে বস্তুটি ছেড়ে দিন।');update();}
 }
 function reset(){state.step=0;state.area=1000;state.rate=20;state.recorded=false;state.drag=null;boundaryStake.position.set(-2.1,.05,.85);areaTile.position.set(-1.9,.22,.58);limeJar.position.set(-1.3,-.15,1.02);fertJar.position.set(1.3,-.15,1.02);rateKnob.position.x=-.02;emit(0,steps[0][0],steps[0][1],steps[0][2],steps[1][0],steps[1][2],'মডেল রিসেট হয়েছে।',false);update();}
 const engine=createLabEngine({host,scene,camera,renderer,onGesture:act,onReset:reset});
 const record=document.querySelector('#lab-record-reading'),resetButton=document.querySelector('#reset-sim');
 const onRecord=()=>{if(state.step!==5)return;state.recorded=true;emit(5,'পাঠ নথিভুক্ত হয়েছে','ক্ষেত্রফল, কাল্পনিক হার ও গণিত ফল সারণিতে যোগ হয়েছে।','The illustrative calculation has been recorded.','পরীক্ষা সম্পন্ন','Experiment complete','ফলাফল নথিভুক্ত হয়েছে।',true);update();};
 record?.addEventListener('click',onRecord);resetButton?.addEventListener('click',reset);emit(0,steps[0][0],steps[0][1],steps[0][2],steps[1][0],steps[1][2],'শুরু করতে boundary stake সরান।',false);update();
 let raf=0;function frame(now){if(!engine)return;const t=now*.001;waterPlane.position.y=-.66+Math.sin(t*1.2)*.012;waterPlane.rotation.z=Math.sin(t*.3)*.004;renderer.render(scene,camera);raf=requestAnimationFrame(frame);}raf=requestAnimationFrame(frame);
 const resize=()=>{const w=host.clientWidth,h=host.clientHeight;camera.aspect=w/Math.max(1,h);camera.updateProjectionMatrix();renderer.setSize(w,h);};const ro=new ResizeObserver(resize);ro.observe(host);
 return{reset,dispose(){cancelAnimationFrame(raf);ro.disconnect();record?.removeEventListener('click',onRecord);resetButton?.removeEventListener('click',reset);panel.remove();style.remove();[labelPond,labelLime,labelFert,labelDial].forEach(x=>x.userData.dispose?.());studio.dispose();engine.dispose();}};
}