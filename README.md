# Protiva LABS — NCTB Interactive Learning Portal

A Bangla-first, responsive static learning portal for Bangladesh NCTB SSC and HSC learners across Science, Humanities, Business Studies and common subjects.

## Live site
https://memetochondria1-byte.github.io/airlabrafi/

## What's included
- Subject discovery for SSC and HSC with group filters and search.
- Subject cards and chapter/topic navigation across Science, Humanities, Business and common learning areas.
- A subject-level practical and experiment catalogue with 61 bilingual virtual models across SSC/HSC Physics, Chemistry, Biology, SSC Higher Mathematics, Agriculture and Home Science.
- Interactive learning models with adjustable inputs, live calculations and SVG graphs.
- Bangla-first interface with English toggle.
- Responsive dark science-lab visual design and reduced-motion support.
- Existing Faraday's Law 3D lab preserved at [faraday.html](./faraday.html), including its optional local webcam hand tracking and mouse fallback.
- GitHub Pages deployment via GitHub Actions; no build step.

## Run locally
Camera access for the Faraday experiment requires HTTPS or localhost. For local preview:

```bash
python -m http.server 8000
```

Open http://localhost:8000.

## Deploy
The GitHub Actions workflow publishes the repository root to GitHub Pages on pushes to main. In repository Settings → Pages, choose **GitHub Actions** as the source if it is not already selected. Check the Actions tab for the deployment result.

## Curriculum audit and practical models

See [CURRICULUM_AUDIT.md](./CURRICULUM_AUDIT.md) for the current source-based audit, known coverage gaps and testing limitations. The level-specific maps are in `curriculum.js`; earlier chapter-linked models are in `practicals.js`; the expanded practical catalogue is in `experiments.js`. See [EXPERIMENT_CATALOG.md](./EXPERIMENT_CATALOG.md) for the 61-entry breakdown, source status and remaining audit gaps.

## Curriculum accuracy note
This release provides a broad subject/topic index and interactive concept models. It is **not yet a verified, exhaustive transcription of every current NCTB textbook chapter, practical instruction or optional-subject syllabus**. Chapter titles and sequencing can differ by class, paper, group, edition and examination year. Do not treat a topic card as proof that a practical has been implemented or that the model is an experimentally calibrated instrument. A complete syllabus audit requires checking the official textbook PDFs and practical sections for each cohort.

## Safety and learning note
Chemistry and biology activities are conceptual browser simulations. They do not instruct learners to perform hazardous procedures. Virtual results are illustrative and must not be presented as measurements from a physical laboratory. The platform is a learning aid, not a replacement for a supervised school laboratory.

## Privacy
The preserved Faraday lab processes webcam frames locally in the browser. It does not upload or record the camera feed.
