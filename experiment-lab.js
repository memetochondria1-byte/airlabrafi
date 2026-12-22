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
  const id=(item.id||'').toLowerCase();
  const M=(color,metalness=.35,roughness=.32,transparent=false,opacity=1)=>new THREE.MeshStandardMaterial({color,metalness,roughness,transparent,opacity});
  const steel=M(0xaebfbd,.86,.2), dark=M(0x1b292c,.55,.3), copper=M(0xc98251,.86,.22), mint=M(0x74d8bd,.25,.28), coral=M(0xe88778,.25,.32), glass=new THREE.MeshPhysicalMaterial({color:0x9ce5df,metalness:.05,roughness:.08,transmission:.82,transparent:true,opacity:.32,thickness:.3}), blue=M(0x548edb,.5,.24), red=M(0xd96662,.5,.24), green=M(0x55b77c,.2,.3), gold=M(0xd9b66e,.65,.23), white=M(0xdce6df,.12,.45);
  const box=(p,x,y,z,w,h,d,mat=steel)=>mesh(new THREE.BoxGeometry(w,h,d),mat,p,x,y,z);
  const cyl=(p,x,y,z,r1,r2,h,mat=steel,seg=32)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),mat,p,x,y,z);
  const ball=(p,x,y,z,r,mat=green)=>mesh(new THREE.SphereGeometry(r,32,24),mat,p,x,y,z);
  const ring=(p,x,y,z,r,t,mat=copper)=>mesh(new THREE.TorusGeometry(r,t,12,72),mat,p,x,y,z);
  const rod=(p,a,b,r=.035,mat=steel)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=new THREE.Vector3().subVectors(B,A);const o=cyl(p,...A.clone().add(B).multiplyScalar(.5).toArray(),r,r,d.length(),mat,16);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return o;};
  const line=(p,points,color=0x7ce6d0)=>{const g=new THREE.BufferGeometry().setFromPoints(points.map(v=>new THREE.Vector3(...v)));const o=new THREE.Line(g,new THREE.LineBasicMaterial({color}));p.add(o);return o;};
  const addLabel=(txt,x,y,z,color='#c9f8eb')=>{const s=label(txt,color);s.position.set(x,y,z);s.scale.set(1.45,.38,1);group.add(s);return s;};
  const bench=box(group,0,-1.32,0,5.8,.16,3.25,dark);bench.castShadow=true;
  const stand=(x=-1.9)=>{box(group,x,-.42,0,.12,1.65,.12,steel);box(group,x,-1.22,0,.72,.12,.55,dark);box(group,x,.42,0,.72,.09,.55,steel);};
  const beaker=(p,x,y,z,h=.9,r=.28,liquid=blue)=>{const g=new THREE.Group();p.add(g);cyl(g,x,y,z,r*.9,r,h,glass,48);cyl(g,x,y-h*.34,z,r*.86,r*.86,.025,liquid,40);ring(g,x,y+h*.5,z,r,.025,steel);return g;};
  const flask=(p,x,y,z,mat=glass)=>{const g=new THREE.Group();p.add(g);cyl(g,x,y-.22,z,.33,.43,.52,mat,48);cyl(g,x,y+.2,z,.12,.12,.4,mat,32);ring(g,x,y+.41,z,.12,.018,steel);return g;};
  const board=(title)=>{box(group,0,.2,-.75,4.5,2.25,.12,dark);for(let i=0;i<9;i++)line(group,[[-2+i*.5,-.82,-.67],[-2+i*.5,1.2,-.67]],0x284b49);for(let i=0;i<5;i++)line(group,[[-2,-.75+i*.45,-.67],[2,-.75+i*.45,-.67]],0x284b49);addLabel(title,0,1.55,-.55);};
  let target=null,kind='apparatus';
  // Every catalogue ID gets a subject-specific apparatus, not a shared decorative primitive.
  if(id==='ssc-p-measure'||id==='hsc-p-vernier'||id==='hsc-p-screw'||id==='hsc-p-spherometer'){
    kind='precision-instrument';const g=new THREE.Group();group.add(g);target=g;
    box(g,0,-.55,0,3.9,.16,.42,steel);box(g,0,-.42,0,3.9,.045,.08,blue);
    for(let i=0;i<=40;i++){const x=-1.85+i*.0925;box(g,x,-.34,0,.012,i%5===0?.24:.12,.025,white);}
    box(g,-1.5,-.02,0,.12,.7,.45,steel);box(g,-1.5,.3,0,.85,.1,.45,steel);
    target=new THREE.Group();g.add(target);box(target,.2,-.03,0,.12,.72,.45,steel);box(target,.2,.31,0,.9,.1,.45,steel);
    box(g,-.58,-.04,.02,.58,.38,.32,gold);addLabel(id.includes('screw')?'MICROMETER':id.includes('spherometer')?'SPHEROMETER':'VERNIER CALIPERS',0,1.02,0);
  }else if(id==='ssc-p-power'){
    kind='mechanical-power';const g=new THREE.Group();group.add(g);target=g;stand(-1.45);ring(g,-1.45,.45,0,.22,.04,gold);rod(g,[-1.45,.4,0],[.7,.4,0],.045,steel);ball(g,.7,.4,0,.13,copper);rod(g,[.7,.4,0],[.7,-.55,0],.025,steel);target=box(g,.7,-.82,0,.48,.48,.48,blue);label('WORK · FORCE · POWER',0,1.25,0);
  }else if(id==='ssc-p-speed'||id==='hsc-p-pendulum'||id==='hsc-p-spring'||id==='hsc-p-young'){
    kind='motion-apparatus';const g=new THREE.Group();group.add(g);target=g;
    if(id.includes('pendulum')){stand(-1.5);rod(g,[-1.5,.4,0],[-.1,-.45,0],.025,copper);target=ball(g,-.1,-.52,0,.24,blue);ring(g,-1.5,.43,0,.12,.025,gold);addLabel('PENDULUM · OSCILLATION',0,1.15,0);}
    else if(id.includes('spring')){stand(-1.5);for(let i=0;i<18;i++){const a=i/18*Math.PI*2*5;const y=.15-i*.065;ball(g,-.3+Math.cos(a)*.15,y,0,.035,copper);}target=box(g,-.3,-1.05,0,.5,.3,.42,blue);addLabel('SPRING · LOAD & EXTENSION',0,1.15,0);}
    else if(id.includes('young')){stand(-1.6);stand(1.6);box(g,0,.48,0,2.9,.08,.18,steel);for(let i=0;i<2;i++)target=cyl(g,-.25+i*.5,-.15,0,.07,.07,1.05,copper);addLabel('YOUNG MODULUS · WIRE',0,1.15,0);}
    else{box(g,0,-.65,0,4,.12,.55,steel).rotation.z=-.12;const cart=box(g,-1,.0,0,.72,.35,.5,blue);for(let i=0;i<4;i++)cyl(g,-1.25+(i%2)*.5,-.22,((i>>1)-.5)*.42,.13,.13,.08,dark).rotation.x=Math.PI/2;target=cart;addLabel('INCLINED TRACK · MOTION',0,1.15,0);}
  }else if(id.startsWith('hsc-p-ohm')||id.startsWith('hsc-p-meterbridge')||id.startsWith('hsc-p-pot')||id.startsWith('hsc-p-diode')||id.startsWith('hsc-p-logic')){
    kind='electrical-circuit';const g=new THREE.Group();group.add(g);target=g;
    box(g,0,-.78,0,4.5,.13,1.25,dark);
    const pts=[[-1.7,-.1,.05],[-1.7,.4,.05],[1.7,.4,.05],[1.7,-.1,.05],[-1.7,-.1,.05]];line(g,pts,0xd8a45f);
    for(let i=0;i<3;i++){cyl(g,-1+i,.05,.05,.16,.16,.3,i===1?red:steel);ring(g,-1+i,.22,.05,.13,.025,copper);}
    target=box(g,0,.52,0,.62,.32,.45,blue);addLabel(id.includes('ohm')?'OHM’S LAW':id.includes('meterbridge')?'METER BRIDGE':id.includes('pot')?'POTENTIOMETER':id.includes('diode')?'DIODE CHARACTERISTICS':'LOGIC GATES',0,1.15,0);
  }else if(id.startsWith('hsc-p-lens')){
    kind='optics';const g=new THREE.Group();group.add(g);target=g;
    box(g,0,-.95,0,4.7,.12,.5,dark);for(let i=0;i<7;i++)box(g,-2+i*.65,-.85,0,.012,.13,.025,white);
    const lens=mesh(new THREE.SphereGeometry(.68,48,32),glass,g,0,.0,0);target=lens;lens.scale.set(.28,1.05,.7);
    for(let i=-2;i<=2;i++){line(g,[[-2.1,i*.24,.1],[0,i*.24,.1],[2.1,i*.32,.1]],0xffd16d);}
    box(g,-1.8,.05,0,.12,1.15,.4,red);box(g,1.8,.05,0,.12,1.15,.4,blue);addLabel('CONVEX LENS · RAY DIAGRAM',0,1.15,0);
  }else if(id==='hsc-c-acid'){
    kind='titration-apparatus';const g=new THREE.Group();group.add(g);target=g;stand(-1.45);box(g,-1.45,.58,0,.8,.08,.12,steel);cyl(g,-.85,0,0,.075,.075,1.55,glass);ring(g,-.85,.78,0,.09,.02,steel);rod(g,[-.85,-.8,0],[-.85,-1.12,0],.025,glass);const flask=mesh(new THREE.ConeGeometry(.43,.72,40),glass,g,.55,-.72,0);flask.rotation.z=Math.PI;addLabel('ACID BASE TITRATION',0,1.25,0);
  }else if(id==='ssc-c-molar'||id==='hsc-c-standard'||id==='hsc-c-oxalic'){
    kind='solution-preparation';const g=new THREE.Group();group.add(g);target=g;box(g,-1,-.8,0,1.2,.12,.8,dark);cyl(g,-1,-.5,0,.34,.34,.12,steel);const f=mesh(new THREE.SphereGeometry(.46,32,24),glass,g,.1,-.1,0);f.scale.set(1,.9,.7);cyl(g,.1,.48,0,.1,.1,.62,glass);ring(g,.1,.8,0,.11,.02,steel);cyl(g,1.3,-.1,0,.2,.2,1.1,glass);addLabel('VOLUMETRIC FLASK · STANDARD SOLUTION',0,1.25,0);
  }else if(id==='hsc-c-redox'){
    kind='redox-cell';const g=new THREE.Group();group.add(g);target=g;beaker(g,-1,-.1,0,1,.38,blue);beaker(g,1,-.1,0,1,.38,green);rod(g,[-1,.3,0],[-1,1,0],.07,copper);rod(g,[1,.3,0],[1,1,0],.07,steel);line(g,[[-1,1,0],[-.4,1.3,0],[.4,1.3,0],[1,1,0]],0xd9b66e);addLabel('REDOX · ELECTRON TRANSFER CELL',0,1.55,0);
  }else if(id==='hsc-c-cation'||id==='hsc-c-anion'){
    kind='ion-identification';const g=new THREE.Group();group.add(g);target=g;for(let i=0;i<4;i++){const x=-1.5+i; cyl(g,x,-.1,0,.22,.22,.95,glass);cyl(g,x,-.4,0,.18,.18,.08,[blue,green,coral,gold][i]);ring(g,x,.38,0,.22,.02,steel);}addLabel(id.includes('cation')?'CATION IDENTIFICATION':'ANION IDENTIFICATION',0,1.15,0);
  }else if(id==='hsc-c-flame'){
    kind='flame-spectrum';const g=new THREE.Group();group.add(g);target=g;cyl(g,0,-.65,0,.4,.45,.3,dark);cyl(g,0,-.4,0,.15,.15,.25,steel);mesh(new THREE.ConeGeometry(.32,1.1,32),coral,g,0,.2,0);for(let i=0;i<5;i++)line(g,[[.6+i*.18,-.3,0],[.6+i*.18,.55,0]],0xd9b66e);addLabel('FLAME TEST · COLOUR MODEL',0,1.25,0);
  }else if(id.startsWith('ssc-c-')||id.startsWith('hsc-c-')){
    kind='chemistry-glassware';const g=new THREE.Group();group.add(g);target=g;
    if(id.includes('crystal')){for(let i=0;i<3;i++){const crystal=mesh(new THREE.OctahedronGeometry(.38+i*.06),i===1?blue:mint,g,-1.2+i*1.2,-.2,0);if(i===1)target=crystal;crystal.rotation.set(.3*i,.4*i,.2);}beaker(g,0,-.1,.1,1.05,.42,blue);addLabel('CRYSTAL STRUCTURE & GROWTH',0,1.25,0);}
    else if(id.includes('gas')||id.includes('carbonate')){target=flask(g,-.75,.1,0);rod(g,[-.75,.42,0],[-.75,.9,0],.07,glass);rod(g,[-.75,.9,0],[.65,.9,0],.055,glass);beaker(g,.95,-.1,0,.85,.34,blue);for(let i=0;i<8;i++)ball(g,-.55+(i%4)*.18,.35+Math.floor(i/4)*.22,.2,.055,white);addLabel('GAS COLLECTION · VIRTUAL MODEL',0,1.35,0);}
    else if(id.includes('conduct')){target=beaker(g,-1,-.1,0,1,.36,blue);beaker(g,1,-.1,0,1,.36,green);rod(g,[-1,.45,0],[-1,1,0],.025,copper);rod(g,[1,.45,0],[1,1,0],.025,copper);line(g,[[-1,1,0],[0,1.25,0],[1,1,0]],0xd9b66e);ball(g,0,1.25,0,.14,gold);addLabel('ELECTROLYTIC CONDUCTIVITY',0,1.55,0);}
    else if(id.includes('calorimetry')||id.includes('hydrate')){cyl(g,0,-.05,0,.58,.58,.95,steel);cyl(g,0,.2,0,.47,.47,.48,glass);target=beaker(g,0,.05,.05,.5,.35,red);rod(g,[.55,.2,0],[.55,.9,0],.025,steel);addLabel('CALORIMETER · TEMPERATURE',0,1.25,0);}
    else{target=flask(g,-1,.05,0);beaker(g,.1,-.05,0,1.05,.38,blue);cyl(g,1.35,-.38,0,.36,.36,.22,gold);ring(g,1.35,-.25,0,.37,.03,steel);addLabel(id.includes('acid')?'ACID–BASE TITRATION':id.includes('redox')?'REDOX REACTION MODEL':id.includes('oxalic')?'STANDARD SOLUTION':id.includes('cation')||id.includes('anion')?'ION IDENTIFICATION':id.includes('flame')?'FLAME TEST MODEL':'CHEMISTRY PRACTICAL',0,1.35,0);}
  }else if(id==='hsc-b-anaerobic'){
    kind='fermentation-vessel';const g=new THREE.Group();group.add(g);target=g;beaker(g,-.3,-.1,0,1.2,.45,green);cyl(g,-.3,.55,0,.12,.12,.4,glass);rod(g,[-.3,.8,0],[-.3,1.05,0],.06,glass);rod(g,[-.3,1.05,0],[.9,1.05,0],.06,glass);for(let i=0;i<8;i++)ball(g,-.6+(i%4)*.2,.1+Math.floor(i/4)*.25,.18,.05,white);addLabel('ANAEROBIC FERMENTATION',0,1.4,0);
  }else if(id==='hsc-b-ts'||id==='hsc-b-histology'){
    kind='microscope-slide';const g=new THREE.Group();group.add(g);target=g;box(g,0,-.65,0,2.8,.12,1.6,dark);box(g,0,-.53,.05,2.2,.04,1.1,glass);for(let i=0;i<30;i++)ball(g,((i%6)-2.5)*.28,(Math.floor(i/6)-2)*.16,.18,.1,i%2?coral:mint);cyl(g,0,.15,0,.4,.4,.2,steel);addLabel('TISSUE CROSS SECTION · MICROSCOPE SLIDE',0,1.15,0);
  }else if(id==='hsc-b-skeleton'){
    kind='skeleton-model';const g=new THREE.Group();group.add(g);target=g;ball(g,0,.95,0,.28,white);rod(g,[0,.65,0],[0,-.55,0],.08,white);for(let i=0;i<6;i++){const y=.45-i*.17;rod(g,[-.08,y,0],[-.6,y-.1,0],.035,steel);rod(g,[.08,y,0],[.6,y-.1,0],.035,steel);}rod(g,[0,-.5,0],[-.4,-1.25,0],.06,white);rod(g,[0,-.5,0],[.4,-1.25,0],.06,white);addLabel('SKELETAL SYSTEM',0,1.3,0);
  }else if(id==='hsc-b-mouthparts'){
    kind='insect-mouthparts';const g=new THREE.Group();group.add(g);target=g;ball(g,0,.2,0,.55,gold);for(let i=0;i<3;i++)rod(g,[-.2+i*.2,-.1,.3],[-.65+i*.65,-.8,.4],.07,steel);addLabel('INSECT MOUTHPARTS',0,1.2,0);
  }else if(id==='hsc-b-specimens'){
    kind='specimen-tray';const g=new THREE.Group();group.add(g);target=g;box(g,0,-.65,0,4.2,.15,1.5,dark);for(let i=0;i<4;i++){box(g,-1.5+i,-.52,0,.78,.05,1.1,steel);const s=ball(g,-1.5+i,-.1,0,.27,[mint,coral,gold,blue][i]);s.scale.set(1.1,.7,.8);}addLabel('BIOLOGICAL SPECIMEN TRAY',0,1.1,0);
  }else if(id.startsWith('ssc-b-')||id.startsWith('hsc-b-')){
    kind='biology-specimen';const g=new THREE.Group();group.add(g);target=g;
    if(id.includes('cell')||id.includes('mitosis')||id.includes('histology')||id.includes('tissue')){const cell=ball(g,0,.05,0,1,glass);target=cell;cell.scale.set(1.35,.82,.7);ball(g,.05,.08,.12,.34,blue);for(let i=0;i<10;i++){const a=i*Math.PI/5;ball(g,Math.cos(a)*.85,Math.sin(a)*.52,.15,.095,i%2?coral:green);}for(let i=0;i<3;i++)ring(g,0,.05,0,1.12+i*.08,.018,green).rotation.x=i*.8;addLabel(id.includes('mitosis')?'CELL DIVISION · STAGES':'CELL STRUCTURE · ORGANELLES',0,1.35,0);}
    else if(id.includes('flower')){target=cyl(g,0,-.35,0,.055,.08,1.5,green);for(let i=0;i<6;i++){const a=i*Math.PI/3;const petal=ball(g,Math.cos(a)*.38,.65+Math.sin(a)*.38,0,.28,red);petal.scale.set(.7,1.35,.55);}ball(g,0,.65,.12,.18,gold);for(let i=0;i<4;i++){const leaf=ball(g,(i%2?1:-1)*.35,-.1-i*.16,0,.32,green);leaf.scale.set(1.6,.38,.55);}addLabel('FLOWER · REPRODUCTIVE PARTS',0,1.35,0);}
    else if(id.includes('photo')||id.includes('resp')){const leaf=ball(g,0,.1,0,.72,green);target=leaf;leaf.scale.set(1.7,.48,.35);rod(g,[-1,.1,.1],[1,.1,.1],.018,white);for(let i=0;i<5;i++){ball(g,-1+i*.5,.55,.2,.09,blue);line(g,[[-1+i*.5,.8,.2],[-.6+i*.5,.35,.2]],0xd9b66e);}addLabel(id.includes('photo')?'PHOTOSYNTHESIS · GAS EXCHANGE':'RESPIRATION · ENERGY FLOW',0,1.35,0);}
    else{const body=ball(g,0,.0,0,.55,white);target=body;body.scale.set(.75,1.25,.45);for(let i=0;i<6;i++){rod(g,[0,.45-i*.17,0],[Math.cos(i)*.85,.55-i*.17,.05],.035,steel);ball(g,Math.cos(i)*.85,.55-i*.17,.05,.08,coral);}addLabel(id.includes('mouth')?'INSECT MOUTHPARTS':id.includes('skeleton')?'SKELETAL STRUCTURE':id.includes('animal')?'ANIMAL FORM':'BIOLOGY SPECIMEN VIEW',0,1.35,0);}
  }else if(id.startsWith('ssc-hm-')){
    kind='mathematics-graph';board('MATHEMATICAL MODEL');const g=new THREE.Group();group.add(g);target=g;
    const pts=[];for(let i=0;i<=100;i++){const x=-2+i*.04;let y=id.includes('triangle')?Math.abs(x)*.65:id.includes('log')?Math.log(Math.max(.08,x+2.1))*.5:id.includes('trig')?Math.sin(x*2)*.7:id.includes('prob')?Math.exp(-x*x*.7)*.8:x*x*.18-.35;pts.push(new THREE.Vector3(x,y,.1));}target=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0x75e6c8}));g.add(target);for(let i=0;i<5;i++)ball(g,-1.5+i*.75,.15,.15,.075,red);addLabel('DRAG TO EXPLORE THE GRAPH',0,1.45,.15);
  }else if(id==='ssc-a-storage'||id==='ssc-a-silage'){
    kind='crop-storage';const g=new THREE.Group();group.add(g);target=g;for(let i=0;i<3;i++){cyl(g,-1.2+i*1.2,-.1,0,.42,.48,1.1,steel);cyl(g,-1.2+i*1.2,.48,0,.46,.46,.12,gold);ring(g,-1.2+i*1.2,.52,0,.45,.02,copper);}addLabel(id.includes('silage')?'SILAGE STORAGE':'GRAIN STORAGE',0,1.3,0);
  }else if(id==='ssc-a-seed'){
    kind='germination-tray';const g=new THREE.Group();group.add(g);target=g;box(g,0,-.65,0,4,.18,1.4,dark);for(let i=0;i<5;i++){const x=-1.6+i*.8;box(g,x,-.52,0,.55,.08,1,M(0x79583d,.05,.95));rod(g,[x,-.45,0],[x,.25,0],.035,green);ball(g,x,.3,0,.14,gold);ball(g,x+.16,.12,.05,.16,mint);}addLabel('SEED GERMINATION TRAY',0,1.2,0);
  }else if(id==='ssc-a-pond'){
    kind='aquaculture-pond';const g=new THREE.Group();group.add(g);target=g;box(g,0,-.6,0,4.2,.25,2, dark);box(g,0,-.43,.05,3.8,.06,1.7,blue);for(let i=0;i<5;i++){const fish=ball(g,-1.4+i*.7,-.2,(i%2?-.4:.4),.17,coral);fish.scale.set(1.6,.65,.6);}addLabel('AQUACULTURE POND',0,1.1,0);
  }else if(id==='ssc-a-feed'){
    kind='animal-feed';const g=new THREE.Group();group.add(g);target=g;box(g,0,-.65,0,3.8,.15,1.1,dark);for(let i=0;i<12;i++)ball(g,-1.5+(i%6)*.6,-.4+Math.floor(i/6)*.15,.1,.12,[gold,green,coral][i%3]);addLabel('ANIMAL FEED MIX',0,1.1,0);
  }else if(id==='ssc-a-medicinal'||id==='ssc-a-timber'||id==='ssc-a-broiler'||id==='ssc-a-lime'){
    kind='agriculture-specialty';const g=new THREE.Group();group.add(g);target=g;
    if(id.includes('timber')){cyl(g,0,-.2,0,.8,.8,.42,M(0x98623e,.08,.8),64);for(let i=0;i<5;i++)ring(g,0,-.2,.23,.18+i*.13,.018,i%2?gold:coral);addLabel('TIMBER GROWTH RINGS',0,1.25,0);}
    else if(id.includes('broiler')){box(g,0,-.65,0,4.2,.18,1.8,dark);for(let i=0;i<4;i++){const bird=ball(g,-1.3+i*.85,-.15,0,.28,white);bird.scale.set(1.2,.8,.8);ball(g,-1.2+i*.85,.02,.2,.12,gold);}addLabel('BROILER POULTRY HOUSE',0,1.2,0);}
    else if(id.includes('lime')){box(g,0,-.65,0,3.8,.35,1.2,M(0x79583d,.05,.95));for(let i=0;i<6;i++)ball(g,-1.3+i*.52,-.4,.1,.12,i<3?coral:mint);cyl(g,1.4,.05,0,.32,.32,.65,glass);addLabel('SOIL pH · LIMING MODEL',0,1.15,0);}
    else{box(g,0,-.7,0,4.2,.22,1.6,M(0x79583d,.05,.95));for(let i=0;i<5;i++){const x=-1.5+i*.75;rod(g,[x,-.6,0],[x,.4,0],.04,green);for(let j=0;j<3;j++)ball(g,x+(j%2?-.2:.2),j*.18,0,.16,mint);}addLabel('MEDICINAL HERB GARDEN',0,1.2,0);}
  }else if(id==='ssc-home-food'||id==='ssc-home-measure'){
    kind='home-science-model';const g=new THREE.Group();group.add(g);target=g;
    if(id==='ssc-home-food'){cyl(g,0,-.3,0,1.1,1.1,.12,white,64);for(let i=0;i<4;i++){const s=mesh(new THREE.CylinderGeometry(.5,.5,.07,24,1,false,i*Math.PI/2,Math.PI/2),[green,gold,coral,blue][i],g,0,-.2,.02);s.rotation.y=i*Math.PI/2;}addLabel('FOOD GROUPS · NUTRITION PLATE',0,1,0);}
    else{box(g,0,-.6,0,3.8,.12,1.5,dark);box(g,0,-.48,.05,2.8,.06,1,coral);for(let i=0;i<=20;i++)box(g,-1.3+i*.13,-.4,.58,.018,i%5===0?.2:.1,.025,gold);addLabel('FABRIC MEASUREMENT',0,1,0);}
  }else if(id.startsWith('ssc-a-')||id.startsWith('ssc-home-')){
    kind='agriculture-model';const g=new THREE.Group();group.add(g);target=g;
    box(g,0,-.75,0,4.8,.42,1.8,M(0x79583d,.05,.95));
    for(let i=0;i<7;i++){const x=(i-3)*.58;const stem=rod(g,[x,-.52,0],[x,.42,0],.045,green);if(i===3)target=stem;for(let j=0;j<3;j++){const leaf=ball(g,x+(j-1)*.18,.18+j*.12,0,.19,green);leaf.scale.set(1.7,.35,.55);leaf.rotation.z=(j-1)*.45;}ball(g,x,.55,0,.14,gold);}
    if(id.includes('pond')){const water=box(g,0,-.42,.55,3.5,.06,.5,blue);for(let i=0;i<8;i++)ball(g,-1.5+i*.42,-.25,.55,.07,green);}
    addLabel(id.includes('soil')?'SOIL PROFILE & LAYERS':id.includes('seed')?'SEED GERMINATION':id.includes('pond')?'AQUACULTURE POND':id.includes('feed')?'ANIMAL FEED MODEL':id.includes('food')?'FOOD & NUTRITION':'CROP GROWTH MODEL',0,1.35,0);
  }else{
    kind='interactive-model';const g=new THREE.Group();group.add(g);target=g;board(item.nameEn||'INTERACTIVE MODEL');
    for(let i=0;i<5;i++){const b=box(g,-1.5+i*.75,-.3,0,.42,.6,.32,i%2?blue:green);b.rotation.z=i*.12;}
  }
  active={kind,object:target||group};
  return active;
}
export function mountExperimentLab(item) {
  if(activeCleanup){activeCleanup();activeCleanup=null;}
  const host=$('#lab3d'); if(!host)return;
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
    if(apparatus?.kind==='cell'&&!tracking)apparatus.object.scale.setScalar(1+Math.sin(t*.0015)*.035);
    if(apparatus?.kind==='molecule'&&!tracking)apparatus.object.rotation.y=t*.0006;
    if(apparatus?.kind==='plant'&&!tracking)apparatus.object.rotation.z=Math.sin(t*.0005)*.08;
    if(apparatus?.kind==='precision-instrument'&&!tracking)apparatus.object.rotation.y=Math.sin(t*.00045)*.025;
    if(apparatus?.kind==='motion-apparatus'&&!tracking)apparatus.object.rotation.y=Math.sin(t*.00055)*.045;
    if(apparatus?.kind==='electrical-circuit'&&!tracking)apparatus.object.rotation.y=Math.sin(t*.0007)*.035;
    if(apparatus?.kind==='chemistry-glassware'&&!tracking)apparatus.object.rotation.y=Math.sin(t*.00035)*.035;
    if(apparatus?.kind==='biology-specimen'&&!tracking)apparatus.object.rotation.y=Math.sin(t*.00045)*.055;
    if(apparatus?.kind==='mathematics-graph'&&!tracking)apparatus.object.rotation.y=Math.sin(t*.0003)*.025;
    if(apparatus?.kind==='agriculture-model'&&!tracking)apparatus.object.rotation.z=Math.sin(t*.00065)*.018;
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
  const cleanup=()=>{if(cleaned)return;cleaned=true;disposed=true;cancelAnimationFrame(raf);ro.disconnect();stopCamera();renderer.dispose();renderer.domElement.remove();video.remove();if(host.dataset)delete host.dataset.mounted;};
  activeCleanup=cleanup;
  const pageObserver=new MutationObserver(()=>{if(!host.isConnected){cleanup();pageObserver.disconnect();if(activeCleanup===cleanup)activeCleanup=null;}});
  pageObserver.observe(document.body,{childList:true,subtree:true});
  window.addEventListener('beforeunload',()=>{cleanup();pageObserver.disconnect();},{once:true});
}
