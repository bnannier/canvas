# Phase 33 · SandboxRun

SandboxRun displays a recorded code execution in a folding card. The public API accepts source code, console text and file paths. It derives the available tabs, preserves the reader’s selection across folds, and lets the app control disclosure, selection and status independently. Error takes precedence over running, then pending. A minor changeset covers SandboxRun and SandboxRunProps.

## Browser comparison

Chromium rendered the live Sandbox Run reference beside the local Code execution example with the same six-line Fibonacci function, selected Code tab, completed status and dark scheme. The comparison fixed the Canvas parent to the reference card’s measured width. Both pages used their own fonts and controls. Captures were temporary.

| Item | Reference | Canvas |
|---|---|---|
| Content and order | Code glyph, title, Completed, trailing chevron, Code and Console, six numbered lines | Same order, words, state and line count |
| Outer size | At 512 px wide, 249 px tall. At 305 px wide, 260 px tall | 250 px tall at both widths. The code block contributes a 1 px bottom border. The narrow reference also reserves space for its visible horizontal scrollbar |
| Padding and gaps | 12 px header inset, 8 px between leading parts, 12 px strip inset, 24 px between strip and code | Same insets and gaps on web |
| Alignment and part sizes | Centered 16 px glyphs around a 20 px title and badge. Header 44 px, strip 42 px, triggers 33 px | Same measured header, strip and trigger heights. The title shrinks first. Native entries retain platform disclosures and tabs |
| Type and flow | UI title 500 14/20, label 12/16, source 12/19.5 mono | Same metrics in Canvas faces. Code tab width was 51.23 px against 51.67 px. The code block uses Canvas’s narrower pinned number gutter |
| Borders and layers | 10 px outlined card, tinted tab strip and flat code panel | 10 px outlined card and full-width tinted strip. Canvas retains its code-block hairline and accent underline. The content card, tabs and badge own their materials |
| State and navigation | Status remains visible while folded, tabs select the corresponding panel | Clicking Output selected the panel. End selected Files. Folding removed the panel and reopening restored Files. All four statuses rendered. Tests cover empty, disabled, controlled, busy and failed runs, localized names, copy and actions |
| Motion | Running indicator pulses and honors reduced motion | The badge uses the shared trace channel. Over 4.62 seconds Chromium measured opacity 0.6001–1.0000 at a 1.4 s period. Switching Reduce Motion on removed its running animation |
| Streaming | Appended console lines remain inspectable | The capped output followed to offset 137 of 137 px, stayed at 0 when scrolled up and another line arrived, then followed to 176 of 176 px after returning to the end |
| Responsive layout and surfaces | Wide and narrow fixtures | Tested 390 and 1440 px across light/dark and solid/glass. Document width matched each viewport. The streaming interaction also ran at 768 px |
| Platform and chat | The reference is a web viewer | All three platform entry points mounted. A ChatThread body retained the Files panel across an output update and reversed the tab arrow direction in RTL |

The Console and Files examples use the Canvas CodeBlock for actions, copy, selectable text, line capping and ANSI output. Its terminal chrome and copy placement follow the kit control. Physical device material, VoiceOver, TalkBack and desktop screen-reader speech remain unverified. The local native preview openers reported no booted simulator or Android device.

## Verification

The 20-file focused run passed all 969 tests, including 12 SandboxRun behavior and logic tests, anatomy, skin smoke, motion, axes, role, interaction-state, docs and design rules. Root and docs typechecks passed, as did the skin, interaction and material registries.

The parent’s pinned Bun 1.4.0 whole-kit comparison measured the following gzipped bytes before the final tab-strip paint adjustment. The integrated build owns the final budget.

| Platform | Baseline | With SandboxRun | Change |
|---|---:|---:|---:|
| Web | 375,915 | 377,219 | +1,304 |
| iOS | 377,246 | 378,434 | +1,188 |
| Android | 378,309 | 379,569 | +1,260 |

## Preview

- [Web](http://localhost:8081/components/sandbox-run)
- [iOS](http://localhost:8790/ios?route=components/sandbox-run)
- [Android](http://localhost:8790/android?route=components/sandbox-run)
