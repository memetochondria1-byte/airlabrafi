/* SSC pond lime/fertilizer calculator: pond area, jar, lime and fertilizer markers. */
import { mountExperimentLab } from '../experiment-lab.js?v=20261223-9';
const EXPERIMENT_ID="ssc-a-lime";
const workflow={steps:[
{type:"drag",target:"jar",title:"পরিমাপের জার ধরুন",bn:"কাল্পনিক মাপার জারটি পুকুরের পাশে সরান।",en:"Move the illustrative measuring jar beside the pond."},
{type:"drag",target:"limeSample",title:"চুনের নমুনা শনাক্ত",bn:"চুনের sample marker-টি ধরে পর্যবেক্ষণ করুন।",en:"Move the lime sample marker for identification."},
{type:"button",title:"পুকুরের ক্ষেত্রফল বদলান",bn:"ক্ষেত্রফল বাড়িয়ে মোট কাল্পনিক ভরের পরিবর্তন দেখুন।",en:"Increase pond area and inspect the illustrative total mass.",buttonLabel:"ক্ষেত্রফল +১০০ m²",onAction:()=>{const el=document.querySelector('#area');if(el){el.value=String(Math.min(Number(el.max),Number(el.value)+100));el.dispatchEvent(new Event('input',{bubbles:true}));}}},
{type:"drag",target:"fertilizer",title:"সারের নমুনা ধরুন",bn:"সারের marker-টি চুনের নমুনা থেকে আলাদা করে সরান।",en:"Move the fertilizer marker separately from the lime sample."},
{type:"button",title:"কাল্পনিক হার বদলান",bn:"ব্যবহারকারী-নির্বাচিত হার পরিবর্তন করে ক্যালকুলেটর ফল তুলনা করুন।",en:"Change the user-selected illustrative rate and compare the result.",buttonLabel:"হার +১ g/m²",onAction:()=>{const el=document.querySelector('#rate');if(el){el.value=String(Math.min(Number(el.max),Number(el.value)+1));el.dispatchEvent(new Event('input',{bubbles:true}));}}}
],reset:()=>{for(const [id,value] of [['area',1000],['rate',20]]){const el=document.querySelector('#'+id);if(el){el.value=String(value);el.dispatchEvent(new Event('input',{bubbles:true}));}}}};
export function mount(item){if(!item||item.id!==EXPERIMENT_ID)throw new Error("Experiment route mismatch: "+EXPERIMENT_ID);return mountExperimentLab(item,workflow);}
