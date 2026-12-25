# শারীরিক ক্ষমতার ধারণাগত মডেল (Conceptual model of physical power)

- **Catalogue ID:** `ssc-p-power`
- **Engine:** Dedicated `labs/engine.js` module. The frame, pulley and workbench remain static; no whole-scene movement is used.
- **Learning relation:** `P = m g Δh / t`, with mass in kg, vertical displacement in m, elapsed time in s and output in W.
- **Virtual apparatus:** Individually selectable lifting load, stopwatch crown, reading card and observation tray. Each movable item has an oversized invisible hit volume and hover highlight.

## Camera hand sequence

1. **Load placement:** Pinch the load, move it onto the lower platform and release. The step advances only inside the lower-platform snap radius.
2. **Start timing:** Pinch the stopwatch crown and twist the wrist. Timing begins only after the twist threshold is crossed.
3. **Lift the load:** Pinch the load again, move it to the upper height mark and release. The step advances only when it snaps to the upper mark.
4. **Stop timing:** Pinch and twist the crown again. The elapsed time is captured only after the twist threshold is crossed; the power result is calculated from mass, lift height and elapsed time.
5. **Record:** Pinch the reading card and release it inside the observation tray. The experiment completes only after the card is placed in the tray.

## Interaction and accessibility
- Pinch = grab; the selected object follows the hand cursor; release = place.
- Crown twist = start/stop the stopwatch.
- A slight load tilt only rotates the held load; it never rotates the scene.
- Pointer/touch uses the same object-specific targets and step gates.
- Camera frames remain local to the browser; no video is uploaded by this lab.

## Limitations
This is a conceptual virtual model, not a calibrated physical experiment. Hand/camera behavior is **BUILT, UNTESTED** until verified on an actual device. Use the current teacher-issued practical instructions.
