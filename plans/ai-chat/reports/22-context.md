# Phase 22 · ContextMeter

ContextMeter puts the current share of a model’s context window in the composer's tools row. Its breakdown shows the actual token counts, even beyond the limit. The button, progress value and accessible name derive from the same percentage. Values strictly inside the window stay between 1% and 99%. Apps supply the latest step’s usage, warning threshold, full state and any advice or action.

## Reference and interaction

The live shadcn.io preview showed “8% context” and a breakdown of 10.7k / 128k, including 8.4k input, 2.2k output and 980 reasoning. Canvas preserves that accounting and uses the platform Button, Popover and Progress. Its warning state keeps a short visible label and adds the warning to the accessible name. Readers can inspect the breakdown by touch as well as by keyboard or mouse.

At 1440 px, Chrome opened the live composer meters for the web, iOS and Android skins in light solid and dark glass. Their controls measured 93 × 32, 91.8 × 32 and 94 × 32 px respectively. The 1%, 8%, 92% and 100% examples reflected the expected usage and state. A pointer could cross from the default control to the panel, and leaving dismissed the preview. At 390 px, a tap opened a bottom sheet for each skin in both light solid and dark glass, and Escape dismissed it. The three controls kept their desktop sizes. These checks used browser skins. Native keyboard placement, maximum system text size, VoiceOver and TalkBack remain unverified.

The component page includes six variants and a live composer. The AI room links it from Conversation. The separate Chat composer-tools example combines the meter with a mode menu. At the bottom of the desktop viewport, focusing its meter opened the breakdown above the control with all three rows visible. Escape restored focus to the meter.

## Verification

The focused component and logic suites passed all 14 cases. They cover rounding, names and values, controlled disclosure, focus restoration, press, hover retention, disabled behavior, ordered and nested rows, custom formatting and composer control order. The wider component, chart, shell, platform, touch and anatomy suites passed all 754 cases. Root typechecking, docs component usage, platform skins, navigation, materials and interaction inventory passed. The state audit recognizes the meter's disabled and open recipes. All 14 axes tests passed after the shared snapshot was refreshed. Shared state-recipe checks also reported concurrent CodeEditor and Dropdown audit findings during this work.

The Bun bundle metadata for importing ContextMeter included only the pure chart-math module from the charts directory. The integration measurement used Bun 1.4.0 and varied only the ContextMeter public export.

| Whole-kit gzip | Before export | With ContextMeter | Increase |
| --- | ---: | ---: | ---: |
| Web | 365,274 B | 366,083 B | 809 B |
| iOS | 366,700 B | 367,990 B | 1,290 B |
| Android | 367,998 B | 369,048 B | 1,050 B |

## Preview · ContextMeter

[Web](http://localhost:8081/components/context-meter) · [iOS](http://localhost:8790/ios?route=components/context-meter) · [Android](http://localhost:8790/android?route=components/context-meter)
