# Phase 41 · Sandbox

Sandbox combines CodeEditor, Tabs, Button and WebPreview into an editable HTML, CSS and JavaScript playground. It exports `Sandbox`, `SandboxProps` and `SandboxFile`. The document builder stays internal. The AI room’s Agent output card links to the detail page.

The web preview uses the owner-selected browser fallback. Supplying `url` gives readers an **Open in browser** action for the published document. Apps can publish successive builds from `onRun` and update the URL while editing. HTML alone shows the preview-unavailable notice. The editor, file switching, Run again and caller-provided preview content work on both paths.

## Rendered comparison

Chromium rendered the shadcn Sandbox and the local playground. The reference showed a rounded frame, Code and Preview switching, a second strip for file names and a highlighted editor. Canvas uses its platform Tabs and Button, its code-card corner and its editor font. Its console sits under the page, and a published example links to the external page.

| Observation | Local result |
|---|---|
| Wide layout, light and solid | At a 1440 px viewport, the 795 × 354 px frame split into equal panes. The two header baselines aligned, a single hairline separated the panes and the empty console occupied its content height. |
| Narrow layout | At 316 px of container width the switch replaced the split. Code and Preview both occupied the same 397 px frame height. At a 390 px viewport the default stage was 285 px wide and also switched views. |
| Reflow and state | The docs playground previously exchanged the stage’s Row and Column ancestors at its 904 px breakpoint. Its frame now changes direction and layout context in place. A browser regression resized from 1440 to 390 px and back, retained the edited JavaScript file and checked the selected character range after resizing. |
| Published page, dark and glass | The published example exposed Open in browser with the generated HTML present. The in-page frame uses the shared material resolver’s web design fallback. |
| Input and accessibility | A file tab selects the named editor. The hidden pane stays mounted outside the accessibility tree. Run again remounts only the preview. The console disclosure retains its state across runs. |

## Verification

- The component, document assembly, WebPreview and anatomy suites passed 49 tests. Three additional smoke cases mounted the web, iOS and Android entries.
- The Playwright regression for the edited playground passed against the local docs in Chrome. The standalone headless process could not acquire its macOS bootstrap port, so the run connected to the existing Chrome process.
- Root and docs TypeScript checks, docs navigation, skin registration, reviewed component usage, generated detail specs, material inventory and interaction registration passed. The shell delegates control feedback to CodeEditor, Tabs, Button and WebPreview, which own the corresponding audit recipes.
- Native WebView execution, VoiceOver and TalkBack remain unverified. CoreSimulatorService refused the connection and adb listed no connected device.
- The pinned Bun whole-kit gzip measurements include the component and its dependencies already present at the start of this phase.

| Build | Before | After | Increase |
|---|---:|---:|---:|
| Web | 362,601 B | 365,085 B | 2,484 B |
| iOS | 363,817 B | 366,396 B | 2,579 B |
| Android | 364,823 B | 367,739 B | 2,916 B |

## Preview

- [Web](http://localhost:8081/components/sandbox)
- [iOS](http://localhost:8790/ios?route=components/sandbox)
- [Android](http://localhost:8790/android?route=components/sandbox)
