# Faraday Induction Lab

Interactive educational simulation of Faraday's law.

- Three.js 3D magnet and copper coil
- Galvanometer-style current indicator
- Adjustable coil turns and magnet movement
- Optional webcam hand tracking using MediaPipe Tasks Vision
- Manual controls if camera access is unavailable

## Run locally
Camera access requires HTTPS or localhost. Run:

```bash
python -m http.server 8000
```

Open http://localhost:8000.

## Deploy to GitHub Pages
Upload the contents of this folder to the root of a new public repository. In **Settings → Pages**, choose **Deploy from a branch**, branch `main`, folder `/ (root)`.

## Privacy and limitations
Webcam frames are processed locally in the browser and are not uploaded or recorded. This is a simplified learning model; displayed current values are illustrative, not calibrated measurements for real equipment.