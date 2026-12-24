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
  const line=(p,points,color=0x7ce6d0)=>{var g =new THREE.BufferGeometry().setFromPoints(points.map(v=>new THREE.Vector3(...v)));const o=new THREE.Line(g,new THREE.LineBasicMaterial({color}));p.add(o);return o;};
  const addLabel=(txt,x,y,z,color='#c9f8eb')=>{const s=label(txt,color);s.position.set(x,y,z);s.scale.set(1.45,.38,1);group.add(s);return s;};
  // No universal bench: each experiment is framed as its own apparatus, as in a real virtual lab.
  const stand=(x=-1.9)=>{box(group,x,-.42,0,.12,1.65,.12,steel);box(group,x,-1.22,0,.72,.12,.55,dark);box(group,x,.42,0,.72,.09,.55,steel);};
  const beaker=(p,x,y,z,h=.9,r=.28,liquid=blue)=>{var g =new THREE.Group();p.add(g);cyl(g,x,y,z,r*.9,r,h,glass,48);cyl(g,x,y-h*.34,z,r*.86,r*.86,.025,liquid,40);ring(g,x,y+h*.5,z,r,.025,steel);return g;};
  const flask=(p,x,y,z,mat=glass)=>{var g =new THREE.Group();p.add(g);cyl(g,x,y-.22,z,.33,.43,.52,mat,48);cyl(g,x,y+.2,z,.12,.12,.4,mat,32);ring(g,x,y+.41,z,.12,.018,steel);return g;};
  const board=(title)=>{box(group,0,.2,-.75,4.5,2.25,.12,dark);for(let i=0;i<9;i++)line(group,[[-2+i*.5,-.82,-.67],[-2+i*.5,1.2,-.67]],0x284b49);for(let i=0;i<5;i++)line(group,[[-2,-.75+i*.45,-.67],[2,-.75+i*.45,-.67]],0x284b49);addLabel(title,0,1.55,-.55);};
  let target=null,kind='apparatus',parts={};
  // Every catalogue ID gets a subject-specific apparatus, not a shared decorative primitive.
  if(id==='ssc-p-measure'){
    kind='vernier-calipers';
    var g =new THREE.Group();group.add(g);
    // Main beam, engraved scale, fixed jaw and a genuinely sliding vernier carriage.
    box(g,0,-.48,0,4.15,.17,.34,steel);
    box(g,0,-.365,.19,4.05,.035,.035,blue);
    for(let i=0;i<=40;i++){
      const x=-1.92+i*.096;
      box(g,x,-.31,.205,.012,i%5===0?.23:.115,.018,white);
      if(i%5===0)addLabel(String(i/2),x,-.13,.24,'#d8e8e2');
    }
    box(g,-1.78,-.01,0,.13,.88,.36,steel);
    box(g,-1.54,.38,0,.62,.13,.36,steel);
    box(g,-1.54,-.39,0,.62,.13,.36,steel);
    const slider=new THREE.Group();g.add(slider);
    box(slider,0,-.01,0,.14,.88,.36,steel);
    box(slider,-.24,.38,0,.62,.13,.36,steel);
    box(slider,-.24,-.39,0,.62,.13,.36,steel);
    box(slider,-.12,-.30,.205,1.02,.035,.035,gold);
    for(let i=0;i<=10;i++)box(slider,-.59+i*.094,-.245,.23,.012,.09,.018,i%5===0?gold:white);
    const sample=new THREE.Group();g.add(sample);
    const sampleBody=box(sample,0,0,.35,1,.52,.55,gold);
    box(sample,0,.27,.35,1,.025,.56,coral);
    const edge=box(sample,0,0,.64,1,.52,.018,white);
    const rulerGlow=box(g,-.15,-.49,.38,3.2,.012,.018,mint);
    target=slider;
    addLabel('SLIDE VERNIER CALIPER · 0.1 mm SCALE',0,1.12,0);
    parts={slider,sample,sampleBody,edge,fixedJawX:-1.54,beamStart:-1.54,beamSpan:3.0,rulerGlow};
   }else if(id==='hsc-p-vernier'){kind='hsc-vernier-cylinder';var g =new THREE.Group();group.add(g);target=g;const beam=box(g,0,-.48,0,4.15,.17,.34,steel);for(let i=0;i<=50;i++){const x=-1.9+i*.076;box(g,x,-.31,.205,.012,i%5===0?.22:.1,.018,white);}const fixedJaw=box(g,-1.62,-.01,0,.13,.88,.36,steel),slider=new THREE.Group();g.add(slider);box(slider,0,-.01,0,.13,.88,.36,steel);box(slider,-.22,.38,0,.56,.13,.36,steel);const cylinder=cyl(g,-.55,-.02,.28,.34,.34,.95,gold,64);cylinder.rotation.z=Math.PI/2;const rim=ring(g,-.55,-.02,.28,.34,.025,coral);rim.rotation.y=Math.PI/2;const sphere=ball(g,1.05,.1,.22,.28,blue);sphere.visible=false;const heightRod=rod(g,[1.05,-.6,.22],[1.05,.6,.22],.025,steel);parts={beam,fixedJaw,slider,cylinder,rim,sphere,heightRod};addLabel('VERNIER CALIPER · CYLINDER / SPHERE',0,1.12,0);
  }else if(id==='hsc-p-screw'){
    kind='micrometer-screw-gauge';
    var g =new THREE.Group();group.add(g);
    // C-frame with anvil, spindle, thimble and rotating graduated sleeve.
    const frame=new THREE.TorusGeometry(.78,.105,24,72,Math.PI*1.72);
    const c=mesh(frame,steel,g,-.62,.05,0);c.rotation.z=Math.PI/2;
    box(g,-.62,-.72,0,.22,.28,.34,steel);
    rod(g,[-.62,-.63,0],[.88,-.63,0],.065,steel);
    const spindle=cyl(g,.38,-.63,0,.075,.075,.92,gold,40);spindle.rotation.z=Math.PI/2;
    const sleeve=cyl(g,.02,-.63,0,.19,.19,.42,blue,48);sleeve.rotation.z=Math.PI/2;
    const thimble=cyl(g,.82,-.63,0,.28,.28,.48,copper,48);thimble.rotation.z=Math.PI/2;
    for(let i=0;i<30;i++){const a=i*Math.PI*2/30;const tick=box(g,.82+Math.cos(a)*.285,-.63+Math.sin(a)*.285,.02,.035,.012,.018,white);tick.rotation.z=a;}
    const anvil=box(g,-.08,-.63,0,.12,.36,.32,steel);
    const object=ball(g,.12,-.63,.12,.16,gold);
    target=thimble;
    addLabel('MICROMETER SCREW GAUGE',0,1.15,0);
    parts={spindle,sleeve,thimble,object,anvil};
  }else if(id==='hsc-p-spherometer'){
    kind='spherometer';
    var g =new THREE.Group();group.add(g);
    const plate=cyl(g,0,-.35,0,1.05,1.05,.13,steel,64);
    ring(g,0,-.27,0,.92,.035,copper);
    for(let i=0;i<3;i++){const a=i*Math.PI*2/3;rod(g,[Math.cos(a)*.72,-.27,Math.sin(a)*.72],[Math.cos(a)*.72,-.78,Math.sin(a)*.72],.055,steel);ball(g,Math.cos(a)*.72,-.8,Math.sin(a)*.72,.1,gold);}
    const screw=cyl(g,0,.18,0,.11,.11,.9,copper,40);
    for(let i=0;i<50;i++){const a=i*Math.PI*2/50;box(g,Math.cos(a)*.22,.25,Math.sin(a)*.22,.025,.025,.025,white);}
    const knob=ring(g,0,.58,0,.22,.055,gold);
    const sphere=mesh(new THREE.SphereGeometry(.62,48,32),glass,g,0,-.05,0);sphere.scale.y=.72;
    target=screw;addLabel('SPHEROMETER · SPHERICAL SURFACE',0,1.22,0);
    parts={screw,knob,sphere,plate};
  }else if(id==='ssc-p-power'){
    kind='mechanical-power';var g =new THREE.Group();group.add(g);target=g;stand(-1.45);ring(g,-1.45,.45,0,.22,.04,gold);rod(g,[-1.45,.4,0],[.7,.4,0],.045,steel);ball(g,.7,.4,0,.13,copper);rod(g,[.7,.4,0],[.7,-.55,0],.025,steel);target=box(g,.7,-.82,0,.48,.48,.48,blue);parts={load:target};label('WORK · FORCE · POWER',0,1.25,0);
  }else if(id==='ssc-p-speed'||id==='hsc-p-pendulum'||id==='hsc-p-spring'||id==='hsc-p-young'){
    kind='motion-apparatus';var g =new THREE.Group();group.add(g);target=g;
    if(id.includes('pendulum')){stand(-1.5);const pivot=new THREE.Group();pivot.position.set(-1.5,.4,0);g.add(pivot);const pendulumRod=rod(pivot,[0,0,0],[1.4,-.95,0],.025,copper);const bob=ball(pivot,1.4,-.95,0,.24,blue);ring(g,-1.5,.43,0,.12,.025,gold);target=pivot;parts={pivot,pendulumRod,bob};addLabel('PENDULUM · OSCILLATION',0,1.15,0);}
    else if(id.includes('spring')){stand(-1.5);const coil=new THREE.Group();g.add(coil);const pts=[];for(let i=0;i<=180;i++){const a=i/180*Math.PI*2*9;pts.push(new THREE.Vector3(-.3+Math.cos(a)*.15,.18-i/180*1.08,Math.sin(a)*.15));}const spring=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),180,.027,10,false),copper);coil.add(spring);const load=box(g,-.3,-1.05,0,.5,.3,.42,blue);target=load;parts={coil,spring,load};addLabel('SPRING · LOAD & EXTENSION',0,1.15,0);}
    else if(id.includes('young')){stand(-1.6);stand(1.6);box(g,0,.48,0,2.9,.08,.18,steel);const wire=rod(g,[-.25,.42,0],[-.25,-.72,0],.035,copper),load=box(g,-.25,-.86,0,.3,.2,.3,gold),pointer=rod(g,[.25,.42,0],[.25,-.45,0],.018,blue);target=wire;parts={wire,load,pointer};addLabel('YOUNG MODULUS · ELASTIC EXTENSION',0,1.15,0);}
    else{box(g,0,-.65,0,4,.12,.55,steel).rotation.z=-.12;const cart=box(g,-1,.0,0,.72,.35,.5,blue);const wheels=[];for(let i=0;i<4;i++){const wheel=cyl(g,-1.25+(i%2)*.5,-.22,((i>>1)-.5)*.42,.13,.13,.08,dark);wheel.rotation.x=Math.PI/2;wheels.push(wheel);}target=cart;parts={cart,wheels};addLabel('INCLINED TRACK · MOTION',0,1.15,0);}
  }else if(id.startsWith('hsc-p-ohm')||id.startsWith('hsc-p-meterbridge')||id.startsWith('hsc-p-pot')||id.startsWith('hsc-p-diode')||id.startsWith('hsc-p-logic')){
    var g =new THREE.Group();group.add(g);target=g;box(g,0,-.78,0,4.5,.13,1.25,dark);
    if(id.startsWith('hsc-p-ohm')){kind='ohms-law-circuit';line(g,[[-1.7,-.1,.05],[-1.7,.45,.05],[1.7,.45,.05],[1.7,-.1,.05],[-1.7,-.1,.05]],0xd8a45f);const resistors=[];for(let i=0;i<3;i++){resistors.push(cyl(g,-1+i,.05,.05,.14,.14,.28,i===1?red:steel));ring(g,-1+i,.22,.05,.13,.025,copper);}target=box(g,0,.55,0,.7,.34,.45,blue);parts={resistors,meter:target};addLabel('OHM’S LAW · RESISTOR & METERS',0,1.2,0);}
    else if(id.startsWith('hsc-p-meterbridge')){kind='meter-bridge';box(g,0,-.15,0,3.8,.12,.4,copper);for(let i=0;i<=20;i++)box(g,-1.8+i*.18,-.04,.22,.018,i%5===0?.2:.1,.025,white);rod(g,[-1.7,.05,0],[-1.7,.7,0],.04,steel);rod(g,[1.7,.05,0],[1.7,.7,0],.04,steel);const bridgeWire=rod(g,[-1.65,-.02,.08],[1.65,-.02,.08],.018,copper);target=ball(g,0,.45,0,.1,gold);parts={balance:target,bridgeWire};addLabel('METER BRIDGE · BALANCE POINT',0,1.2,0);}
    else if(id.startsWith('hsc-p-pot')){kind='potentiometer';box(g,0,-.2,0,3.6,.18,.65,steel);rod(g,[-1.5,.05,0],[1.5,.05,0],.035,copper);for(let i=0;i<9;i++)box(g,-1.4+i*.35,.16,0,.018,.18,.05,white);rod(g,[0,.18,0],[.25,.75,0],.04,gold);target=ball(g,.25,.75,0,.12,blue);const second=ball(g,-.3,.75,.08,.1,coral);parts={slider:target,second};addLabel('POTENTIOMETER · POTENTIAL GRADIENT',0,1.2,0);}
    else if(id.startsWith('hsc-p-diode')){kind='diode-characteristics';line(g,[[-1.6,0,.1],[1.6,0,.1]],0xd8a45f);const diode=box(g,-.25,0,.1,.55,.55,.16,blue);line(g,[[-.5,-.32,.1],[.5,.32,.1]],0xe88778);const indicators=[];for(let i=0;i<4;i++)indicators.push(ball(g,-1.2+i*.8,-.45,.12,.07,gold));target=box(g,.95,.45,.1,.38,.3,.2,red);parts={diode,indicators,output:target};addLabel('DIODE · BIAS MODEL',0,1.2,0);}
    else{kind='logic-gates';const gates=[];for(let i=0;i<3;i++){const x=-1.2+i*1.2;gates.push(box(g,x,0,.1,.7,.62,.18,blue));addLabel(['AND','OR','NAND'][i],x,-.08,.22);}line(g,[[-1.8,.55,.1],[-.9,.55,.1]],0x75e6c8);line(g,[[.1,.55,.1],[.9,.55,.1]],0x75e6c8);target=ball(g,1.7,.55,.1,.1,gold);parts={gates,output:target};addLabel('LOGIC GATES · INPUT & OUTPUT',0,1.2,0);}
  }else if(id.startsWith('hsc-p-lens')){
    kind='optics';var g =new THREE.Group();group.add(g);target=g;
    box(g,0,-.95,0,4.7,.12,.5,dark);for(let i=0;i<7;i++)box(g,-2+i*.65,-.85,0,.012,.13,.025,white);
    const lens=mesh(new THREE.SphereGeometry(.68,48,32),glass,g,0,.0,0);target=lens;lens.scale.set(.28,1.05,.7);
    const rays=[];for(let i=-2;i<=2;i++)rays.push(line(g,[[-2.1,i*.24,.1],[0,i*.24,.1],[2.1,i*.32,.1]],0xffd16d));
    const object=box(g,-1.8,.05,0,.12,1.15,.4,red),image=box(g,1.8,.05,0,.12,1.15,.4,blue);parts={lens,object,image,rays};addLabel('CONVEX LENS · RAY DIAGRAM',0,1.15,0);
  }else if(id==='hsc-c-acid'){
    kind='titration-apparatus';var g =new THREE.Group();group.add(g);target=g;stand(-1.45);box(g,-1.45,.58,0,.8,.08,.12,steel);cyl(g,-.85,0,0,.075,.075,1.55,glass);ring(g,-.85,.78,0,.09,.02,steel);rod(g,[-.85,-.8,0],[-.85,-1.12,0],.025,glass);const flask=mesh(new THREE.ConeGeometry(.43,.72,40),glass,g,.55,-.72,0);flask.rotation.z=Math.PI;const liquid=mesh(new THREE.ConeGeometry(.32,.45,32),blue,g,.55,-.76,.02);liquid.rotation.z=Math.PI;parts={flask,liquid};addLabel('ACID BASE TITRATION',0,1.25,0);
   }else if(id==='ssc-c-molar'){kind='molar-solution-apparatus';var g =new THREE.Group();group.add(g);target=g;const balance=box(g,-1.25,-.93,0,1.05,.12,.72,steel),powder=ball(g,-1.25,-.35,.12,.17,gold),measuringCylinder=cyl(g,-.05,-.1,0,.19,.19,1.05,glass);ring(g,-.05,.44,0,.2,.02,steel);const flask=mesh(new THREE.SphereGeometry(.43,32,24),glass,g,1.2,-.22,0);flask.scale.set(1,.92,.8);const liquid=cyl(g,1.2,-.48,.02,.31,.31,.12,blue),neck=cyl(g,1.2,.28,0,.11,.11,.55,glass),stopper=mesh(new THREE.ConeGeometry(.13,.2,24),gold,g,1.2,.62,0);parts={balance,powder,measuringCylinder,flask,liquid,neck,stopper};addLabel('MOLAR SOLUTION · MASS / VOLUME / FLASK',0,1.25,0);
   }else if(id==='hsc-c-standard'||id==='hsc-c-oxalic'){kind='solution-preparation';var g =new THREE.Group();group.add(g);target=g;box(g,-1,-.8,0,1.2,.12,.8,dark);cyl(g,-1,-.5,0,.34,.34,.12,steel);const f=mesh(new THREE.SphereGeometry(.46,32,24),glass,g,.1,-.1,0);f.scale.set(1,.9,.7);const liquid=cyl(g,.1,-.34,.02,.34,.34,.22,blue);cyl(g,.1,.48,0,.1,.1,.62,glass);ring(g,.1,.8,0,.11,.02,steel);cyl(g,1.3,-.1,0,.2,.2,1.1,glass);parts={liquid,flask:f};addLabel('VOLUMETRIC FLASK · STANDARD SOLUTION',0,1.25,0);
    kind='solution-preparation';var g2 =new THREE.Group();group.add(g2);target=g2;box(g2,-1,-.8,0,1.2,.12,.8,dark);cyl(g2,-1,-.5,0,.34,.34,.12,steel);const f2=mesh(new THREE.SphereGeometry(.46,32,24),glass,g2,.1,-.1,0);f2.scale.set(1,.9,.7);const liquid2=cyl(g2,.1,-.34,.02,.34,.34,.22,blue);cyl(g2,.1,.48,0,.1,.1,.62,glass);ring(g2,.1,.8,0,.11,.02,steel);cyl(g2,1.3,-.1,0,.2,.2,1.1,glass);parts={liquid:liquid2,flask:f2};addLabel('VOLUMETRIC FLASK · STANDARD SOLUTION',0,1.25,0);
  }else if(id==='hsc-c-redox'){
    kind='redox-cell';var g =new THREE.Group();group.add(g);target=g;beaker(g,-1,-.1,0,1,.38,blue);beaker(g,1,-.1,0,1,.38,green);rod(g,[-1,.3,0],[-1,1,0],.07,copper);rod(g,[1,.3,0],[1,1,0],.07,steel);line(g,[[-1,1,0],[-.4,1.3,0],[.4,1.3,0],[1,1,0]],0xd9b66e);const electrons=[];for(let i=0;i<6;i++)electrons.push(ball(g,-.85+i*.3,1.12,.08,.045,gold));parts={electrons};addLabel('REDOX · ELECTRON TRANSFER CELL',0,1.55,0);
  }else if(id==='hsc-c-cation'||id==='hsc-c-anion'){
    kind='ion-identification';var g =new THREE.Group();group.add(g);target=g;const tubes=[];for(let i=0;i<4;i++){const x=-1.5+i;const tube=cyl(g,x,-.1,0,.22,.22,.95,glass);const sample=cyl(g,x,-.4,0,.18,.18,.08,[blue,green,coral,gold][i]);ring(g,x,.38,0,.22,.02,steel);tubes.push({tube,sample});}parts={tubes};addLabel(id.includes('cation')?'CATION IDENTIFICATION':'ANION IDENTIFICATION',0,1.15,0);
  }else if(id==='hsc-c-flame'){
    kind='flame-spectrum';var g =new THREE.Group();group.add(g);target=g;cyl(g,0,-.65,0,.4,.45,.3,dark);cyl(g,0,-.4,0,.15,.15,.25,steel);const flame=mesh(new THREE.ConeGeometry(.32,1.1,32),coral,g,0,.2,0);const spectrum=[];for(let i=0;i<5;i++)spectrum.push(line(g,[[.6+i*.18,-.3,0],[.6+i*.18,.55,0]],0xd9b66e));parts={flame,spectrum};addLabel('FLAME TEST · COLOUR MODEL',0,1.25,0);
  }else if(id==='ssc-c-gas'){
    kind='gas-reaction-model';var g =new THREE.Group();group.add(g);target=g;const reactionFlask=flask(g,-1,.05,0);rod(g,[-1,.43,0],[-1,.95,0],.06,glass);rod(g,[-1,.95,0],[.7,.95,0],.05,glass);const collectorBeaker=beaker(g,1,-.12,0,.95,.36,blue);const bubbles=[];for(let i=0;i<10;i++)bubbles.push(ball(g,-.6+(i%4)*.22,.4+Math.floor(i/4)*.18,.18,.05,white));const reagent=ball(g,-1.55,-.42,.22,.16,gold);parts={bubbles,reactionFlask,collectorBeaker,reagent};addLabel('CARBONATE REACTION · GAS VOLUME MODEL',0,1.35,0);
  }else if(id==='ssc-c-crystal'||id==='hsc-c-crystal'){
    kind='crystal-lattice';var g =new THREE.Group();group.add(g);target=g;const lattice=[];for(let x=0;x<4;x++)for(let y=0;y<3;y++)lattice.push(ball(g,-1.05+x*.7,-.35+y*.45,0,.15,(x+y)%2?blue:mint));const crystal=mesh(new THREE.OctahedronGeometry(.55),gold,g,0,.55,.12);target=crystal;const solutionBeaker=beaker(g,1.25,-.25,.15,.95,.34,blue);const coolingBath=box(g,1.25,-.82,.25,1.2,.12,.8,dark);parts={crystal,lattice,solutionBeaker,coolingBath};addLabel('CRYSTAL LATTICE · SOLUBILITY MODEL',0,1.35,0);
   }else if(id==='ssc-c-conduct'){kind='conductivity-test';var g =new THREE.Group();group.add(g);target=g;const ions=[],electrodes=[],beakers=[];for(let i=0;i<2;i++){const x=i?1:-1;beakers.push(beaker(g,x,-.12,0,1.05,.4,i?green:blue));electrodes.push(rod(g,[x-.13,.2,0],[x-.13,.85,0],.045,copper),rod(g,[x+.13,.2,0],[x+.13,.85,0],.045,steel));for(let j=0;j<6;j++)ions.push(ball(g,x-.18+(j%3)*.18,-.2+Math.floor(j/3)*.25,.2,.055,j%2?gold:white));}line(g,[[-1,1,0],[-.55,1.3,0],[.55,1.3,0],[1,1,0]],0xd9b66e);const bulb=ball(g,0,1.3,.08,.2,gold);ring(g,0,1.3,.08,.25,.025,copper);parts={ions,electrodes,beakers,bulb};addLabel('IONIC / COVALENT · ELECTROLYTE & BULB',0,1.7,0);
    kind='conductivity-test';var g2 =new THREE.Group();group.add(g2);target=g2;const ions2=[];for(let i=0;i<2;i++){const x=i?1:-1;beaker(g2,x,-.12,0,1.05,.4,i?green:blue);rod(g2,[x-.13,.2,0],[x-.13,.85,0],.035,copper);rod(g2,[x+.13,.2,0],[x+.13,.85,0],.035,copper);for(let j=0;j<6;j++)ions2.push(ball(g2,x-.18+(j%3)*.18,-.2+Math.floor(j/3)*.25,.2,.045,j%2?gold:white));}line(g2,[[-1,1,0],[0,1.35,0],[1,1,0]],0xd9b66e);parts={ions:ions2};addLabel('IONIC CONDUCTIVITY · ELECTRODES',0,1.6,0);
   }else if(id==='ssc-c-hydrate'){kind='hydrate-crystal-model';var g =new THREE.Group();group.add(g);target=g;const crystal=mesh(new THREE.OctahedronGeometry(.48),blue,g,-.85,-.05,0),dish=cyl(g,-.85,-.55,0,.52,.52,.28,steel),heater=box(g,-.85,-.9,.05,.9,.12,.65,dark),crucible=cyl(g,.8,-.42,0,.34,.34,.35,glass);ring(g,.8,-.22,0,.34,.02,gold);const water=[],vapour=[];for(let i=0;i<5;i++){water.push(ball(g,.45+i*.17,.05+(i%2)*.12,0,.055,white));vapour.push(ball(g,.8,-.05+i*.16,.08,.045,white));vapour[i].visible=false;}parts={crystal,dish,heater,crucible,water,vapour};addLabel('HYDRATE · CRYSTAL WATER MODEL',0,1.2,0);
    kind='hydrate-crystal-model';var g2 =new THREE.Group();group.add(g2);target=g2;cyl(g2,-.85,-.55,0,.52,.52,.28,steel);const crystal2=mesh(new THREE.OctahedronGeometry(.48),blue,g2,-.85,-.05,0);box(g2,.8,-.72,0,1.35,.12,.8,dark);cyl(g2,.8,-.42,0,.34,.34,.35,glass);ring(g2,.8,-.22,0,.34,.02,gold);const water2=[];for(let i=0;i<5;i++)water2.push(ball(g2,.45+i*.17,.05+(i%2)*.12,0,.055,white));parts={crystal:crystal2,water:water2};addLabel('WATER OF CRYSTALLIZATION MODEL',0,1.15,0);
  }else if(id==='hsc-c-calorimetry'){
    kind='calorimeter';var g =new THREE.Group();group.add(g);target=g;cyl(g,0,-.2,0,.62,.62,1.05,steel);cyl(g,0,-.03,0,.48,.48,.72,glass);const liquid=cyl(g,0,-.22,0,.43,.43,.035,red);rod(g,[.35,.05,0],[.35,1,0],.025,steel);const thermometer=ball(g,.35,1,0,.09,gold);parts={liquid,thermometer};addLabel('CALORIMETRY · INSULATED CUP',0,1.35,0);
  }else if(id==='hsc-c-functional'){
    kind='organic-functional-groups';var g =new THREE.Group();group.add(g);target=g;line(g,[[-1,0,0],[-.35,.45,0],[.35,0,0],[1,.45,0]],0xd9b66e);const atoms=[];for(const [x,y,col] of [[-1,0,coral],[-.35,.45,blue],[.35,0,green],[1,.45,gold]])atoms.push(ball(g,x,y,0,.24,col));for(let i=0;i<3;i++)rod(g,[.35+i*.08,0,.05],[.35+i*.08,-.55,.05],.025,white);parts={atoms};addLabel('ORGANIC MOLECULE · FUNCTIONAL GROUPS',0,1.25,0);
  }else if(id.startsWith('ssc-c-')||id.startsWith('hsc-c-')){
    kind='chemistry-glassware';var g =new THREE.Group();group.add(g);target=g;
    if(id.includes('crystal')){for(let i=0;i<3;i++){const crystal=mesh(new THREE.OctahedronGeometry(.38+i*.06),i===1?blue:mint,g,-1.2+i*1.2,-.2,0);if(i===1)target=crystal;crystal.rotation.set(.3*i,.4*i,.2);}beaker(g,0,-.1,.1,1.05,.42,blue);addLabel('CRYSTAL STRUCTURE & GROWTH',0,1.25,0);}
    else if(id.includes('gas')||id.includes('carbonate')){target=flask(g,-.75,.1,0);rod(g,[-.75,.42,0],[-.75,.9,0],.07,glass);rod(g,[-.75,.9,0],[.65,.9,0],.055,glass);beaker(g,.95,-.1,0,.85,.34,blue);for(let i=0;i<8;i++)ball(g,-.55+(i%4)*.18,.35+Math.floor(i/4)*.22,.2,.055,white);addLabel('GAS COLLECTION · VIRTUAL MODEL',0,1.35,0);}
    else if(id.includes('conduct')){target=beaker(g,-1,-.1,0,1,.36,blue);beaker(g,1,-.1,0,1,.36,green);rod(g,[-1,.45,0],[-1,1,0],.025,copper);rod(g,[1,.45,0],[1,1,0],.025,copper);line(g,[[-1,1,0],[0,1.25,0],[1,1,0]],0xd9b66e);ball(g,0,1.25,0,.14,gold);addLabel('ELECTROLYTIC CONDUCTIVITY',0,1.55,0);}
    else if(id.includes('calorimetry')||id.includes('hydrate')){cyl(g,0,-.05,0,.58,.58,.95,steel);cyl(g,0,.2,0,.47,.47,.48,glass);target=beaker(g,0,.05,.05,.5,.35,red);rod(g,[.55,.2,0],[.55,.9,0],.025,steel);addLabel('CALORIMETER · TEMPERATURE',0,1.25,0);}
    else{target=flask(g,-1,.05,0);beaker(g,.1,-.05,0,1.05,.38,blue);cyl(g,1.35,-.38,0,.36,.36,.22,gold);ring(g,1.35,-.25,0,.37,.03,steel);addLabel(id.includes('acid')?'ACID–BASE TITRATION':id.includes('redox')?'REDOX REACTION MODEL':id.includes('oxalic')?'STANDARD SOLUTION':id.includes('cation')||id.includes('anion')?'ION IDENTIFICATION':id.includes('flame')?'FLAME TEST MODEL':'CHEMISTRY PRACTICAL',0,1.35,0);}
  }else if(id==='hsc-b-anaerobic'){
    kind='fermentation-vessel';var g =new THREE.Group();group.add(g);target=g;beaker(g,-.3,-.1,0,1.2,.45,green);cyl(g,-.3,.55,0,.12,.12,.4,glass);rod(g,[-.3,.8,0],[-.3,1.05,0],.06,glass);rod(g,[-.3,1.05,0],[.9,1.05,0],.06,glass);const bubbles=[];for(let i=0;i<8;i++)bubbles.push(ball(g,-.6+(i%4)*.2,.1+Math.floor(i/4)*.25,.18,.05,white));parts={bubbles};addLabel('ANAEROBIC FERMENTATION',0,1.4,0);
  }else if(id==='hsc-b-ts'){
    kind='plant-stem-cross-section';var g =new THREE.Group();group.add(g);target=g;const sections=[];for(let side=0;side<2;side++){const x=side?1:-1;const disc=cyl(g,x,-.1,0,.62,.62,.16,green,64);ring(g,x,-.01,0,.58,.035,gold);const bundles=[];for(let i=0;i<8;i++){const a=i*Math.PI/4,r=side?.42:.32;bundles.push(ball(g,x+Math.cos(a)*r,.02,Math.sin(a)*r,.09,side?coral:blue));}sections.push({disc,bundles});}parts={sections};addLabel('DICOT · RING / MONOCOT · SCATTERED BUNDLES',0,1.15,0);
  }else if(id==='hsc-b-histology'){
    kind='histology-microscope-slide';var g =new THREE.Group();group.add(g);target=g;box(g,0,-.65,0,2.8,.12,1.6,dark);box(g,0,-.53,.05,2.2,.04,1.1,glass);const cells=[];for(let i=0;i<30;i++)cells.push(ball(g,((i%6)-2.5)*.28,(Math.floor(i/6)-2)*.16,.18,.1,i%2?coral:mint));cyl(g,0,.15,0,.4,.4,.2,steel);parts={cells};addLabel('BLOOD CELLS & MUSCLE TISSUE · SLIDE',0,1.15,0);
  }else if(id==='hsc-b-skeleton'){
    kind='skeleton-model';var g =new THREE.Group();group.add(g);target=g;const bones=[];bones.push(ball(g,0,.95,0,.28,white));bones.push(rod(g,[0,.65,0],[0,-.55,0],.08,white));for(let i=0;i<6;i++){const y=.45-i*.17;bones.push(rod(g,[-.08,y,0],[-.6,y-.1,0],.035,steel));bones.push(rod(g,[.08,y,0],[.6,y-.1,0],.035,steel));}bones.push(rod(g,[0,-.5,0],[-.4,-1.25,0],.06,white));bones.push(rod(g,[0,-.5,0],[.4,-1.25,0],.06,white));parts={bones};addLabel('SKELETAL SYSTEM',0,1.3,0);
  }else if(id==='hsc-b-mouthparts'){
    kind='insect-mouthparts';var g =new THREE.Group();group.add(g);target=g;const head=ball(g,0,.2,0,.55,gold),structures=[];for(let i=0;i<5;i++)structures.push(rod(g,[-.2+i*.1,-.1,.3],[-.65+i*.32,-.8,.4],.055,steel));parts={head,structures};addLabel('INSECT MOUTHPARTS',0,1.2,0);
  }else if(id==='hsc-b-specimens'){
    kind='specimen-tray';var g =new THREE.Group();group.add(g);target=g;box(g,0,-.65,0,4.2,.15,1.5,dark);const specimens=[];for(let i=0;i<4;i++){box(g,-1.5+i,-.52,0,.78,.05,1.1,steel);const specimen=ball(g,-1.5+i,-.1,0,.27,[mint,coral,gold,blue][i]);specimen.scale.set(1.1,.7,.8);specimens.push(specimen);}parts={specimens};addLabel('BIOLOGICAL SPECIMEN TRAY',0,1.1,0);
   }else if(id==='ssc-b-cell'){kind='plant-animal-cell';var g =new THREE.Group();group.add(g);target=g;const cell=ball(g,-.85,0,0,.78,green);cell.scale.set(1.35,.78,.58);const cellWall=ring(g,-.85,0,0,.93,.065,gold),membrane=ring(g,-.85,0,0,.83,.035,mint),nucleus=ball(g,-.85,.02,.18,.24,blue),vacuole=ball(g,-1.02,-.2,.13,.25,blue),animalCell=ball(g,.65,0,0,.65,coral);animalCell.scale.set(1.2,.9,.62);const animalMembrane=ring(g,.65,0,0,.72,.035,mint),organelles=[];for(let i=0;i<3;i++)organelles.push(ball(g,.25+i*.38,.1,.12,.12,[gold,coral,mint][i]));parts={cell,cellWall,membrane,nucleus,vacuole,animalCell,animalMembrane,organelles};addLabel('PLANT CELL / ANIMAL CELL · ORGANELLES',0,1.3,0);
   }else if(id==='ssc-b-photo'||id==='hsc-b-photo'){kind='photosynthesis-leaf';var g =new THREE.Group();group.add(g);target=g;const leaf=ball(g,0,0,0,.78,green);leaf.scale.set(1.8,.52,.35);rod(g,[-1.3,0,.12],[1.3,0,.12],.025,white);const lamp=ball(g,-1.55,.95,.15,.22,gold),lampStand=rod(g,[-1.55,.65,.15],[-1.55,.15,.15],.035,steel),lightRays=[];for(let i=0;i<5;i++){const x=-1.15+i*.48;lightRays.push(line(g,[[-1.35,.8,.12],[x,.25,.12]],0xd9b66e));}const oxygen=[],co2=[];for(let i=0;i<5;i++){const x=-1+i*.5;oxygen.push(ball(g,x,.7,.18,.09,blue));line(g,[[x,.58,.18],[x*.75,.25,.18]],0xd9b66e);co2.push(ball(g,x,-.58,.18,.07,white));}parts={leaf,lamp,lampStand,lightRays,oxygen,co2};addLabel('PHOTOSYNTHESIS · LIGHT / CHLOROPHYLL / O₂',0,1.4,0);
   }else if(id==='ssc-b-resp'){kind='respiration-energy';var g =new THREE.Group();group.add(g);target=g;const mito=mesh(new THREE.SphereGeometry(.55,40,28),coral,g,0,.05,0);mito.scale.set(1.55,.7,.6);ring(g,0,.05,.08,.62,.04,gold);const energy=[],atp=[];for(let i=0;i<5;i++){energy.push(ball(g,-1.2+i*.6,.8,.15,.09,blue));energy[i].visible=false;}for(let i=0;i<4;i++){atp.push(ball(g,-.9+i*.6,-.65,.12,.11,gold));atp[i].visible=false;}parts={mito,energy,atp};addLabel('CELLULAR RESPIRATION · ATP ENERGY',0,1.35,0);
  }else if(id==='ssc-b-flower'||id==='hsc-b-flower'){
    kind='flower-anatomy';var g =new THREE.Group();group.add(g);target=g;rod(g,[0,-1,0],[0,.45,0],.06,green);const petals=[],sepals=[],stamens=[],carpels=[];for(let i=0;i<6;i++){const a=i*Math.PI/3;const p=ball(g,Math.cos(a)*.48,.58+Math.sin(a)*.48,0,.27,coral);p.scale.set(.75,1.35,.55);petals.push(p);const sepal=ball(g,Math.cos(a)*.35,.38+Math.sin(a)*.35,-.12,.16,green);sepal.scale.set(.65,1.3,.5);sepals.push(sepal);}parts={petals,sepals,stamens,carpels};cyl(g,0,.68,0,.09,.09,.62,gold);for(let i=0;i<6;i++){const a=i*Math.PI/3;stamens.push(rod(g,[Math.cos(a)*.2,.55+Math.sin(a)*.2,.05],[Math.cos(a)*.35,.95+Math.sin(a)*.2,.05],.025,steel));}for(let i=0;i<2;i++)carpels.push(rod(g,[0,.72,.1],[0,1.25+i*.08,.1],.045,coral));addLabel('FLOWER · REPRODUCTIVE PARTS',0,1.45,0);
  }else if(id==='hsc-b-mitosis'){
    kind='onion-root-tip-mitosis-microscope';
    const g=new THREE.Group();group.add(g);target=g;
    // Premium microscope, glass slide and four individually modelled onion root-tip cells.
    const microscope=new THREE.Group();g.add(microscope);
    const base=box(microscope,-1.72,-1.05,-.12,1.35,.16,.82,dark);
    const foot=box(microscope,-1.72,-.92,-.12,.72,.12,.62,steel);
    const arm=rod(microscope,[-1.72,-.9,-.12],[-1.72,.72,-.12],.11,steel);
    const head=cyl(microscope,-1.72,.72,-.12,.24,.24,.72,steel,48);head.rotation.z=Math.PI/2;
    const eyepiece=cyl(microscope,-1.34,.72,-.12,.13,.13,.46,dark,40);eyepiece.rotation.z=Math.PI/2;
    const objective=cyl(microscope,-1.72,.12,.14,.09,.09,.54,gold,40);
    const stage=box(g,.35,-.82,-.15,3.25,.13,1.1,steel);
    const slide=box(g,.35,-.72,.08,3.05,.035,.78,glass);
    const rootStrip=box(g,.35,-.685,.08,2.78,.018,.55,M(0xe9b9a4,.08,.6));
    const cells=[],nuclei=[],chromosomes=[],cellPlates=[];
    const stageNames=['PROPHASE','METAPHASE','ANAPHASE','TELOPHASE'];
    const xs=[-1.0,-.12,.76,1.64];
    for(let i=0;i<4;i++){
      const cellGroup=new THREE.Group();g.add(cellGroup);cellGroup.position.set(xs[i],.12,.28);cells.push(cellGroup);
      const membrane=ball(cellGroup,0,0,0,.34, M(0xe8a9a0,.05,.55,true,.24));membrane.scale.set(1.08,1.25,.58);
      ring(cellGroup,0,0,.02,.34,.018,coral).scale.set(1,1.18,.72);
      const nucleus=ball(cellGroup,0,0,.13,.18,M(0x7e8fe2,.1,.42,.21112));nucleus.scale.set(.9,1.05,.58);nuclei.push(nucleus);
      const chromosomeSet=[];
      const xChrom=(parent,x,y,z,scale=1,mat=gold)=>{const q=new THREE.Group();parent.add(q);q.position.set(x,y,z);rod(q,[-.07*scale,-.12*scale,0],[.07*scale,.12*scale,0],.024*scale,mat);rod(q,[.07*scale,-.12*scale,0],[-.07*scale,.12*scale,0],.024*scale,mat);ball(q,0,0,.012,.035*scale,coral);return q;};
      if(i===0){
        nucleus.material=M(0x6572bb,.12,.4,.15152);
        for(let j=0;j<5;j++)chromosomeSet.push(xChrom(cellGroup,Math.cos(j*1.25)*.1,Math.sin(j*1.25)*.13,.22,.9,j%2?gold:coral));
      }else if(i===1){
        nucleus.scale.set(1.02,1.12,.6);
        for(let j=0;j<5;j++)chromosomeSet.push(xChrom(cellGroup,0,-.22+j*.11,.24,.92,j%2?gold:coral));
        const equator=line(cellGroup,[[-.24,0,.29],[.24,0,.29]],0x79e8d0);equator.userData.stageGuide=true;
      }else if(i===2){
        for(let j=0;j<4;j++){
          const left=rod(cellGroup,[-.2,-.2+j*.12,.24],[-.08,-.13+j*.12,.24],.027,gold);
          const right=rod(cellGroup,[.2,.2-j*.12,.24],[.08,.13-j*.12,.24],.027,coral);
          chromosomeSet.push(left,right);
        }
        nucleus.visible=false;
      }else{
        nucleus.visible=false;
        const n1=ball(cellGroup,-.14,0,.17,.13,blue),n2=ball(cellGroup,.14,0,.17,.13,blue);
        for(const n of [n1,n2]){for(let j=0;j<3;j++)rod(cellGroup,[n.position.x-.06,-.07+j*.06,.24],[n.position.x+.06,.07-j*.06,.24],.014,gold);}
        const plate=box(cellGroup,0,0,.2,.025,.48,.025,mint);cellPlates.push(plate);
      }
      chromosomes.push(chromosomeSet);
      addLabel(stageNames[i],xs[i],-.42,.32,i===0?'#e9c4ff':i===1?'#f2d28a':i===2?'#ffad9b':'#9be8d4');
    }
    // Root-tip tissue ribbon and a small field-of-view reticle make the specimen context clear.
    for(let i=0;i<9;i++){const x=-1.05+i*.35;line(g,[[x,-.64,.39],[x+.05,-.56,.39],[x+.1,-.64,.39]],0xb77d70);}
    const reticle=ring(g,.35,.12,.7,.72,.012,mint);reticle.material=M(0x75e6c8,.1,.3,true,.5);
    parts={cells,nuclei,chromosomes,cellPlates,microscope,slide,stage,rootStrip,reticle};
    addLabel('ONION ROOT TIP · MITOSIS IDENTIFICATION',.25,1.15,.2);
    addLabel('DRAG EACH CELL TO INSPECT ITS STAGE',.25,-1.32,.25,'#e6c99b');
  }else if(id==='hsc-b-animal'){
    kind='animal-phyla';var g =new THREE.Group();group.add(g);target=g;const bodies=[];for(let i=0;i<4;i++){const x=-1.35+i*.9;const body=ball(g,x,-.05,0,.32,[blue,coral,gold,mint][i]);body.scale.set(.72,1.2,.55);bodies.push(body);for(let j=0;j<4;j++)rod(g,[x-.2,-.15+j*.12,0],[x-.48,-.38+j*.2,.08],.025,steel);}parts={bodies};addLabel('ANIMAL PHYLA · BODY PLAN',0,1.0,0);
  }else if(id.startsWith('ssc-b-')||id.startsWith('hsc-b-')){
    kind='biology-specimen';var g =new THREE.Group();group.add(g);target=g;
    if(id.includes('cell')||id.includes('mitosis')||id.includes('histology')||id.includes('tissue')){const cell=ball(g,0,.05,0,1,glass);target=cell;cell.scale.set(1.35,.82,.7);ball(g,.05,.08,.12,.34,blue);for(let i=0;i<10;i++){const a=i*Math.PI/5;ball(g,Math.cos(a)*.85,Math.sin(a)*.52,.15,.095,i%2?coral:green);}for(let i=0;i<3;i++)ring(g,0,.05,0,1.12+i*.08,.018,green).rotation.x=i*.8;addLabel(id.includes('mitosis')?'CELL DIVISION · STAGES':'CELL STRUCTURE · ORGANELLES',0,1.35,0);}
    else if(id.includes('flower')){target=cyl(g,0,-.35,0,.055,.08,1.5,green);for(let i=0;i<6;i++){const a=i*Math.PI/3;const petal=ball(g,Math.cos(a)*.38,.65+Math.sin(a)*.38,0,.28,red);petal.scale.set(.7,1.35,.55);}ball(g,0,.65,.12,.18,gold);for(let i=0;i<4;i++){const leaf=ball(g,(i%2?1:-1)*.35,-.1-i*.16,0,.32,green);leaf.scale.set(1.6,.38,.55);}addLabel('FLOWER · REPRODUCTIVE PARTS',0,1.35,0);}
    else if(id.includes('photo')||id.includes('resp')){const leaf=ball(g,0,.1,0,.72,green);target=leaf;leaf.scale.set(1.7,.48,.35);rod(g,[-1,.1,.1],[1,.1,.1],.018,white);for(let i=0;i<5;i++){ball(g,-1+i*.5,.55,.2,.09,blue);line(g,[[-1+i*.5,.8,.2],[-.6+i*.5,.35,.2]],0xd9b66e);}addLabel(id.includes('photo')?'PHOTOSYNTHESIS · GAS EXCHANGE':'RESPIRATION · ENERGY FLOW',0,1.35,0);}
    else{const body=ball(g,0,.0,0,.55,white);target=body;body.scale.set(.75,1.25,.45);for(let i=0;i<6;i++){rod(g,[0,.45-i*.17,0],[Math.cos(i)*.85,.55-i*.17,.05],.035,steel);ball(g,Math.cos(i)*.85,.55-i*.17,.05,.08,coral);}addLabel(id.includes('mouth')?'INSECT MOUTHPARTS':id.includes('skeleton')?'SKELETAL STRUCTURE':id.includes('animal')?'ANIMAL FORM':'BIOLOGY SPECIMEN VIEW',0,1.35,0);}
   }else if(id==='ssc-hm-triangle'){kind='triangle-geometry';var g =new THREE.Group();group.add(g);target=g;const edges=[line(g,[[-1.3,-.75,0],[1.25,-.75,0],[.1,1,0],[-1.3,-.75,0]],0x75e6c8),line(g,[[.1,1,0],[.1,-.75,0]],0xd9b66e)],vertices=[ball(g,-1.3,-.75,.12,.12,coral),ball(g,1.25,-.75,.12,.12,coral),ball(g,.1,1,.12,.12,gold)];parts={edges,vertices};addLabel('TRIANGLE · AREA & HERON FORMULA',0,1.3,0);
   }else if(id==='ssc-hm-function'){kind='linear-function';board('y = mx + c');var g =new THREE.Group();group.add(g);target=g;const graph=line(g,[[-1.8,-.9,.1],[1.8,.9,.1]],0x75e6c8),comparison=line(g,[[-1.8,.9,.1],[1.8,-.9,.1]],0xe88778),slopeHandle=ball(g,1.35,.65,.16,.13,gold),interceptHandle=ball(g,0,.18,.16,.13,coral),inputPoint=ball(g,.54,.36,.2,.1,mint);parts={graph,comparison,slopeHandle,interceptHandle,inputPoint};addLabel('SLOPE · INTERCEPT · FUNCTION',0,1.45,.15);
   }else if(id==='ssc-hm-log'){kind='logarithm-curve';board('LOGARITHM & ANTILOG');var g =new THREE.Group();group.add(g);target=g;const pts=[];for(let i=0;i<=80;i++){const x=.05+i*.045;pts.push(new THREE.Vector3(x-1,Math.log(x)*.32,.1));}const curve=line(g,pts,0x75e6c8),point=ball(g,-.4,.8,.18,.12,gold),projection=line(g,[[-.4,0,.16],[-.4,.8,.16]],0xe88778);parts={curve,point,projection};addLabel('LOGARITHMIC CURVE · LOG / ANTILOG',0,1.45,.15);
   }else if(id==='ssc-hm-trig'){kind='trigonometry-wave';board('TRIGONOMETRIC RATIOS');var g =new THREE.Group();group.add(g);target=g;const waves=[];for(const [factor,color] of [[.72,0x75e6c8],[.5,0xe88778]]){const pts=[];for(let i=0;i<=100;i++){const x=-2+i*.04;pts.push(new THREE.Vector3(x,Math.sin(x*2+(color===0xe88778?Math.PI/2:0))*factor,.1));}waves.push(line(g,pts,color));}const unitCircle=ring(g,0,0,.15,.82,.018,steel),radius=line(g,[[0,0,.16],[.71,.41,.16]],0xd9b66e),angleHandle=ball(g,.71,.41,.2,.13,coral),sinMarker=ball(g,.71,.0,.2,.09,mint),cosMarker=ball(g,.0,.41,.2,.09,blue);parts={waves,unitCircle,radius,angleHandle,sinMarker,cosMarker};addLabel('TRIGONOMETRIC RATIOS · UNIT CIRCLE',0,1.45,.15);
   }else if(id==='ssc-hm-prob'){kind='probability-distribution';var g =new THREE.Group();group.add(g);target=g;const bars=[];for(let i=0;i<9;i++){const h=[.15,.28,.45,.7,.9,.7,.45,.28,.15][i];bars.push(box(g,-1.6+i*.4,-.8+h/2,.1,.22,h,.08,i===4?gold:blue));}const tokens=[];for(let i=0;i<6;i++)tokens.push(ball(g,-1.45+(i%3)*.28,.65-Math.floor(i/3)*.22,.25,.085,i%2?coral:mint));const successBin=box(g,1.15,-.55,.1,.65,.48,.42,green),failureBin=box(g,1.15,.05,.1,.65,.48,.42,coral),sampleTray=box(g,-1.4,.95,.1,1.2,.1,.65,steel);parts={bars,tokens,successBin,failureBin,sampleTray};addLabel('PROBABILITY · SAMPLE SPACE & DISTRIBUTION',0,1.3,0);
  }else if(id.startsWith('ssc-hm-')){
    kind='mathematics-graph';board('MATHEMATICAL MODEL');var g =new THREE.Group();group.add(g);target=g;
    const pts=[];for(let i=0;i<=100;i++){const x=-2+i*.04;let y=id.includes('triangle')?Math.abs(x)*.65:id.includes('log')?Math.log(Math.max(.08,x+2.1))*.5:id.includes('trig')?Math.sin(x*2)*.7:id.includes('prob')?Math.exp(-x*x*.7)*.8:x*x*.18-.35;pts.push(new THREE.Vector3(x,y,.1));}target=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0x75e6c8}));g.add(target);for(let i=0;i<5;i++)ball(g,-1.5+i*.75,.15,.15,.075,red);addLabel('DRAG TO EXPLORE THE GRAPH',0,1.45,.15);
   }else if(id==='ssc-a-storage'){kind='crop-storage';var g =new THREE.Group();group.add(g);target=g;const bins=[],lids=[],grains=[],droplets=[];for(let i=0;i<3;i++){bins.push(cyl(g,-1.2+i*1.2,-.1,0,.42,.48,1.1,steel));lids.push(cyl(g,-1.2+i*1.2,.48,0,.46,.46,.12,gold));ring(g,-1.2+i*1.2,.52,0,.45,.02,copper);}for(let i=0;i<12;i++)grains.push(ball(g,-1.4+(i%4)*.25,-.35+Math.floor(i/4)*.12,.25,.055,gold));for(let i=0;i<6;i++)droplets.push(ball(g,.55+(i%3)*.22,.7+Math.floor(i/3)*.15,.2,.045,blue));const vent=box(g,1.3,.85,0,.35,.08,.32,steel);parts={bins,lids,grains,droplets,vent};addLabel('PADDY SEED · MOISTURE & STORAGE',0,1.35,0);
   }else if(id==='ssc-a-silage'){kind='silage-preservation';var g =new THREE.Group();group.add(g);target=g;const silo=cyl(g,-.55,-.05,0,.62,.62,1.45,green);silo.material.transparent=true;silo.material.opacity=.72;const biomass=[];for(let i=0;i<4;i++)biomass.push(cyl(g,-.55,-.55+i*.25,.08,.48,.48,.18,[green,mint,gold,coral][i]));const seal=cyl(g,-.55,.72,0,.67,.67,.12,steel),gas=[];for(let i=0;i<7;i++){gas.push(ball(g,.55+(i%3)*.22,-.35+Math.floor(i/3)*.25,.2,.055,white));gas[i].visible=false;}const airMarker=box(g,1.35,.48,0,.45,.12,.35,coral);parts={silo,biomass,seal,gas,airMarker};addLabel('SILAGE · SEALED PRESERVATION CONCEPT',0,1.4,0);
  }else if(id==='ssc-a-seed'){
     kind='germination-tray';var g =new THREE.Group();group.add(g);target=g;box(g,0,-.65,0,4,.18,1.4,dark);const sprouts=[],seeds=[];for(let i=0;i<6;i++){const x=-1.65+i*.66;box(g,x,-.52,0,.55,.08,1,M(0x79583d,.05,.95));sprouts.push(rod(g,[x,-.45,0],[x,.25,0],.035,green));const seed=ball(g,x,.3,0,.14,[gold,coral,mint,blue,green,white][i]);seed.scale.set([1.5,1.1,.75,1.8,1.25,.9][i],[.65,.8,1.3,.55,1.1,.75][i],.8);seeds.push(seed);}parts={sprouts,seeds};addLabel('BOTANICAL / AGRICULTURAL SEED SAMPLES',0,1.2,0);
   }else if(id==='ssc-a-pond'){kind='aquaculture-pond';var g =new THREE.Group();group.add(g);target=g;box(g,0,-.6,0,4.2,.25,2,dark);const water=box(g,0,-.43,.05,3.8,.06,1.7,blue),fish=[];for(let i=0;i<5;i++){const f=ball(g,-1.4+i*.7,-.2,(i%2?-.4:.4),.17,coral);f.scale.set(1.6,.65,.6);fish.push(f);}const plankton=[];for(let i=0;i<18;i++)plankton.push(ball(g,-1.7+(i%6)*.65,-.25+Math.floor(i/6)*.12,.5,.035,green));const feedMarkers=[];for(let i=0;i<4;i++)feedMarkers.push(ball(g,-1.2+i*.8,.45,.25,.07,gold));parts={water,fish,plankton,feedMarkers};addLabel('POND · NATURAL FOOD & PLANKTON',0,1.1,0);
   }else if(id==='ssc-a-feed'){kind='animal-feed';var g =new THREE.Group();group.add(g);target=g;box(g,0,-.65,0,3.8,.15,1.1,dark);const pellets=[],ingredients=[];for(let i=0;i<12;i++)pellets.push(ball(g,-1.5+(i%6)*.6,-.4+Math.floor(i/6)*.15,.1,.12,[gold,green,coral][i%3]));for(let i=0;i<3;i++)ingredients.push(ball(g,-1+i*.7,.55,.22,.16,[gold,green,coral][i]));const bowl=cyl(g,.95,-.35,.15,.48,.48,.22,steel),scoop=rod(g,[-1,.35,.2],[-.45,.62,.2],.06,copper);parts={pellets,ingredients,bowl,scoop};addLabel('FISH SUPPLEMENTARY FEED · MIX RATIO',0,1.2,0);
  }else if(id==='ssc-a-medicinal'||id==='ssc-a-timber'||id==='ssc-a-broiler'||id==='ssc-a-lime'){
    kind='agriculture-specialty';var g =new THREE.Group();group.add(g);target=g;
     if(id.includes('timber')){const log=cyl(g,0,-.2,0,.8,.8,.42,M(0x98623e,.08,.8),64),rings=[];log.rotation.z=Math.PI/2;for(let i=0;i<5;i++)rings.push(ring(g,0,-.2,.23,.18+i*.13,.018,i%2?gold:coral));const tape=rod(g,[-1.25,-.75,.25],[1.25,-.75,.25],.025,gold),crossSection=cyl(g,1.2,-.2,.15,.38,.38,.08,M(0x98623e,.08,.8),64);parts={log,rings,tape,crossSection};addLabel('ROUND TIMBER · DIAMETER & LENGTH',0,1.25,0);}
     else if(id.includes('broiler')){box(g,0,-.65,0,4.2,.18,1.8,dark);const birds=[],feed=[];for(let i=0;i<4;i++){const bird=ball(g,-1.3+i*.85,-.15,0,.28,white);bird.scale.set(1.2,.8,.8);birds.push(bird);feed.push(ball(g,-1.2+i*.85,.02,.2,.12,gold));}const feeder=cyl(g,0,.15,.25,.35,.35,.35,steel),waterer=cyl(g,1.25,.12,.25,.2,.2,.55,blue);parts={birds,feed,feeder,waterer};addLabel('BROILER · FEED PROPORTION MODEL',0,1.2,0);}
     else if(id.includes('lime')){const pond=box(g,0,-.65,0,3.8,.35,1.2,M(0x79583d,.05,.95)),particles=[];for(let i=0;i<6;i++)particles.push(ball(g,-1.3+i*.52,-.4,.1,.12,i<3?coral:mint));const jar=cyl(g,1.4,.05,0,.32,.32,.65,glass),limeSample=ball(g,1.4,.55,.08,.15,white),fertilizer=ball(g,.85,.55,.08,.15,gold);parts={pond,particles,jar,limeSample,fertilizer};addLabel('POND AREA · ILLUSTRATIVE INPUT CALCULATOR',0,1.15,0);}
     else{box(g,0,-.7,0,4.2,.22,1.6,M(0x79583d,.05,.95));const plants=[],leaves=[],roots=[];for(let i=0;i<5;i++){const x=-1.5+i*.75;plants.push(rod(g,[x,-.6,0],[x,.4,0],.04,green));for(let j=0;j<3;j++){const leaf=ball(g,x+(j-1)*.2,.15+j*.15,.08,.16,mint);leaf.scale.set(1.7,.35,.55);leaves.push(leaf);}roots.push(rod(g,[x,-.58,0],[x,-.95,.05],.025,coral));}parts={plants,leaves,roots};addLabel('MEDICINAL PLANT SPECIMEN GARDEN',0,1.2,0);
  }}else if(id==='ssc-home-food'||id==='ssc-home-measure'){
    kind='home-science-model';var g =new THREE.Group();group.add(g);target=g;
     if(id==='ssc-home-food'){cyl(g,0,-.3,0,1.1,1.1,.12,white,64);const portions=[];for(let i=0;i<4;i++){const portion=mesh(new THREE.CylinderGeometry(.5,.5,.07,24,1,false,i*Math.PI/2,Math.PI/2),[green,gold,coral,blue][i],g,0,-.2,.02);portion.rotation.y=i*Math.PI/2;portions.push(portion);}const servingMarker=ball(g,1.25,.25,.2,.13,gold);parts={portions,servingMarker};addLabel('FOOD GROUPS · PORTION & SERVINGS',0,1,0);}
     else{box(g,0,-.6,0,3.8,.12,1.5,dark);const fabric=box(g,0,-.48,.05,2.8,.06,1,coral),ticks=[];for(let i=0;i<=20;i++)ticks.push(box(g,-1.3+i*.13,-.4,.58,.018,i%5===0?.2:.1,.025,gold));const tape=rod(g,[-1.3,-.2,.25],[1.3,-.2,.25],.02,gold),pattern=box(g,0,.1,.2,1.8,.05,.9,blue);parts={fabric,ticks,tape,pattern};addLabel('FABRIC MEASUREMENT · PATTERN SCALE',0,1,0);}
   }else if(id==='ssc-a-soil'){kind='soil-profile';var g =new THREE.Group();group.add(g);target=g;const layers=[box(g,0,-.55,0,3.8,.28,1.2,M(0x79583d,.05,.95)),box(g,0,-.22,0,3.8,.24,1.2,M(0x9b744d,.05,.95)),box(g,0,.08,0,3.8,.3,1.2,M(0x5e4938,.05,.95))],samples=[];for(let i=0;i<3;i++){const sample=ball(g,-1.35+i*1.15,.72,.25,.18,[gold,white,coral][i]);samples.push(sample);}const sieve=box(g,1.25,.35,.15,.7,.08,.55,steel);parts={layers,samples,sieve};addLabel('SOIL TEXTURE · SAND / SILT / CLAY',0,1.35,0);
  }else if(id.startsWith('ssc-a-')||id.startsWith('ssc-home-')){
    kind='agriculture-model';var g =new THREE.Group();group.add(g);target=g;
    box(g,0,-.75,0,4.8,.42,1.8,M(0x79583d,.05,.95));
    for(let i=0;i<7;i++){const x=(i-3)*.58;const stem=rod(g,[x,-.52,0],[x,.42,0],.045,green);if(i===3)target=stem;for(let j=0;j<3;j++){const leaf=ball(g,x+(j-1)*.18,.18+j*.12,0,.19,green);leaf.scale.set(1.7,.35,.55);leaf.rotation.z=(j-1)*.45;}ball(g,x,.55,0,.14,gold);}
    if(id.includes('pond')){const water=box(g,0,-.42,.55,3.5,.06,.5,blue);for(let i=0;i<8;i++)ball(g,-1.5+i*.42,-.25,.55,.07,green);}
    addLabel(id.includes('soil')?'SOIL PROFILE & LAYERS':id.includes('seed')?'SEED GERMINATION':id.includes('pond')?'AQUACULTURE POND':id.includes('feed')?'ANIMAL FEED MODEL':id.includes('food')?'FOOD & NUTRITION':'CROP GROWTH MODEL',0,1.35,0);
  }else{throw new Error('No dedicated 3D apparatus is registered for experiment: '+id);}
  active={kind,object:target||group,id,parts};
  return active;
}
export function mountExperimentLab(item, workflowSpec=null) {
  if(activeCleanup){activeCleanup();activeCleanup=null;}
  const host=$('#lab3d'); if(!host)return;
  host.dataset.mounted='yes';
  const scene=new THREE.Scene();scene.background=null;
  const camera=new THREE.PerspectiveCamera(34,host.clientWidth/Math.max(host.clientHeight,1),.1,100);
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.setClearColor(0x071719,0);renderer.setSize(host.clientWidth,host.clientHeight);renderer.domElement.classList.add('lab3d-renderer');renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.32;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;host.appendChild(renderer.domElement);
  scene.add(new THREE.HemisphereLight(0xc9fff0,0x102426,2.0));
  const key=new THREE.DirectionalLight(0xe4fff7,3.1);key.position.set(-3.5,6,5);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.near=.5;key.shadow.camera.far=18;scene.add(key);
  const fill=new THREE.DirectionalLight(0x8bbdff,1.25);fill.position.set(4,2,-4);scene.add(fill);
  const rim=new THREE.PointLight(0x35d5b4,24,13);rim.position.set(3,2.8,2.5);scene.add(rim);
  const floor=mesh(new THREE.CircleGeometry(12,96),material(0x10282b,.32,.58),scene,0,-1.58,-.2);floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;
  const group=new THREE.Group();scene.add(group);const apparatus=buildApparatus(item,group);
  group.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  const bounds=new THREE.Box3().setFromObject(group),center=bounds.getCenter(new THREE.Vector3()),size=bounds.getSize(new THREE.Vector3());
  const maxDim=Math.max(size.x,size.y,size.z,2.8),distance=(maxDim*.5)/Math.tan(THREE.MathUtils.degToRad(camera.fov*.5))*1.48;
  camera.position.set(center.x+distance*.10,center.y+distance*.17,center.z+distance);camera.lookAt(center);
  const initialCameraPosition=camera.position.clone();
  const grid=new THREE.GridHelper(12,24,0x24564e,0x173c39);grid.position.y=-1.55;scene.add(grid);
  let raf=0,disposed=false,lastVideo=-1,tracker=null,stream=null,tracking=false,handPinchPrev=false,handGuidedTarget=null,handLastPoint=null,handMoved=0,handDragPlane=new THREE.Plane(),handDragOffset=new THREE.Vector3(),handDragPoint=new THREE.Vector3(),handWorldTarget=new THREE.Vector3(),handDragCompletesStep=false;
  const video=document.createElement('video');video.autoplay=true;video.playsInline=true;video.muted=true;video.className='lab-camera-feed';host.appendChild(video);
  const handCursor=document.createElement('canvas');handCursor.className='lab3d-hand-cursor';handCursor.width=host.clientWidth||640;handCursor.height=host.clientHeight||420;host.appendChild(handCursor);const handCtx=handCursor.getContext('2d');
  const state=$('#lab3d-status');const gesture=$('#lab3d-gesture');
  const experimentId=(item.id||'').toLowerCase();
  const controlInputs=[...document.querySelectorAll('#controls input[type="range"]')];
  const readControl=(index=0)=>Number(controlInputs[index]?.value||0);
  if(state)state.textContent='CAMERA OFF · '+(item.nameEn||experimentId).toUpperCase();
  if(gesture)gesture.textContent=(apparatus.kind||'EXPERIMENT').toUpperCase()+' · DRAG TO ROTATE · PINCH TO MOVE';
  function resize(){if(disposed)return;const w=host.clientWidth,h=host.clientHeight;camera.aspect=w/Math.max(h,1);camera.updateProjectionMatrix();renderer.setSize(w,h);handCursor.width=Math.max(1,w);handCursor.height=Math.max(1,h);}
  const ro=new ResizeObserver(resize);ro.observe(host);
  let dragging=false,lastX=0,lastY=0,startX=0,startY=0,zoom=1,pointerMoved=false,selectedPart=null;
  const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
  const mitosisWorkflow={
    steps:[
      {type:'drag',target:'cells.0',title:'প্রোফেজ শনাক্ত করুন',bn:'প্রথম কোষটি pinch করে সরান। ক্রোমাটিন ঘনীভূত হয়ে দৃশ্যমান ক্রোমোজোম তৈরি করেছে—এটি প্রোফেজ।',en:'Pinch and move the first cell. Condensed chromosomes identify prophase.',error:'প্রোফেজের প্রথম কোষটি ধরুন।'},
      {type:'drag',target:'cells.1',title:'মেটাফেজ শনাক্ত করুন',bn:'দ্বিতীয় কোষটি সরান। ক্রোমোজোমগুলো বিষুবীয় সমতলে সারিবদ্ধ—এটি মেটাফেজ।',en:'Move the second cell. Chromosomes aligned at the equator indicate metaphase.',error:'মেটাফেজের দ্বিতীয় কোষটি ধরুন।'},
      {type:'drag',target:'cells.2',title:'অ্যানাফেজ শনাক্ত করুন',bn:'তৃতীয় কোষটি সরান। সিস্টার ক্রোমাটিড দুই মেরুর দিকে সরে যাচ্ছে—এটি অ্যানাফেজ।',en:'Move the third cell. Sister chromatids moving to opposite poles indicate anaphase.',error:'অ্যানাফেজের তৃতীয় কোষটি ধরুন।'},
      {type:'drag',target:'cells.3',title:'টেলোফেজ শনাক্ত করুন',bn:'চতুর্থ কোষটি সরান। দুই নতুন নিউক্লিয়াস ও cell plate তৈরি হচ্ছে—এটি টেলোফেজ।',en:'Move the fourth cell. Two daughter nuclei and a cell plate indicate telophase.',error:'টেলোফেজের চতুর্থ কোষটি ধরুন.'}
    ]
  };
  const discoverGuidedParts=()=>{
    const found=[],seen=new Set();
    const visit=(value,path)=>{
      if(!value)return;
      if(Array.isArray(value)){value.forEach((entry,i)=>visit(entry,path+'.'+i));return;}
      if(value.isObject3D&&value.position){
        if(seen.has(value))return;
        let hasMesh=false;value.traverse?.(node=>{if(node.isMesh&&node.visible)hasMesh=true;});
        if(hasMesh){seen.add(value);const segments=path.split('.'),last=segments[segments.length-1];found.push({target:path,label:/^\d+$/.test(last)?segments[segments.length-2]:last});}
        return;
      }
      if(typeof value==='object'&&!value.isVector3&&!value.isColor)Object.entries(value).forEach(([key,entry])=>visit(entry,path?path+'.'+key:key));
    };
    Object.entries(apparatus.parts||{}).forEach(([key,value])=>visit(value,key));
    if(!found.length&&apparatus.object?.isObject3D)found.push({target:'__main',label:'apparatus'});
    return found.slice(0,4);
  };
  const fallbackParts=discoverGuidedParts();
  const partNames={cart:['কার্ট','cart'],slider:['স্লাইডার','sliding control'],sample:['নমুনা','sample'],load:['ভার','load'],crystal:['স্ফটিক','crystal'],cells:['কোষ','cell'],flask:['ফ্লাস্ক','flask'],beaker:['বিকার','beaker'],reagent:['বিকারক নমুনা','reagent sample'],collectorBeaker:['গ্যাস সংগ্রাহক','gas collector'],lens:['লেন্স','lens'],marker:['মার্কার','marker'],ruler:['স্কেল','ruler'],rod:['দণ্ড','rod'],seed:['বীজ','seed'],fish:['মাছের নমুনা','fish sample'],plant:['উদ্ভিদ নমুনা','plant specimen'],screw:['স্ক্রু','screw'],thimble:['থিম্বল','thimble'],balance:['তুলাযন্ত্র','balance']};
  const fallbackWorkflow={steps:fallbackParts.map((part,i)=>{
    const label=partNames[part.label]||[part.label.replace(/[A-Z]/g,m=>' '+m.toLowerCase()).replace(/[-_]/g,' '),part.label.replace(/[A-Z]/g,m=>' '+m.toLowerCase()).replace(/[-_]/g,' ')];
    const direction='নির্দেশিত জায়গায়';
    return{type:'drag',target:part.target,title:label[0]+' ধরুন',bn:'হাইলাইট হওয়া '+label[0]+' অংশে pinch করে ধরুন, তারপর সামান্য সরিয়ে ছেড়ে দিন। মাউস বা টাচেও একইভাবে drag করতে পারবেন।',en:'Pinch and drag the highlighted '+label[1]+' a short distance, then release. Mouse and touch drag work too.',error:'হাইলাইট করা '+label[0]+' অংশটিই ধরুন।'};
  })};
  const guidedSteps=(workflowSpec?.steps?.length?workflowSpec.steps:(experimentId==='hsc-b-mitosis'?mitosisWorkflow.steps:fallbackWorkflow.steps));
  let guidedIndex=0,guidedTarget=null,guidedStart=null,guidedMoved=0,guidedDone=false;
  const resolvePart=key=>key==='__main'?apparatus.object:key.split('.').reduce((value,part)=>Array.isArray(value)?value[Number(part)]:value?.[part],apparatus.parts||{});
  const inside=(root,node)=>{for(let n=node;n;n=n.parent)if(n===root)return true;return false;};
  const toastGuided=message=>window.dispatchEvent(new CustomEvent('protiva:lab-toast',{detail:{message}}));
  const glowGuided=(target,on)=>{if(!target?.traverse)return;target.traverse(o=>{if(!o.isMesh)return;if(on){if(!o.userData.__guideOriginal)o.userData.__guideOriginal=o.material;o.material=Array.isArray(o.material)?o.material.map(m=>m.clone()):o.material.clone();for(const m of (Array.isArray(o.material)?o.material:[o.material]))m.emissive?.setHex(0x176b55);}else if(o.userData.__guideOriginal){o.material=o.userData.__guideOriginal;delete o.userData.__guideOriginal;}});};
  const emitGuided=(index,recordEnabled=false,message='')=>{
    const step=guidedSteps[Math.min(index,guidedSteps.length-1)]||{};
    if(step.type==='drag'){const activeTarget=resolvePart(step.target);if(activeTarget)glowGuided(activeTarget,true);}
    window.dispatchEvent(new CustomEvent('protiva:lab-step',{detail:{step:index,title:step.title,bn:step.bn,en:step.en,next:guidedSteps[index+1]?.title||'পাঠ নথিভুক্ত করুন',nextEn:guidedSteps[index+1]?.en||'Record the reading',total:guidedSteps.length+1,recordEnabled,toast:message}}));
  };
  const finishGuided=()=>{
    guidedDone=true;
    document.querySelectorAll('[data-guided-step]').forEach(b=>b.disabled=true);
    document.querySelector('#lab-step-observe')?.click();
    document.querySelector('#controls')?.dispatchEvent(new Event('input',{bubbles:true}));
    document.querySelector('#lab-step-adjust')?.click();
    window.dispatchEvent(new CustomEvent('protiva:lab-step',{detail:{step:guidedSteps.length,total:guidedSteps.length+1,title:'পাঠ নথিভুক্ত করুন',bn:'সব apparatus action সম্পন্ন। এখন observation table-এ পাঠ যোগ করুন।',en:'All apparatus actions are complete. Record the observation.',next:'ফলাফল দেখুন',nextEn:'Review the observation table',recordEnabled:true,toast:'যন্ত্রের action সম্পন্ন হয়েছে। পাঠ নথিভুক্ত করুন।'}}));
  };
  const progressGuided=()=>{
    const completed=guidedSteps[guidedIndex];if(completed?.type==='drag'&&completed.onAction)completed.onAction({apparatus,scene,item});if(completed?.type==='drag')glowGuided(resolvePart(completed.target),false);
    guidedIndex++;guidedTarget=null;guidedStart=null;guidedMoved=0;
    if(guidedIndex>=guidedSteps.length){finishGuided();return;}
    emitGuided(guidedIndex,false,'সঠিক action শনাক্ত হয়েছে।');
    document.querySelectorAll('[data-guided-step]').forEach((b,i)=>b.disabled=i!==guidedIndex);
  };
  const initialGuidedTransforms=new Map();
  if(guidedSteps.length){
    guidedSteps.forEach(step=>{if(step.target){const target=resolvePart(step.target);if(target?.position)initialGuidedTransforms.set(target,{position:target.position.clone(),rotation:target.rotation.clone(),scale:target.scale.clone()});}});
    guidedSteps.forEach((step,i)=>{if(step.type==='button'){
      const button=document.createElement('button');button.type='button';button.dataset.guidedStep=String(i);button.textContent=step.buttonLabel||step.title;button.disabled=i!==0;
      button.className='faraday-reset-control';button.style.cssText='display:block;width:100%;margin:8px 0;padding:10px;border:1px solid rgba(114,226,202,.25);border-radius:8px;background:rgba(114,226,202,.08);color:#b1f2df;cursor:pointer;font:11px sans-serif';
      button.addEventListener('click',()=>{if(guidedIndex!==i){toastGuided('আগের action সম্পন্ন করুন।');return;}if(step.onAction)step.onAction({apparatus,scene,item});progressGuided();});
      document.querySelector('#controls')?.append(button);
    }});
    emitGuided(0,false,'প্রথম apparatus action করুন।');
  }
  const initialControlValues=[...document.querySelectorAll('#controls input')].map(el=>({el,value:el.value}));
  const resetGuided=()=>{
    guidedIndex=0;guidedTarget=null;guidedStart=null;guidedMoved=0;guidedDone=false;initialControlValues.forEach(({el,value})=>{el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}));});workflowSpec?.reset?.({apparatus,scene,item});
    initialGuidedTransforms.forEach((v,o)=>{o.position.copy(v.position);o.rotation.copy(v.rotation);o.scale.copy(v.scale);});
    document.querySelectorAll('[data-guided-step]').forEach((b,i)=>b.disabled=i!==0);
    const rec=document.querySelector('#lab-record-reading');if(rec)rec.disabled=true;
    emitGuided(0,false,'পরীক্ষা শুরু অবস্থায় ফিরে গেছে।');
  };
  document.querySelector('#lab3d-reset')?.addEventListener('click',resetGuided);
  document.querySelector('#reset-sim')?.addEventListener('click',resetGuided);
  document.querySelector('#lab-record-reading')?.addEventListener('click',()=>{if(guidedDone)window.dispatchEvent(new CustomEvent('protiva:lab-step',{detail:{step:5,title:'পাঠ নথিভুক্ত হয়েছে',bn:'পর্যবেক্ষণ সারণিতে পাঠ যোগ হয়েছে।',en:'The reading is now in the observation table.',recordEnabled:true,toast:'পাঠ নথিভুক্ত হয়েছে।'}}));});

  const clearSelection=()=>{if(!selectedPart)return;if(selectedPart.userData.__originalMaterial){selectedPart.material=selectedPart.userData.__originalMaterial;delete selectedPart.userData.__originalMaterial;}selectedPart=null;};
  const selectPart=(e)=>{const rect=renderer.domElement.getBoundingClientRect();pointer.x=((e.clientX-rect.left)/rect.width)*2-1;pointer.y=-((e.clientY-rect.top)/rect.height)*2+1;raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects(group.children,true).filter(hit=>hit.object.isMesh&&hit.object.visible);if(!hits.length){clearSelection();return;}const chosen=hits[0].object;if(selectedPart===chosen){clearSelection();if(gesture)gesture.textContent='PART DESELECTED · DRAG TO ROTATE';return;}clearSelection();chosen.userData.__originalMaterial=chosen.material;chosen.material=Array.isArray(chosen.material)?chosen.material.map(mat=>mat.clone()):chosen.material.clone();const mats=Array.isArray(chosen.material)?chosen.material:[chosen.material];for(const mat of mats){mat.emissive?.setHex(0x176b55);}selectedPart=chosen;if(gesture)gesture.textContent='PART SELECTED · '+(chosen.name||'APPARATUS COMPONENT').toUpperCase()+' · CLICK AGAIN TO CLEAR';};
  renderer.domElement.style.cursor='grab';renderer.domElement.style.touchAction='none';
  const guidedDown=e=>{
    dragging=true;pointerMoved=false;startX=lastX=e.clientX;startY=lastY=e.clientY;guidedTarget=null;guidedStart={x:e.clientX,y:e.clientY};guidedMoved=0;
    renderer.domElement.setPointerCapture(e.pointerId);renderer.domElement.style.cursor='grabbing';
    if(guidedSteps.length&&guidedSteps[guidedIndex]?.type==='drag'){
      const step=guidedSteps[guidedIndex],target=resolvePart(step.target),rect=renderer.domElement.getBoundingClientRect();
      pointer.set(((e.clientX-rect.left)/rect.width)*2-1,-((e.clientY-rect.top)/rect.height)*2+1);raycaster.setFromCamera(pointer,camera);
      const hits=raycaster.intersectObjects(group.children,true);
      if(target&&hits.some(hit=>inside(target,hit.object))){guidedTarget=target;glowGuided(target,true);}
      else toastGuided(step.error||'ভুল যন্ত্রাংশ। নির্দেশিত অংশটি drag করুন।');
    }
  };
  const guidedMove=e=>{
    if(!dragging)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;
    if(Math.abs(e.clientX-startX)>4||Math.abs(e.clientY-startY)>4)pointerMoved=true;
    if(guidedTarget){guidedTarget.position.x+=dx/Math.max(1,host.clientWidth)*5.2;guidedTarget.position.y-=dy/Math.max(1,host.clientHeight)*3.6;guidedMoved=Math.hypot(e.clientX-guidedStart.x,e.clientY-guidedStart.y);}
    else if(!guidedSteps.length){group.rotation.y+=dx*.006;group.rotation.x=THREE.MathUtils.clamp(group.rotation.x+dy*.004,-1.05,1.05);}
    lastX=e.clientX;lastY=e.clientY;
  };
  const guidedRelease=e=>{
    if(guidedTarget&&guidedMoved>18){glowGuided(guidedTarget,false);progressGuided();}
    else if(guidedSteps.length&&guidedSteps[guidedIndex]?.type==='drag'&&dragging)toastGuided('অংশটি যথেষ্ট সরেনি। নির্দেশিত অংশটি ধরে সরান।');
    else if(dragging&&!pointerMoved&&e?.type==='pointerup'&&!guidedSteps.length)selectPart(e);
    if(guidedTarget)glowGuided(guidedTarget,false);dragging=false;guidedTarget=null;guidedStart=null;renderer.domElement.style.cursor='grab';
  };
  renderer.domElement.addEventListener('pointerdown',guidedDown);renderer.domElement.addEventListener('pointermove',guidedMove);
  renderer.domElement.addEventListener('pointerup',guidedRelease);renderer.domElement.addEventListener('pointercancel',guidedRelease);renderer.domElement.addEventListener('lostpointercapture',guidedRelease);
  renderer.domElement.addEventListener('wheel',e=>{e.preventDefault();zoom=THREE.MathUtils.clamp(zoom+Math.sign(e.deltaY)*.08,.72,1.65);camera.position.copy(center).add(new THREE.Vector3(.1,.17,1).normalize().multiplyScalar(distance/zoom));camera.lookAt(center);},{passive:false});
  function animate(t){
    if(disposed)return;raf=requestAnimationFrame(animate);
    const primary=readControl(0),secondary=readControl(1);
    const drive=.06+.18*(Math.abs(primary)/(Math.abs(primary)+20));
    const phase=t*.001;
    const model=apparatus?.object;
    if(model){
      // Each practical now animates its own apparatus instead of relying on stale,
      // generic scene-kind names that did not match the current catalogue.
      const p=apparatus.parts||{};
      if(experimentId==='ssc-p-measure'){
        const length=Number(document.querySelector('#l')?.value||8);
        const width=Number(document.querySelector('#w')?.value||4);
        const height=Number(document.querySelector('#h')?.value||3);
        if(p.slider){
          const gap=(length/20)*p.beamSpan;
          p.slider.position.x=p.beamStart+gap;
          p.sample.position.x=p.beamStart+gap*.5;
          p.sample.scale.set(Math.max(.08,gap*.82),Math.max(.25,height/3),Math.max(.25,width/4));
        }
      }else if(experimentId==='hsc-p-vernier'){
        const d=Number(document.querySelector('#d')?.value||2),h=Number(document.querySelector('#h')?.value||5);
        if(p.slider){const gap=(d/5)*p.beamSpan;p.slider.position.x=p.beamStart+gap;}
        if(p.cylinder){p.cylinder.scale.set(d/2,1,h/5);p.cylinder.position.x=-1.4+(d/5)*1.2;}
        if(p.rim)p.rim.scale.setScalar(d/2);
      }else if(experimentId==='hsc-p-screw'){
        const d=Number(document.querySelector('#d')?.value||.5);
        if(p.object){p.object.scale.setScalar(d*.28);p.spindle.position.x=.38+d*.12;p.thimble.rotation.x=d*.18;}
      }else if(experimentId==='hsc-p-spherometer'){
        const d=Number(document.querySelector('#d')?.value||40),h=Number(document.querySelector('#h')?.value||3);
        if(p.screw){p.screw.position.y=.18+h*.025;p.knob.position.y=.58+h*.025;p.sphere.scale.y=.72+h*.018;}
        if(p.plate)p.plate.scale.setScalar(.85+d/180);
      }else if(experimentId==='ssc-c-molar'||experimentId==='hsc-c-standard'||experimentId==='hsc-c-oxalic'){
        const volume=Number(document.querySelector(experimentId==='ssc-c-molar'?'#v':'#volume')?.value||250),p=apparatus.parts;
        if(p.liquid){const fill=THREE.MathUtils.clamp(volume/1000,.05,1);p.liquid.scale.y=fill;p.liquid.position.y=-.42+(fill*.11);}
      }else if(experimentId==='ssc-c-hydrate'){
        const mass=Number(document.querySelector('#m')?.value||10),p=apparatus.parts;
        if(p.crystal)p.crystal.scale.setScalar(.55+mass/35);
        (p.water||[]).forEach((o,i)=>{o.visible=i<Math.max(1,Math.round(mass/10));o.position.y=.05+(i%2)*.12+Math.sin(phase+i)*.025;});
      }else if(experimentId==='hsc-p-pendulum'){
        const length=Number(document.querySelector('#l')?.value||.8),period=Number(document.querySelector('#t')?.value||1.8);
        const swing=Math.sin((Math.PI*2*phase)/Math.max(.5,period))*Math.min(.42,.12+length*.18);
        if(p.pivot)p.pivot.rotation.z=swing;
      }else if(experimentId==='hsc-p-spring'){
        const mass=Number(document.querySelector('#m')?.value||100),extension=Number(document.querySelector('#x')?.value||5);
        const displacement=Math.sin(phase*1.3)*Math.min(.22,.025+mass/900+extension/100);
        if(p.coil){p.coil.scale.y=1+displacement*.7;p.coil.position.y=-displacement*.35;}
        if(p.load)p.load.position.y=-1.05-displacement;
      }else if(experimentId==='ssc-p-speed'){
        const distance=Number(document.querySelector('#d')?.value||2),time=Number(document.querySelector('#t')?.value||2.5);
        if(!guidedSteps.length)model.position.x=-1+(.5+.5*Math.sin(phase*Math.PI*2/Math.max(.5,time)))*Math.min(2.2,distance/5*2.2);
        (p.wheels||[]).forEach(w=>{if(w.userData.baseX===undefined)w.userData.baseX=w.position.x;w.position.x=w.userData.baseX+(model.position.x+1);w.rotation.z=phase*2.2/Math.max(.5,time);});
      }else if(experimentId==='ssc-p-power'){
        const height=Number(document.querySelector('#h')?.value||1.5),time=Number(document.querySelector('#t')?.value||5);
        if(!guidedSteps.length)model.position.y=-.82+(.5+.5*Math.sin(phase*Math.PI*2/Math.max(1,time)))*Math.min(.8,height*.42);
      }else if(experimentId==='hsc-p-young'){
        const force=Number(document.querySelector('#f')?.value||10),length=Number(document.querySelector('#L')?.value||100),radius=Number(document.querySelector('#r')?.value||.5),extension=Number(document.querySelector('#x')?.value||1);
        const strain=THREE.MathUtils.clamp(extension/Math.max(1,length*10),0,.16);
        if(p.wire){p.wire.scale.y=1+strain;p.wire.material.emissive?.setHex(force>20?0x4b2914:0x000000);}
        if(p.load)p.load.position.y=-.86-strain*1.7;
        if(p.pointer)p.pointer.rotation.z=THREE.MathUtils.clamp(force/(Math.max(.1,radius*radius)*150),0,.35);
      }else if(experimentId==='hsc-p-ohm'){
        const voltage=Number(document.querySelector('#v')?.value||3),current=Number(document.querySelector('#i')?.value||.3);
        if(p.meter){p.meter.scale.set(.7+voltage/20,.7+current/3,.7);p.meter.material.emissive?.setHex(0x164f48);}
        (p.resistors||[]).forEach((o,i)=>{o.material.emissive?.setHex(i===1?0x6a2118:0x183d39);o.scale.y=.8+current*.25;});
      }else if(experimentId==='hsc-p-meterbridge'){
        const length=Number(document.querySelector('#l')?.value||45);
        if(p.balance)p.balance.position.x=-1.7+(length/100)*3.4;
      }else if(experimentId==='hsc-p-pot'){
        const l1=Number(document.querySelector('#l1')?.value||60),l2=Number(document.querySelector('#l2')?.value||40);
        if(p.slider)p.slider.position.x=-1.5+(l1/100)*3;
        if(p.second)p.second.position.x=-1.5+(l2/100)*3;
      }else if(experimentId==='hsc-p-diode'){
        const voltage=Number(document.querySelector('#v')?.value||.6),scale=Number(document.querySelector('#is')?.value||1);
        if(p.diode){p.diode.material.emissive?.setHex(voltage>.5?0x155a4c:0x101d31);p.diode.scale.y=.35+voltage*.35;}
        (p.indicators||[]).forEach((o,i)=>o.visible=i<Math.round(voltage*5));
        if(p.output)p.output.scale.setScalar(.7+Math.min(1,voltage*scale)*.5);
      }else if(experimentId==='hsc-p-logic'){
        const a=Number(document.querySelector('#a')?.value||1),b=Number(document.querySelector('#b')?.value||0),gate=Number(document.querySelector('#gate')?.value||0);
        const output=gate===0?(a&&b?1:0):gate===1?(a||b?1:0):(a&&b?0:1);
        (p.gates||[]).forEach((o,i)=>{o.material.emissive?.setHex(i===gate?0x175f50:0x000000);});
        if(p.output){p.output.position.y=.45+output*.42;p.output.material.color.setHex(output?0x55d6a8:0xd96662);}
      }else if(experimentId.startsWith('hsc-p-lens')){
        const u=Number(document.querySelector('#u')?.value||30),v=Number(document.querySelector('#v')?.value||60);
        const focal=1/(1/u+1/v);
        model.scale.x=THREE.MathUtils.clamp(.25+focal*.002,.25,.5);
        if(p.object)p.object.position.x=-Math.min(2.1,u/50*2.1);
        if(p.image)p.image.position.x=Math.min(2.1,v/50*2.1);
      }else if(experimentId.includes('gas')||experimentId.includes('fermentation')){
        const particles=p.bubbles||(()=>{const found=[];model.traverse(o=>{if(o.geometry?.type==='SphereGeometry'&&(o.geometry.parameters?.radius||1)<.09)found.push(o);});return found;})();
        if(experimentId==='ssc-c-gas'&&!scene.userData.gasStarted){particles.forEach(o=>o.visible=false);}
        const amount=Number(document.querySelector('#n')?.value||document.querySelector('#glucose')?.value||20),acid=Number(document.querySelector('#a')?.value||25);
        const rate=.12+Math.min(1,Math.min(amount,acid)/60)*.65;
        particles.forEach((o,i)=>{if(o.userData.baseY===undefined)o.userData.baseY=o.position.y;const offset=(phase*rate+i*.19)%1.1;o.position.y=o.userData.baseY+offset;o.visible=i<Math.max(2,Math.round(Math.min(amount,acid)/6));});if(experimentId==='ssc-c-gas'&&!scene.userData.gasStarted)particles.forEach(o=>o.visible=false);
        if(experimentId==='ssc-c-gas'&&!scene.userData.gasStarted)particles.forEach(o=>o.visible=false);
       }else if(experimentId==='hsc-p-vernier'){const diameter=Number(document.querySelector('#d')?.value||2),height=Number(document.querySelector('#h')?.value||5),shape=Number(document.querySelector('#shape')?.value||0);if(p.cylinder){p.cylinder.visible=shape===0;p.cylinder.scale.set(1,diameter/2/.34,height/5);}if(p.rim){p.rim.visible=shape===0;p.rim.scale.setScalar(diameter/2/.34);}if(p.sphere){p.sphere.visible=shape===1;p.sphere.scale.setScalar(diameter/2/.28);}if(p.heightRod){p.heightRod.visible=shape===0;p.heightRod.scale.y=height/5;}
       }else if(experimentId==='ssc-c-molar'){const concentration=Number(document.querySelector('#c')?.value||.1),volume=Number(document.querySelector('#v')?.value||250);if(p.liquid){p.liquid.scale.y=.55+volume/1600;p.liquid.material.color.setHex(concentration>.25?0x4f9eac:0x548edb);}if(p.powder)p.powder.scale.setScalar(.75+concentration*1.2);
       }else if(experimentId==='ssc-c-hydrate'){const sample=Number(document.querySelector('#m')?.value||10);if(p.crystal){p.crystal.material.emissive?.setHex(scene.userData.hydrateHeated?0x8a4822:0x000000);p.crystal.scale.setScalar(.9+sample/100);}(p.vapour||[]).forEach(o=>{o.visible=!!scene.userData.hydrateHeated;if(o.visible){if(o.userData.baseY===undefined)o.userData.baseY=o.position.y;o.position.y=o.userData.baseY+Math.sin(phase*2+o.position.x)*.08;}});
      }else if(experimentId==='ssc-b-cell'){
        const selected=Number(document.querySelector('#cell')?.value||0);
        if(p.cell){p.cell.material.color.setHex(selected===0?0x55b77c:0x548edb);p.cell.scale.set(1.35,selected===0?.78:.65,.58);}
        if(p.membrane)p.membrane.visible=selected===0;if(p.cellWall)p.cellWall.visible=selected===0;if(p.vacuole)p.vacuole.visible=selected===0;if(p.animalMembrane)p.animalMembrane.visible=selected===1;
        if(p.nucleus)p.nucleus.material.emissive?.setHex(selected===0?0x1b4c79:0x000000);
        if(p.animalCell)p.animalCell.material.emissive?.setHex(selected===1?0x1b4c79:0x000000);
        (p.organelles||[]).forEach((o,i)=>{o.visible=selected===1||i!==1;o.material.emissive?.setHex(selected===0?0x000000:0x173d4d);});
      }else if(experimentId.includes('photo')){
        const particles=p.oxygen||(()=>{const found=[];model.traverse(o=>{if(o.geometry?.type==='SphereGeometry'&&(o.geometry.parameters?.radius||1)<.13)found.push(o);});return found;})();
        const light=Number(document.querySelector('#light')?.value||70),chlorophyll=Number(document.querySelector('#chlorophyll')?.value||document.querySelector('#co2')?.value||80);
        const rate=.08+(light/100)*(chlorophyll/100)*.55;
        particles.forEach((o,i)=>{if(o.userData.baseY===undefined)o.userData.baseY=o.position.y;const offset=(phase*rate+i*.23)%1.35;if(guidedTarget!==o&&handGuidedTarget!==o)o.position.y=o.userData.baseY+offset;o.visible=light>0&&chlorophyll>0;});if(p.lamp){p.lamp.material.emissive?.setHex(light>0?0x8a6424:0x000000);p.lamp.scale.setScalar(.8+light/250);}(p.lightRays||[]).forEach(ray=>ray.visible=light>0);(p.co2||[]).forEach(o=>o.visible=true);
      }else if(experimentId.includes('resp')){
        const particles=p.energy||(()=>{const found=[];model.traverse(o=>{if(o.geometry?.type==='SphereGeometry'&&(o.geometry.parameters?.radius||1)<.15)found.push(o);});return found;})();
        const dt=Number(document.querySelector('#dt')?.value||1.5),time=Number(document.querySelector('#t')?.value||10);const speed=.25+dt/Math.max(1,time);
         const active=experimentId!=='ssc-b-resp'||!!scene.userData.respirationActive;particles.forEach((o,i)=>{if(o.userData.baseX===undefined)o.userData.baseX=o.position.x;if(guidedTarget!==o&&handGuidedTarget!==o)o.position.x=o.userData.baseX+Math.sin(phase*speed+i)*.08;o.visible=active;});
         (p.atp||[]).forEach((o,i)=>{o.scale.setScalar(.85+.15*(.5+.5*Math.sin(phase*1.5+i)));o.visible=active;});
      }else if(experimentId.includes('crystal')){
        const solubility=Number(document.querySelector('#solubility')?.value||36),solute=Number(document.querySelector('#solute')?.value||45);
        const saturation=THREE.MathUtils.clamp(solute/Math.max(1,solubility),.5,1.8);
        model.rotation.y=phase*.18;
        model.rotation.x=Math.sin(phase*.22)*.05;
        if(p.crystal){const growth=experimentId==='ssc-c-crystal'&&scene.userData.coolingStarted?Math.min(.55,(performance.now()-scene.userData.coolingStarted)/18000):0;p.crystal.scale.setScalar(.75+saturation*.18+growth);}
      }else if(experimentId==='hsc-c-cation'||experimentId==='hsc-c-anion'){
        const selected=Number(document.querySelector('#ion')?.value||0);(p.tubes||[]).forEach((tube,i)=>{tube.sample.material.emissive?.setHex(i===selected?0x245d75:0x000000);tube.sample.scale.y=i===selected?.12:.08;});
      }else if(experimentId==='hsc-c-flame'){
        const selected=Number(document.querySelector('#ion')?.value||0),colors=[0xffd34e,0xb49cff,0xff754e,0x55d9c1];
        if(p.flame)p.flame.material.color.setHex(colors[selected]||colors[0]);(p.spectrum||[]).forEach((ray,i)=>ray.material.color.setHex(colors[selected]||colors[i%4]));
      }else if(experimentId==='hsc-c-calorimetry'){
        const dt=Number(document.querySelector('#dt')?.value||4),mass=Number(document.querySelector('#m')?.value||100),p=apparatus.parts;
        if(p.liquid){p.liquid.material.color.setHex(dt>7?0xe88778:0x548edb);p.liquid.scale.y=.5+dt/20;}if(p.thermometer)p.thermometer.position.y=.65+dt*.035+mass*.0005;
      }else if(experimentId==='hsc-c-acid'){
        const c1=Number(document.querySelector('#c1')?.value||.1),v1=Number(document.querySelector('#v1')?.value||10),c2=Number(document.querySelector('#c2')?.value||.1),v2=Number(document.querySelector('#v2')?.value||20);
        const ratio=(c1*v1)/Math.max(.001,c2*v2);model.rotation.z=THREE.MathUtils.clamp((ratio-1)*.15,-.2,.2);if(p.liquid){p.liquid.scale.y=THREE.MathUtils.clamp(ratio,.2,1.5);p.liquid.material.color.setHex(ratio>1?0xe88778:0x548edb);}
      }else if(experimentId==='hsc-c-redox'){
        const n=Number(document.querySelector('#n')?.value||.1),ratio=Number(document.querySelector('#ratio')?.value||5);
        (p.electrons||[]).forEach((o,i)=>{o.position.x=-.85+((phase*.35*ratio+i*.25)%(1.7));o.visible=i<Math.max(1,Math.round(n*10));});
      }else if(experimentId==='hsc-c-functional'){
        const selected=Number(document.querySelector('#group')?.value||0),colors=[0xe88778,0x548edb,0x55b77c,0xd9b66e];
        (p.atoms||[]).forEach((o,i)=>{o.material.color.setHex(i===selected?colors[(selected+1)%4]:colors[i]);o.scale.setScalar(i===selected?.34:.24);});
      }else if(experimentId.includes('redox')||experimentId.includes('conduct')){
        const ions=p.ions||(()=>{const found=[];model.traverse(o=>{if(o.geometry?.type==='SphereGeometry'&&(o.geometry.parameters?.radius||1)<.2)found.push(o);});return found;})();
        const ionic=Number(document.querySelector('#kind')?.value??document.querySelector('#compound')?.value??0)===0;
        ions.forEach((o,i)=>{if(o.userData.baseX===undefined)o.userData.baseX=o.position.x;const drift=ionic?.13:.018;if(guidedTarget!==o&&handGuidedTarget!==o)o.position.x=o.userData.baseX+Math.sin(phase*(ionic?1.1:.3)+i*1.7)*drift;});if(experimentId==='ssc-c-conduct'&&p.bulb){const glow=!!scene.userData.circuitClosed&&ionic;p.bulb.material.emissive?.setHex(glow?0xffc94a:0x000000);p.bulb.material.color.setHex(glow?0xffe28a:0x8a927f);p.bulb.scale.setScalar(glow?1.28:1);}
      }else if(experimentId.includes('flower')){
        const petals=p.petals||[],petalCount=Number(document.querySelector('#petals')?.value??document.querySelector('#c')?.value??4),stamenCount=Number(document.querySelector('#stamens')?.value??document.querySelector('#a')?.value??6);
        petals.forEach((o,i)=>{o.visible=i<petalCount;o.scale.y=1.35+Math.sin(phase*.25+i*.4)*.025;});
        (p.stamens||[]).forEach((o,i)=>o.visible=i<stamenCount);(p.sepals||[]).forEach((o,i)=>o.visible=i<Number(document.querySelector('#sepals')?.value??document.querySelector('#k')?.value??4));(p.carpels||[]).forEach((o,i)=>o.visible=i<Number(document.querySelector('#carpels')?.value??document.querySelector('#g')?.value??1));
      }else if(experimentId==='hsc-b-mitosis'){
        const values=['pro','meta','ana','telo'].map(id=>Number(document.querySelector('#'+id)?.value||0)),total=Math.max(1,...values);
        (p.cells||[]).forEach((cell,i)=>{cell.scale.set(1.15,1+values[i]/total*.18,.65);cell.material.emissive?.setHex(values[i]>0?0x123d34:0x000000);});
        (p.chromosomes||[]).forEach((stage,i)=>stage.forEach((rod,j)=>{rod.scale.y=.8+values[i]/100*.4;}));
      }else if(experimentId==='hsc-b-ts'){
        const selected=Number(document.querySelector('#sample')?.value||0);
        (p.sections||[]).forEach((section,i)=>{section.disc.material.emissive?.setHex(i===selected?0x214d3e:0x000000);section.bundles.forEach(b=>b.material.emissive?.setHex(i===selected?0x315d50:0x000000));});
      }else if(experimentId==='hsc-b-histology'){
        const selected=Number(document.querySelector('#slide')?.value||0);
        (p.cells||[]).forEach((cell,i)=>{cell.material.color.setHex(selected<2?(i%5===0?0xe88778:0xdca2a0):(selected===2?0x6c9fd8:selected===3?0xd9b66e:0x72c9a6));cell.scale.setScalar(selected<2?1:.7+(i%3)*.12);});
      }else if(experimentId==='hsc-b-specimens'){
        const selected=Number(document.querySelector('#specimen')?.value||0);
        (p.specimens||[]).forEach((specimen,i)=>{specimen.scale.setScalar(i===selected?1.25:.78);specimen.material.emissive?.setHex(i===selected?0x285b4b:0x000000);});
      }else if(experimentId==='hsc-b-mouthparts'){
        const selected=Number(document.querySelector('#part')?.value||0);
        (p.structures||[]).forEach((structure,i)=>{structure.material.color.setHex(i===selected?0xe88778:0xaebfbd);structure.scale.setScalar(i===selected?1.35:1);});
      }else if(experimentId==='hsc-b-animal'){
        const selected=Number(document.querySelector('#group')?.value||0)%4;
        (p.bodies||[]).forEach((body,i)=>{body.scale.set(.72*(i===selected?1.3:1),1.2*(i===selected?1.3:1),.55);body.material.emissive?.setHex(i===selected?0x234e61:0x000000);});
      }else if(experimentId==='hsc-b-skeleton'){
        const selected=Number(document.querySelector('#bone')?.value||0),bones=p.bones||[];
        bones.forEach((bone,i)=>{const chosen=selected===0?(i===2||i===3||i===4||i===5):selected===1?(i>=14):selected===2?i===1:(i===0||i===1);if(bone.material)bone.material.emissive?.setHex(chosen?0x6a4b1b:0x000000);});
      }else if(experimentId==='hsc-b-ts'||experimentId==='hsc-b-histology'){
        model.rotation.y=phase*.08;
      }else if(experimentId==='ssc-a-soil'){
        const values=['#sand','#silt','#clay'].map(sel=>Number(document.querySelector(sel)?.value||30)),layers=p.layers||[];
        layers.forEach((layer,i)=>{const ratio=values[i]/100;layer.scale.y=.45+ratio*.9;layer.position.y=[-.62,-.22,.18][i]+ratio*.12;});
      }else if(experimentId==='ssc-a-storage'){
        const moisture=Number(document.querySelector('#moisture')?.value||12),days=Number(document.querySelector('#days')?.value||30),air=Number(document.querySelector('#air')?.value||20);
        (p.bins||[]).forEach((bin,i)=>{bin.material.color.setHex(moisture>16?0x9c7450:0xaebfbd);bin.scale.y=.85+moisture/100;});
        (p.lids||[]).forEach((lid,i)=>{if(guidedTarget!==lid&&handGuidedTarget!==lid)lid.rotation.y=experimentId==='ssc-a-silage'?air/100*.5:days/180*.12;});(p.droplets||[]).forEach((o,i)=>o.visible=moisture>14&&i<Math.round((moisture-10)/2));
       }else if(experimentId==='ssc-a-silage'){const moisture=Number(document.querySelector('#moisture')?.value||60),air=Number(document.querySelector('#air')?.value||20);(p.biomass||[]).forEach((o,i)=>{o.material.color.setHex(moisture>72?0x9a7950:0x55a36e);o.scale.y=.8+moisture/250;});(p.gas||[]).forEach((o,i)=>o.visible=i<Math.round(air/15));if(p.seal)p.seal.material.emissive?.setHex(air>55?0x5c291d:0x000000);
      }else if(experimentId==='ssc-a-seed'){
        const sample=Number(document.querySelector('#sample')?.value||1)-1;
        (p.sprouts||[]).forEach((sprout,i)=>{sprout.scale.y=.65+(i===sample?1.1:.25);});
        (p.seeds||[]).forEach((seed,i)=>{seed.material.emissive?.setHex(i===sample?0x4b4320:0x000000);seed.scale.setScalar(i===sample?1.35:1);});
      }else if(experimentId==='ssc-a-pond'){
        const clarity=Number(document.querySelector('#clarity')?.value||55),plankton=Number(document.querySelector('#plankton')?.value||65);
        if(p.water){p.water.material.transparent=true;p.water.material.opacity=.3+clarity/150;p.water.material.color.setHex(clarity>55?0x548edb:0x557b70);}
        (p.plankton||[]).forEach((o,i)=>{o.visible=i<Math.round(plankton/5);if(guidedTarget!==o&&handGuidedTarget!==o)o.position.y=(o.userData.baseY??(-.25+Math.floor(i/6)*.12))+Math.sin(phase+i)*.06;});
        (p.fish||[]).forEach((fish,i)=>{if(guidedTarget!==fish&&handGuidedTarget!==fish)fish.position.x=(fish.userData.baseX??(-1.4+i*.7))+Math.sin(phase*.35+i)*.035;});
      }else if(experimentId==='ssc-a-feed'){
        const total=Number(document.querySelector('#total')?.value||10),protein=Number(document.querySelector('#protein')?.value||25);
        (p.pellets||[]).forEach((pellet,i)=>{pellet.visible=i<Math.max(1,Math.round(total/8+protein/12));pellet.scale.setScalar(.75+protein/100);});if(p.bowl)p.bowl.material.emissive?.setHex(protein>35?0x254b37:0x000000);
      }else if(experimentId==='ssc-a-timber'){
        const diameter=Number(document.querySelector('#d')?.value||30),length=Number(document.querySelector('#l')?.value||200);
        if(p.log)p.log.scale.set(diameter/30,length/200,diameter/30);
        (p.rings||[]).forEach((ring,i)=>ring.scale.setScalar(.7+diameter/100+i*.04));
      }else if(experimentId==='ssc-a-broiler'){
        const mass=Number(document.querySelector('#mass')?.value||10),share=Number(document.querySelector('#share')?.value||20);
        (p.birds||[]).forEach((bird,i)=>bird.scale.set(1.2*(.8+mass/50),.8*(.8+mass/50),.8));
        (p.feed||[]).forEach((pellet,i)=>{pellet.visible=i<Math.max(1,Math.round(share/10));});
      }else if(experimentId==='ssc-a-lime'){
        const area=Number(document.querySelector('#area')?.value||1000),rate=Number(document.querySelector('#rate')?.value||20);
        
        if(p.pond)p.pond.scale.set(1,1,Math.min(2,Math.max(.5,area/1000)));
        (p.particles||[]).forEach((o,i)=>{o.visible=i<Math.max(1,Math.round(rate/12));});
      }else if(experimentId==='ssc-a-medicinal'){
        const selected=Number(document.querySelector('#plant')?.value||1)-1;
        (p.plants||[]).forEach((plant,i)=>{plant.scale.y=i===selected?1.35:1;plant.material.emissive?.setHex(i===selected?0x1f5a35:0x000000);});
      }else if(experimentId==='ssc-home-food'){
        const servings=Number(document.querySelector('#servings')?.value||4),portion=Number(document.querySelector('#portion')?.value||150);
        (p.portions||[]).forEach((o,i)=>{o.visible=i<Math.min(4,servings);o.scale.setScalar(.75+portion/600);});
      }else if(experimentId==='ssc-home-measure'){
        const actual=Number(document.querySelector('#actual')?.value||60),scale=Number(document.querySelector('#scale')?.value||2);
        if(p.fabric)p.fabric.scale.x=actual/60;
        (p.ticks||[]).forEach((tick,i)=>tick.visible=i%Math.max(1,scale)===0);
      }else if(experimentId==='ssc-hm-triangle'){
        const a=Number(document.querySelector('#a')?.value||5),b=Number(document.querySelector('#b')?.value||6),c=Number(document.querySelector('#c')?.value||7);
        const valid=a+b>c&&a+c>b&&b+c>a,scale=2.5/Math.max(a,b,c),x=((a*a+c*c-b*b)/(2*a))*scale,y=Math.sqrt(Math.max(0,c*c-((a*a+c*c-b*b)/(2*a))**2))*scale;
        const A=new THREE.Vector3(-1.25,-.72,0),B=new THREE.Vector3(-1.25+a*scale,-.72,0),C=new THREE.Vector3(-1.25+x,-.72+y,0);
        if(p.vertices&&(guidedTarget&&p.vertices.includes(guidedTarget)||handGuidedTarget&&p.vertices.includes(handGuidedTarget))){A.copy(p.vertices[0].position);B.copy(p.vertices[1].position);C.copy(p.vertices[2].position);}if(p.edges?.[0]){p.edges[0].geometry.dispose();p.edges[0].geometry.setFromPoints(valid?[A,B,C,A]:[A,B,new THREE.Vector3(.1,.1,0),A]);}
        if(p.edges?.[1]){p.edges[1].geometry.dispose();p.edges[1].geometry.setFromPoints([C,new THREE.Vector3(C.x,-.72,0)]);}if(p.vertices&&!(guidedTarget&&p.vertices.includes(guidedTarget))&&!(handGuidedTarget&&p.vertices.includes(handGuidedTarget))){[A,B,C].forEach((v,i)=>p.vertices[i]?.position.copy(v));}
      }else if(experimentId==='ssc-hm-function'){
        const m=Number(document.querySelector('#m')?.value||2),c=Number(document.querySelector('#c')?.value||1),points=[];
        for(let i=0;i<=60;i++){const x=-1.8+i*.06;points.push(new THREE.Vector3(x,THREE.MathUtils.clamp((m*x+c)*.18,-1.2,1.2),.1));}
        if(p.graph){p.graph.geometry.dispose();p.graph.geometry.setFromPoints(points);}const xVal=Number(document.querySelector('#x')?.value||3),yVal=m*xVal+c;if(p.inputPoint&&guidedTarget!==p.inputPoint&&handGuidedTarget!==p.inputPoint)p.inputPoint.position.set(xVal*.18,THREE.MathUtils.clamp(yVal*.18,-1.2,1.2),.2);if(p.slopeHandle&&guidedTarget!==p.slopeHandle&&handGuidedTarget!==p.slopeHandle)p.slopeHandle.position.set(1.25,THREE.MathUtils.clamp((m*1.25+c)*.18,-1.2,1.2),.16);if(p.interceptHandle&&guidedTarget!==p.interceptHandle&&handGuidedTarget!==p.interceptHandle)p.interceptHandle.position.set(0,THREE.MathUtils.clamp(c*.18,-1.2,1.2),.16);
      }else if(experimentId==='ssc-hm-log'){
        const xVal=Number(document.querySelector('#x')?.value||100),base=Number(document.querySelector('#b')?.value||2),points=[];
        for(let i=0;i<=80;i++){const x=.05+i*.045;points.push(new THREE.Vector3(x-1,Math.log(x)/Math.log(base)*.12,.1));}
        if(p.curve){p.curve.geometry.dispose();p.curve.geometry.setFromPoints(points);p.curve.material.color.setHex(xVal>1000?0xd9b66e:0x75e6c8);}const px=Math.log10(Math.max(1,xVal))*.3-1,py=Math.log(xVal)/Math.log(base)*.12;if(p.point&&guidedTarget!==p.point&&handGuidedTarget!==p.point)p.point.position.set(px,py,.18);if(p.projection&&guidedTarget!==p.projection&&handGuidedTarget!==p.projection){p.projection.geometry.dispose();p.projection.geometry.setFromPoints([new THREE.Vector3(px,0,.16),new THREE.Vector3(px,py,.16)]);}
      }else if(experimentId==='ssc-hm-trig'){
        const angle=Number(document.querySelector('#angle')?.value||30),amplitude=.35+.45*Math.sin(angle*Math.PI/180);
        (p.waves||[]).forEach((wave,index)=>{const points=[];for(let i=0;i<=100;i++){const x=-2+i*.04;points.push(new THREE.Vector3(x,Math.sin(x*2+(index?Math.PI/2:0))*amplitude*(index?.72:1),.1));}wave.geometry.dispose();wave.geometry.setFromPoints(points);});const rad=angle*Math.PI/180;if(p.angleHandle&&guidedTarget!==p.angleHandle&&handGuidedTarget!==p.angleHandle)p.angleHandle.position.set(Math.cos(rad)*.82,Math.sin(rad)*.82,.2);if(p.sinMarker&&guidedTarget!==p.sinMarker&&handGuidedTarget!==p.sinMarker)p.sinMarker.position.set(Math.cos(rad)*.82,Math.sin(rad)*.72,.2);if(p.cosMarker&&guidedTarget!==p.cosMarker&&handGuidedTarget!==p.cosMarker)p.cosMarker.position.set(Math.cos(rad)*.72,Math.sin(rad)*.82,.2);if(p.radius&&guidedTarget!==p.radius&&handGuidedTarget!==p.radius){p.radius.geometry.dispose();p.radius.geometry.setFromPoints([new THREE.Vector3(0,0,.16),new THREE.Vector3(Math.cos(rad)*.82,Math.sin(rad)*.82,.16)]);}
      }else if(experimentId==='ssc-hm-prob'){
        const success=Number(document.querySelector('#success')?.value||6),total=Number(document.querySelector('#total')?.value||10),prob=THREE.MathUtils.clamp(success/Math.max(1,total),0,1);
        const choose=(n,k)=>{let v=1;for(let i=1;i<=k;i++)v=v*(n-i+1)/i;return v;};
        const weights=Array.from({length:9},(_,i)=>choose(8,i)*Math.pow(prob,i)*Math.pow(1-prob,8-i)),max=Math.max(...weights,.001);
        (p.bars||[]).forEach((bar,i)=>{const h=.12+weights[i]/max*.95;bar.scale.y=h/Math.max(.01,bar.geometry.parameters.height);bar.position.y=-.8+h/2;bar.material.color.setHex(i===Math.round(prob*8)?0xd9b66e:0x548edb);});
      }else if(experimentId.startsWith('ssc-a-')||experimentId.startsWith('ssc-home-')){
        // Agricultural and home-science models remain stable for inspection and direct manipulation.
      }
      // No generic idle rotation: each model moves only when its own physics/biology calls for it.
    }
    if(tracking&&tracker&&video.readyState>=2&&video.currentTime!==lastVideo){
      lastVideo=video.currentTime;
      const result=tracker.detectForVideo(video,performance.now()),hands=result.landmarks||[];
      if(hands.length){
        const hand=hands[0],thumb=hand[4],index=hand[8],palm=hand[9];
        const pinch=Math.hypot(thumb.x-index.x,thumb.y-index.y)<.075;
        const spread=[8,12,16,20].every((tip,i)=>hand[tip].y<hand[[6,10,14,18][i]].y-.01);
        const secondHand=hands[1],bothOpen=hands.length>1&&spread&&[8,12,16,20].every((tip,i)=>secondHand[tip].y<secondHand[[6,10,14,18][i]].y-.01);
        const vw=video.videoWidth||host.clientWidth,vh=video.videoHeight||host.clientHeight,w=host.clientWidth,h=host.clientHeight,scale=Math.max(w/vw,h/vh),rw=vw*scale,rh=vh*scale,cropX=(rw-w)/2,cropY=(rh-h)/2;
        const point={x:(1-index.x)*rw-cropX,y:index.y*rh-cropY};
        handCtx.clearRect(0,0,handCursor.width,handCursor.height);handCtx.save();handCtx.strokeStyle=pinch?'#f0b982':'#86f0d4';handCtx.fillStyle=pinch?'rgba(240,185,130,.16)':'rgba(134,240,212,.12)';handCtx.lineWidth=2;handCtx.shadowColor=handCtx.strokeStyle;handCtx.shadowBlur=14;handCtx.beginPath();handCtx.arc(point.x,point.y,pinch?18:13,0,Math.PI*2);handCtx.fill();handCtx.stroke();handCtx.restore();
        if(guidedSteps.length){
          const step=guidedSteps[guidedIndex],waiting=step?.minWaitMs&&performance.now()-(scene.userData.coolingStarted||0)<step.minWaitMs,target=step?.type==='drag'?resolvePart(step.target):null;
          pointer.set((point.x/Math.max(1,w))*2-1,-(point.y/Math.max(1,h))*2+1);
          raycaster.setFromCamera(pointer,camera);
          if(pinch&&!handPinchPrev){
            handGuidedTarget=null;handLastPoint=point;handMoved=0;
            if(waiting){toastGuided('স্ফটিক বৃদ্ধির জন্য আরও কিছুক্ষণ অপেক্ষা করুন।');}
            else if(target){
              const hits=raycaster.intersectObject(target,true);
              target.updateWorldMatrix(true,true);
              const bounds=new THREE.Box3().setFromObject(target),sphere=bounds.getBoundingSphere(new THREE.Sphere()),screen=sphere.center.clone().project(camera);
              const sx=(screen.x*.5+.5)*w,sy=(-screen.y*.5+.5)*h;
              const cameraDistance=camera.position.distanceTo(sphere.center);
              const projectedRadius=THREE.MathUtils.clamp(sphere.radius*h/Math.max(cameraDistance,.1)*1.2,72,150);
              const nearTarget=Math.hypot(point.x-sx,point.y-sy)<projectedRadius;
              if(hits.some(hit=>inside(target,hit.object))||nearTarget){
                handGuidedTarget=target;handDragCompletesStep=true;glowGuided(target,true);
                handGuidedTarget.getWorldPosition(handWorldTarget);
                const normal=camera.getWorldDirection(new THREE.Vector3());
                handDragPlane.setFromNormalAndCoplanarPoint(normal,handWorldTarget);
                if(raycaster.ray.intersectPlane(handDragPlane,handDragPoint))handDragOffset.copy(handWorldTarget).sub(handDragPoint);
                else handDragOffset.set(0,0,0);
              }else toastGuided(step.error||'হাইলাইট করা অংশের কাছে হাত নিয়ে pinch করুন।');
            }else{
              const hits=raycaster.intersectObject(group,true);
              const hit=hits.find(h=>h.object?.isMesh&&h.object.visible!==false&&h.object.userData?.handDraggable!==false);
              if(hit){
                handGuidedTarget=hit.object;handDragCompletesStep=false;
                handGuidedTarget.getWorldPosition(handWorldTarget);
                const normal=camera.getWorldDirection(new THREE.Vector3());
                handDragPlane.setFromNormalAndCoplanarPoint(normal,handWorldTarget);
                if(raycaster.ray.intersectPlane(handDragPlane,handDragPoint))handDragOffset.copy(handWorldTarget).sub(handDragPoint);
                else handDragOffset.set(0,0,0);
              }else toastGuided('কোনো ধরার মতো বস্তু পাওয়া যায়নি। বস্তুর কাছে pinch করুন।');
            }
          }else if(pinch&&handPinchPrev&&handGuidedTarget&&handLastPoint){
            const dx=point.x-handLastPoint.x,dy=point.y-handLastPoint.y;
            if(raycaster.ray.intersectPlane(handDragPlane,handDragPoint)){
              handWorldTarget.copy(handDragPoint).add(handDragOffset);
              if(handGuidedTarget.parent){handGuidedTarget.parent.worldToLocal(handWorldTarget);handGuidedTarget.position.copy(handWorldTarget);}
              else handGuidedTarget.position.copy(handWorldTarget);
            }
            handMoved+=Math.hypot(dx,dy);handLastPoint=point;
          }else if(!pinch&&handPinchPrev&&handGuidedTarget){
            if(handDragCompletesStep)glowGuided(handGuidedTarget,false);
            if(handMoved>14&&handDragCompletesStep)progressGuided();
            else if(handMoved<=14)toastGuided('বস্তুটি একটু সরিয়ে তারপর হাত ছেড়ে দিন।');
            handGuidedTarget=null;handLastPoint=null;handDragCompletesStep=false;
          }
          if(!pinch&&spread){
            group.rotation.y=THREE.MathUtils.lerp(group.rotation.y,(palm.x-.5)*2.8,.12);
            group.rotation.x=THREE.MathUtils.lerp(group.rotation.x,(.5-palm.y)*1.4,.12);
          }
          if(bothOpen&&!pinch){
            const second=hands[1],secondOpen=true;
            if(secondOpen){
              const a=hands[0][9],b=second[9],span=Math.hypot(a.x-b.x,a.y-b.y);
              if(!scene.userData.handZoomStart){scene.userData.handZoomStart=span;scene.userData.handZoomBase=group.scale.x||1;}
              const scale=THREE.MathUtils.clamp(scene.userData.handZoomBase*(span/Math.max(.001,scene.userData.handZoomStart)),.72,1.75);
              group.scale.setScalar(scale);
              if(gesture)gesture.textContent='TWO HANDS · MOVE APART / TOGETHER TO ZOOM';
            }
          }else{delete scene.userData.handZoomStart;delete scene.userData.handZoomBase;}
          if(gesture&&!(hands.length>=2&&!pinch))gesture.textContent=pinch?(handGuidedTarget?'PINCH · DRAGGING PART':'PINCH · MOVE CLOSER TO THE HIGHLIGHT'):(spread?'OPEN HAND · ROTATE THE MODEL':'HAND TRACKED · PINCH TO GRAB');
        }else{
          pointer.set((point.x/Math.max(1,w))*2-1,-(point.y/Math.max(1,h))*2+1);
          raycaster.setFromCamera(pointer,camera);
          if(bothOpen){
            const p1=hands[0][9],p2=hands[1][9],span=Math.hypot(p1.x-p2.x,p1.y-p2.y);
            if(!scene.userData.handZoomStart){scene.userData.handZoomStart=span;scene.userData.handZoomBase=group.scale.x||1;}
            group.scale.setScalar(THREE.MathUtils.clamp(scene.userData.handZoomBase*(span/Math.max(.001,scene.userData.handZoomStart)),.72,1.75));
            if(gesture)gesture.textContent='TWO HANDS · MOVE APART / TOGETHER TO ZOOM';
          }else if(pinch&&!handPinchPrev){
            handLastPoint=point;handMoved=0;handGuidedTarget=null;handDragCompletesStep=false;
            const hit=raycaster.intersectObject(group,true).find(h=>h.object?.isMesh&&h.object.visible!==false&&h.object.userData?.handDraggable!==false);
            if(hit){
              handGuidedTarget=hit.object;handGuidedTarget.getWorldPosition(handWorldTarget);
              const normal=camera.getWorldDirection(new THREE.Vector3());
              handDragPlane.setFromNormalAndCoplanarPoint(normal,handWorldTarget);
              if(raycaster.ray.intersectPlane(handDragPlane,handDragPoint))handDragOffset.copy(handWorldTarget).sub(handDragPoint);
              else handDragOffset.set(0,0,0);
            }
            if(gesture)gesture.textContent=handGuidedTarget?'PINCH · OBJECT GRABBED':'PINCH · MOVE OVER AN OBJECT';
          }else if(pinch&&handPinchPrev&&handGuidedTarget){
            if(raycaster.ray.intersectPlane(handDragPlane,handDragPoint)){
              handWorldTarget.copy(handDragPoint).add(handDragOffset);
              if(handGuidedTarget.parent){handGuidedTarget.parent.updateWorldMatrix(true,false);handGuidedTarget.parent.worldToLocal(handWorldTarget);}
              handGuidedTarget.position.copy(handWorldTarget);
            }
            handLastPoint=point;
            if(gesture)gesture.textContent='PINCH · DRAG TO MOVE · RELEASE TO PLACE';
          }else if(!pinch&&handPinchPrev&&handGuidedTarget){
            handGuidedTarget=null;handLastPoint=null;handDragCompletesStep=false;
            if(gesture)gesture.textContent='OBJECT PLACED';
          }else if(spread){
            group.rotation.y=THREE.MathUtils.lerp(group.rotation.y,(palm.x-.5)*2.8,.12);
            group.rotation.x=THREE.MathUtils.lerp(group.rotation.x,(.5-palm.y)*1.4,.12);
            if(gesture)gesture.textContent='OPEN PALM · ROTATE 3D EXPERIMENT';
          }else{
            delete scene.userData.handZoomStart;delete scene.userData.handZoomBase;
            if(gesture)gesture.textContent='HAND TRACKED · PINCH TO GRAB';
          }
        }
        handPinchPrev=pinch;
        if(state)state.textContent='CAMERA LIVE · HANDS '+hands.length+' · ON-DEVICE TRACKING';
      }else{handCtx.clearRect(0,0,handCursor.width,handCursor.height);handPinchPrev=false;if(handGuidedTarget&&handDragCompletesStep)glowGuided(handGuidedTarget,false);handGuidedTarget=null;handLastPoint=null;handDragCompletesStep=false;delete scene.userData.handZoomStart;delete scene.userData.handZoomBase;if(gesture)gesture.textContent='SHOW YOUR HAND TO THE CAMERA';}
    }
    renderer.render(scene,camera);
  }
  raf=requestAnimationFrame(animate);
  const cameraButton=$('#lab3d-camera');
  async function stopCamera(){
    tracking=false;if(tracker){tracker.close();tracker=null;}if(stream){stream.getTracks().forEach(t=>t.stop());stream=null;}video.srcObject=null;video.classList.remove('is-live');handCtx.clearRect(0,0,handCursor.width,handCursor.height);if(state)state.textContent='CAMERA OFF';if(cameraButton)cameraButton.textContent='◎ Enable camera';
  }
  async function startCamera(){
    try{
      if(!navigator.mediaDevices?.getUserMedia)throw new Error('Camera is unavailable. Use HTTPS and a supported browser.');
      cameraButton.disabled=true;if(state)state.textContent='REQUESTING CAMERA PERMISSION…';if(gesture)gesture.textContent='Allow camera access in the browser permission prompt.';
      const timed=(promise,label,ms=18000)=>Promise.race([promise,new Promise((_,reject)=>setTimeout(()=>reject(new Error(label+' timed out. Check permission and connection, then retry.')),ms))]);
      stream=await timed(navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'user',width:{ideal:960},height:{ideal:540}}}),'Camera request',20000);
      video.srcObject=stream;await timed(video.play(),'Camera playback',12000);video.classList.add('is-live');if(state)state.textContent='LOADING HAND TRACKER…';
      let vision;try{vision=await timed(import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm'),'Hand tracker download');}catch(e){vision=await timed(import('https://unpkg.com/@mediapipe/tasks-vision@0.10.14/+esm'),'Hand tracker fallback download');}
      let files;try{files=await vision.FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm');}catch(e){files=await vision.FilesetResolver.forVisionTasks('https://unpkg.com/@mediapipe/tasks-vision@0.10.14/wasm');}
      const model='https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';
      try{tracker=await vision.HandLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:model,delegate:'GPU'},runningMode:'VIDEO',numHands:2});}
      catch(e){tracker=await vision.HandLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:model,delegate:'CPU'},runningMode:'VIDEO',numHands:2});}
      tracking=true;if(state)state.textContent='CAMERA LIVE · ON-DEVICE TRACKING';cameraButton.textContent='◉ Stop camera';
    }catch(e){console.error(e);const message=e?.message||'CAMERA ERROR';await stopCamera();if(state)state.textContent='CAMERA ERROR · '+message;if(gesture)gesture.textContent='CHECK CAMERA PERMISSION AND PRESS ENABLE CAMERA TO RETRY';}
    finally{cameraButton.disabled=false;}
  }
  cameraButton?.addEventListener('click',()=>tracking?stopCamera():startCamera());
  $('#lab3d-reset')?.addEventListener('click',()=>{group.rotation.set(0,0,0);group.position.set(0,0,0);group.scale.setScalar(1);camera.position.copy(initialCameraPosition);camera.lookAt(center);zoom=1;if(apparatus?.object&&!guidedSteps.length){apparatus.object.position.set(0,0,0);apparatus.object.rotation.set(0,0,0);}if(gesture)gesture.textContent=(apparatus.kind||'EXPERIMENT').toUpperCase()+' · DRAG TO ROTATE · PINCH TO MOVE';});
  let cleaned=false,pageObserver=null;
  const cleanup=()=>{if(cleaned)return;cleaned=true;if(guidedTarget)glowGuided(guidedTarget,false);if(handGuidedTarget)glowGuided(handGuidedTarget,false);disposed=true;cancelAnimationFrame(raf);ro.disconnect();stopCamera();renderer.dispose();renderer.domElement.remove();video.remove();handCursor.remove();document.querySelectorAll('[data-guided-step]').forEach(b=>b.remove());document.querySelector('#lab3d-reset')?.removeEventListener('click',resetGuided);document.querySelector('#reset-sim')?.removeEventListener('click',resetGuided);if(pageObserver)pageObserver.disconnect();if(host.dataset)delete host.dataset.mounted;};
  activeCleanup=cleanup;
  pageObserver=new MutationObserver(()=>{if(!host.isConnected){cleanup();if(activeCleanup===cleanup)activeCleanup=null;}});
  pageObserver.observe(document.body,{childList:true,subtree:true});
  window.addEventListener('beforeunload',()=>{cleanup();pageObserver.disconnect();},{once:true});
}
