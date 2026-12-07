# Phase 45 · SpeechInput

SpeechInput adds a round dictation button to the kit and the Voice card in the AI room. An app provides the recognizer, permission request and destination for final phrases. A shared internal string table supplies MicSelector with the same permission language. The docs include browser and native wiring listings and a working composer example.

## Browser review

Chrome 158 rendered the component, composer and motion fixture. Enter and Space stopped and restarted recording in the simulated examples. After Stop in the composer, the editable draft contained “Let's review the plan.” The ring had 7 px of clearance below the 32 px button before the composer well clipped its final 3 px of travel.

| Surface | Observations |
| --- | --- |
| Harness, dark solid violet | The 28, 32 and 40 px buttons centered the 13 px stop square. The three layers dropped out together when Reduce Motion switched on. The button kept its name and size. |
| Shipped Listening variant | At 1440 px, dark solid violet and light glass mint each ran for three cycles. At 390 px, light solid violet and dark glass mint did the same without horizontal page overflow. Each disc reached 52 px around the stationary 32 px button and faded to zero. Stop removed all three and Space restarted them. |
| Processing | Chrome natively disables and blurs a regular loading Button. SpeechInput uses a scoped internal Button setting to retain focus during transcription. On the updated build, the stop action changed the same focused HTML button to Transcribing, set its busy state, and ignored a second Space. |
| Blocked and unavailable | The blocked control kept its retry action and explanatory name. The unavailable control exposed its reason and disabled state. |
| Visual reference | The hand-off timeline and shipped examples were captured over three cycles. The external shadcn.io listening reference was captured for 7.7 s with a simulated recognizer. Independent review found the centered, legible stop glyph and expanding, fading rings in the light sequence and the 28 px fixture. The first four dark crops showed the same alignment. Later dark crops missed the button during layout, so full dark cycle continuity has compositor measurements only. |

The iOS simulator service refused the connection and the Android device list was empty. Native rendering, native press feedback, VoiceOver and TalkBack remain unverified. Browser examples simulate the app’s callbacks without recording a microphone.

## Verification

All 12 dedicated tests passed. They cover callback order and suppression, state precedence, controlled and uncontrolled use, names, focus, size mapping, destructive styling, ring timing, channel cleanup and Reduced Motion. The 93 shape checks, 45 state-recipe checks and 45 audit checklist checks passed. The slow audit checks were rerun with a longer test timeout. The kit and docs typechecks, skin and navigation checks, docs component rules, API, materials, interactions and detail-spec checks passed. The public-API snapshot, docs generation and final integrated budgets were coordinated centrally.

The parent measured the following intermediate Bun 1.4.0 whole-kit gzip sizes before the processing focus correction. The final verification uses the integrated build.

| Platform | Before | With SpeechInput | Increase |
| --- | ---: | ---: | ---: |
| Web | 384,424 B | 385,566 B | 1,142 B |
| iOS | 385,840 B | 386,911 B | 1,071 B |
| Android | 386,746 B | 387,817 B | 1,071 B |

## Preview

- [SpeechInput](http://localhost:8081/components/speech-input)
- [Listening](http://localhost:8081/components/speech-input/listening)
- [In the composer](http://localhost:8081/components/speech-input/inthecomposer)
- [Motion fixture](http://localhost:8081/testing/speech-input)
- [iOS preview](http://localhost:8790/ios?route=components/speech-input)
- [Android preview](http://localhost:8790/android?route=components/speech-input)
