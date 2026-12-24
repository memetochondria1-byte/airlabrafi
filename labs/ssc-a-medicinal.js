/* SSC medicinal-plant identification: five labelled plant forms with leaves and roots. */
import { mountExperimentLab } from '../experiment-lab.js?v=20261224-6';
const EXPERIMENT_ID="ssc-a-medicinal";
const workflow={steps:[
{type:"drag",target:"plants.0",title:"প্রথম উদ্ভিদ শনাক্ত",bn:"প্রথম উদ্ভিদের stem marker-টি ধরে সরান।",en:"Move the stem marker of the first plant."},
{type:"drag",target:"leaves.0",title:"পাতার বৈশিষ্ট্য দেখুন",bn:"প্রথম উদ্ভিদের একটি leaf marker ধরে দেখুন।",en:"Move one leaf marker and inspect its shape."},
{type:"button",title:"নমুনা নির্বাচন বদলান",bn:"পরবর্তী ঔষধি উদ্ভিদ নির্বাচন করে নাম মিলিয়ে নিন।",en:"Select the next medicinal-plant example and match its name.",buttonLabel:"পরবর্তী উদ্ভিদ",onAction:()=>{const el=document.querySelector('#plant');if(el){el.value=String(Math.min(Number(el.max),Number(el.value)+1));el.dispatchEvent(new Event('input',{bubbles:true}));}}},
{type:"drag",target:"roots.0",title:"মূলের marker দেখুন",bn:"উদ্ভিদের root marker-টি ধরে সরান।",en:"Move a root marker to inspect the plant structure."},
{type:"button",title:"শেষ নমুনা তুলনা",bn:"শেষ নমুনাটি নির্বাচন করে specimen recognition result দেখুন।",en:"Select the final example and inspect the specimen-recognition result.",buttonLabel:"নিম নমুনা",onAction:()=>{const el=document.querySelector('#plant');if(el){el.value='2';el.dispatchEvent(new Event('input',{bubbles:true}));}}}
],reset:()=>{const el=document.querySelector('#plant');if(el){el.value='1';el.dispatchEvent(new Event('input',{bubbles:true}));}}};
export function mount(item){if(!item||item.id!==EXPERIMENT_ID)throw new Error("Experiment route mismatch: "+EXPERIMENT_ID);return mountExperimentLab(item,workflow);}
