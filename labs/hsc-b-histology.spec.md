# রক্তকণিকা ও পেশিকলার স্লাইড শনাক্তকরণ (Blood-cell and muscle-tissue slide recognition)

- **Catalogue ID:** `hsc-b-histology`
- **Curriculum label:** HSC Biology 2nd paper · reference practical
- **Learning aim:** Explore the model and interpret its calculated output.
- **Model relation:** `Microscopy recognition`

## Virtual apparatus

Dedicated ID-specific Three.js apparatus branch: `experiment-lab.js`. Dedicated route: `labs/hsc-b-histology.js`. Virtual model only; no physical specimen handling instructions.

## Parameters

- স্লাইড নির্বাচন / Select slide: 0–4 ; initial 0

## Student workflow

1. Inspect the specimen model and rotate with pointer/touch drag; select visible structures where supported. Optional hand tracking uses pinch/drag.
2. Change the selector or parameter and observe the highlighted structure and live output.
3. Record the observation in the table; compare with another selected structure or setting.

## Output and reset

The lab displays a live label/result and captures the current selection in the observation table. Reset restores the starting state; clear removes recorded rows.

## Model limitations

This is a simplified educational model and not a replacement for a supervised microscope or specimen practical. Confirm practical wording and syllabus alignment with current NCTB/board guidance and the teacher's notebook.

**Implementation status:** source routed; browser/camera not tested.
