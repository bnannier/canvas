# Measured: suggestion

Source: https://www.shadcn.io/ui/suggestion. Rendered values read with Playwright (headless Chromium), in the scheme the site loads by default (dark): use the colours for roles, not values.
Boxes are CSS px relative to the preview's top-left. Resting state only: hover, focus, open and
running states are not in this file unless the page renders them at load.

## Viewport 1280 px: 4 previews

### Preview 1: under "Explore UI" (638 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 638 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · button | Add a dark mode toggle | 63 151 159.84 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · button | Fix the failing build | 230.84 151 130.22 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · button | Write tests for the form | 369.06 151 157.17 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · button | Upgrade to Next.js 16 | 534.23 151 145.81 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · button | Add a loading state | 688.05 151 132.8 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · button | Find unused dependencies | 828.84 151 174.84 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · input-group |  | 63 187 512 112 | flex column align:center justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.12) | opacity 0.5 |
| · · · · · · · · input-group-control |  | 64 188 510 64 | flex row align:normal justify:normal wrap:nowrap | normal | 12 12 12 12 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.15) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow auto; rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0 |
| · · · · · · · · input-group-addon |  | 64 252 510 46 | flex row align:center justify:flex-start wrap:nowrap | 8px | 6 10 8 10 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · input-group-button |  | 532 258 32 32 | flex row align:center justify:center wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 458 | 1 1 1 1 rgba(0, 0, 0, 0) | 3.35544e+07px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | oklch(0.922 0 0) | data-size=icon-sm data-state=idle data-variant=default; opacity 0.5; none clip nowrap; rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0 |
| · · · · · · · · · · svg |  | 540 266 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · preview-portal |  | 0 0 638 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 2: under "Scrolling" (638 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 638 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · button | Summarize this thread | 159 195 150.81 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · button | Draft a reply | 317.81 195 94.72 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · button | List the action items | 420.53 195 136.88 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · button | Translate to Spanish | 565.41 195 138.52 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · button | Make it shorter | 711.92 195 109.75 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · p | Scroll the row sideways, then pick one. | 159 235 320 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · preview-portal |  | 0 0 638 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 3: under "Wrapped" (638 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 638 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · button | Summarize this pull request | 95 177 181.58 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · button | Write the release notes | 284.58 177 155.7 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · button | Find flaky tests | 95 213 109.06 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · button | Explain the diff | 212.06 213 107.5 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · p | Every prompt stays in view, and the row wraps to | 95 253 448 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · preview-portal |  | 0 0 638 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 4: under "Follow-ups" (638 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 638 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · p | Ask the build agent something, then pick a follo | 95 191 448 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · button | Why is the build slow? | 95 227 150.17 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · button | Set up preview deploys | 253.17 227 155.64 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · button | Add a status badge | 416.81 227 132.5 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · preview-portal |  | 0 0 638 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

## Viewport 390 px: 4 previews

### Preview 1: under "Explore UI" (348 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 348 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · button | Add a dark mode toggle | 16 151 159.84 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · button | Fix the failing build | 183.84 151 130.22 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · button | Write tests for the form | 322.06 151 157.17 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · button | Upgrade to Next.js 16 | 487.23 151 145.81 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · button | Add a loading state | 641.05 151 132.8 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · button | Find unused dependencies | 781.84 151 174.84 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · input-group |  | 16 187 316 112 | flex column align:center justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.12) | opacity 0.5 |
| · · · · · · · · input-group-control |  | 17 188 314 64 | flex row align:normal justify:normal wrap:nowrap | normal | 12 12 12 12 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.15) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow auto; rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0 |
| · · · · · · · · input-group-addon |  | 17 252 314 46 | flex row align:center justify:flex-start wrap:nowrap | 8px | 6 10 8 10 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · input-group-button |  | 289 258 32 32 | flex row align:center justify:center wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 262 | 1 1 1 1 rgba(0, 0, 0, 0) | 3.35544e+07px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | oklch(0.922 0 0) | data-size=icon-sm data-state=idle data-variant=default; opacity 0.5; none clip nowrap; rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0 |
| · · · · · · · · · · svg |  | 297 266 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · preview-portal |  | 0 0 348 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 2: under "Scrolling" (348 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 348 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · button | Summarize this thread | 16 195 150.81 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · button | Draft a reply | 174.81 195 94.72 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · button | List the action items | 277.53 195 136.88 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · button | Translate to Spanish | 422.41 195 138.52 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · button | Make it shorter | 568.92 195 109.75 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · p | Scroll the row sideways, then pick one. | 16 235 316 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · preview-portal |  | 0 0 348 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 3: under "Wrapped" (348 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 348 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · button | Summarize this pull request | 16 149 181.58 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · button | Write the release notes | 16 185 155.7 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · button | Find flaky tests | 179.7 185 109.06 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · button | Explain the diff | 16 221 107.5 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · p | Every prompt stays in view, and the row wraps to | 16 261 316 40 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · preview-portal |  | 0 0 348 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 4: under "Follow-ups" (348 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 348 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · p | Ask the build agent something, then pick a follo | 16 181 316 40 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · button | Why is the build slow? | 16 237 150.17 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · button | Set up preview deploys | 174.17 237 155.64 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · button | Add a status badge | 337.81 237 132.5 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · preview-portal |  | 0 0 348 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
