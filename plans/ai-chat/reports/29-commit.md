# Phase 29 · Commit

The public Commit molecule shows a Git subject, author, short hash, app-formatted time and changed paths. The copy control writes the full hash, and the file disclosure, copy control and custom actions are independently focusable. The same status words, letters and tones are available internally to FileTree.

## Rendered comparison

Chrome rendered the live shadcn.io Commit reference, the local Commit detail page and the agent output example in the AI room. The two-row fixtures used different subjects and paths. The table records measurements from the actual rendered cards.

| Measurement | Reference | Canvas |
|---|---|---|
| 1440 px viewport | 512 px outer width, 141 px tall, 64 px header | 795 px outer width in the docs stage, 141 px tall, 64 px header |
| 390 px viewport | 305 px outer width, 161 px tall, 84 px header | 285 px outer width in the docs stage, 161 px tall, 84 px header |
| File list | 1 px rule, 8 px inset, two 28 px rows separated by 2 px | Same geometry |
| Frame and header | 10 px corner, 12 px header inset, 4 px between subject and metadata | Same geometry using Canvas typefaces and theme tokens |
| Order | Subject above hash, author and time. Copy precedes the chevron. Each file has a status mark, file icon, path and counts | Same order. Canvas uses isolated signed text for the line counts |
| Narrow layout | Metadata wraps and paths truncate | The time wrapped to the next line. The longer test filename truncated, with the full path in its accessible name |

Temporary captures of the two desktop cards and two phone cards were inspected. A second geometry check on the phone showed the same 20 px header-height increase as the reference. The stage supplies the width. The card fills it.

## Behaviour and accessibility

Chromium exposed a named expanded button, a separate copy button, and two named list items under “Changed files”. On both widths, Enter closed the list, Space reopened it and copying preserved the expanded state. Reading the browser clipboard returned the full 40-character hash. The AI room rendered the closed example and a detail link.

The tests cover controlled, uncontrolled, disabled, static and empty-file cards, copy overrides and rejection, the two-second feedback interval, action isolation, file names, status precedence and zero counts. The native entry modules mounted under the web test harness. With reduced motion enabled, Chromium showed a 0 ms chevron transition at both widths. The dark/solid and light/glass routes rendered at 390 px, and light/solid and dark/glass at 1440 px, with the document width equal to the viewport in all four runs. Directional isolates surround the short hash, paths and signed counts. Native touch targets, motion, material, largest system font and screen-reader speech remain unverified. CoreSimulator was inaccessible and adb listed no device.

The authored status inks and counts meet 4.5:1 on the card in both schemes and all five palettes. Dark metadata measures 4.75:1 at rest and 4.21:1 on the hovered header. The lighter scheme’s error and warning inks would measure 4.35:1 and 4.48:1 against the header wash. The file rows carrying those inks stay on the card fill when the header is hovered.

## Verification

The 13 focused component, logic and appearance tests passed. Five additional cases passed for anatomy, DOM nesting and the three entry modules. The materials inventory, platform-skins check and navigation sync check passed. Concurrent work produced shared check failures involving SandboxRun, EnvironmentVariables and generated detail specs. The parent owns the final integrated run.

| Whole-kit gzip bytes | Before Commit | Including Commit |
|---|---:|---:|
| Web | 370,647 | 372,239 |
| iOS | 372,205 | 373,722 |
| Android | 373,234 | 374,744 |

## Preview

- [Web detail](http://localhost:8081/components/commit)
- [AI room](http://localhost:8081/ai)
- [iOS](http://localhost:8790/ios?route=components/commit)
- [Android](http://localhost:8790/android?route=components/commit)
