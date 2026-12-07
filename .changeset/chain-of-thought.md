---
"@nannier/canvas": minor
---

Add `ChainOfThought` and `ChainOfThoughtProps` to group an agent’s steps under one summary. The summary follows `running` until the reader toggles it. A folded summary can show an error, and expanded steps retain their state across folds. The app supplies the step lines and writes the summary with its count.

Minor justification: one new public component and its props type.
