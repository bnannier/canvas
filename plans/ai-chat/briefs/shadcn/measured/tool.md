# Measured: tool

Source: https://www.shadcn.io/ui/tool. Rendered values read with Playwright (headless Chromium), in the scheme the site loads by default (dark): use the colours for roles, not values.
Boxes are CSS px relative to the preview's top-left. Resting state only: hover, focus, open and
running states are not in this file unless the page renders them at load.

## Viewport 1280 px: 4 previews

### Preview 1: under "Explore UI" (638 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 638 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · message |  | 127 83.88 384 40.75 | flex row-reverse align:normal justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · message-content |  | 127 83.88 384 40.75 | flex column align:normal justify:normal wrap:nowrap | 10px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · bubble |  | 236.91 83.88 274.09 40.75 | flex column align:normal justify:normal wrap:nowrap | 4px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-variant=muted |
| · · · · · · · · bubble-content | Which package managers are installed? | 236.91 83.88 274.09 40.75 | block | normal | 8 12 8 12 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 14px | 14px/22.75px w400 ls:normal sans | oklch(0.985 0 0) | oklch(0.269 0 0) | overflow hidden |
| · · · · · message |  | 127 140.63 384 181.5 | flex row align:normal justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · message-content |  | 127 140.63 384 181.5 | flex column align:normal justify:normal wrap:nowrap | 16px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · trace |  | 127 140.63 384 145.5 | flex column align:normal justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · trace-collapsible |  | 127 140.63 384 20 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-closed= |
| · · · · · · · · · trace-collapsible-trigger |  | 127 140.63 161.17 20 | flex row align:center justify:normal wrap:nowrap | 4px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 8px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | aria-expanded=false |
| · · · · · · · · · · trace-line |  | 127 140.63 141.17 20 | flex row align:center justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · trace-icon |  | 127 142.63 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · · svg |  | 127 142.63 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · · · · trace-title | Ran  node --version | 151 140.63 117.17 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none ellipsis nowrap |
| · · · · · · · · · · trace-icon |  | 272.17 142.63 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · svg |  | 272.17 142.63 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · trace-collapsible |  | 127 168.63 384 20 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-closed= |
| · · · · · · · · · trace-collapsible-trigger |  | 127 168.63 157.13 20 | flex row align:center justify:normal wrap:nowrap | 4px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 8px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | aria-expanded=false |
| · · · · · · · · · · trace-line |  | 127 168.63 137.13 20 | flex row align:center justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · trace-icon |  | 127 170.63 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · · svg |  | 127 170.63 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · · · · trace-title | Ran  npm --version | 151 168.63 113.13 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none ellipsis nowrap |
| · · · · · · · · · · trace-icon |  | 268.13 170.63 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · svg |  | 268.13 170.63 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · trace-collapsible |  | 127 196.63 384 89.5 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-open= |
| · · · · · · · · · trace-collapsible-trigger |  | 127 196.63 220.38 20 | flex row align:center justify:normal wrap:nowrap | 4px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 8px | 14px/20px w400 ls:normal sans | oklch(0.704 0.191 22.216) | rgba(0, 0, 0, 0) | data-panel-open= aria-expanded=true |
| · · · · · · · · · · trace-line |  | 127 196.63 200.38 20 | flex row align:center justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.704 0.191 22.216) | rgba(0, 0, 0, 0) | data-status=error |
| · · · · · · · · · · · trace-icon |  | 127 198.63 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.704 0.191 22.216) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · · svg |  | 127 198.63 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.704 0.191 22.216) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · · · · trace-title | Failed to run  pnpm --version | 151 196.63 176.38 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.704 0.191 22.216) | rgba(0, 0, 0, 0) | overflow hidden; none ellipsis nowrap |
| · · · · · · · · · · trace-icon |  | 331.38 198.63 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.704 0.191 22.216) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · svg |  | 331.38 198.63 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.704 0.191 22.216) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · · trace-collapsible-content |  | 127 216.63 384 69.5 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-open=; overflow hidden |
| · · · · · · · · · · trace-collapsible-content-inner |  | 134 240.63 377 41.5 | block | normal | 0 4 0 16 | 8 0 4 7 | 0 0 0 1 oklch(1 0 0 / 0.1) | 0px | 14px/22.75px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · code-block |  | 151 240.63 356 41.5 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 24 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 12px/16px w400 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-variant=default; overflow hidden |
| · · · · · · · · · · · · code-block-content |  | 152 241.63 354 39.5 | block | normal | 10 10 10 10 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 12px/19.5px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow auto |
| · · · · · · · · · · · · · code-block-code | command not found: pnpm | 162 251.63 334 19.5 | grid | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 12px/19.5px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · p | Node 24 and npm 11 are installed. pnpm is not. | 127 302.13 384 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · button | Replay | 127 338.13 60.77 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · preview-portal |  | 0 0 638 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 2: under "States" (638 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 638 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · trace |  | 127 173 384 104 | flex column align:normal justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · trace-collapsible |  | 127 173 384 20 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-closed= |
| · · · · · · · trace-collapsible-trigger |  | 127 173 173.8 20 | flex row align:center justify:normal wrap:nowrap | 4px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 8px | 16px/24px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | aria-expanded=false |
| · · · · · · · · trace-line |  | 127 173 153.8 20 | flex row align:center justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · trace-icon |  | 127 175 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · svg |  | 127 175 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · · trace-title | Ran git status --short | 151 173 129.8 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none ellipsis nowrap |
| · · · · · · · · trace-icon |  | 284.8 175 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · svg |  | 284.8 175 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · trace-collapsible |  | 127 201 384 20 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-closed= |
| · · · · · · · trace-collapsible-trigger |  | 127 201 188.52 20 | flex row align:center justify:normal wrap:nowrap | 4px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 8px | 16px/24px w400 ls:normal sans | oklch(0.704 0.191 22.216) | rgba(0, 0, 0, 0) | aria-expanded=false |
| · · · · · · · · trace-line |  | 127 201 168.52 20 | flex row align:center justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.704 0.191 22.216) | rgba(0, 0, 0, 0) | data-status=error |
| · · · · · · · · · trace-icon |  | 127 203 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.704 0.191 22.216) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · svg |  | 127 203 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.704 0.191 22.216) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · · trace-title | Failed to run pnpm dev | 151 201 144.52 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.704 0.191 22.216) | rgba(0, 0, 0, 0) | overflow hidden; none ellipsis nowrap |
| · · · · · · · · trace-icon |  | 299.52 203 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.704 0.191 22.216) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · svg |  | 299.52 203 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.704 0.191 22.216) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · trace-line |  | 127 229 133.7 20 | flex row align:center justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · trace-icon |  | 127 231 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · svg |  | 127 231 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · trace-title | Denied rm -rf dist | 151 229 109.7 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none ellipsis nowrap |
| · · · · · · trace-line |  | 127 257 139.91 20 | flex row align:center justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-status=running |
| · · · · · · · trace-icon |  | 127 259 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · svg |  | 127 259 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · trace-title | Running pnpm test | 151 257 115.91 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none ellipsis nowrap |
| · · · preview-portal |  | 0 0 638 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 3: under "Output in a sheet" (638 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 638 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · button | Send message | 127 317 104.03 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 212 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · preview-portal |  | 0 0 638 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 4: under "Approval" (638 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 638 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · button | Send message | 127 317 104.03 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 212 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · preview-portal |  | 0 0 638 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

## Viewport 390 px: 4 previews

### Preview 1: under "Explore UI" (348 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 348 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · message |  | 16 72.5 316 63.5 | flex row-reverse align:normal justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · message-content |  | 16 72.5 316 63.5 | flex column align:normal justify:normal wrap:nowrap | 10px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · bubble |  | 79.2 72.5 252.8 63.5 | flex column align:normal justify:normal wrap:nowrap | 4px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-variant=muted |
| · · · · · · · · bubble-content | Which package managers are installed? | 79.2 72.5 252.8 63.5 | block | normal | 8 12 8 12 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 14px | 14px/22.75px w400 ls:normal sans | oklch(0.985 0 0) | oklch(0.269 0 0) | overflow hidden |
| · · · · · message |  | 16 152 316 181.5 | flex row align:normal justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · message-content |  | 16 152 316 181.5 | flex column align:normal justify:normal wrap:nowrap | 16px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · trace |  | 16 152 316 145.5 | flex column align:normal justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · trace-collapsible |  | 16 152 316 20 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-closed= |
| · · · · · · · · · trace-collapsible-trigger |  | 16 152 161.17 20 | flex row align:center justify:normal wrap:nowrap | 4px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 8px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | aria-expanded=false |
| · · · · · · · · · · trace-line |  | 16 152 141.17 20 | flex row align:center justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · trace-icon |  | 16 154 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · · svg |  | 16 154 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · · · · trace-title | Ran  node --version | 40 152 117.17 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none ellipsis nowrap |
| · · · · · · · · · · trace-icon |  | 161.17 154 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · svg |  | 161.17 154 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · trace-collapsible |  | 16 180 316 20 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-closed= |
| · · · · · · · · · trace-collapsible-trigger |  | 16 180 157.13 20 | flex row align:center justify:normal wrap:nowrap | 4px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 8px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | aria-expanded=false |
| · · · · · · · · · · trace-line |  | 16 180 137.13 20 | flex row align:center justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · trace-icon |  | 16 182 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · · svg |  | 16 182 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · · · · trace-title | Ran  npm --version | 40 180 113.13 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none ellipsis nowrap |
| · · · · · · · · · · trace-icon |  | 157.13 182 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · svg |  | 157.13 182 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · trace-collapsible |  | 16 208 316 89.5 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-open= |
| · · · · · · · · · trace-collapsible-trigger |  | 16 208 220.38 20 | flex row align:center justify:normal wrap:nowrap | 4px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 8px | 14px/20px w400 ls:normal sans | oklch(0.704 0.191 22.216) | rgba(0, 0, 0, 0) | data-panel-open= aria-expanded=true |
| · · · · · · · · · · trace-line |  | 16 208 200.38 20 | flex row align:center justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.704 0.191 22.216) | rgba(0, 0, 0, 0) | data-status=error |
| · · · · · · · · · · · trace-icon |  | 16 210 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.704 0.191 22.216) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · · svg |  | 16 210 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.704 0.191 22.216) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · · · · trace-title | Failed to run  pnpm --version | 40 208 176.38 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.704 0.191 22.216) | rgba(0, 0, 0, 0) | overflow hidden; none ellipsis nowrap |
| · · · · · · · · · · trace-icon |  | 220.38 210 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.704 0.191 22.216) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · svg |  | 220.38 210 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.704 0.191 22.216) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · · trace-collapsible-content |  | 16 228 316 69.5 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-open=; overflow hidden |
| · · · · · · · · · · trace-collapsible-content-inner |  | 23 252 309 41.5 | block | normal | 0 4 0 16 | 8 0 4 7 | 0 0 0 1 oklch(1 0 0 / 0.1) | 0px | 14px/22.75px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · code-block |  | 40 252 288 41.5 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 24 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 12px/16px w400 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-variant=default; overflow hidden |
| · · · · · · · · · · · · code-block-content |  | 41 253 286 39.5 | block | normal | 10 10 10 10 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 12px/19.5px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow auto |
| · · · · · · · · · · · · · code-block-code | command not found: pnpm | 51 263 266 19.5 | grid | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 12px/19.5px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · p | Node 24 and npm 11 are installed. pnpm is not. | 16 313.5 316 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · button | Replay | 16 349.5 60.77 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · preview-portal |  | 0 0 348 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 2: under "States" (348 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 348 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · trace |  | 16 173 316 104 | flex column align:normal justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · trace-collapsible |  | 16 173 316 20 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-closed= |
| · · · · · · · trace-collapsible-trigger |  | 16 173 173.8 20 | flex row align:center justify:normal wrap:nowrap | 4px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 8px | 16px/24px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | aria-expanded=false |
| · · · · · · · · trace-line |  | 16 173 153.8 20 | flex row align:center justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · trace-icon |  | 16 175 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · svg |  | 16 175 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · · trace-title | Ran git status --short | 40 173 129.8 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none ellipsis nowrap |
| · · · · · · · · trace-icon |  | 173.8 175 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · svg |  | 173.8 175 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · trace-collapsible |  | 16 201 316 20 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-closed= |
| · · · · · · · trace-collapsible-trigger |  | 16 201 188.52 20 | flex row align:center justify:normal wrap:nowrap | 4px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 8px | 16px/24px w400 ls:normal sans | oklch(0.704 0.191 22.216) | rgba(0, 0, 0, 0) | aria-expanded=false |
| · · · · · · · · trace-line |  | 16 201 168.52 20 | flex row align:center justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.704 0.191 22.216) | rgba(0, 0, 0, 0) | data-status=error |
| · · · · · · · · · trace-icon |  | 16 203 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.704 0.191 22.216) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · svg |  | 16 203 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.704 0.191 22.216) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · · trace-title | Failed to run pnpm dev | 40 201 144.52 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.704 0.191 22.216) | rgba(0, 0, 0, 0) | overflow hidden; none ellipsis nowrap |
| · · · · · · · · trace-icon |  | 188.52 203 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.704 0.191 22.216) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · svg |  | 188.52 203 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.704 0.191 22.216) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · trace-line |  | 16 229 133.7 20 | flex row align:center justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · trace-icon |  | 16 231 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · svg |  | 16 231 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · trace-title | Denied rm -rf dist | 40 229 109.7 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none ellipsis nowrap |
| · · · · · · trace-line |  | 16 257 139.91 20 | flex row align:center justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-status=running |
| · · · · · · · trace-icon |  | 16 259 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · svg |  | 16 259 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · trace-title | Running pnpm test | 40 257 115.91 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none ellipsis nowrap |
| · · · preview-portal |  | 0 0 348 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 3: under "Output in a sheet" (348 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 348 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · button | Send message | 16 317 104.03 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 212 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · preview-portal |  | 0 0 348 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 4: under "Approval" (348 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 348 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · button | Send message | 16 317 104.03 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 212 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · preview-portal |  | 0 0 348 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
