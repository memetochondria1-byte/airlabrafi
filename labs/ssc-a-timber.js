/* SSC round-timber volume model: cylindrical log, cross-section, measuring tape and rings. */
import { mountExperimentLab } from '../experiment-lab.js?v=20261224-6';
const EXPERIMENT_ID="ssc-a-timber";
const workflow={steps:[
{type:"drag",target:"log",title:"গোল কাঠের নমুনা ধরুন",bn:"গোল কাঠের log-টি ধরে মাপার স্থানে সরান।",en:"Move the round timber log into the measuring area."},
{type:"drag",target:"tape",title:"মাপার ফিতা ধরুন",bn:"দৈর্ঘ্য নির্দেশক measuring tape-টি log-এর পাশে সরান।",en:"Move the measuring tape alongside the log."},
{type:"button",title:"ব্যাস পরিবর্তন",bn:"ব্যাসের মান বাড়িয়ে cross-section ও আয়তনের পরিবর্তন দেখুন।",en:"Increase diameter and inspect the cross-section and volume.",buttonLabel:"ব্যাস +১ cm",onAction:()=>{const el=document.querySelector('#d');if(el){el.value=String(Math.min(Number(el.max),Number(el.value)+1));el.dispatchEvent(new Event('input',{bubbles:true}));}}},
{type:"drag",target:"rings.0",title:"বৃদ্ধি বলয় দেখুন",bn:"কাঠের একটি growth-ring marker ধরে সরান।",en:"Move one growth-ring marker on the timber cross-section."},
{type:"button",title:"দৈর্ঘ্য পরিবর্তন",bn:"দৈর্ঘ্য বাড়িয়ে ঘনফলের পরিবর্তন তুলনা করুন।",en:"Increase length and compare the resulting volume.",buttonLabel:"দৈর্ঘ্য +৫ cm",onAction:()=>{const el=document.querySelector('#l');if(el){el.value=String(Math.min(Number(el.max),Number(el.value)+5));el.dispatchEvent(new Event('input',{bubbles:true}));}}}
],reset:()=>{for(const [id,value] of [['d',30],['l',200]]){const el=document.querySelector('#'+id);if(el){el.value=String(value);el.dispatchEvent(new Event('input',{bubbles:true}));}}}};
export function mount(item){if(!item||item.id!==EXPERIMENT_ID)throw new Error("Experiment route mismatch: "+EXPERIMENT_ID);return mountExperimentLab(item,workflow);}
