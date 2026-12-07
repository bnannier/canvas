# Phase 21 · ModelSelector

ModelSelector chooses the model, effort or mode for the next message. Options carry a value, label and optional group, detail, description, disabled state and decorative mark. Both selection and disclosure support controlled and uncontrolled use. ChatComposer accepts the selector through its existing tools slot. The AI room’s Conversation card links to the component.

## Reference comparison

The live shadcn.io preview at 1280 px showed the selected GPT-5 model on an 84.67 × 32 px button beside a separate effort menu. Opening it revealed four model radio items. Canvas uses the same two-control composition and single-choice behavior with the kit’s platform Dropdown. The web trigger has a chevron and the platform previews use their own outline button. The effort trigger reads “Effort: Medium”. The surrounding composer supplies the layout, and the two controls wrap when the available tool width is narrow.

Chrome exercised the live composer variant in the web, iOS and Android browser skins at viewport widths of 390 and 1280 px, in light solid and dark glass. Each of the twelve combinations opened the model menu, switched to GPT-5 mini, and restored GPT-5. All triggers measured 32 px high. Two-row menu contents measured 72, 88 and 96 px respectively. At phone width the two controls wrapped inside the composer and the anchored menu could open above its trigger. The Dropdown item-marks variant showed the selected check alongside the app’s initials. The hidden mark was excluded from the radio’s accessible name. “Actions” retained its visible accessible name on existing default triggers.

A first browser pass exposed a page-blocking backdrop beneath a read-only open specimen. The selector now preserves Dropdown’s nonblocking behavior for a controlled open value without a change handler. The regression has a focused test. Interactive controlled and uncontrolled menus still report their open changes.

## Verification

The focused selector, Dropdown, AvatarMenu, keyboard, anatomy and DOM-nesting suites passed all 86 tests. The selector mounted in all three platform smoke cases. Material and interaction registries passed, and the root TypeScript check passed. The repository state audit attributes menu-row focus and disabled rendering to Dropdown, so the ModelSelector capture recipes cover its opening and disabled trigger. Dedicated tests cover keyboard navigation, inert options and radio selection.

Whole-kit gzip estimates with Bun 1.4.0 from the integration run follow. The baseline includes the shared Dropdown changes, and the measurements preceded the read-only backdrop fix.

| Build | Before export | With ModelSelector | Increase |
| --- | ---: | ---: | ---: |
| Web | 359,974 B | 360,314 B | 340 B |
| iOS | 361,197 B | 361,535 B | 338 B |
| Android | 362,104 B | 362,438 B | 334 B |

The wider integrated checks were still changing during concurrent work. The state audit reported an AudioPlayer finding, skin inventory reported another in-progress component, and one checklist test exceeded its five-second limit. Physical-device rendering, hardware back, VoiceOver and TalkBack were not observed.

## Preview · ModelSelector

[Web](http://localhost:8081/components/model-selector) · [iOS](http://localhost:8790/ios?route=components/model-selector) · [Android](http://localhost:8790/android?route=components/model-selector)

## Preview · Dropdown item marks

[Web](http://localhost:8081/components/dropdown/itemmarks) · [iOS](http://localhost:8790/ios?route=components/dropdown/itemmarks) · [Android](http://localhost:8790/android?route=components/dropdown/itemmarks)
