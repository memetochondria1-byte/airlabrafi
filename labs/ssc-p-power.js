/* SSC power concept lab: lift a virtual load and time the work interval. */
import { mountExperimentLab } from '../experiment-lab.js?v=20261225-01?v=20261224-16';
const EXPERIMENT_ID="ssc-p-power";
const workflow={
 steps:[
  {type:"drag",target:"load",title:"ভার ধরুন",bn:"ভারটি ধরে নির্ধারিত উচ্চতায় তুলুন।",en:"Grab the virtual load and lift it to the marked height.",onAction:({scene,apparatus})=>{scene.userData.loadStartY=apparatus.parts.load.position.y;}},
  {type:"button",title:"সময় শুরু করুন",bn:"উত্তোলনের সময় মাপতে stopwatch শুরু করুন।",en:"Start the stopwatch for the lifting interval.",buttonLabel:"সময় শুরু",onAction:({scene})=>{scene.userData.timerStart=performance.now();}},
  {type:"drag",target:"load",title:"উচ্চতা পরিবর্তন করুন",bn:"ভারটিকে দ্বিতীয় উচ্চতায় সরিয়ে কাজের পরিবর্তন দেখুন।",en:"Move the load to the second height to change the work done.",onAction:({scene,apparatus})=>{scene.userData.liftHeight=Math.max(.2,Math.abs(apparatus.parts.load.position.y-(scene.userData.loadStartY??-.82)));}},
  {type:"button",title:"সময় থামান",bn:"ভার নির্ধারিত অবস্থানে এলে stopwatch থামান।",en:"Stop the stopwatch when the load reaches its position.",buttonLabel:"সময় থামান",onAction:({scene})=>{scene.userData.elapsed=Math.max(.1,(performance.now()-(scene.userData.timerStart||performance.now()))/1000);}},
  {type:"button",title:"ক্ষমতা গণনা করুন",bn:"mgh কাজকে মাপা সময় দিয়ে ভাগ করে ক্ষমতা নির্ণয় করুন।",en:"Calculate power as mgh divided by elapsed time.",buttonLabel:"ক্ষমতা গণনা",onAction:({scene})=>{const m=Number(document.querySelector('#m')?.value||60),h=scene.userData.liftHeight||Number(document.querySelector('#h')?.value||1.5),t=Math.max(.1,scene.userData.elapsed||1),r=document.querySelector('#result'),u=document.querySelector('#unit');if(r)r.textContent=(m*9.81*h/t).toFixed(2);if(u)u.textContent='W';}}
 ],
 reset:({scene})=>{scene.userData.timerStart=0;scene.userData.elapsed=0;scene.userData.loadStartY=undefined;scene.userData.liftHeight=undefined;}
};
export function mount(item){if(!item||item.id!==EXPERIMENT_ID)throw new Error("Experiment route mismatch: "+EXPERIMENT_ID);return mountExperimentLab(item,workflow);}
