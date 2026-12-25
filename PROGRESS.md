# PROGRESS — Hand-Operated Virtual Laboratory

Updated: 2026-12-25
Repository: memetochondria1-byte/airlabrafi
Working branch: audit/remove-generic-chapter-fallback
Protected scope: **Never modify `main`.**

## Goal and acceptance rule

Every catalogue experiment must use the one shared `labs/engine.js` + `labs/hand-tracking.js` pipeline. A learner must complete each experiment by pinching, dragging, placing, rotating/twisting, tilting/pouring, or holding virtual controls with their camera-tracked hand. Mouse/touch are fallback controls only. A generic Next button or a whole-model rotate-only interaction does not count as a hand-operated lab.

Every lab needs: its own apparatus/visual scene; explicit Bangla steps with English subtitles; action-gated progression; live scientific/mathematical result; observation/recording; reset; hand + mouse/touch support; a written spec; and browser/camera verification before being called verified.

Chemistry and biology are safe virtual learning models only. Do not provide hazardous real-world chemical handling, heating, specimen collection, staining or dissection instructions.

## Baseline from branch audit

- Catalogue entries: **61**.
- SSC Physics 3; SSC Chemistry 5; SSC Biology 4; SSC Higher Mathematics 5; SSC Agriculture 10; SSC Home Science 2; HSC Physics 12; HSC Chemistry 10; HSC Biology 10.
- General Mathematics: 0 catalogue entries. HSC Higher Mathematics: 0. HSC Agriculture: 0.
- Current portal exposes six cards and hides the two Home Science entries.
- The audit snapshot reports one dedicated Faraday-style lab and 60 not started. Later source files contain additional dedicated scenes, so statuses below distinguish source implementation from camera verification.
- **Camera-verified labs: 0.** No live browser/camera/end-to-end verification is claimed.

## Pilot

- [x] Select pilot: `ssc-p-measure` — SSC Physics, slide calipers.
- [x] Confirm it imports the shared hand engine and gates the five actions.
- [x] Align its spec with the actual implementation.
- [ ] User tests it with camera and approves the interaction.
- [ ] Record user's feedback and fix before batch conversion.

### Pilot hand sequence

1. Pinch and place the brass sample between the fixed and moving jaws.
2. Pinch-drag the moving jaw until it touches the sample.
3. Pinch and twist the lock screw until secured.
4. Drag the magnifier over the scale marks until aligned.
5. Pinch the highlighted scale mark to capture and display the reading.

Fallback: mouse/touch. Reset returns the apparatus to its initial state.

## Full catalogue and status

Legend: **PILOT** = first camera-review candidate; **PENDING** = not yet approved/verified for shared hand workflow. Existing source files are not counted as camera verified.

### SSC Physics — 3
- [x] `ssc-p-measure` — স্লাইড ক্যালিপার্সে মাত্রা ও আয়তন — **PILOT**
- [ ] `ssc-p-speed` — ঢালু তলে গড় দ্রুতি — PENDING; hand flow: position ramp → place rolling object → release → stop/measure → record distance and time.
- [ ] `ssc-p-power` — শারীরিক ক্ষমতার ধারণাগত মডেল — PENDING; hand flow: place virtual mass → set height → position timer → run safe simulation → read work/power.

### SSC Chemistry — 5
- [ ] `ssc-c-gas` — কার্বনেট বিক্রিয়ার গ্যাসের মোল অনুপাত — PENDING; hand flow: select virtual reactant tokens → place in sealed digital model → combine virtually → inspect gas/mole display → record.
- [ ] `ssc-c-crystal` — স্ফটিকীকরণ ও দ্রাব্যতার মডেল — PENDING; hand flow: pick virtual solvent vessel → add digital solute portions → stir with virtual rod → adjust temperature/solubility model → inspect crystals and record.
- [ ] `ssc-c-conduct` — আয়নিক ও সমযোজী পদার্থের পরিবাহিতা — PENDING; hand flow: place virtual sample → position digital probes → close simulated circuit control → compare indicator → record.
- [ ] `ssc-c-molar` — মোলার দ্রবণের ভর ক্যালকুলেটর — PENDING; hand flow: place virtual measuring cylinder → set volume → add digital solute mass → mix virtually → read concentration.
- [ ] `ssc-c-hydrate` — স্ফটিকজলের শতকরা হার — PENDING; hand flow: place hydrate model → select formula pieces → arrange mass values → compare before/after virtual state → record percentage.

### SSC Biology — 4
- [ ] `ssc-b-cell` — উদ্ভিদকোষ ও প্রাণীকোষের তুলনা — PENDING; hand flow: place slide → move microscope stage → focus → pick cell organelles → place labels on matching structures.
- [ ] `ssc-b-photo` — সালোকসংশ্লেষে আলো ও ক্লোরোফিল — PENDING; hand flow: position plant model → move light control → adjust chlorophyll tokens → observe virtual output → record.
- [ ] `ssc-b-resp` — শ্বসনে তাপ নির্গমনের ধারণাগত মডেল — PENDING; hand flow: place sample model → position virtual sensor → start simulation → move time control → read temperature graph.
- [ ] `ssc-b-flower` — ফুলের স্তবক শনাক্তকরণ — PENDING; hand flow: rotate flower → separate virtual whorls → place sepals/petals/stamens/carpels in trays → arrange in correct order → record.

### SSC Higher Mathematics — 5
- [ ] `ssc-hm-triangle` — ত্রিভুজের ক্ষেত্রফল ও বাহুর শর্ত — PENDING; hand flow: drag three vertices → connect sides → adjust lengths → inspect validity/area → record.
- [ ] `ssc-hm-function` — ফাংশনের লেখচিত্র — PENDING; hand flow: drag slope and intercept handles → move x-point → reshape graph → inspect f(x) → record.
- [ ] `ssc-hm-log` — লগারিদম ও প্রতিলগ — PENDING; hand flow: move base selector → drag number/value marker → align graph points → compare log/antilog → record.
- [ ] `ssc-hm-trig` — ত্রিকোণমিতিক অনুপাত — PENDING; hand flow: drag angle arm → resize right triangle → move ratio markers → inspect sin/cos/tan → record.
- [ ] `ssc-hm-prob` — সম্ভাবনার সিমুলেশন — PENDING; hand flow: place outcome tokens → group favourable outcomes → change total set → run visual trial → compare probability.

### SSC Agriculture Studies — 10
- [ ] `ssc-a-soil` — মাটির প্রকৃতি ও বৈশিষ্ট্য শনাক্তকরণ — PENDING camera verification; hand flow: add soil sample → pour virtual water → stir → wait for settling → place ruler and mark sand/silt/clay boundaries.
- [ ] `ssc-a-storage` — ধানবীজ সংরক্ষণে আর্দ্রতার প্রভাব — PENDING; hand flow: pick seed sample → place in storage model → move humidity control → advance simulated time → inspect/record condition.
- [ ] `ssc-a-feed` — মাছের সম্পূরক খাদ্যের অনুপাত ক্যালকুলেটর — PENDING; hand flow: pick labelled ingredient tokens → place on virtual balance → measure portions → mix in digital tray → record proportions.
- [ ] `ssc-a-seed` — উদ্ভিদতাত্ত্বিক ও কৃষিতাত্ত্বিক বীজ শনাক্তকরণ — PENDING; hand flow: pick specimen → rotate/zoom → compare seed/stem features → place in classification tray → record.
- [ ] `ssc-a-pond` — পুকুরে প্রাকৃতিক খাদ্যের উপস্থিতি — PENDING; hand flow: position pond sampler → collect virtual sample → place under microscope → focus → identify plankton indicators and record.
- [ ] `ssc-a-silage` — সাইলেজ সংরক্ষণ ধারণা — PENDING; hand flow: place virtual crop material → arrange layers in model container → close digital cover → adjust air/moisture indicators → inspect conceptual result.
- [ ] `ssc-a-medicinal` — ঔষধি উদ্ভিদ শনাক্তকরণ — PENDING; hand flow: pick plant specimen → rotate leaf/stem → compare visual features → place name tag → record identification.
- [ ] `ssc-a-timber` — গোল কাঠের আয়তন নির্ণয় — PENDING; hand flow: rotate log → place virtual caliper/ruler → measure diameter → measure length → read volume.
- [ ] `ssc-a-broiler` — দানাদার খাদ্যের অনুপাত গণনা — PENDING; hand flow: pick digital scoop → move granules to balance → set total mass → pour into virtual mixing tray → record ratio.
- [ ] `ssc-a-lime` — পুকুরে সার ও চুনের পরিমাণ ক্যালকুলেটর — PENDING; hand flow: outline pond area with boundary markers → set illustrative rate dial → place digital measuring cup → calculate virtual amount → record. No real application recommendation.

### SSC Home Science — 2 (currently hidden from portal)
- [ ] `ssc-home-food` — খাদ্য উপাদানের অনুপাত ও পরিবেশন মডেল — PENDING; hand flow: pick food-group tokens → place portions on plate → adjust serving count → arrange a balanced visual plate → record totals.
- [ ] `ssc-home-measure` — মাপজোক ও নকশা স্কেল মডেল — PENDING; hand flow: place measuring tape → mark pattern points → drag ruler/scale → connect pattern lines → inspect and record dimensions.

### HSC Physics — 12
- [ ] `hsc-p-vernier` — ভার্নিয়ার ক্যালিপার্সে সিলিন্ডার/গোলকের আয়তন — PENDING; hand flow: place specimen → close virtual jaws → align vernier → capture diameter/height → record volume.
- [ ] `hsc-p-screw` — স্ক্রু গজে তারের প্রস্থচ্ছেদের ক্ষেত্রফল — PENDING; hand flow: place wire → rotate thimble → align scale → lock reading → calculate area.
- [ ] `hsc-p-spherometer` — স্ফেরোমিটারে বক্রতার ব্যাসার্ধ — PENDING; hand flow: place instrument on lens model → turn screw → align reference plane → read sagitta → calculate radius.
- [ ] `hsc-p-pendulum` — সরল দোলকে অভিকর্ষজ ত্বরণ — PENDING; hand flow: attach bob → set length → displace bob → release → count oscillations and record period.
- [ ] `hsc-p-young` — তারের ইয়ং গুণাঙ্ক — PENDING; hand flow: place wire model → set gauge length → add virtual load tokens → read extension → calculate modulus.
- [ ] `hsc-p-spring` — স্প্রিং ধ্রুবক নির্ণয় — PENDING; hand flow: attach spring → add virtual mass → measure extension → repeat with another mass → record k.
- [ ] `hsc-p-ohm` — ওহমের সূত্র ও অজানা রোধ — PENDING; hand flow: place virtual circuit components → connect low-voltage simulation nodes → turn voltage control → close switch → read V/I.
- [ ] `hsc-p-meterbridge` — মিটার ব্রিজে তারের আপেক্ষিক রোধ — PENDING; hand flow: arrange virtual bridge components → move jockey → locate balance point → measure wire dimensions → calculate resistivity.
- [ ] `hsc-p-pot` — পটেনশিওমিটারে দুই কোষের EMF তুলনা — PENDING; hand flow: arrange virtual potentiometer → move contact → find each balance point → compare lengths → record EMF ratio.
- [ ] `hsc-p-lens` — উত্তল লেন্সের ফোকাস দূরত্ব — PENDING; hand flow: place object/lens/screen → move screen → focus image → measure u/v → calculate focal length.
- [ ] `hsc-p-diode` — p-n ডায়োডের I–V বৈশিষ্ট্য — PENDING; hand flow: place virtual diode → select polarity → move voltage knob → toggle simulated switch → plot current/voltage.
- [ ] `hsc-p-logic` — লজিক গেটের সত্যক সারণি — PENDING; hand flow: place gate blocks → connect input tokens → toggle inputs by hand → inspect output lamp → complete truth table.

### HSC Chemistry — 10
- [ ] `hsc-c-cation` — ক্যাটায়ন শনাক্তকরণের ধারণাগত চার্ট — PENDING; hand flow: pick coded virtual sample → place in observation bay → select visual clue cards → match ion label → record. No real reagent tests.
- [ ] `hsc-c-anion` — অ্যানায়ন শনাক্তকরণের ধারণাগত চার্ট — PENDING; hand flow: place sample card → arrange clue tiles → compare virtual observation symbols → match anion → record.
- [ ] `hsc-c-flame` — শিখা পরীক্ষার বর্ণালি ধারণা — PENDING; hand flow: choose virtual element token → place in spectrum viewer → turn wavelength dial → align emission lines → identify/record.
- [ ] `hsc-c-crystal` — বিশুদ্ধ স্ফটিক গঠনের তত্ত্ব — PENDING; hand flow: arrange virtual particles → move supersaturation control → seed crystal → observe lattice growth → record.
- [ ] `hsc-c-calorimetry` — প্রশমন/দ্রবণ তাপের ক্যালরিমেট্রি মডেল — PENDING; hand flow: place virtual insulated cup → add digital sample tokens → position thermometer → run model → read temperature change.
- [ ] `hsc-c-standard` — প্রমাণ দ্রবণের ঘনমাত্রা ক্যালকুলেটর — PENDING; hand flow: place virtual volumetric flask → move fill marker → add digital solute quantity → mix virtually → read concentration.
- [ ] `hsc-c-acid` — অম্ল-ক্ষার টাইট্রেশনের সমতুল্যতা মডেল — PENDING; hand flow: position virtual burette/flask → move stopcock → dispense simulated drops → swirl flask → identify endpoint and record. No real titration instructions.
- [ ] `hsc-c-redox` — জারণ-বিজারণ মোল অনুপাত — PENDING; hand flow: pick oxidation-state tiles → arrange balanced equation → move electron tokens → check charge balance → record ratio.
- [ ] `hsc-c-oxalic` — অক্সালিক অ্যাসিডের সমতুল্য ভর — PENDING; hand flow: arrange formula tiles → select ionisable H markers → set molar-mass blocks → calculate equivalent mass → record.
- [ ] `hsc-c-functional` — জৈব কার্যকরী মূলক শনাক্তকরণ — PENDING; hand flow: rotate molecule model → pick functional-group pieces → attach to matching position → compare name cards → record.

### HSC Biology — 10
- [ ] `hsc-b-mitosis` — পেঁয়াজের মূলের মাইটোসিস পর্যায় শনাক্তকরণ — PENDING camera verification; hand flow: place prepared virtual slide → secure stage clips → move focus knobs → zoom → drag four cell-stage markers to matching cells.
- [ ] `hsc-b-ts` — দ্বিবীজপত্রী ও একবীজপত্রী প্রস্থচ্ছেদ তুলনা — PENDING; hand flow: place slide → focus microscope → rotate section → pick tissue labels → place on correct regions.
- [ ] `hsc-b-flower` — জবা ফুলের অংশ ও পুষ্পসংকেত — PENDING; hand flow: rotate flower → separate virtual whorls → arrange parts → place labels → construct floral formula.
- [ ] `hsc-b-anaerobic` — অবাত শ্বসনের ধারণাগত মডেল — PENDING; hand flow: place virtual pathway tiles → remove oxygen marker → move substrate token → follow reaction path → compare products.
- [ ] `hsc-b-photo` — সালোকসংশ্লেষে অক্সিজেন উৎপাদনের মডেল — PENDING; hand flow: place plant/chamber model → move light source → adjust virtual conditions → observe bubble counter → record.
- [ ] `hsc-b-specimens` — উদ্ভিদ নমুনা ও স্থায়ী স্লাইড শনাক্তকরণ — PENDING; hand flow: pick prepared virtual slide/specimen → rotate → focus → compare features → place taxonomy label.
- [ ] `hsc-b-mouthparts` — পতঙ্গের মুখোপাঙ্গ শনাক্তকরণ — PENDING; hand flow: rotate insect model → separate virtual mouthpart components → align in tray → label → record.
- [ ] `hsc-b-histology` — রক্তকণিকা ও পেশিকলার স্লাইড শনাক্তকরণ — PENDING; hand flow: insert prepared slide → focus microscope → change magnification → select cell/tissue markers → record.
- [ ] `hsc-b-animal` — প্রাণীর পর্ব ও নমুনা শ্রেণিবিন্যাস — PENDING; hand flow: pick specimen model → rotate/inspect → compare body-plan features → place phylum card → record.
- [ ] `hsc-b-skeleton` — মানব কঙ্কালের অস্থি শনাক্তকরণ — PENDING; hand flow: rotate skeleton → detach selected virtual bones → inspect labels → place bones in correct anatomical positions → record.

## Subject and syllabus gaps — must not silently omit

- General Mathematics currently has no catalogue IDs; create a chapter-mapped activity inventory before claiming complete coverage.
- HSC Higher Mathematics currently has no catalogue IDs; create first-/second-paper activity entries.
- HSC Agriculture currently has no catalogue IDs; confirm curriculum/practical list before adding.
- The 61-entry catalogue is not proof of every NCTB/board practical. SSC/HSC references need edition, board and college-notebook reconciliation.
- Home Science has two entries but is not currently exposed by the portal; expose it when its hand labs are ready.
- Any other subject added to the portal must be entered here before implementation; no silent dropping.

## Batch protocol after pilot approval

1. User tests the pilot on HTTPS with camera permission and confirms pinch/drag/twist, step progression, reading and reset.
2. Fix all pilot feedback; only mark camera verified after observed confirmation.
3. Convert the next five pending catalogue IDs to the shared engine.
4. Run syntax/build/source checks; user reviews those five with camera.
5. Update this file after every batch with commit, IDs, test outcome, blockers and next five.
6. Repeat until all catalogue entries and the separately listed syllabus gaps are resolved.

## Latest activity

- 2026-12-25: Audited branch head `eea4afca0c669ac9061a06635b85d8190cc3bab5`.
- 2026-12-25: Confirmed `ssc-p-measure.js` imports shared engine and gates five separate apparatus actions.
- 2026-12-25: Corrected `labs/ssc-p-measure.spec.md` to match actual hand workflow (commit `9353f1e5b19e5534b87ef14e8dd8349c6e88d59f`).
- 2026-12-25: No camera/browser test has been performed in this session. Pilot awaits user's camera review.
- 2026-12-25: User camera review found the pilot stuck at the camera-permission request and no visible camera feed. Updated shared `labs/engine.js` (commit `1f606fb8bc90287e37e6924a2abb48eb47039d57`) with a 15-second permission-prompt timeout, recovery/retry state, stale-stream cleanup, clearer Chrome camera-permission guidance, and an explicit live-feed class. This is a source-level fix only; the camera still needs a fresh browser test.
