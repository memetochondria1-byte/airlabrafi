# ফুলের স্তবক শনাক্তকরণ (Flower whorl identification)

- **Catalogue ID:** `ssc-b-flower`
- **Curriculum label:** SSC practical learning model
- **Learning aim:** Explore the relationship represented by this model and interpret its calculated output.
- **Model relation:** `Total = K + C + A + G`

## Virtual apparatus

This ID has its own registered Three.js apparatus branch in `experiment-lab.js`; the route is pinned by `labs/ssc-b-flower.js`. This is a virtual learning model, not a physical laboratory procedure.

## Parameters

- বৃতি / Sepals: 0–12 ; initial 4
- পাপড়ি / Petals: 0–12 ; initial 4
- পুংকেশর / Stamens: 0–30 ; initial 6
- গর্ভকেশর / Carpels: 0–8 ; initial 1

## Student workflow

1. Inspect and rotate the 3D apparatus with pointer/touch drag; select visible components where supported. Camera hand tracking provides pinch/drag interaction when enabled.
2. Change at least one parameter and compare the apparatus response with the live calculation.
3. Record the reading in the observation table. Repeat with a second setting and explain the trend.

## Output and reset

Live result and unit appear beside the apparatus. The observation table records parameter values and output; reset restores the starting model and clear removes recorded rows.

## Model limitations

Simplified virtual model only. It does not represent instrument calibration, measurement uncertainty, or environmental variation. Verify exact practical wording and syllabus alignment with current NCTB/board instructions and the teacher's notebook. If the curriculum label is an activity bank rather than an official named practical, do not present it as an exam practical.

**Implementation status:** source module routed; browser/camera behavior not tested.
