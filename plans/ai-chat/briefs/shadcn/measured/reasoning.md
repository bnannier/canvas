# Measured: reasoning

Source: https://www.shadcn.io/ui/reasoning. Rendered values read with Playwright (headless Chromium), in the scheme the site loads by default (dark): use the colours for roles, not values.
Boxes are CSS px relative to the preview's top-left. Resting state only: hover, focus, open and
running states are not in this file unless the page renders them at load.

## Viewport 1280 px: 2 previews

### Preview 1: under "Explore UI" (638 x 473)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 638 473.25 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · message |  | 127 64 384 40.75 | flex row-reverse align:normal justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · message-content |  | 127 64 384 40.75 | flex column align:normal justify:normal wrap:nowrap | 10px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · bubble |  | 254.27 64 256.73 40.75 | flex column align:normal justify:normal wrap:nowrap | 4px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-variant=muted |
| · · · · · · · · bubble-content | Why is the checkout deploy so slow? | 254.27 64 256.73 40.75 | block | normal | 8 12 8 12 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 14px | 14px/22.75px w400 ls:normal sans | oklch(0.985 0 0) | oklch(0.269 0 0) | overflow hidden |
| · · · · · message |  | 127 120.75 384 244.5 | flex row align:normal justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · message-content |  | 127 120.75 384 244.5 | flex column align:normal justify:normal wrap:nowrap | 16px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · trace |  | 127 120.75 384 168.5 | flex column align:normal justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · trace-collapsible |  | 127 120.75 384 168.5 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-open= |
| · · · · · · · · · trace-collapsible-trigger |  | 127 120.75 71.14 20 | flex row align:center justify:normal wrap:nowrap | 4px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 8px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-panel-open= aria-expanded=true |
| · · · · · · · · · · trace-line |  | 127 120.75 51.14 20 | flex row align:center justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · trace-title | Thought | 127 120.75 51.14 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none ellipsis nowrap |
| · · · · · · · · · · trace-icon |  | 182.14 122.75 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · svg |  | 182.14 122.75 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · · trace-collapsible-content |  | 127 140.75 384 148.5 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-open=; overflow hidden |
| · · · · · · · · · · trace-collapsible-content-inner | The deploy log has three phases. Install takes 3 | 134 148.75 377 136.5 | block | normal | 0 4 0 16 | 8 0 4 7 | 0 0 0 1 oklch(1 0 0 / 0.1) | 0px | 14px/22.75px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · p | Image optimization is the bottleneck. Key its ca | 127 305.25 384 60 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · button | Replay | 127 381.25 60.77 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · preview-portal |  | 0 0 638 473.25 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 2: under "Duration" (638 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 638 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · trace |  | 127 215 384 20 | flex column align:normal justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · trace-collapsible |  | 127 215 384 20 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-closed= |
| · · · · · · · trace-collapsible-trigger |  | 127 215 125.41 20 | flex row align:center justify:normal wrap:nowrap | 4px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 8px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | aria-expanded=false |
| · · · · · · · · trace-line |  | 127 215 105.41 20 | flex row align:center justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · trace-icon |  | 127 217 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · svg |  | 127 217 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · · trace-title | Thought | 151 215 51.14 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none ellipsis nowrap |
| · · · · · · · · · trace-description | 12s | 210.14 215 22.27 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklab(0.708 0 0 / 0.7) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · trace-icon |  | 236.41 217 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · svg |  | 236.41 217 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · preview-portal |  | 0 0 638 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

## Viewport 390 px: 2 previews

### Preview 1: under "Explore UI" (348 x 507)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 348 506.75 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · message |  | 16 48 316 63.5 | flex row-reverse align:normal justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · message-content |  | 16 48 316 63.5 | flex column align:normal justify:normal wrap:nowrap | 10px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · bubble |  | 79.2 48 252.8 63.5 | flex column align:normal justify:normal wrap:nowrap | 4px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-variant=muted |
| · · · · · · · · bubble-content | Why is the checkout deploy so slow? | 79.2 48 252.8 63.5 | block | normal | 8 12 8 12 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 14px | 14px/22.75px w400 ls:normal sans | oklch(0.985 0 0) | oklch(0.269 0 0) | overflow hidden |
| · · · · · message |  | 16 127.5 316 287.25 | flex row align:normal justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · message-content |  | 16 127.5 316 287.25 | flex column align:normal justify:normal wrap:nowrap | 16px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · trace |  | 16 127.5 316 191.25 | flex column align:normal justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · trace-collapsible |  | 16 127.5 316 191.25 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-open= |
| · · · · · · · · · trace-collapsible-trigger |  | 16 127.5 71.14 20 | flex row align:center justify:normal wrap:nowrap | 4px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 8px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-panel-open= aria-expanded=true |
| · · · · · · · · · · trace-line |  | 16 127.5 51.14 20 | flex row align:center justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · trace-title | Thought | 16 127.5 51.14 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none ellipsis nowrap |
| · · · · · · · · · · trace-icon |  | 71.14 129.5 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · svg |  | 71.14 129.5 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · · trace-collapsible-content |  | 16 147.5 316 171.25 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-open=; overflow hidden |
| · · · · · · · · · · trace-collapsible-content-inner | The deploy log has three phases. Install takes 3 | 23 155.5 309 159.25 | block | normal | 0 4 0 16 | 8 0 4 7 | 0 0 0 1 oklch(1 0 0 / 0.1) | 0px | 14px/22.75px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · p | Image optimization is the bottleneck. Key its ca | 16 334.75 316 80 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · button | Replay | 16 430.75 60.77 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · preview-portal |  | 0 0 348 506.75 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 2: under "Duration" (348 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 348 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · trace |  | 16 215 316 20 | flex column align:normal justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · trace-collapsible |  | 16 215 316 20 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-closed= |
| · · · · · · · trace-collapsible-trigger |  | 16 215 125.41 20 | flex row align:center justify:normal wrap:nowrap | 4px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 8px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | aria-expanded=false |
| · · · · · · · · trace-line |  | 16 215 105.41 20 | flex row align:center justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · trace-icon |  | 16 217 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · svg |  | 16 217 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · · trace-title | Thought | 40 215 51.14 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none ellipsis nowrap |
| · · · · · · · · · trace-description | 12s | 99.14 215 22.27 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklab(0.708 0 0 / 0.7) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · trace-icon |  | 125.41 217 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · svg |  | 125.41 217 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · preview-portal |  | 0 0 348 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
