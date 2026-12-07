# Phase 16 · Queue

Queue, QueueProps and QueueItem are public exports. Queue keeps the latest agent-authored list in two counted sections. Pending, running and failed items stay in To do. Clearing the status flags moves the item to Completed. Each section preserves input order and hides when empty. Descriptions disclose independently. The running marker and accessible state words survive a stopped stream, while busy and motion follow the queue's streaming flag.

The component reuses Trace and TraceLine for all three platform entries. Its optional scroll cap measures the first visible rows' heights and takes their spacing from Trace's actual 8 px gap. This accommodates expanded descriptions and font changes. Each row retains its key and parent when reordering crosses the cap, so an open description stays open. The AI room’s agent-trace card links to the generated component page.

## Browser and reference review

Chrome 158 displayed five full 20 px lines with 8 px gaps in the long-list example at 1440 px, light/solid, and 390 px, dark/glass. The scrollport measured 132 px over 384 px of content. End scrolled 252 px. Both viewport widths fit without horizontal overflow. The same five lines fit in the RTL run. Enter opened the metadata description. The AI room exposed the Queue link.

The registered focus recipe moved focus by Tab from “To do, 14” to its scrollport. Pixel sampling found the themed ring on all four edges with zero flags. The capture used the existing Chrome debugging endpoint because the standalone audit runner's separate browser launch was denied by the host. The live shadcn page at 390 px also measured 20 px rows, 8 px gaps and 16 px icons, matching its recorded measurements. Canvas gives the section name and count separate fields and uses the quiet pending ink and state vocabulary shared by its other trace components.

## Verification

The Queue behavior and logic, anatomy and cross-platform smoke suites passed all 506 tests. Tests cover translated names, counts, empty sections, stable item disclosure across a reorder, stream-gated busy state, identical material-mode markup and the measured overflow tab stop. Root typechecking, focused lint, the public API check and materials coverage passed. The broader run's remaining coverage and docs-structure failures pointed to concurrent WebPreview work. Integrated generation and final repository verification belong to the coordinating session.

Both native preview openers returned HTTP 502. Device interaction, largest system fonts, VoiceOver and TalkBack remain unverified.

| Pinned whole-kit gzip | Before Queue | With Queue |
| --- | ---: | ---: |
| Web | 348,683 B | 349,742 B |
| iOS | 349,570 B | 350,562 B |
| Android | 350,596 B | 351,596 B |

## Preview

[Web](http://localhost:8081/components/queue) · [iOS](http://localhost:8790/ios?route=components/queue) · [Android](http://localhost:8790/android?route=components/queue)
