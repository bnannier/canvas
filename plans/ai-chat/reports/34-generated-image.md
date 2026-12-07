# Phase 34 · GeneratedImage

GeneratedImage reserves space for a generated picture and accepts base64, bytes, a URI or a bundled asset. The parent supplies the width. Running and error states, including a failed decode, keep the same frame. A replacement source retries. The AI room’s Agent output card links to the component. The detail page covers the loading state, custom words, reveal, failure, aspect ratio and letterboxing.

## Rendered comparison

Chrome 158 rendered the shadcn.io Generated Image states, the local docs and the local motion fixture. The comparison used temporary captures outside Git. The component uses the reference’s borderless 10 px clipped corners, 20 px glyph, 8 px gap, 16 px inset and 12/16 medium caption. The earlier phase draft specified a larger corner and text, a hairline and a text-only placeholder. The measured reference and the later visual authority called for the geometry and glyph used here.

| Check | Observation |
| --- | --- |
| Frame and alignment | The fixture measured 256 × 256 at 390, 768 and 1280 px with no horizontal page overflow. The reference’s 256 px square and 256 × 144 widescreen examples keep the same ratio across faces. The docs render the picture at those dimensions under the corresponding parent. |
| Caption and ink | The reference’s small, centered icon sits above its caption. The Canvas glyph measured 20 × 20 and its caption 16 px high. Canvas retains the kit typeface and palette. The error glyph and caption use the destructive treatment. |
| Motion | The loading words use the shared running-text pulse. The reference’s traveling sweep is omitted under the AI family motion decision. In the light solid mint fixture, the fade produced 89 intermediate opacity samples across 345 ms. The dark glass shipped Reveal example also produced 89 samples across 345 ms, with waiting, fading and settled frames in a 7.3 s observation. The authored duration is 350 ms. |
| Failure and recovery | Generating, Show image and Show error worked on the fixture. The completed face exposed one named image and removed the progressbar. The unit suite also drives a real React Native Web image-loader failure and replacement. |
| Input and accessibility | The component has no actions or tab stops. The busy progressbar carries the visible message, the root uses a polite live region and a decorative image has empty alt text. The tests simulate iOS announcements on success and failure, check that a decorative result stays silent and exercise the Reduced Motion load path. Screen-reader speech and physical iOS/Android rendering were not observed. |

## Verification

The five-suite run passed 606 cases covering GeneratedImage, all three entry-point mounts, anatomy, glyphs and shared-shell rules. The component suite covers byte padding, source and status precedence, fit, live semantics, fade gating, image errors, replacement, material composition, and the 4.5:1 running-caption floor for all ten palette/scheme pairs.

The first concurrent broad run had 861 passes and seven failures. The reported findings involved the SandboxRun shape registration, Artifact and AgentCard interaction recipes, and audit-checklist test timeouts. No finding named GeneratedImage. Repository-wide verification and generated output are tracked in the integrated run.

The Bun 1.4.0 export-only measurements for this phase were:

| Platform | Before, gzip bytes | After, gzip bytes | Change |
| --- | ---: | ---: | ---: |
| Web | 376,887 | 378,182 | +1,295 |
| iOS | 378,143 | 379,436 | +1,293 |
| Android | 379,258 | 380,500 | +1,242 |

## Preview

- [Web](http://localhost:8081/components/generated-image)
- [Reveal](http://localhost:8081/components/generated-image/reveal)
- [Motion fixture](http://localhost:8081/testing/generated-image)
- [AI room](http://localhost:8081/ai)
- [iOS](http://localhost:8790/ios?route=components/generated-image)
- [Android](http://localhost:8790/android?route=components/generated-image)
