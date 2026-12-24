/* SSC supplementary-feed ratio model: ingredient samples, scoop, bowl and pellets. */
import { mountExperimentLab } from '../experiment-lab.js?v=20261224-6';
const EXPERIMENT_ID="ssc-a-feed";
const workflow={steps:[
{type:"drag",target:"ingredients.0",title:"উপাদানের নমুনা ধরুন",bn:"মিশ্রণের একটি কাল্পনিক উপাদান scoop-এর দিকে সরান।",en:"Move one hypothetical ingredient toward the scoop."},
{type:"drag",target:"scoop",title:"মাপার scoop ধরুন",bn:"scoop-টি mixing bowl-এর দিকে সরান।",en:"Move the scoop toward the mixing bowl."},
{type:"button",title:"প্রোটিন অংশ পরিবর্তন",bn:"প্রোটিন উপাদানের শতকরা অংশ বাড়িয়ে ভর গণনা দেখুন।",en:"Increase the protein-ingredient share and inspect its calculated mass.",buttonLabel:"প্রোটিন +৫%",onAction:()=>{const el=document.querySelector('#protein');if(el){el.value=String(Math.min(Number(el.max),Number(el.value)+5));el.dispatchEvent(new Event('input',{bubbles:true}));}}},
{type:"drag",target:"bowl",title:"মিশ্রণের পাত্র ধরুন",bn:"mixing bowl-টি পর্যবেক্ষণের স্থানে সরান।",en:"Move the mixing bowl into the observation area."},
{type:"button",title:"মোট মিশ্রণের ভর বদলান",bn:"মোট কাল্পনিক মিশ্রণের ভর বাড়িয়ে উপাদানের ভর তুলনা করুন।",en:"Increase the hypothetical total mix mass and compare component mass.",buttonLabel:"মোট ভর +১ kg",onAction:()=>{const el=document.querySelector('#total');if(el){el.value=String(Math.min(Number(el.max),Number(el.value)+1));el.dispatchEvent(new Event('input',{bubbles:true}));}}}
],reset:()=>{for(const [id,value] of [['total',10],['protein',25]]){const el=document.querySelector('#'+id);if(el){el.value=String(value);el.dispatchEvent(new Event('input',{bubbles:true}));}}}};
export function mount(item){if(!item||item.id!==EXPERIMENT_ID)throw new Error("Experiment route mismatch: "+EXPERIMENT_ID);return mountExperimentLab(item,workflow);}
