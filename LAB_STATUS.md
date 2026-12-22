# Protiva LABS — LAB_STATUS

Audit snapshot: 22 December 2026  
Repository: `memetochondria1-byte/airlabrafi`  
Audit branch: `audit/remove-generic-chapter-fallback`

## Status definitions
- **MISSING** — no dedicated chapter-to-lab mapping or chapter-specific lab.
- **MAPPED (catalogue prototype)** — chapter opens an existing catalogue entry, but this does not yet meet the hand-performed experiment completion criteria.
- **CATALOGUE ONLY** — listed experiment currently uses the catalogue runner; not a verified step-by-step hand-operated lab.
- **LEGACY SLIDER** — old `ProtivaPracticals` entry; not accepted as a completed lab.

## Chapter-by-chapter audit

### SSC

#### পদার্থবিজ্ঞান (physics)
- 01. ভৌত রাশি এবং তাদের পরিমাপ — **MISSING:** dedicated lab not built
- 02. গতি — **MISSING:** dedicated lab not built
- 03. বল — **MISSING:** dedicated lab not built
- 04. কাজ, ক্ষমতা ও শক্তি — **MISSING:** dedicated lab not built
- 05. পদার্থের অবস্থা ও চাপ — **MISSING:** dedicated lab not built
- 06. বস্তুর ওপর তাপের প্রভাব — **MISSING:** dedicated lab not built
- 07. তরঙ্গ ও শব্দ — **MISSING:** dedicated lab not built
- 08. আলোর প্রতিফলন — **MISSING:** dedicated lab not built
- 09. আলোর প্রতিসরণ — **MISSING:** dedicated lab not built
- 10. স্থির বিদ্যুৎ — **MISSING:** dedicated lab not built
- 11. চল বিদ্যুৎ — **MISSING:** dedicated lab not built
- 12. বিদ্যুতের চৌম্বক ক্রিয়া — **MISSING:** dedicated lab not built
- 13. তেজস্ক্রিয়তা ও ইলেকট্রনিক্স — **MISSING:** dedicated lab not built

### HSC

#### পদার্থবিজ্ঞান (physics)
- 01. ১ম পত্র · ভৌত জগৎ ও পরিমাপ — **MISSING:** dedicated lab not built
- 02. ১ম পত্র · ভেক্টর — **MISSING:** dedicated lab not built
- 03. ১ম পত্র · গতিবিদ্যা — **MISSING:** dedicated lab not built
- 04. ১ম পত্র · নিউটনীয় বলবিদ্যা — **MISSING:** dedicated lab not built
- 05. ১ম পত্র · কাজ, শক্তি ও ক্ষমতা — **MISSING:** dedicated lab not built
- 06. ১ম পত্র · মহাকর্ষ ও অভিকর্ষ — **MISSING:** dedicated lab not built
- 07. ১ম পত্র · পদার্থের গাঠনিক ধর্ম — **MISSING:** dedicated lab not built
- 08. ১ম পত্র · পর্যাবৃত্ত গতি — **MISSING:** dedicated lab not built
- 09. ১ম পত্র · তরঙ্গ — **MISSING:** dedicated lab not built
- 10. ১ম পত্র · আদর্শ গ্যাস ও গ্যাসের গতিতত্ত্ব — **MISSING:** dedicated lab not built
- 11. ২য় পত্র · তাপগতিবিদ্যা — **MISSING:** dedicated lab not built
- 12. ২য় পত্র · স্থির তড়িৎ — **MISSING:** dedicated lab not built
- 13. ২য় পত্র · চল তড়িৎ — **MISSING:** dedicated lab not built
- 14. ২য় পত্র · তড়িৎ প্রবাহের চৌম্বক ক্রিয়া — **MISSING:** dedicated lab not built
- 15. ২য় পত্র · তড়িৎচৌম্বক আবেশ ও পরিবর্তী প্রবাহ — **MISSING:** dedicated lab not built
- 16. ২য় পত্র · জ্যামিতিক আলোকবিজ্ঞান — **MISSING:** dedicated lab not built
- 17. ২য় পত্র · ভৌত আলোকবিজ্ঞান — **MISSING:** dedicated lab not built
- 18. ২য় পত্র · আধুনিক পদার্থবিজ্ঞান — **MISSING:** dedicated lab not built
- 19. ২য় পত্র · পরমাণু ও নিউক্লীয় পদার্থবিজ্ঞান — **MISSING:** dedicated lab not built
- 20. ২য় পত্র · সেমিকন্ডাক্টর ও ইলেকট্রনিক্স — **MISSING:** dedicated lab not built
- 21. ২য় পত্র · জ্যোতির্বিজ্ঞান — **MISSING:** dedicated lab not built

## Catalogue inventory

Detected 61 catalogue entries in `experiments.js`. All are **CATALOGUE ONLY** at this audit stage: the current 3D runner provides apparatus previews and parameter controls, but the source does not establish a complete step-checked, hand-performed lab with action-derived readings.

- `ssc-p-measure` — স্লাইড ক্যালিপার্সে মাত্রা ও আয়তন (SSC practical activity) — **CATALOGUE ONLY**
- `ssc-p-speed` — ঢালু তলে গড় দ্রুতি (SSC practical activity) — **CATALOGUE ONLY**
- `ssc-p-power` — শারীরিক ক্ষমতার ধারণাগত মডেল (SSC practical activity) — **CATALOGUE ONLY**
- `ssc-c-gas` — কার্বনেট বিক্রিয়ার গ্যাসের মোল অনুপাত (SSC practical learning model) — **CATALOGUE ONLY**
- `ssc-c-crystal` — স্ফটিকীকরণ ও দ্রাব্যতার মডেল (SSC practical learning model) — **CATALOGUE ONLY**
- `ssc-c-conduct` — আয়নিক ও সমযোজী পদার্থের পরিবাহিতা (SSC practical learning model) — **CATALOGUE ONLY**
- `ssc-c-molar` — মোলার দ্রবণের ভর ক্যালকুলেটর (SSC practical learning model) — **CATALOGUE ONLY**
- `ssc-c-hydrate` — স্ফটিকজলের শতকরা হার (SSC practical learning model) — **CATALOGUE ONLY**
- `ssc-b-cell` — উদ্ভিদকোষ ও প্রাণীকোষের তুলনা (SSC practical learning model) — **CATALOGUE ONLY**
- `ssc-b-photo` — সালোকসংশ্লেষে আলো ও ক্লোরোফিল (SSC practical learning model) — **CATALOGUE ONLY**
- `ssc-b-resp` — শ্বসনে তাপ নির্গমনের ধারণাগত মডেল (SSC practical learning model) — **CATALOGUE ONLY**
- `ssc-b-flower` — ফুলের স্তবক শনাক্তকরণ (SSC practical learning model) — **CATALOGUE ONLY**
- `ssc-hm-triangle` — ত্রিভুজের ক্ষেত্রফল ও বাহুর শর্ত (SSC activity bank · not an official named practical list) — **CATALOGUE ONLY**
- `ssc-hm-function` — ফাংশনের লেখচিত্র (SSC activity bank · not an official named practical list) — **CATALOGUE ONLY**
- `ssc-hm-log` — লগারিদম ও প্রতিলগ (SSC activity bank · not an official named practical list) — **CATALOGUE ONLY**
- `ssc-hm-trig` — ত্রিকোণমিতিক অনুপাত (SSC activity bank · not an official named practical list) — **CATALOGUE ONLY**
- `ssc-hm-prob` — সম্ভাবনার সিমুলেশন (SSC activity bank · not an official named practical list) — **CATALOGUE ONLY**
- `ssc-a-soil` — মাটির প্রকৃতি ও বৈশিষ্ট্য শনাক্তকরণ (SSC 2026 board practical) — **CATALOGUE ONLY**
- `ssc-a-storage` — ধানবীজ সংরক্ষণে আর্দ্রতার প্রভাব (SSC 2026 board practical) — **CATALOGUE ONLY**
- `ssc-a-feed` — মাছের সম্পূরক খাদ্যের অনুপাত ক্যালকুলেটর (SSC 2026 board practical) — **CATALOGUE ONLY**
- `ssc-a-seed` — উদ্ভিদতাত্ত্বিক ও কৃষিতাত্ত্বিক বীজ শনাক্তকরণ (SSC 2026 board practical) — **CATALOGUE ONLY**
- `ssc-a-pond` — পুকুরে প্রাকৃতিক খাদ্যের উপস্থিতি (SSC 2026 board practical) — **CATALOGUE ONLY**
- `ssc-a-silage` — সাইলেজ সংরক্ষণ ধারণা (SSC 2026 board practical) — **CATALOGUE ONLY**
- `ssc-a-medicinal` — ঔষধি উদ্ভিদ শনাক্তকরণ (SSC 2026 board practical) — **CATALOGUE ONLY**
- `ssc-a-timber` — গোল কাঠের আয়তন নির্ণয় (SSC 2026 board practical) — **CATALOGUE ONLY**
- `ssc-a-broiler` — দানাদার খাদ্যের অনুপাত গণনা (SSC 2026 board practical) — **CATALOGUE ONLY**
- `ssc-a-lime` — পুকুরে সার ও চুনের পরিমাণ ক্যালকুলেটর (SSC 2026 board practical) — **CATALOGUE ONLY**
- `ssc-home-food` — খাদ্য উপাদানের অনুপাত ও পরিবেশন মডেল (SSC 2026 board practical · task details vary by set) — **CATALOGUE ONLY**
- `ssc-home-measure` — মাপজোক ও নকশা স্কেল মডেল (SSC 2026 board practical · task details vary by set) — **CATALOGUE ONLY**
- `hsc-p-vernier` — ভার্নিয়ার ক্যালিপার্সে সিলিন্ডার/গোলকের আয়তন (HSC Physics 1st paper · reference practical) — **CATALOGUE ONLY**
- `hsc-p-screw` — স্ক্রু গজে তারের প্রস্থচ্ছেদের ক্ষেত্রফল (HSC Physics 1st paper · reference practical) — **CATALOGUE ONLY**
- `hsc-p-spherometer` — স্ফেরোমিটারে বক্রতার ব্যাসার্ধ (HSC Physics 1st paper · reference practical) — **CATALOGUE ONLY**
- `hsc-p-pendulum` — সরল দোলকে অভিকর্ষজ ত্বরণ (HSC Physics 1st paper · reference practical) — **CATALOGUE ONLY**
- `hsc-p-young` — তারের ইয়ং গুণাঙ্ক (HSC Physics 1st paper · reference practical) — **CATALOGUE ONLY**
- `hsc-p-spring` — স্প্রিং ধ্রুবক নির্ণয় (HSC Physics 1st paper · reference practical) — **CATALOGUE ONLY**
- `hsc-p-ohm` — ওহমের সূত্র ও অজানা রোধ (HSC Physics 2nd paper · reference practical) — **CATALOGUE ONLY**
- `hsc-p-meterbridge` — মিটার ব্রিজে তারের আপেক্ষিক রোধ (HSC Physics 2nd paper · reference practical) — **CATALOGUE ONLY**
- `hsc-p-pot` — পটেনশিওমিটারে দুই কোষের EMF তুলনা (HSC Physics 2nd paper · reference practical) — **CATALOGUE ONLY**
- `hsc-p-lens` — উত্তল লেন্সের ফোকাস দূরত্ব (HSC Physics 2nd paper · reference practical) — **CATALOGUE ONLY**
- `hsc-p-diode` — p-n ডায়োডের I–V বৈশিষ্ট্য (HSC Physics 2nd paper · reference practical) — **CATALOGUE ONLY**
- `hsc-p-logic` — লজিক গেটের সত্যক সারণি (HSC Physics 2nd paper · reference practical) — **CATALOGUE ONLY**
- `hsc-c-cation` — ক্যাটায়ন শনাক্তকরণের ধারণাগত চার্ট (HSC Chemistry 1st paper · reference practical) — **CATALOGUE ONLY**
- `hsc-c-anion` — অ্যানায়ন শনাক্তকরণের ধারণাগত চার্ট (HSC Chemistry 1st paper · reference practical) — **CATALOGUE ONLY**
- `hsc-c-flame` — শিখা পরীক্ষার বর্ণালি ধারণা (HSC Chemistry 1st paper · reference practical) — **CATALOGUE ONLY**
- `hsc-c-crystal` — বিশুদ্ধ স্ফটিক গঠনের তত্ত্ব (HSC Chemistry 1st paper · reference practical) — **CATALOGUE ONLY**
- `hsc-c-calorimetry` — প্রশমন/দ্রবণ তাপের ক্যালরিমেট্রি মডেল (HSC Chemistry 1st paper · reference practical) — **CATALOGUE ONLY**
- `hsc-c-standard` — প্রমাণ দ্রবণের ঘনমাত্রা ক্যালকুলেটর (HSC Chemistry 2nd paper · reference practical) — **CATALOGUE ONLY**
- `hsc-c-acid` — অম্ল-ক্ষার টাইট্রেশনের সমতুল্যতা মডেল (HSC Chemistry 2nd paper · reference practical) — **CATALOGUE ONLY**
- `hsc-c-redox` — জারণ-বিজারণ মোল অনুপাত (HSC Chemistry 2nd paper · reference practical) — **CATALOGUE ONLY**
- `hsc-c-oxalic` — অক্সালিক অ্যাসিডের সমতুল্য ভর (HSC Chemistry 2nd paper · reference practical) — **CATALOGUE ONLY**
- `hsc-c-functional` — জৈব কার্যকরী মূলক শনাক্তকরণ (HSC Chemistry 2nd paper · reference practical) — **CATALOGUE ONLY**
- `hsc-b-mitosis` — পেঁয়াজের মূলের মাইটোসিস পর্যায় শনাক্তকরণ (HSC Biology 1st paper · reference practical) — **CATALOGUE ONLY**
- `hsc-b-ts` — দ্বিবীজপত্রী ও একবীজপত্রী প্রস্থচ্ছেদ তুলনা (HSC Biology 1st paper · reference practical) — **CATALOGUE ONLY**
- `hsc-b-flower` — জবা ফুলের অংশ ও পুষ্পসংকেত (HSC Biology 1st paper · reference practical) — **CATALOGUE ONLY**
- `hsc-b-anaerobic` — অবাত শ্বসনের ধারণাগত মডেল (HSC Biology 1st paper · reference practical) — **CATALOGUE ONLY**
- `hsc-b-photo` — সালোকসংশ্লেষে অক্সিজেন উৎপাদনের মডেল (HSC Biology 1st paper · reference practical) — **CATALOGUE ONLY**
- `hsc-b-specimens` — উদ্ভিদ নমুনা ও স্থায়ী স্লাইড শনাক্তকরণ (HSC Biology 1st paper · reference practical) — **CATALOGUE ONLY**
- `hsc-b-mouthparts` — পতঙ্গের মুখোপাঙ্গ শনাক্তকরণ (HSC Biology 2nd paper · reference practical) — **CATALOGUE ONLY**
- `hsc-b-histology` — রক্তকণিকা ও পেশিকলার স্লাইড শনাক্তকরণ (HSC Biology 2nd paper · reference practical) — **CATALOGUE ONLY**
- `hsc-b-animal` — প্রাণীর পর্ব ও নমুনা শ্রেণিবিন্যাস (HSC Biology 2nd paper · reference practical) — **CATALOGUE ONLY**
- `hsc-b-skeleton` — মানব কঙ্কালের অস্থি শনাক্তকরণ (HSC Biology 2nd paper · reference practical) — **CATALOGUE ONLY**

## Legacy chapter practicals

`practicals.js` contains SSC Physics, Chemistry, Biology and Higher Mathematics slider/calculator activities keyed by subject and chapter index. These are **LEGACY SLIDER**, not camera-operated labs. They are no longer used as a fallback by chapter selection.

## Verified code findings

- `portal.js` previously called `setup(k)` for chapters without a `ProtivaPracticals` entry, producing subject-generic SVG graphs (including a chemistry concentration × volume calculation for unrelated chemistry topics).
- The generic `setup(k)` and `setupPractical()` chapter renderer have been removed from the chapter path; the generic fallback function itself has been deleted.
- Unmapped chapters now show **“এই অধ্যায়ের ল্যাব এখনো তৈরি হয়নি”** and, where available, links to related catalogue labs.
- One explicit mapping is currently present: HSC Chemistry topic index 7 (২য় পত্র · পরিমাণগত রসায়ন) → `hsc-c-acid`. This is a catalogue prototype, not yet an approved pilot lab.
- `experiment-lab.js` already has a titration-apparatus visual branch for `hsc-c-acid`, but source inspection shows the shared hand tracker currently manipulates the model; it does not yet implement the required titration action/state workflow.
- No browser, camera, mobile-device or end-to-end interaction test was run in this audit pass.

## Audit totals

- Subjects discovered in portal index: 1
- Chapter/topic rows audited: 34
- Catalogue entries detected: 61
- Completed hand-operated labs: **0 verified**

