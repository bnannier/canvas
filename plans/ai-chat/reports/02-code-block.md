# Phase 02 — CodeBlock

Chrome 158 verified the Trace composition, CodeBlock sizing and several keyboard and clipboard paths. The pinned Bun 1.4.0 size gate passed on the phase 01–02 build. Native rendering, assistive speech and the remaining visual differences below remain open.

## Rendered review, 2026-12-06

| Browser fixture | Observed result |
|---|---|
| Trace with expanded git diff, 1280 px, same two source lines | Canvas and reference both measured 356 × 61 px, with 24 px above the frame, a 10 px corner and 12 px text on 19.5 px lines. |
| Same Trace, 390 px | Both frames were 80.5 px tall, with three wrapped visual lines and a 24 px gap. Canvas measured 273 px wide and the reference 277 px in their respective docs containers. Neither overflowed horizontally. |
| Same Trace, 768 px | Both had the 24 px gap. The Canvas docs column gave the frame 277.25 px (80.5 px tall); the reference gave it 356 px (61 px tall). This comparison exposes a page-layout difference. |
| Default and compact install output, 390 px | In the 301 px Canvas example column the frames measured 145 and 122 px tall. Copy controls were 24 × 24 px with 12 × 12 px glyphs. Headers used 14/20 and 12/16 px type; code used 14/22.75 and 12/19.5 px. Body padding under the header was 8/12/12/12 and 6/10/10/10 px. Both header corners measured 10 px. |
| Install output in both schemes | Dimensions were identical. Canvas code ink changed from RGB 244/244/248 on the dark header's 14/14/21 to RGB 17/17/24 with a 250/250/253 light header. The reference standalone Size preview at 1280 px measured 448 × 145 and 448 × 122.05 px. Its sample text differs from the Canvas sample, so those matching heights alone do not establish a visual match. |
| Equal content and bounds | A standalone fixture rendered the reference Size preview’s actual three-line string. At a 448 px parent on desktop and a 347 px parent on phone, both default blocks were 145 px tall and the compact heights were 122 px (Canvas) and 122.047 px (reference). The phone pair broke the long line at the same word. A dark compact capture also showed the Canvas well and ink differ in colour and the reference title has a leading glyph. |
| Error and ANSI | In the dark glass docs example the error label, base code and both frame borders computed to RGB 255/107/122. A dark standalone ANSI fixture produced 16 labelled spans, nine distinct computed foreground colours under the current token mapping and no visible escape bytes. Combined bold/italic/underline/strikethrough returned weight 700, italic and both text decorations. |
| Capped and streaming examples | The compact port was a keyboard stop, 254 px high with 800 px of content. The streaming example reported busy and disabled its copy control. |
| Live following | A 390 px fixture built from the CodeBlock source followed 40 to 45 lines. Scrolling to the top held offset 0 as the output grew to 50 lines. End reached offset 741, and the next append reached offset 936 of 1190 px with the 254 px viewport. On the docs route, End scrolled all 546 px of the 800 px log. |
| Right-to-left header | In a 390 px RTL fixture, the long filename ellipsized inside a 338 px slot (1990 px intrinsic width), the copy button stayed inside the frame from x=13 to 37, and the code region computed left-to-right. |
| Wrap and footer | The Wrap lines button changed its pressed state. Expanding Show all 20 lines produced Show less with expanded=true and an aria-controls target that resolved to the content. The footer stayed below the expander. |
| Clipboard | Enter on the Copy value example wrote exactly `pnpm build` to the browser clipboard and changed the accessible name to Copied. Forcing both browser clipboard paths to throw produced Copy failed. The control returned to idle after the two-second feedback interval. Real screen-reader speech was not observed. |

The initial fresh Chromium launch failed at macOS Mach bootstrap. These observations came from connecting to an already-running Chrome through CDP. No testing screenshots are retained in Git.

## Implementation and changed files

- `src/style/clipboard.ts`: the sole CodeBlock clipboard backend, guarded optional `expo-clipboard` and browser clipboard fallback; optimistic copied feedback, failed feedback, two-second reset, stale-attempt/unmount protection, native announcement and once-per-message development warning. A caller's `onCopy` runs first and counts as handling the payload.
- `src/style/tail-follow.ts`: moved Chat's follow hook and extracted the shared 48 px tolerance and pure rules. Chat's `chat-scroll.ts` and `chat.logic.ts` retain compatibility re-exports. Their existing tests pass unchanged. `src/style/output-lines.ts` supplies the internal twelve-line cap (compact: 12 × 19.5 + 20 = 254 px).
- `src/molecules/code-block/ansi.ts`: ANSI SGR spans, sixteen-role foreground/background rendering, nearest-colour mapping for 256/RGB input, style/reset handling, incomplete escape withholding, carriage-return replacement and stripping. No contrast-driven runtime ink substitution was added. ANSI cyan uses the existing syntax-tag ink; other colours map to existing roles.
- `src/molecules/code-block/tokenize.ts`: Diff, YAML, Markdown, SQL, Go and Rust, aliases, inserted/deleted token kinds and `sameSpans`. Unknown/prototype-like language names remain plain. Six grammar definitions add about 1417 B standalone gzip; no grammar was dropped.
- `src/molecules/code-block/code-block.shared.tsx`: new string `children`, `maxLines`, `follows`, `ansi`, `error`, `streaming`, `actions`, `footer`, `copyValue`; capped vertical scroller with overflow-only tab stop; copy failure/disabled state; named toggle actions; stable syntax/ANSI text leaves; output busy state; expander relation; hidden number gutter; left-to-right code. Floating controls precede the scrollports in keyboard order. Wrapped numbered rows carry their own number so wrapping does not desynchronize the gutter.
- `src/molecules/code-block/code-block.styles.ts`: measured default/compact shape, code/header type, spacing, icon controls and footer; docs-specific playground/snippet/guide treatments retained. All three platform entries export `CodeBlockAction` and share one skin.
- `src/style/trace-output-context.ts`, `src/molecules/trace/trace.shared.tsx`: internal composition context. A default/compact CodeBlock inside Trace uses 16 px top margin after Trace's existing 8 px content margin, giving **24 px above the code block**. Its default wrap is true there; explicit `wrap={false}` still wins. No CodeBlock import was added to Trace, and no public style escape was added.
- Shape/icon support: `src/style/platform-shape.ts` has the measured `codeOutput` corner; `tools/tokens/shape-roles.ts` records it. `tools/icongen/icons.ts` and regenerated `src/atoms/icon/icon.glyphs.ts` add `textWrap`.
- Docs and inventory: `code-block.md` keeps the thirteen existing labels and adds capped, streaming, ANSI, error, header-action, footer, copy-value, language and default/compact examples. `tools/api/manifest.ts`, `tools/interactions/registry.ts`, `tools/audit/plan-specifics.ts`, `e2e/support/state-recipes.ts`, `tools/axes/not-axes.ts`, generated API snapshot, docs examples/catalog/prop tables and agent docs updated. `.changeset/code-block-output.md` is a minor for the new options/type.
- Tests: new clipboard, tail-follow, ANSI, tokenizer and capped-output tests; CodeBlock rendering/look and touch-target coverage extended. Historical metric assertions were changed only for the explicitly measured default/compact geometry; the legacy docs-density assertions remain.
- `plans/ai-chat/phases/02-code-block.md`: current geometry, behavior, differences, no-solver/no-budget-raise rules and unmet rendered acceptance recorded.

## Visual differences and outstanding checks

- The docs containers give Trace narrower bounds at tablet and phone widths. The standalone install-output sample has different wording. The default block uses Canvas's fonts, palette and material. Its header omits the terminal glyph beside the reference title.
- Floating action chips stay visible at rest. Scroll edges have no fade. The terminal retains traffic-light chrome, the gutter remains pinned, and empty/trailing-newline rows are preserved. The normal diff copy payload omits removed lines; callers can supply an entire patch through `copyValue`.
- Source and unit tests cover ANSI colour and escape handling, six added languages, overflow-only tab stops, copy reset timing and release/resume following. A live all-ANSI-style comparison, a complete focus/hover/pressed review and a live screen-reader pass remain open. Store-device input, nested scroll gestures, native clipboard and reduced-motion/material appearance also need native verification.
- The phase retains the existing terminal's upper-edge hit-area clipping. With the 24 px chip, plain chrome leaves 6.5 px of clearance and tabbed chrome 9.5 px. The missing touch area above the window is unchanged: Android 5.5/2.5 px and iOS 3.5/0.5 px. The focused tests now reflect the new box and continue to check both platforms' minimum target math.
- In a Chat message body, the integration and its review belong to phase 08.

## Checks and actual results

| Check | Result |
|---|---|
| Phase checker before implementation | Pass: 153 citations, 0 bad; expected missing planned-file warnings |
| Phase checker after plan update | Pass: 114 citations, 0 bad |
| Clipboard, CodeBlock rendering/output/ANSI/tokenizer/look | **Pass: 100 tests, 624 assertions, 6 files** |
| Trace regression, skins-smoke, shell/source/shape/type-floor rules, axes and touch-target coverage | **Pass: 676 tests, 1826 assertions, 9 files** |
| Tail-follow, unchanged Chat scroll/logic, behavior-smoke-b, v4-detail-capabilities, anatomy, icon glyphs, audit recipes/checklists, doc structure, detail presentation/specs, prop table and public API | **Pass: 233 tests, 16161 assertions, 14 files** |
| Additional new helper/Chat focused run | Pass: 56 tests; compatibility behavior retained |
| `bun run typecheck` | Pass (source, tools and axes projects) |
| `bun run --cwd docs typecheck` | Pass |
| Targeted ESLint on changed component/parser/helpers and tests | Pass |
| `bun run icons:gen` | Pass: 415 glyphs |
| `bun run check:api --write-snapshot`, then `check:api` after docs generation | Final pass: 460 root exports, new type documented. Initial check correctly failed before generated docs named CodeBlockAction; regeneration resolved it |
| `check:materials`, `check:interactions`, `v4:specs:check` | Pass; inventory checks do not prove runtime/native behavior |
| `bun run docs:gen` / `docs:gen:check` | Pass: 109 components, 855 examples, output synchronized |
| `bun run agent-docs:gen` / `agent-docs:gen:check` | Pass: 122 files, 0 drifted |
| `check:docs-components`, docs `check:skins`, docs `check:nav` | Pass: 0 docs violations; platform entries and 109 routes synchronized |
| `bun scripts/build-web.ts` and `bun scripts/build-native.ts` | Pass; ran build stages without the destructive clean step |
| `bun run verify-package` | Pass: web, types, native output and optional peers verified |
| `bun run check-parity:check` | Pass: API/property parity only, not visual parity |
| `git diff --check` | Pass |
| Scroll frame, concentric expander corners | Focus rings follow the 10 px output radius. All CodeBlock shape and focus-ring checks pass, including the separate 14 px docs snippet radius. |
| Pinned Bun 1.4.0 size check | Passed at the authorized 331971 B whole-kit ceiling. All twelve named-import fixtures passed at their previous ceilings. |
| Focused recheck of clipboard, CodeBlock and touch-target seed/clip fixtures | 160 tests passed across eight files. |

### Phase 01–02 build sizes

| Whole kit | Before (gzip B) | After (gzip B) | Delta (B) | Headroom against 331971 B |
|---|---:|---:|---:|---:|
| Web | 324940 | 330329 | +5389 | 1642 |
| iOS | 325686 | 330983 | +5297 | 988 |
| Android | 326683 | 331971 | +5288 | 0 |

The before figures came from phase 01's Bun 1.4.2 diagnostic. The after figures were reproduced with the pinned toolchain. The strict ceiling applies to the whole package and later phases can change its measurements.

## Preview

- [Web](http://localhost:8081/components/code-block)
- [iOS](http://localhost:8790/ios?route=components/code-block)
- [Android](http://localhost:8790/android?route=components/code-block)
