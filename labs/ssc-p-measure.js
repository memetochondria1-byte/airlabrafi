/* SSC slide-caliper lab: five ordered component actions plus a recorded reading. */
import { mountExperimentLab } from '../experiment-lab.js?v=20261224-7';
const EXPERIMENT_ID="ssc-p-measure";
const workflow={
 steps:[
  {type:"drag",target:"slider",title:"স্লাইডার ধরুন",bn:"ক্যালিপার্সের চলমান jaw ধরে scale বরাবর সরান।",en:"Grab the moving jaw and slide it along the beam.",error:"চলমান jaw-তেই drag করুন।"},
  {type:"drag",target:"sampleBody",title:"নমুনা বসান",bn:"আয়তাকার নমুনাটি jaws-এর মাঝখানে স্থাপন করুন।",en:"Place the cuboid sample between the jaws."},
  {type:"drag",target:"edge",title:"প্রস্থের দিক মিলান",bn:"নমুনার পাশের edge ধরে ঘুরিয়ে সঠিক মুখটি মাপের দিকে আনুন।",en:"Reposition the sample edge to present the next dimension."},
  {type:"drag",target:"slider",title:"জ’ বন্ধ করুন",bn:"চলমান jaw-টি নমুনার গায়ে আলতোভাবে আনুন।",en:"Slide the jaw until it meets the sample."},
  {type:"button",title:"স্কেল লক করুন",bn:"মাপ স্থির করে আয়তনের পাঠ প্রস্তুত করুন।",en:"Lock the scale and prepare the volume reading.",buttonLabel:"স্কেল লক ও পাঠ প্রস্তুত"}
 ],
 reset:({scene})=>{scene.userData.caliperLocked=false;}
};
export function mount(item){if(!item||item.id!==EXPERIMENT_ID)throw new Error("Experiment route mismatch: "+EXPERIMENT_ID);return mountExperimentLab(item,workflow);}
