/* SSC pond model: fish, plankton, water clarity and natural-food indicators. */
import { mountExperimentLab } from '../experiment-lab.js?v=20261224-7';
const EXPERIMENT_ID="ssc-a-pond";
const workflow={steps:[
{type:"drag",target:"fish.0",title:"মাছের নমুনা সরান",bn:"পুকুরের একটি মাছের marker ধরে অন্য স্থানে সরান।",en:"Move one fish marker to a different area of the pond.",onAction:({apparatus})=>{const f=apparatus.parts.fish[0];if(f)f.userData.baseX=f.position.x;}},
{type:"drag",target:"plankton.0",title:"প্ল্যাঙ্কটন শনাক্ত",bn:"প্রাকৃতিক খাদ্যের একটি plankton marker ধরে সরান।",en:"Move a plankton marker representing natural pond food.",onAction:({apparatus})=>{const p=apparatus.parts.plankton[0];if(p)p.userData.baseY=p.position.y;}},
{type:"button",title:"পানির স্বচ্ছতা বদলান",bn:"স্বচ্ছতা সূচক পরিবর্তন করে পানির দৃশ্যমানতা দেখুন।",en:"Change the clarity index and observe the water appearance.",buttonLabel:"স্বচ্ছতা +৫%",onAction:()=>{const el=document.querySelector('#clarity');if(el){el.value=String(Math.min(Number(el.max),Number(el.value)+5));el.dispatchEvent(new Event('input',{bubbles:true}));}}},
{type:"drag",target:"feedMarkers.0",title:"প্রাকৃতিক খাদ্য marker সরান",bn:"পুকুরের খাদ্য-উপলভ্যতার marker-টি সরান।",en:"Move a marker representing natural food availability."},
{type:"button",title:"প্ল্যাঙ্কটন সূচক বাড়ান",bn:"plankton সূচক বাড়িয়ে relative pond-food index তুলনা করুন।",en:"Increase the plankton index and compare the relative pond-food index.",buttonLabel:"প্ল্যাঙ্কটন +৫%",onAction:()=>{const el=document.querySelector('#plankton');if(el){el.value=String(Math.min(Number(el.max),Number(el.value)+5));el.dispatchEvent(new Event('input',{bubbles:true}));}}}
],reset:()=>{for(const [id,value] of [['clarity',55],['plankton',65]]){const el=document.querySelector('#'+id);if(el){el.value=String(value);el.dispatchEvent(new Event('input',{bubbles:true}));}}}};
export function mount(item){if(!item||item.id!==EXPERIMENT_ID)throw new Error("Experiment route mismatch: "+EXPERIMENT_ID);return mountExperimentLab(item,workflow);}
