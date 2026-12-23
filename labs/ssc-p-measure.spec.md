# স্লাইড ক্যালিপার্সে মাত্রা ও আয়তন (Dimensions and volume with slide calipers)

- **Catalogue ID:** `ssc-p-measure`
- **Curriculum label:** SSC practical activity
- **Learning aim:** Explore the relationship represented by this model and interpret its calculated output.
- **Model relation:** `V = l × w × h`

## Virtual apparatus

This ID has its own registered Three.js apparatus branch in `experiment-lab.js`; the route is pinned by `labs/ssc-p-measure.js`. The scene is a virtual learning model, not a physical laboratory procedure.

## Parameters

- দৈর্ঘ্য / Length: 1–20 cm; initial 8
- প্রস্থ / Width: 1–12 cm; initial 4
- উচ্চতা / Height: 1–10 cm; initial 3

## Student workflow

1. Inspect the 3D apparatus. Rotate it with pointer/touch drag; select visible components where supported. With camera permission, use the on-device hand cursor and pinch/drag interaction.
2. Change at least one parameter and compare the apparatus response and live calculation.
3. Add the reading to the observation table. Repeat with a second setting, then compare the readings and explain the trend.

## Output and reset

- Live result and unit are shown beside the apparatus.
- Record current parameter values and output in the observation table.
- Reset returns the simulation to its starting configuration; clear removes recorded rows.

## Model limitations

This is a simplified virtual model. It does not represent instrument calibration, measurement uncertainty, environmental variation, or a supervised practical. Verify the exact practical wording and syllabus alignment with the current NCTB/board instructions and the teacher's practical notebook before treating it as an official exam practical.

**Implementation status:** BUILT, UNTESTED. Browser/camera behavior has not been tested.

## Action-gated six-step workflow
1. Drag the vernier slider along the beam.
2. Drag the cuboid sample between the jaws.
3. Drag the sample edge to present another dimension.
4. Slide the jaw until it meets the sample.
5. Lock the scale with the apparatus action button.
6. Record the computed volume in the observation table.

The reading relation is V = l × w × h (cm³). The three dimensions remain adjustable model inputs; this is not a calibrated physical caliper.
