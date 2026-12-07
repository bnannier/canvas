# Phase 46 · MicSelector

MicSelector opens a searchable list of the audio inputs supplied by the app. It reports the selected device ID, preserves the choice across unplugging and reconnecting, and can display a decorative input-level indicator. The app owns permission requests, discovery and recording. The picker uses each platform's Button, Popover, Command, Icon and Progress.

The component is available from the package root with its MicSelectorProps and MicSelectorDevice types. Its reference page includes interactive permission and refusal examples, a browser device-listing example and recording cleanup. The Voice card in the AI room links to the page.

## Verification

All 16 dedicated tests passed, including USB search, open-list replacement, focus, retry, pending and unsupported states, sizing and unplugging. Root typechecking and all 45 state-recipe tests passed. The 16-file focused suite had eight five-second timeouts in the audit checklist tests. Running that checklist suite with a 60-second allowance passed all 45 tests.

Chrome exercised the web, iOS and Android preview rows at 1440 and 390 CSS pixels in light and dark schemes with solid and glass surfaces. All 24 combinations selected the filtered microphone and restored trigger focus. Each narrow desktop trigger opened a 256 px card with search focused. Each phone preview opened a modal sheet with focus on the panel. The permission and retry rows both updated in place. With the final build, clicking the permission row replaced it with the newly named input and restored focus to “Search microphones” in Chrome. The measured web level rail and trigger were each 210.8 px wide, and the level rail was hidden from the accessibility tree. The AI room link opened the component route.

Native VoiceOver and TalkBack, live physical microphone hot-plugging, actual capture permission prompts and continuously varying hardware levels were not verified. The three native-styled views above were inspected through React Native Web.

## Size

Final whole-kit gzip measurements used Bun 1.4.0. Named imports and CSS also met their budgets.

| Platform | Before MicSelector | With MicSelector | Added |
| --- | ---: | ---: | ---: |
| Web | 385,801 B | 386,970 B | 1,169 B |
| iOS | 387,221 B | 388,339 B | 1,118 B |
| Android | 388,056 B | 389,415 B | 1,359 B |

## Preview

- [Web](http://localhost:8081/components/mic-selector)
- [iOS](http://localhost:8790/ios?route=components/mic-selector)
- [Android](http://localhost:8790/android?route=components/mic-selector)
