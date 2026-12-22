# মাটির প্রকৃতি ও বৈশিষ্ট্য শনাক্তকরণ (Soil type and property identification)

- **Catalogue ID:** `ssc-a-soil`
- **Curriculum label:** SSC 2026 board practical
- **Learning aim:** Explore the relationship represented by this model and interpret its calculated output.
- **Model relation:** `Sand + silt + clay = 100%`

## Virtual apparatus

This experiment has a dedicated ID-specific Three.js apparatus branch in `experiment-lab.js` and a pinned entry route in `labs/ssc-a-soil.js`. Virtual model only; not a physical lab procedure.

## Parameters

- বালির অনুপাত / Sand fraction: 0–100 %; initial 40
- পলির অনুপাত / Silt fraction: 0–100 %; initial 40
- কাদার অনুপাত / Clay fraction: 0–100 %; initial 20

## Student workflow

1. Inspect the apparatus; rotate by pointer/touch drag and select visible components where supported. Optional hand tracking uses pinch/drag.
2. Change at least one parameter and observe how the model and live result respond.
3. Record the reading in the observation table, then repeat with a different setting to compare.

## Output and reset

The lab displays a live result/unit and records parameter values with the output. Reset restores initial values and model state; clear removes observation rows.

## Model limitations

The simulation is simplified and does not model real measurement uncertainty or instrument calibration. Confirm the exact practical title and syllabus status against current NCTB/board guidance and the teacher's practical notebook. Activity-bank labels are not official named practicals.

**Implementation status:** routed in source; browser and camera not tested.
