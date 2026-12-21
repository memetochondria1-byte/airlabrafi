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

This repository publishes the static site using GitHub Actions (no build step is required).

1. Open **Settings → Pages** in the repository.
2. Under **Build and deployment → Source**, select **GitHub Actions**.
3. Save the setting if GitHub prompts you to.
4. Open the **Actions** tab and select **Deploy Faraday Lab to GitHub Pages**.
5. If no run starts automatically, open the workflow and click **Run workflow** on the `main` branch.
6. Wait for the workflow to finish successfully. The published site URL will appear in the deployment job and under **Settings → Pages**.

The workflow runs on every push to `main` and can also be started manually from the Actions tab.

## Privacy and limitations
Webcam frames are processed locally in the browser and are not uploaded or recorded. This is a simplified learning model; displayed current values are illustrative, not calibrated measurements for real equipment.
