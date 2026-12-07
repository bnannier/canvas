# Measured: prompt-input

Source: https://www.shadcn.io/ui/prompt-input. Rendered values read with Playwright (headless Chromium), in the scheme the site loads by default (dark): use the colours for roles, not values.
Boxes are CSS px relative to the preview's top-left. Resting state only: hover, focus, open and
running states are not in this file unless the page renders them at load.

## Viewport 1280 px: 2 previews

### Preview 1: under "Explore UI" (638 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 638 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · input-group |  | 63 169 512 112 | flex column align:center justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.12) | opacity 0.5 |
| · · · · · · · input-group-control |  | 64 170 510 64 | flex row align:normal justify:normal wrap:nowrap | normal | 12 12 12 12 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.15) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow auto; rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0 |
| · · · · · · · input-group-addon |  | 64 234 510 46 | flex row align:center justify:flex-start wrap:nowrap | 8px | 6 10 8 10 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · input-group-button |  | 74 240 32 32 | flex row align:center justify:center wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 3.35544e+07px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | oklab(1 0 0 / 0.045) | data-size=icon-sm data-state=idle data-variant=outline; none clip nowrap; rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0 |
| · · · · · · · · · svg |  | 82 248 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · · · dropdown-menu-trigger | GPT-5 | 292.13 240 84.67 32 | flex row align:center justify:center wrap:nowrap | 8px | 0 10 0 10 | 0 0 0 178.13 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline aria-expanded=false; none clip nowrap; rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0 |
| · · · · · · · · · svg |  | 349.8 248 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · · · dropdown-menu-trigger | Medium | 384.8 240 139.2 32 | flex row align:center justify:center wrap:nowrap | 8px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline aria-expanded=false; none clip nowrap; rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0 |
| · · · · · · · · · span | Effort | 395.8 246 34.98 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | none clip nowrap |
| · · · · · · · · · svg |  | 497 248 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · · · input-group-button |  | 532 240 32 32 | flex row align:center justify:center wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 3.35544e+07px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | oklch(0.922 0 0) | data-size=icon-sm data-state=idle data-variant=default; opacity 0.5; none clip nowrap; rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0 |
| · · · · · · · · · svg |  | 540 248 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · preview-portal |  | 0 0 638 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 2: under "Paste and drop" (638 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 638 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · input-group |  | 63 163 512 112 | flex column align:center justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.12) | opacity 0.5 |
| · · · · · · · · input-group-control |  | 64 164 510 64 | flex row align:normal justify:normal wrap:nowrap | normal | 12 12 12 12 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.15) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow auto; rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0 |
| · · · · · · · · input-group-addon |  | 64 228 510 46 | flex row align:center justify:flex-start wrap:nowrap | 8px | 6 10 8 10 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · input-group-button |  | 74 234 32 32 | flex row align:center justify:center wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 3.35544e+07px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | oklab(1 0 0 / 0.045) | data-size=icon-sm data-state=idle data-variant=outline; none clip nowrap; rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0 |
| · · · · · · · · · · svg |  | 82 242 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · · · · input-group-button |  | 532 234 32 32 | flex row align:center justify:center wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 418 | 1 1 1 1 rgba(0, 0, 0, 0) | 3.35544e+07px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | oklch(0.922 0 0) | data-size=icon-sm data-state=idle data-variant=default; opacity 0.5; none clip nowrap; rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0 |
| · · · · · · · · · · svg |  | 540 242 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · preview-portal |  | 0 0 638 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

## Viewport 390 px: 2 previews

### Preview 1: under "Explore UI" (348 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 348 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · input-group |  | 16 169 316 112 | flex column align:center justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.12) | opacity 0.5 |
| · · · · · · · input-group-control |  | 17 170 314 64 | flex row align:normal justify:normal wrap:nowrap | normal | 12 12 12 12 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.15) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow auto; rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0 |
| · · · · · · · input-group-addon |  | 17 234 314 46 | flex row align:center justify:flex-start wrap:nowrap | 8px | 6 10 8 10 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · input-group-button |  | 27 240 32 32 | flex row align:center justify:center wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 3.35544e+07px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | oklab(1 0 0 / 0.045) | data-size=icon-sm data-state=idle data-variant=outline; none clip nowrap; rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0 |
| · · · · · · · · · svg |  | 35 248 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · · · dropdown-menu-trigger | GPT-5 | 67 240 84.67 32 | flex row align:center justify:center wrap:nowrap | 8px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline aria-expanded=false; none clip nowrap; rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0 |
| · · · · · · · · · svg |  | 124.67 248 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · · · dropdown-menu-trigger | Medium | 159.67 240 139.2 32 | flex row align:center justify:center wrap:nowrap | 8px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline aria-expanded=false; none clip nowrap; rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0 |
| · · · · · · · · · span | Effort | 170.67 246 34.98 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | none clip nowrap |
| · · · · · · · · · svg |  | 271.88 248 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · · · input-group-button |  | 306.88 240 32 32 | flex row align:center justify:center wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 3.35544e+07px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | oklch(0.922 0 0) | data-size=icon-sm data-state=idle data-variant=default; opacity 0.5; none clip nowrap; rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0 |
| · · · · · · · · · svg |  | 314.88 248 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · preview-portal |  | 0 0 348 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 2: under "Paste and drop" (348 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 348 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · input-group |  | 16 159 316 120 | flex column align:center justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.12) | opacity 0.5 |
| · · · · · · · · input-group-control |  | 17 160 314 72 | flex row align:normal justify:normal wrap:nowrap | normal | 12 12 12 12 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.15) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow auto; rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0 |
| · · · · · · · · input-group-addon |  | 17 232 314 46 | flex row align:center justify:flex-start wrap:nowrap | 8px | 6 10 8 10 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · input-group-button |  | 27 238 32 32 | flex row align:center justify:center wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 3.35544e+07px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | oklab(1 0 0 / 0.045) | data-size=icon-sm data-state=idle data-variant=outline; none clip nowrap; rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0 |
| · · · · · · · · · · svg |  | 35 246 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · · · · input-group-button |  | 289 238 32 32 | flex row align:center justify:center wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 222 | 1 1 1 1 rgba(0, 0, 0, 0) | 3.35544e+07px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | oklch(0.922 0 0) | data-size=icon-sm data-state=idle data-variant=default; opacity 0.5; none clip nowrap; rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0 |
| · · · · · · · · · · svg |  | 297 246 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · preview-portal |  | 0 0 348 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
