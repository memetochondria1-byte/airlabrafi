import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import {createLabEngine} from './engine.js?v=20261225-01';

const ID='ssc-hm-function';
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));

export function mount(item){
  if(!item||item.id!==ID)throw new Error('Experiment route mismatch: '+ID);
  const host=document.querySelector('#lab3d');
  if(!host)throw new Error('3D graph stage not found');
  host.innerHTML='';
  const scene=new THREE.Scene();
  scene.background=new THREE.Color(0x071719);
  const camera=new THREE.PerspectiveCamera(36,host.clientWidth/Math.max(1,host.clientHeight),.1,100);
  camera.position.set(0,.1,9.2);camera.lookAt(0,0,0);
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.7));
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.2;
  renderer.setSize(host.clientWidth,host.clientHeight);
  host.append(renderer.domElement);
  scene.add(new THREE.HemisphereLight(0xd9fff4,0x17252a,1.9));
  const key=new THREE.DirectionalLight(0xfff0d8,2.5);key.position.set(-3,5,6);scene.add(key);
  const rim=new THREE.PointLight(0x5ad9bd,22,12);rim.position.set(3,2,3);scene.add(rim);

  const grid=new THREE.Group();scene.add(grid);
  const gridMat=new THREE.LineBasicMaterial({color:0x244c49,transparent:true,opacity:.68});
  const axisMat=new THREE.LineBasicMaterial({color:0xc4e8dc});
  const axisAccent=new THREE.LineBasicMaterial({color:0x7be1c4});
  function line(points,material,parent=grid){
    const geometry=new THREE.BufferGeometry().setFromPoints(points.map(p=>new THREE.Vector3(...p)));
    const object=new THREE.Line(geometry,material);parent.add(object);return object;
  }
  for(let i=-10;i<=10;i++){
    const x=i*.2;
    line([[x,-2.5,0],[x,2.5,0]],gridMat);
    const y=i*.25;
    line([[-2.15,y,0],[2.15,y,0]],gridMat);
  }
  line([[-2.3,0,.02],[2.3,0,.02]],axisMat);
  line([[0,-2.65,.02],[0,2.65,.02]],axisMat);
  line([[2.3,0,.02],[2.12,.09,.02]],axisAccent);
  line([[2.3,0,.02],[2.12,-.09,.02]],axisAccent);
  line([[0,2.65,.02],[.09,2.47,.02]],axisAccent);
  line([[0,2.65,.02],[-.09,2.47,.02]],axisAccent);

  const axisLabels=[];
  function textSprite(text,color='#c7e9df'){
    const canvas=document.createElement('canvas');canvas.width=256;canvas.height=80;
    const ctx=canvas.getContext('2d');ctx.fillStyle='rgba(5,18,20,.8)';ctx.beginPath();ctx.roundRect(4,4,248,72,14);ctx.fill();
    ctx.font='600 30px Arial';ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,128,40);
    const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
    const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthTest:false}));
    sprite.scale.set(.42,.14,1);sprite.userData.dispose=()=>{texture.dispose();sprite.material.dispose();};return sprite;
  }
  const xLabel=textSprite('x · INPUT','#c4e8dc');xLabel.position.set(1.95,-.25,.08);grid.add(xLabel);axisLabels.push(xLabel);
  const yLabel=textSprite('y = f(x)','#7be1c4');yLabel.position.set(.32,2.38,.08);grid.add(yLabel);axisLabels.push(yLabel);
  const origin=textSprite('O','#d9e9e2');origin.position.set(.14,-.18,.08);origin.scale.set(.16,.13,1);grid.add(origin);axisLabels.push(origin);

  const graph=new THREE.Group();scene.add(graph);
  const graphMaterial=new THREE.LineBasicMaterial({color:0x72e4c4});
  let graphLine=null;
  const pointMaterial=new THREE.MeshStandardMaterial({color:0xe9bd77,metalness:.35,roughness:.25,emissive:0x3c260b,emissiveIntensity:.2});
  const slopeMaterial=new THREE.MeshStandardMaterial({color:0x73d8c2,metalness:.3,roughness:.24,emissive:0x164d42,emissiveIntensity:.25});
  const interceptMaterial=new THREE.MeshStandardMaterial({color:0xe58a7e,metalness:.3,roughness:.24,emissive:0x4a1b17,emissiveIntensity:.25});
  const handle=(name,mat,radius=.105)=>{
    const root=new THREE.Group();root.name=name;root.userData.handDraggable=true;
    const sphere=new THREE.Mesh(new THREE.SphereGeometry(radius,32,24),mat);sphere.castShadow=true;sphere.userData.handDraggable=true;root.add(sphere);
    const halo=new THREE.Mesh(new THREE.TorusGeometry(radius*1.65,.012,8,48),new THREE.MeshBasicMaterial({color:mat.color,transparent:true,opacity:.85}));
    halo.rotation.x=Math.PI/2;root.add(halo);root.userData.sphere=sphere;root.userData.halo=halo;
    graph.add(root);return root;
  };
  const slopeHandle=handle('Slope handle',slopeMaterial,.13);
  const interceptHandle=handle('Intercept handle',interceptMaterial,.12);
  const inputPoint=handle('Input point',pointMaterial,.14);
  const guide=new THREE.Group();scene.add(guide);
  const guideMat=new THREE.LineDashedMaterial({color:0xe9bd77,dashSize:.07,gapSize:.045,transparent:true,opacity:.9});
  const guideLine=new THREE.Line(new THREE.BufferGeometry(),guideMat);guide.add(guideLine);guideLine.computeLineDistances();

  const controls=document.querySelector('#controls');
  const input=id=>controls?.querySelector('#'+id);
  const defaults={m:Number(input('m')?.value??2),c:Number(input('c')?.value??1),x:Number(input('x')?.value??3)};
  let values={...defaults},activeHandle=null,hoveredHandle=null,disposed=false,animation=0,inspected=false,adjusted=false;
  const caption=document.querySelector('#lab3d-gesture');
  const gestureFeedback=document.querySelector('#plab-gesture-status');
  const status=document.querySelector('#lab3d-status');
  const setStatus=message=>{if(caption)caption.textContent=message;if(gestureFeedback)gestureFeedback.textContent=message;};
  const dispatchStep=(step,title,bn,en,next,nextEn,recordEnabled=false)=>{
    window.dispatchEvent(new CustomEvent('protiva:lab-step',{detail:{step,total:4,title,bn,en,next,nextEn,recordEnabled}}));
  };
  function setControl(id,value){
    const el=input(id);if(!el)return;
    const meta=item.controls?.find(c=>c[0]===id),step=Number(meta?.[5]||.1);
    const rounded=clamp(Math.round(value/step)*step,Number(meta?.[3]??-10),Number(meta?.[4]??10));
    el.value=String(Number(rounded.toFixed(4)));el.dispatchEvent(new Event('input',{bubbles:true}));
  }
  function readControls(){
    values={m:Number(input('m')?.value??values.m),c:Number(input('c')?.value??values.c),x:Number(input('x')?.value??values.x)};
  }
  function highlight(target,on){
    if(!target?.userData?.sphere)return;
    const mesh=target.userData.sphere;
    mesh.scale.setScalar(on?1.2:1);
    target.userData.halo.material.opacity=on?1:.72;
  }
  function updateResult(){
    const result=item.calc?.(values);
    if(result){
      const r=document.querySelector('#result'),u=document.querySelector('#unit'),f=document.querySelector('#formula'),e=document.querySelector('#explanation');
      if(r)r.textContent=typeof result.result==='number'?result.result.toFixed(3):result.result;
      if(u)u.textContent=result.unit||'';
      if(f)f.textContent=result.formula||item.formula||'f(x)=mx+c';
      if(e)e.textContent=result.bn||result.en||'';
    }
  }
  function updateGraph(skip=null,readValues=true){
    if(readValues)readControls();
    if(graphLine){graph.remove(graphLine);graphLine.geometry.dispose();graphLine=null;}
    const points=[];
    for(let i=0;i<=120;i++){
      const x=-10+i/6,y=values.m*x+values.c;
      points.push([x*.2,clamp(y*.1,-2.45,2.45),.04]);
    }
    const geometry=new THREE.BufferGeometry().setFromPoints(points.map(p=>new THREE.Vector3(...p)));
    graphLine=new THREE.Line(geometry,graphMaterial);graph.add(graphLine);
    const slopeX=4;
    if(skip!==slopeHandle)slopeHandle.position.set(slopeX*.2,clamp((values.m*slopeX+values.c)*.1,-2.4,2.4),.12);
    if(skip!==interceptHandle)interceptHandle.position.set(0,clamp(values.c*.1,-2.4,2.4),.12);
    if(skip!==inputPoint)inputPoint.position.set(values.x*.2,clamp((values.m*values.x+values.c)*.1,-2.4,2.4),.16);
    guideLine.geometry.dispose();
    guideLine.geometry=new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(inputPoint.position.x,0,.08),
      new THREE.Vector3(inputPoint.position.x,inputPoint.position.y,.08)
    ]);
    guideLine.computeLineDistances();
    updateResult();
  }
  function commitHandle(target){
    if(target===slopeHandle){
      const m=(target.position.y/.1-values.c)/4;setControl('m',m);
    }else if(target===interceptHandle){
      setControl('c',target.position.y/.1);
    }else if(target===inputPoint){
      setControl('x',target.position.x/.2);
    }
    readControls();updateGraph();activeHandle=null;
    if(!inspected){inspected=true;document.querySelector('#lab-step-observe')?.click();}
    if(!adjusted){adjusted=true;document.querySelector('#lab-step-adjust')?.click();}
    dispatchStep(2,'ফলাফল ও সমীকরণ মিলিয়ে দেখুন','ঢাল, ছেদক ও ইনপুট বদলে f(x)=mx+c-এর মান তুলনা করুন।','Compare the live graph and value after changing slope, intercept or input.','পাঠ নথিভুক্ত করুন','Record the observation',true);
    setStatus('GRAPH UPDATED · '+values.m.toFixed(1)+'x '+(values.c<0?'− ':'+ ')+Math.abs(values.c).toFixed(1));
  }
  function pickTarget(p,ray,setRay){
    setRay(p);
    const hit=ray.intersectObjects([slopeHandle,interceptHandle,inputPoint],true)[0];
    if(!hit)return null;
    for(let n=hit.object;n&&n!==scene;n=n.parent)if(n===slopeHandle||n===interceptHandle||n===inputPoint)return n;
    return null;
  }
  const onGesture=event=>{
    if(disposed)return;
    if(event.type==='hover'){
      const target=event.target;
      if(hoveredHandle&&hoveredHandle!==target&&hoveredHandle!==activeHandle)highlight(hoveredHandle,false);
      hoveredHandle=target||null;if(hoveredHandle&&hoveredHandle!==activeHandle)highlight(hoveredHandle,true);
    }else if(event.type==='press'){
      activeHandle=event.target||null;
      if(activeHandle){highlight(activeHandle,true);setStatus('PINCH · '+activeHandle.name.toUpperCase());}
      else setStatus('MOVE THE CURSOR OVER A HANDLE');
    }else if(event.type==='move'&&activeHandle){
      if(activeHandle===slopeHandle){
        values.m=clamp((activeHandle.position.y/.1-values.c)/4,-5,5);
      }else if(activeHandle===interceptHandle){
        values.c=clamp(activeHandle.position.y/.1,-10,10);
      }else if(activeHandle===inputPoint){
        values.x=clamp(activeHandle.position.x/.2,-10,10);
      }
      updateGraph(activeHandle,false);updateResult();
    }else if(event.type==='release'&&activeHandle){
      highlight(activeHandle,false);commitHandle(activeHandle);
    }else if(event.type==='lost'){
      if(activeHandle){highlight(activeHandle,false);activeHandle=null;}
    }else if(event.type==='twist'&&event.target?.rotation){
      event.target.rotation.z+=event.delta;setStatus('WRIST TWIST · HANDLE ROTATED');
    }else if(event.type==='rotate'){
      setStatus('OPEN PALM · ROTATE GRAPH');
    }else if(event.type==='zoom'){
      setStatus('TWO HANDS · CAMERA ZOOM');
    }
  };
  function syncReset(){
    readControls();updateGraph();activeHandle=null;inspected=false;adjusted=false;
    dispatchStep(0,'লেখচিত্রের অংশগুলো শনাক্ত করুন','ঢাল, ছেদক ও ইনপুট বিন্দুতে pinch করুন।','Pinch the slope, intercept and input point handles.','একটি মান পরিবর্তন করুন','Change a parameter');
    setStatus('READY · PINCH A GRAPH HANDLE');
  }
  const resetSim=document.querySelector('#reset-sim');
  function reset(){if(resetSim)resetSim.click();else{for(const [id,value] of Object.entries(defaults)){const el=input(id);if(el)el.value=String(value);}syncReset();}}
  const engine=createLabEngine({
    host,scene,camera,renderer,onGesture,onReset:reset,
    cameraButton:document.querySelector('#lab3d-camera'),
    resetButton:document.querySelector('#lab3d-reset'),
    statusElement:status,pickTarget,
    dwellEnabled:true
  });
  const controlInput=()=>{readControls();updateGraph();if(!inspected){inspected=true;document.querySelector('#lab-step-observe')?.click();}if(!adjusted){adjusted=true;document.querySelector('#lab-step-adjust')?.click();}dispatchStep(2,'ফলাফল ও সমীকরণ মিলিয়ে দেখুন','পরামিতি বদলালে লেখচিত্র ও ফলাফলও বদলাবে।','Changing a parameter updates the graph and calculated value.','পাঠ নথিভুক্ত করুন','Record the observation',true);};
  controls?.addEventListener('input',controlInput);
  resetSim?.addEventListener('click',syncReset);
  updateGraph();
  dispatchStep(0,'লেখচিত্রের অংশগুলো শনাক্ত করুন','ঢাল, ছেদক ও ইনপুট বিন্দুতে pinch করুন।','Pinch the slope, intercept and input point handles.','একটি মান পরিবর্তন করুন','Change a parameter');
  setStatus('READY · PINCH A GRAPH HANDLE');
  const resize=()=>{const w=host.clientWidth,h=host.clientHeight;camera.aspect=w/Math.max(1,h);camera.updateProjectionMatrix();renderer.setSize(w,h);};
  const ro=new ResizeObserver(resize);ro.observe(host);
  const animate=()=>{if(disposed)return;animation=requestAnimationFrame(animate);renderer.render(scene,camera);};animate();
  return{reset,dispose(){
    if(disposed)return;disposed=true;cancelAnimationFrame(animation);ro.disconnect();controls?.removeEventListener('input',controlInput);resetSim?.removeEventListener('click',syncReset);
    engine.dispose();renderer.dispose();renderer.domElement.remove();axisLabels.forEach(s=>s.userData.dispose?.());
    graphLine?.geometry.dispose();guideLine.geometry.dispose();grid.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material!==gridMat&&o.material!==axisMat&&o.material!==axisAccent)o.material.dispose?.();});
    gridMat.dispose();axisMat.dispose();axisAccent.dispose();graphMaterial.dispose();slopeMaterial.dispose();interceptMaterial.dispose();pointMaterial.dispose();guideMat.dispose();
  }};
}
