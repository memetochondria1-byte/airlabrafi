/* SSC soil model: distinguish sand, silt and clay samples over a soil profile. */
import { mountExperimentLab } from '../experiment-lab.js?v=20261223-7';
const EXPERIMENT_ID="ssc-a-soil";
const workflow={steps:[
{type:"drag",target:"samples.0",title:"বালুকণা শনাক্ত করুন",bn:"বালির নমুনা sieve-এর পাশে সরান।",en:"Move the sand sample beside the sieve."},
{type:"drag",target:"samples.1",title:"পলিকণা শনাক্ত করুন",bn:"পলির নমুনাটি আলাদা করে পর্যবেক্ষণ করুন।",en:"Move the silt sample for comparison."},
{type:"drag",target:"samples.2",title:"কাদাকণা শনাক্ত করুন",bn:"কাদার নমুনাটি অন্য দুই নমুনার সঙ্গে তুলনা করুন।",en:"Move the clay sample and compare it with the other fractions."},
{type:"button",title:"মাটির অনুপাত বদলান",bn:"বালির অনুপাত বাড়িয়ে স্তর ও মোট শতাংশের পরিবর্তন দেখুন।",en:"Increase the sand fraction and inspect the profile and total percentage.",buttonLabel:"বালি +৫%",onAction:()=>{const el=document.querySelector('#sand');if(el){el.value=String(Math.min(Number(el.max),Number(el.value)+5));el.dispatchEvent(new Event('input',{bubbles:true}));}}},
{type:"drag",target:"sieve",title:"ছাঁকনি পর্যবেক্ষণ",bn:"ছাঁকনির মডেলটি নমুনার পাশে স্থাপন করুন।",en:"Move the sieve model beside the soil samples."}
],reset:()=>{for(const [id,value] of [['sand',40],['silt',40],['clay',20]]){const el=document.querySelector('#'+id);if(el){el.value=String(value);el.dispatchEvent(new Event('input',{bubbles:true}));}}}};
export function mount(item){if(!item||item.id!==EXPERIMENT_ID)throw new Error("Experiment route mismatch: "+EXPERIMENT_ID);return mountExperimentLab(item,workflow);}
