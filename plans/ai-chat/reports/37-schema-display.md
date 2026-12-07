# Phase 37 · SchemaDisplay

SchemaDisplay documents an endpoint with its method, marked path parameters, optional description, expandable parameters and body fields, and a copyable example. The public API includes SchemaDisplayProps and SchemaDisplayItem. The AI room lists SchemaDisplay between AgentCard and CodeEditor, and the agent-output showcase links the new detail page. A minor changeset covers the addition.

## Geometry and behavior

The measured reference supplies the 44 px web header and section rows, 12 × 16 px insets, leading disclosure chevrons, trailing parameter count and 16 px nesting step. Canvas supplies the platform Card, status colours, typefaces, Badge, CodeBlock and material. Object and array rows open independently. The first two levels start expanded. Closing a parent removes its descendants from the accessibility tree. Descriptions remain outside the buttons.

## Verification

All 13 focused tests passed, including required-label localization, method mapping, nested array naming, depth and disclosure state, path highlighting, reduced motion and solid appearance. The three platform-entry smoke cases, anatomy, shape and touch-target checks passed. The state recipes and checklist audit passed. Kit TypeScript, navigation, platform skins, docs component usage and materials checks passed. Concurrent integration checks reported independent issues in FlowEditor, VoiceSelector and SpeechInput during their implementation.

Chromium on port 9222 loaded the detail page from port 8081. Its light solid playground measured a 44 px header and 44 px Parameters row for all three platform previews. Click closed the section and Space reopened it in each preview. At 375 px the dark glass page fit the viewport. A 140-character unbroken path segment followed by two path parameters stayed within the 268 px header in a right-to-left document. The methods example showed GET in the success ink, POST in info, PUT and PATCH in warning and DELETE in error. The example copied the complete JSON payload. The AI room contained the SchemaDisplay link. Native device rendering and screen-reader behavior were not observed.

## Whole-kit gzip

Isolated Bun 1.4.0 builds measured the following bytes.

| Build | Without SchemaDisplay | With SchemaDisplay | Increase |
|---|---:|---:|---:|
| Web | 382,832 | 384,424 | 1,592 |
| iOS | 383,943 | 385,840 | 1,897 |
| Android | 384,984 | 386,746 | 1,762 |

## Preview

- [Web](http://localhost:8081/components/schema-display)
- [iOS](http://localhost:8790/ios?route=components/schema-display)
- [Android](http://localhost:8790/android?route=components/schema-display)
