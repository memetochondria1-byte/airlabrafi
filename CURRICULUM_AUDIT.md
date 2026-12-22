# Protiva LABS — Curriculum & Interaction Audit

Audit snapshot: 22 December 2026  
Repository: https://github.com/memetochondria1-byte/airlabrafi  
Live target: https://memetochondria1-byte.github.io/airlabrafi/

## 1. Current implementation findings

The portal is a static, client-side site. Its subject cards, group filters, chapter list, chapter workspace and simulation controls are rendered by `portal.js`.

Issues found in the original implementation:
- The SSC/HSC switch changed the selected label but did not change the chapter data.
- Several different chapters shared one subject-level generic model. For example, Physics chapters all used the same force equation, and Chemistry chapters all used the same concentration calculation.
- The original arrays mixed secondary and higher-secondary topic names, so their counts could not be treated as official chapter counts.

Changes made in this audit pass:
- Added `curriculum.js` with separate SSC and HSC data for the science/mathematics subjects where a usable subject outline was available.
- Added textbook chapter lists for SSC Physics, Chemistry, Biology, Higher Mathematics and General Mathematics.
- Added HSC first-/second-paper topic outlines for Physics, Chemistry, Biology and Higher Mathematics. They are explicitly labelled TOPICS, not verified textbook chapters.
- Unverified subject catalogues are now labelled as topic indexes pending audit.
- Added `practicals.js` with 17 safe, virtual-only SSC practical models, and connected these models to the chapter workspace.
- Chapter pages now show the practical activity name when a dedicated model is available.

## 2. Catalogue coverage status

| Level / subjects | Current status |
|---|---|
| SSC Physics | 13 textbook chapters mapped |
| SSC Chemistry | 12 textbook chapters mapped |
| SSC Biology | 14 textbook chapters mapped |
| SSC Higher Mathematics | 14 main textbook chapters mapped |
| SSC General Mathematics | 17 textbook chapters mapped |
| HSC Physics | First-/second-paper topic outline; exact chapter numbering pending |
| HSC Chemistry | First-/second-paper topic outline; exact chapter numbering pending |
| HSC Biology | Botany/Zoology topic outline; exact chapter numbering pending |
| HSC Higher Mathematics | First-/second-paper topic outline; exact chapter numbering pending |
| Other SSC/HSC subjects | Existing topic index only; textbook edition/year audit pending |

This is not yet a complete audit of every subject, group, optional subject, paper, textbook edition or examination year. Do not treat the current full site catalogue as a fully verified NCTB syllabus.

## 3. SSC practicals represented as virtual models

The 2026 SSC syllabus source lists these practical activities:

### Physics
1. Measure dimensions with slide calipers and calculate volume.
2. Determine average speed of an object rolling down an inclined plane.
3. Explore the concept of a student's physical power output.

### Chemistry
1. Conceptual identification of carbon dioxide produced in a carbonate reaction.
2. Conceptual sodium chloride crystallization model.
3. Compare solubility and electrical conductivity of ionic and covalent compounds.
4. Calculate the solute mass for a 0.1 M sodium carbonate solution.
5. Calculate the percentage of water of crystallization in copper sulfate crystals.

### Biology
1. Compare plant and animal cell structures using a virtual microscope view.
2. Explore the roles of chlorophyll and light in photosynthesis.
3. Model heat release during respiration.
4. Identify the four floral whorls.

### Higher Mathematics
1. Explore geometric construction and triangle area.
2. Plot a function and explore its inverse.
3. Explore exponential and logarithmic graphs.
4. Calculate logarithms and related values.
5. Explore trigonometric ratios for angles.

The website versions are conceptual, browser-based models. They do not provide instructions for carrying out chemical or biological procedures in a physical laboratory, and they are not substitutes for supervised practical work.

## 4. Interaction checks from source inspection

| Interaction | Source-level result |
|---|---|
| Subject selection | Subject cards have click handlers that open the selected subject workspace |
| Group filtering | Group buttons update the subject filter |
| Search | Search input re-renders the filtered subject cards |
| SSC/HSC switch | Now selects separate data for the mapped subjects; unverified subjects remain labelled as topic indexes |
| Chapter/topic selection | Opens the activity workspace for the selected item |
| Generic sliders | Input events update parameter values, displayed results, formulas and graph paths |
| Dedicated practical sliders | Input events update the practical-specific calculation and graph |

## 5. Browser testing limitation

The JavaScript source was checked for syntax after the changes. The GitHub Pages workflow can confirm that the static site deploys, but it does not prove that a human can successfully use every interaction on a real device.

A live browser session with real mouse/touch interaction, screen sizes, camera permission and console inspection was not available during this audit. Therefore:
- Subject selection, toggle, chapter selection and sliders have been checked by source inspection, not verified by manual browser interaction.
- Camera/hand tracking remains a separate real-device test.
- Mobile and desktop layout remain unverified on physical devices.

## 6. Sources and version notes

- Chittagong Education Board notice referring to the revised SSC 2026 syllabus and the NCTB circular:  
  https://web.bise-ctg.gov.bd/bisectg/downloadPdf/1756285403_Syllabus_for_SSC_2026.pdf
- SSC 2026 revised syllabus PDF containing the practical lists used in this pass:  
  https://scbbhs-edu-bd.s3.us-east-2.amazonaws.com/2025/download/1754495078-%E0%A6%B8%E0%A6%BF%E0%A6%B2%E0%A7%87%E0%A6%AC%E0%A6%BE%E0%A6%B8-%E0%A7%A8%E0%A7%A6%E0%A7%A2%E0%A7%AB.pdf
- SSC textbook contents were cross-checked against available textbook contents references. These are not a substitute for archiving the exact official NCTB edition PDFs alongside the project.
- HSC entries are broad course-topic references only. Exact board-approved subject book, edition, paper structure and chapter numbering still need documentary verification.

## 7. Remaining work before claiming full coverage

1. Obtain and record the exact NCTB/board textbook edition and examination-year source for every SSC subject and group.
2. Audit every HSC subject by group, paper, board-approved text and examination cohort.
3. Expand the subject-specific catalogue for Humanities, Business Studies, Common and optional subjects.
4. Build and review a dedicated learning model for every chapter/topic. For non-laboratory subjects, use a clearly named interactive activity rather than calling it a practical experiment.
5. Add automated interaction tests and complete manual browser testing on desktop, tablet and mobile devices.
