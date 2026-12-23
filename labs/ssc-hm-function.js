/* SSC linear-function explorer: slope, intercept and input-point manipulation. */
import { mountExperimentLab } from '../experiment-lab.js?v=20261223-6';
const EXPERIMENT_ID="ssc-hm-function";
const workflow={steps:[
{type:"drag",target:"slopeHandle",title:"ঢালের handle ধরুন",bn:"ঢাল নির্দেশক handle-টি ধরে সরান।",en:"Move the slope handle on the graph."},
{type:"drag",target:"interceptHandle",title:"ছেদকের handle ধরুন",bn:"y-অক্ষের ছেদক নির্দেশক handle-টি সরান।",en:"Move the y-intercept handle."},
{type:"drag",target:"inputPoint",title:"ইনপুট বিন্দু সরান",bn:"নির্বাচিত x-এর বিন্দুটি ধরে গ্রাফে স্থানান্তর করুন।",en:"Move the point representing the selected x input."},
{type:"button",title:"ঢাল পরিবর্তন",bn:"m-এর মান বদলে সরলরেখার ঢাল ও f(x) দেখুন।",en:"Change m and observe the line slope and function value.",buttonLabel:"ঢাল বাড়ান",onAction:()=>{const el=document.querySelector('#m');if(el){el.value=String(Math.min(Number(el.max),Number(el.value)+.1));el.dispatchEvent(new Event('input',{bubbles:true}));}}},
{type:"button",title:"ইনপুট পরিবর্তন",bn:"x-এর মান বদলে f(x)=mx+c-এর ফল তুলনা করুন।",en:"Change x and compare the value of f(x)=mx+c.",buttonLabel:"ইনপুট বদলান",onAction:()=>{const el=document.querySelector('#x');if(el){el.value=String(Math.min(Number(el.max),Number(el.value)+.5));el.dispatchEvent(new Event('input',{bubbles:true}));}}}
],reset:()=>{for(const [id,value] of [['m',2],['c',1],['x',3]]){const el=document.querySelector('#'+id);if(el){el.value=String(value);el.dispatchEvent(new Event('input',{bubbles:true}));}}}};
export function mount(item){if(!item||item.id!==EXPERIMENT_ID)throw new Error("Experiment route mismatch: "+EXPERIMENT_ID);return mountExperimentLab(item,workflow);}
