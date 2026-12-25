# HSC Biology: Human skeletal-bone identification

## Source asset
- Real Z-Anatomy skeletal-system geometry exported to `assets/skeleton.glb`.
- 257 separate mesh objects; no hand-drawn substitute geometry.
- Draco-compressed GLB, below 10 MB.
- Attribution and share-alike terms: `assets/CREDITS.md` (CC BY-SA 4.0).

## Interaction
1. Enable the camera from the lab header, or continue with pointer/touch.
2. Pinch an individual bone to pick it up.
3. Move the hand away from the skeleton to pull that bone out.
4. Twist the wrist to rotate the held bone; hand tilt adds a second rotation axis.
5. Release the pinch. The selected bone eases back to its original position, rotation and scale.
6. Select another bone to repeat.

The lab loads the original GLB with Three.js GLTFLoader and DRACOLoader. It does not generate replacement bones or fallback primitives. If the GLB or Draco decoder fails to load, the lab reports the error and does not show a fake skeleton.

## Names
Each selectable mesh retains its source object name. The selected-bone panel and floating label show Bangla and English names. Common bones have curated Bangla labels; less common structures use a Bangla bone prefix with the exact English source name.

## Limitations
- Educational anatomy recognition only; not a medical diagnostic or clinical training tool.
- Browser camera access requires HTTPS and explicit permission.
- Webcam/hand tracking must be tested in a real browser session; a successful code build does not prove camera compatibility on every device.
