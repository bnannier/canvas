# Phase 28 · TestResults

TestResults accepts a runner’s suites and computes total, passed, failed and skipped counts. A failed run opens its failing suites. Each assertion stays folded until the reader opens it. The docs include a checkout run, diff and ANSI messages, copy controls and custom labels. The AI room shows the report alongside command output.

## Rendered comparison

Chrome rendered the checkout fixture from the live shadcn.io Test Results page and the Checkout run variant on the Canvas detail route. Both contained the same two files and five tests. The failed payment assertion was open in each capture, with the run constrained to 384 px.

| Item | Reference | Canvas |
| --- | --- | --- |
| Bounds | 384 × 268 px expanded | 384 × 268 px expanded |
| Run trigger | 166.38 × 20 px | 163.55 × 20 px. The kit face changes the width of the title. |
| Hierarchy | Flask, file, then check or cross, with inset rails | Same icon roles and row order. The glyph measured 16 px. Each level added 24 px to the leading row position. |
| Assertion | Three source lines, including the blank line. The stack frame wrapped to a fourth line. | The same frame wrapped at the same place. The compact CodeBlock uses the kit’s error ink and border. The reference used neutral ink on a dark surface. |
| State and focus | The passing suite is folded. The failed suite and failed test are open in the chat demo. | The failed suite opened automatically. Enter opened the assertion and displayed the focus ring. Failed test names include the phase’s colon after “Failed”. |
| Narrow width | Titles truncate in the trace. | At 390 px the duration remained visible while the suite and test titles truncated. The detail page stayed within the viewport at 390, 768 and 1440 px. |
| Motion and material | Trace disclosures and a running title | The component inherits TraceLine motion and CodeBlock material. It adds no independent animation or panel. |

## Verification

The two focused suites passed all 13 cases. They cover counts and labels, live and controlled disclosure, disabled tab order, empty suites, ANSI and diff copy payloads, the twelve-line cap, text direction in an RTL document, and a reader’s fold surviving an update to the same chat reply. The anatomy test found all six parts. The web, iOS and Android entry smoke cases passed. The material inventory passed. Chrome also found the run in the AI room.

During parallel integration, cross-cutting checks encountered unfinished sibling registrations and a FileTree syntax error. The full checklist suite passed with a 30-second timeout. The central generator and repository-wide results belong to the integration run. The working tree includes source-only Git ignore exceptions for the component and its generated example directory because their name collides with the Playwright output directory. Captures in those paths remain ignored.

The native preview openers reported no booted iOS simulator or Android emulator. Native rendering and screen-reader speech were not observed.

The integration run measured the whole kit with Bun 1.4.0.

| Platform | Before TestResults | With TestResults | Gzip increase |
| --- | ---: | ---: | ---: |
| Web | 369,660 B | 370,647 B | 987 B |
| iOS | 371,230 B | 372,205 B | 975 B |
| Android | 372,253 B | 373,234 B | 981 B |

## Preview

- [Web](http://localhost:8081/components/test-results)
- [iOS](http://localhost:8790/ios?route=components/test-results)
- [Android](http://localhost:8790/android?route=components/test-results)
