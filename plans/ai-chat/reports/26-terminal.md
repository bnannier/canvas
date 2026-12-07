# Phase 26 · Terminal

Terminal displays a command, its exit status and its streaming output. It opens when output arrives during a run, keeps the latest or failed command open and preserves a reader’s choice across app updates. Empty output leaves the line as static text. The AI showcase streams six build lines alongside a failed lint command and the existing package change.

## Rendered comparison

Chrome rendered the live shadcn.io Exit code preview and the Canvas Exit code example. For the matched capture, both used the same 301 px container, command, failure state and nine lines of lint output, including the blank lines. The default is the reference’s compact log. Passing a custom prompt opts into the terminal window with the command repeated above its output.

| Item | Reference | Canvas |
| --- | --- | --- |
| Content and order | Glyph, failure title, chevron, expanded log | Same, with no extra prompt, shell label or title bar |
| Outer size | 301 × 245.5 px | 301 × 245.5 px |
| Alignment and spacing | Centered 16 px glyph, title 24 px from the leading edge, output inset 24 px | Same. The Canvas trace draws the leading rail through the space above the log |
| Log frame | 1 px hairline, 10 px radius, 10 px inset | Same. The frame sits 44 px from the top of the command row |
| Type and wrapping | 14/20 title and 12/19.5 monospace log | Same metrics. Canvas retains its own typefaces and token colours |
| Failure | Destructive status row, normal log ink and border | Same mapping. ANSI output can colour individual spans |
| Height limit | 256 px scrolling body | 254 px from the kit’s twelve compact lines and two insets |
| Motion and state | Running title and opening on first output | In two showcase cycles Chrome observed static Running, expanded Running and expanded Ran. Reduce Motion held a stable result |
| In a thread | A command appears in an assistant reply | A mounted ChatThread test confirmed that the reader’s fold survives a new output chunk |

The detail route rendered at phone, tablet and desktop widths, in light and dark with solid and glass themes. The command row measured 20 px high, with no horizontal document overflow. Space and Enter folded and reopened the output in Chrome. In the overflowing example, the log followed to 78/78 px, held at 0/156 after scrolling up and resumed at 234/234 after scrolling back.

## Verification

The focused component, pure logic and CodeBlock output run passed 23 tests. Terminal also passed anatomy registration and all three platform-entry smoke cases. Tests cover controlled and disabled disclosure, every precedence combination, whitespace output, multiline titles, custom prompts, busy state, copy payloads, cap overrides and silent material changes.

The materials and interaction inventories and docs typecheck passed. The 14-suite phase verification run had five audit checklist timeouts under Bun’s five-second default. All 45 checklist cases passed when rerun with a 30-second timeout. A later root typecheck encountered concurrent Commit and FileTree errors, and a smoke inventory run encountered the incomplete Commit export. Integrated generator freshness and repository-wide checks belong to the parent run.

Both native preview URLs returned 502. CoreSimulator was unavailable and adb listed no devices. Device geometry, screen-reader speech and hardware keyboard behavior on native remain unverified.

The parent measured these whole-kit gzip figures with Bun 1.4.0 during integration. The consolidated build covers the subsequent visual adjustment.

| Platform | Before Terminal | With Terminal | Increase |
| --- | ---: | ---: | ---: |
| Web | 368,324 B | 368,792 B | 468 B |
| iOS | 370,028 B | 370,439 B | 411 B |
| Android | 370,939 B | 371,437 B | 498 B |

## Preview · Terminal

[Web](http://localhost:8081/components/terminal) · [Exit code](http://localhost:8081/components/terminal/exitcode) · [Follow output](http://localhost:8081/components/terminal/followoutput) · [AI room](http://localhost:8081/ai) · [iOS](http://localhost:8790/ios?route=components/terminal) · [Android](http://localhost:8790/android?route=components/terminal)
