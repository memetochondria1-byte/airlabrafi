/* SSC crystallization model: seed placement, cooling and growth observation. */
import { mountExperimentLab } from '../experiment-lab.js?v=20261223-3';
const EXPERIMENT_ID="ssc-c-crystal";
const workflow={
 steps:[
  {type:"drag",target:"solutionBeaker",title:"দ্রবণের পাত্র ধরুন",bn:"দ্রবণভর্তি beaker-টি cooling area-র কাছে আনুন।",en:"Move the solution beaker toward the cooling area."},
  {type:"drag",target:"crystal",title:"বীজ স্ফটিক বসান",bn:"ছোট seed crystal-টি দ্রবণের মধ্যে স্থাপন করুন।",en:"Place the seed crystal into the solution."},
  {type:"button",title:"শীতলীকরণ শুরু",bn:"ভার্চুয়াল cooling stage শুরু করুন।",en:"Start the conceptual cooling stage.",buttonLabel:"শীতলীকরণ শুরু",onAction:({scene,apparatus})=>{scene.userData.coolingStarted=performance.now();apparatus.parts.crystal.material.emissive?.setHex(0x234c43);}},
  {type:"drag",target:"crystal",minWaitMs:1800,title:"স্ফটিক পর্যবেক্ষণ",bn:"শীতলীকরণের পর বর্ধিত স্ফটিকটি ধরে আলাদা করে পর্যবেক্ষণ করুন।",en:"After the cooling interval, grab the grown crystal and move it aside for inspection."},
  {type:"button",title:"দ্রাব্যতার ফল দেখুন",bn:"দ্রাব্যতার সীমা ও অতিরিক্ত দ্রবের পরিমাণ তুলনা করুন।",en:"Compare the solubility limit with the theoretical excess solute.",buttonLabel:"স্ফটিকের ফল দেখুন",onAction:({scene,apparatus})=>{const water=Number(document.querySelector('#water')?.value||100),solute=Number(document.querySelector('#solute')?.value||45),sol=Number(document.querySelector('#solubility')?.value||36),excess=Math.max(0,solute-sol*water/100),r=document.querySelector('#result'),u=document.querySelector('#unit');if(r)r.textContent=excess.toFixed(2);if(u)u.textContent='g theoretical excess';apparatus.parts.crystal.scale.multiplyScalar(1.18);}}
 ],
 reset:({scene,apparatus})=>{scene.userData.coolingStarted=0;apparatus.parts.crystal.material.emissive?.setHex(0x000000);}
};
export function mount(item){if(!item||item.id!==EXPERIMENT_ID)throw new Error("Experiment route mismatch: "+EXPERIMENT_ID);return mountExperimentLab(item,workflow);}
