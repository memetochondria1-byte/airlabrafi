/* SSC plant/animal cell comparison: labelled organelles and cell boundaries. */
import { mountExperimentLab } from '../experiment-lab.js?v=20261224-6';
const EXPERIMENT_ID="ssc-b-cell";
const workflow={steps:[
{type:"drag",target:"cellWall",title:"কোষপ্রাচীর শনাক্ত করুন",bn:"উদ্ভিদকোষের বাইরের cell wall-টি ধরে আলাদা করে দেখুন।",en:"Grab the outer cell wall of the plant-cell model."},
{type:"drag",target:"nucleus",title:"নিউক্লিয়াস শনাক্ত করুন",bn:"উদ্ভিদকোষের nucleus-টি সরিয়ে অবস্থান পর্যবেক্ষণ করুন।",en:"Move the nucleus to inspect its position."},
{type:"button",title:"উদ্ভিদকোষ নির্বাচন",bn:"কোষের ধরন উদ্ভিদকোষে রেখে বৈশিষ্ট্যগুলো মিলিয়ে নিন।",en:"Select the plant-cell view and compare its visible structures.",buttonLabel:"উদ্ভিদকোষ দেখুন",onAction:()=>{const el=document.querySelector('#cell');if(el){el.value='0';el.dispatchEvent(new Event('input',{bubbles:true}));}}},
{type:"drag",target:"vacuole",title:"বড় কোষগহ্বর দেখুন",bn:"উদ্ভিদকোষের বড় vacuole-টি ধরে সরান।",en:"Move the large central vacuole marker."},
{type:"button",title:"প্রাণীকোষের সঙ্গে তুলনা",bn:"প্রাণীকোষ নির্বাচন করে cell wall ও বড় vacuole-এর অনুপস্থিতি তুলনা করুন।",en:"Switch to the animal-cell view and compare the boundary and vacuole.",buttonLabel:"প্রাণীকোষ তুলনা",onAction:()=>{const el=document.querySelector('#cell');if(el){el.value='1';el.dispatchEvent(new Event('input',{bubbles:true}));}}}
],reset:()=>{const el=document.querySelector('#cell');if(el){el.value='0';el.dispatchEvent(new Event('input',{bubbles:true}));}}};
export function mount(item){if(!item||item.id!==EXPERIMENT_ID)throw new Error("Experiment route mismatch: "+EXPERIMENT_ID);return mountExperimentLab(item,workflow);}
