/* SSC molar-mass model: powder sample, balance, measuring cylinder and flask. */
import { mountExperimentLab } from '../experiment-lab.js?v=20261224-6';
const EXPERIMENT_ID="ssc-c-molar";
const workflow={steps:[
{type:"drag",target:"powder",title:"দ্রবের নমুনা ধরুন",bn:"ভার্চুয়াল দ্রবের নমুনাটি balance-এর পাত্রের দিকে সরান।",en:"Move the virtual solute sample onto the balance pan."},
{type:"drag",target:"measuringCylinder",title:"আয়তন মাপার পাত্র ধরুন",bn:"measuring cylinder-টি আলাদা করে পর্যবেক্ষণের স্থানে আনুন।",en:"Move the measuring cylinder into the observation area."},
{type:"drag",target:"flask",title:"ভলিউমেট্রিক ফ্লাস্ক ধরুন",bn:"ফ্লাস্কটি মডেলের মাঝখানে স্থাপন করুন।",en:"Position the volumetric flask in the centre of the model."},
{type:"button",title:"ঘনমাত্রা নির্ধারণ",bn:"ঘনমাত্রার slider পরিবর্তন করে দ্রবের তাত্ত্বিক মোল সংখ্যা দেখুন।",en:"Change concentration and inspect the theoretical amount in moles.",buttonLabel:"ঘনমাত্রা প্রয়োগ",onAction:()=>{const el=document.querySelector('#c');if(el){el.value=String(Math.min(Number(el.max),Number(el.value)+.01));el.dispatchEvent(new Event('input',{bubbles:true}));}}},
{type:"drag",target:"stopper",title:"ফ্লাস্ক বন্ধ করুন",bn:"ফ্লাস্কের stopper-টি মুখের কাছে এনে শেষ পাঠের প্রস্তুতি নিন।",en:"Move the stopper toward the flask neck to complete the model."}
],reset:({apparatus})=>{if(apparatus.parts.liquid)apparatus.parts.liquid.scale.y=1;}};
export function mount(item){if(!item||item.id!==EXPERIMENT_ID)throw new Error("Experiment route mismatch: "+EXPERIMENT_ID);return mountExperimentLab(item,workflow);}
