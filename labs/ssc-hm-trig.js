/* SSC trigonometry explorer: unit-circle angle, sine and cosine projections. */
import { mountExperimentLab } from '../experiment-lab.js?v=20261224-7';
const EXPERIMENT_ID="ssc-hm-trig";
const setAngle=(value)=>{const el=document.querySelector("#angle");if(el){el.value=String(Math.max(0,Math.min(89,Math.round(value))));el.dispatchEvent(new Event("input",{bubbles:true}));}};
const workflow={steps:[
{type:"drag",target:"angleHandle",title:"কোণ নির্দেশক ধরুন",bn:"unit circle-এর radius handle ধরে কোণ পরিবর্তন করুন।",en:"Move the radius handle to change the angle.",onAction:({apparatus})=>{const p=apparatus.parts.angleHandle.position;setAngle(Math.atan2(p.y,p.x)*180/Math.PI);}},
{type:"drag",target:"sinMarker",title:"সাইন প্রক্ষেপ সরান",bn:"sin θ নির্দেশক বিন্দুটি সরিয়ে বিপরীত বাহুর অনুপাত দেখুন।",en:"Move the sine marker and inspect the opposite-side ratio.",onAction:({apparatus})=>{const p=apparatus.parts.sinMarker.position;setAngle(Math.atan2(p.y/.72,p.x/.82)*180/Math.PI);}},
{type:"drag",target:"cosMarker",title:"কসাইন প্রক্ষেপ সরান",bn:"cos θ নির্দেশক বিন্দুটি সরিয়ে সন্নিহিত বাহুর অনুপাত দেখুন।",en:"Move the cosine marker and inspect the adjacent-side ratio.",onAction:({apparatus})=>{const p=apparatus.parts.cosMarker.position;setAngle(Math.atan2(p.y/.82,p.x/.72)*180/Math.PI);}},
{type:"button",title:"কোণ বাড়ান",bn:"কোণ ৫° বাড়িয়ে sin, cos ও tan-এর পরিবর্তন তুলনা করুন।",en:"Increase the angle by 5° and compare the three ratios.",buttonLabel:"কোণ +৫°",onAction:()=>setAngle(Number(document.querySelector('#angle').value)+5)},
{type:"button",title:"কোণ ৩০°-এ আনুন",bn:"পরিচিত ৩০° কোণে অনুপাতগুলো পর্যবেক্ষণ করুন।",en:"Set a reference angle of 30° and inspect the ratios.",buttonLabel:"৩০° রেফারেন্স",onAction:()=>setAngle(30)}
],reset:()=>setAngle(30)};
export function mount(item){if(!item||item.id!==EXPERIMENT_ID)throw new Error("Experiment route mismatch: "+EXPERIMENT_ID);return mountExperimentLab(item,workflow);}
