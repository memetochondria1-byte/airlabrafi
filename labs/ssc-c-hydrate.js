/* SSC water-of-crystallization model: hydrate crystal, dish and conceptual vapor. */
import { mountExperimentLab } from '../experiment-lab.js?v=20261223-5';
const EXPERIMENT_ID="ssc-c-hydrate";
const workflow={steps:[
{type:"drag",target:"crystal",title:"হাইড্রেট স্ফটিক ধরুন",bn:"স্ফটিকের মডেলটি পর্যবেক্ষণের পাত্রের দিকে সরান।",en:"Move the hydrate crystal model toward the observation dish."},
{type:"drag",target:"dish",title:"পাত্রটি অবস্থান করুন",bn:"স্ফটিকের পাত্রটি নির্দিষ্ট স্থানে স্থাপন করুন।",en:"Position the sample dish in the model area."},
{type:"button",title:"ধারণাগত পরিবর্তন দেখুন",bn:"ভার্চুয়াল মডেলে স্ফটিকজল বিচ্ছিন্ন হওয়ার ধারণা চালু করুন।",en:"Start the conceptual visualization of water of crystallization.",buttonLabel:"ধারণাগত মডেল চালু",onAction:({scene,apparatus})=>{scene.userData.hydrateHeated=true;(apparatus.parts.vapour||[]).forEach(o=>o.visible=true);}},
{type:"drag",target:"water.0",title:"জল অণু শনাক্ত করুন",bn:"স্ফটিক থেকে আলাদা দেখানো একটি water particle সরান।",en:"Move one particle representing released water away from the crystal."},
{type:"button",title:"শতকরা হার তুলনা",bn:"CuSO₄·5H₂O-এর সূত্র থেকে স্ফটিকজলের ভর শতকরা হার দেখুন।",en:"Read the theoretical water mass percentage from the hydrate formula.",buttonLabel:"শতকরা হার দেখুন",onAction:()=>{const el=document.querySelector('#m');if(el){el.value=String(Math.min(Number(el.max),Number(el.value)+1));el.dispatchEvent(new Event('input',{bubbles:true}));}}}
],reset:({scene,apparatus})=>{scene.userData.hydrateHeated=false;(apparatus.parts.vapour||[]).forEach(o=>o.visible=false);}};
export function mount(item){if(!item||item.id!==EXPERIMENT_ID)throw new Error("Experiment route mismatch: "+EXPERIMENT_ID);return mountExperimentLab(item,workflow);}
