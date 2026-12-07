# Phase 38 · CodeEditor

CodeEditor is a public molecule for editing snippets and small files. The field supports controlled and uncontrolled values, syntax colours, selectable read-only text, an optional copy action and numbered lines. Sandbox uses the flush editor with platform-specific Button parts. The code-input surface stays package-internal.

## Rendered comparison

Compared the live shadcn Counter.tsx preview against the Canvas reference example in Chrome. Both cards are 286 px tall for eleven lines. Both have a 40 px header, 14 px frame corners, 10 px window marks spaced 6 px apart, 12 px horizontal header padding and 16 × 12 px body insets. The code uses 13 px monospace on a 20 px line. Canvas keeps its theme palette, registered faces and syntax grammar. The Canvas copy button is 28 × 28 px with a 12 px glyph. The reference button is 24 × 24 px.

At 1280 px the rendered docs example supplied a 447 px container. At 390 px it supplied 301 px. The editor filled both and scrolled long lines horizontally in the narrow example. Checked light and dark with solid and glass selected. Web follows the kit’s in-page content-material rules. No screenshot is retained in Git.

## Editing checks

- Chromium placed the input and highlighted rows at the same origin and width. A 120-character line expanded the horizontal scroll content, and editing at the end moved the enclosing scrollport. Wrapping the line at 237 px produced four visual lines in an 80 px field with a single gutter number.
- The eight-row capped viewport was 184 px high, including its vertical padding. Testing 200 lines exposed a subpixel gutter-width issue that initially wrapped three-digit numbers. After the fix the 200th row began at 3980 px, the content was 4024 px with padding, and editing at the end kept the caret inside the visible range.
- Verified Tab indentation, Enter indentation after an opening brace, Escape followed by Tab moving focus out, and copying the edited file to the system clipboard. Chromium’s undo command did not reverse the programmatic Tab insertion in this check.
- The native implementation draws attributed text in the editable field. Device caret stability, smart punctuation, input-method composition, hardware keyboard behavior, screen readers, gutter alignment and the Android highlight performance threshold remain unobserved. CoreSimulator was unavailable, and adb listed no device. Firefox and Playwright WebKit aborted at startup. Native-entry smoke checks exercise the React Native Web render path.

## Verification and size

All 12 component and editing-rule tests passed, including the three-digit gutter regression. The three platform entry mounts and anatomy test passed. The docs library, showcase and detail-presentation suites passed. The checklist suite passed with its timeout increased to 30 seconds. The state-recipe audit recognized the editor’s focused and disabled field without an exemption. The Button owns its pressed appearance. Kit and tooling TypeScript checks and focused ESLint passed.

Parent-measured, pinned whole-kit gzip figures taken before the final browser adjustments and before adding Sandbox were as follows.

| Build | Without CodeEditor | With CodeEditor | Increase |
|---|---:|---:|---:|
| Web | 360,314 B | 362,601 B | 2,287 B |
| iOS | 361,535 B | 363,817 B | 2,282 B |
| Android | 362,438 B | 364,823 B | 2,385 B |

## Preview

- [CodeEditor](http://localhost:8081/components/code-editor)
- [Reference preview](http://localhost:8081/components/code-editor/referencepreview)
- [Capped height](http://localhost:8081/components/code-editor/cappedheight)
- [AI room](http://localhost:8081/ai)
- [iOS](http://localhost:8790/ios?route=components/code-editor)
- [Android](http://localhost:8790/android?route=components/code-editor)
