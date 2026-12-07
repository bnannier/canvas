# Phase 17 · Checkpoint

Checkpoint marks an assistant turn with a labelled Divider. Supplying `onRestore` adds the platform’s small ghost Button. Omitting the handler keeps the mark in the conversation. The app stops any stream, trims its messages and persisted history, and decides whether the reader must confirm. The usage page demonstrates restoring, continuing, disabling the action and confirming a cut.

## Reference and browser review

Chrome measured the live shadcn Restore button at 24 px high, with an 8 px gap between “Button renamed” and “Restore”. The phase maps this recipe to the Canvas Divider and small ghost Button. Canvas keeps the 8 px inner gap and uses the Divider’s 12 px outer gaps, uppercase 11/14 mono caption and equal hairlines. Restore measured 32 px high across the three browser skins. The rule adds no material or animation of its own.

Chrome rendered the three skins at 390 and 1440 px across both schemes and surface modes. On a 320 px viewport the docs playground gave the checkpoint 215 px. A long title truncated to a 102 px text box, leaving both 4 px flank rules and the entire Restore button visible. Setting the row’s writing direction to RTL placed the button before the title visually. The AI room linked to the component page.

Enter restored the conversation and placed focus on the title. Tab moved to Continue, Space continued the thread, and a second restore using Space again focused the title. The browser accessibility snapshot exposed one text label and the button named “Restore, Button renamed”. The Confirm first example opened an alert dialog and removed the later turn and its Restore action on confirmation.

## Verification

All seven Checkpoint unit cases passed, including the app moving focus to its own field, translation, disabled presses, developer warnings, decorative glyphs, surface modes and per-platform buttons. The Checkpoint smoke cases passed on all three entries and the anatomy case registered Row, Label and Restore. The 81-test docs and Checkpoint run passed, as did typecheck, the materials check, docs-component usage, the platform-skin registry and the navigation check. Concurrent phase edits produced unrelated failures in broader shape, skin-inventory and state-recipe checks during this review. The parent session owns the integrated checks and generated references.

The parent measured the following whole-kit gzip sizes with the pinned build.

| Platform | Before | With Checkpoint | Increase |
| --- | ---: | ---: | ---: |
| Web | 349,742 B | 350,336 B | 594 B |
| iOS | 350,562 B | 351,017 B | 455 B |
| Android | 351,596 B | 352,160 B | 564 B |

Both native preview openers returned HTTP 502. On-device rendering, largest system type and VoiceOver or TalkBack speech remain unverified.

## Preview

[Web](http://localhost:8081/components/checkpoint) · [iOS](http://localhost:8790/ios?route=components/checkpoint) · [Android](http://localhost:8790/android?route=components/checkpoint)
