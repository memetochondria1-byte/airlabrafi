# কার্বনেট বিক্রিয়ার গ্যাসের মোল অনুপাত (Gas mole ratio in a carbonate reaction)

- **Catalogue ID:** `ssc-c-gas`
- **Curriculum label:** SSC practical learning model
- **Learning aim:** Explore the relationship represented by this model and interpret its calculated output.
- **Model relation:** `Limiting reagent → theoretical gas amount`

## Virtual apparatus

This ID has its own registered Three.js apparatus branch in `experiment-lab.js`; the route is pinned by `labs/ssc-c-gas.js`. The scene is a virtual learning model, not a physical laboratory procedure.

## Parameters

- কার্বনেটের পরিমাণ / Carbonate amount: 1–50 mmol; initial 20
- অম্লের সমতুল্য / Acid equivalent: 1–60 mmol; initial 25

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
1. Move the virtual carbonate sample toward the reaction flask.
2. Position the flask below the gas tube.
3. Start the conceptual gas animation.
4. Place the collector beaker below the delivery tube.
5. Compare the theoretical gas volume from the limiting-reagent model.
6. Record the reading.

Relation: limiting reagent determines the theoretical gas amount; at STP the ideal molar gas volume is taken as 22.4 L/mol in this simplified model. No real chemical handling or reaction instructions are provided.
