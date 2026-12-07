# Phase 44 · VoiceSelector

VoiceSelector ships a searchable single-choice voice picker with optional app-owned preview controls. The chosen voice stays separate from the highlighted search result and the sample that is playing. Closing the picker requests a stop for an active sample. The component uses each platform’s Button, Icon, Popover and Command.

Command items now support stable IDs, a checked selection, and a separately focusable trailing control. Popover supports the dense material for option panels. VoiceSelector is registered in the AI room and its Voice card. The new page includes working grouped, preview, controlled, small, disabled and shortcut examples.

## Browser verification

Chrome exercised all three preview skins in the 24 combinations of 390 and 1440 px viewports, light and dark schemes, and solid and glass surfaces. Each preview button switched from Play Fable to Pause Fable without choosing it. Searching for “BRIT” and pressing Enter then selected Fable, closed the panel and returned focus to the trigger.

| Viewport | Panel | Initial focus |
| --- | --- | --- |
| 1440 px, fine pointer | 448 px anchored card for all three skins | Search voices |
| 390 px, coarse pointer | Modal sheet for all three skins | Voice panel |

Space and Enter on the preview button started and stopped the sample request while keeping the selector open. Near the bottom edge, the card flipped above the trigger with a measured 12 px gap. Escape restored trigger focus.

The Command variant changed Play Nova to Pause Nova while keeping Nova checked. The dense Popover variant opened with Sage and Nova as options. The AI room’s VoiceSelector link led to the component page. A temporary dark desktop capture showed a continuous highlight behind the name, detail and preview button.

The first scoped axe run found a button in the listbox’s accessibility children. Command now gives each web listbox group explicit ownership of its options when results include trailing controls. The preview buttons keep their DOM tab order outside the listbox. The fresh browser build had zero scoped axe violations with preview controls present. Native keeps its list and real child views. CoreSimulatorService refused the connection and ADB listed no attached devices. VoiceOver, TalkBack and on-device keyboard behavior remain unverified.

## Checks and size

Selector tests cover controlled and uncontrolled selection, search attributes and keywords, live result changes, busy previews, closure and focus. Command tests cover check marks, independent controls and keyed identity after filtering. A material test checks the dense tint and the identical solid card, and the anatomy and three platform smoke fixtures render the component.

Root and docs typechecks and the nav, skins, docs component usage, specs, API, material and interaction inventories passed. The phase’s 18-file integration run passed 857 tests and identified four failures in the shared state-recipe suite during concurrent edits. After MicSelector registration and the Button source-line assertions were updated, all 45 tests in that suite passed on rerun. The checklist and state-recipe suites used a 45-second timeout.

The parent measured this intermediate whole-kit snapshot with Bun 1.4.0. Both columns include the shared Command and Popover additions. The explicit listbox ownership correction landed after this measurement.

| Platform | Without selector export | With selector export | Difference |
| --- | ---: | ---: | ---: |
| Web | 383,547 B | 384,419 B | 872 B |
| iOS | 384,778 B | 385,836 B | 1,058 B |
| Android | 385,783 B | 386,745 B | 962 B |

## Preview

| Page | Web | iOS | Android |
| --- | --- | --- | --- |
| VoiceSelector | [Web](http://localhost:8081/components/voice-selector) | [iOS](http://localhost:8790/ios?route=components/voice-selector) | [Android](http://localhost:8790/android?route=components/voice-selector) |
| Dense Popover | [Web](http://localhost:8081/components/popover/dense) | [iOS](http://localhost:8790/ios?route=components/popover/dense) | [Android](http://localhost:8790/android?route=components/popover/dense) |
| Chosen Command row and trailing control | [Web](http://localhost:8081/components/command/chosenrowandtrailingcontrol) | [iOS](http://localhost:8790/ios?route=components/command/chosenrowandtrailingcontrol) | [Android](http://localhost:8790/android?route=components/command/chosenrowandtrailingcontrol) |
