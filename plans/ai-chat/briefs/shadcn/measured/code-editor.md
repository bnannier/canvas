# Measured: code-editor

Source: https://www.shadcn.io/ui/code-editor. Rendered values read with Playwright (headless Chromium), in the scheme the site loads by default (dark): use the colours for roles, not values.
Boxes are CSS px relative to the preview's top-left. Resting state only: hover, focus, open and
running states are not in this file unless the page renders them at load.

## Viewport 1280 px: 6 previews

### Preview 1: under "Explore UI" (638 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 638 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · code-editor |  | 40 82 558 286 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.1) | 14px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklch(0.205 0 0) | overflow hidden; rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0 |
| · · · · · code-editor-header |  | 41 83 556 40 | flex row align:center justify:normal wrap:nowrap | 12px | 0 12 0 12 | 0 0 0 0 | 0 0 1 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklab(0.269 0 0 / 0.5) |  |
| · · · · · · code-editor-dots |  | 53 97.5 42 10 | flex row align:center justify:normal wrap:nowrap | 6px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · code-editor-title | Counter.tsx | 107 92.75 442 19.5 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/19.5px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none ellipsis nowrap |
| · · · · · · code-editor-copy-button |  | 561 90.5 24 24 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-size=icon-xs data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · svg |  | 567 96.5 12 12 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · code-editor-content |  | 41 123 556 244 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow auto |
| · · · · · · · code-editor-code |  | 41 123 556 244 | block | normal | 12 16 12 16 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · code-editor-line | { useState } | 57 135 524 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · span | import | 57 137 46.97 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · span | from | 213.55 137 31.31 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · span | "react" | 252.69 137 54.8 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(165, 214, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · code-editor-line |  | 57 155 524 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · code-editor-line | () { | 57 175 524 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · span | export | 57 177 46.97 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · span | function | 111.8 177 62.63 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · span | Counter | 182.25 177 54.8 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · code-editor-line | [count, setCount] = ( ) | 57 195 524 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · span | const | 72.66 197 39.14 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · span | useState | 276.17 197 62.63 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · span | 0 | 346.63 197 7.83 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(121, 192, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · code-editor-line |  | 57 215 524 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · code-editor-line | ( | 57 235 524 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · span | return | 72.66 237 46.97 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · code-editor-line | <  ={() => (c => c + )}> | 57 255 524 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · span | button | 96.14 257 46.97 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(126, 231, 135) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · span | onClick | 150.94 257 54.8 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(121, 192, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · span | setCount | 268.36 257 62.63 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · span | 1 | 409.27 257 7.83 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(121, 192, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · code-editor-line | Count: {count} | 57 275 524 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · code-editor-line | </ > | 57 295 524 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · span | button | 103.97 297 46.97 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(126, 231, 135) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · code-editor-line | ) | 57 315 524 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · code-editor-line | } | 57 335 524 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · code-editor-textarea | import { useState } from "react"

export functio | 41 123 556 244 | block | normal | 12 16 12 16 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgba(0, 0, 0, 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · span | Tab indents. Press Escape, then Tab or Shift+Tab | 40 122 1 1 | block | normal | 0 0 0 0 | -1 -1 -1 -1 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · preview-portal |  | 0 0 638 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 2: under "Languages" (638 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 638 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · code-editor |  | 40 112 558 226 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.1) | 14px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklch(0.205 0 0) | overflow hidden; rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0 |
| · · · · · · code-editor-header |  | 41 113 556 40 | flex row align:center justify:normal wrap:nowrap | 12px | 0 12 0 12 | 0 0 0 0 | 0 0 1 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklab(0.269 0 0 / 0.5) |  |
| · · · · · · · code-editor-title | report.tsx | 53 122.75 279.25 19.5 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/19.5px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none ellipsis nowrap |
| · · · · · · · · button | TSX | 344.25 120.5 39.3 24 | flex row align:center justify:center wrap:nowrap | 4px | 0 8 0 8 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 12px/16px w500 ls:normal sans | oklch(0.985 0 0) | oklch(0.145 0 0) | data-size=xs data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · · button | HTML | 385.55 120.5 49.34 24 | flex row align:center justify:center wrap:nowrap | 4px | 0 8 0 8 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 12px/16px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-size=xs data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · · button | CSS | 436.89 120.5 40.11 24 | flex row align:center justify:center wrap:nowrap | 4px | 0 8 0 8 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 12px/16px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-size=xs data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · · button | JSON | 479 120.5 48.59 24 | flex row align:center justify:center wrap:nowrap | 4px | 0 8 0 8 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 12px/16px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-size=xs data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · · button | Python | 529.59 120.5 55.41 24 | flex row align:center justify:center wrap:nowrap | 4px | 0 8 0 8 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 12px/16px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-size=xs data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · code-editor-content |  | 41 153 556 184 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow auto |
| · · · · · · · · code-editor-code |  | 41 153 556 184 | block | normal | 12 16 12 16 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | ({ rate }: { : }) { | 57 165 524 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | export | 57 167 46.97 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | function | 111.8 167 62.63 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | Report | 182.25 167 46.97 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | rate | 330.97 167 31.31 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(121, 192, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | number | 377.94 167 46.97 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 166, 87) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | ( | 57 185 524 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | return | 72.66 187 46.97 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | <  = > | 57 205 524 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | article | 96.14 207 54.8 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(126, 231, 135) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | className | 158.77 207 70.45 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(121, 192, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | "card" | 237.05 207 46.97 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(165, 214, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | < >Weekly report</ > | 57 225 524 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | h2 | 111.8 227 15.66 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(126, 231, 135) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | h2 | 252.69 227 15.66 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(126, 231, 135) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | < >Signups rose {rate}% this week.</ > | 57 245 524 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | p | 111.8 247 7.83 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(126, 231, 135) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | p | 385.73 247 7.83 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(126, 231, 135) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | </ > | 57 265 524 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | article | 103.97 267 54.8 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(126, 231, 135) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | ) | 57 285 524 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | } | 57 305 524 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · code-editor-textarea | export function Report({ rate }: { rate: number  | 41 153 556 184 | block | normal | 12 16 12 16 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgba(0, 0, 0, 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · span | Tab indents. Press Escape, then Tab or Shift+Tab | 40 152 1 1 | block | normal | 0 0 0 0 | -1 -1 -1 -1 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · preview-portal |  | 0 0 638 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 3: under "Line numbers" (638 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 638 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · code-editor |  | 40 65 558 320 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.1) | 14px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklch(0.205 0 0) | overflow hidden; rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0 |
| · · · · · · code-editor-header |  | 41 66 556 40 | flex row align:center justify:normal wrap:nowrap | 12px | 0 12 0 12 | 0 0 0 0 | 0 0 1 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklab(0.269 0 0 / 0.5) |  |
| · · · · · · · code-editor-dots |  | 53 80.5 42 10 | flex row align:center justify:normal wrap:nowrap | 6px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · code-editor-title | use-debounce.ts | 107 75.75 442 19.5 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/19.5px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none ellipsis nowrap |
| · · · · · · · code-editor-copy-button |  | 561 73.5 24 24 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-size=icon-xs data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · · svg |  | 567 79.5 12 12 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · code-editor-content |  | 41 106 556 278 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow auto |
| · · · · · · · · code-editor-code |  | 41 106 564.59 684 | block | normal | 12 16 12 47.65 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | { useEffect, useState } | 88.64 118 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | import | 88.64 120 46.97 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | from | 331.28 120 31.31 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | "react" | 370.42 120 54.8 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(165, 214, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line |  | 88.64 138 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line |  | 88.64 158 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | /** | 88.64 160 23.48 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(139, 148, 158) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line |  | 88.64 178 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | * The value, once it has stopped changing for `d | 88.64 180 453.95 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(139, 148, 158) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line |  | 88.64 198 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | */ | 88.64 200 23.48 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(139, 148, 158) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | < >(value: , delay = ) { | 88.64 218 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | export | 88.64 220 46.97 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | function | 143.44 220 62.63 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | useDebounce | 213.89 220 86.09 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | T | 307.81 220 7.83 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 166, 87) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | T | 386.09 220 7.83 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 166, 87) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | 300 | 472.2 220 23.48 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(121, 192, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | [debounced, setDebounced] = (value) | 88.64 238 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | const | 104.3 240 39.14 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | useState | 370.42 240 62.63 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line |  | 88.64 258 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | (() => { | 88.64 278 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | useEffect | 104.3 280 70.45 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | timeout = (() => (value), delay) | 88.64 298 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | const | 119.95 300 39.14 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | setTimeout | 245.19 300 78.28 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | setDebounced | 378.27 300 93.92 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | () => (timeout) | 88.64 318 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | return | 119.95 320 46.97 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | clearTimeout | 221.72 320 93.92 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | }, [value, delay]) | 88.64 338 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line |  | 88.64 358 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | debounced | 88.64 378 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | return | 104.3 380 46.97 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | } | 88.64 398 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line |  | 88.64 418 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line |  | 88.64 438 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | // In a search box: query the server once typing | 88.64 440 438.3 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(139, 148, 158) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | (query: ) { | 88.64 458 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | export | 88.64 460 46.97 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | function | 143.44 460 62.63 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | useSearch | 213.89 460 70.45 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | string | 346.97 460 46.97 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 166, 87) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | debounced = (query, ) | 88.64 478 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | const | 104.3 480 39.14 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | useDebounce | 245.19 480 86.09 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | 250 | 393.91 480 23.48 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(121, 192, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | [results, setResults] = useState< []>([]) | 88.64 498 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | const | 104.3 500 39.14 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | string | 409.55 500 46.97 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 166, 87) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line |  | 88.64 518 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | (() => { | 88.64 538 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | useEffect | 104.3 540 70.45 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | (!debounced) { | 88.64 558 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | if | 119.95 560 15.66 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | ([]) | 88.64 578 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | setResults | 135.61 580 78.28 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line |  | 88.64 598 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | return | 135.61 600 46.97 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | } | 88.64 618 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | ( (debounced) ) | 88.64 638 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | fetch | 119.95 640 39.14 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | `/api/search?q= | 166.92 640 117.41 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(165, 214, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | ${ | 284.33 640 15.66 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | encodeURIComponent | 299.98 640 140.89 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | } | 526.97 640 7.83 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | ` | 534.8 640 7.83 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(165, 214, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | . ((response) => response. ()) | 88.64 658 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | then | 143.44 660 31.31 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(121, 192, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | json | 362.59 660 31.31 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(121, 192, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | . (setResults) | 88.64 678 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | then | 143.44 680 31.31 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(121, 192, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | }, [debounced]) | 88.64 698 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line |  | 88.64 718 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | results | 88.64 738 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | return | 104.3 740 46.97 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | } | 88.64 758 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · code-editor-textarea | import { useEffect, useState } from "react"

/** | 41 106 564.59 684 | block | normal | 12 16 12 47.65 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgba(0, 0, 0, 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · span | Tab indents. Press Escape, then Tab or Shift+Tab | 40 105 1 1 | block | normal | 0 0 0 0 | -1 -1 -1 -1 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · preview-portal |  | 0 0 638 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 4: under "Wrap" (638 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 638 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · code-editor |  | 95 52 448 346 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.1) | 14px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklch(0.205 0 0) | overflow hidden; rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0 |
| · · · · · · code-editor-header |  | 96 53 446 40 | flex row align:center justify:normal wrap:nowrap | 12px | 0 12 0 12 | 0 0 0 0 | 0 0 1 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklab(0.269 0 0 / 0.5) |  |
| · · · · · · · code-editor-title | CHANGELOG.md | 108 62.75 422 19.5 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/19.5px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none ellipsis nowrap |
| · · · · · · code-editor-content |  | 96 93 446 304 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow auto |
| · · · · · · · · code-editor-code |  | 96 93 446 304 | block | normal | 12 16 12 39.83 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line |  | 135.81 105 390.19 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | # Release notes | 135.81 107 117.41 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(121, 192, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line |  | 135.81 125 390.19 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line |  | 135.81 145 390.19 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | ## 1.4.0 | 135.81 147 62.63 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(121, 192, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line |  | 135.81 165 390.19 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | Reports now load in about half the time, because | 135.81 185 390.19 60 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | - | 135.81 187 15.66 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(139, 148, 158) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | The export button writes a CSV with one row per  | 135.81 245 390.19 60 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | - | 135.81 247 15.66 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(139, 148, 158) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line |  | 135.81 305 390.19 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | Upgrading from 1.3 needs no migration. Clear the | 135.81 325 390.19 60 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | > | 135.81 327 7.83 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(139, 148, 158) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · code-editor-textarea | # Release notes

## 1.4.0

- Reports now load in | 96 93 446 304 | block | normal | 12 16 12 39.83 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgba(0, 0, 0, 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · span | Tab indents. Press Escape, then Tab or Shift+Tab | 95 92 1 1 | block | normal | 0 0 0 0 | -1 -1 -1 -1 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · preview-portal |  | 0 0 638 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 5: under "Typing" (638 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 638 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · code-editor |  | 40 65 558 320 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.1) | 14px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklch(0.205 0 0) | overflow hidden; rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0 |
| · · · · · · code-editor-header |  | 41 66 556 40 | flex row align:center justify:normal wrap:nowrap | 12px | 0 12 0 12 | 0 0 0 0 | 0 0 1 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklab(0.269 0 0 / 0.5) |  |
| · · · · · · · code-editor-dots |  | 53 80.5 42 10 | flex row align:center justify:normal wrap:nowrap | 6px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · code-editor-title | Counter.tsx | 107 75.75 395.66 19.5 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/19.5px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none ellipsis nowrap |
| · · · · · · · button | Replay | 514.66 73.5 70.34 24 | flex row align:center justify:center wrap:nowrap | 4px | 0 8 0 8 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 12px/16px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-size=xs data-state=idle data-variant=ghost; opacity 0.5; none clip nowrap |
| · · · · · · · · svg |  | 523.66 79.5 12 12 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 12px/16px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · code-editor-content |  | 41 106 556 278 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow auto |
| · · · · · · · · code-editor-code |  | 41 106 556 278 | block | normal | 12 16 12 16 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | { useState } | 57 118 524 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | import | 57 120 46.97 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | from | 213.55 120 31.31 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | "react" | 252.69 120 54.8 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(165, 214, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line |  | 57 138 524 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | () { | 57 158 524 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | export | 57 160 46.97 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | function | 111.8 160 62.63 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | Counter | 182.25 160 54.8 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | [count, setCount] = useState | 57 178 524 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | const | 72.66 180 39.14 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · code-editor-textarea | import { useState } from "react"

export functio | 41 106 556 278 | block | normal | 12 16 12 16 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgba(0, 0, 0, 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · span | Tab indents. Press Escape, then Tab or Shift+Tab | 40 105 1 1 | block | normal | 0 0 0 0 | -1 -1 -1 -1 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · preview-portal |  | 0 0 638 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 6: under "Theme" (638 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 638 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · code-editor |  | 40 132 558 186 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.1) | 14px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklch(0.205 0 0) | overflow hidden; rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0 |
| · · · · · · code-editor-header |  | 41 133 556 40 | flex row align:center justify:normal wrap:nowrap | 12px | 0 12 0 12 | 0 0 0 0 | 0 0 1 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklab(0.269 0 0 / 0.5) |  |
| · · · · · · · code-editor-title | greet.js | 53 142.75 320.17 19.5 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/19.5px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none ellipsis nowrap |
| · · · · · · · · button | GitHub | 385.17 140.5 55.64 24 | flex row align:center justify:center wrap:nowrap | 4px | 0 8 0 8 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 12px/16px w500 ls:normal sans | oklch(0.985 0 0) | oklch(0.145 0 0) | data-size=xs data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · · button | Accent | 442.81 140.5 55.59 24 | flex row align:center justify:center wrap:nowrap | 4px | 0 8 0 8 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 12px/16px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-size=xs data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · · button | Mono | 500.41 140.5 48.59 24 | flex row align:center justify:center wrap:nowrap | 4px | 0 8 0 8 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 12px/16px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-size=xs data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · code-editor-copy-button |  | 561 140.5 24 24 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-size=icon-xs data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · · svg |  | 567 146.5 12 12 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · code-editor-content |  | 41 173 556 144 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow auto |
| · · · · · · · · code-editor-code |  | 41 173 556 144 | block | normal | 12 16 12 16 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line |  | 57 185 524 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | // Greets each person once, in the order they jo | 57 187 414.83 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(139, 148, 158) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | people = [ , , ] | 57 205 524 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | const | 57 207 39.14 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | "Ada" | 182.23 207 39.14 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(165, 214, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | "Grace" | 237.03 207 54.8 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(165, 214, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | "Linus" | 307.48 207 54.8 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(165, 214, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line |  | 57 225 524 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | ( [index, name] people. ()) { | 57 245 524 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | for | 57 247 23.48 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | const | 96.14 247 39.14 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | of | 252.69 247 15.66 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | entries | 330.97 247 54.8 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(121, 192, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | console. ( index + name ) | 57 265 524 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | log | 135.28 267 23.48 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(121, 192, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | ` | 166.59 267 7.83 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(165, 214, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | ${ | 174.42 267 15.66 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | 1 | 252.7 267 7.83 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(121, 192, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | } | 260.53 267 7.83 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | . Hello, | 268.36 267 70.45 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(165, 214, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | ${ | 338.81 267 15.66 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | } | 385.78 267 7.83 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | !` | 393.61 267 15.66 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(165, 214, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | } | 57 285 524 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · code-editor-textarea | // Greets each person once, in the order they jo | 41 173 556 144 | block | normal | 12 16 12 16 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgba(0, 0, 0, 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · span | Tab indents. Press Escape, then Tab or Shift+Tab | 40 172 1 1 | block | normal | 0 0 0 0 | -1 -1 -1 -1 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · preview-portal |  | 0 0 638 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

## Viewport 390 px: 6 previews

### Preview 1: under "Explore UI" (348 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 348 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · code-editor |  | 16 82 316 286 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.1) | 14px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklch(0.205 0 0) | overflow hidden; rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0 |
| · · · · · code-editor-header |  | 17 83 314 40 | flex row align:center justify:normal wrap:nowrap | 12px | 0 12 0 12 | 0 0 0 0 | 0 0 1 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklab(0.269 0 0 / 0.5) |  |
| · · · · · · code-editor-dots |  | 29 97.5 42 10 | flex row align:center justify:normal wrap:nowrap | 6px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · code-editor-title | Counter.tsx | 83 92.75 200 19.5 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/19.5px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none ellipsis nowrap |
| · · · · · · code-editor-copy-button |  | 295 90.5 24 24 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-size=icon-xs data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · svg |  | 301 96.5 12 12 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · code-editor-content |  | 17 123 314 244 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow auto |
| · · · · · · · code-editor-code |  | 17 123 415.58 244 | block | normal | 12 16 12 16 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · code-editor-line | { useState } | 33 135 383.58 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · span | import | 33 137 46.97 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · span | from | 189.55 137 31.31 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · span | "react" | 228.69 137 54.8 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(165, 214, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · code-editor-line |  | 33 155 383.58 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · code-editor-line | () { | 33 175 383.58 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · span | export | 33 177 46.97 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · span | function | 87.8 177 62.63 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · span | Counter | 158.25 177 54.8 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · code-editor-line | [count, setCount] = ( ) | 33 195 383.58 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · span | const | 48.66 197 39.14 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · span | useState | 252.17 197 62.63 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · span | 0 | 322.63 197 7.83 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(121, 192, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · code-editor-line |  | 33 215 383.58 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · code-editor-line | ( | 33 235 383.58 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · span | return | 48.66 237 46.97 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · code-editor-line | <  ={() => (c => c + )}> | 33 255 383.58 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · span | button | 72.14 257 46.97 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(126, 231, 135) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · span | onClick | 126.94 257 54.8 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(121, 192, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · span | setCount | 244.36 257 62.63 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · span | 1 | 385.27 257 7.83 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(121, 192, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · code-editor-line | Count: {count} | 33 275 383.58 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · code-editor-line | </ > | 33 295 383.58 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · span | button | 79.97 297 46.97 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(126, 231, 135) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · code-editor-line | ) | 33 315 383.58 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · code-editor-line | } | 33 335 383.58 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · code-editor-textarea | import { useState } from "react"

export functio | 17 123 415.58 244 | block | normal | 12 16 12 16 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgba(0, 0, 0, 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · span | Tab indents. Press Escape, then Tab or Shift+Tab | 16 122 1 1 | block | normal | 0 0 0 0 | -1 -1 -1 -1 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · preview-portal |  | 0 0 348 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 2: under "Languages" (348 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 348 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · code-editor |  | 16 112 316 226 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.1) | 14px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklch(0.205 0 0) | overflow hidden; rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0 |
| · · · · · · code-editor-header |  | 17 113 314 40 | flex row align:center justify:normal wrap:nowrap | 12px | 0 12 0 12 | 0 0 0 0 | 0 0 1 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklab(0.269 0 0 / 0.5) |  |
| · · · · · · · code-editor-title | report.tsx | 29 122.75 37.25 19.5 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/19.5px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none ellipsis nowrap |
| · · · · · · · · button | TSX | 78.25 120.5 39.3 24 | flex row align:center justify:center wrap:nowrap | 4px | 0 8 0 8 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 12px/16px w500 ls:normal sans | oklch(0.985 0 0) | oklch(0.145 0 0) | data-size=xs data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · · button | HTML | 119.55 120.5 49.34 24 | flex row align:center justify:center wrap:nowrap | 4px | 0 8 0 8 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 12px/16px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-size=xs data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · · button | CSS | 170.89 120.5 40.11 24 | flex row align:center justify:center wrap:nowrap | 4px | 0 8 0 8 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 12px/16px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-size=xs data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · · button | JSON | 213 120.5 48.59 24 | flex row align:center justify:center wrap:nowrap | 4px | 0 8 0 8 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 12px/16px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-size=xs data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · · button | Python | 263.59 120.5 55.41 24 | flex row align:center justify:center wrap:nowrap | 4px | 0 8 0 8 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 12px/16px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-size=xs data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · code-editor-content |  | 17 153 314 184 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow auto |
| · · · · · · · · code-editor-code |  | 17 153 439.05 184 | block | normal | 12 16 12 16 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | ({ rate }: { : }) { | 33 165 407.05 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | export | 33 167 46.97 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | function | 87.8 167 62.63 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | Report | 158.25 167 46.97 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | rate | 306.97 167 31.31 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(121, 192, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | number | 353.94 167 46.97 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 166, 87) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | ( | 33 185 407.05 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | return | 48.66 187 46.97 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | <  = > | 33 205 407.05 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | article | 72.14 207 54.8 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(126, 231, 135) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | className | 134.77 207 70.45 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(121, 192, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | "card" | 213.05 207 46.97 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(165, 214, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | < >Weekly report</ > | 33 225 407.05 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | h2 | 87.8 227 15.66 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(126, 231, 135) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | h2 | 228.69 227 15.66 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(126, 231, 135) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | < >Signups rose {rate}% this week.</ > | 33 245 407.05 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | p | 87.8 247 7.83 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(126, 231, 135) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | p | 361.73 247 7.83 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(126, 231, 135) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | </ > | 33 265 407.05 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | article | 79.97 267 54.8 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(126, 231, 135) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | ) | 33 285 407.05 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | } | 33 305 407.05 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · code-editor-textarea | export function Report({ rate }: { rate: number  | 17 153 439.05 184 | block | normal | 12 16 12 16 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgba(0, 0, 0, 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · span | Tab indents. Press Escape, then Tab or Shift+Tab | 16 152 1 1 | block | normal | 0 0 0 0 | -1 -1 -1 -1 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · preview-portal |  | 0 0 348 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 3: under "Line numbers" (348 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 348 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · code-editor |  | 16 65 316 320 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.1) | 14px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklch(0.205 0 0) | overflow hidden; rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0 |
| · · · · · · code-editor-header |  | 17 66 314 40 | flex row align:center justify:normal wrap:nowrap | 12px | 0 12 0 12 | 0 0 0 0 | 0 0 1 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklab(0.269 0 0 / 0.5) |  |
| · · · · · · · code-editor-dots |  | 29 80.5 42 10 | flex row align:center justify:normal wrap:nowrap | 6px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · code-editor-title | use-debounce.ts | 83 75.75 200 19.5 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/19.5px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none ellipsis nowrap |
| · · · · · · · code-editor-copy-button |  | 295 73.5 24 24 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-size=icon-xs data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · · svg |  | 301 79.5 12 12 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · code-editor-content |  | 17 106 314 278 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow auto |
| · · · · · · · · code-editor-code |  | 17 106 564.59 684 | block | normal | 12 16 12 47.65 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | { useEffect, useState } | 64.64 118 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | import | 64.64 120 46.97 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | from | 307.28 120 31.31 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | "react" | 346.42 120 54.8 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(165, 214, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line |  | 64.64 138 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line |  | 64.64 158 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | /** | 64.64 160 23.48 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(139, 148, 158) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line |  | 64.64 178 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | * The value, once it has stopped changing for `d | 64.64 180 453.95 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(139, 148, 158) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line |  | 64.64 198 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | */ | 64.64 200 23.48 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(139, 148, 158) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | < >(value: , delay = ) { | 64.64 218 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | export | 64.64 220 46.97 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | function | 119.44 220 62.63 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | useDebounce | 189.89 220 86.09 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | T | 283.81 220 7.83 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 166, 87) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | T | 362.09 220 7.83 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 166, 87) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | 300 | 448.2 220 23.48 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(121, 192, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | [debounced, setDebounced] = (value) | 64.64 238 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | const | 80.3 240 39.14 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | useState | 346.42 240 62.63 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line |  | 64.64 258 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | (() => { | 64.64 278 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | useEffect | 80.3 280 70.45 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | timeout = (() => (value), delay) | 64.64 298 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | const | 95.95 300 39.14 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | setTimeout | 221.19 300 78.28 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | setDebounced | 354.27 300 93.92 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | () => (timeout) | 64.64 318 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | return | 95.95 320 46.97 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | clearTimeout | 197.72 320 93.92 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | }, [value, delay]) | 64.64 338 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line |  | 64.64 358 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | debounced | 64.64 378 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | return | 80.3 380 46.97 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | } | 64.64 398 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line |  | 64.64 418 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line |  | 64.64 438 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | // In a search box: query the server once typing | 64.64 440 438.3 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(139, 148, 158) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | (query: ) { | 64.64 458 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | export | 64.64 460 46.97 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | function | 119.44 460 62.63 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | useSearch | 189.89 460 70.45 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | string | 322.97 460 46.97 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 166, 87) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | debounced = (query, ) | 64.64 478 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | const | 80.3 480 39.14 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | useDebounce | 221.19 480 86.09 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | 250 | 369.91 480 23.48 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(121, 192, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | [results, setResults] = useState< []>([]) | 64.64 498 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | const | 80.3 500 39.14 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | string | 385.55 500 46.97 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 166, 87) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line |  | 64.64 518 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | (() => { | 64.64 538 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | useEffect | 80.3 540 70.45 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | (!debounced) { | 64.64 558 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | if | 95.95 560 15.66 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | ([]) | 64.64 578 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | setResults | 111.61 580 78.28 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line |  | 64.64 598 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | return | 111.61 600 46.97 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | } | 64.64 618 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | ( (debounced) ) | 64.64 638 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | fetch | 95.95 640 39.14 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | `/api/search?q= | 142.92 640 117.41 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(165, 214, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | ${ | 260.33 640 15.66 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | encodeURIComponent | 275.98 640 140.89 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | } | 502.97 640 7.83 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | ` | 510.8 640 7.83 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(165, 214, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | . ((response) => response. ()) | 64.64 658 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | then | 119.44 660 31.31 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(121, 192, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | json | 338.59 660 31.31 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(121, 192, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | . (setResults) | 64.64 678 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | then | 119.44 680 31.31 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(121, 192, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | }, [debounced]) | 64.64 698 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line |  | 64.64 718 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | results | 64.64 738 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | return | 80.3 740 46.97 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | } | 64.64 758 500.95 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · code-editor-textarea | import { useEffect, useState } from "react"

/** | 17 106 564.59 684 | block | normal | 12 16 12 47.65 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgba(0, 0, 0, 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · span | Tab indents. Press Escape, then Tab or Shift+Tab | 16 105 1 1 | block | normal | 0 0 0 0 | -1 -1 -1 -1 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · preview-portal |  | 0 0 348 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 4: under "Wrap" (348 x 514)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 348 514 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · code-editor |  | 16 24 316 466 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.1) | 14px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklch(0.205 0 0) | overflow hidden; rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0 |
| · · · · · · code-editor-header |  | 17 25 314 40 | flex row align:center justify:normal wrap:nowrap | 12px | 0 12 0 12 | 0 0 0 0 | 0 0 1 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklab(0.269 0 0 / 0.5) |  |
| · · · · · · · code-editor-title | CHANGELOG.md | 29 34.75 290 19.5 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/19.5px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none ellipsis nowrap |
| · · · · · · code-editor-content |  | 17 65 314 424 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow auto |
| · · · · · · · · code-editor-code |  | 17 65 314 424 | block | normal | 12 16 12 39.83 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line |  | 56.81 77 258.19 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | # Release notes | 56.81 79 117.41 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(121, 192, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line |  | 56.81 97 258.19 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line |  | 56.81 117 258.19 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | ## 1.4.0 | 56.81 119 62.63 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(121, 192, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line |  | 56.81 137 258.19 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | Reports now load in about half the time, because | 56.81 157 258.19 100 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | - | 56.81 159 15.66 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(139, 148, 158) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | The export button writes a CSV with one row per  | 56.81 257 258.19 100 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | - | 56.81 259 15.66 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(139, 148, 158) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line |  | 56.81 357 258.19 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | Upgrading from 1.3 needs no migration. Clear the | 56.81 377 258.19 100 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | > | 56.81 379 7.83 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(139, 148, 158) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · code-editor-textarea | # Release notes

## 1.4.0

- Reports now load in | 17 65 314 424 | block | normal | 12 16 12 39.83 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgba(0, 0, 0, 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · span | Tab indents. Press Escape, then Tab or Shift+Tab | 16 64 1 1 | block | normal | 0 0 0 0 | -1 -1 -1 -1 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · preview-portal |  | 0 0 348 514 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 5: under "Typing" (348 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 348 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · code-editor |  | 16 65 316 320 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.1) | 14px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklch(0.205 0 0) | overflow hidden; rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0 |
| · · · · · · code-editor-header |  | 17 66 314 40 | flex row align:center justify:normal wrap:nowrap | 12px | 0 12 0 12 | 0 0 0 0 | 0 0 1 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklab(0.269 0 0 / 0.5) |  |
| · · · · · · · code-editor-dots |  | 29 80.5 42 10 | flex row align:center justify:normal wrap:nowrap | 6px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · code-editor-title | Counter.tsx | 83 75.75 153.66 19.5 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/19.5px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none ellipsis nowrap |
| · · · · · · · button | Replay | 248.66 73.5 70.34 24 | flex row align:center justify:center wrap:nowrap | 4px | 0 8 0 8 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 12px/16px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-size=xs data-state=idle data-variant=ghost; opacity 0.5; none clip nowrap |
| · · · · · · · · svg |  | 257.66 79.5 12 12 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 12px/16px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · code-editor-content |  | 17 106 314 278 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow auto |
| · · · · · · · · code-editor-code |  | 17 106 337.28 278 | block | normal | 12 16 12 16 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | { useState } | 33 118 305.28 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | import | 33 120 46.97 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | from | 189.55 120 31.31 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | "react" | 228.69 120 54.8 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(165, 214, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line |  | 33 138 305.28 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | () { | 33 158 305.28 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | export | 33 160 46.97 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | function | 87.8 160 62.63 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | Counter | 158.25 160 54.8 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | [count, setCount] = ( ) | 33 178 305.28 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | const | 48.66 180 39.14 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | useState | 252.17 180 62.63 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | 0 | 322.63 180 7.83 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(121, 192, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line |  | 33 198 305.28 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | retur | 33 218 305.28 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · code-editor-textarea | import { useState } from "react"

export functio | 17 106 337.28 278 | block | normal | 12 16 12 16 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgba(0, 0, 0, 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · span | Tab indents. Press Escape, then Tab or Shift+Tab | 16 105 1 1 | block | normal | 0 0 0 0 | -1 -1 -1 -1 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · preview-portal |  | 0 0 348 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 6: under "Theme" (348 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 348 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · code-editor |  | 16 132 316 186 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.1) | 14px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklch(0.205 0 0) | overflow hidden; rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0 |
| · · · · · · code-editor-header |  | 17 133 314 40 | flex row align:center justify:normal wrap:nowrap | 12px | 0 12 0 12 | 0 0 0 0 | 0 0 1 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklab(0.269 0 0 / 0.5) |  |
| · · · · · · · code-editor-title | greet.js | 29 142.75 78.17 19.5 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/19.5px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none ellipsis nowrap |
| · · · · · · · · button | GitHub | 119.17 140.5 55.64 24 | flex row align:center justify:center wrap:nowrap | 4px | 0 8 0 8 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 12px/16px w500 ls:normal sans | oklch(0.985 0 0) | oklch(0.145 0 0) | data-size=xs data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · · button | Accent | 176.81 140.5 55.59 24 | flex row align:center justify:center wrap:nowrap | 4px | 0 8 0 8 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 12px/16px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-size=xs data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · · button | Mono | 234.41 140.5 48.59 24 | flex row align:center justify:center wrap:nowrap | 4px | 0 8 0 8 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 12px/16px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-size=xs data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · code-editor-copy-button |  | 295 140.5 24 24 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 8px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-size=icon-xs data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · · svg |  | 301 146.5 12 12 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · code-editor-content |  | 17 173 314 144 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow auto |
| · · · · · · · · code-editor-code |  | 17 173 446.83 144 | block | normal | 12 16 12 16 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line |  | 33 185 414.83 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | // Greets each person once, in the order they jo | 33 187 414.83 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(139, 148, 158) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | people = [ , , ] | 33 205 414.83 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | const | 33 207 39.14 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | "Ada" | 158.23 207 39.14 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(165, 214, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | "Grace" | 213.03 207 54.8 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(165, 214, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | "Linus" | 283.48 207 54.8 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(165, 214, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line |  | 33 225 414.83 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | ( [index, name] people. ()) { | 33 245 414.83 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | for | 33 247 23.48 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | const | 72.14 247 39.14 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | of | 228.69 247 15.66 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(255, 123, 114) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | entries | 306.97 247 54.8 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(121, 192, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | console. ( index + name ) | 33 265 414.83 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | log | 111.28 267 23.48 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(121, 192, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | ` | 142.59 267 7.83 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(165, 214, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | ${ | 150.42 267 15.66 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | 1 | 228.7 267 7.83 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(121, 192, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | } | 236.53 267 7.83 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | . Hello, | 244.36 267 70.45 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(165, 214, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | ${ | 314.81 267 15.66 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | } | 361.78 267 7.83 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(210, 168, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · · span | !` | 369.61 267 15.66 15 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgb(165, 214, 255) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · code-editor-line | } | 33 285 414.83 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · code-editor-textarea | // Greets each person once, in the order they jo | 17 173 446.83 144 | block | normal | 12 16 12 16 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 13px/20px w400 ls:normal mono | rgba(0, 0, 0, 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · · span | Tab indents. Press Escape, then Tab or Shift+Tab | 16 172 1 1 | block | normal | 0 0 0 0 | -1 -1 -1 -1 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · preview-portal |  | 0 0 348 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
