# Protiva LABS — Unified Hand-Only Experiment Progress

Working branch: `rebuild/faraday-grade-unified-engine`  
Base branch: `main` (read-only; never merge or push there without explicit approval)  
Quality benchmark: `faraday.html`  
Shared hand engine: `labs/engine.js`  
Generic lab bridge: `experiment-lab.js`

## Status definitions

- **বাকি** — experiment-specific hand workflow is not complete.
- **তৈরি** — implementation is present; this is not proof of camera/hand testing.
- **হাতে পরীক্ষিত** — only after the user confirms a real camera test.

## Catalogue coverage

- SSC: 29 experiments
- HSC: 32 experiments
- Total: **61**
- তৈরি: **1**
- হাতে পরীক্ষিত: **0**
- বাকি: **60**

## Engine architecture

All experiment routes must use `labs/engine.js`. Dedicated subject modules may own their 3D apparatus and domain-specific interaction logic, but must not create a second camera/hand tracker. Generic routes must use `experiment-lab.js` → `labs/engine.js`.

Shared interaction contract currently implemented in `labs/engine.js`:
- Palm-width-relative pinch with hysteresis; independent object targeting and drag.
- Hand cursor spans the full experiment shell, so controls outside the 3D canvas remain reachable.
- Wrist twist/tilt events for knobs and rotatable objects.
- Open-palm rotation within the 3D viewport; two-hand pinch-distance zoom.
- Dwell activation for buttons (0.9 s) and hand-position control of range sliders.
- In-stage camera/reset proxies, object snap metadata and hand-loss release handling.
- Mouse/touch fallback remains available.

Current dedicated modules:
- `hsc-c-acid`
- `hsc-b-skeleton`
- `ssc-hm-function`
- `hsc-b-mitosis` (first pilot in this rebuild)

All remaining catalogue routes are served through the generic lab bridge and must be converted to the same engine contract. Faraday also imports the shared engine while retaining its own induction experiment logic.

## Experiment register

### SSC · পদার্থবিজ্ঞান (3)

| ID | পরীক্ষণ | অবস্থা |
|---|---|---|
| `ssc-p-measure` | স্লাইড ক্যালিপার্সে মাত্রা ও আয়তন | বাকি |
| `ssc-p-speed` | ঢালু তলে গড় দ্রুতি | বাকি |
| `ssc-p-power` | শারীরিক ক্ষমতার ধারণাগত মডেল | বাকি |

### SSC · রসায়ন (5)

| ID | পরীক্ষণ | অবস্থা |
|---|---|---|
| `ssc-c-gas` | কার্বনেট বিক্রিয়ার গ্যাসের মোল অনুপাত | বাকি |
| `ssc-c-crystal` | স্ফটিকীকরণ ও দ্রাব্যতার মডেল | বাকি |
| `ssc-c-conduct` | আয়নিক ও সমযোজী পদার্থের পরিবাহিতা | বাকি |
| `ssc-c-molar` | মোলার দ্রবণের ভর ক্যালকুলেটর | বাকি |
| `ssc-c-hydrate` | স্ফটিকজলের শতকরা হার | বাকি |

### SSC · জীববিজ্ঞান (4)

| ID | পরীক্ষণ | অবস্থা |
|---|---|---|
| `ssc-b-cell` | উদ্ভিদকোষ ও প্রাণীকোষের তুলনা | বাকি |
| `ssc-b-photo` | সালোকসংশ্লেষে আলো ও ক্লোরোফিল | বাকি |
| `ssc-b-resp` | শ্বসনে তাপ নির্গমনের ধারণাগত মডেল | বাকি |
| `ssc-b-flower` | ফুলের স্তবক শনাক্তকরণ | বাকি |

### SSC · উচ্চতর গণিত (5)

| ID | পরীক্ষণ | অবস্থা |
|---|---|---|
| `ssc-hm-triangle` | ত্রিভুজের ক্ষেত্রফল ও বাহুর শর্ত | বাকি |
| `ssc-hm-function` | ফাংশনের লেখচিত্র | বাকি |
| `ssc-hm-log` | লগারিদম ও প্রতিলগ | বাকি |
| `ssc-hm-trig` | ত্রিকোণমিতিক অনুপাত | বাকি |
| `ssc-hm-prob` | সম্ভাবনার সিমুলেশন | বাকি |

### SSC · কৃষিশিক্ষা (10)

| ID | পরীক্ষণ | অবস্থা |
|---|---|---|
| `ssc-a-soil` | মাটির প্রকৃতি ও বৈশিষ্ট্য শনাক্তকরণ | বাকি |
| `ssc-a-storage` | ধানবীজ সংরক্ষণে আর্দ্রতার প্রভাব | বাকি |
| `ssc-a-feed` | মাছের সম্পূরক খাদ্যের অনুপাত ক্যালকুলেটর | বাকি |
| `ssc-a-seed` | উদ্ভিদতাত্ত্বিক ও কৃষিতাত্ত্বিক বীজ শনাক্তকরণ | বাকি |
| `ssc-a-pond` | পুকুরে প্রাকৃতিক খাদ্যের উপস্থিতি | বাকি |
| `ssc-a-silage` | সাইলেজ সংরক্ষণ ধারণা | বাকি |
| `ssc-a-medicinal` | ঔষধি উদ্ভিদ শনাক্তকরণ | বাকি |
| `ssc-a-timber` | গোল কাঠের আয়তন নির্ণয় | বাকি |
| `ssc-a-broiler` | দানাদার খাদ্যের অনুপাত গণনা | বাকি |
| `ssc-a-lime` | পুকুরে সার ও চুনের পরিমাণ ক্যালকুলেটর | বাকি |

### SSC · গার্হস্থ্য বিজ্ঞান (2)

| ID | পরীক্ষণ | অবস্থা |
|---|---|---|
| `ssc-home-food` | খাদ্য উপাদানের অনুপাত ও পরিবেশন মডেল | বাকি |
| `ssc-home-measure` | মাপজোক ও নকশা স্কেল মডেল | বাকি |

### HSC · পদার্থবিজ্ঞান (12)

| ID | পরীক্ষণ | অবস্থা |
|---|---|---|
| `hsc-p-vernier` | ভার্নিয়ার ক্যালিপার্সে সিলিন্ডার/গোলকের আয়তন | বাকি |
| `hsc-p-screw` | স্ক্রু গজে তারের প্রস্থচ্ছেদের ক্ষেত্রফল | বাকি |
| `hsc-p-spherometer` | স্ফেরোমিটারে বক্রতার ব্যাসার্ধ | বাকি |
| `hsc-p-pendulum` | সরল দোলকে অভিকর্ষজ ত্বরণ | বাকি |
| `hsc-p-young` | তারের ইয়ং গুণাঙ্ক | বাকি |
| `hsc-p-spring` | স্প্রিং ধ্রুবক নির্ণয় | বাকি |
| `hsc-p-ohm` | ওহমের সূত্র ও অজানা রোধ | বাকি |
| `hsc-p-meterbridge` | মিটার ব্রিজে তারের আপেক্ষিক রোধ | বাকি |
| `hsc-p-pot` | পটেনশিওমিটারে দুই কোষের EMF তুলনা | বাকি |
| `hsc-p-lens` | উত্তল লেন্সের ফোকাস দূরত্ব | বাকি |
| `hsc-p-diode` | p-n ডায়োডের I–V বৈশিষ্ট্য | বাকি |
| `hsc-p-logic` | লজিক গেটের সত্যক সারণি | বাকি |

### HSC · রসায়ন (10)

| ID | পরীক্ষণ | অবস্থা |
|---|---|---|
| `hsc-c-cation` | ক্যাটায়ন শনাক্তকরণের ধারণাগত চার্ট | বাকি |
| `hsc-c-anion` | অ্যানায়ন শনাক্তকরণের ধারণাগত চার্ট | বাকি |
| `hsc-c-flame` | শিখা পরীক্ষার বর্ণালি ধারণা | বাকি |
| `hsc-c-crystal` | বিশুদ্ধ স্ফটিক গঠনের তত্ত্ব | বাকি |
| `hsc-c-calorimetry` | প্রশমন/দ্রবণ তাপের ক্যালরিমেট্রি মডেল | বাকি |
| `hsc-c-standard` | প্রমাণ দ্রবণের ঘনমাত্রা ক্যালকুলেটর | বাকি |
| `hsc-c-acid` | অম্ল-ক্ষার টাইট্রেশনের সমতুল্যতা মডেল | বাকি |
| `hsc-c-redox` | জারণ-বিজারণ মোল অনুপাত | বাকি |
| `hsc-c-oxalic` | অক্সালিক অ্যাসিডের সমতুল্য ভর | বাকি |
| `hsc-c-functional` | জৈব কার্যকরী মূলক শনাক্তকরণ | বাকি |

### HSC · জীববিজ্ঞান (10)

| ID | পরীক্ষণ | অবস্থা |
|---|---|---|
| `hsc-b-mitosis` | পেঁয়াজের মূলের মাইটোসিস পর্যায় শনাক্তকরণ | তৈরি |
| `hsc-b-ts` | দ্বিবীজপত্রী ও একবীজপত্রী প্রস্থচ্ছেদ তুলনা | বাকি |
| `hsc-b-flower` | জবা ফুলের অংশ ও পুষ্পসংকেত | বাকি |
| `hsc-b-anaerobic` | অবাত শ্বসনের ধারণাগত মডেল | বাকি |
| `hsc-b-photo` | সালোকসংশ্লেষে অক্সিজেন উৎপাদনের মডেল | বাকি |
| `hsc-b-specimens` | উদ্ভিদ নমুনা ও স্থায়ী স্লাইড শনাক্তকরণ | বাকি |
| `hsc-b-mouthparts` | পতঙ্গের মুখোপাঙ্গ শনাক্তকরণ | বাকি |
| `hsc-b-histology` | রক্তকণিকা ও পেশিকলার স্লাইড শনাক্তকরণ | বাকি |
| `hsc-b-animal` | প্রাণীর পর্ব ও নমুনা শ্রেণিবিন্যাস | বাকি |
| `hsc-b-skeleton` | মানব কঙ্কালের অস্থি শনাক্তকরণ | বাকি |

## Mathematics coverage gap and scope additions

The current 61-item practical catalogue contains 5 SSC Higher Mathematics activities, but it has **no separate SSC General Mathematics practical entries and no HSC Higher Mathematics activity entries**. These must not be silently omitted. Add the following 10 clearly labelled curriculum activities (not claimed as official board practicals) to the remaining work register:

| Proposed ID | Subject | Hand workflow | Status |
|---|---|---|---|
| `ssc-m-points-lines` | SSC General Mathematics | Drag coordinate points; connect them into lines; read coordinates and slope. | বাকি |
| `ssc-m-angles` | SSC General Mathematics | Place two rays; rotate a protractor; adjust and read the angle. | বাকি |
| `ssc-m-shapes` | SSC General Mathematics | Drag vertices to form triangles/quadrilaterals; compare sides and area. | বাকি |
| `ssc-m-circle` | SSC General Mathematics | Move centre and radius; place chord/tangent; inspect circumference and area. | বাকি |
| `ssc-m-graphs` | SSC General Mathematics | Drag graph points and line handles; change intercept/slope; inspect the graph. | বাকি |
| `hsc-hm-vectors` | HSC Higher Mathematics | Drag vector tails/heads; add vectors; inspect components and resultant. | বাকি |
| `hsc-hm-conics` | HSC Higher Mathematics | Drag focus/vertex and point handles; reshape a conic and read its equation. | বাকি |
| `hsc-hm-matrices` | HSC Higher Mathematics | Move matrix tiles into cells; swap rows/columns; inspect determinant and result. | বাকি |
| `hsc-hm-calculus` | HSC Higher Mathematics | Drag a point along a curve; adjust tangent/secant; inspect derivative and area. | বাকি |
| `hsc-hm-probability` | HSC Higher Mathematics | Move outcome tokens into a sample space; group events; inspect probability. | বাকি |

Current catalogue: 61 items. Expanded target including these 10 mathematics activities: **71 items**. The 10 additions remain `বাকি` until implemented and listed in the live catalogue.

## First camera-test gate

**Pilot:** `hsc-b-mitosis` — HSC Biology, onion root-tip mitosis.

Expected hand-only flow:
1. Pinch and place the slide on the microscope stage.
2. Pinch the coarse/fine focus knobs and twist the wrist to focus.
3. Pinch a cell to select it.
4. Hold the hand cursor over the matching phase control to dwell-activate it.
5. Identify all four stages and review the result.

The in-stage camera/reset and phase controls support dwell activation. Mouse/touch fallback remains available. The pilot is not marked hand-tested.

After the user tests this pilot on camera and approves, continue in batches of five labs. Stop after each batch for source/syntax checks and regression checks of every previously completed lab.

## Regression policy

After each five-lab batch:
1. Run JavaScript syntax checks and route-import checks.
2. Confirm every completed module still uses the shared engine.
3. Recheck all earlier completed labs' step controls and hand-target hooks.
4. Recheck the Faraday reference and the pilot lab.
5. Record exact results below. Do not claim camera validation unless the user performs it.

## Test instructions

From the repository root:
```bash
python -m http.server 8000
```
Open `http://localhost:8000/`, select HSC → Biology → practicals → onion root-tip mitosis, then allow camera access. `localhost` is a secure context for browser camera permissions. Stop the server with Ctrl+C.

For the standalone benchmark, open `http://localhost:8000/faraday.html`.

## Test record

- Source edits: in progress on this branch.
- Static JavaScript syntax and 61-route shared-engine checks: **PASS** on commit `b789aaa1de1880cc14bc2be76bdd14d81358531f` (GitHub Actions).
- Browser visual/runtime test: not performed by the assistant.
- Physical webcam/hand test: awaiting user; do not mark the pilot `হাতে পরীক্ষিত` yet.
