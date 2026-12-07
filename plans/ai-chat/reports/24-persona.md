# Phase 24 · Persona

Persona and PersonaProps are implemented in the atom barrel, with AI-room docs, a motion fixture and a minor changeset. Web verification covers the five states. Native visual review, device frame-rate measurement and screen-reader listening remain open. CoreSimulatorService refused the connection, ADB listed no devices and both native preview openers reported that the app could not be opened.

## Geometry and behavior

| Item | Reference | Canvas result |
| --- | --- | --- |
| Box | Size demo at 1280 and 390 shows 32, 48, 64, 96 and 128 px squares. Default is 64 px. | The three public steps use 32, 64 and 128 px. All three were measured on the docs page. |
| Insets and structure | Edge-to-edge scene with zero border, margin and padding. Ripple and body layers sit in the same square. | Full-size scene, centered body, no border or external margin. The body uses 86% of the small box and 72% of the larger boxes. |
| Caption | The voice demo has centered 14/20 regular muted text, 20 px below the illustration. | Stacked caption follows those metrics. Inline has an 8 px gap and its own polite live region. |
| Appearance | Six designs, including Glint and the circular Opal. Choosing Opal at 128 px showed the circular body and inward rings. | One Canvas palette orb with two radial blooms. The phase defines one drawing, so neither six selectable looks nor a copy of Glint is exposed. |
| Motion | Opal in listening state ran one 24 s animation and three 2.4 s animations. State changes take 700 ms, or 1400 ms entering sleep. | Shared clocks divide 24 s. The listening example ran 11 compositor animations, including 2.4 s rings. The incoming figure fades above the opaque previous figure while the halos crossfade. |
| Reduced Motion | Each state has a distinct still. | The live browser preference stopped every animation. Listening kept two rings and thinking retained three sparks. |
| Interaction | Image with a state name. Five state buttons on the reference demo control it. | Bare Persona is a named image. A decorative Persona has no name or tab stop. The harness exercised every transition, plus palette, scheme and surface changes. |
| Responsive behavior | The illustration keeps its size as the parent narrows. | The phone docs page measured 390 px without overflow. The status example and the conversation specimen use public APIs. |

The three public steps supersede the phase's initial 28/56/112 proposal under the owner's later geometry direction. The reference’s 48 and 96 px intermediate examples are not exposed as separate style booleans. The circular art uses the existing palette, as specified in the phase. VoiceOver automatic announcements on iOS are outside the implemented live-region contract.

## Verification

- Ten focused tests passed on rendering, accessibility, lifecycle, color and geometry. All 120 tests in the combined focused, anatomy, shape and shared-fixture run passed. Platform entry smoke cases for all three skins passed. The repository TypeScript check passed before the next batch started. A later run reported incomplete parallel Attachment sources. Focused ESLint passed.
- Inspected temporary Glint samples for all five reference states, the Opal listening drawing, the Canvas fixture and the shipped docs. At 1440 px, the listening animation remained active across a 24.4-second observation. At 390 px, the light mint listening sample kept its 64 px box and three rings. The Change status button switched the chat example out of thinking and the live Reduced Motion change stopped the shipped illustration. All 14 axis tests passed after snapshot generation.
- The interruption test confirmed that at most two scenes coexist and the old scene is released. In Chromium, all ten palette/scheme combinations rendered distinct accent colors. With Reduced Motion enabled, five state changes produced zero running animations.
- Generated references, grouped release checks and the package size are tracked by the integrating run. No release was performed.

## Preview

[Web](http://localhost:8081/components/persona) · [iOS](http://localhost:8790/ios?route=components/persona) · [Android](http://localhost:8790/android?route=components/persona)
