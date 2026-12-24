/* SSC photosynthesis model: lamp, leaf, light rays and oxygen markers. */
import { mountExperimentLab } from '../experiment-lab.js?v=20261224-7';
const EXPERIMENT_ID="ssc-b-photo";
const workflow={steps:[
{type:"drag",target:"lamp",title:"আলোর উৎস ধরুন",bn:"ভার্চুয়াল lamp-টি পাতার দিকে সরান।",en:"Move the virtual lamp toward the leaf."},
{type:"drag",target:"leaf",title:"পাতা পর্যবেক্ষণ করুন",bn:"পাতার মডেলটি ধরে আলো পড়ার জায়গায় স্থাপন করুন।",en:"Position the leaf model in the illuminated area."},
{type:"button",title:"আলো চালু করুন",bn:"আলোর প্রাপ্যতা বাড়িয়ে আলোকরশ্মি ও অক্সিজেন কণার পরিবর্তন দেখুন।",en:"Increase light availability and observe the light rays and oxygen markers.",buttonLabel:"আলো বাড়ান",onAction:()=>{const el=document.querySelector('#light');if(el){el.value='90';el.dispatchEvent(new Event('input',{bubbles:true}));}}},
{type:"drag",target:"oxygen.0",title:"অক্সিজেন কণা শনাক্ত",bn:"পাতা থেকে বের হওয়া oxygen marker-টি ধরে সরান।",en:"Move an oxygen marker away from the leaf.",onAction:({apparatus})=>{const o=apparatus.parts.oxygen[0];if(o)o.userData.baseY=o.position.y;}},
{type:"button",title:"ক্লোরোফিলের প্রভাব তুলনা",bn:"ক্লোরোফিলের প্রাপ্যতা কমিয়ে আপেক্ষিক হারের পরিবর্তন দেখুন।",en:"Reduce chlorophyll availability and compare the relative-rate index.",buttonLabel:"ক্লোরোফিল তুলনা",onAction:()=>{const el=document.querySelector('#chlorophyll');if(el){el.value='35';el.dispatchEvent(new Event('input',{bubbles:true}));}}}
],reset:()=>{for(const [id,value] of [['light',70],['chlorophyll',80]]){const el=document.querySelector('#'+id);if(el){el.value=String(value);el.dispatchEvent(new Event('input',{bubbles:true}));}}}};
export function mount(item){if(!item||item.id!==EXPERIMENT_ID)throw new Error("Experiment route mismatch: "+EXPERIMENT_ID);return mountExperimentLab(item,workflow);}
