# Phase 04 · Bubble and BubbleGroup

Implemented the two public components and their prop types, platform entries, the Bubble docs page, the suggested-reply action in the AI conversation showcase, and the minor changeset. The new shared skin uses the measured Bubble reference. Chat retains its own metrics. The skin exposes separate row, box, body, ink, brand and tint functions for the later Chat integration.

## Web geometry and interaction

The first end-aligned message used identical text for both measurements. Compared the rendered reference and Canvas in Chromium at 1280 and 390 px. Inspected Canvas at 768 and 1440 as well. Dark and light Canvas renders used their respective theme inks.

| Measurement | shadcn.io | Canvas |
|---|---|---|
| First message, desktop and phone | 160.08 × 40.75 px | 161.44 × 40.75 px. Instrument Sans accounts for the text-width difference. |
| Text and frame | 14 / 22.75, 8 × 12 px padding, 1 px border, 14 px radius | Same at all four widths |
| Sender group | 8 px gap | 8 px |
| Largest framed message | 80% of row | 256 px in a 320 px row. The 200-character word wrapped without horizontal overflow. |
| Reaction position | 6 px overlap, 12 px from corner | Same position. The exposed part contributes to the row height so a later bubble clears it. |
| Reference-preview container at 1280 / 390 | 384 / 305 px in the live browser | 384 / 301 px in the docs example grid. The page chrome controls available width. |
| Wide code at 390 | Reference contract allows horizontal scrolling | 754 px of code in a 213 px scrollport, within a 241 px bubble. |
| Surface under glass | Canvas material policy applies | Browser keeps the in-page solid skin. The capability fixture mounts exactly one pane for a filled bubble and none for ghost or outline. |

The reference preview’s secondary copy differs from the Canvas example, so total conversation height is not a text-identical comparison. The reference site stayed dark when Chromium requested a light colour preference. Compared geometry in that state and checked the light scheme on Canvas.

Chrome exposed a hover defect in the first implementation. Switching to the same filter form as Chip produced brightness 1.12 on hover. A held pointer press dimmed to 0.9 and release selected the reply. Tab moved to the next choice with a visible focus ring. The disabled choice exposed its disabled state. The AI page rendered the actual scroller, its bubbles and the suggested reply.

## Tests and remaining verification

Ten focused tests cover geometry, all intent pairs, the shared skin identities, RTL locale, button and anchor semantics, cancellation, disabled links, named reactions, groups and material resolution. All passed. The combined earlier Bubble, touch-target and solid-fallback run passed 737 tests. The three platform entries mounted in the skin smoke suite, and the anatomy test registered Bubble, Content and Reactions.

Native renders, native RTL, VoiceOver and TalkBack remain unverified. The local iOS preview returned HTTP 502 and ADB listed no connected devices. No tuning evidence row claims a native observation. Whole-kit budgets, generated-output checks and the complete test suite are tracked on the integrated tree by the coordinating task.

## Preview

[Web](http://localhost:8081/components/bubble) · [iOS](http://localhost:8790/ios?route=components/bubble) · [Android](http://localhost:8790/android?route=components/bubble)
