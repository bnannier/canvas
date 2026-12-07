# Phase 10 — ToolCall

`ToolCall` and `ToolCallProps` are exported from Canvas. A call renders one TraceLine with the app’s title. A completed result opens in place, a press-only call can open a dialog, and a call with no content or action stays plain text. Formatting structured arguments and results starts at the first open. Running output follows new lines inside the shared twelve-line cap. The AI showcase includes an expandable lint failure with ANSI output.

## Browser comparison

Chrome 158 rendered the live shadcn Tool page and the Canvas docs at 1440 and 390 px. The lone output initially had a header and copy control from the phase’s draft design. The live reference showed a single plain code frame. The default now matches that geometry. Explicit labels and input/output pairs enable headers and copy controls.

| Measurement | shadcn.io | Canvas |
|---|---|---|
| Row, title, leading icon | 20 px row, 14/20 title, 16 px icon | Same at both widths |
| Single-line output | 41.5 px frame, 24 px below the trigger | Same at both widths, in light/solid and dark/glass |
| Desktop and phone width | 356 and 277 px | 304.83 and 273 px in the docs comparison cells. Both follow their parent. |
| Failure | Destructive title, normal code well | Same roles for a single output. Explicitly labelled failures use CodeBlock’s error header and frame. |

Visual inspection found the shared Trace start rule begins 16 px above the well on Canvas. On the reference it starts level with the well. The Canvas title can include the app’s duration, and the phase’s denied/pending treatments continue to recede. Canvas retains its own typefaces, inks and page chrome. At 390 px the detail page fitted the viewport without horizontal overflow.

At phone width the partial-output example reported a 254 px scrollport and followed the bottom at offsets 156 and 546 px as it reached 20 and 40 lines. The final frame originally appended 20 new lines at the same time following stopped. The example now emits its final lines while running, then announces completion on the next tick.

The press-only file example opened a dialog by click, Enter and Space. Expanding the failed call on the AI page showed all three diagnostic lines. The smoke tests mounted all three platform entries. Both native preview openers returned HTTP 502, so device font scaling, RTL, touch scrolling and assistive speech remain unverified.

## Verification

The combined ToolCall, logic, anatomy, skin smoke, axes, platform references and native roles run passed 511 tests. Lazy formatting, status priority, single-result geometry choice, localization, controlled and disabled disclosures, static and press semantics, and inherited materials are covered. The broader Trace, shell and source-rule run passed all ToolCall checks. The coordinating task owns generated outputs, whole-kit budgets and integrated validation.

## Preview

[Web](http://localhost:8081/components/tool-call) · [iOS](http://localhost:8790/ios?route=components/tool-call) · [Android](http://localhost:8790/android?route=components/tool-call)
