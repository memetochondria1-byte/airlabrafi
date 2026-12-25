/* SSC inclined-plane lab: cart travel and a student-operated stopwatch. */
import { mountExperimentLab } from '../experiment-lab.js?v=20261225-01?v=20261224-16';
const EXPERIMENT_ID="ssc-p-speed";
const workflow={
 steps:[
  {type:"drag",target:"cart",title:"কার্ট ধরুন",bn:"ঢালু তলের উপর কার্টটি ধরে প্রারম্ভিক স্থানে আনুন।",en:"Grab the cart and position it at the start of the ramp.",onAction:({scene,apparatus})=>{scene.userData.cartStartX=apparatus.parts.cart.position.x;}},
  {type:"button",title:"স্টপওয়াচ শুরু",bn:"কার্ট ছাড়ার আগে virtual stopwatch চালু করুন।",en:"Start the virtual stopwatch before the cart run.",buttonLabel:"স্টপওয়াচ শুরু"},
  {type:"drag",target:"cart",title:"কার্ট চালান",bn:"কার্টটি ঢাল বরাবর নিচের marker পর্যন্ত টেনে নিন।",en:"Move the cart down the incline to the finish marker.",onAction:({scene,apparatus})=>{const d=Number(document.querySelector("#d")?.value||2);scene.userData.measuredDistance=Math.max(.1,Math.abs(apparatus.parts.cart.position.x-(scene.userData.cartStartX??-1))/2.2*d);}},
  {type:"button",title:"স্টপওয়াচ থামান",bn:"কার্ট finish marker-এ পৌঁছালে সময় থামান।",en:"Stop the stopwatch when the cart reaches the finish.",buttonLabel:"স্টপওয়াচ থামান",onAction:({scene})=>{const d=scene.userData.measuredDistance||Number(document.querySelector('#d')?.value||2),elapsed=Math.max(.1,(performance.now()-(scene.userData.timerStart||performance.now()))/1000);scene.userData.elapsed=elapsed;const r=document.querySelector('#result'),u=document.querySelector('#unit');if(r)r.textContent=(d/elapsed).toFixed(3);if(u)u.textContent='m/s';}},
  {type:"button",title:"গড় দ্রুতি নির্ণয়",bn:"মোট দূরত্ব ও মাপা সময় দিয়ে গড় দ্রুতি নির্ণয় করুন।",en:"Calculate average speed from distance and elapsed time.",buttonLabel:"গড় দ্রুতি নির্ণয়",onAction:({scene})=>{const d=scene.userData.measuredDistance||Number(document.querySelector('#d')?.value||2),t=Math.max(.1,scene.userData.elapsed||1),r=document.querySelector('#result'),u=document.querySelector('#unit');if(r)r.textContent=(d/t).toFixed(3);if(u)u.textContent='m/s';}}
 ],
 reset:({scene})=>{scene.userData.timerStart=0;scene.userData.elapsed=0;scene.userData.cartStartX=undefined;scene.userData.measuredDistance=undefined;}
};
workflow.steps[1].onAction=({scene})=>{scene.userData.timerStart=performance.now();};
export function mount(item){if(!item||item.id!==EXPERIMENT_ID)throw new Error("Experiment route mismatch: "+EXPERIMENT_ID);return mountExperimentLab(item,workflow);}
