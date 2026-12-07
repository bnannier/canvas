# Measured: terminal

Source: https://www.shadcn.io/ui/terminal. Rendered values read with Playwright (headless Chromium), in the scheme the site loads by default (dark): use the colours for roles, not values.
Boxes are CSS px relative to the preview's top-left. Resting state only: hover, focus, open and
running states are not in this file unless the page renders them at load.

## Viewport 1280 px: 3 previews

### Preview 1: under "Explore UI" (638 x 605)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 638 605.25 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · message |  | 127 64 384 40.75 | flex row-reverse align:normal justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · message-content |  | 127 64 384 40.75 | flex column align:normal justify:normal wrap:nowrap | 10px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · bubble |  | 266.31 64 244.69 40.75 | flex column align:normal justify:normal wrap:nowrap | 4px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-variant=muted |
| · · · · · · · · bubble-content | Run the checks, then build the app. | 266.31 64 244.69 40.75 | block | normal | 8 12 8 12 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 14px | 14px/22.75px w400 ls:normal sans | oklch(0.985 0 0) | oklch(0.269 0 0) | overflow hidden |
| · · · · · message |  | 127 120.75 384 376.5 | flex row align:normal justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · message-content |  | 127 120.75 384 376.5 | flex column align:normal justify:normal wrap:nowrap | 16px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · trace |  | 127 120.75 384 340.5 | flex column align:normal justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · trace-collapsible |  | 127 120.75 384 20 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-closed= |
| · · · · · · · · · trace-collapsible-trigger |  | 127 120.75 129.94 20 | flex row align:center justify:normal wrap:nowrap | 4px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 8px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | aria-expanded=false |
| · · · · · · · · · · trace-line |  | 127 120.75 109.94 20 | flex row align:center justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · trace-icon |  | 127 122.75 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · · svg |  | 127 122.75 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · · · · trace-title | Ran pnpm lint | 151 120.75 85.94 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none ellipsis nowrap |
| · · · · · · · · · · trace-icon |  | 240.94 122.75 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · svg |  | 240.94 122.75 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · trace-collapsible |  | 127 148.75 384 20 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-closed= |
| · · · · · · · · · trace-collapsible-trigger |  | 127 148.75 134.25 20 | flex row align:center justify:normal wrap:nowrap | 4px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 8px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | aria-expanded=false |
| · · · · · · · · · · trace-line |  | 127 148.75 114.25 20 | flex row align:center justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · trace-icon |  | 127 150.75 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · · svg |  | 127 150.75 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · · · · trace-title | Ran pnpm test | 151 148.75 90.25 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none ellipsis nowrap |
| · · · · · · · · · · trace-icon |  | 245.25 150.75 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · svg |  | 245.25 150.75 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · trace-collapsible |  | 127 176.75 384 284.5 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-open= |
| · · · · · · · · · trace-collapsible-trigger |  | 127 176.75 141.53 20 | flex row align:center justify:normal wrap:nowrap | 4px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 8px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-panel-open= aria-expanded=true |
| · · · · · · · · · · trace-line |  | 127 176.75 121.53 20 | flex row align:center justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · trace-icon |  | 127 178.75 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · · svg |  | 127 178.75 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · · · · trace-title | Ran pnpm build | 151 176.75 97.53 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none ellipsis nowrap |
| · · · · · · · · · · trace-icon |  | 252.53 178.75 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · svg |  | 252.53 178.75 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · · trace-collapsible-content |  | 127 196.75 384 264.5 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-open=; overflow hidden |
| · · · · · · · · · · trace-collapsible-content-inner |  | 134 220.75 377 236.5 | block | normal | 0 4 0 16 | 8 0 4 7 | 0 0 0 1 oklch(1 0 0 / 0.1) | 0px | 14px/22.75px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · code-block |  | 151 220.75 356 236.5 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 24 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 12px/16px w400 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-variant=default; overflow hidden |
| · · · · · · · · · · · · code-block-content |  | 152 221.75 354 234.5 | block | normal | 10 10 10 10 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 12px/19.5px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow auto |
| · · · · · · · · · · · · · code-block-code | > acme-chat@0.1.0 build
> next build

   ▲ Next. | 162 231.75 334 214.5 | grid | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 12px/19.5px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · p | Lint and tests pass, and the build compiled both | 127 477.25 384 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · button | Replay | 127 513.25 60.77 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · preview-portal |  | 0 0 638 605.25 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 2: under "Exit code" (638 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 638 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · trace |  | 127 58 384 334 | flex column align:normal justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · trace-line |  | 127 58 127.8 20 | flex row align:center justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · trace-icon |  | 127 60 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · svg |  | 127 60 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · trace-title | Ran pnpm install | 151 58 103.8 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none ellipsis nowrap |
| · · · · · · trace-collapsible |  | 127 86 384 306 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-open= |
| · · · · · · · trace-collapsible-trigger |  | 127 86 220.69 20 | flex row align:center justify:normal wrap:nowrap | 4px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 8px | 16px/24px w400 ls:normal sans | oklch(0.704 0.191 22.216) | rgba(0, 0, 0, 0) | data-panel-open= aria-expanded=true |
| · · · · · · · · trace-line |  | 127 86 200.69 20 | flex row align:center justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.704 0.191 22.216) | rgba(0, 0, 0, 0) | data-status=error |
| · · · · · · · · · trace-icon |  | 127 88 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.704 0.191 22.216) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · svg |  | 127 88 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.704 0.191 22.216) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · · trace-title | pnpm lint exited with code 1 | 151 86 176.69 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.704 0.191 22.216) | rgba(0, 0, 0, 0) | overflow hidden; none ellipsis nowrap |
| · · · · · · · · trace-icon |  | 331.69 88 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.704 0.191 22.216) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · svg |  | 331.69 88 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.704 0.191 22.216) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · trace-collapsible-content |  | 127 106 384 286 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-open=; overflow hidden |
| · · · · · · · · trace-collapsible-content-inner |  | 134 130 377 258 | block | normal | 0 4 0 16 | 8 0 4 7 | 0 0 0 1 oklch(1 0 0 / 0.1) | 0px | 16px/26px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-block |  | 151 130 356 258 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 24 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 12px/16px w400 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-variant=default; overflow hidden |
| · · · · · · · · · · code-block-content |  | 152 131 354 256 | block | normal | 10 10 10 10 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 12px/19.5px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow auto |
| · · · · · · · · · · · code-block-code | > acme-chat@0.1.0 lint
> eslint .

app/api/chat/ | 162 141 334 292.5 | grid | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 12px/19.5px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · preview-portal |  | 0 0 638 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 3: under "Follow output" (638 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 638 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · trace |  | 127 50 384 306 | flex column align:normal justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · trace-collapsible |  | 127 50 384 306 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-open= |
| · · · · · · · · trace-collapsible-trigger |  | 127 50 134.25 20 | flex row align:center justify:normal wrap:nowrap | 4px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 8px | 16px/24px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-panel-open= aria-expanded=true |
| · · · · · · · · · trace-line |  | 127 50 114.25 20 | flex row align:center justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · trace-icon |  | 127 52 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · svg |  | 127 52 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · · · trace-title | Ran  pnpm test | 151 50 90.25 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none ellipsis nowrap |
| · · · · · · · · · trace-icon |  | 245.25 52 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · svg |  | 245.25 52 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · trace-collapsible-content |  | 127 70 384 286 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-open=; overflow hidden |
| · · · · · · · · · trace-collapsible-content-inner |  | 134 94 377 258 | block | normal | 0 4 0 16 | 8 0 4 7 | 0 0 0 1 oklch(1 0 0 / 0.1) | 0px | 16px/26px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · code-block |  | 151 94 356 258 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 24 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 12px/16px w400 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-variant=default; overflow hidden |
| · · · · · · · · · · · code-block-content |  | 152 95 354 256 | block | normal | 10 10 10 10 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 12px/19.5px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow auto |
| · · · · · · · · · · · · code-block-code | > acme-chat@0.1.0 test
> vitest run --reporter v | 162 -537 334 877.5 | grid | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 12px/19.5px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · button | Replay | 127 372 60.77 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · preview-portal |  | 0 0 638 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

## Viewport 390 px: 3 previews

### Preview 1: under "Explore UI" (348 x 615)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 348 614.75 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · message |  | 16 48 316 40.75 | flex row-reverse align:normal justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · message-content |  | 16 48 316 40.75 | flex column align:normal justify:normal wrap:nowrap | 10px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · bubble |  | 87.31 48 244.69 40.75 | flex column align:normal justify:normal wrap:nowrap | 4px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-variant=muted |
| · · · · · · · · bubble-content | Run the checks, then build the app. | 87.31 48 244.69 40.75 | block | normal | 8 12 8 12 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 14px | 14px/22.75px w400 ls:normal sans | oklch(0.985 0 0) | oklch(0.269 0 0) | overflow hidden |
| · · · · · message |  | 16 104.75 316 418 | flex row align:normal justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · message-content |  | 16 104.75 316 418 | flex column align:normal justify:normal wrap:nowrap | 16px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · trace |  | 16 104.75 316 362 | flex column align:normal justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · trace-collapsible |  | 16 104.75 316 20 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-closed= |
| · · · · · · · · · trace-collapsible-trigger |  | 16 104.75 129.94 20 | flex row align:center justify:normal wrap:nowrap | 4px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 8px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | aria-expanded=false |
| · · · · · · · · · · trace-line |  | 16 104.75 109.94 20 | flex row align:center justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · trace-icon |  | 16 106.75 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · · svg |  | 16 106.75 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · · · · trace-title | Ran pnpm lint | 40 104.75 85.94 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none ellipsis nowrap |
| · · · · · · · · · · trace-icon |  | 129.94 106.75 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · svg |  | 129.94 106.75 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · trace-collapsible |  | 16 132.75 316 20 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-closed= |
| · · · · · · · · · trace-collapsible-trigger |  | 16 132.75 134.25 20 | flex row align:center justify:normal wrap:nowrap | 4px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 8px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | aria-expanded=false |
| · · · · · · · · · · trace-line |  | 16 132.75 114.25 20 | flex row align:center justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · trace-icon |  | 16 134.75 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · · svg |  | 16 134.75 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · · · · trace-title | Ran pnpm test | 40 132.75 90.25 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none ellipsis nowrap |
| · · · · · · · · · · trace-icon |  | 134.25 134.75 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · svg |  | 134.25 134.75 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · trace-collapsible |  | 16 160.75 316 306 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-open= |
| · · · · · · · · · trace-collapsible-trigger |  | 16 160.75 141.53 20 | flex row align:center justify:normal wrap:nowrap | 4px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 8px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-panel-open= aria-expanded=true |
| · · · · · · · · · · trace-line |  | 16 160.75 121.53 20 | flex row align:center justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · trace-icon |  | 16 162.75 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · · svg |  | 16 162.75 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · · · · trace-title | Ran pnpm build | 40 160.75 97.53 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none ellipsis nowrap |
| · · · · · · · · · · trace-icon |  | 141.53 162.75 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · svg |  | 141.53 162.75 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · · trace-collapsible-content |  | 16 180.75 316 286 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-open=; overflow hidden |
| · · · · · · · · · · trace-collapsible-content-inner |  | 23 204.75 309 258 | block | normal | 0 4 0 16 | 8 0 4 7 | 0 0 0 1 oklch(1 0 0 / 0.1) | 0px | 14px/22.75px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · code-block |  | 40 204.75 288 258 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 24 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 12px/16px w400 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-variant=default; overflow hidden |
| · · · · · · · · · · · · code-block-content |  | 41 205.75 286 256 | block | normal | 10 10 10 10 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 12px/19.5px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow auto |
| · · · · · · · · · · · · · code-block-code | > acme-chat@0.1.0 build
> next build

   ▲ Next. | 51 215.75 266 292.5 | grid | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 12px/19.5px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · p | Lint and tests pass, and the build compiled both | 16 482.75 316 40 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · button | Replay | 16 538.75 60.77 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · preview-portal |  | 0 0 348 614.75 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 2: under "Exit code" (348 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 348 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · trace |  | 16 58 316 334 | flex column align:normal justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · trace-line |  | 16 58 127.8 20 | flex row align:center justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · trace-icon |  | 16 60 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · svg |  | 16 60 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · trace-title | Ran pnpm install | 40 58 103.8 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none ellipsis nowrap |
| · · · · · · trace-collapsible |  | 16 86 316 306 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-open= |
| · · · · · · · trace-collapsible-trigger |  | 16 86 220.69 20 | flex row align:center justify:normal wrap:nowrap | 4px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 8px | 16px/24px w400 ls:normal sans | oklch(0.704 0.191 22.216) | rgba(0, 0, 0, 0) | data-panel-open= aria-expanded=true |
| · · · · · · · · trace-line |  | 16 86 200.69 20 | flex row align:center justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.704 0.191 22.216) | rgba(0, 0, 0, 0) | data-status=error |
| · · · · · · · · · trace-icon |  | 16 88 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.704 0.191 22.216) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · svg |  | 16 88 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.704 0.191 22.216) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · · trace-title | pnpm lint exited with code 1 | 40 86 176.69 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.704 0.191 22.216) | rgba(0, 0, 0, 0) | overflow hidden; none ellipsis nowrap |
| · · · · · · · · trace-icon |  | 220.69 88 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.704 0.191 22.216) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · svg |  | 220.69 88 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.704 0.191 22.216) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · trace-collapsible-content |  | 16 106 316 286 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-open=; overflow hidden |
| · · · · · · · · trace-collapsible-content-inner |  | 23 130 309 258 | block | normal | 0 4 0 16 | 8 0 4 7 | 0 0 0 1 oklch(1 0 0 / 0.1) | 0px | 16px/26px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-block |  | 40 130 288 258 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 24 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 12px/16px w400 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-variant=default; overflow hidden |
| · · · · · · · · · · code-block-content |  | 41 131 286 256 | block | normal | 10 10 10 10 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 12px/19.5px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow auto |
| · · · · · · · · · · · code-block-code | > acme-chat@0.1.0 lint
> eslint .

app/api/chat/ | 51 141 266 312 | grid | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 12px/19.5px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · preview-portal |  | 0 0 348 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 3: under "Follow output" (348 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 348 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · trace |  | 16 50 316 306 | flex column align:normal justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · trace-collapsible |  | 16 50 316 306 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-open= |
| · · · · · · · · trace-collapsible-trigger |  | 16 50 134.25 20 | flex row align:center justify:normal wrap:nowrap | 4px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 8px | 16px/24px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-panel-open= aria-expanded=true |
| · · · · · · · · · trace-line |  | 16 50 114.25 20 | flex row align:center justify:normal wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · trace-icon |  | 16 52 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · · svg |  | 16 52 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · · · trace-title | Ran  pnpm test | 40 50 90.25 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none ellipsis nowrap |
| · · · · · · · · · trace-icon |  | 134.25 52 16 16 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · svg |  | 134.25 52 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · trace-collapsible-content |  | 16 70 316 286 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-open=; overflow hidden |
| · · · · · · · · · trace-collapsible-content-inner |  | 23 94 309 258 | block | normal | 0 4 0 16 | 8 0 4 7 | 0 0 0 1 oklch(1 0 0 / 0.1) | 0px | 16px/26px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · code-block |  | 40 94 288 258 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 24 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 12px/16px w400 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-variant=default; overflow hidden |
| · · · · · · · · · · · code-block-content |  | 41 95 286 256 | block | normal | 10 10 10 10 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 12px/19.5px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow auto |
| · · · · · · · · · · · · code-block-code | > acme-chat@0.1.0 test
> vitest run --reporter v | 51 -556 266 897 | grid | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 12px/19.5px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · button | Replay | 16 372 60.77 28 | flex row align:center justify:center wrap:nowrap | 4px | 0 10 0 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 8px | 12.8px/18.2857px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=sm data-state=idle data-variant=outline; none clip nowrap |
| · · · preview-portal |  | 0 0 348 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
