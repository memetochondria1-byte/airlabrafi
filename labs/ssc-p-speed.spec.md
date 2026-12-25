# ঢালু তলে গড় দ্রুতি (Average speed on an inclined plane)

- **Catalogue ID:** `ssc-p-speed`
- **Learning aim:** Measure a virtual cart run with a student-operated stopwatch and calculate average speed.
- **Relation:** Average speed = measured distance ÷ elapsed time (m/s).
- **Engine:** Dedicated `labs/engine.js` module. The scene is static; hand input never rotates or translates the whole scene.

## Separately selectable objects

- **Cart:** Its own oversized invisible hit volume and hover highlight. Pinch to grab; it follows the hand; release near START or FINISH snaps it into the marker.
- **Stopwatch crown:** Its own oversized invisible hit volume and hover highlight. Pinch and twist to start, then pinch and twist again to stop.
- **Reading card:** Its own hit volume. Pinch-drag and release inside the observation tray to record the result.
- **Observation tray:** Separate static drop target with a forgiving acceptance area.

## Camera gesture sequence

1. Pinch the cart, move it to START, release. The step advances only after the cart is released inside the START snap radius.
2. Pinch the stopwatch crown and twist the wrist. Timing starts only after sufficient twist.
3. Pinch the cart again, drag it down the ramp, and release at FINISH. The step advances only after the cart reaches the FINISH snap radius.
4. Pinch and twist the stopwatch crown again. Elapsed time is captured only after sufficient wrist rotation; the live average-speed result is then calculated.
5. Pinch the reading card and release it inside the observation tray. The result is recorded and the experiment completes only after this placement.

Pointer/touch uses the same object-specific hit targets and action gates for accessibility. No gesture substitutes whole-scene movement for apparatus interaction.

## Parameters and output

- Distance: 0.5–5 m; initial 2 m.
- Result: measured distance divided by elapsed stopwatch time, in m/s.
- Reset restores the cart, crown, reading card and workflow to their initial positions.

## Limitations

This is an idealized virtual learning model, not a calibrated physical measurement. Camera/browser interaction remains **BUILT, UNTESTED** until verified on a real device. Follow the teacher's current practical instructions.
