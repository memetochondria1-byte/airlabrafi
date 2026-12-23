# HSC Chemistry — Acid-base titration equivalence model

Status: **prototype implemented; browser interaction test pending; camera not tested**  
ID: `hsc-c-acid`

## Aim
Model the equivalence point for an ideal 1:1 acid/base neutralization using student-controlled virtual titrant delivery.

## Apparatus
- Graduated virtual burette with scale and delivery tip
- Clamp and retort stand
- Virtual stopcock
- Conical flask with indicator solution
- Virtual liquid/drop and endpoint colour transition

## Model assumptions
- Idealized monoprotic acid/base pair: 10.00 mL of 0.100 mol/L analyte and 0.100 mol/L titrant.
- 1:1 stoichiometry; endpoint at 10.00 mL delivered.
- The indicator colour transition is an illustrative visualization, not a measured pH curve or a real chemical procedure.
- No physical chemicals, flame, glassware handling, or wet-lab instructions are involved.

## Student actions and ordered steps
1. Identify burette, stopcock and conical flask (hover/pinch; mouse/touch pointer).
2. Pinch/click the stopcock to open the virtual flow. The model accumulates delivered volume from elapsed open time; close it by activating the stopcock again or selecting the flask area.
3. Observe the idealized indicator colour transition near 10.00 mL.
4. Close the stopcock and record delivered volume and mole-ratio quotient.

## Gesture map
- Pinch/click: activate the stopcock or close/record using the flask region.
- Release: release pointer/hand; does not add a volume by itself.
- Both open hands: reset the virtual apparatus.
- Mouse and touch pointer: same press/move/release path as hand input.

## Formula and readings
For a 1:1 reaction, (C_aV_a=C_bV_b). With both concentrations 0.100 mol/L and analyte volume 10.00 mL, the ideal equivalence volume is 10.00 mL. The live observation quotient is (V_b/10.00,mL); it is 1.000 at equivalence.

## Expected result
At approximately 10.00 mL delivered, the idealized indicator changes colour and the model marks the 1:1 equivalence point. Values above or below show under/over-titration.

## Common mistakes represented
- Opening flow and forgetting to close it (volume continues to rise).
- Stopping before the equivalence volume.
- Continuing past equivalence.
- Treating the illustrative colour change as a real calibrated pH reading.

## Safety note
Virtual-only conceptual model. Do not reproduce this as a physical experiment without a qualified teacher and the institution's approved laboratory procedure.

## Verification
- Source-level implementation present.
- Headless browser test: **not run**.
- Camera: **not tested**.
- Definition-of-done checklist: **not checked** until browser mouse/touch tests pass.


## Latest branch fixes (22 December 2026)
- Shared engine twist deltas are normalized to the `[-π, π]` interval.
- Tilt is measured relative to the hand angle captured at pinch start, with a dead zone; the baseline resets on release.
- `toggleCamera()` now invokes `startCamera()` rather than returning its function reference.
- The pilot's endpoint and overshoot indicator materials are now defined before the animation loop uses them.
- These are source fixes only. Browser interaction, pointer mapping, fake-landmark tests, camera behavior, observation table/graph, and mobile layout remain **UNTESTED / INCOMPLETE**.


## Action-gated workflow (23 December 2026)
1. Select the burette stopcock.
2. Select it again to open the virtual tap.
3. Deliver the idealized titrant until the endpoint window.
4. Select the tap to close it; early closure is rejected.
5. Drag the flask to swirl the mixture.
6. Record the observation from the shell action button.

The endpoint model assumes a 1:1 monoprotic acid/base pair with both solutions at 0.10 mol/L and a 10.00 mL initial analyte volume.