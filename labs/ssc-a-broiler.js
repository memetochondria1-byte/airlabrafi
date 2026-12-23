/* SSC broiler feed-proportion model: bird markers, feed, feeder and waterer. */
import { mountExperimentLab } from '../experiment-lab.js?v=20261223-9';
const EXPERIMENT_ID="ssc-a-broiler";
const workflow={steps:[
{type:"drag",target:"birds.0",title:"পাখির নমুনা সরান",bn:"একটি broiler marker-টি খামারের মডেলে সরান।",en:"Move one broiler marker within the poultry-house model."},
{type:"drag",target:"feed.0",title:"খাদ্য marker ধরুন",bn:"কাল্পনিক feed portion-টি feeder-এর দিকে সরান।",en:"Move a hypothetical feed portion toward the feeder."},
{type:"button",title:"খাদ্যের অংশ বদলান",bn:"নির্বাচিত খাদ্য-উপাদানের শতকরা অংশ বাড়িয়ে ভর দেখুন।",en:"Increase the selected feed-component share and inspect its mass.",buttonLabel:"অংশ +৫%",onAction:()=>{const el=document.querySelector('#share');if(el){el.value=String(Math.min(Number(el.max),Number(el.value)+5));el.dispatchEvent(new Event('input',{bubbles:true}));}}},
{type:"drag",target:"feeder",title:"Feeder অবস্থান করুন",bn:"খাদ্য পাত্রটি পাখির মডেলের পাশে সরান।",en:"Position the feeder beside the bird markers."},
{type:"button",title:"মোট মিশ্রণ বদলান",bn:"মোট কাল্পনিক মিশ্রণের ভর বাড়িয়ে নির্বাচিত অংশের ভর তুলনা করুন।",en:"Increase total hypothetical mix mass and compare component mass.",buttonLabel:"মোট ভর +০.৫ kg",onAction:()=>{const el=document.querySelector('#mass');if(el){el.value=String(Math.min(Number(el.max),Number(el.value)+.5));el.dispatchEvent(new Event('input',{bubbles:true}));}}}
],reset:()=>{for(const [id,value] of [['mass',10],['share',20]]){const el=document.querySelector('#'+id);if(el){el.value=String(value);el.dispatchEvent(new Event('input',{bubbles:true}));}}}};
export function mount(item){if(!item||item.id!==EXPERIMENT_ID)throw new Error("Experiment route mismatch: "+EXPERIMENT_ID);return mountExperimentLab(item,workflow);}
