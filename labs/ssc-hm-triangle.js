/* SSC triangle explorer: three vertices, side constraints and Heron's area. */
import { mountExperimentLab } from '../experiment-lab.js?v=20261223-6';
const EXPERIMENT_ID="ssc-hm-triangle";
const workflow={steps:[
{type:"drag",target:"vertices.0",title:"প্রথম শীর্ষবিন্দু ধরুন",bn:"ত্রিভুজের A শীর্ষবিন্দুটি ধরে অবস্থান পরিবর্তন করুন।",en:"Move vertex A of the triangle."},
{type:"drag",target:"vertices.1",title:"দ্বিতীয় শীর্ষবিন্দু ধরুন",bn:"B শীর্ষবিন্দুটি ধরে ত্রিভুজের বাহুর গঠন দেখুন।",en:"Move vertex B and inspect the side geometry."},
{type:"drag",target:"vertices.2",title:"তৃতীয় শীর্ষবিন্দু ধরুন",bn:"C শীর্ষবিন্দুটি সরিয়ে উচ্চতার পরিবর্তন লক্ষ্য করুন।",en:"Move vertex C and observe the altitude."},
{type:"button",title:"বাহু a পরিবর্তন",bn:"বাহু a-এর মান বদলে ত্রিভুজের শর্ত ও ক্ষেত্রফল দেখুন।",en:"Change side a and inspect the triangle inequality and area.",buttonLabel:"বাহু a বাড়ান",onAction:()=>{const el=document.querySelector('#a');if(el){el.value=String(Math.min(Number(el.max),Number(el.value)+.5));el.dispatchEvent(new Event('input',{bubbles:true}));}}},
{type:"button",title:"বাহু b পরিবর্তন",bn:"বাহু b বদলে Heron-এর সূত্রে নতুন ক্ষেত্রফল তুলনা করুন।",en:"Change side b and compare the new Heron-formula area.",buttonLabel:"বাহু b বাড়ান",onAction:()=>{const el=document.querySelector('#b');if(el){el.value=String(Math.min(Number(el.max),Number(el.value)+.5));el.dispatchEvent(new Event('input',{bubbles:true}));}}}
],reset:()=>{for(const [id,value] of [['a',5],['b',6],['c',7]]){const el=document.querySelector('#'+id);if(el){el.value=String(value);el.dispatchEvent(new Event('input',{bubbles:true}));}}}};
export function mount(item){if(!item||item.id!==EXPERIMENT_ID)throw new Error("Experiment route mismatch: "+EXPERIMENT_ID);return mountExperimentLab(item,workflow);}
