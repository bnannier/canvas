# Phase 12 — ChainOfThought

Canvas exports `ChainOfThought` and `ChainOfThoughtProps`. Give the chain a title and a sequence of ToolCall or TraceLine children. The summary follows the work until a reader toggles it. A completed chain with a failure retains its destructive ink while folded. The app supplies the status, count and translated words. The AI room’s agent trace includes a folded research summary with two calls.

## Browser comparison

Chrome 158 rendered the shadcn.io research summary and Canvas detail page at both 1440 and 390 px. Both measured 20 px for the summary height and 24 px from the summary’s leading edge to the first step. The reference leading icon measured 16 px. Canvas inherits these dimensions from TraceLine. Canvas’s three-level failure example displayed two start rules and wrapped its error output on the phone. Its page had zero horizontal overflow at both widths.

| Observed in Canvas | Result |
| --- | --- |
| Desktop dark glass and phone light solid | Folded failure showed its count and destructive title. Opening the failed call revealed the error text. |
| Keyboard fold and reopen | Space folded the summary. Enter reopened it with the nested call still expanded. |
| Running example | Chrome showed one, two and three steps while open, then folded at completion. A manual fold persisted into the next run. |
| Search results and hostnames | The external accessibility link exposed its URL and a new-tab target. At 390 px the first and last badges were 48 px apart vertically. |
| AI room | The research summary started folded and expanded to show both tool calls. |

## Verification

The ChainOfThought, Trace, ToolCall and anatomy suites passed all 59 tests. Coverage includes empty and disabled chains, accessible list names, status priority, the default glyph, controlled disclosure, retained step state, seven registered anatomy parts and identical solid/glass rendering.

The broader docs and audit run passed 96 of 99 checks. The three failures pointed to Chat’s focus recipe and Button line-number expectations. The coordinating task owns integrated validation and per-phase whole-kit size figures. Both native preview openers returned HTTP 502. Native font scaling, RTL, VoiceOver and TalkBack remain unverified.

## Preview

[Web](http://localhost:8081/components/chain-of-thought) · [iOS](http://localhost:8790/ios?route=components/chain-of-thought) · [Android](http://localhost:8790/android?route=components/chain-of-thought)
