# Phase 19 · InlineCitation

InlineCitation ties a source page to a claim. Place the chip after its paragraph, optionally in a wrapping Row. Where a pointer can hover, the chip is the page's link and focus or hover previews the title and description. On touch, the chip is a button and the card contains the link. A supplied mark is decorative. An ordinary link press calls the app's handler before opening the browser and modifier clicks keep their browser behavior.

Popover now accepts an element trigger and an `opensOnHover` option. The pointer waits 150 ms to open the preview and has 100 ms to cross into the card. The card tracks focus and pointer position independently. Keyboard focus stays on a preview's trigger until the reader moves it. Pressed-open cards retain the existing focus and phone sheet behavior. A controlled open specimen with no change handler stays pinned, leaving the rest of the docs interactive.

## Browser review

At 1440 px and at 390 px with touch emulation, the source chip measured 73.7 × 26 px. Chrome rendered a 280 px anchored card on desktop and a bottom sheet with one host link on the phone viewport. The same geometry held in light and dark, solid and glass. The page stayed within the viewport in all eight combinations. In dark glass, the desktop preview sat under the chip with its focus ring visible. The mobile sheet dimmed the page behind a legible title, description and host link. The measured shadcn reference used a 24 px chip in the text run. Canvas uses its own 26 px Chip after the paragraph.

A desktop pointer could cross from the chip onto the preview, then leave to dismiss it. Keyboard focus reopened the preview and Escape closed it with focus on the chip. Inside a scrolling Dialog containing ten citations, the first Escape closed the focused citation preview and the second closed the Dialog. Both Popover variant routes opened using keyboard focus on desktop and taps in phone emulation. The iOS and Android preview openers returned HTTP 502. Native-device appearances, browser launches, largest system font and spoken VoiceOver and TalkBack output remain unverified.

## Verification

The focused citation, hover, Popover, pointer, anchored-overlay, sheet, Escape and anatomy suites passed 119 tests. The three platform builds mounted and the anatomy test found Trigger, Panel, Title and Description. The kit and docs type checks, docs component usage, public API, material, interaction and navigation checks passed. The parent session owns final repository-wide generation and checks across concurrent phases.

The parent's pinned Bun 1.4.0 build isolated the InlineCitation exports against a baseline already containing the shared Popover changes. Whole-kit gzip sizes are in bytes.

| Target | Baseline | With exports | Increase |
| --- | ---: | ---: | ---: |
| Web | 355,462 | 355,878 | 416 |
| iOS | 356,688 | 357,103 | 415 |
| Android | 357,613 | 358,012 | 399 |

## Preview

**InlineCitation** · [Web](http://localhost:8081/components/inline-citation) · [iOS](http://localhost:8790/ios?route=components/inline-citation) · [Android](http://localhost:8790/android?route=components/inline-citation)

**Popover on hover** · [Web](http://localhost:8081/components/popover/onhover) · [iOS](http://localhost:8790/ios?route=components/popover/onhover) · [Android](http://localhost:8790/android?route=components/popover/onhover)

**Popover element trigger** · [Web](http://localhost:8081/components/popover/elementtrigger) · [iOS](http://localhost:8790/ios?route=components/popover/elementtrigger) · [Android](http://localhost:8790/android?route=components/popover/elementtrigger)
