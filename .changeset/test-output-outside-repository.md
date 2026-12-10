---
"@nannier/canvas": patch
---

Development tooling only, no change to the library: the audit's runs, current view, sheets and analysis, Playwright's local results and reports, and the v4 reference screenshots are saved in the folder chosen for test data (the Argus desktop app's Settings › This computer, or `ARGUS_DATA_DIR`) through `scripts/data-dir.mjs`, never in the checkout. On CI, Playwright keeps writing in the job's workspace.
