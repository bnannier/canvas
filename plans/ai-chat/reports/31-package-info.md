# Phase 31 · PackageInfo

PackageInfo displays an app-owned dependency change, its old and new version ranges, manifest dependencies and optional migration notes. The public entry exports PackageInfo, PackageInfoProps and PackageInfoItem. The AI room includes the agent output example and a detail link.

## Rendered comparison

Chrome rendered the live shadcn.io Package Info page and the local docs reference preview. The comparison used the same react-dom upgrade from 18.3.1 to 19.2.0, description and scheduler dependency. The rendered cards were constrained to equal widths. Temporary captures isolated the cards from the surrounding docs chrome for visual inspection.

| Step | Reference | Canvas observation |
|---|---|---|
| 1. Content and state | react-dom, Major, two versions, description, one dependency | Same visible content |
| 2. Order and structure | Package glyph and title, badge, versions, description, rule, caption and list | Same order. The decorative package glyph uses Canvas’s box artwork |
| 3. Outer size | 448 × 175 and 316 × 175 | Same dimensions |
| 4. Padding | 16 px on each side, 12 px vertical for compact cards | Same insets |
| 5. Gaps | 8 px between regions, 4 px above the content rule, 12 px below it | Same. Relative top positions for title, versions, description, caption and first dependency were 17, 45, 73, 118 and 142 px in both cards |
| 6. Alignment | Left-aligned name, trailing badge and version range, centered glyphs | Same alignment. At width 448 the range begins at x 380.4 in the reference and 380.6 in Canvas |
| 7. Sizes of parts | Package glyph 16 px, version and change arrows 12 px, badge 20 px tall | Same |
| 8. Type | Title 500 14/20, versions 400 and 500 14/20, description 14/20, dependencies 12/16 | Same metrics. Canvas’s typefaces change individual text widths by fractions of a pixel in the measured fixture |
| 9. Truncation and wrapping | Name truncates before badge or range | On the four rendered docs specimens, a long scoped title and a 60-character dependency name ellipsized at 316 px. The badge and range stayed within the card |
| 10. Borders and radii | 1 px hairline, 10 px frame corner, round badge | Same frame metrics |
| 11. Colour roles | Muted old version, description and dependency name, brighter new version and dependency range | Canvas uses the corresponding theme tokens. Major, minor, patch, added and removed have distinct kit tones. Light/mint and dark/violet routes rendered |
| 12. Elevation and layering | Outlined static card, no shadow | Same resting elevation. The platform Card owns the frame and the Badge owns its control material |
| 13. States | Compact examples span all five change types, 66 px high | All five rendered at 66 px high. Plus and minus identify added and removed. An upgrade uses an arrow. The card has no hover or pressed state |
| 14. Motion | Static component | Static. The AI room changes the example data as part of its showcase |
| 15. Responsive | Desktop and phone specimens | Compared at 390, 768, 1280 and 1440 px viewports. Document width stayed within the viewport |
| 16. Other platforms and surfaces | Browser reference | Web, iOS and Android entry points mounted in smoke tests. The browser showed all three platform adapters in the docs. Light/solid/mint, light/glass/mint, dark/glass/violet and dark/solid/violet rendered. Real native material, largest system font and screen-reader speech remain unverified. The native preview reported no booted iOS simulator and adb listed no Android device |
| 17. In a thread | One card per dependency change | The AI room renders the real component. The dedicated ChatMessageData.body integration awaits phase 08, which owns the slot |

**Self-check.** The initial default-density comparison would have missed the tighter change list. A second comparison used the five compact cards at 316 px. Each rendered with a 4 px column gap, 12 px vertical inset and 12/16 version text. The longest package name truncated in the same place in the two captures. Canvas retains its native colour and type roles, and its package glyph omits the reference’s carton seam.

**Accessibility.** Chromium’s accessibility tree exposed a single image named “4.21.2 to 5.1.0” per specimen. Automated tests cover the decorative arrow, RTL reversal, the translated version phrase, the named dependency list and the absence of interactive elements or live regions. Screen-reader audio was not checked.

## Verification

The component and logic suites, anatomy registration, and web, iOS and Android entry smoke cases passed. The root TypeScript check and docs skin registry check passed. The combined 16-file run passed 621 cases, with three failures from concurrent phase 05 Message work in its smoke inventory, axis registry and type roles. PackageInfo produced no findings in those checks. Final generated, release-size and repository-wide results belong to the integrated run.

Chromium also rendered the dependency update in the AI room, including the scheduler dependency and a working route link to PackageInfo.

## Preview

- [Web detail](http://localhost:8081/components/package-info)
- [Reference preview](http://localhost:8081/components/package-info/referencepreview)
- [Change types](http://localhost:8081/components/package-info/changetypes)
- [AI room](http://localhost:8081/ai)
- [iOS](http://localhost:8790/ios?route=components/package-info)
- [Android](http://localhost:8790/android?route=components/package-info)
