# Phase 07 · ChatComposer and Textarea

Chat and ChatComposer accept `onStop`, `stopLabel`, `streaming`, `tools` and `sendsOnEnter`. The existing Send control keeps its node through a response and returns focus to the editor when the next draft is empty. A streaming reply permits edits and file staging. Existing `pending` and terminal behavior is preserved. The default composer places staged files above the well. Textarea accepts `maxRows` for bounded growth in the same field, including when the parent controls its value.

## Browser measurements

Measured the live shadcn.io Prompt Input and the generated Canvas variants in Chromium at 1280 and 390 px. The reference form measured 512 × 112 and 305 × 112 px respectively. Its input starts at 64 px, and its attach, model, effort and send buttons are 32 px tall. Canvas keeps the v4 hand-off's 46 px default well and 32 px editor. The staged file list measured 26 px tall, with an 8 px gap above the 46 px well, matching the vendored Chat hand-off. The tools variant places Attach, Mode and Send together in a separate row. All three controls measured 32 px tall at both widths. Send occupied the trailing edge.

| Draft lines | 1 | 3 | 7 | 10 | Back to 1 |
|---|---:|---:|---:|---:|---:|
| Default composer height at both widths | 32 | 76 | 164 | 164 | 32 |
| Standalone Textarea, `rows={1} maxRows={6}` | 44 | 87 | 152 | 152 | 44 |

At ten lines the composer had 230 px of scrollable content in its 164 px viewport. With a fine pointer, Enter sent and cleared the draft. With touch emulation at 390 px it inserted a newline. Clicking Stop with an empty draft moved focus to Message at both widths. The dark glass stop example and the light solid composer rendered the same action geometry. A temporary browser crop confirmed the outline stop square reads on its accent tile.

## Tests

Focused tests cover Send/Stop identity, cancellation, disabled gates, explicit and derived streaming, editor focus, file removal, tools order, coarse and fine pointers, IME and modifier keys, and controlled and uncontrolled Textarea growth. Existing chat, terminal, scroll, textarea, shell, docs and interaction-override checks ran alongside them. The docs core typecheck and interaction registry passed. Platform entry tests use the browser renderer. Native keyboards, device font measurements, VoiceOver and TalkBack remain unverified. CoreSimulator refused the connection and ADB listed no devices.

## Gzip measurements

Isolated the phase in a copy of the same integrated distribution before the phase 08 thread rewrite. Replaced only the changed composer and textarea modules for the baseline, retaining the shared tail-follow change. Measurements use the repository's public-package fixtures and exclude peer dependencies. Values are bytes.

| Fixture | Web before → after | iOS before → after | Android before → after |
|---|---:|---:|---:|
| Whole kit | 345882 → 346701 | 346679 → 347450 | 347627 → 348505 |
| Button | 18532 → 18532 | 17858 → 17858 | 18376 → 18376 |
| Input | 45689 → 45689 | 45679 → 45679 | 45790 → 45790 |
| DataTable | 51791 → 51791 | 52829 → 52829 | 53224 → 53224 |
| StackedList | 71564 → 71564 | 70713 → 70713 | 71199 → 71199 |

The existing web Button fixture was 100 bytes over its budget on both sides of this comparison. Integrated size gates and later shared changes are tracked by the coordinating task.

## Preview

| Variant | Web | iOS | Android |
|---|---|---|---|
| Stop control | [Web](http://localhost:8081/components/chat/stopcontrol) | [iOS](http://localhost:8790/ios?route=components/chat/stopcontrol) | [Android](http://localhost:8790/android?route=components/chat/stopcontrol) |
| Composer tools | [Web](http://localhost:8081/components/chat/composertools) | [iOS](http://localhost:8790/ios?route=components/chat/composertools) | [Android](http://localhost:8790/android?route=components/chat/composertools) |
| Enter to send | [Web](http://localhost:8081/components/chat/entertosend) | [iOS](http://localhost:8790/ios?route=components/chat/entertosend) | [Android](http://localhost:8790/android?route=components/chat/entertosend) |
| Growing Textarea | [Web](http://localhost:8081/components/textarea/growing) | [iOS](http://localhost:8790/ios?route=components/textarea/growing) | [Android](http://localhost:8790/android?route=components/textarea/growing) |
