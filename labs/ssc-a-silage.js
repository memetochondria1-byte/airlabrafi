/* SSC silage preservation concept: silo cutaway, biomass layers, seal and gas markers. */
import { mountExperimentLab } from '../experiment-lab.js?v=20261224-6';
const EXPERIMENT_ID="ssc-a-silage";
const workflow={steps:[
{type:"drag",target:"biomass.0",title:"জৈব পদার্থের স্তর ধরুন",bn:"silo-এর ভেতরের conceptual biomass layer-টি সরান।",en:"Move one conceptual biomass layer inside the silo."},
{type:"drag",target:"seal",title:"সিলের অংশ স্থাপন",bn:"silo-এর উপরের seal-টি ধরে অবস্থান করুন।",en:"Position the seal at the top of the silo."},
{type:"button",title:"বায়ু-সংস্পর্শ পরিবর্তন",bn:"air-exposure index বাড়িয়ে gas marker-এর পরিবর্তন পর্যবেক্ষণ করুন।",en:"Increase the air-exposure index and observe the gas markers.",buttonLabel:"বায়ু-সংস্পর্শ +১০%",onAction:({apparatus})=>{const el=document.querySelector('#air');if(el){el.value=String(Math.min(Number(el.max),Number(el.value)+10));el.dispatchEvent(new Event('input',{bubbles:true}));}(apparatus.parts.gas||[]).forEach(o=>o.visible=true);}},
{type:"drag",target:"gas.0",title:"গ্যাস marker শনাক্ত",bn:"ধারণাগত gas marker-টি ধরে সরান।",en:"Move one conceptual gas marker."},
{type:"button",title:"আর্দ্রতা পরিবর্তন",bn:"আর্দ্রতার মান বদলে preservation index তুলনা করুন।",en:"Change moisture and compare the illustrative preservation index.",buttonLabel:"আর্দ্রতা +২%",onAction:()=>{const el=document.querySelector('#moisture');if(el){el.value=String(Math.min(Number(el.max),Number(el.value)+2));el.dispatchEvent(new Event('input',{bubbles:true}));}}}
],reset:()=>{for(const [id,value] of [['moisture',60],['air',20]]){const el=document.querySelector('#'+id);if(el){el.value=String(value);el.dispatchEvent(new Event('input',{bubbles:true}));}}}};
export function mount(item){if(!item||item.id!==EXPERIMENT_ID)throw new Error("Experiment route mismatch: "+EXPERIMENT_ID);return mountExperimentLab(item,workflow);}
