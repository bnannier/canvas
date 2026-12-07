# Phase 20 · Suggestions

`Suggestions` and `Suggestion` expose a scrolling or wrapping list of prompt actions. Each press delivers the visible text and its original event. The list and individual prompts can be disabled. Empty lists and empty fragments render nothing. The public types are `SuggestionsProps` and `SuggestionProps`.

`Chip suggestion` supplies the action semantics and prompt geometry. The web and iOS skins use the hand-off pill. The Android entry uses its Material 3 chip with an 8 dp gap between prompts and an optional 18 dp leading icon. Selectable chips retain their toggle geometry and semantics. The Chat template and AI room conversation card now use Suggestions.

## Browser review

In Chrome the vendored Templates Chat chip measured 30 px high, with 12 px sides, 500-weight 12 px text, transparent fill and a 1 px outline. The gap measured 6 px. In light mode the reference hover fill measured rgb(241, 241, 246) with rgb(17, 17, 24) ink. Canvas matched the pill geometry, outline and solid hover treatment. On dark glass the Canvas hover used its 9% foreground tint. The separate Chip example and the two follow-up prompts in the AI room rendered. Enter selected “Draft a reply” and displayed that exact text.

At a 390 px viewport the page had no horizontal overflow. A 301 px list held 513 px of chips. Tabbing through them moved the list from offset 0 to 111 to 212 px. The visible fades went from trailing only, to both, to leading only. The 192 px plain example scrolled 385 px of content without fades. The wrapping and trailing examples used the same 301 px width, and the trailing row aligned at the end. Toggling “Reply in progress” restored the disabled chips. In the Chat template Space sent a prompt, every chip became disabled during the simulated reply, and the chips re-enabled afterward.

The native openers both returned HTTP 502. No iOS simulator was booted and adb found no Android emulator. Device rendering, native touch and VoiceOver/TalkBack speech remain unverified. The row inherits RTL positioning from the shared scroller. Its RTL rendering was not separately observed.

## Verification

310 tests passed across the component, Chip, ChipGroup, accessibility states, anatomy, scroller, glass controls, platform references, sizing, type floors, shell seams and touch-target suites. The iOS and Android entry smoke tests mounted Suggestions and Suggestion. The state auditor assigns hover, focus and press to the Chip that implements those interactions. Suggestions registers its own disabled gate, and browser and unit checks exercise chip keyboard activation and hover. The last kit and docs typecheck runs reported only a concurrent CodeEditor diagnostic. The parent session owns final combined generated references and checks.

The parent measured these whole-kit gzip byte counts in a pinned Bun 1.4.0 same-build comparison, toggling the Suggestions export.

| Target | Without | With | Increase |
| --- | ---: | ---: | ---: |
| Web | 357,453 | 357,870 | 417 |
| iOS | 358,425 | 358,783 | 358 |
| Android | 359,292 | 359,688 | 396 |

## Preview

Suggestions · [Web](http://localhost:8081/components/suggestions) · [iOS](http://localhost:8790/ios?route=components/suggestions) · [Android](http://localhost:8790/android?route=components/suggestions)

Chip suggestion · [Web](http://localhost:8081/components/chip/suggestion) · [iOS](http://localhost:8790/ios?route=components/chip/suggestion) · [Android](http://localhost:8790/android?route=components/chip/suggestion)
