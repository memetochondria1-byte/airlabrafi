/* SSC respiration model: mitochondrion, substrate/energy markers and ATP output. */
import { mountExperimentLab } from '../experiment-lab.js?v=20261224-6';
const EXPERIMENT_ID="ssc-b-resp";
const workflow={steps:[
{type:"drag",target:"mito",title:"মাইটোকন্ড্রিয়া শনাক্ত করুন",bn:"কোষীয় শ্বসনের সঙ্গে যুক্ত mitochondrion মডেলটি ধরে দেখুন।",en:"Grab the mitochondrion model associated with cellular respiration."},
{type:"button",title:"শ্বসন মডেল চালু",bn:"ধারণাগত শ্বসন প্রবাহ চালু করে শক্তি ও ATP marker দৃশ্যমান করুন।",en:"Start the conceptual respiration flow and reveal energy and ATP markers.",buttonLabel:"শ্বসন প্রবাহ চালু",onAction:({scene,apparatus})=>{scene.userData.respirationActive=true;(apparatus.parts.energy||[]).forEach(o=>o.visible=true);(apparatus.parts.atp||[]).forEach(o=>o.visible=true);}},
{type:"drag",target:"energy.0",title:"শক্তির উপাদান সরান",bn:"শক্তি প্রবাহের একটি marker মাইটোকন্ড্রিয়ার দিকে সরান।",en:"Move an energy-input marker toward the mitochondrion.",onAction:({apparatus})=>{const o=apparatus.parts.energy[0];if(o)o.userData.baseX=o.position.x;}},
{type:"drag",target:"atp.0",title:"ATP শনাক্ত করুন",bn:"উৎপন্ন ATP marker-টি ধরে আলাদা করে দেখুন।",en:"Move an ATP output marker away from the mitochondrion."},
{type:"button",title:"তাপ নির্গমনের হার তুলনা",bn:"তাপমাত্রা পরিবর্তনের slider সামান্য বদলে সরলীকৃত শক্তি-হারের পাঠ তুলনা করুন।",en:"Adjust the temperature-change control and compare the idealized heat-release rate.",buttonLabel:"তাপমাত্রা পরিবর্তন",onAction:()=>{const el=document.querySelector('#dt');if(el){el.value=String(Math.min(Number(el.max),Number(el.value)+.1));el.dispatchEvent(new Event('input',{bubbles:true}));}}}
],reset:({scene,apparatus})=>{scene.userData.respirationActive=false;(apparatus.parts.energy||[]).forEach(o=>o.visible=false);(apparatus.parts.atp||[]).forEach(o=>o.visible=false);}};
export function mount(item){if(!item||item.id!==EXPERIMENT_ID)throw new Error("Experiment route mismatch: "+EXPERIMENT_ID);return mountExperimentLab(item,workflow);}
