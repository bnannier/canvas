# Phase 06 · Attachment and AttachmentGroup

The file card exposes app-owned pending, uploading, processing and failure states, an optional thumbnail and independent body, remove, retry and custom actions. A list can wrap or scroll with snapping, backdrop-coloured fades and keyboard focus reveal. The documentation and interactive examples live in the AI room. The changeset adds both components and their three types to the existing package.

## Browser comparison

Compared the live shadcn.io Attachment page with the Canvas docs in Chrome 158. The original phase's proposed geometry was replaced with the rendered measurements. The internal Chat appearance retains its hand-off chips.

| Comparison | Reference | Canvas |
|---|---|---|
| Default, small and tiny rows | 58 / 47 / 38 px tall | Same at 1280 and 390 px |
| Radius and padding by size | 14 / 14 / 10 px radius, 8 / 6 / 4 px padding | Same |
| File titles by size | 14 / 17.5 px, then 12 / 15 px for both smaller sizes | Same line boxes, in Instrument Sans |
| Stacked grid | Three 120 × 163.5 px cards, with 102 px square thumbnails in a 384 × 171.5 px list | Same grid, with the project's portrait assets |
| File group | 256 px cells with 12 px gaps, padded 4 px vertically | Same metrics. The docs page supplies a different viewport width. |
| File actions | 24 px ghost buttons | The standard Canvas compact icon button is 28 px |
| Chat appearance | Canvas conversation hand-off | Tested 28 px message chip and 26 px removable chip |

The six-file group snapped to the second card at 268 px. Its desktop and phone scroll limits were 1149 and 1295 px. Both ends showed the expected single fade. The desktop middle showed both. A phone light-mode sample at 268 px still showed the previous fade immediately after moving, while its final sample showed the correct edge. The fixture tested the page, a regular card, a sunken card, a fitting row and a glass dialog. With Reduce Motion enabled, focusing the third file revealed it at offset 536. Pressing the file body opened the named research-summary dialog.

The platform spinner, compact action geometry, app-provided pictures, Canvas fonts and palette account for the visible differences. The running title uses the named busy indicator. Browser links keep their native anchor behavior, including new tabs and modifier clicks.

## Verification

All 16 Attachment and FadeScroller tests passed, including state precedence, status words, independent actions, disabled and external links, thumbnail names, group size inheritance, glass stability and scroll geometry. The web and native skin entries mounted in unit tests, and the anatomy and DOM nesting checks passed. Native device rendering, flings, RTL, VoiceOver and TalkBack remain unverified. The local iOS preview returned HTTP 502 and ADB listed no device.

Shared registry, generated-output and bundle budgets are measured on the integrated working tree by the coordinating task. The changeset is a minor for `@nannier/canvas`.

## Preview

[Web](http://localhost:8081/components/attachment) · [iOS](http://localhost:8790/ios?route=components/attachment) · [Android](http://localhost:8790/android?route=components/attachment)
