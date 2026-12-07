# Measured: chat

Source: https://www.shadcn.io/ui/chat. Rendered values read with Playwright (headless Chromium), in the scheme the site loads by default (dark): use the colours for roles, not values.
Boxes are CSS px relative to the preview's top-left. Resting state only: hover, focus, open and
running states are not in this file unless the page renders them at load.

## Viewport 1280 px: 1 previews

### Preview 1: under "Explore UI" (638 x 720)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 638 720 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · div | New Thread | 40 40 220.09 24 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · div | Ask the agent to change your code. | 40 68 220.09 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · tooltip-trigger |  | 566 40 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=icon data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · svg |  | 574 48 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · empty |  | 40 104 558 458 | flex column align:center justify:center wrap:nowrap | 16px | 24 24 24 24 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 14px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · empty-header |  | 127 272.25 384 121.5 | flex column align:center justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · empty-icon |  | 303 272.25 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 8 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 10px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklch(0.269 0 0) | data-variant=icon |
| · · · · · · · · · svg |  | 311 280.25 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · empty-title | What should we build? | 251.13 320.25 135.73 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:-0.35px sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · empty-description | The agent can read your code, run commands and m | 127 348.25 384 45.5 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/22.75px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · input-group |  | 40 578 558 102 | flex column align:center justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) |  |
| · · · · · · · input-group-control | Add a dark mode toggle to the settings page. | 41 579 556 56 | flex row align:normal justify:normal wrap:nowrap | normal | 8 10 8 10 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.15) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow auto; rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0 |
| · · · · · · · input-group-addon |  | 41 635 556 44 | flex row align:center justify:flex-start wrap:nowrap | 8px | 4 10 8 10 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · dropdown-menu-trigger |  | 51 639 32 32 | flex row align:center justify:center wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | oklab(1 0 0 / 0.045) | data-size=icon-sm data-state=idle data-variant=outline aria-expanded=false; none clip nowrap; rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0 |
| · · · · · · · · · svg |  | 59 647 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · · · input-group-button |  | 555 639 32 32 | flex row align:center justify:center wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 464 | 1 1 1 1 rgba(0, 0, 0, 0) | 10px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | oklch(0.922 0 0) | data-size=icon-sm data-state=idle data-variant=default; none clip nowrap; rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0 |
| · · · · · · · · · svg |  | 563 647 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · · · · span | Send | 570.5 654.5 1 1 | block | normal | 0 0 0 0 | -1 -1 -1 -1 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · preview-portal |  | 0 0 638 720 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

## Viewport 390 px: 1 previews

### Preview 1: under "Explore UI" (348 x 688)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 348 688 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · div | New Thread | 16 24 220.09 24 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · div | Ask the agent to change your code. | 16 52 220.09 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · tooltip-trigger |  | 300 24 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=icon data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · svg |  | 308 32 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · empty |  | 16 88 316 450 | flex column align:center justify:center wrap:nowrap | 16px | 24 24 24 24 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 14px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · empty-header |  | 40 240.88 268 144.25 | flex column align:center justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · empty-icon |  | 158 240.88 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 8 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 10px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklch(0.269 0 0) | data-variant=icon |
| · · · · · · · · · svg |  | 166 248.88 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · empty-title | What should we build? | 106.13 288.88 135.73 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:-0.35px sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · empty-description | The agent can read your code, run commands and m | 40 316.88 268 68.25 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/22.75px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · input-group |  | 16 554 316 110 | flex column align:center justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) |  |
| · · · · · · · input-group-control | Add a dark mode toggle to the settings page. | 17 555 314 64 | flex row align:normal justify:normal wrap:nowrap | normal | 8 10 8 10 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.15) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow auto; rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0 |
| · · · · · · · input-group-addon |  | 17 619 314 44 | flex row align:center justify:flex-start wrap:nowrap | 8px | 4 10 8 10 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · dropdown-menu-trigger |  | 27 623 32 32 | flex row align:center justify:center wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | oklab(1 0 0 / 0.045) | data-size=icon-sm data-state=idle data-variant=outline aria-expanded=false; none clip nowrap; rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0 |
| · · · · · · · · · svg |  | 35 631 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · · · input-group-button |  | 289 623 32 32 | flex row align:center justify:center wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 222 | 1 1 1 1 rgba(0, 0, 0, 0) | 10px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | oklch(0.922 0 0) | data-size=icon-sm data-state=idle data-variant=default; none clip nowrap; rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0 |
| · · · · · · · · · svg |  | 297 631 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · · · · span | Send | 304.5 638.5 1 1 | block | normal | 0 0 0 0 | -1 -1 -1 -1 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · preview-portal |  | 0 0 348 688 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
