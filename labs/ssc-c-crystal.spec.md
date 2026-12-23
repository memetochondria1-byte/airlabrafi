# স্ফটিকীকরণ ও দ্রাব্যতার মডেল (Crystallization and solubility model)

- **Catalogue ID:** `ssc-c-crystal`
- **Curriculum label:** SSC practical learning model
- **Learning aim:** Explore the relationship represented by this model and interpret its calculated output.
- **Model relation:** `Excess solute = max(0, solute − solubility × solvent/100)`

## Virtual apparatus

This ID has its own registered Three.js apparatus branch in `experiment-lab.js`; the route is pinned by `labs/ssc-c-crystal.js`. The scene is a virtual learning model, not a physical laboratory procedure.

## Parameters

- দ্রাবকের ভর / Solvent mass: 20–200 g; initial 100
- দ্রবের ভর / Solute mass: 1–100 g; initial 45
- দ্রাব্যতা / Solubility: 10–100 g/100g; initial 36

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
1. Move the solution beaker toward the cooling area.
2. Place the seed crystal in the solution model.
3. Start the virtual cooling stage.
4. Move the growing crystal aside for inspection.
5. Compare the theoretical excess solute from the selected solubility.
6. Record the observation.

Relation: excess solute = max(0, solute − solubility × solvent mass / 100). Units: g, g/100 g. The animation is conceptual and not a real crystal-preparation procedure.
