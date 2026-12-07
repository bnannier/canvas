# Phase 25 · OpenInChat

OpenInChat opens a prompt in ChatGPT, Claude, T3 Chat, Scira, v0 or Cursor. Apps can supply their own destinations, labels, groups and marks. The optional copy command writes the prompt while keeping the menu and keyboard focus in place. The AI room links to the component from Conversation.

Dropdown now supports external link items. Its platform menu draws a trailing arrow, includes “opens in the browser” in the accessible name, and calls the selection handler before opening the URL. Ordinary link items retain their behavior. The URL builder preserves existing parameters and fragments and skips the prompt parameter when the supplied text is blank.

## Browser review

The live shadcn.io menu showed six named links with hidden new-tab notes. Its ChatGPT anchor added `hints=search`. Canvas uses the phase's prompt-only ChatGPT address and the specified order with Cursor last. Chrome opened the default Claude row with Space in a separate tab, with a null opener and the encoded prompt in its address. That navigation test intercepted the destination response to isolate tab behavior.

A separate check visited each provider with the same short test prompt. ChatGPT and v0 displayed it in their input. Claude presented cookie settings. Cursor displayed its handoff to the installed app. T3 Chat and Scira showed no confirmed prefilled input in the signed-out session.

At 390 and 1280 px, each web, iOS and Android browser preview copied the prompt in both light/solid and dark/glass. Enter on Copy prompt wrote the expected text, focus remained on Copied, and Escape closed the menu. Row heights measured 36, 44 and 48 px across the three previews. The grouped example showed Chat and Code headings. The Claude row contained two accessibility-hidden elements for the mark and trailing arrow. The Dropdown external-links variant opened with both documentation destinations.

Native previews returned HTTP 502, the simulator service was unavailable, and adb listed no devices. Device link handling, hardware back, VoiceOver and TalkBack remain unverified.

## Verification

The seven focused OpenInChat tests cover the six provider URLs, empty prompts, query parameters, fragments, groups, accessibility names, hidden decorations, callback order, disabled items, both disclosure modes, and the copy timer. The corresponding Dropdown regression covers modifier clicks, disabled links and callback order. The shared audit attributes menu-row focus to Dropdown, so OpenInChat supplies the open and disabled-trigger recipes. All 45 state-recipe tests passed.

The full phase verification run passed all 859 tests across 23 suites. The kit and docs TypeScript checks, API, materials, interactions, component usage, skin coverage, navigation and v4 specs checks passed. Central generator freshness checks belong to the integration run.

The integrated build measured these whole-kit gzip figures with Bun 1.4.0.

| Platform | Before | After | Increase |
| --- | ---: | ---: | ---: |
| Web | 367,620 B | 368,344 B | 724 B |
| iOS | 369,410 B | 370,019 B | 609 B |
| Android | 370,331 B | 370,950 B | 619 B |

## Preview · OpenInChat

[Web](http://localhost:8081/components/open-in-chat) · [iOS](http://localhost:8790/ios?route=components/open-in-chat) · [Android](http://localhost:8790/android?route=components/open-in-chat)

## Preview · Dropdown external links

[Web](http://localhost:8081/components/dropdown/externallinks) · [iOS](http://localhost:8790/ios?route=components/dropdown/externallinks) · [Android](http://localhost:8790/android?route=components/dropdown/externallinks)
