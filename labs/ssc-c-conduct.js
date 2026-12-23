/* SSC conductivity comparison: ions, electrodes, circuit and indicator bulb. */
import { mountExperimentLab } from '../experiment-lab.js?v=20261223-5';
const EXPERIMENT_ID="ssc-c-conduct";
const workflow={steps:[
{type:"drag",target:"ions.0",title:"আয়ন শনাক্ত করুন",bn:"দ্রবণের ভেতরের একটি আয়নকে চিহ্নিত electrode-এর দিকে সরান।",en:"Move a dissolved ion toward the marked electrode.",error:"দ্রবণের আয়নটিই ধরুন; bulb বা wire নয়।",onAction:({apparatus})=>{const ion=apparatus.parts.ions[0];if(ion)ion.userData.baseX=ion.position.x;}},
{type:"drag",target:"electrodes.0",title:"প্রথম ইলেকট্রোড বসান",bn:"প্রথম ধাতব electrode-টি দ্রবণের ভেতরের দিকে সরান।",en:"Position the first metal electrode into the solution."},
{type:"button",title:"সার্কিট সংযোগ করুন",bn:"ভার্চুয়াল switch বন্ধ করে indicator bulb-এর প্রতিক্রিয়া দেখুন।",en:"Close the conceptual circuit and observe the indicator bulb.",buttonLabel:"সার্কিট বন্ধ করুন",onAction:({scene})=>{scene.userData.circuitClosed=true;}},
{type:"drag",target:"electrodes.1",title:"দ্বিতীয় ইলেকট্রোড বসান",bn:"দ্বিতীয় electrode-টি বিপরীত পাশে স্থাপন করুন।",en:"Place the second electrode on the opposite side."},
{type:"button",title:"সমযোজী মডেলের সঙ্গে তুলনা",bn:"মডেলটি সমযোজী অবস্থায় বদলে আপেক্ষিক পাঠ তুলনা করুন।",en:"Switch to the covalent model and compare the relative index.",buttonLabel:"সমযোজী মডেল তুলনা",onAction:()=>{const el=document.querySelector('#kind');if(el){el.value='1';el.dispatchEvent(new Event('input',{bubbles:true}));}}}
],reset:({scene})=>{scene.userData.circuitClosed=false;const el=document.querySelector('#kind');if(el){el.value='0';el.dispatchEvent(new Event('input',{bubbles:true}));}}};
export function mount(item){if(!item||item.id!==EXPERIMENT_ID)throw new Error("Experiment route mismatch: "+EXPERIMENT_ID);return mountExperimentLab(item,workflow);}
