# Phase 42 · Transcription

The kit exports Transcription, TranscriptionProps and TranscriptionSegment. The app supplies time in seconds and receives seek requests. The component renders one inline paragraph and can follow playback in a capped scroll box. The AI room includes a Voice card with a seekable reply.

## Visual comparison

I inspected the live shadcn.io Transcription preview and the Canvas reference variant in Chrome with the same 15 words, with “the” active. The desktop comparison used a 414 px paragraph. I also checked the Canvas page at 390 px and 1280 px in light and dark, with solid and glass surfaces.

| Item | shadcn.io | Canvas result |
| --- | --- | --- |
| Content and order | Fifteen runs from “Hello” to “seek!” | Same text, order and active word |
| Desktop geometry | Two 22.75 px lines at 414 px wide | Two lines with the same break, before “component.” |
| Text | 14 px regular sans | 14 px regular Instrument Sans, 22.75 px line height |
| Individual runs | Inline, zero padding, margin and border, 6 px corners | Same geometry, continuous prose with a single space between segments |
| Inks | Muted past, prominent current, faint upcoming | Muted foreground, primary text and subtle foreground. All three use the current Canvas theme |
| Narrow wrapping | Fits the preview at phone width | Three lines at 296 px, without horizontal page overflow |
| Hover and focus | Pointer feedback and focus-visible ring | In light violet, the hovered upcoming run changed from rgb(108, 108, 130) to rgb(87, 59, 195). Right Arrow moved visible keyboard focus to the next link and Enter sought there |
| Follow playback | Active run stays inside a capped transcript | The 46 px viewport scrolled from 0 to 33 to 78 px as six phrases advanced. The page stayed at offset 0 |
| Reader scroll | The reference follows playback | Canvas preserves the reader's position. After scrolling away, the transcript stayed at 68 px through three phrase changes |
| Voice card | Segment selection moves the transport position | Picking the final phrase made “It is ready to review.” current in the AI card |

Canvas uses its own link focus ring and theme inks. Seekable runs expose the link role on all platforms so native text can expose each phrase separately. The current marker has no live region. The reference's custom timestamps and speaker layout remain outside the planned component API.

## Verification

All 14 Transcription logic and DOM tests passed. They cover timing boundaries, gaps, blank runs, line indexing, keyboard and pointer seeking, direction reversal, tab order, accessible names and current state, reader scroll and instant following under Reduce Motion. The anatomy test and all three platform entry smoke cases passed. The two shape and skin suites passed all 361 tests. Browser keyboard, pointer and scrolling checks used the actual docs and AI room.

The docs typecheck, navigation, materials, interaction registry and component-usage checks passed. Concurrent phase errors in the broader root typecheck, skin inventory and interaction-state audits were reported to the integrator. The parent handles final regeneration and the full integrated run.

The parent measured whole-kit gzip sizes with Bun 1.4.0 against the same build with Transcription omitted.

| Platform | Without | With | Increase |
| --- | ---: | ---: | ---: |
| Web | 355,878 B | 357,449 B | 1,571 B |
| iOS | 357,103 B | 358,422 B | 1,319 B |
| Android | 358,012 B | 359,288 B | 1,276 B |

Native device rendering, VoiceOver speech and TalkBack activation remain unverified. The native line calculations and platform entry mounts have automated coverage. No test images were added to Git.

## Preview

- [Transcription](http://localhost:8081/components/transcription)
- [Reference preview](http://localhost:8081/components/transcription/referencepreview)
- [Following](http://localhost:8081/components/transcription/following)
- [AI room](http://localhost:8081/ai)
- [iOS](http://localhost:8790/ios?route=components/transcription)
- [Android](http://localhost:8790/android?route=components/transcription)
