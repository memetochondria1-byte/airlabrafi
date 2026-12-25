import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import {createLabEngine} from './engine.js?v=20261225-01';

const ID='hsc-b-mitosis';
let activeCleanup=null;

export function mount(item){
  if(!item||item.id!==ID)throw new Error('Experiment route mismatch: '+ID);
  activeCleanup?.();
  const host=document.querySelector('#lab3d');
  const root=host?.closest('.faraday-experiment-shell');
  if(!host||!root)throw new Error('Mitosis lab shell is not ready');

  const controls=root.querySelector('.faraday-experiment-controls');
  const tutorial=root.querySelector('.faraday-tutorial-strip');
  if(controls)controls.hidden=true;
  if(tutorial)tutorial.hidden=true;
  const info=root.querySelector('.faraday-experiment-info');
  if(info){
    const p=info.querySelector('.faraday-info-subtitle');
    if(p)p.textContent='স্লাইড স্থাপন, ফোকাস নিয়ন্ত্রণ ও মাইটোসিস পর্যায় শনাক্তকরণ';
  }
  const formula=root.querySelector('#formula');
  const explanation=root.querySelector('#explanation');
  const result=root.querySelector('#result');
  const unit=root.querySelector('#unit');
  if(formula)formula.textContent='CELL DIVISION · PROPHASE → METAPHASE → ANAPHASE → TELOPHASE';
  if(explanation)explanation.textContent='ভার্চুয়াল microscope-এ স্লাইড বসিয়ে focus করুন, কোষ পর্যবেক্ষণ করুন এবং পর্যায় শনাক্ত করুন।';
  if(result)result.textContent='0 / 4';
  if(unit)unit.textContent='STAGES IDENTIFIED';

  const style=document.createElement('style');
  style.textContent=`
  .mitosis-panel{position:absolute;left:14px;bottom:14px;z-index:9;width:min(410px,calc(100% - 28px));max-height:46%;overflow:auto;padding:14px;border:1px solid rgba(130,225,204,.28);border-radius:16px;background:rgba(5,20,23,.92);color:#e8fff5;backdrop-filter:blur(14px);font:12px/1.55 system-ui,sans-serif}
  .mitosis-panel h3{margin:0 0 5px;font-size:15px}.mitosis-panel p{margin:5px 0 10px;color:#b7d5cb}
  .mitosis-progress{height:5px;border-radius:9px;background:#203d3b;overflow:hidden;margin:8px 0 10px}.mitosis-progress>i{display:block;height:100%;width:0;background:#82e8cc;transition:width .2s}
  .mitosis-actions{display:flex;gap:6px;flex-wrap:wrap}.mitosis-actions button{border:1px solid #47786d;border-radius:9px;background:#153632;color:#effff8;padding:7px 9px;font:inherit;cursor:pointer;min-height:36px}
  .mitosis-actions button:disabled{opacity:.35}.mitosis-actions button.active{background:#276b5d;border-color:#9ae9d4}
  .mitosis-step{color:#9fe4d2;font-size:11px;letter-spacing:.04em}.mitosis-observation{display:grid;grid-template-columns:1fr auto;gap:8px;margin-top:9px;padding-top:8px;border-top:1px solid #294743}
  .mitosis-observation b{color:#f0c98d}.mitosis-table{width:100%;border-collapse:collapse;margin-top:9px;font-size:11px}.mitosis-table th,.mitosis-table td{text-align:left;padding:5px 6px;border-bottom:1px solid #294743}.mitosis-table td:last-child{color:#f0c98d}.mitosis-legend{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.mitosis-legend span{border:1px solid #355b53;border-radius:20px;padding:3px 7px;color:#b8d8ce;font-size:10px}
  @media(max-width:720px){.mitosis-panel{max-height:52%;font-size:11px}.mitosis-panel h3{font-size:13px}}
  `;
  root.append(style);

  const panel=document.createElement('section');
  panel.className='mitosis-panel';
  panel.innerHTML=`
    <div class="mitosis-step" id="mitosis-step">STEP 1 / 4 · PLACE SLIDE</div>
    <h3>মাইটোসিস পর্যায় শনাক্তকরণ</h3>
    <p id="mitosis-instruction">স্লাইডটি pinch করে microscope-এর stage-এর ওপর টেনে আনুন।</p>
    <div class="mitosis-progress"><i id="mitosis-progress-fill"></i></div>
    <div class="mitosis-actions" id="mitosis-phase-actions">
      <button data-phase="prophase" disabled>Prophase</button>
      <button data-phase="metaphase" disabled>Metaphase</button>
      <button data-phase="anaphase" disabled>Anaphase</button>
      <button data-phase="telophase" disabled>Telophase</button>
    </div>
    <div class="mitosis-observation"><span>স্লাইড</span><b id="mitosis-slide-status">বসানো হয়নি</b><span>ফোকাস</span><b id="mitosis-focus-status">0%</b><span>শনাক্ত পর্যায়</span><b id="mitosis-count">0 / 4</b></div>
    <table class="mitosis-table"><thead><tr><th>কোষ</th><th>পর্যায়</th><th>অবস্থা</th></tr></thead><tbody id="mitosis-observations"><tr data-phase="prophase"><td>১</td><td>Prophase</td><td>অপেক্ষমাণ</td></tr><tr data-phase="metaphase"><td>২</td><td>Metaphase</td><td>অপেক্ষমাণ</td></tr><tr data-phase="anaphase"><td>৩</td><td>Anaphase</td><td>অপেক্ষমাণ</td></tr><tr data-phase="telophase"><td>৪</td><td>Telophase</td><td>অপেক্ষমাণ</td></tr></tbody></table>
    <div class="mitosis-legend"><span>Pinch = ধরো/টানো</span><span>Wrist twist = knob</span><span>হাত স্থির = বোতাম</span></div>
  `;
  host.append(panel);

  const scene=new THREE.Scene();
  scene.background=null;
  const camera=new THREE.PerspectiveCamera(38,host.clientWidth/Math.max(1,host.clientHeight),.1,100);
  camera.position.set(0,2.4,8.7);camera.lookAt(0,.2,0);
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.8));
  renderer.setSize(host.clientWidth||640,host.clientHeight||420);
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.domElement.className='lab3d-renderer';renderer.domElement.style.cssText='position:absolute;inset:0;width:100%;height:100%;touch-action:none';
  host.append(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xdffbf4,0x152027,1.7));
  const key=new THREE.DirectionalLight(0xffead5,3.1);key.position.set(-4,7,5);key.castShadow=true;scene.add(key);
  const fill=new THREE.PointLight(0x76dfd0,26,15,2);fill.position.set(4,2,3);scene.add(fill);
  const rim=new THREE.PointLight(0x86aaff,18,12,2);rim.position.set(-3,1,-3);scene.add(rim);

  const mat=(color,metalness=.25,roughness=.36,transparent=false,opacity=1)=>new THREE.MeshStandardMaterial({color,metalness,roughness,transparent,opacity});
  const steel=mat(0x9fb4b1,.8,.23),dark=mat(0x1b292b,.55,.3),glass=new THREE.MeshPhysicalMaterial({color:0x9de8e2,roughness:.08,transmission:.72,transparent:true,opacity:.38,thickness:.25}),gold=mat(0xd8b36c,.68,.24),mint=mat(0x78e0c6,.25,.25),coral=mat(0xe78383,.22,.32),blue=mat(0x73a8e8,.28,.3),white=mat(0xe2eee8,.1,.42);
  const mesh=(geo,material,parent,x=0,y=0,z=0)=>{const o=new THREE.Mesh(geo,material);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;};
  const box=(parent,x,y,z,w,h,d,material)=>mesh(new THREE.BoxGeometry(w,h,d),material,parent,x,y,z);
  const cylinder=(parent,x,y,z,r1,r2,h,material)=>mesh(new THREE.CylinderGeometry(r1,r2,h,40),material,parent,x,y,z);
  const group=new THREE.Group();scene.add(group);

  // Microscope base, arm, stage, optical tube and objective turret.
  const base=box(group,0,-1.48,0,3.2,.24,1.8,dark);
  const foot=box(group,0,-1.33,-.08,2.4,.12,1.15,steel);
  const arm=mesh(new THREE.TorusGeometry(1.18,.12,16,80,Math.PI*1.12),steel,group,.75,-.05,-.08);
  arm.rotation.z=Math.PI*.48;
  const pillar=box(group,.88,-.62,-.05,.22,1.45,.25,steel);pillar.rotation.z=-.2;
  const stage=box(group,-.08,-.38,.12,2.25,.16,1.45,dark);
  const stageTop=box(group,-.08,-.285,.12,2.08,.035,1.3,steel);
  const condenser=cylinder(group,-.08,-.58,.12,.33,.42,.28,dark);
  const lightSource=cylinder(group,-.08,-.82,.12,.28,.28,.18,mint);
  const tube=box(group,.42,.85,-.08,.36,1.45,.42,steel);tube.rotation.z=-.14;
  const eyepiece=cylinder(group,.42,1.66,-.08,.25,.29,.3,dark);eyepiece.rotation.z=-.14;
  const eyecup=cylinder(group,.42,1.83,-.08,.28,.26,.1,mint);eyecup.rotation.z=-.14;
  const turret=cylinder(group,.1,.05,.14,.52,.52,.18,gold);
  const objective1=cylinder(group,-.22,-.1,.22,.1,.1,.55,steel);
  const objective2=cylinder(group,.12,-.1,.22,.1,.1,.7,gold);
  const objective3=cylinder(group,.43,-.1,.22,.1,.1,.45,steel);

  // Coarse and fine focus knobs are independently pinchable; wrist twist changes focus.
  const coarse=new THREE.Group();group.add(coarse);coarse.position.set(1.12,-.55,.28);
  const coarseWheel=cylinder(coarse,0,0,0,.35,.35,.16,gold);coarseWheel.rotation.z=Math.PI/2;
  const coarseHub=cylinder(coarse,0,0,.1,.12,.12,.2,dark);coarseHub.rotation.z=Math.PI/2;
  coarse.userData.handDraggable=true;coarse.userData.role='coarse';
  const fine=new THREE.Group();group.add(fine);fine.position.set(1.32,-.94,.28);
  const fineWheel=cylinder(fine,0,0,0,.2,.2,.14,mint);fineWheel.rotation.z=Math.PI/2;
  fine.userData.handDraggable=true;fine.userData.role='fine';

  // Slide starts in the loading tray. It snaps to the microscope stage.
  const tray=box(group,-2.15,-.2,.32,1.05,.08,.82,dark);
  const slide=new THREE.Group();group.add(slide);slide.position.set(-2.15,.08,.35);
  slide.userData.handDraggable=true;slide.userData.role='slide';
  slide.userData.snapPosition={x:-.08,y:-.24,z:.35};slide.userData.snapDistance=1.35;
  box(slide,0,0,0,1.2,.055,.82,glass);
  box(slide,0,.035,.02,.82,.018,.54,mat(0xc7e5df,.05,.2,true,.65));
  const slideLabel=box(slide,-.44,.06,-.28,.23,.018,.1,white);

  // Four stylized onion-root-tip cells with distinct mitotic stages.
  const phaseData=[
    {id:'prophase',name:'Prophase',bn:'প্রোফেজ',desc:'ক্রোমাটিন ঘনীভূত হয়ে দৃশ্যমান ক্রোমোজোম তৈরি করে।'},
    {id:'metaphase',name:'Metaphase',bn:'মেটাফেজ',desc:'ক্রোমোজোমগুলো কোষের বিষুবীয় সমতলে সাজে।'},
    {id:'anaphase',name:'Anaphase',bn:'অ্যানাফেজ',desc:'বোন ক্রোমাটিড বিপরীত মেরুর দিকে সরে যায়।'},
    {id:'telophase',name:'Telophase',bn:'টেলোফেজ',desc:'দুই মেরুতে নতুন নিউক্লিয়াস গঠনের পর্যায় দেখা যায়।'}
  ];
  const cellRoots=[];
  const cellPositions=[[-.3,.1],[.3,.1],[-.3,-.14],[.3,-.14]];
  phaseData.forEach((phase,i)=>{
    const cell=new THREE.Group();slide.add(cell);cell.position.set(cellPositions[i][0],.055,cellPositions[i][1]);cell.userData.handDraggable=true;cell.userData.role='cell';cell.userData.phase=phase.id;cell.userData.home=cell.position.clone();
    const membrane=mesh(new THREE.CircleGeometry(.19,48),mat(0x9bcfc0,.1,.35,true,.55),cell,0,0,.03);
    const ring=mesh(new THREE.RingGeometry(.165,.19,48),mint,cell,0,0,.04);
    const nucleus=mesh(new THREE.CircleGeometry(.09,40),mat(0x6e8acb,.2,.3,true,.8),cell,0,0,.06);
    const chromosomes=new THREE.Group();cell.add(chromosomes);
    const chromosomeCount=i===0?5:i===1?6:i===2?6:4;
    for(let j=0;j<chromosomeCount;j++){
      const angle=(j/chromosomeCount)*Math.PI*2;
      const x=Math.cos(angle)*.052,y=Math.sin(angle)*.052;
      const rod1=box(chromosomes,x-.018,y,.075,.018,.075,.018,coral);
      const rod2=box(chromosomes,x+.018,y,.075,.018,.075,.018,coral);
      if(i===1){rod1.position.x=-.04+(j%3)*.04;rod1.position.y=.01;rod2.position.x=rod1.position.x+.02;rod2.position.y=-.01;}
      if(i===2){rod1.position.x=-.07+(j%3)*.09;rod1.position.y=(j<3?.07:-.07);rod2.position.x=rod1.position.x+.02;rod2.position.y=rod1.position.y;}
      if(i===3){rod1.position.x=-.07+(j%2)*.14;rod1.position.y=j<2?.05:-.05;rod2.position.x=rod1.position.x+.02;rod2.position.y=rod1.position.y;}
    }
    if(i===1)nucleus.visible=false;
    if(i===2)nucleus.visible=false;
    if(i===3){nucleus.position.x=-.07;const n2=nucleus.clone();n2.position.x=.07;cell.add(n2);}
    cellRoots.push(cell);
  });

  const phaseCards=[];
  phaseData.forEach((p,i)=>{
    const card=new THREE.Group();group.add(card);card.position.set(-2.15,.82-i*.48,-.3);
    box(card,0,0,0,.72,.28,.045,i%2?blue:coral);
    card.userData.handDraggable=true;card.userData.role='phase-card';card.userData.phase=p.id;card.userData.home=card.position.clone();
    phaseCards.push(card);
  });

  const pickables=[slide,coarse,fine,...cellRoots,...phaseCards];
  const panelStep=panel.querySelector('#mitosis-step'),instruction=panel.querySelector('#mitosis-instruction');
  const fillBar=panel.querySelector('#mitosis-progress-fill'),slideStatus=panel.querySelector('#mitosis-slide-status'),focusStatus=panel.querySelector('#mitosis-focus-status'),countStatus=panel.querySelector('#mitosis-count');
  const phaseButtons=[...panel.querySelectorAll('button[data-phase]')];
  const observationRows=new Map([...panel.querySelectorAll('#mitosis-observations tr')].map(row=>[row.dataset.phase,row]));
  let slidePlaced=false,focus=0,selectedCell=null,identified=new Set(),lastHandX=null,disposed=false,raf=0,resizeObserver=null,engine=null;
  let phaseTargets=new Map();

  function updatePanel(){
    const count=identified.size;
    if(result)result.textContent=count+' / 4';
    if(slideStatus)slideStatus.textContent=slidePlaced?'Stage-এ বসানো':'বসানো হয়নি';
    if(focusStatus)focusStatus.textContent=Math.round(focus*100)+'%';
    if(countStatus)countStatus.textContent=count+' / 4';
    if(fillBar)fillBar.style.width=(slidePlaced?(focus>=.85?35:15)+count*16:0)+'%';
    if(panelStep)panelStep.textContent=!slidePlaced?'STEP 1 / 4 · PLACE SLIDE':focus<.85?'STEP 2 / 4 · FOCUS MICROSCOPE':count<4?'STEP 3 / 4 · IDENTIFY CELLS':'STEP 4 / 4 · COMPLETE';
    if(!slidePlaced)instruction.textContent='স্লাইডটি pinch করে microscope-এর stage-এর ওপর টেনে আনুন।';
    else if(focus<.85)instruction.textContent='coarse ও fine focus knob ধরে কবজি ঘুরিয়ে ছবিটি পরিষ্কার করুন (focus কমপক্ষে 85%)।';
    else if(count<4)instruction.textContent='একটি কোষ pinch করে নির্বাচন করুন, তারপর তার মাইটোসিস পর্যায়ের বোতামে হাত স্থির রাখুন।';
    else instruction.textContent='সব চারটি পর্যায় শনাক্ত হয়েছে। পর্যবেক্ষণ সম্পন্ন!';
    phaseButtons.forEach(b=>{b.disabled=!slidePlaced||focus<.85||!selectedCell;b.classList.toggle('active',b.dataset.phase===selectedCell?.userData.phase);});
  }
  function setFocus(v){focus=THREE.MathUtils.clamp(v,0,1);const blur=1-focus;cellRoots.forEach(c=>c.children.forEach(o=>{if(o.material&&'opacity'in o.material)o.material.opacity=THREE.MathUtils.lerp(.4,1,focus);}));updatePanel();}
  function selectCell(cell){
    if(!slidePlaced||focus<.85)return;
    selectedCell=cell;
    cellRoots.forEach(c=>{c.scale.setScalar(c===cell?1.18:1);});
    phaseButtons.forEach(b=>b.disabled=false);
    instruction.textContent='নির্বাচিত কোষটি পর্যবেক্ষণ করে সঠিক পর্যায় নির্বাচন করুন।';
    updatePanel();
  }
  function identify(id){
    if(!selectedCell)return;
    const correct=selectedCell.userData.phase===id;
    if(correct){
      identified.add(id);selectedCell.userData.identified=true;
      const row=observationRows.get(id);if(row)row.lastElementChild.textContent='শনাক্ত হয়েছে';
      const card=phaseCards.find(c=>c.userData.phase===id);if(card)card.visible=false;
      selectedCell.scale.setScalar(1.25);
      selectedCell.children[1].material=gold;
      instruction.textContent=phaseData.find(p=>p.id===id).bn+' সঠিকভাবে শনাক্ত হয়েছে।';
      selectedCell=null;updatePanel();
    }else{
      instruction.textContent='এটি সঠিক পর্যায় নয়। কোষের ক্রোমোজোমের বিন্যাস আবার দেখুন।';
    }
  }
  const phaseClickHandlers=new Map();
  phaseButtons.forEach(b=>{const handler=()=>identify(b.dataset.phase);phaseClickHandlers.set(b,handler);b.addEventListener('click',handler);});
  function onGesture(e){
    if(e.type==='press'){
      lastHandX=e.x;
      if(e.target?.userData?.role==='cell')selectCell(e.target);
    }else if(e.type==='move'&&e.target){
      const role=e.target.userData?.role;
      if(role==='coarse'||role==='fine'){
        e.target.position.copy(role==='coarse'?coarseHome:fineHome);
      }
      if(role==='cell'&&e.target.userData.home)e.target.position.copy(e.target.userData.home);
      if(role==='phase-card'){
        // Phase cards remain in their tray; classification is completed with the dwell buttons.
        e.target.position.copy(e.target.userData.home);
      }
    }else if(e.type==='twist'&&e.target){
      const role=e.target.userData?.role;
      if(role==='coarse')setFocus(focus+e.delta*.12);
      if(role==='fine')setFocus(focus+e.delta*.07);
    }else if(e.type==='release'&&e.target?.userData?.role==='slide'){
      const p=e.target.position;
      slidePlaced=Math.hypot(p.x+.08,p.y+.24)<.28;
      if(slidePlaced){slideStatus.textContent='Stage-এ বসানো';instruction.textContent='স্লাইড বসেছে। এবার focus knob ঘুরিয়ে কোষ পরিষ্কার করুন।';}
      updatePanel();
    }else if(e.type==='lost'){
      instruction.textContent='হাত ক্যামেরার বাইরে গেছে। বস্তু শেষ অবস্থানে আছে; আবার হাত দেখান।';
    }
  }
  const coarseHome=coarse.position.clone(),fineHome=fine.position.clone();
  const pickTarget=(p,raycaster,setRay)=>{
    setRay(p);
    const hits=raycaster.intersectObjects(scene.children,true);
    for(const hit of hits){
      for(let n=hit.object;n&&n!==scene;n=n.parent){
        if(n.userData?.handDraggable)return n;
      }
    }
    return null;
  };
  engine=createLabEngine({host,scene,camera,renderer,onGesture,onReset:reset,pickTarget,pointerControls:true,cameraButton:root.querySelector('#lab3d-camera'),resetButton:root.querySelector('#lab3d-reset'),statusElement:root.querySelector('#lab3d-status'),disposeScene:false,disposeRenderer:false,dwellEnabled:true});

  function reset(){
    slide.position.set(-2.15,.08,.35);slidePlaced=false;setFocus(0);identified.clear();selectedCell=null;
    observationRows.forEach(row=>row.lastElementChild.textContent='অপেক্ষমাণ');
    cellRoots.forEach(c=>{c.scale.setScalar(1);c.children[1].material=mint;});
    phaseCards.forEach(c=>{c.visible=true;c.position.copy(c.userData.home);});
    updatePanel();
  }
  root.querySelector('#reset-sim')?.addEventListener('click',reset);
  const resize=()=>{const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);};
  resizeObserver=new ResizeObserver(resize);resizeObserver.observe(host);
  function animate(){if(disposed)return;raf=requestAnimationFrame(animate);renderer.render(scene,camera);}animate();

  function dispose(){
    if(disposed)return;disposed=true;cancelAnimationFrame(raf);resizeObserver?.disconnect();engine?.dispose();
    phaseButtons.forEach(b=>b.removeEventListener('click',phaseClickHandlers.get(b)));
    root.querySelector('#reset-sim')?.removeEventListener('click',reset);
    panel.remove();style.remove();renderer.domElement.remove();
    scene.traverse(o=>{o.geometry?.dispose?.();if(Array.isArray(o.material))o.material.forEach(m=>m.dispose?.());else o.material?.dispose?.();});
  }
  activeCleanup=dispose;
  updatePanel();
  return{dispose,reset};
}
