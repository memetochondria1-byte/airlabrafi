/* SSC carbonate gas model: virtual component placement and observation only. */
import { mountExperimentLab } from '../experiment-lab.js?v=20261225-01?v=20261224-16';
const EXPERIMENT_ID="ssc-c-gas";
const workflow={
 steps:[
  {type:"drag",target:"reagent",title:"কার্বনেট নমুনা ধরুন",bn:"ভার্চুয়াল নমুনাটি reaction flask-এর কাছে সরান।",en:"Move the virtual carbonate sample toward the reaction flask."},
  {type:"drag",target:"reactionFlask",title:"ফ্লাস্ক অবস্থান করুন",bn:"reaction flask-টি gas tube-এর নিচে সঠিক স্থানে রাখুন।",en:"Position the reaction flask under the gas tube."},
  {type:"button",title:"গ্যাস মডেল চালু",bn:"ধারণাগত reaction animation চালু করে bubble পর্যবেক্ষণ করুন।",en:"Start the conceptual reaction animation and observe the bubbles.",buttonLabel:"গ্যাস পর্যবেক্ষণ শুরু",onAction:({scene,apparatus})=>{scene.userData.gasStarted=true;(apparatus.parts.bubbles||[]).forEach(b=>b.visible=true);}},
  {type:"drag",target:"collectorBeaker",title:"সংগ্রাহক বসান",bn:"গ্যাস সংগ্রাহক beaker-টি delivery tube-এর নিচে আনুন।",en:"Move the collector beaker beneath the delivery tube."},
  {type:"button",title:"তাত্ত্বিক আয়তন তুলনা",bn:"সীমাবদ্ধ বিকারক থেকে STP-তে তাত্ত্বিক গ্যাসের আয়তন দেখুন।",en:"Compare the theoretical gas volume at STP from the limiting reagent.",buttonLabel:"তাত্ত্বিক আয়তন দেখুন",onAction:()=>{const n=Number(document.querySelector('#n')?.value||20),a=Number(document.querySelector('#a')?.value||25),r=document.querySelector('#result'),u=document.querySelector('#unit');if(r)r.textContent=(Math.min(n,a)*22.4).toFixed(1);if(u)u.textContent='mL at STP';}}
 ],
 reset:({scene,apparatus})=>{scene.userData.gasStarted=false;(apparatus.parts.bubbles||[]).forEach(b=>b.visible=false);}
};
export function mount(item){if(!item||item.id!==EXPERIMENT_ID)throw new Error("Experiment route mismatch: "+EXPERIMENT_ID);return mountExperimentLab(item,workflow);}
