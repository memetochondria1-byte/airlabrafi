# Protiva LABS — Unified Hand Engine Progress

Working branch: `rebuild/faraday-grade-unified-engine`  
Base: `main` (read-only; do not merge or push to main without explicit approval)  
Quality reference: `faraday.html`

## Engine map — before migration

| Routes | Previous engine |
|---|---|
| HSC Chemistry `hsc-c-acid` | `labs/engine.js` |
| SSC Chemistry `ssc-c-gas` | `experiment-lab.js` local hand tracker |
| SSC Physics `ssc-p-power`, `ssc-p-speed` | `experiment-lab.js` local hand tracker |
| Other 57 route wrappers | Wrapper → `experiment-lab.js` local hand tracker |
| Faraday page | Separate tracker in `app.js` |
| `labs/shell.js` | UI shell only; not a hand engine |

This split explains why improvements to `labs/engine.js` did not automatically reach the generic labs, and why changes inside `experiment-lab.js` did not update the Acid lab or Faraday page.

## Engine map — current branch

All 61 catalogue routes and the Faraday reference page now import/use `labs/engine.js`:

- Three dedicated custom routes: `hsc-c-acid`, `hsc-b-skeleton`, and `ssc-hm-function` import `labs/engine.js` directly.
- The remaining 58 routes (55 thin wrappers + 3 workflow-specific modules) → `experiment-lab.js` → `labs/engine.js`.
- Faraday: `app.js` → `labs/engine.js`; Faraday's induction simulation and magnet-specific response remain experiment-specific.
- `labs/shell.js` remains presentation/UI only.

The generic route imports have a cache-version bump. The Acid lab, Faraday app, portal route loader and portal entry have also been versioned.

## Shared engine capabilities

| Capability | Source status |
|---|---|
| Adaptive pinch threshold using palm width | তৈরি |
| Pinch hysteresis | তৈরি |
| Object-aware pickup, hover highlight and target callback | তৈরি |
| Camera-plane drag in world/local coordinates | তৈরি |
| Release and hand-loss continuity (object stays at last position) | তৈরি |
| Open-palm scene rotation | তৈরি |
| Two-hand camera zoom | তৈরি |
| Wrist twist and tilt events | তৈরি |
| Dwell activation for on-screen buttons | তৈরি |
| Optional snap positions via object metadata | তৈরি |
| Camera permission/loading failure handling, timeout and late-stream cleanup | তৈরি |
| Faraday V-sign hold to toggle tutorial | তৈরি |
| Browser webcam + physical hand validation | বাকি |

## Experiment status

Status meanings:
- **বাকি** — experiment-specific interaction or required validation is not complete.
- **তৈরি** — experiment-specific implementation is complete and passes source/build checks; camera/hand testing is still pending.
- **হাতে পরীক্ষিত** — user has actually tested the lab with camera/hand tracking. Never set this status based only on source review or CI.

### SSC

| ID | Subject | Previous route engine | Status |
|---|---|---|---|
| `ssc-p-measure` | Physics | experiment-lab.js | বাকি |
| `ssc-p-speed` | Physics | experiment-lab.js | বাকি |
| `ssc-p-power` | Physics | experiment-lab.js | বাকি |
| `ssc-c-conduct` | Chemistry | experiment-lab.js | বাকি |
| `ssc-c-crystal` | Chemistry | experiment-lab.js | বাকি |
| `ssc-c-gas` | Chemistry | experiment-lab.js workflow | বাকি |
| `ssc-c-hydrate` | Chemistry | experiment-lab.js | বাকি |
| `ssc-c-molar` | Chemistry | experiment-lab.js | বাকি |
| `ssc-b-cell` | Biology | experiment-lab.js | বাকি |
| `ssc-b-flower` | Biology | experiment-lab.js | বাকি |
| `ssc-b-photo` | Biology | experiment-lab.js | বাকি |
| `ssc-b-resp` | Biology | experiment-lab.js | বাকি |
| `ssc-a-broiler` | Agriculture | experiment-lab.js | বাকি |
| `ssc-a-feed` | Agriculture | experiment-lab.js | বাকি |
| `ssc-a-lime` | Agriculture | experiment-lab.js | বাকি |
| `ssc-a-medicinal` | Agriculture | experiment-lab.js | বাকি |
| `ssc-a-pond` | Agriculture | experiment-lab.js | বাকি |
| `ssc-a-seed` | Agriculture | experiment-lab.js | বাকি |
| `ssc-a-silage` | Agriculture | experiment-lab.js | বাকি |
| `ssc-a-soil` | Agriculture | experiment-lab.js | বাকি |
| `ssc-a-storage` | Agriculture | experiment-lab.js | বাকি |
| `ssc-a-timber` | Agriculture | experiment-lab.js | বাকি |
| `ssc-hm-function` | Higher Mathematics | Dedicated graph + shared engine | তৈরি |
| `ssc-hm-log` | Higher Mathematics | experiment-lab.js | বাকি |
| `ssc-hm-prob` | Higher Mathematics | experiment-lab.js | বাকি |
| `ssc-hm-triangle` | Higher Mathematics | experiment-lab.js | বাকি |
| `ssc-hm-trig` | Higher Mathematics | experiment-lab.js | বাকি |
| `ssc-home-food` | Home Science legacy route | experiment-lab.js | বাকি |
| `ssc-home-measure` | Home Science legacy route | experiment-lab.js | বাকি |

### HSC

| ID | Subject | Previous route engine | Status |
|---|---|---|---|
| `hsc-b-anaerobic` | Biology | experiment-lab.js | বাকি |
| `hsc-b-animal` | Biology | experiment-lab.js | বাকি |
| `hsc-b-flower` | Biology | experiment-lab.js | বাকি |
| `hsc-b-histology` | Biology | experiment-lab.js | বাকি |
| `hsc-b-mitosis` | Biology | experiment-lab.js | বাকি |
| `hsc-b-mouthparts` | Biology | experiment-lab.js | বাকি |
| `hsc-b-photo` | Biology | experiment-lab.js | বাকি |
| `hsc-b-skeleton` | Biology | Dedicated Z-Anatomy + shared engine | তৈরি |
| `hsc-b-specimens` | Biology | experiment-lab.js | বাকি |
| `hsc-b-ts` | Biology | experiment-lab.js | বাকি |
| `hsc-c-acid` | Chemistry | Dedicated titration + shared engine | তৈরি |
| `hsc-c-anion` | Chemistry | experiment-lab.js | বাকি |
| `hsc-c-calorimetry` | Chemistry | experiment-lab.js | বাকি |
| `hsc-c-cation` | Chemistry | experiment-lab.js | বাকি |
| `hsc-c-crystal` | Chemistry | experiment-lab.js | বাকি |
| `hsc-c-flame` | Chemistry | experiment-lab.js | বাকি |
| `hsc-c-functional` | Chemistry | experiment-lab.js | বাকি |
| `hsc-c-oxalic` | Chemistry | experiment-lab.js | বাকি |
| `hsc-c-redox` | Chemistry | experiment-lab.js | বাকি |
| `hsc-c-standard` | Chemistry | experiment-lab.js | বাকি |
| `hsc-p-diode` | Physics | experiment-lab.js | বাকি |
| `hsc-p-lens` | Physics | experiment-lab.js | বাকি |
| `hsc-p-logic` | Physics | experiment-lab.js | বাকি |
| `hsc-p-meterbridge` | Physics | experiment-lab.js | বাকি |
| `hsc-p-ohm` | Physics | experiment-lab.js | বাকি |
| `hsc-p-pendulum` | Physics | experiment-lab.js | বাকি |
| `hsc-p-pot` | Physics | experiment-lab.js | বাকি |
| `hsc-p-screw` | Physics | experiment-lab.js | বাকি |
| `hsc-p-spherometer` | Physics | experiment-lab.js | বাকি |
| `hsc-p-spring` | Physics | experiment-lab.js | বাকি |
| `hsc-p-vernier` | Physics | experiment-lab.js | বাকি |
| `hsc-p-young` | Physics | experiment-lab.js | বাকি |

## First three labs — user camera test gate

1. `hsc-c-acid` — Acid–base titration: stopcock, drop flow, flask, endpoint feedback and observation.
2. `hsc-b-skeleton` — Human skeleton: identifiable bones, separate grab targets, anatomical placement and labels.
3. `ssc-hm-function` — Linear function: draggable graph controls/points, live equation and plotted result.

Stop after these three. Provide local test instructions and wait for the user's camera-test approval before starting the remaining labs.

## Regression policy

After every five-lab batch:
1. Run the JavaScript syntax and route-engine CI checks.
2. Recheck all earlier completed labs' route imports and workflow hooks.
3. Re-run the representative smoke checks for Acid, Skeleton and Linear Function.
4. Record results here. Do not claim browser/camera tests unless actually performed.

## Local camera test

From the repository root, run:

```bash
python -m http.server 8000
```

Open `http://localhost:8000/`, enter the lab from the catalogue, and allow camera access. `localhost` is a secure context for browser camera permissions. Stop the server with Ctrl+C.

For the standalone Faraday reference, open `http://localhost:8000/faraday.html`.

No live webcam test has been performed by the assistant. The user must confirm actual camera/hand behaviour before a lab is marked **হাতে পরীক্ষিত**.
