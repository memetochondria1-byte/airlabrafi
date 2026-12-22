# মাছের সম্পূরক খাদ্যের অনুপাত ক্যালকুলেটর (Fish supplementary-feed ratio calculator)

- **Catalogue ID:** `ssc-a-feed`
- **Curriculum label:** SSC 2026 board practical
- **Learning aim:** Explore the relationship represented by this model and interpret its calculated output.
- **Model relation:** `Component mass = total × share / 100`

## Virtual apparatus

This experiment has a dedicated ID-specific Three.js apparatus branch in `experiment-lab.js` and a pinned entry route in `labs/ssc-a-feed.js`. Virtual model only; not a physical lab procedure.

## Parameters

- মোট কাল্পনিক মিশ্রণ / Total hypothetical mix: 1–100 kg; initial 10
- প্রোটিন উপাদানের অংশ / Protein ingredient share: 0–60 %; initial 25

## Student workflow

1. Inspect the apparatus; rotate by pointer/touch drag and select visible components where supported. Optional hand tracking uses pinch/drag.
2. Change at least one parameter and observe how the model and live result respond.
3. Record the reading in the observation table, then repeat with a different setting to compare.

## Output and reset

The lab displays a live result/unit and records parameter values with the output. Reset restores initial values and model state; clear removes observation rows.

## Model limitations

The simulation is simplified and does not model real measurement uncertainty or instrument calibration. Confirm the exact practical title and syllabus status against current NCTB/board guidance and the teacher's practical notebook. Activity-bank labels are not official named practicals.

**Implementation status:** routed in source; browser and camera not tested.
