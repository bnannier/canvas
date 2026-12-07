# Phase 35 · Artifact

Artifact frames a generated document with a fixed action header and a scrolling body. Its region and heading share the document title. Copy and app actions wait while the document streams. Close stays available. The public entry exports Artifact, ArtifactProps and ArtifactAction.

## Rendered comparison

Compared the live shadcn algorithm preview in Chrome with the Canvas panel and the measured Artifact reference. The two-line header measured 65 px high, including its bottom hairline. It has 12 px vertical and 16 px horizontal padding, with 14/20 px title and description text. The panel uses 14 px corners. Header buttons measured 28 × 28 px with 16 px glyphs and a 4 px gap. The reference’s ghost button corner measures 8 px and Canvas’s compact ghost Button measures 10 px.

The docs panel measured 795 × 320 px at a 1440 px viewport and 285 × 320 px at a 390 px viewport. Its overflowing body became a keyboard stop at both widths in light and dark, with both solid and glass selected.

## Interaction and verification

- Chrome displayed the action tooltip on hover. Copy changed to Copied and returned to Copy. The Download example updated its status, Page Down scrolled the focused document and Close returned keyboard focus to Open release notes.
- All 12 component tests passed, including explicit status announcement under a simulated iOS mechanism, empty copy text, disabled app actions, localized names, scroll focus and flush content.
- The component, anatomy, shell, detail-spec and docs-structure run passed all 90 tests. A separate final run passed all three platform skin mounts. Focused ESLint passed. The audit reader identified the disabled Button and the focusable scrollport. The AI room links to Artifact.
- Native-device layout, VoiceOver and TalkBack remain unverified. The native entry smoke tests ran on the web renderer.
- The parent measured the pinned whole-kit gzip sizes during integration. These figures precede the final header geometry and material adjustments.

| Build | Without Artifact | With Artifact | Increase |
|---|---:|---:|---:|
| Web | 378,498 B | 379,246 B | 748 B |
| iOS | 379,744 B | 380,661 B | 917 B |
| Android | 380,722 B | 381,459 B | 737 B |

## Preview

- [Artifact](http://localhost:8081/components/artifact)
- [AI room](http://localhost:8081/ai)
- [iOS](http://localhost:8790/ios?route=components/artifact)
- [Android](http://localhost:8790/android?route=components/artifact)
