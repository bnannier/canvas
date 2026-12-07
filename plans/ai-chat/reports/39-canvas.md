# Phase 39 · FlowEditor

FlowEditor now displays branching agent runs. A card supports a short detail and error, running or pending state. Running edges carry a shared-clock dot and pending edges use a fine dash. Entry and exit cards constrain new connections in both the toolbar and the drag path. The graph remains app-owned. Read-only graphs can show zoom and Fit controls, canvas arrows pan, Escape clears selection and the editor announces confirmed changes.

The existing Data card and component route remain available. The AI room also links to FlowEditor through a branching release-check example. The component page adds working run, entry/exit and read-only zoom examples. The change adds no package export or dependency.

## Verification

The 28 FlowEditor tests, three-entry skin smoke suite and platform-mechanism checks passed (585 tests together). Coverage includes status precedence, zero-valued detail, port and select restrictions, announced relationship names, two identical confirmed moves, refused moves, read-only zoom, keyboard pan, reduced-motion parking and decorative material counts. Root and docs typechecks, public API, material coverage, detail specs and platform-skin checks passed. The 45 audit-checklist tests passed with a 60-second per-test timeout.

Chrome 158 sampled three full cycles at zoom 0.25, 1 and 2 on the harness after keyboard panning. The dot measured 1.5, 6 and 12 CSS px and stayed within 0.64 CSS px of a point sampled on the drawn SVG line. Dragging the Design card hid the dot until release. Turning on Reduce Motion stopped the animation and parked the labelled edge dot at the quarter point. The read-only toolbar appeared only after enabling zoom controls. Both the AI workflow card and original Data card rendered, as did the three new examples at their deep links.

At 390 and 1440 px, post-hydration checks confirmed palette-specific dot colors in violet, cyan, mint, rose and amber. Light solid and dark glass examples used their respective destructive title inks. The broader 15-suite check had 364 passes and one concurrent SpeechInput corner-tracing failure.

Physical native rendering and spoken announcements remain unverified. CoreSimulator refused the connection and ADB listed no device. The native entry tests exercise their browser skins. A report of live-region text changes does not establish how an actual screen reader speaks them.

## Bundle size

The parent measured all three complete-kit bundles using Bun 1.4.0, substituting the original and updated FlowEditor into the same package.

| Platform | Before | After | Increase |
| --- | ---: | ---: | ---: |
| Web | 382,194 B | 383,547 B | 1,353 B |
| iOS | 383,222 B | 384,778 B | 1,556 B |
| Android | 384,152 B | 385,783 B | 1,631 B |

## Preview

- [Web](http://localhost:8081/components/flow-editor)
- [iOS](http://localhost:8790/ios?route=components/flow-editor)
- [Android](http://localhost:8790/android?route=components/flow-editor)
