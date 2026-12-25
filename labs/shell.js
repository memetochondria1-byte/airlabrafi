/* Faraday-inspired full-screen shell shared by every Protiva LABS experiment. */
export function mountLabShell({item,level,subject,translate=(a)=>a}){
  const root=document.querySelector(".faraday-experiment-shell");
  if(!root)throw new Error("Protiva LABS shell root not found");
  root.classList.add("protiva-lab-shell");
  const stage=root.querySelector(".faraday-experiment-stage");
  const info=root.querySelector(".faraday-experiment-info");
  const controls=root.querySelector(".faraday-experiment-controls");
  const tutorial=root.querySelector(".faraday-tutorial-strip");
  const host=root.querySelector("#lab3d");
  if(!stage||!info||!host)throw new Error("Required lab shell regions are missing");
  if(controls&&!info.contains(controls)){controls.classList.add('plab-controls-nested');info.append(controls);}
  const wash=document.createElement("div");wash.className="plab-camera-wash";wash.setAttribute("aria-hidden","true");root.prepend(wash);
  const ambient=document.createElement("div");ambient.className="plab-ambient";ambient.setAttribute("aria-hidden","true");root.prepend(ambient);
  const top=root.querySelector(".faraday-experiment-topbar");
  top?.classList.add("plab-glass");
  const tag=top?.querySelector(".faraday-experiment-name");
  if(tag)tag.innerHTML='<span class="faraday-live-dot"></span><span>'+level+' · '+subject+' · '+item.paper+'</span>';
  const actions=top?.querySelector(".faraday-top-actions");
  if(actions){
    const tutorialButton=document.createElement("button");tutorialButton.type="button";tutorialButton.id="plab-tutorial-toggle";tutorialButton.className="plab-tutorial-toggle active";tutorialButton.innerHTML='<span>?</span> Tutorial <b>ON</b>';actions.append(tutorialButton);
    tutorialButton.addEventListener("click",()=>{const on=tutorialButton.classList.toggle("active");tutorialButton.querySelector("b").textContent=on?"ON":"OFF";if(tutorial)tutorial.hidden=!on;stepCard.classList.toggle("tutorial-off",!on);});
    const obsButton=document.createElement("button");obsButton.type="button";obsButton.id="plab-observation-toggle";obsButton.textContent="▤ Observation";actions.append(obsButton);
    obsButton.addEventListener("click",()=>root.querySelector(".lab-observation")?.classList.toggle("plab-observation-open"));
  }
  const meter=document.createElement("div");meter.className="plab-live-meter";meter.innerHTML='<div><span>LIVE READING</span><strong id="plab-meter-value">0.00</strong></div><i><b id="plab-meter-bar"></b></i>';
  info.querySelector(".faraday-panel-rule")?.after(meter);
  const resultNode=root.querySelector("#result");
  const syncMeter=()=>{const value=Number.parseFloat(resultNode?.textContent||"0");const max=Number(root.querySelector("#controls input[type=range]")?.max||100);meter.querySelector("strong").textContent=resultNode?.textContent||"0.00";meter.querySelector("b").style.width=Math.max(0,Math.min(100,Number.isFinite(value)?Math.abs(value)/Math.max(1,max)*100:0))+"%";};
  if(resultNode){const resultObserver=new MutationObserver(syncMeter);resultObserver.observe(resultNode,{childList:true,characterData:true,subtree:true});root._plabResultObserver=resultObserver;syncMeter();}
  const hint=document.createElement("div");hint.className="plab-gesture-hint plab-glass";hint.innerHTML='<span class="plab-hint-icon">⌖</span><span><b>Pinch to grab</b><small>Drag, place or turn the highlighted apparatus</small></span>';stage.append(hint);
  const label=document.createElement("div");label.className="plab-apparatus-label";label.innerHTML='<i></i> LIVE 3D APPARATUS <span>/</span> HAND INTERACTION';stage.append(label);
  const stepCard=document.createElement("section");stepCard.className="plab-step-card plab-glass";stepCard.innerHTML='<div class="plab-step-top"><strong id="plab-step-count">ধাপ ১ <small>/ ৬</small></strong><div class="plab-progress">'+Array.from({length:6},()=>'<i></i>').join("")+'</div></div><div class="plab-step-main"><div><h3 id="plab-step-title">যন্ত্রাংশ শনাক্ত করুন</h3><p id="plab-step-bn">যন্ত্রের নির্দিষ্ট অংশে ক্লিক বা pinch করে কাজ শুরু করুন।</p><small id="plab-step-en">Interact with the labelled apparatus part to begin.</small></div><div class="plab-next"><span>NEXT STEP</span><b id="plab-next-title">পরবর্তী ধাপ</b><small id="plab-next-en">Continue the experiment</small></div></div><div class="plab-step-foot"><span id="plab-gesture-status">WAITING FOR YOUR ACTION</span><span>HAND · MOUSE · TOUCH</span><div class="plab-step-buttons"><button type="button" id="plab-record-action" disabled>Record reading ↗</button><button type="button" id="plab-retry-action">↺ Retry</button></div></div>';
  stage.append(stepCard);
  const permission=document.createElement("div");permission.className="plab-permission";permission.id="plab-permission";permission.innerHTML='<div class="plab-permission-card plab-glass"><div class="plab-permission-symbol">◎</div><span>ক্যামেরাভিত্তিক ইন্টারঅ্যাকশন</span><h2>নিজের হাতে পরীক্ষা করুন</h2><p>স্বাভাবিক হাতের ভঙ্গিতে যন্ত্র পরিচালনা করতে ক্যামেরা চালু করুন। ভিডিও এই ডিভাইসেই প্রসেস হয়; কোথাও আপলোড বা রেকর্ড করা হয় না।</p><button type="button" id="plab-enable-camera">ক্যামেরা চালু করুন →</button><button type="button" id="plab-continue-mouse">মাউস/টাচ দিয়ে চালিয়ে যান</button><small>ক্যামেরা ব্যবহারে অনুমতি এবং নিরাপদ HTTPS সংযোগ প্রয়োজন।</small></div></div>';root.append(permission);
  const toast=document.createElement("div");toast.className="plab-toast";toast.id="plab-toast";toast.setAttribute("role","status");toast.setAttribute("aria-live","polite");root.append(toast);
  const infoToggle=document.createElement("button");infoToggle.className="plab-info-toggle";infoToggle.type="button";infoToggle.textContent="পরীক্ষার তথ্য";infoToggle.setAttribute("aria-expanded","false");stage.append(infoToggle);
  infoToggle.addEventListener("click",()=>{const open=info.classList.toggle("plab-info-open");infoToggle.setAttribute("aria-expanded",String(open));});
  const showPermission=()=>permission.classList.remove("hidden");
  const hidePermission=()=>permission.classList.add("hidden");
  permission.querySelector("#plab-continue-mouse").addEventListener("click",hidePermission);
  permission.querySelector("#plab-enable-camera").addEventListener("click",()=>{
    const cameraControl=root.querySelector("#lab3d-camera");
    if(!cameraControl){showToast("ক্যামেরা নিয়ন্ত্রণ প্রস্তুত নয়। মাউস/টাচ ব্যবহার করুন অথবা ল্যাব আবার খুলুন।");return;}
    if(cameraControl.disabled){showToast("ক্যামেরা চালু হচ্ছে…");return;}
    cameraControl.click();hidePermission();
  });
  const cameraStatus=root.querySelector("#lab3d-status");
  if(cameraStatus){const observer=new MutationObserver(()=>{const text=cameraStatus.textContent||"";root.classList.toggle("plab-camera-live",/LIVE|TRACKED|চালু|শনাক্ত/i.test(text));const status=root.querySelector("#plab-gesture-status");/* Keep camera status separate from experiment guidance. */});observer.observe(cameraStatus,{childList:true,subtree:true,characterData:true});root._plabObserver=observer;}
  const steps=[
    ["যন্ত্রাংশ শনাক্ত করুন","যন্ত্রের নির্দিষ্ট অংশে ক্লিক বা pinch করে কাজ শুরু করুন।","Identify the apparatus part"],
    ["নিয়ন্ত্রণ অংশ ধরুন","চিহ্নিত নিয়ন্ত্রণ অংশটি pinch করে ধরুন বা ক্লিক করুন।","Grab the highlighted control"],
    ["পরিবর্তন ঘটান","নির্দেশিত গতিতে যন্ত্রাংশ সরিয়ে পর্যবেক্ষণ করুন।","Move the part to change the experiment"],
    ["ফলাফল পর্যবেক্ষণ করুন","পরিবর্তনের সঙ্গে পাঠ কীভাবে বদলায় লক্ষ্য করুন।","Observe the live reading"],
    ["দ্বিতীয় action সম্পন্ন করুন","পরবর্তী যন্ত্রাংশে নির্দিষ্ট action প্রয়োগ করুন।","Complete the next apparatus action"],
    ["পাঠ নথিভুক্ত করুন","পরীক্ষণের ফলাফল observation table-এ যোগ করুন।","Record the observation"]
  ];
  function setStep(index,custom={}){
    const i=Math.max(0,Math.min(5,index)),s=steps[i];
    root.querySelector("#plab-step-count").innerHTML='ধাপ '+(i+1)+' <small>/ '+Number(custom.total||6)+'</small>';
    root.querySelector("#plab-step-title").textContent=custom.title||s[0];
    root.querySelector("#plab-step-bn").textContent=custom.bn||s[1];
    root.querySelector("#plab-step-en").textContent=custom.en||s[2];
    root.querySelector("#plab-next-title").textContent=custom.next||steps[Math.min(5,i+1)][0];
    root.querySelector("#plab-next-en").textContent=custom.nextEn||steps[Math.min(5,i+1)][2];
    root.querySelectorAll(".plab-progress i").forEach((el,n)=>{el.hidden=n>=Number(custom.total||6);el.classList.toggle("done",n<=i);});
  }
  const recordAction=root.querySelector("#plab-record-action");
  recordAction.addEventListener("click",()=>{root.querySelector("#lab-record-reading")?.click();root.querySelector(".lab-observation")?.classList.add("plab-observation-open");showToast("পাঠ পর্যবেক্ষণ সারণিতে যোগ হয়েছে।");});
  root.querySelector("#plab-retry-action").addEventListener("click",()=>root.querySelector("#reset-sim")?.click());
  const stepListener=e=>{const d=e.detail||{};setStep(d.step??0,d);if(d.recordEnabled!==undefined)recordAction.disabled=!d.recordEnabled;if(d.toast)showToast(d.toast);};
  window.addEventListener("protiva:lab-step",stepListener);
  function showToast(message){toast.textContent=message;toast.classList.add("show");clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>toast.classList.remove("show"),2200);}
  const toastListener=e=>showToast(e.detail?.message||"");
  window.addEventListener("protiva:lab-toast",toastListener);
  setStep(0);
  return{setStep,showToast,dispose(){window.removeEventListener("protiva:lab-step",stepListener);window.removeEventListener("protiva:lab-toast",toastListener);root._plabObserver?.disconnect();root._plabResultObserver?.disconnect();meter.remove();permission.remove();wash.remove();ambient.remove();hint.remove();label.remove();stepCard.remove();toast.remove();infoToggle.remove();root.classList.remove("protiva-lab-shell");}};
}
