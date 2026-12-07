# Phase 01 (Trace): re-check after fixes, 2026-12-05


## geometry

Re-checked in headless Chromium (Playwright, dark scheme, DPR 2) at 1280 and 390 on http://localhost:8081/components/trace?scheme=dark and https://www.shadcn.io/ui/trace. Four of the six points hold: the disclosure chevron, the press-only chevron, tabular numerals, and all previously matching geometry. Two do not: the new 384 example is still 18.19 px shorter than the reference (384 x 202.81 vs 384 x 221), and the link fix overshot, because the reference's internal links end in chevron-right, not an up-right arrow.

Open differences first:
- Link rows: Canvas now draws arrow-up-right on both the external and the internal link. The reference draws arrow-up-right only on external links (target=_blank) and chevron-right on internal ones (#link, #steps, #turn), at both widths. The original review's claim that both reference link rows end in an arrow was wrong.
- 384 example at 1280: rows 1-3 sit at y 0/28/56 on both pages; rows 4-5 sit at 154.81/182.81 on Canvas vs 173/201 on the reference. The 18.19 px comes from the trigger-to-code-block gap (8 vs 24) plus the code block height (58.81 vs 61).
- 384 example at 390: Canvas 312 x 202.81 vs reference 316 x 240.5. Canvas does not wrap the code block and clips it; the reference wraps to three lines. Canvas also ellipsizes row 4, which fits on the reference.
- The example's leading icons are not the reference's (lightbulb/terminal/file vs circle-check/circle-alert/globe).

Not covered: light scheme, glass, other palettes, native, hover/focus/press, and the 200 ms height animation. The reference link/press/detail rows only mounted at 1280 after wheel-scrolling; they were measured at both widths.

Captures are in /private/tmp/claude-501/s/139405035794/scratchpad/trace/ (side-1280.png, side-390.png, canvas-press-1280.png, canvas-links-1280.png; raw numbers in res.json and res2.json). My script /Users/bnannier/Workspaces/canvas/.tmp-recheck-trace.mjs is deleted and nothing in the repository was edited. Three other files (.tmp-recheck-canvas.mjs, .tmp-recheck-explore.mjs, .tmp-recheck-lib.mjs) are in the repo root; they are not mine and I left them.

- [fixed] (a) Disclosure chevron glyph and closed/open rotation
  - reference: 1280 and 390: lucide-chevron-right 'm9 18 6-6-6-6' (same shape, drawn from the other end), 16x16, 4 px after the title. Closed: rotate none. Open: rotate 90deg. After click: 90deg, then none. Transition: rotate 0.15s cubic-bezier(0.4,0,0.2,1). Stroke-width 2px (1.75 vs 2 is the recorded accepted difference).
  - canvas: 1280 and 390: path 'M9 6l6 6-6 6' (chevron right), 16x16 cell, 4 px after the title. Closed: inline rotate(0deg) scaleX(1), computed matrix(1,0,0,1,0,0) = 0 deg. Open: rotate(90deg), matrix(0,1,-1,0,0,0) = 90 deg. After a real click on 'Thought for 5s': aria-expanded true -> 90 deg, second click -> 0 deg. Transition: transform 0.15s cubic-bezier(0.4,0,0.2,1). Stroke-width 1.75.
- [fixed] (b) Press-only line has a trailing chevron-right
  - reference: 'Edited app/login/page.tsx' (BUTTON aria-haspopup=dialog), 255.77x20: title ends 185.59, detail at 193.59 (w 42.17, 8 px gap), lucide-chevron-right 16x16 at 239.77 (4 px gap), rotate none. 'Searched the web for cache keys' 251.14x20: chevron at 235.14, 4 px after the title end 231.14. Same at 1280 and 390.
  - canvas: 'Review changes to button.tsx' (BUTTON, no aria-expanded), 298.13x20 at both widths: icon 16, title at x 24 (w 187.31), detail at 219.31 (w 58.81, 8 px after title), chevron 'M9 6l6 6-6 6' 16x16 at x 282.13 (4.01 px after the detail), no rotation wrapper.
- [still-differs] (c) Link rows end in an up-right arrow
  - reference: External links (target=_blank; 'Install Astro | docs.astro.build' 229.95x20, 'create-astro | npmjs.com', 'Settings: minimumReleaseAge | pnpm.io') end in lucide-arrow-up-right, 16x16, 4 px after the title. Internal links ('Read apps/v4/lib/docs.ts' href #link 202.33x20; 'Read the last twelve deploys' href #steps 223.34x20; href #turn) end in lucide-chevron-right at x 186.33 / 207.34. Same at 1280 and 390. External matches; internal now differs (the review reported chevron-right there before the fix, which is what the reference draws).
  - canvas: Both rows end in arrow-up-right ('M7 7h10v10 | M7 17 17 7'), 16x16, 4 px after the title, at 1280 and 390. 'react.dev' (href https://react.dev, target=_blank): 103.28x20, arrow at x 87.28. 'Container sizing' (href /components/container, no target): 148.02x20, arrow at x 132.02.
- [fixed] (d) Tabular numerals on the detail text
  - reference: Every trace-description is tabular-nums: '14s', '8 results', '12s' (Hanken Grotesk 14px/20px), '+48 −12' (ui-monospace, w 59.02), '+2 −2', '+7 −0'. flex-shrink 0, white-space normal, color oklab(0.708 0 0 / 0.7). The reference uses a true minus sign (U+2212); the Canvas example uses a hyphen.
  - canvas: Every detail rendered on the page has font-variant-numeric: tabular-nums at both widths: '2.1s', '1 error', '3.4s' (Instrument Sans 14px/20px, rgb(127,127,147)) and '+48 -12' (JetBrains Mono 14px/20px, w 58.81, wrapped in U+2066/U+2069). flex-shrink 0. white-space is still pre-wrap.
- [still-differs] (e) New example with the first-preview content in a 384 px bound, at 1280: outer box and row positions
  - reference: Parent 384; trace 384 x 221; row gap 8. Item y/height: 0/20, 28/20, 56/109 (open), 173/20, 201/20. Trigger widths 134.88, 165.34, 384 (title 340, truncated), 304.66, 139.69. Open panel 384 x 89: inner at x 7, y 100 (24 px below the trigger; the code block's 24 px top margin collapses through the inner's 8), 377 x 61; code block at x 24, y 100, 356 x 61, radius 10, 12px/19.5px ui-monospace, padding 10; 4 px below. Rows 1-3 and all x positions match; rows 4 and 5 sit 18.19 px higher on Canvas (16 from the gap, 2.19 from the code block). Trigger widths differ by 0.8 to 8.9 px from the typeface.
  - canvas: Container max-width 384px; list 384 x 202.81; row gap 8. Item y/height: 0/20, 28/20, 56/90.81 (open), 154.81/20, 182.81/20. Trigger widths 138.17, 171.97, 384 (title 340, truncated), 313.55, 140.52. Open panel 384 x 70.81: inner at x 7, y 84 (8 px below the trigger), 377 x 58.81; code block at x 24, y 84, 356 x 58.81, radius 14, 12px/20.4px JetBrains Mono, padding 8/12; 4 px below.
- [still-differs] (e) Same example at 390
  - reference: Trace 316 x 240.5. Item y: 0, 28, 56 (h 128.5), 192.5, 220.5. Code block 288 x 80.5: white-space pre-wrap, wraps to three lines. Row 4 trigger 304.66, title 260.66, fits without truncation.
  - canvas: List 312 x 202.81 (docs frame 352 wide, padding 28/20). Item y: 0, 28, 56 (h 90.81), 154.81, 182.81. Code block 284 x 58.81; its second line is 355.2 px wide, does not wrap and is clipped at the right edge ('1 del'). Row 4 trigger 312 wide, title cut to 268 with an ellipsis ('--frozen-lockfi…').
- [still-differs] (e) Example content against the reference's first preview: leading icons
  - reference: Leading icons: circle-check, circle-check, circle-check, circle-alert (error ink), globe. Row 5 nests two external link rows (globe + arrow-up-right).
  - canvas: Titles, order and the open third row match. Leading icons: lightbulb, terminal, terminal, terminal (error ink), file-text. Row 5 nests two static file lines.
- [fixed] (f) Row height 20 and row gap 8
  - reference: Every trigger/line 20 px high; trace row-gap 8px; closed rows step 28 px. Same at both widths.
  - canvas: Every row 20 px high (25 visible rows at 1280, same at 390); list row-gap 8px on all five lists; closed rows step 28 px.
- [fixed] (f) Icon 16, icon-title gap 8, trigger gap 4
  - reference: trace-icon and svg 16x16 at y+2; title at x 24 (line gap 8px); trigger gap 4px on collapsible triggers (118.88 chevron after a 90.88 title at 24). Link and press rows reach the same net 4 px through an 8 px gap and a -4 px margin.
  - canvas: Leading cell and svg 16x16 at y+2; title starts at x 24 (line column-gap 8px); trigger gap 4px, indicator starts 4 px after the title or detail (e.g. 118.17 -> 122.17).
- [fixed] (f) Title type 14/20/400
  - reference: 14px / 20px / 400, Hanken Grotesk, oklch(0.708 0 0); error oklch(0.704 0.191 22.216).
  - canvas: 14px / 20px / 400, Instrument Sans, rgb(164,164,182); error rgb(255,107,122).
- [fixed] (f) Content inner margin 8/0/4/7 and padding 0/4/0/16
  - reference: Inner: margin 8px 0px 4px 7px, padding 0px 4px 0px 16px, border-left 1px solid oklch(1 0 0 / 0.1); child at x 24. Same at 390.
  - canvas: Inner: margin 8px 0px 4px 7px, padding 0px 4px 0px 16px, border-left 1px solid rgba(255,255,255,0.08); child starts at x 24. Same on all four open panels and at 390.
- [fixed] (f) Trigger radius 8
  - reference: border-radius 8px on every trigger and link (static span lines 0px, with no visible effect).
  - canvas: border-radius 8px on every button, link and static group row.
- [still-differs] Side-by-side look of the 384 example at 1280 and 390
  - reference: Open block has clear air above the code block, which has a visible lighter fill and border. Icon column reads as status marks (checks, alert, globe). At 390 the code wraps inside the block and the red row is whole.
  - canvas: Rows, chevrons, inks and the left rule line up with the reference by eye. The open block looks tighter (code block close under its trigger), the code block has a rounder corner (14 vs 10) and a fainter fill and edge, and the icon column reads as a list of commands. At 390 the code line runs off the block's right edge and the red row ends in an ellipsis. In the press-only row the mono '+48 -12' shows a wide space between the two numbers.
- [new] Internal link rows now end in arrow-up-right ('Container sizing', href /components/container). The reference ends internal links in chevron-right (href #link, #steps, #turn, at 1280 and 390) and uses arrow-up-right only for target=_blank links. The earlier chevron on internal links matched; the fix removed it.
- [new] At 390 the CodeBlock in the new example does not wrap: its second line is 355.2 px wide inside a 284 px block and is clipped ('1 file changed, 1 insertion(+), 1 del'). The reference wraps the same text to three lines (block 288 x 80.5). At 1280 the same line is 355.2 px in a 354 px inner box, a 1.2 px overflow that is not visible.
- [new] At 390 the docs frame gives the example 312 px (the reference gives 316), so 'Failed to run pnpm install --frozen-lockfile' (natural trigger width 313.55) is ellipsized on Canvas while the reference's 304.66 px row fits.
- [new] The new example's leading icons differ from the reference's first preview: lightbulb / terminal x3 / file-text against circle-check x3 / circle-alert / globe. The nested 'Used 2 sources' rows are static file lines on Canvas and external links on the reference.
- [new] Detail text still computes white-space: pre-wrap on Canvas against normal on the reference. This was part of the original detail finding and was not changed; no visible effect on the rendered rows.
- [new] Three files not created by this check sit untracked in the repository root: .tmp-recheck-canvas.mjs, .tmp-recheck-explore.mjs, .tmp-recheck-lib.mjs. I left them in place.

## motion-states

Re-check of Trace on the rendered pages (Playwright Chromium 155, 1440x1000, dark; Canvas http://localhost:8081/components/trace vs https://www.shadcn.io/ui/trace; same line "Thought for 5s" on both, values sampled per animation frame, about 16 ms). All motion and accessibility findings re-checked here are fixed; the only thing that still differs is the running line, which the implementer left unchanged on purpose.

Open/close, chevron, hover, pressed, reduced motion, rapid toggling, keyboard and the static-line label now match the reference in duration and curve. The Canvas console shows no errors.

The running-line question is settled by observation: the reference title does not shimmer in any Chromium mode, including a real headed window. This is not a headless artefact. The site's stylesheet (docs.css, 12,537 rules walked) defines only a plain `.shimmer` class; no rule exists for the class the line carries (`data-[status=running]:*:data-[slot=trace-title]:shimmer`), so nothing matches the title. Canvas therefore differs from what the reference renders: foreground ink with a 1400 ms opacity pulse, against static muted ink.

Not checked: native iOS/Android, light scheme, glass, other palettes, the `/testing/trace` harness, and non-Chromium browsers. All temporary scripts were deleted; nothing in the repository was edited.

- [fixed] (a) Open/close of an expandable line had no height animation (reference about 200 ms ease-out)
  - reference: Height transition 200 ms cubic-bezier(0, 0, 0.2, 1) in both directions. Content 0 -> 103 px and back. Open: first change +36/+40 ms, settled +222/+242 ms; close: +38/+44 -> +223/+227 ms. Normalised samples 0.263, 0.441, 0.577, 0.685, 0.771, 0.839, 0.893, 0.934, 0.964, 0.985, 0.996, 1; best fit ease-out at 200 ms, rms 0.006-0.008.
  - canvas: Height transition 200 ms cubic-bezier(0, 0, 0.2, 1) in both directions (from getAnimations). Content 0 -> 90 px and 90 -> 0 px. Open #2: first change +55 ms after click, settled +240 ms; close: +57/+61 -> +243/+245 ms. Normalised samples 0.264, 0.441, 0.578, 0.685, 0.771, 0.839, 0.893, 0.934, 0.964, 0.985, 0.996, 1; best fit ease-out at 200 ms, rms 0.004-0.008. The very first open (panel mounted lazily) starts later: first change +94 ms, settled +278 ms, same curve and 200 ms length.
- [still-differs] (a, residual) Start latency of the height animation after the click
  - reference: First change +36 to +44 ms after the click on every open and close, including the first.
  - canvas: Later opens and closes start about one frame after the reference (first change +55 to +61 ms). The first open of a line starts about 55 ms later still (+94 ms), because the panel is mounted and measured first. Duration and curve are unaffected.
- [fixed] (b) Chevron glyph, rotation, duration and curve
  - reference: Lucide chevron-right 'm9 18 6-6-6-6', rotate 0 -> 90 deg. Rotate transition 150 ms cubic-bezier(0.4, 0, 0.2, 1). First change +21 to +27 ms, settled +155 to +161 ms. Samples 0.033, 0.175, 0.457, 0.695, 0.837, 0.921, 0.969, 0.993, 1; rms 0.005-0.008.
  - canvas: Chevron-right path 'M9 6l6 6-6 6', 0 -> 90 deg on open and 90 -> 0 on close. Transform transition 150 ms cubic-bezier(0.4, 0, 0.2, 1). First change +22 to +27 ms, settled +155 to +161 ms (first open +44 -> +175). Samples 0.033, 0.175, 0.457, 0.695, 0.837, 0.921, 0.969, 0.993, 1; best fit standard curve at 150 ms, rms 0.006-0.009.
- [fixed] (c) Hover colour change was instant (reference 150 ms)
  - reference: Colour oklch(0.708 0 0) -> oklch(0.985 0 0), transition 150 ms cubic-bezier(0.4, 0, 0.2, 1) on the trigger and the line. Enter: first change +14 ms, settled +147 ms; leave: +15 -> +150 ms; rms 0.008-0.010.
  - canvas: Title colour rgb(164,164,182) -> rgb(244,244,248) via a colour transition of 150 ms cubic-bezier(0.4, 0, 0.2, 1); the icon uses an overlay whose opacity runs 0 -> 1 on the same timing. Enter: first change +28 ms, settled +161 ms; leave: +30 -> +165 ms. Best fit standard curve at 150 ms, rms 0.005-0.009. Starts about one frame (about 15 ms) after the reference.
- [fixed] (d) Pressed state dimmed the row to opacity 0.85 (reference has no change)
  - reference: Same test: no difference on 10 nodes; opacity 1; screenshot byte-identical.
  - canvas: With the mouse button held for 350 ms over the hovered trigger: no computed-style difference on any of 21 nodes (opacity, colour, transform, background, shadow, filter, outline, scale); trigger opacity 1; screenshot of the trigger byte-identical before and during the press.
- [fixed] (e) Reduced motion on Canvas: open/close and the running pulse are instant or stopped, and the line still opens
  - reference: With reduced motion: height and chevron also jump in one frame.
  - canvas: With prefers-reduced-motion: reduce emulated, no transitions exist on the line. Height goes 0 -> 90 px and the chevron 0 -> 90 deg in a single frame (+8 to +28 ms after the click); close likewise (+6 to +10 ms). aria-expanded flips and the panel shows at 90 px. Hover colour changes in one frame. The running title's opacity stays at 1 for 3.2 s with no animation attached (without reduced motion it pulses 1 -> 0.6 with minima 1399 ms apart).
- [still-differs] (e, residual) Hover colour under reduced motion
  - reference: Hover colour still eases over 150 ms under reduced motion (first change +15 ms, settled +147 ms); only height, chevron and shimmer are switched off there.
  - canvas: Hover colour change is instant under reduced motion (one frame, +16 ms).
- [fixed] (f) Rapid toggling 5 times leaves the correct final state and no stuck height
  - reference: Same test: false -> true at 103 px, then true -> false at 0 with the panel hidden and the line at 20 px.
  - canvas: 5 clicks about 45 ms apart from closed: aria-expanded false -> true, content settles at 90 px (the natural height), line 110 px. 5 more: true -> false, content 0, display none, line back to 20 px. Heights during the run stayed within 0 to 90 px. Same result with reduced motion.
- [fixed] (g) Keyboard: Tab reaches the trigger, Enter and Space toggle, aria-expanded updates
  - reference: Tab reached the trigger (303 presses), ring is a 3 px box-shadow oklab(0.556 0 0 / 0.5) with no outline. Same Enter/Space sequence with heights 103/0. No aria-controls on the trigger at rest either. The different focus-ring painting is as the review recorded and was not part of this re-check.
  - canvas: Tab from the top of the page reached the trigger (114 presses), :focus-visible true, outline 'rgba(162,152,255,0.35) auto 1px', offset 2 px. aria-expanded false -Enter-> true (90 px) -Space-> false (0) -Space-> true (90) -Enter-> false (0). Focus stayed on the trigger and Space did not scroll the page (scrollY 0). The trigger has no aria-controls.
- [fixed] (h) Static line put aria-label on a role-less element and emitted aria-busy="false"
  - reference: Static lines are plain spans with no aria-label.
  - canvas: All 7 static lines on the page now carry the label on <div role="group" aria-label="..."> inside the listitem. Only the running line has aria-busy="true"; there are 0 aria-busy="false" nodes on the page. The only role-less labelled divs left in <main> are six docs colour swatches ("background: #0a0a0f" and five more), which are not part of Trace.
- [still-differs] (i) Running line: ink and treatment differ from what the reference renders
  - reference: In headless shell, new headless and a headed Chrome 155 window, the running title in the Status demo stayed identical for 3 s: colour oklch(0.708 0 0) (muted), animation none, background-image none, background-position 0% 0%, 1 distinct element screenshot out of 19-25. The Thinking ('Thinking') and Tool calls ('Running node --version') demos, started with Send message, showed the same computed values. Only the loader icon spins (spin 1s). Cause: the stylesheet has `.shimmer` as a plain class and no rule for the variant class on the line, so 0 rules match the title. When I added class `shimmer` to the title by hand, it ran tw-shimmer 2 s linear infinite: a 110 deg gradient clipped to the text, muted base with an oklch(1 0 0) highlight, background-position 100% -> 0%, every sample and screenshot distinct. That is the intended design the reference's text describes but does not render.
  - canvas: Running title is foreground rgb(244,244,248), not the muted rgb(164,164,182) of its siblings. Opacity animation of 1400 ms, linear, infinite; sampled 1 -> 0.6 -> 1 with minima at 673 and 2072 ms. The implementer's report says this was left unchanged deliberately.
- [fixed] Browser console on the Canvas page
  - reference: One warning (link rel=expect) and one error ("Provider's accounts list is empty."), both from the site itself.
  - canvas: No errors and no page errors through all interactions. One warning, not from Trace: "[Reanimated] `createAnimatedPropAdapter` is no longer necessary in Reanimated 4". With reduced motion emulated, one more development warning from Reanimated that reduced motion is enabled. The rest is the React DevTools info line and the app start log.
- [new] Decision needed on the running line: the reference as rendered shows a static muted title with no shimmer in any Chromium mode, while its stylesheet and prose intend a 2 s linear gradient sweep on muted ink. Canvas matches neither (foreground ink, 1400 ms opacity pulse to 0.6).
- [new] The first open of a Canvas line starts about 55 ms later than later opens (first height change +94 ms after the click against +55 ms, reference +36 ms) because the panel is mounted and measured first. Duration and curve are correct.
- [new] Under reduced motion Canvas makes the hover colour instant while the reference keeps its 150 ms colour ease. This follows the review's suggested fix but is not what the reference does.
- [new] Docs page, not Trace: six role-less divs in <main> carry aria-label (the colour swatches "background: #0a0a0f", "border: ...", "card: ...", "foreground: ...", "muted-foreground: ...", "subtle-foreground: ..."), the same pattern the review flagged on static lines.

## code

Code-only re-check of Trace (no browser run, nothing edited, no script written). The implementer's claims hold in the source and the requested commands pass, but the contrast fix removed two status distinctions and the plan now contradicts itself.

Commands run (bun 1.4.2):
- `bun run typecheck`: exit 0 (root, tools, tools/axes).
- `bun test` on the 8 named files: 504 pass, 0 fail, 1303 expect() calls, exit 0. Only noise: "props.pointerEvents is deprecated" from skins-smoke.
- `bun run check:materials`: exit 0 (104 families, 109 docs entries, 146 renderable APIs).

Confirmed in code:
- `scripts/check-size.ts`, `.tuning-harness.json` and `tools/native/liquid-motion.md` are identical to HEAD (`JS_MAX_GZIP = 323_584`; no Trace entry in either tuning file).
- `test/trace-look.test.ts:42-67` asserts >= 4.5 for done, running, trough, pending and error on background and card, 5 palettes x 2 schemes. It no longer records a shortfall.
- No `.web.tsx`, no DOM access and no `Platform.OS` in `src/molecules/trace/`; one tree on every platform.
- `supportsNativeDriver` appears once (`trace.transitions.tsx:58`), as the `useNativeDriver` argument for the chevron.
- Height animation: a CSS height transition on web, `Animated.timing` (JS driver) on native. React state changes only at the stage and settle boundaries, never per frame. Cleanups stop the timing, the timeout and both animation frames on unmount; Reduce Motion skips it.
- All three plan warnings exist with tests: conflict naming only the ignored props (`test/trace.test.tsx:73`), external without href (`:101`), native internal href without onPress (`:162`).
- Plan section 4 is identical to `briefs/foundation-api.md`.

Main problems the fixes introduced:
- **Error loses its colour in light.** `errorInk` falls back to foreground in all five light palettes (destructive #d62a4b is 4.385 on background, 4.893 on card), so a light error line is #111118, the same ink as a running or hovered line.
- **Pending equals done.** With `pendingOpacity: 1` both use muted-foreground, so the status has no visual effect in any scheme.
- **The plan is no longer coherent.** Sections 6, 7, 10, 11 and 12 keep their original text and contradict rewritten section 5 and the code; details are in newProblems.

Open gates and limits:
- Whole-kit size still exceeds the unchanged ceiling by the implementer's own figures (324,984 / 325,726 / 326,746 B against 323,584), and `check-size` cannot run under bun 1.4.2. I did not re-measure.
- Nothing was rendered: geometry, motion timing, focus and native behaviour remain unobserved by me.

Files: /Users/bnannier/Workspaces/canvas/src/molecules/trace/trace.shared.tsx, trace.transitions.tsx, trace.styles.ts, trace.running.tsx; /Users/bnannier/Workspaces/canvas/src/style/trace-link.ts, hover.tsx, use-live-disclosure.ts, isolate.ts; /Users/bnannier/Workspaces/canvas/test/trace.test.tsx, trace-look.test.ts, trace-link.test.ts; /Users/bnannier/Workspaces/canvas/plans/ai-chat/phases/01-trace.md.

- [fixed] Disclosure chevron glyph, rotation, duration and curve
  - reference: chevron-right, 0 to 90deg, 150 ms cubic-bezier(0.4,0,0.2,1)
  - canvas: Code only: glyph chevronRight (trace.shared.tsx:185), rotate 0 to 90deg (-90deg in RTL with scaleX -1), 150 ms, curve [0.4,0,0.2,1] (trace.transitions.tsx:22-24, 56-67). Not rendered by me.
- [fixed] Open/close has no height animation
  - reference: height, 200 ms cubic-bezier(0,0,0.2,1), both directions
  - canvas: Code only: TraceDisclosurePanel sets 200 ms, curve [0,0,0.2,1]. Web is a CSS height transition between measured px heights, staged over two animation frames; native is Animated.timing with useNativeDriver false. No setState per frame. Cleanups cancel the timing, timeout and frames; Reduce Motion skips it. Runtime duration not sampled.
- [fixed] Press-only line has no trailing indicator
  - reference: trailing chevron-right 16x16, 4 px gap
  - canvas: Indicator renders for every interactive kind (trace.shared.tsx:213-217), chevronRight for press, 16x16 cell, row gap 4. Test 'adds an indicator to a press-only row' passes with parts Indicator, Line, Title.
- [still-differs] Running line: foreground ink and 1400 ms opacity pulse against the reference's static muted title
  - reference: title oklch(0.708 0 0) muted, animation none (headless); intended .shimmer 2 s linear sweep not applied
  - canvas: Unchanged by design: ink running = foreground (trace.styles.ts:42), TRACE_RUNNING period 1400, floor 0.6. Report calls it unsettled. Only the host changed: one LoopView in both states (trace.running.tsx:20).
- [fixed] Running wrapper remounts the title when the run ends
  - reference:
  - canvas: RunningText always returns LoopView; test 'preserves the title host when a line starts and finishes running' passes with the same title node.
- [fixed] Detail lacks tabular numerals
  - reference: font-variant-numeric tabular-nums on every description
  - canvas: skin.detail spreads tabularNums() (trace.styles.ts:36), asserted in trace-look.test.ts:24.
- [fixed] Internal link ends in chevron instead of arrow-up-right
  - reference: arrow-up-right on both link rows
  - canvas: kind link uses arrowUpRight whether or not external (trace.shared.tsx:185).
- [fixed] Hover colour change is instant
  - reference: color 150 ms cubic-bezier(0.4,0,0.2,1)
  - canvas: Code only: useTraceHoverInk and TraceTitleText transition color over 150 ms on the same curve. Icons cross-fade two stacked glyphs by opacity over 150 ms, a different mechanism from the reference's stroke colour transition. Not sampled in a browser.
- [fixed] Pressed state dims the row
  - reference: opacity 1 while pressed
  - canvas: No press dim remains in trace.styles.ts or rowStyle; only disabledOpacity and the Android ripple.
- [still-differs] Icon stroke 1.75 against 2
  - reference: stroke-width 2
  - canvas: Kit Icon 1.75, unchanged; report says the owner accepted it. I found no record of that acceptance in DECISIONS.md.
- [still-differs] Focus ring geometry
  - reference: box-shadow 0 0 0 3px, offset 0
  - canvas: Kit Pressable ring unchanged (auto 1px outline, offset 2 per the review); the report lists it as a retained difference.
- [still-differs] Trigger to CodeBlock gap
  - reference: 24 px
  - canvas: content marginTop 8 (trace.styles.ts:40), unchanged; deferred to phase 02.
- [not-observable] No example with the reference's first-preview content in a 384 px bound
  - reference:
  - canvas: The report says trace.md gained the five rows inside Container sm; trace.md lines 47 and 134-137 carry the failed pnpm rows. I did not render the page or measure the box.
- [fixed] Static line puts aria-label on a role-less div; aria-busy=false emitted
  - reference:
  - canvas: Static View has role="group" and aria-busy={running || undefined} (trace.shared.tsx:237-239). The test reads a group named 'Ran the build, 2.1s' with no aria-busy attribute.
- [fixed] External link cancels the anchor and reopens through Linking on web; rejection unhandled
  - reference:
  - canvas: activateTraceLink returns before Linking on web (trace-link.ts:26-28); native calls Linking.openURL with a .catch that warns. Tests confirm web openURL is not called and the anchor keeps target=_blank with rel noopener noreferrer.
- [fixed] supportsNativeDriver used as an is-native check
  - reference:
  - canvas: The only use is trace.transitions.tsx:58 as the useNativeDriver argument. Native detection moved to traceLinkUnavailable(os = Platform.OS) in src/style/trace-link.ts.
- [fixed] Native internal href without onPress is a live but inert link
  - reference:
  - canvas: Now a disabled link (aria-disabled true, no href, tabIndex -1) with one dev warning; tested by overriding Platform.OS to ios and android. This differs from plan section 6, which says nothing happens plus a warning.
- [fixed] Contrast: pending and light error below 4.5:1, test recorded the shortfall
  - reference: pending row opacity 0.6
  - canvas: Test asserts >= 4.5 for all five inks. My computation: muted 6.01 / 6.71 light and 8.05 / 7.60 dark (background / card); trough 4.74 / 4.93 light and 6.71 / 6.65 dark; pending at 0.6 would be 2.580 / 2.713 light and 3.492 / 3.501 dark. Achieved by pendingOpacity 1 and a foreground fallback for error; see newProblems.
- [fixed] Whole-kit size ceiling raised 5 KiB without the strict gate
  - reference:
  - canvas: scripts/check-size.ts is identical to HEAD (JS_MAX_GZIP 323_584). The kit still exceeds it by the implementer's own figures: 324,984 / 325,726 / 326,746 B, not re-measured by me.
- [fixed] Tunable registered with the tuning gate but no evidence row or card
  - reference:
  - canvas: .tuning-harness.json and tools/native/liquid-motion.md are identical to HEAD, with no Trace entry. The registration was removed rather than evidenced, so plan section 7 and the acceptance line on tuning config, card and rows are now unmet.
- [fixed] external-without-href warning missing
  - reference:
  - canvas: devWarn(!!external && !href) at trace.shared.tsx:174; test at trace.test.tsx:101 matches /TraceLine.*external.*href/.
- [fixed] Conflict warning does not name the ignored prop
  - reference:
  - canvas: Message is built from the props present (trace.shared.tsx:171-173); the test expects [href], [onPress], [href, onPress] for the three cases.
- [fixed] Internal-href warning has no test
  - reference:
  - canvas: trace.test.tsx:162-186 expects one warning matching /internal href.*onPress.*native/.
- [fixed] External link with onPress skips Linking when the handler calls preventDefault
  - reference:
  - canvas: Native: trace-link.test.ts:35 shows press then open after preventDefault. Web: preventDefault cancels the anchor ('honors an external link handler's explicit cancellation' still passes) and Linking is never used, which differs from plan section 6's web wording.
- [fixed] Live fold takes content away while the reader is using it
  - reference:
  - canvas: Focus or touch inside an uncontrolled live panel calls setOpen(true) (trace.shared.tsx:156-169); test 'keeps the live panel open when the reader moves focus inside it' passes. Native hardware-keyboard focus is unverified.
- [fixed] Custom mark always hidden from assistive technology
  - reference:
  - canvas: Documented only: the JSDoc at trace.shared.tsx:46 and trace.md:211 say the mark is decorative and non-interactive. The mark is still wrapped in aria-hidden.
- [still-differs] Standalone content text 16/26, off the kit type scale
  - reference: 16px/26px standalone, 14px/22.75px in a message
  - canvas: contentText 16/26 unchanged (trace.styles.ts:41).
- [fixed] Shell much denser and less documented than neighbours
  - reference:
  - canvas: trace.shared.tsx was reformatted to 262 lines with a rationale header at lines 23-25. trace.logic.ts and trace.styles.ts still have 150 to 190 character lines.
- [fixed] Implementer edited the plan; press-kind row said none
  - reference:
  - canvas: Section 6 kind table reads chevronRight for press again and section 4 matches briefs/foundation-api.md. Sections 6 and 7 are otherwise the original text and now disagree with section 5 and the code; see newProblems.
- [still-differs] Literal texts differ from the plan wording (keyboard rows, changeset, JSDoc, usage title)
  - reference:
  - canvas: Props JSDoc is still rewritten (trace.shared.tsx:27-78 against plan section 4), and trace.md:18 still says 'Waiting to run pnpm test' where the plan has 'Run pnpm test'. trace.md:211 now says only running sets busy. Keyboard rows and the changeset were not re-compared.
- [new] Error lines lose their colour in every light palette. errorInk (trace.styles.ts:53-58) returns tokens.foreground when destructiveText misses 4.5 on either bed; light destructive #d62a4b is 4.385 on background and 4.893 on card, so the ink is #111118 in all five light palettes, identical to a running or hovered line. Dark keeps #ff6b7a (7.182 / 6.775). This contradicts DECISIONS 4.1 and section 6 (destructive ink for error) and plan section 4's JSDoc.
- [new] Pending is visually identical to done in every scheme and palette: ink(pending) is muted-foreground, the same as done, and pendingOpacity is 1 (trace.styles.ts:42-45). The pending prop now has no visual effect; DECISIONS 4.1 asks for faded ink.
- [new] errorInk runs contrastRatio at render to choose an ink. CLAUDE.md says text inks match the reference without a contrast solver, and plan section 5 itself says contrast is measured, never solved away.
- [new] A new platform constant, supportsBrowserTransitions = Platform.OS === "web" (src/style/hover.tsx:95), is branched on 8 times in trace.transitions.tsx to pick CSS transitions or Animated values on the same tree. With trace-link.ts's os !== "web", both checks sit in src/style, which the shells test's Platform.OS scan does not read. Markup is the same on every platform, and disclosure-rotation.tsx:17 and motion.ts:54 are precedents; it is still two new platform branches outside the listed-mechanism gate.
- [new] Shared helper changed: hoverTransition (src/style/hover.tsx) gained an easing argument, three new HoverProperty values (height, color, opacity) and transition-property none for an empty list. Existing callers keep their defaults; the 8 requested test files pass, other callers' suites were not run here.
- [new] The height reveal uses the JS Animated driver on native (useNativeDriver false, trace.transitions.tsx:132-134) and a setTimeout of 200 ms to settle on web rather than the transition's end. DECISIONS section 7 says a height reveal uses LayoutAnimation. Whether the web settle clips the last frame was not observed.
- [new] Focus or touch inside a live panel calls setOpen(true), which fires onOpenChange(true) without a toggle (trace.shared.tsx:156-169); no test asserts or excludes that callback. A mouse click on non-focusable content (selecting text in output) does not count as a reader choice, so the panel still folds.
- [new] The plan is internally inconsistent. Section 6's kind table still says chevronDown rotating and chevronRight for links, and its Links bullets still describe Linking.openURL on the web. Section 7 still says DisclosureRotation 180 ms, LayoutAnimation, instant web reveal, hover without a transition, a plain View under Reduce Motion, and the tuning registration. Section 5 and the code say otherwise.
- [new] Acceptance lines that no longer hold: 'the tuning config, the card and the harness and shipped-surface evidence rows exist' (all removed), 'a live fold moves focus from the panel to the row' (the panel now stays open; no test with that title exists), and the size gate (kit over the unchanged 323,584 B ceiling by 1,400 / 2,142 / 3,162 B per the implementer's unpinned measurement).
- [new] Section 5 goes beyond measurements: it records 'owner requires the kit 4.5:1 floor' and 'Kit Icon 1.75, accepted by owner'. DECISIONS.md contains no 4.5:1 rule for pending and no icon-stroke acceptance, so both owner claims are unverified from the plan files.
- [new] Two files not written by me are in the repository root: .tmp-recheck-explore.mjs and .tmp-recheck-trace.mjs (presumably parallel re-check agents). I left them in place.
