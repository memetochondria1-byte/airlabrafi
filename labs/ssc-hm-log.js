/* SSC logarithm explorer: logarithmic curve, selected point and base comparison. */
import { mountExperimentLab } from '../experiment-lab.js?v=20261223-6';
const EXPERIMENT_ID="ssc-hm-log";
const workflow={steps:[
{type:"drag",target:"point",title:"লগ বিন্দু ধরুন",bn:"নির্বাচিত সংখ্যার log point-টি ধরে সরান।",en:"Move the point representing the selected logarithm input."},
{type:"drag",target:"projection",title:"প্রক্ষেপ রেখা দেখুন",bn:"বিন্দুর উল্লম্ব projection-টি ধরে অবস্থান পর্যবেক্ষণ করুন।",en:"Move the vertical projection marker to inspect the graph coordinate."},
{type:"button",title:"ভিত্তি পরিবর্তন",bn:"লগের ভিত্তি b পরিবর্তন করে logᵦ(x)-এর মান তুলনা করুন।",en:"Change the logarithm base and compare log base b of x.",buttonLabel:"ভিত্তি বাড়ান",onAction:()=>{const el=document.querySelector('#b');if(el){el.value=String(Math.min(Number(el.max),Number(el.value)+1));el.dispatchEvent(new Event('input',{bubbles:true}));}}},
{type:"drag",target:"curve",title:"লগ বক্ররেখা ধরুন",bn:"লগারিদমিক curve-এর একটি অংশ ধরে সরান।",en:"Grab the logarithmic curve to inspect its shape."},
{type:"button",title:"সংখ্যা পরিবর্তন",bn:"x-এর মান বদলে log ও antilog-এর ফল তুলনা করুন।",en:"Change x and compare the logarithm and antilogarithm outputs.",buttonLabel:"x পরিবর্তন",onAction:()=>{const el=document.querySelector('#x');if(el){el.value=String(Math.min(Number(el.max),Number(el.value)+100));el.dispatchEvent(new Event('input',{bubbles:true}));}}}
],reset:()=>{for(const [id,value] of [['x',100],['b',2],['y',3]]){const el=document.querySelector('#'+id);if(el){el.value=String(value);el.dispatchEvent(new Event('input',{bubbles:true}));}}}};
export function mount(item){if(!item||item.id!==EXPERIMENT_ID)throw new Error("Experiment route mismatch: "+EXPERIMENT_ID);return mountExperimentLab(item,workflow);}
