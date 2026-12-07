# Phase 14 · Task

`Task` renders a task as a TraceLine with an inner Trace of the steps discovered so far. The app supplies step IDs, titles and statuses. A running or failed task opens automatically and completion folds it. A reader's toggle persists through later status changes. Controlled `open` lets the app manage disclosure. Empty tasks and plain steps are static. The minor changeset covers the public component and its `TaskProps` and `TaskItem` types.

The AI room links Task from Agent trace. The detail page includes five variants, three paired examples, seven anatomy parts and the inherited keyboard table. An internal link opens a file view in the linked-steps example. External steps use TraceLine's real browser anchor on web and its system-browser handoff on native.

## Browser review

The live shadcn Task preview opened a 183.47 × 20 px summary onto three indented file steps. The Canvas specimen also used a 20 px summary and an indented list behind a vertical rule. Its search glyph, trailing file count and linked step reflect the example data.

In Chrome, the 390 px and 1440 px detail pages each passed all four light/dark and solid/glass combinations. The running example reported busy and the failed example exposed its failed step. Space folded the usage example and Enter reopened it. The summary measured 232.66 × 20 px across all eight checks. There was no page-width overflow. Its resting text ink was RGB 90, 90, 112 in light and 164, 164, 182 in dark, in either material mode. Enter on the internal step opened the file view. The AI showcase link led to `/components/task`.

At 390 px, all three playground platform previews clipped a 605 px title to 196 px with an ellipsis. The trailing file count retained its 37.42 px width.

## Verification

- The Task behavior, skin smoke and data anatomy suites passed 501 tests in the working tree at verification. Task cases covered status changes, reader overrides, disabled and controlled states, step identity on append and fold, tab stops, and the same rendered tree in glass and solid.
- The five docs detail, showcase and platform content suites passed 43 tests. The root TypeScript check and API, materials, navigation and platform skin checks passed. Integrated interaction and state-recipe runs during concurrent registration reported missing evidence in other phases and an unrelated Chat focus recipe. Central generation and integrated verification are coordinated by the parent.
- With Bun 1.4.0, adding Task on top of Subagent in the same copied distribution moved whole-kit gzip from 347,872 to 348,059 bytes on web, 348,805 to 348,932 on iOS and 349,751 to 349,961 on Android. The packaged consumer measurements were 348,019, 348,995 and 349,976 bytes respectively.
- The native preview openers returned HTTP 502. Native device interaction, largest system font sizes, right-to-left presentation and screen-reader speech remain unverified.

## Preview

[Web](http://localhost:8081/components/task) · [iOS](http://localhost:8790/ios?route=components/task) · [Android](http://localhost:8790/android?route=components/task)
