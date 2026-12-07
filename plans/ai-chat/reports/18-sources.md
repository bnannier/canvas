# Phase 18 · Sources

`Sources` renders one disclosure beneath a reply. Its title counts the supplied pages, including repeats. Each row uses the trimmed page title or its host and can show an app-supplied mark. An empty array renders nothing. A blank address leaves a static row and produces one development warning. The public types are `SourcesItem` and `SourcesProps`. The internal `urlHost` accepts bracketed IPv6 and scheme-free addresses and strips credentials, ports and a leading www.

The component uses the existing Trace disclosure, list semantics, touch targets and external links. Web anchors have a new-tab target and suppress the referrer. Trace delegates native external links to Linking. The app can observe an ordinary press through `onPressItem(index, event)`. The docs include controlled and translated examples, an example with an internal route, and guidance on removing repeated addresses and waiting for a reply to finish.

## Browser review

The live shadcn example showed “Used 3 sources” expanded. Its recorded measurements at 390 and 1280 px show a 20 px trigger, with the first link inset 24 px and starting 28 px below the trigger. Canvas matched those three measurements at 390 and 1440 px in all four light/dark and solid/glass combinations. Neither width overflowed. The globe, chevron, indent rule and link arrows were visible at both widths.

In Chrome, Space folded the list, Enter reopened it, Tab focused the first source and Enter opened the Server Components reference in a new tab at each width. On the AI room’s agent trace card the count opened onto “React reference” and “typescriptlang.org”. A five-source fixture inside a Card and three nested disclosures retained all links and its decorative mark at 390 px. A 591 px title truncated into 192 px with its arrow visible. In right-to-left layout the rule and indentation moved to the right and arrows followed the text on its left.

Both native preview openers returned HTTP 502. Device rendering, largest system font size, native browser launches and VoiceOver/TalkBack speech were unverified.

## Verification

The 16 Sources and host tests passed. They cover empty and duplicate input, naming, roles, folding, controlled and disabled disclosure, modifier clicks, press event order, invalid links and equality of solid/glass markup. The smoke suite mounted Sources on all three entries, and the anatomy test found Line, Leading, Title, Indicator and Content. The kit and docs type checks, public API, materials, interactions, navigation, skin registry, docs component usage and detail-spec checks passed. Concurrent work on WebPreview, Transcription, InlineCitation and Popover accounted for failures in the broader smoke and state-recipe runs. The parent session owns final repository checks and generated references.

The parent’s pinned Bun 1.4.0 measurement produced the following whole-kit gzip sizes in bytes.

| Target | Before | With Sources | Increase |
| --- | ---: | ---: | ---: |
| Web | 350,384 | 350,763 | 379 |
| iOS | 351,082 | 351,559 | 477 |
| Android | 352,208 | 352,668 | 460 |

## Preview

[Web](http://localhost:8081/components/sources) · [iOS](http://localhost:8790/ios?route=components/sources) · [Android](http://localhost:8790/android?route=components/sources)
