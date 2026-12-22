const $=s=>document.querySelector(s);
const data=[
["physics","Science","⚛","পদার্থবিজ্ঞান","Physics","ভৌত রাশি, গতি, বল, শক্তি, চাপ, তাপ, তরঙ্গ, আলো, বিদ্যুৎ ও চৌম্বকত্ব",["ভৌত রাশি ও পরিমাপ","গতি","বল","কাজ, ক্ষমতা ও শক্তি","পদার্থের অবস্থা ও চাপ","তাপ","তরঙ্গ ও শব্দ","আলোর প্রতিফলন","আলোর প্রতিসরণ","স্থির ও চল বিদ্যুৎ","চৌম্বক ক্রিয়া","তড়িৎচৌম্বক আবেশ","আধুনিক পদার্থবিজ্ঞান","ভেক্টর","গতিবিদ্যা","নিউটনীয় বলবিদ্যা","মহাকর্ষ","পর্যাবৃত্ত গতি","তাপগতিবিদ্যা","জ্যামিতিক ও ভৌত আলোকবিজ্ঞান","সেমিকন্ডাক্টর"]],
["chemistry","Science","⚗","রসায়ন","Chemistry","পরমাণু, পর্যায় সারণি, বন্ধন, বিক্রিয়া, দ্রবণ, অম্ল-ক্ষার ও জৈব রসায়ন",["পদার্থের অবস্থা","পদার্থের গঠন","পর্যায় সারণি","রাসায়নিক বন্ধন","রাসায়নিক বিক্রিয়া","মোল ও গণনা","অম্ল, ক্ষারক ও লবণ","ধাতু ও অধাতু","পরিবেশ রসায়ন","গুণগত রসায়ন","জৈব রসায়ন","পরিমাণগত রসায়ন","তড়িৎ রসায়ন","অর্থনৈতিক রসায়ন"]],
["biology","Science","🧬","জীববিজ্ঞান","Biology","কোষ, উদ্ভিদ, মানবদেহ, বংশগতি, বিবর্তন ও বাস্তুতন্ত্র",["জীবন পাঠ","জীবকোষ ও টিস্যু","কোষ বিভাজন","জীবনীশক্তি","খাদ্য ও পুষ্টি","জীবে পরিবহন","গ্যাসীয় বিনিময়","রেচন","চলন ও সমন্বয়","প্রজনন","বংশগতি ও বিবর্তন","অণুজীব","উদ্ভিদ শারীরতত্ত্ব","জীবপ্রযুক্তি","প্রাণীর বিভিন্নতা","মানবদেহের শারীরবৃত্ত","পরিবেশ ও সংরক্ষণ"]],
["highermath","Science","∑","উচ্চতর গণিত","Higher Mathematics","বীজগণিত, জ্যামিতি, ত্রিকোণমিতি, ভেক্টর, ক্যালকুলাস ও সম্ভাবনা",["সেট ও ফাংশন","বীজগণিত","জ্যামিতি","ত্রিকোণমিতি","সূচক ও লগারিদম","স্থানাঙ্ক জ্যামিতি","ভেক্টর","ঘন জ্যামিতি","ম্যাট্রিক্স ও নির্ণায়ক","সরলরেখা ও বৃত্ত","বিন্যাস ও সমাবেশ","ফাংশন ও লেখচিত্র","অন্তরীকরণ","যোগজীকরণ","স্থিতিবিদ্যা","সমতলে কণার গতি","সম্ভাবনা"]],
["math","Science","📐","সাধারণ গণিত","General Mathematics","সংখ্যা, বীজগণিত, জ্যামিতি, পরিমিতি, ত্রিকোণমিতি ও পরিসংখ্যান",["বাস্তব সংখ্যা","সেট ও ফাংশন","বীজগাণিতিক রাশি","সূচক ও লগারিদম","সমীকরণ","রেখা, কোণ ও ত্রিভুজ","ব্যবহারিক জ্যামিতি","বৃত্ত","ত্রিকোণমিতি","দূরত্ব ও উচ্চতা","সসীম ধারা","সদৃশতা ও প্রতিসাম্য","ক্ষেত্রফল","পরিমিতি","পরিসংখ্যান"]],
["ict","Common","⌘","তথ্য ও যোগাযোগ প্রযুক্তি","ICT","ডিজিটাল ডিভাইস, সংখ্যা পদ্ধতি, লজিক, নেটওয়ার্ক, ওয়েব ও প্রোগ্রামিং",["তথ্য ও যোগাযোগ প্রযুক্তি","কম্পিউটার ও নিরাপত্তা","ইন্টারনেট","লেখালেখি ও হিসাব","মাল্টিমিডিয়া","প্রোগ্রামিং","নেটওয়ার্কিং","সংখ্যা পদ্ধতি ও ডিজিটাল ডিভাইস","HTML ও ওয়েব ডিজাইন","ডেটাবেজ"]],
["agri","Science","🌱","কৃষিশিক্ষা","Agriculture Studies","মাটি, বীজ, ফসল, সেচ, সার, মৎস্য ও প্রাণিসম্পদ",["কৃষি প্রযুক্তি","কৃষি উপকরণ","কৃষি ও জলবায়ু","ফসল উৎপাদন","বনায়ন","মৎস্য সম্পদ","পশুসম্পদ","মৃত্তিকা বিজ্ঞান","সেচ ও পানি ব্যবস্থাপনা","কৃষি অর্থনীতি"]],
["geo","Humanities","🌍","ভূগোল ও পরিবেশ","Geography & Environment","মানচিত্র, ভূ-প্রকৃতি, আবহাওয়া, জলবায়ু, জনসংখ্যা ও সম্পদ",["মহাবিশ্ব ও পৃথিবী","মানচিত্র পঠন","পৃথিবীর গঠন","বায়ুমণ্ডল","বারিমণ্ডল","জনসংখ্যা","সম্পদ ও অর্থনীতি","বাংলাদেশের ভূগোল","প্রাকৃতিক ভূগোল","জলবায়ু ও পরিবেশ","দুর্যোগ ব্যবস্থাপনা"]],
["economics","Humanities","📈","অর্থনীতি","Economics","চাহিদা, যোগান, বাজার, উৎপাদন, জাতীয় আয়, মুদ্রা ও অর্থনীতি",["অর্থনীতির পরিচয়","মৌলিক ধারণা","উপযোগ, চাহিদা ও যোগান","উৎপাদন ও ব্যয়","বাজার","জাতীয় আয়","মুদ্রা ও ব্যাংক","বেকারত্ব ও মুদ্রাস্ফীতি","বাংলাদেশের অর্থনীতি","আন্তর্জাতিক বাণিজ্য"]],
["civics","Humanities","⚖","পৌরনীতি ও সুশাসন","Civics & Good Governance","রাষ্ট্র, নাগরিকত্ব, সংবিধান, সরকার, গণতন্ত্র ও সুশাসন",["রাষ্ট্র ও নাগরিকতা","আইন, স্বাধীনতা ও সাম্য","সরকারব্যবস্থা","সংবিধান","গণতন্ত্র ও নির্বাচন","সুশাসন","ই-গভর্ন্যান্স","নাগরিক অধিকার","রাজনৈতিক দল ও নেতৃত্ব"]],
["history","Humanities","🏛","ইতিহাস","History","ঐতিহাসিক কালপঞ্জি, সভ্যতা, মানচিত্র ও সামাজিক পরিবর্তন",["ইতিহাস পরিচিতি","প্রাচীন সভ্যতা","প্রাচীন বাংলার ইতিহাস","মধ্যযুগের বাংলা","ইউরোপীয়দের আগমন","ব্রিটিশ শাসন","ভাষা আন্দোলন","স্বাধীনতা আন্দোলন","মুক্তিযুদ্ধ","আধুনিক বিশ্ব"]],
["accounting","Business","▤","হিসাববিজ্ঞান","Accounting","লেনদেন, জাবেদা, খতিয়ান, রেওয়ামিল ও আর্থিক বিবরণী",["হিসাববিজ্ঞানের পরিচিতি","লেনদেন","হিসাব সমীকরণ","জাবেদা","খতিয়ান","রেওয়ামিল","আর্থিক বিবরণী","ব্যাংক সমন্বয়","অংশীদারি হিসাব","কোম্পানি হিসাব"]],
["finance","Business","৳","ফিন্যান্স, ব্যাংকিং ও বিমা","Finance, Banking & Insurance","অর্থের সময়মূল্য, সুদ, ব্যাংকিং, বিনিয়োগ ধারণা ও ঝুঁকি",["অর্থায়নের ধারণা","অর্থের সময়মূল্য","ঝুঁকি ও মুনাফা","মূলধন ব্যয়","দীর্ঘমেয়াদি অর্থায়ন","মূলধন বাজেটিং","ব্যাংকিং ব্যবস্থা","কেন্দ্রীয় ব্যাংক","বিমা"]],
["business","Business","▦","ব্যবসায় উদ্যোগ","Business Entrepreneurship","ব্যবসায় পরিকল্পনা, মালিকানা, ব্যবস্থাপনা, উৎপাদন ও বিপণন",["ব্যবসায়ের পরিচিতি","ব্যবসায় পরিবেশ","মালিকানার ধরন","ব্যবসায় পরিকল্পনা","ব্যবস্থাপনা","সংগঠন ও নেতৃত্ব","উৎপাদন ব্যবস্থাপনা","বিপণন","ব্যবসায় অর্থায়ন"]],
["bangla","Common","ক","বাংলা","Bangla","সাহিত্য, ভাষা, ব্যাকরণ, রচনা ও পাঠ-বোঝার activity",["গদ্য পাঠ","কবিতা পাঠ","সহপাঠ","বাংলা ব্যাকরণ","ধ্বনি ও বর্ণ","শব্দ ও পদ","বাক্য ও বিরামচিহ্ন","নির্মিতি ও লিখন"]],
["english","Common","A","ইংরেজি","English","Reading, vocabulary, grammar, sentence structure ও writing practice",["Reading comprehension","Vocabulary","Grammar","Sentence transformation","Tense and verb forms","Voice and narration","Paragraph and email","Composition"]],
["religion","Common","✧","ধর্ম ও নৈতিক শিক্ষা","Religion & Moral Education","নৈতিক ধারণা, মূল্যবোধ, ইতিহাস ও guided learning",["বিশ্বাস ও নৈতিকতা","ধর্মীয় আচার","নৈতিক গুণাবলি","আদর্শ জীবন","মানবিক মূল্যবোধ"]],
["logic","Humanities","◇","যুক্তিবিদ্যা","Logic","যুক্তি, বচন, অনুমান, সত্যক সারণি ও বৈধতা",["যুক্তিবিদ্যার পরিচয়","বচন ও শ্রেণিবিভাগ","অনুমান","অবরোহ যুক্তি","আরোহ যুক্তি","সত্যক সারণি","যুক্তির বৈধতা"]],
["statistics","Humanities","▥","পরিসংখ্যান","Statistics","তথ্য, সারণি, গ্রাফ, গড়, বিচ্যুতি, সহসম্বন্ধ ও সম্ভাবনা",["তথ্য ও উপাত্ত","গড়, মধ্যক ও প্রচুরক","সারণি ও লেখচিত্র","বিচ্যুতি","সহসম্বন্ধ ও রিগ্রেশন","সম্ভাবনা","সূচক সংখ্যা"]],
["psychology","Humanities","◉","মনোবিজ্ঞান","Psychology","অনুভূতি, মনোযোগ, স্মৃতি, শেখা, চিন্তা ও আচরণ",["মনোবিজ্ঞানের পরিচয়","অনুভূতি ও প্রত্যক্ষণ","মনোযোগ","শিখন","স্মৃতি","চিন্তা ও বুদ্ধি","প্রেষণা ও আবেগ"]],
["socialwork","Humanities","♧","সমাজকর্ম","Social Work","সমাজ, সামাজিক সমস্যা, কল্যাণ, কেস স্টাডি ও কমিউনিটি উন্নয়ন",["সমাজকর্মের ধারণা","সমাজ ও ব্যক্তি","সামাজিক সমস্যা","সমাজকল্যাণ","কমিউনিটি উন্নয়ন"]],
["islamichistory","Humanities","☼","ইসলামের ইতিহাস ও সংস্কৃতি","Islamic History & Culture","সভ্যতা, ঐতিহাসিক মানচিত্র, শাসনব্যবস্থা ও সাংস্কৃতিক বিকাশ",["ইসলামপূর্ব আরব","ইসলামের আবির্ভাব","খুলাফায়ে রাশেদিন","উমাইয়া ও আব্বাসীয়","স্পেনের মুসলিম সভ্যতা","উপমহাদেশে মুসলিম শাসন","বাংলার মুসলিম শাসন"]],
["home","Common","⌂","গার্হস্থ্য বিজ্ঞান","Home Science","পুষ্টি, খাদ্যগোষ্ঠী, বাজেট, বস্ত্র ও গৃহ ব্যবস্থাপনা",["খাদ্য ও পুষ্টি","স্বাস্থ্য ও পরিচ্ছন্নতা","বস্ত্র ও পোশাক","শিশু বিকাশ","পরিবার সম্পদ ব্যবস্থাপনা","গৃহ ব্যবস্থাপনা"]]
];
let level="SSC",group="All",lang="bn",selected=null;
const tr=(bn,en)=>lang==="bn"?bn:en;
function chapterInfo(s){
 const info=window.ProtivaCurriculum?.[level]?.[s[0]];
 if(info&&Array.isArray(info.items))return info;
 return {items:Array.isArray(s[6])?s[6]:[],term:"TOPIC",statusBn:"বিষয়ভিত্তিক টপিক সূচি · পূর্ণ সিলেবাস অডিট বাকি",statusEn:"Topic index only · full syllabus audit pending"};
}
function chapters(s){const items=chapterInfo(s).items;return Array.isArray(items)?items.slice():[];}
// Defensive chapter-list fallback keeps subject cards and search renderable when a curriculum entry is absent.
function chapterPlural(s){return chapterInfo(s).term==="CHAPTER"?"CHAPTERS":"TOPICS";}
function chapterSingular(s){return chapterInfo(s).term==="CHAPTER"?"CHAPTER":"TOPIC";}
function chapterStatus(s){return tr(chapterInfo(s).statusBn,chapterInfo(s).statusEn);}
function render(){
 const q=$("#search").value.toLowerCase().trim();
 const list=data.filter(s=>(group==="All"||s[1]===group)&&[s[3],s[4],s[5],...chapters(s)].join(" ").toLowerCase().includes(q));
 $("#subject-grid").innerHTML=list.map(s=>'<button class="subject-card" data-id="'+s[0]+'"><div class="subject-top"><span class="subject-icon">'+s[2]+'</span><span class="subject-count">'+chapters(s).length+' '+chapterPlural(s)+'</span></div><h3>'+tr(s[3],s[4])+'</h3><p>'+s[5]+'</p><span class="subject-arrow">↗</span></button>').join("");
 $("#empty").classList.toggle("hidden",list.length>0);
 document.querySelectorAll(".subject-card").forEach(b=>b.onclick=()=>openSubject(b.dataset.id));
}
function openSubject(id){
 selected=data.find(s=>s[0]===id);$("#workspace").classList.remove("hidden");$("#workspace").scrollIntoView({behavior:"smooth"});
 $("#crumb").textContent=level+" · "+selected[1].toUpperCase();$("#subject-title").textContent=tr(selected[3],selected[4]);$("#subject-desc").textContent=selected[5]+" · "+chapterStatus(selected);$("#chapter-level").textContent=level;$("#chapter-count").textContent=chapters(selected).length+" "+chapterPlural(selected);
 $("#chapter-list").innerHTML=chapters(selected).map((c,i)=>'<button class="chapter-item" data-i="'+i+'"><small>'+chapterSingular(selected)+' '+String(i+1).padStart(2,"0")+'</small>'+c+' <span style="float:right">›</span></button>').join("");
 const experimentList=window.ProtivaExperimentCatalog?.[level]?.[selected[0]]||[];
 if(experimentList.length){
  $("#chapter-list").insertAdjacentHTML("afterbegin",'<button class="experiment-index" id="open-experiments"><span data-bn="সব ব্যবহারিক ও পরীক্ষণ" data-en="All practicals & experiments">'+tr("সব ব্যবহারিক ও পরীক্ষণ","All practicals & experiments")+'</span><small>'+experimentList.length+' '+tr("টি activity","activities")+' ↗</small></button>');
  $("#open-experiments").onclick=openExperimentCatalog;
 }
 document.querySelectorAll(".chapter-item").forEach(b=>b.onclick=()=>openChapter(+b.dataset.i));
 $("#activity-view").classList.add("hidden");$("#activity-empty").classList.remove("hidden");
}
function kind(s){if(["physics","chemistry","biology","highermath","math"].includes(s[0]))return s[0];if(["economics","accounting","finance","business"].includes(s[0]))return "business";if(["geo","history","civics","islamichistory"].includes(s[0]))return "humanities";return "general";}
function experimentEntries(){return window.ProtivaExperimentCatalog?.[level]?.[selected?.[0]]||[];}
function openExperimentCatalog(){
 const items=experimentEntries();if(!items.length)return;
 document.querySelectorAll(".chapter-item").forEach(b=>b.classList.remove("active"));
 $("#activity-empty").classList.add("hidden");$("#activity-view").classList.remove("hidden");
 const note=level==="SSC"?tr("SSC তালিকায় বোর্ড-নির্দেশিত বিষয় ও পাঠ্যক্রমভিত্তিক virtual activity আলাদা করে দেখানো হয়েছে। নির্দিষ্ট practical question স্কুলের নির্দেশিকার সঙ্গে মিলিয়ে নিন।","SSC board practical subjects and curriculum-aligned virtual activities are distinguished. Confirm exact practical questions with your school notice."):tr("HSC তালিকাটি practical notebook ও প্রচলিত reference checklist থেকে তৈরি। আপনার কলেজের নির্ধারিত তালিকাই চূড়ান্ত।","HSC entries are a reference checklist. Your college-issued practical list is authoritative.");
 $("#activity-view").innerHTML='<div class="activity-title"><div><span class="eyebrow">'+level+' · '+selected[4]+' · PRACTICAL INDEX</span><h3 data-bn="ব্যবহারিক ও পরীক্ষণ ক্যাটালগ" data-en="Practical & experiment catalogue">'+tr("ব্যবহারিক ও পরীক্ষণ ক্যাটালগ","Practical & experiment catalogue")+'</h3><p>'+note+'</p></div><span class="tag">'+items.length+' ITEMS</span></div><div class="experiment-grid">'+items.map((x,i)=>'<button class="experiment-card" data-exp="'+i+'"><span class="experiment-meta">'+x.paper+'</span><h4 data-bn="'+x.nameBn+'" data-en="'+x.nameEn+'">'+tr(x.nameBn,x.nameEn)+'</h4><span class="experiment-open">'+tr("মডেল খুলুন","Open model")+' ↗</span></button>').join("")+'</div><p class="experiment-safety" data-bn="সব মডেল ভার্চুয়াল ও শিক্ষামূলক। বাস্তব রাসায়নিক, আগুন, জীব নমুনা বা বৈদ্যুতিক যন্ত্র নিয়ে কাজের নির্দেশনা এখানে দেওয়া হয় না।" data-en="All models are virtual and educational. No instructions for handling real chemicals, flames, biological specimens or electrical equipment are provided here.">'+tr("সব মডেল ভার্চুয়াল ও শিক্ষামূলক। বাস্তব রাসায়নিক, আগুন, জীব নমুনা বা বৈদ্যুতিক যন্ত্র নিয়ে কাজের নির্দেশনা এখানে দেওয়া হয় না।","All models are virtual and educational. No instructions for handling real chemicals, flames, biological specimens or electrical equipment are provided here.")+'</p>';
 document.querySelectorAll(".experiment-card").forEach(b=>b.onclick=()=>openExperiment(+b.dataset.exp));
}
function openExperiment(index){
 const item=experimentEntries()[index];if(!item)return;
  $("#activity-view").innerHTML=`<div class="faraday-experiment-shell">
    <header class="faraday-experiment-topbar">
      <button class="experiment-back" id="back-experiment-catalog">← ${tr("সব পরীক্ষণ","All experiments")}</button>
      <div class="faraday-brand"><span class="faraday-brand-mark">P<span>·</span></span><span><b>PROTIVA LABS</b><small>INTERACTIVE SCIENCE EXPERIMENT</small></span></div>
      <div class="faraday-experiment-name"><span class="faraday-live-dot"></span><span>${level} · ${selected[4]} · ${item.paper}</span></div>
      <div class="faraday-top-actions"><span class="faraday-camera-state" id="lab3d-status">CAMERA OFF</span><button id="lab3d-reset" type="button">↺ ${tr("রিসেট","Reset")}</button><button id="lab3d-camera" type="button">◎ ${tr("ক্যামেরা চালু","Enable camera")}</button></div>
    </header>
    <section class="faraday-experiment-stage">
      <div id="lab3d" aria-label="Interactive 3D experiment apparatus">
        <div class="lab3d-caption" id="lab3d-gesture">DRAG TO ROTATE · ENABLE CAMERA FOR HAND TRACKING</div>
      </div>
      <aside class="faraday-experiment-info">
        <div class="faraday-info-eyebrow">${level} · ${selected[4]} · VIRTUAL LAB</div>
        <h2>${tr(item.nameBn,item.nameEn)}</h2>
        <p class="faraday-info-subtitle">${tr(item.bn,item.en)}</p>
        <div class="faraday-panel-rule"></div>
        <div class="faraday-result-label">LIVE CALCULATION</div>
        <div class="faraday-result-value"><strong id="result">0.00</strong><small id="unit"></small></div>
        <div class="faraday-formula-card"><span>SCIENTIFIC RELATION</span><strong id="formula">${item.formula}</strong><p id="explanation"></p></div>
      </aside>
      <aside class="faraday-experiment-controls">
        <div class="faraday-control-heading"><span>EXPERIMENT CONTROLS</span><span class="faraday-live-chip">LIVE</span></div>
        <p>${tr("পরামিতি বদলালে যন্ত্রের মডেল ও ফলাফল পরিবর্তিত হবে।","Change parameters to update the apparatus model and calculated result.")}</p>
        <div id="controls"></div>
        <button id="reset-sim" class="faraday-reset-control" type="button">${tr("সব মান রিসেট","Reset all values")} ↺</button>
      </aside>
      <div class="faraday-tutorial-strip"><span class="faraday-tutorial-index" id="tutorial-index">01 / 04</span><span id="tutorial-text">${tr("যন্ত্রের অংশগুলো পর্যবেক্ষণ করুন।","Inspect the apparatus and identify its main parts.")}</span><button id="tutorial-next" type="button">${tr("পরের ধাপ","Next step")} →</button></div>
    </section>
    <svg aria-hidden="true" style="display:none"><path id="curve"></path><circle id="dot"></circle></svg>
  </div>`;
 $("#back-experiment-catalog").onclick=openExperimentCatalog;
 setupPractical(item);
 const firstControl=item.controls?.[0];
 const secondControl=item.controls?.[1];
 const tutorialSteps=[
  tr("যন্ত্রের অংশগুলো পর্যবেক্ষণ করুন এবং কোন অংশ কী কাজ করে তা শনাক্ত করুন।","Inspect the apparatus and identify the purpose of its main parts."),
  firstControl?tr(firstControl[1]+" পরিবর্তন করে মডেলের পরিবর্তন লক্ষ্য করুন।","Adjust "+firstControl[2]+" and observe how the apparatus responds."):tr("মডেলের বিভিন্ন অংশ ঘুরিয়ে ভালোভাবে দেখুন।","Rotate the model to inspect it from different angles."),
  secondControl?tr(secondControl[1]+" পরিবর্তন করে দ্বিতীয় পরামিতির প্রভাব তুলনা করুন।","Change "+secondControl[2]+" and compare the effect of a second parameter."):tr("ক্যামেরা চালু করে Pinch gesture দিয়ে মডেলটি ধরুন।","Enable the camera and use a pinch gesture to grab the model."),
  tr("লাইভ ফলাফল ও সূত্র মিলিয়ে পর্যবেক্ষণটি ব্যাখ্যা করুন।","Compare the live result with the formula and explain the observation.")
 ];
 let tutorialIndex=0;
 const updateTutorial=()=>{$("#tutorial-index").textContent=String(tutorialIndex+1).padStart(2,"0")+" / 04";$("#tutorial-text").textContent=tutorialSteps[tutorialIndex];$("#tutorial-next").textContent=(tutorialIndex===3?tr("আবার শুরু","Restart"):tr("পরের ধাপ","Next step"))+" →";};
 $("#tutorial-next").onclick=()=>{tutorialIndex=(tutorialIndex+1)%tutorialSteps.length;updateTutorial();};
 updateTutorial();
  import("./experiment-lab.js?v=20261222-11").then(m=>m.mountExperimentLab(item)).catch(e=>{console.error("3D lab failed to load",e);const s=$("#lab3d-status");if(s)s.textContent="3D ENGINE UNAVAILABLE · "+(e.message||"");});
}
function openChapter(i){
 const c=chapters(selected)[i],k=kind(selected);
 document.querySelectorAll(".chapter-item").forEach((b,n)=>b.classList.toggle("active",n===i));
 $("#activity-empty").classList.add("hidden");$("#activity-view").classList.remove("hidden");
 const practicalMap=window.ProtivaPracticals?.[selected[0]]||{};
 const practical=[practicalMap[i],practicalMap[String(i)+".1"]].filter(Boolean);
 const label=practical.length?"NCTB practical · virtual model":({physics:"Physics model",chemistry:"Chemistry explorer",biology:"Biology explorer",highermath:"Higher Math studio",math:"Math studio",business:"Business simulator",humanities:"Map & timeline explorer",general:"Guided learning activity"}[k]);
 $("#activity-view").innerHTML='<div class="activity-title"><div><span class="eyebrow">'+level+' · '+selected[1].toUpperCase()+' · CHAPTER '+(i+1)+'</span><h3>'+c+'</h3><p>'+(practical.length?tr(practical.map(x=>x.nameBn).join(" · "),practical.map(x=>x.nameEn).join(" · ")):tr("এই অধ্যায়ের ধারণা interactive model দিয়ে অনুসন্ধান করুন।","Explore this chapter with an interactive model."))+'</p></div><span class="tag">'+label+'</span></div><div class="sim-layout"><div class="sim-stage"><svg id="sim-svg" viewBox="0 0 620 310"><defs><linearGradient id="g1"><stop stop-color="#65dfbd"/><stop offset="1" stop-color="#6daeff"/></linearGradient></defs><path d="M35 260H585 M50 35V260" stroke="#315d56"/><path id="curve" d="" fill="none" stroke="url(#g1)" stroke-width="4"/><circle id="dot" cx="310" cy="150" r="7" fill="#d4fff0"/><text x="48" y="25" fill="#9bbdb1" font-size="10">LIVE MODEL</text></svg></div><aside class="sim-controls"><h4>'+tr("পরামিতি পরিবর্তন করুন","Adjust parameters")+'</h4><div id="controls"></div><div class="result-box"><small>LIVE RESULT</small><strong id="result">0.00</strong><small id="unit"></small></div></aside></div><div class="explain"><div class="formula-line" id="formula">y = f(x)</div><span id="explanation"></span></div><div class="sim-footer"><span>'+tr("শিক্ষামূলক simulation · বাস্তব পরীক্ষার বিকল্প নয়","Educational simulation · not a substitute for a physical experiment")+'</span><button id="reset-sim">'+tr("Reset","Reset")+' ↺</button></div>';
 if(practical.length)setupPractical(practical.length===1?practical[0]:practical);else setup(k);
}
function setupPractical(configs){
 const host=$("#controls");
 const list=Array.isArray(configs)?configs:[configs];
 host.innerHTML=(list.length>1?'<div class="control"><label for="practical-choice">'+tr("পরীক্ষণ নির্বাচন","Choose practical")+'</label><select id="practical-choice">'+list.map((x,i)=>'<option value="'+i+'">'+tr(x.nameBn,x.nameEn)+'</option>').join("")+'</select></div><div id="practical-fields"></div>':'<div id="practical-fields"></div>');
 const fields=$("#practical-fields");
 function renderConfig(cfg){
  fields.innerHTML=cfg.controls.map(a=>'<div class="control"><label for="'+a[0]+'">'+tr(a[1],a[2])+' <output id="'+a[0]+'-out">'+a[6]+' '+a[7]+'</output></label><input id="'+a[0]+'" type="range" min="'+a[3]+'" max="'+a[4]+'" step="'+a[5]+'" value="'+a[6]+'"></div>').join("");
  function update(){
   const v={};
   cfg.controls.forEach(a=>{v[a[0]]=+$("#"+a[0]).value;let shown=v[a[0]];if(a[0]==="cell")shown=shown===0?tr("উদ্ভিদকোষ","Plant cell"):tr("প্রাণীকোষ","Animal cell");if(a[0]==="compound")shown=shown===0?tr("আয়নিক","Ionic"):tr("সমযোজী","Covalent");$("#"+a[0]+"-out").textContent=shown+" "+a[7];});
   const r=cfg.calc(v);
   $("#result").textContent=typeof r.result==="number"?r.result.toLocaleString(undefined,{maximumFractionDigits:3}):r.result;
   $("#unit").textContent=r.unit;$("#formula").textContent=r.formula;$("#explanation").textContent=tr(r.bn,r.en);
   const numeric=typeof r.result==="number"&&Number.isFinite(r.result)?Math.abs(r.result):0;
   const ratio=Math.min(1,numeric/(numeric+10));
   const pts=[];for(let j=0;j<=100;j++){const x=j/100,y=.08+.84*x*(.25+.75*ratio);pts.push([50+x*520,260-y*215]);}
   $("#curve").setAttribute("d",pts.map((q,j)=>(j?"L":"M")+q[0]+" "+q[1]).join(" "));
   $("#dot").setAttribute("cx",pts[50][0]);$("#dot").setAttribute("cy",pts[50][1]);
  }
  cfg.controls.forEach(a=>$("#"+a[0]).oninput=update);
  update();
 }
 function draw(){const index=list.length>1?+$("#practical-choice").value:0;renderConfig(list[index]);}
 if(list.length>1)$("#practical-choice").onchange=draw;
 draw();$("#reset-sim").onclick=draw;
}
function setup(k){
 let p=k==="physics"?[["mass",tr("ভর","Mass"),1,1000,100,"kg"],["acc",tr("ত্বরণ","Acceleration"),0,20,2,"m/s²"]]:k==="chemistry"?[["conc",tr("ঘনমাত্রা","Concentration"),.1,5,1,"mol/L"],["vol",tr("আয়তন","Volume"),10,500,100,"mL"]]:k==="biology"?[["light",tr("আলোর তীব্রতা","Light intensity"),0,100,60,"%"],["co2","CO₂",0,100,50,"%"]]:k==="highermath"||k==="math"?[["x","x",-10,10,2,""],["a",tr("সহগ a","Coefficient a"),-5,5,1,""]]:k==="business"?[["price",tr("একক মূল্য","Unit price"),1,1000,100,"৳"],["qty",tr("পরিমাণ","Quantity"),1,500,40,"unit"]]:k==="humanities"?[["year",tr("সময়কাল","Time period"),1900,2026,1971,""],["scale",tr("দূরত্বের স্কেল","Distance scale"),1,100,25,"km"]]:[["value",tr("মান পরিবর্তন","Change value"),0,100,50,""]];
 const host=$("#controls");
 function draw(){
 host.innerHTML=p.map(a=>'<div class="control"><label for="'+a[0]+'">'+a[1]+' <output id="'+a[0]+'-out">'+a[4]+' '+a[5]+'</output></label><input id="'+a[0]+'" type="range" min="'+a[2]+'" max="'+a[3]+'" value="'+a[4]+'" step="'+(a[0]==="conc"||a[0]==="acc"||a[0]==="x"||a[0]==="a"?.1:1)+'"></div>').join("");
 p.forEach(a=>$("#"+a[0]).oninput=update);update();
 }
 function update(){
 const v={};p.forEach(a=>{v[a[0]]=+$("#"+a[0]).value;$("#"+a[0]+"-out").textContent=v[a[0]]+" "+a[5]});
 let r=0,f="",d="",u="";
 if(k==="physics"){r=v.mass*v.acc;f="F = m × a";u="N";d=tr("নিউটনের দ্বিতীয় সূত্র: বল = ভর × ত্বরণ।","Newton's second law: force equals mass times acceleration.");}
 else if(k==="chemistry"){r=v.conc*v.vol/1000;f="n = C × V";u="mol";d=tr("দ্রবণের মোল সংখ্যা = ঘনমাত্রা × আয়তন (লিটারে)।","Amount of substance = concentration × volume in litres.");}
 else if(k==="biology"){r=(v.light*v.co2)/(v.light+v.co2+1)*2;f="Conceptual photosynthesis model";u="relative rate";d=tr("আলো ও CO₂-এর প্রাপ্যতা সালোকসংশ্লেষের হারকে প্রভাবিত করে। এটি ধারণাগত মডেল, বাস্তব পরিমাপ নয়।","Light and CO₂ availability affect photosynthesis. This is a conceptual model, not a real measurement.");}
 else if(k==="math"||k==="highermath"){r=v.a*v.x*v.x;f="y = a x²";u="y";d=tr("সহগ ও x পরিবর্তন করে quadratic function-এর গ্রাফ দেখুন।","Change the coefficient and x to explore a quadratic graph.");}
 else if(k==="business"){r=v.price*v.qty;f="Revenue = Price × Quantity";u="৳";d=tr("একক মূল্য ও বিক্রিত পরিমাণ থেকে মোট বিক্রয় আয়।","Total sales revenue from unit price and quantity.");}
 else if(k==="humanities"){r=v.year;f="Timeline / map scale";u="year · "+v.scale+" km";d=tr("সময়কাল ও স্কেল পরিবর্তন করে কালপঞ্জি বা মানচিত্রের ধারণা অনুসন্ধান করুন।","Adjust the period and scale to explore a timeline or map.");}
 else{r=v.value;f="Input → concept";u="units";d=tr("নির্দেশিত শেখার activity। নির্দিষ্ট অধ্যায়ের পাঠ্যবইয়ের সঙ্গে মিলিয়ে দেখুন।","Guided activity. Compare with the relevant textbook chapter.");}
 $("#result").textContent=Number(r).toLocaleString(undefined,{maximumFractionDigits:2});$("#unit").textContent=u;$("#formula").textContent=f;$("#explanation").textContent=d;
 const pts=[];for(let i=0;i<=100;i++){let x=i/100,y=x;if(k==="math"||k==="highermath")y=Math.min(1,Math.abs(v.a*(x*10-5)**2)/100);if(k==="physics")y=x*Math.min(1,v.mass*v.acc/20000);if(k==="chemistry")y=x*v.conc/5;if(k==="biology")y=x*v.light*v.co2/10000;if(k==="business")y=x*v.price*v.qty/500000;pts.push([50+x*520,260-Math.min(1,y)*215]);}
 $("#curve").setAttribute("d",pts.map((q,i)=>(i?"L":"M")+q[0]+" "+q[1]).join(" "));$("#dot").setAttribute("cx",pts[50][0]);$("#dot").setAttribute("cy",pts[50][1]);
 }
 draw();$("#reset-sim").onclick=draw;
}
$("#language").onclick=()=>{lang=lang==="bn"?"en":"bn";document.documentElement.lang=lang;$("#language").textContent=lang==="bn"?"EN":"বাংলা";document.querySelectorAll("[data-bn][data-en]").forEach(e=>e.innerHTML=e.dataset[lang]);render();if(selected)openSubject(selected[0]);};
document.querySelectorAll(".level").forEach(b=>b.onclick=()=>{level=b.dataset.level;document.querySelectorAll(".level").forEach(x=>x.classList.toggle("active",x===b));render();if(selected)openSubject(selected[0]);});
document.querySelectorAll(".group").forEach(b=>b.onclick=()=>{group=b.dataset.group;document.querySelectorAll(".group").forEach(x=>x.classList.toggle("active",x===b));render();});
$("#search").oninput=render;$("#back").onclick=()=>{$("#workspace").classList.add("hidden");$("#explore").scrollIntoView({behavior:"smooth"});};render();