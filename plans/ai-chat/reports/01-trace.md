# Phase 01 — Trace, third review round

Current follow-up: [December 6 review, browser evidence and outstanding checks](01-trace-current.md).

2026-12-05. **No rendered visual check was run by this implementer, and no visual match is claimed.** This round uses the independent findings in [01-trace-recheck.md](01-trace-recheck.md). Work stops at phase 01.

## Changes and decisions

1. Removed the runtime `errorInk`/`contrastRatio` fallback. Every error line now uses `destructiveText(tokens)` in every scheme and palette, including on hover. There is no foreground fallback. This follows CLAUDE.md's authored-ink/no-contrast-solver rule.
2. Restored pending opacity **0.6** over muted ink, as rendered by the reference and specified by DECISIONS 4.1. The look test asserts the token/opacity contract; contrast is an audit with named shortfalls, not an assertion that error/pending pass 4.5:1. The muted running trough is also audited. The previous blanket floor and acceptance attribution were reviewer instructions, not owner decisions; those claims are removed.
3. Restored **chevronRight on internal links**, with **arrowUpRight only on external links**. Existing external anchor/native navigation behavior is retained.
4. Running now uses **muted ink**, including the leading glyph. Its existing 1400 ms opacity pulse, .6 trough and stable LoopView host remain temporarily. The reference renders a static title in headed and headless Chromium because its stylesheet has no rule matching the shimmer variant class; the intended source treatment is a 2 s linear gradient sweep. Whether to keep a pulse, reproduce the rendered static title, or implement that sweep is an **open owner decision**. A headless-browser limitation is no longer the explanation.
5. The Container sm first-preview example now uses **circleCheck, circleCheck, circleCheck, circleAlert, globe**. The error mark takes error ink; row 5 nests two external globe/link rows. Title/order and the open third row remain. Closed payload copy is illustrative where full reference text was not supplied.
6. Kept **150 ms cubic-bezier(.4,0,.2,1) hover colour ease under Reduce Motion**, including the glyph's colour crossfade. CLAUDE.md's motion rule removes nonessential fluid motion; nonspatial colour feedback can remain. No shared hover caller's Reduced Motion behavior changed. Chevron/reveal are still immediate and the running pulse stops under Reduce Motion.
7. Added callback coverage for holding live content open. The **first focus or touch inside an automatically open uncontrolled live panel calls onOpenChange(true) once**, even though it is already visibly open: this records a reader choice that persists after work finishes. Repeated focus/touch does not repeat the callback. Controlled panels do not latch or emit that callback; explicit toggles continue reporting changes, and automatic live changes remain silent. A mouse interaction with non-focusable text is not currently a latch; this remains a disclosed limitation.
8. Updated the phase's behavior, motion, tests and acceptance sections to match implementation. Tuning evidence and the size gate are explicitly **not met**; native focus/rendering remain unverified. No claim of accepted icon stroke or an owner-required contrast floor remains.

## Files changed this round

- `src/molecules/trace/trace.styles.ts`: literal status tokens and pending fade; removed runtime contrast selection.
- `src/molecules/trace/trace.shared.tsx`: internal/external indicator distinction.
- `src/molecules/trace/trace.transitions.tsx`: retain colour-only feedback under Reduce Motion.
- `src/molecules/trace/trace.md`: first-preview icon/link content; generated Trace docs/examples and agent-docs artifacts regenerated.
- `test/trace-look.test.ts`, `test/trace.test.tsx`: status contract, contrast audit, live-reader callback and Reduced Motion feedback coverage.
- `plans/ai-chat/phases/01-trace.md` and this report: current contract, checks and open decisions.

Earlier phase implementation/registrations remain uncommitted. `scripts/check-size.ts`, `.tuning-harness.json`, and `tools/native/liquid-motion.md` remain at their pre-Trace contents. No commit, push, PR or CI ran. The existing change in `docs/src/brand/hero-collage.tsx` was not touched. No captures were made or kept in the repository.

## Geometry implemented from supplied measurements

Authority: [supplied Trace measurements](../briefs/shadcn/measured/trace.md), all 16 previews at 1280 and 390 px, resting state in the site's default dark scheme. The Canvas column below describes **source values set**, not browser measurements. `styles` means `src/molecules/trace/trace.styles.ts`; `shell` means `trace.shared.tsx`.

| Part/property | Measured shadcn.io value | Canvas value set and source |
|---|---|---|
| Trace direction/alignment | Column; normal/stretch alignment; no wrapping | Native View column/stretch defaults; `styles:webSkin.root`; `shell:createTrace` |
| Trace line gap | 8 px | 8, `styles:webSkin.root.gap` |
| Trace padding/margin/border/radius | 0 on every side | Unset/zero native defaults; `styles:webSkin.root` |
| Parent bounds | 384 px cap on desktop; 284 px content on phone examples | Parent-provided FILL, `shell:useFillStyle("Trace")`; no component-owned cap |
| Line wrapper | Collapsible fills its parent; visible line hugs its text until constrained | FILL list-item/root plus HUG row inside CELL_AXIS; `shell:createTraceLine`, `HugRow` |
| Line direction/alignment/wrapping | Row, center, start, nowrap | `flexDirection: row`, `alignItems: center`, default start/nowrap; `styles:webSkin.line` |
| Line gap | 8 px | 8, `styles:webSkin.line.gap` |
| Line padding/margin/border/radius | All zero | Zero defaults, `styles:webSkin.line` |
| Resting row height | 20 px | Intrinsic 20 px title line height; no fixed row height; `styles:webSkin.title` |
| Trigger alignment | Centered row; hugs content | `styles:webSkin.row`, `shell:HugRow` |
| Trigger-to-indicator gap | 4 px; external link uses 8 gap minus 4 margin | 4 px separate indicator gap; `styles:webSkin.row.gap`; no negative margin needed |
| Trigger padding/margin/border | Zero | Zero defaults; `styles:webSkin.row` |
| Trigger radius | 8 px | `platformShape.web.traceTrigger` = 8; `styles:webSkin.row.borderRadius` |
| Leading cell and glyph | 16 × 16 px; centered; 2 px below top of 20 px row | 16 × 16, center/center, no shrink; `styles:webSkin.leading`; `trace.transitions.tsx:TraceHoverIcon size={16}` |
| Leading cell padding/margin/border/radius | Zero | Zero defaults; `styles:webSkin.leading` |
| Indicator cell and glyph | 16 × 16 px; centered | 16 × 16, center/center, no shrink; `styles:webSkin.indicator`; `trace.transitions.tsx:TraceHoverIcon size={16}` |
| Indicator padding/margin/border/radius | Zero (except link margin discussed above) | Zero defaults; separate 4 px gap |
| Press-only indicator | chevron-right, 16 × 16 px, 4 px gap | chevronRight, 16 × 16, gap 4; `shell:indicator`, `styles:webSkin.indicator/row` |
| Title size/line height/weight | 14 / 20 px, 400 | 14 / 20, 400; `styles:webSkin.title` |
| Title tracking | Normal | Unset/default normal; `styles:webSkin.title` |
| Title wrapping/truncation | One line, ellipsis, overflow hidden; shrinks first | `numberOfLines={1}` plus `minWidth: 0`, `flexShrink: 1`; `shell:title Text`, `styles:webSkin.titleCell` |
| Title padding/margin/border/radius | Zero | Zero defaults; title Text and title cell |
| Detail size/line height/weight | 14 / 20 px, 400 | 14 / 20, 400; `styles:webSkin.detail` |
| Detail shrink/wrapping | Does not shrink | `flexShrink: 0`; `styles:webSkin.detail` |
| Detail typeface role | Sans ordinary labels/durations; mono numeric diff | Theme interface face ordinarily, tabular figures on every detail; `MONO_FONT` for letterless numeric stats; `styles:webSkin.numericDetail`, `shell:isNumericStat` |
| Detail direction | LTR for numeric diff | Unicode LTR isolate via `trace.logic.ts:isolateStat` and `src/style/isolate.ts` |
| Detail tracking/padding/margin/border/radius | Normal/zero | Defaults; `styles:webSkin.detail` |
| Panel outer | Full available width; overflow hidden; zero padding/margin/border/radius | Stretched View, `overflow: hidden`; `styles:webSkin.panel` |
| Panel inner margin T/R/B/L | 8 / 0 / 4 / 7 px | `marginTop: 8`, `marginBottom: 4`, `marginStart: 7`, end default 0; `styles:webSkin.content` |
| Panel inner padding T/R/B/L | 0 / 4 / 0 / 16 px | `paddingStart: 16`, `paddingEnd: 4`, vertical default 0; `styles:webSkin.content` |
| Panel rule | 1 px left border; all other sides zero | `borderStartWidth: 1`, Canvas border token; `styles:webSkin.content` |
| Panel corner | 0 | Default zero; `styles:webSkin.content` |
| Nested content inset | 24 px start, 4 px end | 7 + 1 + 16 = 24 start, 4 end; `styles:webSkin.content` |
| Multiple content children | Block flow; explicit 8 px gap in nested Turn scene | Column with gap 8; `styles:webSkin.content` |
| Plain content text | Standalone 16 / 26 px, 400; conversational inheritance 14 / 22.75 | Standalone default 16 / 26, 400; `styles:webSkin.contentText`. Rich children own their type; Chat context is not implemented in phase 01 |
| Content text tracking/padding/margin | Normal/zero | Defaults; `styles:webSkin.contentText` |
| Pending appearance | Whole line opacity 0.6 | 0.6, `styles:webSkin.pendingOpacity`; measured reference fade |
| Fill/shadow | Transparent, no shadow | No fill or shadow added in any Trace style |
| Narrow behavior | Same gaps/type/cells at 390; title clips before detail | Same geometry at every width; shrinkable row/title bounded by parent, no viewport branch |

| Disclosure glyph/motion | chevron-right; 0→90°, 150 ms cubic-bezier(.4,0,.2,1) | `trace.transitions.tsx:TraceDisclosureChevron`; same values, mirrored in RTL |
| Panel motion | Height, 200 ms cubic-bezier(0,0,.2,1), both directions | `trace.transitions.tsx:TraceDisclosurePanel`; measured height, same timing, Reduced Motion immediate |
| Link glyph | internal chevron-right; external arrow-up-right, 16 × 16 | `shell:glyph`; chevronRight internally, arrowUpRight with external |
| Hover color | 150 ms cubic-bezier(.4,0,.2,1) | `trace.transitions.tsx:useTraceHoverInk`; title and glyph ink transition, retained under Reduce Motion |
| Pressed opacity | No dim | No pressed-opacity style; `shell:rowStyle` |
| Icon stroke | 2 in a 24-unit viewBox | Kit Icon 1.75; deferred, open owner decision |


## Contrast audit, not a token solver

The test asserts authored tokens and opacity for every state across violet/cyan/mint/rose/amber and light/dark. These ratios are calculated from Canvas token colours and composited opacity, not screenshot measurements. All five palettes produce the same values for these neutral/status roles. Reproduce the complete palette table with `CANVAS_TRACE_CONTRAST_AUDIT=1 bun test test/trace-look.test.ts`.

| Scheme / bed | Done | Running peak | Running trough (.6) | Pending (.6) | Error |
|---|---:|---:|---:|---:|---:|
| Light / background | 6.010 | 6.010 | 2.580 | 2.580 | 4.385 |
| Light / card | 6.707 | 6.707 | 2.713 | 2.713 | 4.893 |
| Dark / background | 8.055 | 8.055 | 3.492 | 3.492 | 7.182 |
| Dark / card | 7.598 | 7.598 | 3.501 | 3.501 | 6.775 |

**Shortfalls against 4.5:1:** pending and running trough on every bed; error on the light background. These are not concealed or solved by substituting an ink. CLAUDE.md's no-solver rule governs the current acceptance criterion; whether to authorize a future visual change to address the shortfalls is an open owner decision, not an existing acceptance of them.

## Deferred differences and unverified work

- **Phase 02:** trigger-to-CodeBlock lead remains 8 px versus reference 24 px, and the CodeBlock still clips rather than wraps the reference output at 390 px. Child type/padding/radius and resulting outer height also belong to that conversion.
- **Later visual work, open owner decisions:** kit focus ring geometry (auto ring/2 px offset versus 3 px/0 reference) and Icon stroke **1.75 versus 2** remain. Neither has owner acceptance recorded.
- **Running motion:** pulse versus rendered static/intended 2 s sweep remains open as described above.
- **Other observed limits:** docs example inner width 312 versus reference 316 at 390; Canvas face changes truncation, including the error row; native touch floors are 44/48 versus web 20; standalone output 16/26 versus conversational 14/22.75 awaits Chat integration. Reveal start latency from lazy mount/measurement, detail white-space and non-focusable mouse-selection latch differences from the recheck remain unmodified. No additional scope is claimed complete.
- **Tuning evidence not met:** the harness `/testing/trace` exists, but no Trace tuning registration, reference card or harness/shipped-surface evidence rows are claimed. Reviewer must record the candidate, platform/browser/device, viewport, scheme/palette/material, direction and content; full cycles and Reduced Motion; intermediate heights/angles/colour, latency, reversal, clipping and commit counts. Record harness observations first, then `/components/trace` and `/data`'s `c-agent-trace` on web and actual iOS/Android, with nonempty `Surface` and `Versus reference` fields. Keep captures outside the repository and register tunable sources with real evidence, not placeholders.
- **Not rendered by this implementer:** the ordered 17-step visual check, native touch/focus/VoiceOver/TalkBack, text scaling and real runtime motion remain reviewer work. The recheck's observations apply to its prior candidate; they do not establish a match for these edits. Unit tests use RNW/Happy DOM and mocked native navigation.

DECISIONS defaults still used: 12.4 (Surfaces & data after Chat), 12.10 (native touch floors), 12.17 (English defaults). No size-ceiling increase is applied.

## Checks run this round

| Check | Actual result |
|---|---|
| Trace/look/link tests, including new reader callbacks and Reduced Motion | Pass: 32 tests, 283 assertions |
| Full focused phase run: Trace/link/live/look, a11y/no-console, skins/anatomy/axes, shape/type floors, touch targets/platform references/native roles, docs showcase/library/detail/rooms/navigation/platform copy, audit recipes/checklists and doc structure | Pass: **876 tests, 8817 assertions, 24 files** |
| `bun test test/design-rules-shells.test.ts test/design-rules-source.test.ts` plus shared hover callers below | Pass in combined run: **261 tests, 2344 assertions, 15 files** |
| Shared hover caller coverage | `hover-lift`, `appearance-motion`, Button look/looks/inline-link/icon-ink/utility/loading-accessibility/touch-target, Card/card-board, Sidebar, Icon glyphs all passed in that run. These cover direct Trace calls and indirect liftStyle/washStyle callers (Button, Card/brand, Sidebar item, icon-cell). |
| `bun run typecheck` | Pass |
| `bun run docs:gen` / `docs:gen:check` | Pass: 109 components; synchronized |
| `bun run agent-docs:gen` / `agent-docs:gen:check` | Pass: regenerated, 0 drifted |
| `bun run --cwd docs typecheck` | Pass |
| `check:api`, `check:materials`, `check:interactions`, `v4:specs:check` | All pass; materials/interactions are declaration checks, not native/runtime evidence |
| `check:docs-components`, docs `check:skins`, docs `check:nav` | All pass; 0 docs violations, 109 routes synchronized |
| Targeted ESLint on changed Trace source and tests | Pass |
| `bun scripts/build-web.ts` / `bun scripts/build-native.ts` | Both pass |
| Phase checker (`check-phase.mjs`) | Pass: 155 citations, 0 bad |
| `git diff --check` | Pass |
| `bun run check-size` | **Not met:** exits 1, requires Bun 1.4.0 but runtime is 1.4.2 |
| Exported `measureJavaScript()` on current build with installed runtime | All named-import fixtures within unchanged ceilings; whole kits exceed the unchanged 323584 B ceiling below |

The tests still emit the existing RNW pointerEvents deprecation/controlled-value warnings in broader harness components. No rendered or native parity result is inferred from these tests.

### Current informational bundle measurements

| Whole kit | Gzip B | Unchanged ceiling B | Excess B |
|---|---:|---:|---:|
| web whole kit | 324940 | 323584 | 1356 |
| ios whole kit | 325686 | 323584 | 2102 |
| android whole kit | 326683 | 323584 | 3099 |

These use Bun 1.4.2, so they are not a passing pinned-toolchain size gate. A fresh Bun 1.4.0 run and any ceiling decision remain outstanding. No ceiling was raised.

## Rendered recheck attempt, 2026-12-06

The docs route returned HTTP 200. The repository Playwright launch failed before opening a page with Chromium's macOS `bootstrap_check_in` permission error (1100). No checklist item was observed again in this attempt. The earlier light and dark web observations remain in `01-trace-review.md` and `01-trace-recheck.md`. Native, glass, and the in-thread check remain open.

## Connected Chrome check, 2026-12-06

In the expanded git diff Trace example, both pages rendered the same two source lines. At a verified 390 px browser viewport, both placed the code block 24 px below the trigger. The output occupied three visual lines (58.5 px) in an 80.5 px block on both pages. The reference block measured 277 px wide and Canvas measured 273 px wide in their respective docs containers. This verifies the two previously open spacing and wrapping items for this fixture. It does not establish equal-container parity or complete the remaining checklist. The Canvas and reference Code Block docs routes also loaded in Chrome.

## Preview

- [Web](http://localhost:8081/components/trace)
- [iOS](http://localhost:8790/ios?route=components/trace)
- [Android](http://localhost:8790/android?route=components/trace)
