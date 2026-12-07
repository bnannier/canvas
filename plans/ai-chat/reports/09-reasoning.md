# Phase 09 · Reasoning

Reasoning and ReasoningProps are available from the root package. One TraceLine renders the busy plain row, disclosure, finished duration and inherited material. Its reader choice survives incoming chunks and subsequent stream cycles. A controlled close restores focus to the row. Focusing or touching an uncontrolled panel keeps it open through completion, as in Trace. Canvas Markdown keeps URLs inert, so the focus regression uses an actual link alongside Markdown in the content slot.

The Reasoning reference uses 14/22.75 px for plain prose. Trace’s general output uses 16/26 px. The shared text renderer supplies the smaller metrics for a nonempty reasoning string and preserves newlines. Formatted children keep their own typography. The AI room links the new detail page and renders a reasoning step in the Agent trace card.

## Verification

- All 37 focused Reasoning, Trace behavior and Trace geometry tests passed. The three platform entry mounts and six-part anatomy check passed. The foundations graph passed all 14 tests.
- Root and docs TypeScript checks, public API, material and interaction registries, detail specs, navigation and docs component checks passed. The integrated state recipe suite passed all 45 checks after the concurrent Attachment update. Generated artifacts and whole-kit bundle measurements are coordinated at the integrated revision.
- The release note is a minor changeset for the single Canvas package.

## Browser review

The live shadcn demo replayed from Thinking to Thought at 390 and 1440 px. At 390 px its duration trigger measured 125.41 × 20 px. Hover changed its muted ink to the foreground and Space opened it. In the 1280 px transcript a finished open row measured 71 × 20 px and pressing Enter folded it. The reference body used 22.75 px leading. The undated opener in that transcript omits the leading glyph. Canvas follows its phase API and keeps the lightbulb throughout.

On the live Canvas detail route, all eight combinations of 390/1440 px, light/dark and solid/glass produced a 20 px trigger, a decorative 16 px glyph and 14/22.75 px body text. Solid and glass used matching inks. Completion folded the line, the keyboard reopened it and that choice survived the next run. The page had zero horizontal overflow in every combination. In a narrow playground, an 80-line thought produced a continuous 1820 px start rule with zero horizontal overflow. The Reduce Motion check found zero active animations in the running row. The manual Replay transcript showed a plain busy line before the first words, opened on the first chunk, grew on the second and folded on completion. The AI section rendered Thought with its duration in the agent trace.

Body contrast against the violet page and card was 6.01 and 6.71 in light, 8.05 and 7.60 in dark. Trace’s inherited 60% title pulse trough fell to 2.58 and 2.71 in light, 3.49 and 3.50 in dark. The authored running treatment carries that contrast shortfall.

CoreSimulator refused the service connection and ADB listed no attached devices. Native device interaction, right-to-left presentation and largest system font sizes remain unverified.

## Preview

[Web](http://localhost:8081/components/reasoning) · [iOS](http://localhost:8790/ios?route=components/reasoning) · [Android](http://localhost:8790/android?route=components/reasoning)
