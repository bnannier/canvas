# Measured: web-preview

Source: https://www.shadcn.io/ui/web-preview. Rendered values read with Playwright (headless Chromium), in the scheme the site loads by default (dark): use the colours for roles, not values.
Boxes are CSS px relative to the preview's top-left. Resting state only: hover, focus, open and
running states are not in this file unless the page renders them at load.

## Viewport 1280 px: 4 previews

### Preview 1: under "Explore UI" (638 x 464)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 638 464 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · web-preview |  | 40 40 558 384 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.1) | 14px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklch(0.205 0 0) | overflow hidden |
| · · · · · web-preview-navigation |  | 41 41 556 49 | flex row align:center justify:normal wrap:nowrap | 4px | 8 8 8 8 | 0 0 0 0 | 0 0 1 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · web-preview-navigation-button |  | 49 51 28 28 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-size=icon-sm data-state=idle data-variant=ghost; opacity 0.5; none clip nowrap |
| · · · · · · · svg |  | 55 57 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · web-preview-navigation-button |  | 81 51 28 28 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-size=icon-sm data-state=idle data-variant=ghost; opacity 0.5; none clip nowrap |
| · · · · · · · svg |  | 87 57 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · web-preview-navigation-button |  | 113 51 28 28 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-size=icon-sm data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · svg |  | 119 57 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · web-preview-url |  | 145 49 380 32 | block | normal | 4 10 4 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | overflow clip |
| · · · · · · web-preview-navigation-button |  | 529 51 28 28 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-size=icon-sm data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · svg |  | 535 57 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · web-preview-navigation-button |  | 561 51 28 28 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-size=icon-sm data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · svg |  | 567 57 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · web-preview-body |  | 41 90 556 296 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklch(0.145 0 0) |  |
| · · · · · web-preview-console |  | 41 386 556 37 | block | normal | 0 0 0 0 | 0 0 0 0 | 1 0 0 0 oklch(1 0 0 / 0.1) | 0px | 12px/16px w400 ls:normal mono | oklch(0.985 0 0) | oklab(0.269 0 0 / 0.5) | data-closed= |
| · · · · · · web-preview-console-trigger | Console | 41 387 556 36 | flex row align:center justify:normal wrap:nowrap | 8px | 8 12 8 12 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | aria-expanded=false |
| · · · · · · · span | 3 | 112.66 395 7.84 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · collapsible-indicator |  | 569 397 16 16 | block | normal | 0 0 0 0 | 0 0 0 440.5 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · svg |  | 569 397 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · preview-portal |  | 0 0 638 464 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 2: under "Console" (638 x 496)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 638 496 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · web-preview |  | 40 40 558 416 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.1) | 14px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklch(0.205 0 0) | overflow hidden |
| · · · · · · web-preview-navigation |  | 41 41 556 49 | flex row align:center justify:normal wrap:nowrap | 4px | 8 8 8 8 | 0 0 0 0 | 0 0 1 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · web-preview-navigation-button |  | 49 51 28 28 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-size=icon-sm data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · · svg |  | 55 57 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · · web-preview-url |  | 81 49 476 32 | block | normal | 4 10 4 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | overflow clip |
| · · · · · · · web-preview-navigation-button |  | 561 51 28 28 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-size=icon-sm data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · · svg |  | 567 57 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · web-preview-body |  | 41 90 556 300 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklch(0.145 0 0) |  |
| · · · · · · web-preview-console |  | 41 390 556 65 | block | normal | 0 0 0 0 | 0 0 0 0 | 1 0 0 0 oklch(1 0 0 / 0.1) | 0px | 12px/16px w400 ls:normal mono | oklch(0.985 0 0) | oklab(0.269 0 0 / 0.5) | data-open= |
| · · · · · · · web-preview-console-trigger | Console | 41 391 556 36 | flex row align:center justify:normal wrap:nowrap | 8px | 8 12 8 12 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-panel-open= aria-expanded=true |
| · · · · · · · · span | 1 | 112.66 399 7.84 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · collapsible-indicator |  | 569 401 16 16 | block | normal | 0 0 0 0 | 0 0 0 440.5 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · svg |  | 569 401 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · collapsible-content |  | 41 427 556 28 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 12px/16px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-open=; overflow hidden |
| · · · · · · · · web-preview-console-logs |  | 41 427 556 28 | flex column align:normal justify:normal wrap:nowrap | 4px | 0 12 12 12 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 12px/16px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow auto |
| · · · · · · · · · · time | 23:43:04 | 53 427 57.8 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 12px/16px w400 ls:normal mono | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | Page loaded | 118.8 427 79.48 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 12px/16px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · preview-portal |  | 0 0 638 496 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 3: under "Controlled" (638 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 638 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · button | Home | 40 65 128 28 | flex row align:center justify:flex-start wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklch(0.269 0 0) | data-size=sm data-state=idle data-variant=secondary; none clip nowrap |
| · · · · · · · button | Pricing | 40 97 128 28 | flex row align:center justify:flex-start wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-size=sm data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · button | Blog | 40 129 128 28 | flex row align:center justify:flex-start wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-size=sm data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · web-preview |  | 180 65 418 320 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.1) | 14px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklch(0.205 0 0) | overflow hidden |
| · · · · · · · web-preview-navigation |  | 181 66 416 49 | flex row align:center justify:normal wrap:nowrap | 4px | 8 8 8 8 | 0 0 0 0 | 0 0 1 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · web-preview-navigation-button |  | 189 76 28 28 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-size=icon-sm data-state=idle data-variant=ghost; opacity 0.5; none clip nowrap |
| · · · · · · · · · svg |  | 195 82 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · · · web-preview-navigation-button |  | 221 76 28 28 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-size=icon-sm data-state=idle data-variant=ghost; opacity 0.5; none clip nowrap |
| · · · · · · · · · svg |  | 227 82 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · · · web-preview-navigation-button |  | 253 76 28 28 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-size=icon-sm data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · · · svg |  | 259 82 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · · · web-preview-url |  | 285 74 304 32 | block | normal | 4 10 4 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | overflow clip |
| · · · · · · · web-preview-body |  | 181 115 416 269 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklch(0.145 0 0) |  |
| · · · preview-portal |  | 0 0 638 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 4: under "Loading" (638 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 638 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · web-preview |  | 40 65 558 320 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.1) | 14px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklch(0.205 0 0) | overflow hidden |
| · · · · · · web-preview-navigation |  | 41 66 556 49 | flex row align:center justify:normal wrap:nowrap | 4px | 8 8 8 8 | 0 0 0 0 | 0 0 1 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · web-preview-url |  | 49 74 508 32 | block | normal | 4 10 4 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | overflow clip |
| · · · · · · · web-preview-navigation-button |  | 561 76 28 28 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-size=icon-sm data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · · svg |  | 567 82 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · web-preview-body |  | 41 115 556 269 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklch(0.145 0 0) |  |
| · · · preview-portal |  | 0 0 638 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

## Viewport 390 px: 4 previews

### Preview 1: under "Explore UI" (348 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 348 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · web-preview |  | 16 33 316 384 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.1) | 14px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklch(0.205 0 0) | overflow hidden |
| · · · · · web-preview-navigation |  | 17 34 314 49 | flex row align:center justify:normal wrap:nowrap | 4px | 8 8 8 8 | 0 0 0 0 | 0 0 1 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · web-preview-navigation-button |  | 25 44 28 28 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-size=icon-sm data-state=idle data-variant=ghost; opacity 0.5; none clip nowrap |
| · · · · · · · svg |  | 31 50 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · web-preview-navigation-button |  | 57 44 28 28 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-size=icon-sm data-state=idle data-variant=ghost; opacity 0.5; none clip nowrap |
| · · · · · · · svg |  | 63 50 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · web-preview-navigation-button |  | 89 44 28 28 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-size=icon-sm data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · svg |  | 95 50 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · web-preview-url |  | 121 42 138 32 | block | normal | 4 10 4 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | overflow clip |
| · · · · · · web-preview-navigation-button |  | 263 44 28 28 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-size=icon-sm data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · svg |  | 269 50 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · web-preview-navigation-button |  | 295 44 28 28 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-size=icon-sm data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · svg |  | 301 50 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · web-preview-body |  | 17 83 314 296 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklch(0.145 0 0) |  |
| · · · · · web-preview-console |  | 17 379 314 37 | block | normal | 0 0 0 0 | 0 0 0 0 | 1 0 0 0 oklch(1 0 0 / 0.1) | 0px | 12px/16px w400 ls:normal mono | oklch(0.985 0 0) | oklab(0.269 0 0 / 0.5) | data-closed= |
| · · · · · · web-preview-console-trigger | Console | 17 380 314 36 | flex row align:center justify:normal wrap:nowrap | 8px | 8 12 8 12 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | aria-expanded=false |
| · · · · · · · span | 3 | 88.66 388 7.84 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · collapsible-indicator |  | 303 390 16 16 | block | normal | 0 0 0 0 | 0 0 0 198.5 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · svg |  | 303 390 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · preview-portal |  | 0 0 348 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 2: under "Console" (348 x 464)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 348 464 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · web-preview |  | 16 24 316 416 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.1) | 14px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklch(0.205 0 0) | overflow hidden |
| · · · · · · web-preview-navigation |  | 17 25 314 49 | flex row align:center justify:normal wrap:nowrap | 4px | 8 8 8 8 | 0 0 0 0 | 0 0 1 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · web-preview-navigation-button |  | 25 35 28 28 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-size=icon-sm data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · · svg |  | 31 41 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · · web-preview-url |  | 57 33 234 32 | block | normal | 4 10 4 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | overflow clip |
| · · · · · · · web-preview-navigation-button |  | 295 35 28 28 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-size=icon-sm data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · · svg |  | 301 41 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · web-preview-body |  | 17 74 314 300 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklch(0.145 0 0) |  |
| · · · · · · web-preview-console |  | 17 374 314 65 | block | normal | 0 0 0 0 | 0 0 0 0 | 1 0 0 0 oklch(1 0 0 / 0.1) | 0px | 12px/16px w400 ls:normal mono | oklch(0.985 0 0) | oklab(0.269 0 0 / 0.5) | data-open= |
| · · · · · · · web-preview-console-trigger | Console | 17 375 314 36 | flex row align:center justify:normal wrap:nowrap | 8px | 8 12 8 12 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-panel-open= aria-expanded=true |
| · · · · · · · · span | 1 | 88.66 383 7.84 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · collapsible-indicator |  | 303 385 16 16 | block | normal | 0 0 0 0 | 0 0 0 198.5 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · svg |  | 303 385 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · collapsible-content |  | 17 411 314 28 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 12px/16px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-open=; overflow hidden |
| · · · · · · · · web-preview-console-logs |  | 17 411 314 28 | flex column align:normal justify:normal wrap:nowrap | 4px | 0 12 12 12 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 12px/16px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow auto |
| · · · · · · · · · · time | 23:43:11 | 29 411 57.8 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 12px/16px w400 ls:normal mono | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | Page loaded | 94.8 411 79.48 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 12px/16px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · preview-portal |  | 0 0 348 464 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 3: under "Controlled" (348 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 348 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · button | Home | 16 104.5 55.69 28 | flex row align:center justify:flex-start wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklch(0.269 0 0) | data-size=sm data-state=idle data-variant=secondary; none clip nowrap |
| · · · · · · · button | Pricing | 75.69 104.5 60.72 28 | flex row align:center justify:flex-start wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-size=sm data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · button | Blog | 140.41 104.5 47.17 28 | flex row align:center justify:flex-start wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-size=sm data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · web-preview |  | 16 144.5 316 201 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.1) | 14px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklch(0.205 0 0) | overflow hidden |
| · · · · · · · web-preview-navigation |  | 17 145.5 314 49 | flex row align:center justify:normal wrap:nowrap | 4px | 8 8 8 8 | 0 0 0 0 | 0 0 1 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · web-preview-navigation-button |  | 25 155.5 28 28 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-size=icon-sm data-state=idle data-variant=ghost; opacity 0.5; none clip nowrap |
| · · · · · · · · · svg |  | 31 161.5 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · · · web-preview-navigation-button |  | 57 155.5 28 28 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-size=icon-sm data-state=idle data-variant=ghost; opacity 0.5; none clip nowrap |
| · · · · · · · · · svg |  | 63 161.5 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · · · web-preview-navigation-button |  | 89 155.5 28 28 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-size=icon-sm data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · · · svg |  | 95 161.5 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · · · web-preview-url |  | 121 153.5 202 32 | block | normal | 4 10 4 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | overflow clip |
| · · · · · · · web-preview-body |  | 17 194.5 314 150 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklch(0.145 0 0) |  |
| · · · preview-portal |  | 0 0 348 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 4: under "Loading" (348 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 348 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · web-preview |  | 16 65 316 320 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.1) | 14px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklch(0.205 0 0) | overflow hidden |
| · · · · · · web-preview-navigation |  | 17 66 314 49 | flex row align:center justify:normal wrap:nowrap | 4px | 8 8 8 8 | 0 0 0 0 | 0 0 1 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · web-preview-url |  | 25 74 266 32 | block | normal | 4 10 4 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | overflow clip |
| · · · · · · · web-preview-navigation-button |  | 295 76 28 28 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-size=icon-sm data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · · svg |  | 301 82 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · web-preview-body |  | 17 115 314 269 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklch(0.145 0 0) |  |
| · · · preview-portal |  | 0 0 348 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
