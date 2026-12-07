# Phase 01 Trace review, 2026-12-06

A reader who manually opened a live disclosure and then touched its contents could receive two identical `onOpenChange(true)` callbacks. The header now records that the reader has chosen. A regression exercise covers opening, touching the output and finishing a subsequent run. All 36 focused Trace, link, disclosure and geometry tests pass. Seven Trace anatomy and web/iOS/Android skin-mount checks also pass. The contrast audit reproduced the known shortfalls across all five palettes for pending ink and the running trough, plus the error ink on the light page background (4.385:1).

## Browser results

The bounded pnpm example now uses the reference’s check, alert and globe glyphs and the two external source links. Internal links use the right chevron. Compact output wraps inside the panel. In the paired 1280 px measurement, both code frames were 356 × 61 px with 24 px clearance above, 10 px corners and 12/19.5 px type. At 390 px the frames were 273 and 277 px wide respectively, both 80.5 px tall, with no horizontal overflow. The Canvas docs rail and examples grid supply different bounds across breakpoints. At 1440 px Canvas supplied 332.83 px to the list while the reference supplied 384 px. This adds one line of output. At 390 px both open lists measured 240.5 px tall, and the Canvas error title truncated.

The [motion log](../../../tools/native/liquid-motion.md#shadcn-trace) records the reference, browser harness and shipped component route. At 390 px in the settled harness, short and long running titles remained synchronized over 4.35 s with no fixture commits. Live Reduced Motion stopped the pulse. At 1280 px in light solid, the component list measured 384 × 221 px open and 384 × 132 px closed. On the AI section at 1440 px, the install, build and test steps each became busy and expanded in sequence, with one title pulse apiece. The 1440 px component route exposed the 200 ms height and 150 ms chevron transitions and returned to its original size after reopening.

## Outstanding verification

The running treatment remains the phase’s temporary 1.4 s pulse. The reference renders a static muted title. Native focus restoration, native text scaling, right-to-left rendering and native motion remain unverified. CoreSimulator refused the service connection and ADB listed no attached devices. A read-only Android emulator launch using the installed API 37 system image exited with code 132 before a device registered. Browser observations and the platform entry tests do not establish device parity. The current workspace includes other phases in progress, so whole-kit size and generated outputs must be checked on the integrated revision.

## Preview

[Web](http://localhost:8081/components/trace) · [iOS](http://localhost:8790/ios?route=components/trace) · [Android](http://localhost:8790/android?route=components/trace)
