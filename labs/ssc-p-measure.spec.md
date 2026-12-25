# স্লাইড ক্যালিপার্সে মাত্রা ও আয়তন — hand workflow

- **Catalogue ID:** `ssc-p-measure`
- **Level / subject:** SSC · Physics
- **Shared engine:** `labs/engine.js` + `labs/hand-tracking.js`
- **Route:** `labs/ssc-p-measure.js`
- **Status:** Prototype implementation exists; awaiting user's live camera verification. Not camera-verified.

## Apparatus and hand actions

1. **নমুনা বসান:** pinch করে brass sample ধরুন এবং fixed ও moving jaw-এর মাঝখানে টেনে ছেড়ে দিন।
2. **Moving jaw সরান:** jaw pinch করে নমুনার গায়ে লাগা পর্যন্ত সরান; ভুল অবস্থানে ছাড়লে ধাপ সম্পন্ন হবে না।
3. **Lock screw ঘোরান:** screw pinch করে কবজি ঘুরিয়ে lock করুন; যথেষ্ট rotation না হলে পরের ধাপ খুলবে না।
4. **Magnifier মিলান:** magnifier ধরে scale mark-এর ওপর আনুন; সঠিক alignment হলে scale-reading ধাপ খুলবে।
5. **Scale mark নির্বাচন:** highlighted aligned mark-এ pinch করে reading নিন; live result ও unit দেখাবে।

## Controls

- Camera: local MediaPipe hand tracking; pinch = grab, hand movement = drag, wrist rotation = twist.
- Fallback: mouse/touch drag.
- Reset: apparatus returns to its initial state.
- Each action is gated by the current step. There is no generic Next-to-complete shortcut.

## Verification checklist

- [ ] Camera permission and live hand cursor
- [ ] Sample pick-up, move and release
- [ ] Moving jaw drag and correct collision range
- [ ] Lock screw wrist twist
- [ ] Magnifier alignment
- [ ] Scale-mark pinch and reading
- [ ] Reset, mouse/touch fallback, desktop/mobile layout

**Model limitation:** educational virtual instrument only; not a calibrated measuring device. Browser, camera, gesture, responsive and end-to-end tests remain outstanding.
