/* SSC paddy-seed storage model: grains, bin lid, ventilation and moisture. */
import { mountExperimentLab } from '../experiment-lab.js?v=20261224-6';
const EXPERIMENT_ID="ssc-a-storage";
const workflow={steps:[
{type:"drag",target:"grains.0",title:"ধানবীজের নমুনা সরান",bn:"ধানবীজের একটি নমুনা storage bin-এর দিকে সরান।",en:"Move a paddy-seed sample toward the storage bin."},
{type:"drag",target:"lids.0",title:"ঢাকনা স্থাপন করুন",bn:"প্রথম storage bin-এর ঢাকনাটি অবস্থান করুন।",en:"Position the lid on the first storage bin."},
{type:"button",title:"আর্দ্রতা পরিবর্তন",bn:"আর্দ্রতার মান বাড়িয়ে illustrative storage-risk index দেখুন।",en:"Increase moisture and inspect the illustrative storage-risk index.",buttonLabel:"আর্দ্রতা +১%",onAction:()=>{const el=document.querySelector('#moisture');if(el){el.value=String(Math.min(Number(el.max),Number(el.value)+1));el.dispatchEvent(new Event('input',{bubbles:true}));}}},
{type:"drag",target:"vent",title:"বায়ু চলাচলের অংশ ধরুন",bn:"বায়ু চলাচলের অংশটি storage model-এ সরান।",en:"Move the ventilation component into the storage model."},
{type:"button",title:"সংরক্ষণের সময় বদলান",bn:"সময় বাড়িয়ে ঝুঁকি সূচকের পরিবর্তন তুলনা করুন।",en:"Increase storage time and compare the illustrative risk index.",buttonLabel:"সময় +৫ দিন",onAction:()=>{const el=document.querySelector('#days');if(el){el.value=String(Math.min(Number(el.max),Number(el.value)+5));el.dispatchEvent(new Event('input',{bubbles:true}));}}}
],reset:()=>{for(const [id,value] of [['moisture',12],['days',30]]){const el=document.querySelector('#'+id);if(el){el.value=String(value);el.dispatchEvent(new Event('input',{bubbles:true}));}}}};
export function mount(item){if(!item||item.id!==EXPERIMENT_ID)throw new Error("Experiment route mismatch: "+EXPERIMENT_ID);return mountExperimentLab(item,workflow);}
