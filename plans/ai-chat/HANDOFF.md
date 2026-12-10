# Hand-off: build the AI chat components in Canvas

Written 2026-12-05 for the agent that implements this plan. It is self-contained: read it
first, then `README.md`, then `DECISIONS.md`, then the phase you are on.

## Current execution instructions, 2026-12-06

The owner requested a fresh sub-session per phase with only that phase's context. Follow the phase file, the relevant reference and shared Canvas conventions. Coordinate shared registries through the parent. Use the [phase checklist](TODO.md) for progress. All AI components belong in the AI docs room. The owner authorized measured whole-kit budget increases per phase; see DECISIONS section 12.1. The local docs browser can be reached through the Chrome debugging endpoint on port 9222.

The follow-on [Canvas assistant experience plan](assistant-experience.md) covers the new chat interactions, AI playgrounds and local Argus adoption.

## Debrief: what has happened so far

- **The request.** The owner asked for the AI chat components of shadcn.io
  (https://www.shadcn.io/ui, the AI group) to be converted to React Native inside Canvas
  (`@nannier/canvas`, this repository), one phase per component.
- **What exists.** A plan only: 46 phase files in `plans/ai-chat/phases/`, the cross-phase
  decisions in `DECISIONS.md`, the briefs, the facts file per shadcn.io page in
  `briefs/shadcn/`, and read-only checkers in `tools/`. Each phase was written by one agent,
  verified by a second, and the set was cross-checked. All three checkers pass.
- **What does not exist.** No kit source has changed. Nothing was built, run, measured or
  looked at on a device. Nothing is committed; `plans/` is untracked. The uncommitted change
  to `docs/src/brand/hero-collage.tsx` is the owner's: leave it alone.
- **Why not prompt-kit.** The work began as a swap to prompt-kit's chat container. The owner
  redirected to shadcn.io's wider family.
- **What stays fixed.** The 46 phases, their numbers and export names (`DECISIONS.md` section
  2); `Chat` keeps its public API and is rebuilt inside in phase 08; every later part reaches
  a thread through `body` on `ChatMessageData`; one package; React Native primitives only;
  flat boolean props, no styling at the call site (`CLAUDE.md`).
- **Open with the owner.** `DECISIONS.md` section 12 lists 24 decisions, each with a default
  the phases follow. The web frame for `WebPreview` and `Sandbox`, the two optional peers
  and the size ceiling are the ones that can stop a phase; follow the default and report.

## The owner's new instruction, 2026-12-05: match shadcn.io visually

After the plan was written the owner said: **visually matching shadcn is very important:
padding, alignment, margin, order, size and the like, and every component is checked by eye
against shadcn.io after it is implemented.**

This overrides the plan where they differ. `DECISIONS.md` section 1.3 and section 6, and
each phase's section 5, took spacing and sizes from the Canvas v4 hand-off vocabulary and
used shadcn.io for behaviour only. From now on:

- **Layout and geometry come from the shadcn.io page**: the order of parts, alignment,
  padding, margins and gaps, sizes of boxes, icons and text, radii, border widths, line
  heights, truncation and wrapping, and how the component grows and shrinks.
- **Measure, do not guess.** The facts files hold behaviour, not measurements. Before
  building a component, open its page (the URL is in the phase header), and read the
  computed styles of each part in every state. Record them in the phase file's section 5 as
  a table, and correct that section where it says otherwise.
- **Nothing is copied.** The shadcn.io source is still not reused (it is DOM and Tailwind,
  and the site states no licence). You reproduce what renders, in React Native.
- **The kit's rules still hold**: one codebase, no DOM or raw CSS, glass only through
  `GlassSurface` and `GlassPane`, the 10 px text floor and the touch target floor, no style
  at the call site. Where a shadcn.io value breaks one of these, keep the rule, get as
  close as it allows, and list the difference.
- **Not settled: colour, typeface and material.** The owner named geometry. The default
  until they say otherwise: colours, fonts and glass stay Canvas v4 tokens (a kit component
  cannot carry a second palette), mapped role for role to what shadcn.io draws (muted text
  to the muted ink, a destructive state to the destructive ink, a card to the content
  pane). Report this as an open question after the first component.
- **`Chat` itself is the one exception.** It is drawn by the v4 hand-off and Argus uses it,
  so phases 07 and 08 keep the hand-off look. Ask before changing it toward shadcn.io.

## Who measures and who looks (as of 2026-12-05)

The implementing agent (ChatGPT, Codex on `gpt-6-astra`) runs in a sandbox that cannot launch a
browser, so the rendered work is split:

- **Reference measurements** come from `node plans/ai-chat/tools/measure-reference.mjs <slug>`,
  run outside the sandbox. It writes `briefs/shadcn/measured/<slug>.md`: every part of every
  preview on the shadcn.io page, with its box, padding, margin, gap, alignment, border, radius
  and type, at 1280 and 390 px. Resting state only, and the site's default (dark) scheme, so
  colours are roles, not values. The implementer builds to these numbers.
- **The visual check after building** is run by the reviewing agent with a real browser against
  the docs page. The implementer reports its phase as built and unverified by eye; the phase is
  done only when the check below has been run and its differences fixed.

## State on 2026-12-06, and the full hand-off

The owner has handed all remaining work to ChatGPT (Codex on `gpt-6-astra`, medium effort):
building, measuring, the visual check and the fixes. No other agent reviews after this.

- **Phase 01 (Trace) is built**, uncommitted in the working tree, and was checked on the rendered
  web page against shadcn.io in light and dark. Read `reports/01-trace.md`,
  `reports/01-trace-review.md` and `reports/01-trace-recheck.md` first: they show the kind of
  difference a rendered check finds that tests do not.
- **Open on phase 01**, all for the owner: the running line's motion (shadcn.io renders it static
  because its stylesheet has no rule for the shimmer class; its source intends a 2 s gradient
  sweep; Canvas pulses), the kit size ceiling `JS_MAX_GZIP` (reported exceeded; never raise it
  yourself), the tuning evidence row for the open and close transition, icon stroke 1.75
  against 2, the focus ring geometry. Unchecked: iOS, Android, glass, Trace inside `Chat`.
- **Owed to phase 02 by phase 01**: inside an open Trace line the reference puts 24 px above a
  code block (Canvas 8), and at 390 px the reference wraps the code block where Canvas clips.
- **Reference measurements for every phase** are in `briefs/shadcn/measured/<slug>.md`. A file
  with few rows means the page mounts its demos late or on a timer: re-measure it.
- **You need a browser.** Chromium cannot launch inside the Codex workspace sandbox
  (`bootstrap_check_in ... Permission denied`). If your run cannot launch
  `import { chromium } from "playwright"` from a script in the repository, say so and stop
  at the first visual check: do not build on unverified phases. The docs server is
  `bun run dev` in `docs/` (web on port 8081).

Lessons from phase 01 that bind the rest:

1. Measure the live page yourself as well; the measured file is the resting state only. Check
   hover, focus, pressed, open, running and error, motion durations and curves, and 390 px.
2. Never choose an ink at render time by contrast. Inks are tokens, role for role
   (`CLAUDE.md`: no contrast solver). Record measured contrast as an audit, with shortfalls named.
3. Never raise a size ceiling, register a tunable without evidence, or rewrite a test so a
   failure passes. Report it as not met.
4. Never write that the owner accepted or required something unless it is in `CLAUDE.md` or
   `DECISIONS.md`. A reviewer's instruction is not the owner's.
5. Keep the phase file true to what is built: when you change behaviour, fix sections 5 to 7
   and mark unmet acceptance lines as not met.
6. After your own check, try to refute your own findings and your own "matches" once before
   reporting: the first review of phase 01 got the link arrows wrong.

## How to work

1. Land phases in number order. 01 to 08 first, each in order. From 09 on a phase needs only
   the phases in its `Depends on`.
2. For each phase: read the phase file and its facts file, measure the shadcn.io page,
   build in the order of the phase's section 8, run the focused checks in its section 10
   (`bun run typecheck`, the component's tests, the registry tests it touched; no CI, no
   push), then do the visual check below.
3. Commit only when the owner asks. Use the repository's author identity, no AI trailer,
   one changeset per commit.
4. End each phase's report with the visual check results and the Preview block (Web, iOS,
   Android links to `components/<slug>`), as `CLAUDE.md` requires.
5. Line numbers in the phase files are as of commit `9f8fa0f0f`. Re-run
   `node plans/ai-chat/tools/check-phase.mjs <file>` before starting a phase.

## The visual check, in order

Do this for every component after it is implemented, before calling the phase done. Put the
shadcn.io page and the Canvas docs page (`http://localhost:8081/components/<slug>`, with
`bun run dev` running in `docs/`) side by side at the same width, in the same scheme, with
the same content. Compare captures and computed values, not impressions. Go down the list
in this order, because each step depends on the ones above it.

1. **Same content and state.** Same text, same data, same number of items, same state
   (resting, running, error, open, closed, empty, loading). A comparison with different
   content proves nothing.
2. **Order and structure.** The same parts, in the same order, nested the same way. Nothing
   missing, nothing extra. Leading and trailing items on the correct sides.
3. **Outer size.** Width and height of the whole component at the same container width.
   What it does in a wide and a narrow container: fills, hugs, caps, wraps.
4. **Padding.** Inner padding of the root and of every part, each side separately.
5. **Gaps and margins.** Space between siblings, between rows, between a header and its
   body, between the component and what follows it.
6. **Alignment.** Vertical alignment in each row (icon to the first text line, baseline or
   centre), horizontal alignment (start, centre, end), and what stays aligned when text
   wraps to two lines.
7. **Sizes of parts.** Icons, avatars, badges, buttons, dots, dividers, thumbnails: width
   and height each.
8. **Type.** Size, weight, line height and letter spacing of every text role; mono where
   the source is mono; case.
9. **Truncation and wrapping.** Which text truncates, at how many lines, which part shrinks
   first, where a long word breaks.
10. **Borders and radii.** Width, which sides, corner radius of every box, dividers and
    their insets.
11. **Colour roles.** Which parts are foreground, muted, accent, destructive, bordered or
    filled, mapped to Canvas tokens. Check light and dark.
12. **Elevation and layering.** Shadows, what overlaps what, what clips.
13. **Each state.** Repeat 3 to 12 for hover, focus (the ring's size and offset), pressed,
    disabled, selected, open, running or streaming, error and empty.
14. **Motion.** What moves, the duration, the delay, the curve, the direction. Sample a
    full cycle; a still image proves geometry only. Check Reduce Motion.
15. **Responsive behaviour.** Desktop, tablet and phone widths: where it wraps, stacks or
    becomes a sheet.
16. **The other platforms.** The same checks on iOS and Android against the web result,
    allowing only the platform's own typeface and controls. Then solid and glass.
17. **In place.** The component inside a `Chat` thread as a `body` row, or in the composer's
    `tools` slot, at the thread's real width.

For each component report a short table: the item, the shadcn.io value, the Canvas value,
and match or the reason for the difference. A difference with no reason is a bug to fix
before the phase is done. Captures are temporary: do not commit screenshots.
