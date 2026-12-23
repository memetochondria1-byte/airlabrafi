# শারীরিক ক্ষমতার ধারণাগত মডেল (Conceptual model of physical power)

- **Catalogue ID:** `ssc-p-power`
- **Curriculum label:** SSC practical activity
- **Learning aim:** Explore the relationship represented by this model and interpret its calculated output.
- **Model relation:** `P = mgh ÷ t`

## Virtual apparatus

This ID has its own registered Three.js apparatus branch in `experiment-lab.js`; the route is pinned by `labs/ssc-p-power.js`. The scene is a virtual learning model, not a physical laboratory procedure.

## Parameters

- ভর / Mass: 20–100 kg; initial 60
- উচ্চতা / Height: .2–3 m; initial 1.5
- সময় / Time: 1–30 s; initial 5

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
1. Grab and lift the virtual load.
2. Start the stopwatch.
3. Move the load to a second height.
4. Stop the stopwatch.
5. Calculate P = mgh/t using the selected mass, vertical displacement and elapsed time.
6. Record the power reading.

Units: kg, m, s, W. This is a conceptual model and must not be used to assess personal physical ability.
