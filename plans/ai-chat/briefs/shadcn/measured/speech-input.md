# Measured: speech-input

Source: https://www.shadcn.io/ui/speech-input. Rendered values read with Playwright (headless Chromium), in the scheme the site loads by default (dark): use the colours for roles, not values.
Boxes are CSS px relative to the preview's top-left. Resting state only: hover, focus, open and
running states are not in this file unless the page renders them at load.

## Viewport 1280 px: 6 previews

### Preview 1: under "Explore UI" (638 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 638 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · speech-input |  | 301 172 36 36 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-state=idle |
| · · · · · · speech-input-button |  | 301 172 36 36 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 3.35544e+07px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | oklch(0.922 0 0) | data-size=icon-lg data-state=idle data-variant=default; none clip nowrap |
| · · · · · · · svg |  | 311 182 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · p | Press the microphone and start speaking. | 160 241 318 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · preview-portal |  | 0 0 638 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 2: under "Prompt input" (638 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 638 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · input-group |  | 63 153 512 112 | flex column align:center justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.12) | opacity 0.5 |
| · · · · · · · · input-group-control |  | 64 154 510 64 | flex row align:normal justify:normal wrap:nowrap | normal | 12 12 12 12 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.15) | 0px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow auto; rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0 |
| · · · · · · · · input-group-addon |  | 64 218 510 46 | flex row align:center justify:flex-end wrap:nowrap | 8px | 6 10 8 10 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · speech-input |  | 496 226 28 28 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-state=idle |
| · · · · · · · · · · speech-input-button |  | 496 226 28 28 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 3.35544e+07px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | oklab(1 0 0 / 0.045) | data-size=icon-sm data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · · · · · svg |  | 502 232 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · · · · input-group-button |  | 532 224 32 32 | flex row align:center justify:center wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 3.35544e+07px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | oklch(0.922 0 0) | data-size=icon-sm data-state=idle data-variant=default; opacity 0.5; none clip nowrap; rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0 |
| · · · · · · · · · · svg |  | 540 232 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · p | What you say joins the message as you go. | 63 277 512 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · preview-portal |  | 0 0 638 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 3: under "Transcription service" (638 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 638 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · speech-input |  | 301 172 36 36 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-state=idle |
| · · · · · · · speech-input-button |  | 301 172 36 36 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 3.35544e+07px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | oklch(0.922 0 0) | data-size=icon-lg data-state=idle data-variant=default; none clip nowrap |
| · · · · · · · · svg |  | 311 182 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · · p | Press the microphone, speak, then press it again | 160 241 318 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · preview-portal |  | 0 0 638 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 4: under "Language" (638 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 638 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · native-select-wrapper |  | 143 169 308 32 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-size=default |
| · · · · · · · · native-select |  | 143 169 308 32 | inline-block | normal | 4 32 4 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=default; overflow clip |
| · · · · · · · · · native-select-option | English (US) | -337 1182.73 0 0 | block | 7px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | rgb(255, 255, 255) | rgb(18, 18, 18) | none clip nowrap |
| · · · · · · · · · native-select-option | English (UK) | -337 1182.73 0 0 | block | 7px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | rgb(255, 255, 255) | rgb(18, 18, 18) | none clip nowrap |
| · · · · · · · · · native-select-option | Français | -337 1182.73 0 0 | block | 7px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | rgb(255, 255, 255) | rgb(18, 18, 18) | none clip nowrap |
| · · · · · · · · · native-select-option | Español | -337 1182.73 0 0 | block | 7px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | rgb(255, 255, 255) | rgb(18, 18, 18) | none clip nowrap |
| · · · · · · · · · native-select-option | Deutsch | -337 1182.73 0 0 | block | 7px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | rgb(255, 255, 255) | rgb(18, 18, 18) | none clip nowrap |
| · · · · · · · · · native-select-option | 日本語 | -337 1182.73 0 0 | block | 7px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | rgb(255, 255, 255) | rgb(18, 18, 18) | none clip nowrap |
| · · · · · · · · native-select-icon |  | 425 177 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · speech-input |  | 463 169 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-state=idle |
| · · · · · · · · speech-input-button |  | 463 169 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 3.35544e+07px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | oklch(0.922 0 0) | data-size=icon data-state=idle data-variant=default; none clip nowrap |
| · · · · · · · · · svg |  | 471 177 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · p | Listening in en-US once you press the microphone | 143 217 352 64 | block | normal | 12 12 12 12 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.1) | 10px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | oklab(0.269 0 0 / 0.5) |  |
| · · · preview-portal |  | 0 0 638 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 5: under "Sizes" (638 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 638 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · speech-input |  | 255 211 28 28 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-state=idle |
| · · · · · · · speech-input-button |  | 255 211 28 28 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 3.35544e+07px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | oklch(0.922 0 0) | data-size=icon-sm data-state=idle data-variant=default; none clip nowrap |
| · · · · · · · · svg |  | 261 217 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · speech-input |  | 299 209 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-state=idle |
| · · · · · · · speech-input-button |  | 299 209 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 3.35544e+07px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | oklch(0.922 0 0) | data-size=icon data-state=idle data-variant=default; none clip nowrap |
| · · · · · · · · svg |  | 307 217 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · speech-input |  | 347 207 36 36 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-state=idle |
| · · · · · · · speech-input-button |  | 347 207 36 36 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 3.35544e+07px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | oklch(0.922 0 0) | data-size=icon-lg data-state=idle data-variant=default; none clip nowrap |
| · · · · · · · · svg |  | 357 217 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · preview-portal |  | 0 0 638 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 6: under "Variants" (638 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 638 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · speech-input |  | 231 209 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-state=idle |
| · · · · · · · speech-input-button |  | 231 209 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 3.35544e+07px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | oklch(0.922 0 0) | data-size=icon data-state=idle data-variant=default; none clip nowrap |
| · · · · · · · · svg |  | 239 217 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · speech-input |  | 279 209 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-state=idle |
| · · · · · · · speech-input-button |  | 279 209 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 3.35544e+07px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | oklch(0.269 0 0) | data-size=icon data-state=idle data-variant=secondary; none clip nowrap |
| · · · · · · · · svg |  | 287 217 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · speech-input |  | 327 209 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-state=idle |
| · · · · · · · speech-input-button |  | 327 209 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 3.35544e+07px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=icon data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · · svg |  | 335 217 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · speech-input |  | 375 209 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-state=idle |
| · · · · · · · speech-input-button |  | 375 209 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 3.35544e+07px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-size=icon data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · · svg |  | 383 217 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · preview-portal |  | 0 0 638 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

## Viewport 390 px: 6 previews

### Preview 1: under "Explore UI" (348 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 348 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · speech-input |  | 156 162 36 36 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-state=idle |
| · · · · · · speech-input-button |  | 156 162 36 36 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 3.35544e+07px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | oklch(0.922 0 0) | data-size=icon-lg data-state=idle data-variant=default; none clip nowrap |
| · · · · · · · svg |  | 166 172 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · p | Press the microphone and start speaking. | 49 231 250 40 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · preview-portal |  | 0 0 348 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 2: under "Prompt input" (348 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 348 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · input-group |  | 16 149 316 120 | flex column align:center justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.12) | opacity 0.5 |
| · · · · · · · · input-group-control |  | 17 150 314 72 | flex row align:normal justify:normal wrap:nowrap | normal | 12 12 12 12 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.15) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow auto; rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0 |
| · · · · · · · · input-group-addon |  | 17 222 314 46 | flex row align:center justify:flex-end wrap:nowrap | 8px | 6 10 8 10 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · · speech-input |  | 253 230 28 28 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | data-state=idle |
| · · · · · · · · · · speech-input-button |  | 253 230 28 28 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 3.35544e+07px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | oklab(1 0 0 / 0.045) | data-size=icon-sm data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · · · · · svg |  | 259 236 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · · · · input-group-button |  | 289 228 32 32 | flex row align:center justify:center wrap:nowrap | 8px | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 3.35544e+07px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | oklch(0.922 0 0) | data-size=icon-sm data-state=idle data-variant=default; opacity 0.5; none clip nowrap; rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0 |
| · · · · · · · · · · svg |  | 297 236 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · p | What you say joins the message as you go. | 16 281 316 20 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · preview-portal |  | 0 0 348 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 3: under "Transcription service" (348 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 348 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · speech-input |  | 156 162 36 36 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-state=idle |
| · · · · · · · speech-input-button |  | 156 162 36 36 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 3.35544e+07px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | oklch(0.922 0 0) | data-size=icon-lg data-state=idle data-variant=default; none clip nowrap |
| · · · · · · · · svg |  | 166 172 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · · p | Press the microphone, speak, then press it again | 49 231 250 40 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · preview-portal |  | 0 0 348 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 4: under "Language" (348 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 348 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · native-select-wrapper |  | 32 168 240 32 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-size=default |
| · · · · · · · · native-select |  | 32 168 240 32 | inline-block | normal | 4 32 4 10 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 14px/20px w400 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=default; overflow clip |
| · · · · · · · · · native-select-option | English (US) | -21 1435.08 0 0 | block | 7px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | rgb(255, 255, 255) | rgb(18, 18, 18) | none clip nowrap |
| · · · · · · · · · native-select-option | English (UK) | -21 1435.08 0 0 | block | 7px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | rgb(255, 255, 255) | rgb(18, 18, 18) | none clip nowrap |
| · · · · · · · · · native-select-option | Français | -21 1435.08 0 0 | block | 7px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | rgb(255, 255, 255) | rgb(18, 18, 18) | none clip nowrap |
| · · · · · · · · · native-select-option | Español | -21 1435.08 0 0 | block | 7px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | rgb(255, 255, 255) | rgb(18, 18, 18) | none clip nowrap |
| · · · · · · · · · native-select-option | Deutsch | -21 1435.08 0 0 | block | 7px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | rgb(255, 255, 255) | rgb(18, 18, 18) | none clip nowrap |
| · · · · · · · · · native-select-option | 日本語 | -21 1435.08 0 0 | block | 7px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w400 ls:normal sans | rgb(255, 255, 255) | rgb(18, 18, 18) | none clip nowrap |
| · · · · · · · · native-select-icon |  | 246 176 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · · speech-input |  | 284 168 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-state=idle |
| · · · · · · · · speech-input-button |  | 284 168 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 3.35544e+07px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | oklch(0.922 0 0) | data-size=icon data-state=idle data-variant=default; none clip nowrap |
| · · · · · · · · · svg |  | 292 176 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · p | Listening in en-US once you press the microphone | 32 216 284 66 | block | normal | 12 12 12 12 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.1) | 10px | 14px/20px w400 ls:normal sans | oklch(0.708 0 0) | oklab(0.269 0 0 / 0.5) |  |
| · · · preview-portal |  | 0 0 348 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 5: under "Sizes" (348 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 348 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · speech-input |  | 110 211 28 28 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-state=idle |
| · · · · · · · speech-input-button |  | 110 211 28 28 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 3.35544e+07px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | oklch(0.922 0 0) | data-size=icon-sm data-state=idle data-variant=default; none clip nowrap |
| · · · · · · · · svg |  | 116 217 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · speech-input |  | 154 209 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-state=idle |
| · · · · · · · speech-input-button |  | 154 209 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 3.35544e+07px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | oklch(0.922 0 0) | data-size=icon data-state=idle data-variant=default; none clip nowrap |
| · · · · · · · · svg |  | 162 217 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · speech-input |  | 202 207 36 36 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-state=idle |
| · · · · · · · speech-input-button |  | 202 207 36 36 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 3.35544e+07px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | oklch(0.922 0 0) | data-size=icon-lg data-state=idle data-variant=default; none clip nowrap |
| · · · · · · · · svg |  | 212 217 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · preview-portal |  | 0 0 348 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 6: under "Variants" (348 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 348 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · speech-input |  | 86 209 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-state=idle |
| · · · · · · · speech-input-button |  | 86 209 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 3.35544e+07px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | oklch(0.922 0 0) | data-size=icon data-state=idle data-variant=default; none clip nowrap |
| · · · · · · · · svg |  | 94 217 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · speech-input |  | 134 209 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-state=idle |
| · · · · · · · speech-input-button |  | 134 209 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 3.35544e+07px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | oklch(0.269 0 0) | data-size=icon data-state=idle data-variant=secondary; none clip nowrap |
| · · · · · · · · svg |  | 142 217 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · speech-input |  | 182 209 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-state=idle |
| · · · · · · · speech-input-button |  | 182 209 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 3.35544e+07px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=icon data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · · svg |  | 190 217 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · speech-input |  | 230 209 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-state=idle |
| · · · · · · · speech-input-button |  | 230 209 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 3.35544e+07px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-size=icon data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · · svg |  | 238 217 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · preview-portal |  | 0 0 348 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
