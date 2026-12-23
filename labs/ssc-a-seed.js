/* SSC seed identification: six distinct botanical/agricultural sample models. */
import { mountExperimentLab } from '../experiment-lab.js?v=20261223-8';
const EXPERIMENT_ID="ssc-a-seed";
const workflow={steps:[
{type:"drag",target:"seeds.0",title:"প্রথম নমুনা শনাক্ত",bn:"প্রথম seed sample-টি ধরে পর্যবেক্ষণ স্থানে সরান।",en:"Move the first seed sample into the observation area."},
{type:"drag",target:"sprouts.0",title:"অঙ্কুরের গঠন দেখুন",bn:"প্রথম নমুনার অঙ্কুর marker-টি ধরে দেখুন।",en:"Move the sprout marker associated with the sample."},
{type:"button",title:"নমুনা শ্রেণি বদলান",bn:"পরবর্তী নমুনা নির্বাচন করে বীজ/উদ্ভিদাংশের গঠন তুলনা করুন।",en:"Select the next sample and compare its botanical form.",buttonLabel:"পরবর্তী নমুনা",onAction:()=>{const el=document.querySelector('#sample');if(el){el.value=String(Math.min(Number(el.max),Number(el.value)+1));el.dispatchEvent(new Event('input',{bubbles:true}));}}},
{type:"drag",target:"seeds.4",title:"পঞ্চম নমুনা ধরুন",bn:"পঞ্চম নমুনার আকার ও গঠন অন্য নমুনার সঙ্গে তুলনা করুন।",en:"Move the fifth sample and compare its shape with the others."},
{type:"button",title:"ষষ্ঠ নমুনা নির্বাচন",bn:"শেষ নমুনা নির্বাচন করে classification result পড়ুন।",en:"Select the final sample and read the classification result.",buttonLabel:"ষষ্ঠ নমুনা",onAction:()=>{const el=document.querySelector('#sample');if(el){el.value='6';el.dispatchEvent(new Event('input',{bubbles:true}));}}}
],reset:()=>{const el=document.querySelector('#sample');if(el){el.value='1';el.dispatchEvent(new Event('input',{bubbles:true}));}}};
export function mount(item){if(!item||item.id!==EXPERIMENT_ID)throw new Error("Experiment route mismatch: "+EXPERIMENT_ID);return mountExperimentLab(item,workflow);}
