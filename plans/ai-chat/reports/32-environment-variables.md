# Phase 32 · EnvironmentVariables

EnvironmentVariables hands over project settings with one reveal switch, per-row required badges and optional copy buttons. Copy works while masked, supports value, name and quoted shell export, and accepts a per-item override. The public API includes EnvironmentVariablesProps and EnvironmentVariablesItem. The generated detail page and the AI room use the kit implementation.

## Rendered comparison

Chrome rendered the live reference and the local docs. The three-row example uses OPENAI_API_KEY, DATABASE_URL and DEBUG with authored demonstration values. The reference and Canvas web cards both measured 512 × 193 px at desktop and 305 × 193 px in a matched phone comparison.

| Checked | Observed |
|---|---|
| Content and order | Heading and eye toggle, then three rows. First two names have Required badges. Each row ends with a copy glyph. |
| Frame and spacing | The 10 px frame, 1 px rules, 16 px horizontal and 12 px vertical insets, 8 px within groups and 16 px between groups reproduce the reference. |
| Type and controls | Title 500 14/20, variable names 500 14/20 mono, values 400 14/20 mono. The web reveal track is 24 × 14, the eye is 14, the badge is 20 high, and the copy glyph is 12 within a 24 px button. Canvas uses its own fonts, inks, focus ring and materials. |
| Mask | Canvas always renders eight bullets. The reference renders up to twenty and discloses short value lengths. The mask has a single accessible name, “Hidden”. |
| Phone layout | The first comparison exposed name truncation before the mask in the Canvas card. After adjusting flex allocation, OPENAI_API_KEY and DATABASE_URL remained readable at 305 px. A 40-character name and 120-character value stress check in a 279 px row produced no horizontal overflow and retained 16 px after the copy control. |
| Platforms and appearances | Browser-rendered Web, iOS and Android adapters at 390 and 1440 px, light and dark, solid and glass. Each had three accessible masks. The iOS and Android switch parts add 11 and 12 px to the web card’s height. |
| Keyboard and interaction | Enter revealed and Space hid the values. Tab focused the first variable’s copy control. The controlled example hid the values after five seconds. Browser accessibility inspection exposed the level-three heading and named list, and copying two rows produced independent feedback. With both clipboard write paths refused, the AI room button read “Copy failed”. |
| Direction | An RTL document placed the name group on the right. Both groups retained computed LTR direction. |
| Motion and composition | The switch moves its thumb. Reveal swaps the value text in place. The AI room renders the real component with deployment data. |

Native device rendering, largest accessibility font size and screen-reader speech remain unverified. The simulator service was unavailable and adb listed no connected device.

## Verification

The component, logic and clipboard run passed all 19 tests. The web and native-adapter smoke cases and seven-part anatomy case passed. Root and docs TypeScript checks passed, along with skin, navigation, material, interaction and state-recipe checks. The axes rerun passed all 14 tests, and the docs usage audit reported zero violations. The parent owns the final integrated checks.

The parent’s first pinned Bun 1.4.0 whole-kit gzip measurement recorded web 374,583 → 375,788 bytes, iOS 376,079 → 377,121 bytes and Android 377,084 → 378,169 bytes. This measurement preceded the phone flex adjustment. Final package budgets are tracked in the integrated build.

## Preview

- [Web detail](http://localhost:8081/components/environment-variables)
- [Controlled example](http://localhost:8081/components/environment-variables/controlled)
- [AI room](http://localhost:8081/ai)
- [iOS preview](http://localhost:8790/ios?route=components/environment-variables)
- [Android preview](http://localhost:8790/android?route=components/environment-variables)
