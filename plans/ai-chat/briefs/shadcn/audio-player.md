# shadcn.io facts: Audio Player

Behaviour reference only. Source page: https://www.shadcn.io/ui/audio-player (read 2026-12-05; fetched: true). Kind on shadcn.io: **component**.
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

Themed play, seek, time and volume controls over a native audio element, with keyboard shortcuts. Use it for spoken chat replies, voice messages, or short clips; it accepts AI SDK generated speech as base64. Controls are composable and any can be omitted.

## Parts and props

### AudioPlayer

Root div providing player context; listens for keyboard shortcuts; has no border/background; carries data-state playing or paused.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `currentTime` | `number` |  | Playback position in seconds; when it changes the audio seeks to it. |
| `onCurrentTimeChange` | `(seconds: number) => void` |  | Called with position as audio plays and seeks. |
| `className` | `string` |  | Merged classes. |

### AudioPlayerElement

Hidden audio element holding the media; passes attributes and handlers (e.g. ended) to the audio element.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `src` | `string` |  | Audio URL. |
| `data` | `{ base64: string; mediaType: string }` |  | AI SDK speech; turned into a data: URL. |
| `preload` | `"" \| "none" \| "metadata" \| "auto"` | "metadata" | How much to load. |
| `loop` | `boolean` |  | Restart on end. |
| `muted` | `boolean` |  | Start muted. |
| `className` | `string` |  | Forwarded. |

### AudioPlayerControlBar

Group named Audio controls holding chosen controls; dir=ltr by default.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged classes. |

### AudioPlayerPlayButton

Play/Pause toggle button.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `clickEffect` | `boolean` | true | Click effect. |
| `focusableWhenDisabled` | `boolean` | false | Focusable when disabled. |
| `isLoading` | `boolean` | false | Loading indicator. |
| `nativeButton` | `boolean` | true | Render concern. |
| `render` | `ReactElement \| function` |  | Replace host. |
| `className` | `string` |  | Classes. |

### AudioPlayerSeekBackwardButton

Seeks back by seekOffset; labeled Back N seconds.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `seekOffset` | `number` | 10 | Seconds per press. |
| `focusableWhenDisabled` | `boolean` | false | Focusable when disabled. |
| `nativeButton` | `boolean` | true | Render concern. |
| `render, className` | `misc` |  | Standard. |

### AudioPlayerSeekForwardButton

Seeks forward by seekOffset.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `seekOffset` | `number` | 10 | Seconds per press. |
| `focusableWhenDisabled` | `boolean` | false | Focusable when disabled. |
| `nativeButton` | `boolean` | true | Render concern. |
| `render, className` | `misc` |  | Standard. |

### AudioPlayerTimeDisplay

Current time text (span).

| Prop | Type | Default | Notes |
|---|---|---|---|
| `remaining` | `boolean` | false | Count down time left. |
| `showDuration` | `boolean` | false | Show 'current / total' like 0:42 / 3:12. |
| `className` | `string` |  | Classes. |

### AudioPlayerTimeRange

Seek bar (native range input in a wrapper div) named Seek; value read as 'M:SS of M:SS'; fill via --audio-player-range-fill.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Applied to wrapper (sets width). |

### AudioPlayerDurationDisplay

Total length text; shows --:-- until known.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Classes. |

### AudioPlayerMuteButton

Mute/Unmute toggle button.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `clickEffect` | `boolean` | true | Click effect. |
| `focusableWhenDisabled` | `boolean` | false | Focusable when disabled. |
| `isLoading` | `boolean` | false | Loading indicator. |
| `nativeButton` | `boolean` | true | Render concern. |
| `render, className` | `misc` |  | Standard. |

### AudioPlayerVolumeRange

Volume slider (native range) named Volume, 5% steps.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Applied to wrapper (sets width). |

### useAudioPlayer

Hook for custom parts inside AudioPlayer.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `returns` | `{ currentTime, duration, muted, paused, volume } plus actions togglePaused, toggleMuted, seekTo, seekBy, setVolume` |  | Player state and actions. |

## States

- paused vs playing (AudioPlayer data-state; play button name Play/Pause)
- muted vs unmuted (Mute/Unmute)
- Duration unknown: displays show --:-- and seek bar disabled (preload none until play, live streams never finite, failed load)
- Loaded metadata (default preload)
- Ended: app may queue next source; new source starts paused
- Autoplay blocked: remains paused with Play button

## Behaviour rules

- Component owns playback state; controls read the native audio's events so they follow source changes automatically.
- Shortcuts listen on AudioPlayer and work from any control, even if no matching control is rendered: K play/pause, J back 10 s, L forward 10 s, M mute.
- Arrow Left/Right on a button or seek bar seek 5 s; on volume change it 5%; Arrow Up/Down on a button change volume by 5%; on seek bar Up/Down seek 5 s; Home/End on a button go to start/end (End does nothing if length unknown); on a range they go to lowest/highest value. Focused buttons keep Space/Enter.
- Tab skips the seek bar until duration is known.
- Transcript sync: app holds time; AudioPlayer reports via onCurrentTimeChange and a new currentTime prop seeks the audio (app owns time state).
- data prop converts base64 to a data: URL (whole file in page; for long audio use src to stream).
- Next clip: listen for ended on AudioPlayerElement, set next src/data; add autoplay or call play() on ref; browser autoplay policy may block.
- Controls are omitted by leaving them out; seek offset configurable per button; time display can count down or show duration.
- Control bar, ranges and time displays force dir ltr; set dir rtl on control bar to reverse order only.
- Time range and volume are native range inputs.

## Keyboard and accessibility

- Buttons are named for the next action: Play/Pause, Mute/Unmute, Back 10 seconds; names in English, override via aria-label; for state-dependent names read paused/muted from useAudioPlayer
- Seek and Volume are native range inputs; seek value text like '0:04 of 0:12'
- Control bar is a group named Audio controls
- Keys: Tab, Space, Enter, K, J, L, M, arrows, Home, End
- Controls keep LTR direction in RTL languages

## Composed from

- Button (outline and ghost variants)
- Tooltip, Card, Message, Chat, Agent, Artifact (with-other-components list)
- Replaces media-chrome from AI SDK Elements

## Dependencies

- HTMLAudioElement and its events (timeupdate, ended, loadedmetadata) (component)
- Native input type=range (component)
- data: URL (component)
- AI SDK generateSpeech + @ai-sdk/openai (example only)
- media-chrome (old AI Elements version only, not this one)

## Browser-only mechanisms

- Native audio element and autoplay policy
- Native range inputs and CSS fill variable --audio-player-range-fill
- Document-level keyboard shortcut handling on the root
- data: URL for base64 audio
- preload semantics
- dir=ltr attribute handling

## Data shapes

- Speech data: { base64: string; mediaType: string } (AI SDK generateSpeech result.audio)
- Time in seconds (number); duration may be unknown (--:--)
- useAudioPlayer: { currentTime, duration, muted, paused, volume } + actions
- data-state: playing | paused

## Examples on the page

- [object Object]
- [object Object]
- [object Object]
- [object Object]

## AI Elements equivalent

AI SDK Elements Audio Player built on media-chrome. Parts keep names; src, data, seekOffset, remaining and showDuration work as before. Differences: AudioPlayer is a div not MediaController, so media-chrome attributes and --media-* variables are inert; AudioPlayerElement needs no slot=media and preload defaults to metadata; AudioPlayer adds currentTime and onCurrentTimeChange.

## Notes

No border or background on AudioPlayer, fits in message or card; add a class for frame. Range part className lands on the wrapper and sets width. Controls drawn with theme tokens: outline/ghost Buttons, ranges in primary on input, times in muted-foreground.

## Unverified

- Volume range step is stated as 5% for keys; slider native step not stated
- Default time display format beyond M:SS example
- Install command not visible (requires sign-in)
