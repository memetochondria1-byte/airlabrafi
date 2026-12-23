/* SSC flower whorl model: independently selectable sepals, petals, stamens and carpels. */
import { mountExperimentLab } from '../experiment-lab.js?v=20261223-6';
const EXPERIMENT_ID="ssc-b-flower";
const workflow={steps:[
{type:"drag",target:"sepals.0",title:"বৃতি শনাক্ত করুন",bn:"ফুলের বাইরের সবুজ sepal-টি ধরে সরান।",en:"Grab and move one outer green sepal."},
{type:"drag",target:"petals.0",title:"পাপড়ি শনাক্ত করুন",bn:"রঙিন petal-টি ধরে আলাদা করে দেখুন।",en:"Grab and move one coloured petal."},
{type:"drag",target:"stamens.0",title:"পুংকেশর শনাক্ত করুন",bn:"ফুলের ভেতরের stamen অংশটি ধরে দেখুন।",en:"Grab one stamen from the inner whorl."},
{type:"drag",target:"carpels.0",title:"গর্ভকেশর শনাক্ত করুন",bn:"কেন্দ্রীয় carpel অংশটি ধরে সরান।",en:"Grab and move the central carpel marker."},
{type:"button",title:"স্তবকের সংখ্যা তুলনা",bn:"পাপড়ির সংখ্যা পরিবর্তন করে K, C, A ও G স্তবকের মোট অংশসংখ্যা দেখুন।",en:"Change the petal count and compare the four-whorl total.",buttonLabel:"পাপড়ির সংখ্যা বদলান",onAction:()=>{const el=document.querySelector('#c');if(el){el.value=String(Math.min(Number(el.max),Number(el.value)+1));el.dispatchEvent(new Event('input',{bubbles:true}));}}}
],reset:()=>{for(const [id,value] of [['k',4],['c',4],['a',6],['g',1]]){const el=document.querySelector('#'+id);if(el){el.value=String(value);el.dispatchEvent(new Event('input',{bubbles:true}));}}}};
export function mount(item){if(!item||item.id!==EXPERIMENT_ID)throw new Error("Experiment route mismatch: "+EXPERIMENT_ID);return mountExperimentLab(item,workflow);}
