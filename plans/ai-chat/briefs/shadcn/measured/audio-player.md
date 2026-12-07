# Measured: audio-player

Source: https://www.shadcn.io/ui/audio-player. Rendered values read with Playwright (headless Chromium), in the scheme the site loads by default (dark): use the colours for roles, not values.
Boxes are CSS px relative to the preview's top-left. Resting state only: hover, focus, open and
running states are not in this file unless the page renders them at load.

## Viewport 1280 px: 4 previews

### Preview 1: under "Explore UI" (638 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 638 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · audio-player |  | 95 200 448 50 | flex column align:normal justify:normal wrap:nowrap | normal | 8 8 8 8 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.1) | 10px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklch(0.145 0 0) | data-state=paused |
| · · · · · audio-player-control-bar |  | 104 209 430 32 | flex row align:center justify:normal wrap:nowrap | 4px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · audio-player-play-button |  | 104 209 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=icon data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · svg |  | 112 217 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · audio-player-seek-backward-button |  | 140 209 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=icon data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · svg |  | 148 217 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · audio-player-seek-forward-button |  | 176 209 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=icon data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · svg |  | 184 217 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · audio-player-time-display | 0:00 | 212 217 31.05 16 | block | normal | 0 4 0 4 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 12px/16px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · audio-player-time-range |  | 247.05 209 131.91 32 | flex row align:center justify:normal wrap:nowrap | normal | 0 6 0 6 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · audio-player-duration-display | 0:02 | 382.95 217 31.05 16 | block | normal | 0 4 0 4 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 12px/16px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · audio-player-mute-button |  | 418 209 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 10px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-size=icon data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · svg |  | 426 217 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · audio-player-volume-range |  | 454 209 80 32 | flex row align:center justify:normal wrap:nowrap | normal | 0 6 0 6 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · preview-portal |  | 0 0 638 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 2: under "Compact" (638 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 638 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · audio-player |  | 191 204 256 42 | flex column align:normal justify:normal wrap:nowrap | normal | 4 8 4 4 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.1) | 3.35544e+07px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklab(0.269 0 0 / 0.5) | data-state=paused |
| · · · · · · audio-player-control-bar |  | 196 209 242 32 | flex row align:center justify:normal wrap:nowrap | 4px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · audio-player-play-button |  | 196 209 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 3.35544e+07px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | oklch(0.922 0 0) | data-size=icon data-state=idle data-variant=default; none clip nowrap |
| · · · · · · · · svg |  | 204 217 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · · audio-player-time-range |  | 232 209 170.95 32 | flex row align:center justify:normal wrap:nowrap | normal | 0 6 0 6 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · audio-player-duration-display | 0:02 | 406.95 217 31.05 16 | block | normal | 0 4 0 4 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 12px/16px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · preview-portal |  | 0 0 638 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 3: under "Seek" (638 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 638 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · audio-player |  | 127 200 384 50 | flex column align:normal justify:normal wrap:nowrap | normal | 8 8 8 8 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.1) | 10px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklch(0.145 0 0) | data-state=paused |
| · · · · · · audio-player-control-bar |  | 136 209 366 32 | flex row align:center justify:normal wrap:nowrap | 4px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · audio-player-seek-backward-button |  | 136 209 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 10px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-size=icon data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · · svg |  | 144 217 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · · audio-player-play-button |  | 172 209 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=icon data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · · svg |  | 180 217 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · · audio-player-seek-forward-button |  | 208 209 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 10px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-size=icon data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · · svg |  | 216 217 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · · audio-player-time-range |  | 244 209 227.42 32 | flex row align:center justify:normal wrap:nowrap | normal | 0 6 0 6 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | opacity 0.5 |
| · · · · · · · audio-player-time-display | --:-- | 475.42 217 26.58 16 | block | normal | 0 4 0 4 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 12px/16px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · preview-portal |  | 0 0 638 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 4: under "Transcript" (638 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 638 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · audio-player |  | 112 168.88 414 32 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-state=paused |
| · · · · · · · audio-player-control-bar |  | 112 168.88 414 32 | flex row align:center justify:normal wrap:nowrap | 4px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · audio-player-play-button |  | 112 168.88 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=icon data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · · · svg |  | 120 176.88 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · · · audio-player-time-range |  | 148 168.88 313.13 32 | flex row align:center justify:normal wrap:nowrap | normal | 0 6 0 6 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | opacity 0.5 |
| · · · · · · · · audio-player-time-display | 0:00 / --:-- | 465.13 176.88 60.88 16 | block | normal | 0 4 0 4 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 12px/16px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · transcription |  | 112 212.88 414 68.25 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/22.75px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · transcription-segment | Hildy! | 112 214.88 38.89 18 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 6px | 14px/22.75px w400 ls:normal sans | oklch(0.922 0 0) | rgba(0, 0, 0, 0) | data-state=active |
| · · · · · · · transcription-segment | How are you? | 150.89 214.88 88.91 18 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 6px | 14px/22.75px w400 ls:normal sans | oklab(0.708 0 0 / 0.6) | rgba(0, 0, 0, 0) | data-state=future |
| · · · · · · · transcription-segment | Tell me, is the lord of the universe in? | 239.8 214.88 235.17 18 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 6px | 14px/22.75px w400 ls:normal sans | oklab(0.708 0 0 / 0.6) | rgba(0, 0, 0, 0) | data-state=future |
| · · · · · · · transcription-segment | Yes, he's in, in a bad humor. | 112 214.88 387.75 40.75 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 6px | 14px/22.75px w400 ls:normal sans | oklab(0.708 0 0 / 0.6) | rgba(0, 0, 0, 0) | data-state=future |
| · · · · · · · transcription-segment | Somebody must've stolen the crown jewels. | 112 237.63 371.59 40.75 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 6px | 14px/22.75px w400 ls:normal sans | oklab(0.708 0 0 / 0.6) | rgba(0, 0, 0, 0) | data-state=future |
| · · · preview-portal |  | 0 0 638 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

## Viewport 390 px: 4 previews

### Preview 1: under "Explore UI" (348 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 348 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · audio-player |  | 16 200 316 50 | flex column align:normal justify:normal wrap:nowrap | normal | 8 8 8 8 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.1) | 10px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklch(0.145 0 0) | data-state=paused |
| · · · · · audio-player-control-bar |  | 25 209 298 32 | flex row align:center justify:normal wrap:nowrap | 4px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · audio-player-play-button |  | 25 209 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=icon data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · svg |  | 33 217 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · audio-player-seek-backward-button |  | 61 209 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=icon data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · svg |  | 69 217 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · audio-player-seek-forward-button |  | 97 209 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=icon data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · svg |  | 105 217 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · audio-player-time-display | 0:00 | 133 217 31.05 16 | block | normal | 0 4 0 4 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 12px/16px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · audio-player-time-range |  | 168.05 209 12 32 | flex row align:center justify:normal wrap:nowrap | normal | 0 6 0 6 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · audio-player-duration-display | 0:02 | 184.05 217 31.05 16 | block | normal | 0 4 0 4 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 12px/16px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · audio-player-mute-button |  | 219.09 209 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 10px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-size=icon data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · svg |  | 227.09 217 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · audio-player-volume-range |  | 255.09 209 80 32 | flex row align:center justify:normal wrap:nowrap | normal | 0 6 0 6 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · preview-portal |  | 0 0 348 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 2: under "Compact" (348 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 348 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · audio-player |  | 46 204 256 42 | flex column align:normal justify:normal wrap:nowrap | normal | 4 8 4 4 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.1) | 3.35544e+07px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklab(0.269 0 0 / 0.5) | data-state=paused |
| · · · · · · audio-player-control-bar |  | 51 209 242 32 | flex row align:center justify:normal wrap:nowrap | 4px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · audio-player-play-button |  | 51 209 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 3.35544e+07px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | oklch(0.922 0 0) | data-size=icon data-state=idle data-variant=default; none clip nowrap |
| · · · · · · · · svg |  | 59 217 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.205 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · · audio-player-time-range |  | 87 209 170.95 32 | flex row align:center justify:normal wrap:nowrap | normal | 0 6 0 6 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · audio-player-duration-display | 0:02 | 261.95 217 31.05 16 | block | normal | 0 4 0 4 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 12px/16px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · preview-portal |  | 0 0 348 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 3: under "Seek" (348 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 348 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · audio-player |  | 16 200 316 50 | flex column align:normal justify:normal wrap:nowrap | normal | 8 8 8 8 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.1) | 10px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | oklch(0.145 0 0) | data-state=paused |
| · · · · · · audio-player-control-bar |  | 25 209 298 32 | flex row align:center justify:normal wrap:nowrap | 4px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · audio-player-seek-backward-button |  | 25 209 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 10px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-size=icon data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · · svg |  | 33 217 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · · audio-player-play-button |  | 61 209 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=icon data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · · svg |  | 69 217 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · · audio-player-seek-forward-button |  | 97 209 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 rgba(0, 0, 0, 0) | 10px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-size=icon data-state=idle data-variant=ghost; none clip nowrap |
| · · · · · · · · svg |  | 105 217 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · · audio-player-time-range |  | 133 209 159.42 32 | flex row align:center justify:normal wrap:nowrap | normal | 0 6 0 6 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | opacity 0.5 |
| · · · · · · · audio-player-time-display | --:-- | 296.42 217 26.58 16 | block | normal | 0 4 0 4 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 12px/16px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · preview-portal |  | 0 0 348 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |

### Preview 4: under "Transcript" (348 x 450)

| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| preview |  | 0 0 348 450 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden |
| · · · · · · audio-player |  | 33 168.88 282 32 | flex column align:normal justify:normal wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | data-state=paused |
| · · · · · · · audio-player-control-bar |  | 33 168.88 282 32 | flex row align:center justify:normal wrap:nowrap | 4px | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · · audio-player-play-button |  | 33 168.88 32 32 | flex row align:center justify:center wrap:nowrap | normal | 0 0 0 0 | 0 0 0 0 | 1 1 1 1 oklch(1 0 0 / 0.15) | 10px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | oklab(1 0 0 / 0.045) | data-size=icon data-state=idle data-variant=outline; none clip nowrap |
| · · · · · · · · · svg |  | 41 176.88 16 16 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/20px w500 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | overflow hidden; none clip nowrap |
| · · · · · · · · audio-player-time-range |  | 69 168.88 181.13 32 | flex row align:center justify:normal wrap:nowrap | normal | 0 6 0 6 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) | opacity 0.5 |
| · · · · · · · · audio-player-time-display | 0:00 / --:-- | 254.13 176.88 60.88 16 | block | normal | 0 4 0 4 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 12px/16px w400 ls:normal sans | oklch(0.708 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · transcription |  | 33 212.88 282 68.25 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 14px/22.75px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
| · · · · · · · transcription-segment | Hildy! | 33 214.88 38.89 18 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 6px | 14px/22.75px w400 ls:normal sans | oklch(0.922 0 0) | rgba(0, 0, 0, 0) | data-state=active |
| · · · · · · · transcription-segment | How are you? | 71.89 214.88 88.91 18 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 6px | 14px/22.75px w400 ls:normal sans | oklab(0.708 0 0 / 0.6) | rgba(0, 0, 0, 0) | data-state=future |
| · · · · · · · transcription-segment | Tell me, is the lord of the universe in? | 33 214.88 281.83 40.75 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 6px | 14px/22.75px w400 ls:normal sans | oklab(0.708 0 0 / 0.6) | rgba(0, 0, 0, 0) | data-state=future |
| · · · · · · · transcription-segment | Yes, he's in, in a bad humor. | 110.5 237.63 170.05 18 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 6px | 14px/22.75px w400 ls:normal sans | oklab(0.708 0 0 / 0.6) | rgba(0, 0, 0, 0) | data-state=future |
| · · · · · · · transcription-segment | Somebody must've stolen the crown jewels. | 33 260.38 272.36 18 | inline | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 6px | 14px/22.75px w400 ls:normal sans | oklab(0.708 0 0 / 0.6) | rgba(0, 0, 0, 0) | data-state=future |
| · · · preview-portal |  | 0 0 348 450 | block | normal | 0 0 0 0 | 0 0 0 0 | 0 0 0 0 oklch(1 0 0 / 0.1) | 0px | 16px/24px w400 ls:normal sans | oklch(0.985 0 0) | rgba(0, 0, 0, 0) |  |
