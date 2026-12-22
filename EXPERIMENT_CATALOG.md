# Protiva LABS — Experiment Catalogue Audit

Audit date: 22 December 2026  
Live site: https://memetochondria1-byte.github.io/airlabrafi/  
Repository: https://github.com/memetochondria1-byte/airlabrafi

## What was added

The site now loads `experiments.js` and displays a subject-level **All practicals & experiments** index. Each listed entry opens its own virtual model with relevant controls, a live calculation, formula and bilingual explanation.

**61 virtual models are included:**

| Level | Subject | Catalogue entries |
|---|---|---:|
| SSC | Physics | 3 |
| SSC | Chemistry | 5 |
| SSC | Biology | 4 |
| SSC | Higher Mathematics | 5 |
| SSC | Agriculture Studies | 10 |
| SSC | Home Science | 2 |
| HSC | Physics | 12 |
| HSC | Chemistry | 10 |
| HSC | Biology | 10 |
| | **Total** | **61** |

## Source and accuracy labels

### SSC 2026
The Dhaka Education Board's 2026 practical-instructions PDF confirms practical assessments for Higher Mathematics, Agriculture, Physics, Chemistry, Biology, Fine Arts, Music and Home Science. It lists ten Agriculture practical tasks, and says Higher Mathematics candidates complete two activities. The accessible board document does not expose the full named task lists for SSC Physics, Chemistry and Biology, and it does not provide the named Higher Mathematics activity list in the extracted text.

Accordingly:
- The ten Agriculture entries are based on the tasks named in the board notice.
- The three Physics, five Chemistry and four Biology entries are curriculum-aligned virtual learning models; do not interpret them as a verified transcription of the official 2026 lottery question list.
- The five Higher Mathematics entries are a learning-activity bank, not a claim that these are the five board-issued practical tasks.
- The two Home Science entries are generic measurement/nutrition learning models because the notice lists material sets but does not specify the full task text in the accessible copy.
- Fine Arts and Music involve creative performance/drawing rather than scientific experiments, so they are not represented as science experiments.

Official board notice: https://www.dhakaeducationboard.gov.bd/data/20260523084615794391.pdf

### HSC
The 12 Physics, 10 Chemistry and 10 Biology entries are structured from available practical checklist references for HSC Physics, Chemistry, Botany and Zoology. These are **reference lists, not an official NCTB-published exhaustive national list**. HSC practical tasks can vary by college, board-issued question set and academic cohort. Students must follow their college's current practical notebook and board instructions.

Reference checklists:
- Physics: https://nctbbooks.com/hsc-physics-practical-experiments/
- Chemistry: https://nctbbooks.com/hsc-chemistry-practical-experiments/
- Biology: https://nctbbooks.com/hsc-biology-practical-experiments/

Official NCTB 2026 curriculum/textbook notice: https://nctb.portal.gov.bd/pages/static-pages/6922dce3933eb65569e12972

## Simulation and safety boundaries

- These are browser-based conceptual models and calculators, not calibrated laboratory instruments.
- The Chemistry models do not instruct students to handle reagents, perform titrations, heat materials or prepare solutions.
- The Biology models use diagrams/classification concepts and do not instruct students to collect, dissect, stain or handle organisms/specimens.
- The electrical models are mathematical/logic simulations and do not provide real wiring instructions.
- Agriculture and Home Science models are illustrative calculators/classification activities, not recipes or real-world application recommendations.
- A virtual model cannot replace a supervised school practical, a teacher's safety briefing, or a real observation record.

## Source-level validation performed

- `portal.js`, `experiments.js` and `practicals.js` pass JavaScript syntax parsing.
- All 61 experiment entries have been instantiated and their default calculation functions executed.
- All 61 returned a result and unit; no default numeric calculation returned NaN or Infinity.
- Script load order is `curriculum.js` → `practicals.js` → `experiments.js` → `portal.js`.
- The subject-level catalogue button, experiment-card handlers and dedicated model runner are present.
- Existing chapter and workspace IDs were retained.

## Not yet verified / remaining work

- No live browser session was available to manually click every subject, card and slider or inspect browser console output.
- No physical-device tests were performed at mobile/tablet/desktop breakpoints.
- The SSC Science named practical lists and Higher Mathematics task names must still be reconciled against the exact school/board question sheets.
- HSC lists must be reconciled with each learner's college-issued practical notebook and current exam-year instructions.
- Other HSC practical subjects (including agriculture, geography, statistics, psychology, home management/nutrition and other optional subjects) are not yet audited or represented.
- This release therefore provides a broad, useful science practical catalogue, but it is not an assertion that every practical across every SSC/HSC subject and group has been exhaustively verified.
