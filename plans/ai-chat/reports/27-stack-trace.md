# Phase 27 · StackTrace

StackTrace is a shared molecule for a thrown tool error. The failed disclosure shows the full message and application frames, followed by a separately folded list of framework calls. Copy preserves the original raw frame order. The public API exports StackTrace, StackTraceProps and StackFrame. It is registered in the AI room and the Agent output card.

## Verification

- All ten component and frame-formatting tests passed. The wider run across those tests, skin entries, anatomy and axes passed all 580 cases. The anatomy test found the six outer TraceLine parts.
- The 47 docs, navigation, native-copy and presentation tests passed. Material, interaction, docs component usage and root TypeScript checks passed. Five audit-checklist tests initially exceeded Bun’s five-second timeout during concurrent development. The isolated checklist run passed all 45 with a 25-second timeout.
- Browser-owned web anchors preserve editor URL schemes and use a safe new-tab target for external repository links. The app can cancel its web link callback. Native external opening uses the shared TraceLine mechanism.
- Bun 1.4.0 whole-kit gzip measurement before the final explicit framework scrolling prop, in bytes, was 368792 → 369498 on web, 370439 → 371010 on iOS and 371437 → 372135 on Android. The integrated build owns the final ceilings.

## Visual check

Chrome rendered the live shadcn.io database seed example and the Canvas docs on port 8081. A 384 px comparison used the same error, both application functions and the four raw lines from the live reference. Temporary captures stayed outside the repository.

| Item | Reference | Canvas |
| --- | --- | --- |
| Content and order | Failed seed, full message, two own frames, then four folded calls | The matched fixture showed all six frames in the same order. The shorter default docs example shows two framework calls. |
| Outer size and padding | At 384 px the open failed step is 148 px high and has no root padding. | At 384 px the matched step was 193 px high with no root padding. Both triggers were 384 × 20 px with an 8 px radius. Canvas’s compact error CodeBlock adds its own border, insets and spacing, accounting for the taller open panel. |
| Spacing and alignment | 8 px between rows, 8 px between leading mark and title, 4 px before the chevron. The marks are centered. | Shared TraceLine and Trace use those spacings. The panel uses a 7 px start margin and 16 px start padding behind a 1 px rule. |
| Parts and typography | 16 px icons, 14/20 regular row text, small monospaced error. | Browser measurements showed 16 px glyphs and 20 px rows. Canvas uses the error circle, title and named file links specified in the phase. The reference uses a terminal glyph. |
| Truncation and wrapping | The failed title ellipsizes while the full message wraps. Long raw frame lines can scroll. | Title and message use separate surfaces. The first phone capture exposed an inherited soft-wrap default in the framework block. Explicitly disabling it produced a 459 px scrollable line in a 227 px viewport. In an RTL document, the block stayed LTR and ArrowRight moved it from 0 to 40 px. |
| Borders, colour and elevation | Error ink identifies the failed row and message. Frame links use quieter ink; the open panel has an inset rule. | The solid and glass pages retained destructive ink, quiet links, visible keyboard focus and the inset rule. StackTrace adds no surface of its own. The shared CodeBlock draws the output border. |
| States and motion | The failed step opens on its error and the framework group starts folded. | Pressing Space opened the framework group. Unit tests cover controlled and uncontrolled disclosure, disabled tab order and a custom group label. Motion uses TraceLine. No independent timing sample was taken. |
| Responsive and other platforms | The browser reference uses one responsive stack. | Dark and light glass at 390 px, plus dark and light solid at 1440 px, stayed within viewport width. All three entry modules mounted in the smoke suite. CoreSimulator was unavailable and adb listed no device. Native rendering, physical touch scrolling, opening an installed editor and screen-reader speech remain unverified. |
| In the AI room | A stack belongs with the failed step. | A real Chat assistant body rendered the matched stack inside a named Trace following the user’s database reset request. The Agent output link navigated to the component page. |

## Preview

- [Web](http://localhost:8081/components/stack-trace)
- [AI room](http://localhost:8081/ai)
- [iOS](http://localhost:8790/ios?route=components/stack-trace)
- [Android](http://localhost:8790/android?route=components/stack-trace)
