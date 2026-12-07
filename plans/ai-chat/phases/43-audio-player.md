# Phase 43: Audio Player → `AudioPlayer`

> The owner authorized a short original audio sample generated locally for the playable demo on 2026-12-06.

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/audio-player |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/audio-player.md` |
| Kind | New kit component |
| Canvas exports | `AudioPlayer`, types `AudioPlayerProps`, `AudioPlayerSource`, `AudioPlayerHandle`. Changed: `SliderProps` gains `valueText`. Kit-internal, not public: `src/molecules/audio-player/audio-player.engine.ts` (the guarded `expo-audio` require and `useAudioEngine`), `src/molecules/audio-player/audio-player.logic.ts` (`clockText`, `seekValueText`, `visibleControls`, `keyAction`, `sourceFor`) |
| Tier and directory | molecule, `src/molecules/audio-player/` |
| Docs page | `components/audio-player`, new |
| Depends on | 42 (the "With a transcript" example renders `Transcription`; this phase adds the "With a player" variant to that page and re-times its `VOICE_SEGMENTS`) |
| Unblocks | none |
| Size | L: a new optional native peer behind a guarded require with a complete fallback, two modes (the kit plays, or the app plays), a web keyboard model, a `Slider` extension, injected platform parts, a docs audio asset, and the voice card join |
| New capability needed | `expo-audio` as a new optional peer, loaded by a guarded require; without it a player with a `source` renders its complete disabled fallback at the same footprint, and an app may always play the audio itself and drive the controls through props |

## 1. What the shadcn component does

**When to use it.** Use `AudioPlayer` for a recording a reader plays inline: a spoken reply, a voice message, a short clip, or speech a model generated. Use `Video` for anything with a picture. Use `Transcription` (phase 42) beside it to show what is said; the two share a time value the app holds.

Audio Player is a row of themed controls over an audio element: play and pause, seek back and forward, the current time, a seek bar, the length, mute and volume, with keyboard shortcuts. It accepts a URL or generated speech as base64. Every control is optional and is left out by not rendering it.

Parts:

- **Root.** A box that provides the player's state and listens for the shortcuts. No border or background; it fits in a message or a card. It carries a playing or paused state.
- **Element.** The hidden audio element: a source URL or base64 data with its media type, `preload` (default metadata), `loop`, `muted`, and the element's events.
- **Control bar.** A group named "Audio controls" holding the chosen controls, kept left to right.
- **Play button.** Play or Pause, with a loading indicator.
- **Seek backward and forward buttons.** Move by `seekOffset` seconds (default 10), named "Back 10 seconds" and "Forward 10 seconds".
- **Time display.** The current time, or with `remaining` the time left, or with `showDuration` "0:42 / 3:12".
- **Time range.** The seek bar, a range named "Seek" whose value reads "0:04 of 0:12".
- **Duration display.** The length, "--:--" until known.
- **Mute button.** Mute or Unmute.
- **Volume range.** A range named "Volume" in 5 percent steps.
- **`useAudioPlayer` hook.** The state (`currentTime`, `duration`, `muted`, `paused`, `volume`) and actions (`togglePaused`, `toggleMuted`, `seekTo`, `seekBy`, `setVolume`) for custom controls.

States: playing or paused; muted or not; length unknown (times read "--:--" and the seek bar is disabled: preload none before play, a live stream, a failed load); metadata loaded; ended (the app may queue the next source, which starts paused); autoplay blocked (stays paused with Play offered).

Behaviour rules, with the owner of each state:

- The component owns playback. The controls read the audio element's events, so they follow a new source.
- The shortcuts listen on the root and work from any control in it, even with no matching control rendered: K play or pause, J back 10 seconds, L forward 10 seconds, M mute.
- On a focused button, Left and Right seek 5 seconds, Up and Down change the volume 5 percent, Home and End go to the start and the end (End does nothing while the length is unknown). On the seek bar the arrows seek 5 seconds; on the volume range they change it 5 percent; Home and End go to the range's ends. Space and Enter keep their button meaning.
- Tab skips the seek bar until the length is known.
- Transcript sync: the app holds the time. The player reports its position through `onCurrentTimeChange`, and a new `currentTime` prop seeks the audio.
- Base64 data becomes a `data:` URL, so the whole file sits in the page; long audio should stream from a URL.
- For the next clip the app listens for the end, sets the next source, and calls play on a ref or sets autoplay; a browser may block autoplay.
- The control bar, ranges and times keep left-to-right order in right-to-left pages; setting right-to-left on the bar reverses the order only.

Keyboard and accessibility: buttons are named for the next action (Play or Pause, Mute or Unmute, Back 10 seconds), in English, overridable per control; the seek and volume ranges are native ranges, the seek value reads "0:04 of 0:12"; the bar is a group named "Audio controls"; keys Tab, Space, Enter, K, J, L, M, arrows, Home, End.

Data: speech as `{ base64, mediaType }` (the AI SDK `generateSpeech` result's `audio`); times in seconds; a length that may be unknown.

Unverified:

- The native step of the volume range (only the 5 percent key step is stated).
- The time format beyond the "M:SS" example (hours are not shown on the page).
- The install command (the page requires sign-in).

## 2. What Canvas has today

**Video is the nearest component.** `Video` loads `expo-video` through a guarded literal require placed directly in a `try` (`src/atoms/video/video.shared.tsx:18-31`), renders a labelled frame with a development warning when the peer is absent (`src/atoms/video/video.shared.tsx:372-385`), and builds through `createVideo(skin, parts)` (`src/atoms/video/video.shared.tsx:355`) with `VideoParts` taking the platform `Button`, `Slider`, `Icon` and `Spinner` (`src/atoms/video/video.shared.tsx:106-117`). It applies `loop` and `muted` when they change and keeps its own state of them (`src/atoms/video/video.shared.tsx:189-195`), asks for time updates every 0.25 s only when its bar shows (`src/atoms/video/video.shared.tsx:197-199`), and listens for `playingChange` and `timeUpdate` (`src/atoms/video/video.shared.tsx:209`, `src/atoms/video/video.shared.tsx:214`). Its props name the clip `accessibilityLabel` (default "video") and report `onPlayingChange` and `onEnd` (`src/atoms/video/video.shared.tsx:57-104`).

**Video's web control bar** is the control row this component needs, minus the bar surface and full screen: a `Row tight alignCenter` of a ghost icon `Button` for play and pause named "Play {label}" or "Pause {label}", the time in `Typography tiny muted`, a `Slider small` seek bar with `step={0.1}` named "Seek {label}", the length, and a mute `Button` named "Mute {label}" or "Unmute {label}" (`src/atoms/video/video.controls.tsx:51-100`). Its `clock` formats m:ss only (`src/atoms/video/video.controls.tsx:46-49`). The seek slider sits in a `{ flex: 1 }` box (`src/atoms/video/video.controls.tsx:108`). The bar's contract is internal (`src/atoms/video/video.controls.tsx:22-43`).

**Why Video's peer does not play audio.** On the web, `expo-video`'s player plays only through the video elements mounted for it: `play()` calls `play()` on each mounted view (`node_modules/expo-video/build/VideoPlayer.web.js:229-231`), and its properties reach media only through `mountVideoView` (`node_modules/expo-video/build/VideoPlayer.web.js:187-200`). An audio player with no picture would have to mount a hidden video view. The kit-parts brief records audio playback as missing (`plans/ai-chat/briefs/kit-parts.md:442`). No audio module is installed: `expo-audio` and `expo-av` are absent from `package.json` peers (`package.json:141-152`), its optional list (`package.json:153-175`), the docs app (`docs/package.json:20` lists `expo-video` only) and `node_modules`.

**Slider.** `SliderProps` (`src/atoms/slider/slider.shared.tsx:29`) take `value`, `min`, `max`, `step`, `onChange` (`src/atoms/slider/slider.shared.tsx:41`), `percent` (`src/atoms/slider/slider.shared.tsx:64`), `small`, `disabled`, `accessibilityLabel` and the measure axis. The web keys move one step on the arrows, ten on Page Up and Down, the ends on Home and End, follow the visual direction, and prevent the key's default (`src/atoms/slider/slider.shared.tsx:350-372`). Native adjusts by one step (`src/atoms/slider/slider.shared.tsx:336`). A disabled slider leaves the tab order (`src/atoms/slider/slider.shared.tsx:451`). Its value reaches assistive technology as numbers (`src/atoms/slider/slider.shared.tsx:454`), and as text only for `percent` (`src/atoms/slider/slider.shared.tsx:461`): there is no way to say "0:04 of 0:12".

**Button.** `ghost`, `icon` and `accessibilityLabel` (`src/atoms/button/button.shared.tsx:41`, `src/atoms/button/button.shared.tsx:126`, `src/atoms/button/button.shared.tsx:131`) and `loading` (`src/atoms/button/button.shared.tsx:179`).

**Glyphs.** `play` (`src/atoms/icon/icon.glyphs.ts:1405`), `pause` (`src/atoms/icon/icon.glyphs.ts:1350`), `rotateCcw` (`src/atoms/icon/icon.glyphs.ts:1513`), `rotateCw` (`src/atoms/icon/icon.glyphs.ts:1517`), `volume2` (`src/atoms/icon/icon.glyphs.ts:2023`), `volumeX` (`src/atoms/icon/icon.glyphs.ts:2028`), `circleAlert` (`src/atoms/icon/icon.glyphs.ts:383`), `headphones` (`src/atoms/icon/icon.glyphs.ts:964`).

**Sizing and input.** `useMeasuredWidth` measures a component's own width (`src/style/container.ts:65`). The width scale has `xxs` 256 and `md` 448 (`src/style/tokens.ts:975`, `src/style/tokens.ts:978`). `usePointerCoarse` is true on native and on a touch-first browser (`src/style/pointer.ts:38`). `Typography` has `tabular` figures (`src/atoms/typography/typography.shared.tsx:328`). `devWarn` (`src/style/dev-warn.ts:37`).

**Test stubs.** The bun preload stubs `expo-video` with a scriptable fake player (`tools/rnw-preload.ts:25-90`), which `test/video.test.tsx` drives.

**Docs assets.** `docs/public` holds `video-sample.mp4` and `video-sample.jpg`, used as `/video-sample.mp4` (`src/atoms/video/video.md:26`); there is no audio file.

Missing: an audio engine, a player with no picture, seek buttons, a volume control, an hour-aware clock, a seek value in words, and a keyboard model scoped to a player.

## 3. Conversion decisions

| shadcn.io | Canvas |
|---|---|
| `AudioPlayer` root | `AudioPlayer`, one component (DECISIONS section 3, rule 1) |
| Root `data-state` playing or paused | the Play button's name and glyph; `onPlayingChange` |
| Root keyboard listening | a key handler on the root, scoped to focus inside the player (section 6) |
| `AudioPlayerElement` | internal: the `expo-audio` engine in built-in mode, nothing in app-owned mode |
| `src` | `source={{ uri }}`, or a bundled asset number |
| `data` (`{ base64, mediaType }`) | `source={{ base64, mediaType }}`, turned into a `data:` URI by `sourceFor` |
| `preload` (default metadata) | dropped: the engine loads metadata when the source is set; a `preload` word has no native meaning |
| `loop` | `loop` |
| `muted` | `muted`, applied when it changes (Video's rule) |
| Element `className`, other element attributes | dropped |
| `className` on the root, the control bar, each button and each display | dropped: no style restyling; the root takes `style?: LayoutStyle` for its placement only |
| Element `ended` event | `onEnd()` |
| `AudioPlayerControlBar`, group "Audio controls" | the root is the group, named "{label} player" |
| Bar `dir=ltr` default | dropped: the row follows the app's layout direction like every kit `Row` (section 12) |
| `AudioPlayerPlayButton` | always shown; ghost icon `Button`, `play` or `pause` glyph |
| `clickEffect`, `nativeButton`, `render`, `focusableWhenDisabled` | dropped: render concerns; the kit `Button` owns press feedback and focus |
| `isLoading` (Play button) | built-in: the engine's buffering after a play request; app-owned: `pending`. The Play button shows `loading` |
| `isLoading` (Mute button) | dropped: muting is immediate, so nothing waits on it |
| `AudioPlayerSeekBackwardButton`, `AudioPlayerSeekForwardButton` | `showSkip`; one `seekOffset` (default 10) for both, which the J and L keys also use; a separate offset per button is dropped, since shadcn.io's shortcuts and defaults already pair them |
| `AudioPlayerTimeDisplay` | always shown before the seek bar |
| `remaining` | `remaining` |
| `showDuration` ("0:42 / 3:12") | dropped: the length is always shown after the seek bar, Video's layout |
| `AudioPlayerTimeRange`, named Seek, "M:SS of M:SS" | kit `Slider small`, named "Seek {label}", `valueText` "0:04 of 0:12" (the `Slider` extension) |
| Range fill variable `--audio-player-range-fill` | dropped: the `Slider` draws its own fill |
| `AudioPlayerDurationDisplay`, "--:--" until known | always shown; `clockText` returns "--:--" for an unknown length |
| `AudioPlayerMuteButton` | `showMute`; ghost icon `Button`, `volume2` or `volumeX` |
| `AudioPlayerVolumeRange`, named Volume, 5 percent | `showVolume`; kit `Slider small percent` 0 to 100, `step={5}`, named "Volume {label}"; fine pointers only |
| Range `className` sets the width | dropped: the seek bar and the volume share the row two to one (section 5) |
| `useAudioPlayer` hook | dropped: custom controls use app-owned mode (props and callbacks) or the ref handle |
| Hook actions `togglePaused`, `seekTo`, `seekBy` | `AudioPlayerHandle.play`, `pause`, `seekTo`, `seekBy` |
| Hook actions `toggleMuted`, `setVolume` | `muted` and `volume` props with `onMutedChange` and `onVolumeChange` |
| `currentTime` prop, seeks when it changes | `currentTime`, a seek request when it changes and differs from the last reported position |
| `onCurrentTimeChange` | `onCurrentTimeChange(seconds)`, every 250 ms while playing and after each seek the player makes |
| State paused or playing | engine state, reported by `onPlayingChange(playing)` |
| State muted | engine state, reported by `onMutedChange(muted)` |
| State length unknown | "--:--", seek bar `disabled` and so out of the tab order |
| State metadata loaded | the length shows and the seek bar enables |
| State ended | `onEnd()`; a new `source` starts paused |
| State autoplay blocked | stays paused with Play offered; `onPlayingChange` does not fire |
| Shortcuts K, J, L, M | the same keys on the web, while focus is inside the player, even when the matching control is not shown |
| Arrows, Home, End on buttons | the same, on the web |
| Arrows on the seek bar seek 5 s | the `Slider`'s own keys: one step (1 s), Page Up and Down 10 s (section 12) |
| Arrows on the volume range 5 percent | the `Slider`'s own keys at `step={5}` |
| Tab skips the seek bar until the length is known | the disabled `Slider` leaves the tab order (`src/atoms/slider/slider.shared.tsx:451`) |
| Names in English, overridable | English words composed with `accessibilityLabel`, as `Video` does (section 12) |
| Composed from Button (outline and ghost) | kit `Button ghost icon`, injected per platform |
| Composed from Tooltip, Card, Message, Chat, Agent, Artifact | none imported; the docs show it in a `Card` and a chat `body` row |
| Replaces media-chrome | not used |
| Dependency: `HTMLAudioElement` and its events | `expo-audio`, which uses the browser's audio element on the web and the platform players natively (unverified, section 12) |
| Dependency: native `input type=range` | kit `Slider` |
| Dependency: `data:` URL | `sourceFor` builds a `data:` URI |
| Dependency: AI SDK `generateSpeech`, `@ai-sdk/openai` | example only |
| Browser-only: native audio element and autoplay policy | `expo-audio`; autoplay through `playing` at mount, which a browser may refuse |
| Browser-only: native ranges and the fill variable | kit `Slider` |
| Browser-only: document-level key handling on the root | a web-only `onKeyDown` on the root view, the `Slider` pattern (`src/atoms/slider/slider.shared.tsx:343-349`) |
| Browser-only: `data:` URL for base64 | the same URI handed to the engine; native acceptance is unverified (section 12) |
| Browser-only: `preload` | dropped |
| Browser-only: `dir=ltr` handling | dropped |
| Data shape `{ base64, mediaType }` | one arm of `AudioPlayerSource` |
| Data shape: time in seconds, length may be unknown | seconds everywhere; `duration` absent or 0 means unknown |
| Data shape `data-state` playing or paused | dropped |
| Examples on the page (four, contents not captured in the facts) | the docs page writes its own: a URL, base64 speech, skip and mute, the app's own player, with a transcript |
| AI Elements: media-chrome removed, `preload` default, `currentTime` added | the same, with `preload` dropped |

**Export names.** `AudioPlayer` and its props type. `AudioPlayerSource` mirrors `VideoSource`. `AudioPlayerHandle` follows DECISIONS section 3, rule 12. No `useAudioPlayer` export: `expo-audio` exports a hook of that name, and a kit hook of the same name would collide in an app that imports both.

**One component with opt-in controls.** shadcn.io composes eleven parts. Canvas takes one component whose always-present core is play, the time, the seek bar and the length, with `showSkip`, `showMute` and `showVolume` switching the rest on (DECISIONS section 3, rule 4: a boolean that switches something on defaults to off).

**Two modes, one rendering.**

- **Built-in mode** (`source` passed): the kit plays through `expo-audio`. The engine's state is what the controls show. `playing`, `currentTime`, `muted` and `volume` are requests the component applies when their value changes, Video's rule for `muted` (`src/atoms/video/video.shared.tsx:192-195`); a `playing` of `true` at mount plays once the source is ready.
- **App-owned mode** (no `source`): nothing plays. The props are what the controls show: `playing`, `currentTime`, `duration`, `muted`, `volume`, `pending`, `error`. Each control calls its callback and changes nothing itself. An app that already owns a player (a call recording service, a native module of its own) uses this mode, which is DECISIONS section 10's capability-through-callbacks default.

**Who owns what.** In built-in mode the engine owns playback state and the app owns the time it shows elsewhere. In app-owned mode the app owns everything. The component owns only which controls fit its width and the pending seek while a scrubber drag is in progress.

**The capability.** `expo-audio` becomes an optional peer, loaded in `audio-player.engine.ts` by a literal require directly inside a `try`, as `src/atoms/qrcode/qrcode.shared.tsx:13-22` and `src/atoms/video/video.shared.tsx:25-31` do. `expo-video` is rejected for the reason in section 2. Without the module a player with a `source` renders the complete fallback of section 6, at the same footprint, and warns once in development.

**Browser-only mechanisms.** The audio element becomes the `expo-audio` engine; the native ranges become kit `Slider`s; the root's key listening becomes a web-only `onKeyDown` on the root view, which never fires natively and is additive event handling, not a render branch (`src/atoms/slider/slider.shared.tsx:343-349`); `dir=ltr` and `preload` are dropped.

## 4. Canvas API

```tsx
import type { LayoutStyle } from "../../style/index.js";

/** What to play: a remote or local URI, a bundled asset from `require(...)`, or speech as base64 with its media type. */
export type AudioPlayerSource =
  | number
  | { uri: string }
  | { base64: string; mediaType: string };

/** Imperative playback, for an app that queues clips or starts playback from elsewhere. */
export interface AudioPlayerHandle {
  /** Start or resume playback. In app-owned mode, calls `onPlayingChange(true)`. */
  play(): void;
  /** Pause playback. In app-owned mode, calls `onPlayingChange(false)`. */
  pause(): void;
  /** Move to `seconds`, clamped to the length. In app-owned mode, calls `onCurrentTimeChange`. */
  seekTo(seconds: number): void;
  /** Move by `seconds`, negative for back, clamped to the length. */
  seekBy(seconds: number): void;
}

export interface AudioPlayerProps {
  // Source
  /** The audio to play. With it the kit plays through the optional `expo-audio` peer; without it nothing plays and the props below describe what the controls show. */
  source?: AudioPlayerSource;

  // Playback
  /** Whether the audio plays. With `source`, a request applied when it changes (`true` at mount starts playback once ready); without, what the Play button shows. */
  playing?: boolean;
  /** Called when playback starts or stops, by a control, a key, the ref, or the end of the audio. */
  onPlayingChange?: (playing: boolean) => void;
  /** The position in seconds. With `source`, a seek when it changes and differs from the last position the player reported; without, what the time and seek bar show. */
  currentTime?: number;
  /** Called with the position every 250 ms while playing, and after each seek the player makes. A seek the app asked for through `currentTime` is not reported back. */
  onCurrentTimeChange?: (seconds: number) => void;
  /** The length in seconds when nothing plays in the kit (no `source`). Absent or 0 shows "--:--". */
  duration?: number;
  /** Play again from the start at the end. */
  loop?: boolean;
  /** Called when the audio plays to its end (each time round, when looping). */
  onEnd?: () => void;

  // Sound
  /** Play without sound. With `source`, a request applied when it changes; without, what the mute control shows. */
  muted?: boolean;
  /** Called when the mute control or the M key changes muting. */
  onMutedChange?: (muted: boolean) => void;
  /** The volume, 0 to 1. Default 1. With `source`, a request applied when it changes; without, what the volume control shows. */
  volume?: number;
  /** Called with the new volume, 0 to 1, from the volume control or the Up and Down keys. */
  onVolumeChange?: (volume: number) => void;

  // State when the app plays (no `source`); first match wins: error, then pending
  /** The audio cannot be played: the controls disable and the Play button says so. */
  error?: boolean;
  /** Playback was asked for and has not started: the Play button shows its loading state. */
  pending?: boolean;

  // Controls
  /** Show the back and forward buttons, each moving `seekOffset` seconds. */
  showSkip?: boolean;
  /** Seconds the back and forward buttons and the J and L keys move. Default 10. */
  seekOffset?: number;
  /** Show the mute button. */
  showMute?: boolean;
  /** Show the volume slider, on a fine pointer and at a width of 448 or more. */
  showVolume?: boolean;
  /** Count the time down to the end ("-2:30") instead of up. */
  remaining?: boolean;

  // Names and layout
  /** The recording's name, used in the names of the player and its controls (default "audio"). */
  accessibilityLabel?: string;
  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Layout only: margins and placement from the parent layout. */
  style?: LayoutStyle;
}

/** Plays a recording with play, seek, time and optional skip, mute and volume controls, through the optional expo-audio peer or a player the app owns. */
export declare const AudioPlayer: React.ForwardRefExoticComponent<AudioPlayerProps & React.RefAttributes<AudioPlayerHandle>>;
```

The `Slider` extension:

```tsx
export interface SliderProps extends MeasureProps {
  // ...every existing prop unchanged
  /** The value as assistive technology reads it, when a number alone does not say it ("0:04 of 0:12"). Wins over `percent`'s reading. */
  valueText?: string;
}
```

Usage:

```tsx
<AudioPlayer source={{ uri: "/voice-sample.m4a" }} accessibilityLabel="Voice note" showSkip showMute />
```

Speech a model generated, with a transcript that follows it:

```tsx
const [time, setTime] = useState(0);

<Column snug>
  <AudioPlayer source={{ base64: speech.base64, mediaType: speech.mediaType }} currentTime={time} onCurrentTimeChange={setTime} accessibilityLabel="Reply" />
  <Transcription segments={segments} currentTime={time} onSeek={setTime} maxLines={3} />
</Column>
```

The app's own player:

```tsx
<AudioPlayer playing={state.playing} currentTime={state.position} duration={state.length}
  pending={state.buffering} onPlayingChange={(next) => (next ? player.play() : player.pause())}
  onCurrentTimeChange={(seconds) => player.seek(seconds)} accessibilityLabel="Call recording" />
```

Queueing the next clip:

```tsx
const ref = useRef<AudioPlayerHandle>(null);

<AudioPlayer ref={ref} source={clips[index]} playing={index > 0} onEnd={() => setIndex(index + 1)} accessibilityLabel={titles[index]} />
```

**Axes.** No style axis. The state words `error` and `pending` apply to app-owned mode, precedence `error` then `pending`, resolved by `stateOf` (section 8, step 6) and registered as the `AudioPlayer.state` axis (step 22); neither sets an accessibility state (DECISIONS section 3, rule 10), and both show in the Play button.

**Controlled and uncontrolled.** Built-in mode is uncontrolled with requests: the engine holds the state and the props ask for changes. App-owned mode is fully controlled. `seekOffset`, `showSkip`, `showMute`, `showVolume` and `remaining` are plain options.

**Callbacks.** `onPlayingChange(playing)`, `onCurrentTimeChange(seconds)`, `onMutedChange(muted)`, `onVolumeChange(volume)`, `onEnd()`.

**Sizing.** FILL through `useFillStyle("AudioPlayer")` (`src/style/sizing.ts:244`): the seek bar takes the row's remainder, as Video's does. No measure axis: a player sits in a card or a turn whose container gives the measure.

## 5. Anatomy and look

Anatomy parts, in the order a docs `AnatomyProvider` numbers them: **Player** (the root row), **Play**, **Back**, **Forward**, **Time**, **Seek bar**, **Length**, **Mute**, **Volume**.

| Piece | Metric | Source |
|---|---|---|
| Row | `Row tight alignCenter`; no fill, no border, no padding | Video's bar row (`src/atoms/video/video.controls.tsx:63`); shadcn.io's root has no frame |
| Play, Back, Forward, Mute | `Button ghost icon` with a 16 px glyph: `play` or `pause`, `rotateCcw`, `rotateCw`, `volume2` or `volumeX`; `circleAlert` in place of `play` when it cannot play | `src/atoms/video/video.controls.tsx:64-70` |
| Time and Length | `Typography tiny muted tabular` | Video's times (`src/atoms/video/video.controls.tsx:71`), with tabular figures so the row does not shift (`src/atoms/typography/typography.shared.tsx:328`) |
| Seek bar | `Slider small`, `step={1}`, in a box of `flex: 2` | Video's seek slider and box (`src/atoms/video/video.controls.tsx:72-81`, `src/atoms/video/video.controls.tsx:108`) |
| Volume | `Slider small percent xxxs`, 0 to 100, `step={5}`, in a box of `flex: 1`, capped at 192 by the measure axis | the seek bar's two-to-one share; `xxxs` 192 (`src/style/tokens.ts:974`) |

Order: Back, Play, Forward, Time, Seek bar, Length, Mute, Volume. The seek bar and the volume share the remainder two to one, so neither has a width of its own and the volume never passes 192.

**Width.** The component measures its own width with `useMeasuredWidth` (`src/style/container.ts:65`) and `visibleControls` drops controls as it narrows: Back and Forward below `xxs` 256 (`src/style/tokens.ts:975`), Volume below `md` 448 (`src/style/tokens.ts:978`). The unmeasured first frame renders every requested control (CLAUDE.md, container measurement).

**Skin per platform.** Neither iOS nor Android ships an audio player control (the HIG and Material 3 define none), so the row is the web look everywhere (design-language rule 4), drawn from injected parts: the iOS and Android entries pass their own `Button`, `Slider` and `Icon`, the parts `VideoParts` declares for the kit's bar (`src/atoms/video/video.shared.tsx:106-117`; Video's own native entries hand `controls` to the platform's player and inject only `Emblem`, `Icon` and `Spinner`, `src/atoms/video/video.ios.tsx:10`), so each control takes its platform face and touch target. `Slider` keeps its platform shape because both platforms ship a real slider (`PLATFORM-REFERENCES.md:148`). There is no `audio-player.styles.ts`: the component paints nothing of its own.

**Solid and glass.** The row paints no surface in either mode. The buttons and sliders take their own material as controls; ghost buttons stay bare (CLAUDE.md, the control layer). Materials role `inherited`.

**Hand-off.** The hand-off does not draw an audio player; the row is Video's control row from the hand-off vocabulary of `video.controls.tsx`. The parity tooling records it as a repository component (`tools/v4/repository-components.ts:41-50`).

## 6. Behaviour

**Engine (built-in mode).** `audio-player.engine.ts` holds the guarded require of `expo-audio` and `useAudioEngine(api, source, requests)`, a hook used only in a subcomponent the shell renders when the module is present (Video's `Player` split, `src/atoms/video/video.shared.tsx:388`). It creates one player for the source with a 250 ms update interval, reads its status (loaded, playing, buffering, position, length, ended, failed), applies `loop`, and applies each request when its value changes. `sourceFor(source)` passes a number or `{ uri }` through and turns `{ base64, mediaType }` into `{ uri: "data:" + mediaType + ";base64," + base64 }`. A new `source` replaces the player's audio and starts paused unless `playing` is `true`. The engine releases the player on unmount.

**Time reporting.** `onCurrentTimeChange` fires on each status update whose position differs from the last one reported, while playing, and once after any seek the player itself makes (a control, a key, the handle). The component keeps the last reported value; a `currentTime` prop equal to it is not a seek, so an app that feeds the reports back (the transcript pattern) never loops. A `currentTime` that differs is a seek, which is not reported back.

**Scrubbing.** While the seek bar is dragged its value shows the drag and the engine seeks on each change, as Video's `onChange={props.onSeek}` does (`src/atoms/video/video.controls.tsx:79`).

**States.**

| State | Play button | Times | Seek bar | Other controls |
|---|---|---|---|---|
| Loading, length unknown | `play`, enabled | "0:00" and "--:--" | disabled | enabled |
| Ready, paused | `play`, "Play {label}" | position and length | enabled | enabled |
| Playing | `pause`, "Pause {label}" | moving | enabled | enabled |
| Play asked, buffering (built-in) or `pending` | `loading` | unchanged | enabled | enabled |
| Ended | `play` | position at the length | enabled | enabled |
| Failed to load (built-in), `error`, or no `expo-audio` with a `source` | `circleAlert`, disabled, "{label} cannot be played" | "--:--" and "--:--" | disabled | disabled |

The fallback row has the same controls and the same height as a ready row, so nothing moves when the module is installed later; it warns once in development: "[canvas] <AudioPlayer />: the optional peer dependency expo-audio is not installed, so the audio cannot play. Install expo-audio, or play the audio in the app and pass no source." (the form of `src/atoms/video/video.shared.tsx:379`).

**Keyboard map (web).** One `onKeyDown` on the root, through the `Slider`'s web cast (`src/atoms/slider/slider.shared.tsx:343-349`). It ignores events whose default was prevented (the sliders prevent their own keys, `src/atoms/slider/slider.shared.tsx:369-371`) and events with Control, Meta or Alt held. `keyAction(key, onButton)` in the logic file returns the action, and the handler prevents the default of every key it acts on, so an arrow or Space never also scrolls the page. `onButton` is never read from the event's target or the document (authoring rules, section 2): each slider sits in its own box (section 5), whose bubbling `onFocus` and `onBlur` set a `sliderFocused` flag, and a key that reaches the root with the flag clear came from one of the player's buttons, the only other focusable controls in it. K, J, L and M act whether or not the matching control is shown, as on shadcn.io.

| Keys | Where | Effect |
|---|---|---|
| Tab, Shift+Tab | the player | Through Back, Play, Forward, the seek bar (once the length is known), Mute, Volume |
| Space, Enter | a button | The button's action |
| K | anywhere in the player | Play or pause |
| J, L | anywhere in the player | Back, forward by `seekOffset` |
| M | anywhere in the player | Mute or unmute |
| ←, → | a button | Back, forward 5 seconds |
| ↑, ↓ | a button | Volume up, down 5 percent |
| Home, End | a button | To the start, to the end (End does nothing while the length is unknown) |
| ←, →, ↑, ↓ | the seek bar | Back, forward 1 second (the slider's step) |
| Page Up, Page Down | the seek bar | Forward, back 10 seconds |
| Home, End | the seek bar | To the start, to the end |
| ←, →, ↑, ↓, Home, End | the volume | 5 percent steps, 0, 100 |

Keys act only while focus is inside the player, so two players on a page never answer the same key. Native has no key handling: the buttons are buttons and the sliders adjustable controls for VoiceOver and TalkBack (`src/atoms/slider/slider.shared.tsx:336`).

**Roles and names.** The root is a `View` with `role="group"` named "{label} player" (default "audio player"), in the form of `src/atoms/dropdown/dropdown.shared.tsx:360`. Controls: "Play {label}" or "Pause {label}"; "Back {seekOffset} seconds" and "Forward {seekOffset} seconds"; "Seek {label}" with `valueText` from `seekValueText(position, length)`, "0:04 of 0:12"; "Mute {label}" or "Unmute {label}"; "Volume {label}" read as a percentage. The time texts stay readable as text. No live region: a screen reader hears the Play button's new name when it reaches it, and nothing speaks over the audio.

**Clock.** `clockText(seconds)` gives m:ss below an hour, h:mm:ss from an hour, and "--:--" for a value that is not finite or a length of 0. With `remaining` the time reads "-" and the clock of the length less the position.

**Pointer and touch.** The buttons and sliders bring their own hover, press and ripple. A coarse pointer (`usePointerCoarse`, `src/style/pointer.ts:38`) hides the volume slider: phones and tablets have hardware volume, and a 192 px slider beside a seek bar is a poor touch target. Mute stays when asked for.

**Phone.** No overlay. On a phone-width card the row keeps Play, the times, the seek bar and Mute; Back and Forward drop below 256.

**Audio session.** The kit does not set the app's audio mode (silent switch, background audio, ducking). That is app configuration; the docs page says so, and the docs app sets it once (section 8, step 8).

## 7. Motion

None of its own. The Play button's loading state is `Button`'s, and the sliders' thumbs are `Slider`'s, each with its existing motion and Reduce Motion handling. No loop, no tunable, no tuning-harness obligation.

## 8. Work breakdown

Follow `briefs/kit-conventions.md` section 14.2; the steps below name what is specific to this phase.

1. **Slider extension.** In `src/atoms/slider/slider.shared.tsx`, add `valueText?: string` to `SliderProps` (`src/atoms/slider/slider.shared.tsx:29`) with the JSDoc of section 4; pass `text: props.valueText` in `accessibilityValue` (`src/atoms/slider/slider.shared.tsx:454`); write `aria-valuetext={props.valueText ?? (props.percent ? readout(current) : undefined)}` (`src/atoms/slider/slider.shared.tsx:461`). No look changes.
2. **The peer.** `package.json`: add `"expo-audio": "*"` to `peerDependencies` (`package.json:141-152`), `"expo-audio": { "optional": true }` to `peerDependenciesMeta` (`package.json:153-175`), and `expo-audio` at the SDK 57 release to `devDependencies` beside `expo-video` (`package.json:197`). `docs/package.json`: add `expo-audio` beside `expo-video` (`docs/package.json:20`). Run the install for both.
3. **Test stub.** In `tools/rnw-preload.ts`, beside the `expo-video` stub (`tools/rnw-preload.ts:25-90`), stub `expo-audio` with a scriptable fake: `useAudioPlayer(source, options)` returns a fake player kept in `globalThis.__expoAudioPlayers`, with `play`, `pause`, `seekTo`, `replace`, `remove`, writable `loop`, `muted`, `volume`, and an `emit(status)` that updates what the fake status hook returns.
4. **Logic.** Create `src/molecules/audio-player/audio-player.logic.ts`, pure: `clockText(seconds)`, `seekValueText(position, length)`, `visibleControls({ width, measured, coarse, showSkip, showMute, showVolume })`, `keyAction(key, onButton)` returning one of `toggle`, `back`, `forward`, `mute`, `seekBy`, `volumeBy`, `start`, `end` or null, and `sourceFor(source)`.
5. **Engine.** Create `src/molecules/audio-player/audio-player.engine.ts`: the guarded literal `require("expo-audio")` directly inside a `try` with the comments of `src/atoms/video/video.shared.tsx:18-21` and `src/atoms/video/video.shared.tsx:26-27`, the `ExpoAudioModule` type from `import type * as ExpoAudioTypes from "expo-audio"`, and `useAudioEngine` (section 6). Nothing else imports `expo-audio`.
6. **Shell.** Create `src/molecules/audio-player/audio-player.shared.tsx`: the three public types with the JSDoc of section 4, `AudioPlayerParts` (`Button`, `Slider`, `Icon`, each defaulting to the web build, in the form of `src/atoms/video/video.shared.tsx:106-117`), an internal `Controls` row that renders section 5 from one state object, a `BuiltIn` subcomponent that calls `useAudioEngine`, and `createAudioPlayer(parts)` returning a `forwardRef` component that picks app-owned mode, `BuiltIn`, or the fallback. The JSDoc summary sits on the web entry's export, as Video's does (`src/atoms/video/video.tsx:6-10`). Three details the audits read:
   - **State.** `stateOf(p)` is an exported first-match chain over `error` then `pending` (`if (p.error) return "error"; if (p.pending) return "pending";`), the form the resolver scan finds (`tools/axes/resolver-sites.ts:9-15`); step 22 registers it.
   - **Disabled.** The `disabled` handed to each `Button` and `Slider` is a local constant built in the shell from `error`, the engine's failure and the module's absence (and, for the seek bar, an unknown length), so the signal reader can follow it to the `error` prop that the "Cannot play" example passes (`tools/audit/interaction-signals.ts:36-46`). No `static` state-recipe entry is possible.
   - **Anatomy.** The shell takes its nine parts with `useAnatomyPart` before it renders its row inside `AnatomyScope`, and wraps each kit control in `<AnatomyPart part={...}>`, CodeBlock's form for its copy button (`src/molecules/code-block/code-block.shared.tsx:633-637`, `src/molecules/code-block/code-block.shared.tsx:871`), so the injected `Button`s and `Slider`s register nothing of their own; Player goes on the root view.
   - **Design-rule registries.** The shell writes no text style and no corner (its times are `Typography`, its controls kit parts), so `tools/tokens/type-roles.ts` and `tools/tokens/shape-roles.ts` take no entry.
7. **Entries.** `audio-player.tsx` (`createAudioPlayer()`), `audio-player.ios.tsx` (`createAudioPlayer({ Button, Slider, Icon })` from `../../atoms/button/button.ios.js`, `../../atoms/slider/slider.ios.js`, `../../atoms/icon/icon.ios.js`), and `audio-player.android.tsx` likewise with `.android.js`, each exporting the three types.
8. **Docs audio and audio mode.** Add `docs/public/voice-sample.m4a`, a recording of about twelve seconds whose words are the `VOICE_SEGMENTS` of phase 42's card (section 12 on its provenance), and re-time `VOICE_SEGMENTS` in `docs/src/sections/data.data.ts` to the recording (and `VOICE_FRAMES` in `docs/src/sections/data.tsx`, whose whole seconds run to twelve, to its length). In `docs/src/app/_layout.tsx`, set the docs app's audio mode once so the samples play with the silent switch on.
9. **Barrel.** Add `export * from "./audio-player/audio-player.js";` to `src/molecules/index.ts` in alphabetical place.
10. **Page.** Create `src/molecules/audio-player/audio-player.md` (`briefs/kit-conventions.md` section 10.1).
    - Intro: what the component is; that it plays through the optional `expo-audio` peer and otherwise renders disabled; that an app with its own player passes no `source`; that the app sets its audio mode.
    - Usage: the first example of section 4, so the playground and the anatomy start from a player with skip and mute.
    - Variants, one fence each: "Generated speech" (base64 from a short literal), "Skip and mute", "Volume", "Time remaining", "App-owned player" (a `Stateful` holding the state, `docs/src/core/live-state.tsx:43`), "Cannot play" (`error`, no `source`), "With a transcript" (section 4's second example with fence-local values only: a `Stateful` time, `source={{ uri: "/voice-sample.m4a" }}` and the sample's segments written out as a literal array, since a fence sees only the live scope).
    - Do and Don't: one `source` and the app's time state for a transcript against a second clock; app-owned mode against a hidden second player; a URL for long audio against base64.
    - No example names a mobile platform. Examples pass no style.
11. **Transcription page.** In `src/molecules/transcription/transcription.md`, add the "With a player" variant after the last `###` variant: the same fence as this page's "With a transcript" (a `Stateful` time, the docs sample URI and its literal segments). Add to the intro of `transcription.md` that it pairs with `AudioPlayer` through a time the app holds.
12. **Docs registration.**
    - `docs/src/core/data/components.ts`: `{ slug: "audio-player", name: "AudioPlayer", category: "Molecules" }` directly after the `transcription` row and before the `flow-editor` row (`docs/src/core/data/components.ts:11` today).
    - `docs/src/data/nav.config.json`: `{ "slug": "audio-player", "label": "AudioPlayer", "icon": "headphones" }` after the `transcription` entry of "Surfaces & data" (the group's `chat` entry is at `docs/src/data/nav.config.json:494` today; `docs/src/data/nav.ts:9-11` maps the name to `headphones`). `bun run --cwd docs check:nav`.
    - `docs/src/core/live-scope.ts`: add `AudioPlayer` to the kit import (`docs/src/core/live-scope.ts:3-141`) and to `LIVE_SCOPE` (`docs/src/core/live-scope.ts:159`).
13. **Repository filing.** In `tools/v4/repository-components.ts`, declared after `transcription` and before `flow-editor` (`tools/v4/repository-components.ts:43-49`):

    ```ts
    "audio-player": {
      section: "Surfaces & data",
      after: "transcription",
      props: "AudioPlayerProps",
      tier: "molecule",
      spec: {
        k: "accessibilityLabel=Voice note;showSkip?1;showMute?1;showVolume?;remaining?;seekOffset#5..30=10",
        st: "-|hover|focus",
        an: ["Player", "Play", "Back", "Forward", "Time", "Seek bar", "Length", "Mute", "Volume"],
        kb: "audio-player",
        w: "fill",
      },
    },
    ```

    And in `REPOSITORY_KEYBOARD`, at the same place (`tools/v4/repository-components.ts:53-55`):

    ```ts
    "audio-player": [
      ["Tab · Shift+Tab", "Moves through the controls; the seek bar once the length is known"],
      ["K · Space", "Plays or pauses (Space on the Play button)"],
      ["J · L", "Moves back or forward by the seek offset"],
      ["M", "Mutes or unmutes"],
      ["← →", "Moves 5 seconds from a button, 1 second on the seek bar"],
      ["↑ ↓", "Changes the volume 5 percent from a button"],
      ["Home · End", "Goes to the start or the end"],
    ],
    ```

    A States cell passes every state that is not hover, focus or pressed as a prop (`docs/src/ui/detail/specimens.tsx:120-121`, `docs/src/ui/detail/knobs.ts:169`), and `AudioPlayer` has no `disabled` prop, so the States row stops at focus; the disabled look is the "Cannot play" variant. Then `bun run v4:specs`.
14. **The card.** The subsection below. Then `bun tools/v4/derive-showcase.ts`.
15. **Generate.** `bun run docs:gen`.
16. **Platform references.** Add to `PLATFORM-REFERENCES.md`, after the `transcription` row: `| audio-player | Shared | Built | (none: iOS has no inline audio player control; AVKit's player controls are a video surface, and a voice message player is an app composition of a button, a slider and times) | (none: Material 3 has no audio player component; Media3's controls are a video surface) | [audio-player (Web)](https://www.shadcn.io/ui/audio-player) (shadcn.io Audio Player: play, seek, time and volume controls over an audio element, with K, J, L and M shortcuts) |`. The treatment stays Shared with parts.
17. **Three-up.** `docs/src/core/platform-skins.ts`: import `AudioPlayer as AudioPlayerIOS` from `../../../src/molecules/audio-player/audio-player.ios.js` and `AudioPlayer as AudioPlayerAndroid` from the `.android.js` entry at the top (the Video imports at `docs/src/core/platform-skins.ts:128-129` are the form), and add `AudioPlayer: AudioPlayerIOS` and `AudioPlayer: AudioPlayerAndroid` to the two tables (`docs/src/core/platform-skins.ts:133`, `docs/src/core/platform-skins.ts:153`). `bun run --cwd docs check:skins`.
18. **Public API.** `tools/api/manifest.ts`: `AudioPlayer: { kind: "component", docs: "components/audio-player" }`, `AudioPlayerProps`, `AudioPlayerSource` and `AudioPlayerHandle` as `{ kind: "type", docs: "components/audio-player" }`, in the form of the `FlowEditor` entries (`tools/api/manifest.ts:310-311`). `SliderProps` is already registered (`tools/api/manifest.ts:125`); its snapshot changes with `valueText`. `bun run check:api --write-snapshot`, then `bun run check:api`.
19. **Materials.** `tools/materials/manifest.ts`, in the form of the `Divider` entry (`tools/materials/manifest.ts:25`): `{"name": "AudioPlayer", "tier": "molecules", "family": "audio-player", "docsRoute": "components/audio-player", "roles": ["inherited"], "target": "I the time inks; the buttons and sliders are kit controls that own their material.", "unpaintedVariants": "No pane, wash or rim in any state or mode; the row is a layout of its controls.", "verification": ["inherited-composition", "semantic-state"]}`. `bun run check:materials`.
20. **Interactions.** `tools/interactions/registry.ts`: add `"audio-player"` to `inventory` (`tools/interactions/registry.ts:3-5`) and evidence rows `{ id: "audio-player-transport", components: ["audio-player"], layer: "unit-web", file: "test/audio-player.test.tsx", test: "the play, skip and mute controls drive the engine and report each change" }`, `{ id: "audio-player-keys", components: ["audio-player"], layer: "unit-web", file: "test/audio-player.test.tsx", test: "K, J, L and M work from any control in the player and from no other" }` and `{ id: "audio-player-fallback", components: ["audio-player"], layer: "unit-web", file: "test/audio-player.test.tsx", test: "without expo-audio a player with a source renders every control disabled at the same size" }`. `e2e/support/state-recipes.ts`, in the form of the `slider` entry's `disabled` line (`e2e/support/state-recipes.ts:2229`): `"audio-player": { disabled: disabled("cannotplay", byRole("button", /cannot be played$/)) }`; `cannotplay` is the variant slug of "Cannot play" (`docs/src/lib/variant.ts:9-11`). That is the whole entry. The shell's own source takes no press, hover or tab stop: its controls are kit `Button`s and `Slider`s, whose states are their own recipes, and a hover, focus or press recipe on one of them answers nothing and fails the audit (`tools/audit/interaction-signals.ts:73-79`, `tools/audit/state-recipes.test.ts:383-391`). The `disabled` it hands them is its signal (`tools/audit/interaction-signals.ts:36-46`), so the entry is a disabled recipe and never `static`. The shell does not read `useHover`, so the list at `tools/audit/state-recipes.test.ts:152` is unchanged. `bun run check:interactions`, `bun test ./tools/audit/state-recipes.test.ts`.
21. **Audit plan.** `tools/audit/plan-specifics.ts`, in the form of the video row (`tools/audit/plan-specifics.ts:232`): `{ slug: "audio-player", families: ["media-identity"], native: "DF / DF (neither platform ships an inline audio player; the platform Button and Slider parts stay)", specifics: ["plays through the optional expo-audio peer, complete disabled fallback without it", "app-owned mode with no source", "K, J, L, M and arrow keys scoped to the focused player", "seek value read as time of length", "time reports every 250 ms with no echo of the app's seek"] }`.
22. **Axes.** `error` then `pending` is a first-match status chain, which the resolver scan reports (`tools/axes/resolver-sites.ts:9-15`), so register it as phases 01 and 06 register theirs: in `tools/axes/registry.ts` import `stateOf as audioPlayerStateOf` from `../../src/molecules/audio-player/audio-player.shared.tsx` beside the other shell imports (`tools/axes/registry.ts:70-80`) and add `subject({ id: "AudioPlayer.state", components: ["AudioPlayer"], pages: ["audio-player"], resolver: "src/molecules/audio-player/audio-player.shared.tsx#stateOf", members: ["error", "pending"], resolve: audioPlayerStateOf })` in the form of `Feed.lead` (`tools/axes/registry.ts:492`). Any other first-match chain the shell or the logic file grows is a subject or a `tools/axes/not-axes.ts` entry with its reason. `bun run axes:record`.
23. **Smoke and anatomy suites.** `test/skins-smoke.test.tsx`: `{ name: "AudioPlayer", dir: "molecules/audio-player", file: "audio-player", props: { source: { uri: "https://example.com/clip.m4a" }, showSkip: true, showMute: true } }` in the form of the Video row (`test/skins-smoke.test.tsx:150`). `test/anatomy-parts-data.test.tsx`: an app-owned `AudioPlayer` with `showSkip`, `showMute`, `showVolume` and `duration={12}` registers `["Back", "Forward", "Length", "Mute", "Play", "Player", "Seek bar", "Time", "Volume"]` (the CodeBlock case at `test/anatomy-parts-data.test.tsx:28-29` is the form).
24. **Tests.** Section 10.
25. **Generated references.** `bun run agent-docs:gen`; `bun run notices:gen:check` and `bun run consumer:gen:check` for the new peer.
26. **Size.** Build and measure the three bundles before and after against `JS_MAX_GZIP` (`scripts/check-size.ts:153`); raise it in the same commit, with the measured figures in the file's comment form, only if the kit crosses it. `expo-audio` is a peer and is not bundled.
27. **Changeset.** Create `.changeset/audio-player.md`, `"@nannier/canvas": minor`: "Add AudioPlayer, a new public molecule: play, seek, time, and optional skip, mute and volume controls for a recording, played through the new optional peer expo-audio or by the app through props and callbacks, with K, J, L and M shortcuts scoped to the focused player and a position report every 250 ms that a transcript can follow. Slider gains valueText, the value as assistive technology reads it. Minor justification: a new public component (AudioPlayer) with its types (AudioPlayerProps, AudioPlayerSource, AudioPlayerHandle), and a new Slider option (valueText)."
28. **Verify** (section 10) and commit with the repository's author identity. The report ends with the Preview blocks for `components/audio-player` and `components/transcription/withaplayer`.

### Joining the `c-voice` card

Phase 42 created the card (DECISIONS section 9). In `REPOSITORY_CARDS` (`tools/v4/repository-components.ts:82-93`), on `c-voice`, append `"audio-player"` to `links` and `"AudioPlayer"` to `groupNames`.

The scene takes one line: in `VoiceCard` in `docs/src/sections/data.tsx`, add `AudioPlayer` to the kit import (which ends at `docs/src/sections/data.tsx:54`), wrap the transcript in a `Column snug`, and put the player above it:

```tsx
<AudioPlayer source={{ uri: "/voice-sample.m4a" }} currentTime={value} onCurrentTimeChange={setValue} accessibilityLabel="Voice reply" />
```

While the demo runs, each frame moves the paused player's position, which is a seek and is not reported back, so the demo keeps running. Pressing Play takes over the card (the demo frame stops on any pointer down or focus inside it, `docs/src/ui/showcase/demo.tsx:91`; `setValue` stops it too, `docs/src/ui/showcase/demo.tsx:115`), the recording plays, and its reports move the transcript. Update the card's caption to name both components.

The scene line lands only with the recording of step 8. Until the owner settles its provenance (section 12, item 7), this phase appends the link and the name and leaves the scene alone, as DECISIONS section 9 allows a joining phase to do.

## 9. Chat integration

Nothing in Chat changes in this phase. A spoken reply reaches a thread as phase 08's `body` row, with its transcript when there is one:

```tsx
{ id: "voice-1", role: "assistant", content: "", body: (
  <Column snug>
    <AudioPlayer source={speech} currentTime={time} onCurrentTimeChange={setTime} accessibilityLabel="Voice reply" showMute />
    <Transcription segments={segments} currentTime={time} onSeek={setTime} maxLines={3} />
  </Column>
) }
```

The app keeps `time` per message and the row's `id` stable. A row whose `id` is stable stays mounted (phase 08, section 6), so the player's playback continues while the thread updates.

## 10. Tests and verification

Create `test/audio-player.logic.test.ts`:

- `clockText` gives "0:04", "12:03", "1:02:03" and "--:--" for `NaN`, `Infinity` and a 0 length.
- `seekValueText(4, 12)` is "0:04 of 0:12", and "0:04 of --:--" for an unknown length.
- `visibleControls` drops Back and Forward below 256, Volume below 448 and on a coarse pointer, and keeps every requested control on the unmeasured frame.
- `keyAction` maps K, J, L, M everywhere, the arrows, Home and End only on a button, and returns null for any other key.
- `sourceFor` turns base64 into a `data:` URI with its media type and passes a URI and a number through.

Create `test/audio-player.test.tsx` (web, through the `expo-audio` stub of step 3):

- "the play, skip and mute controls drive the engine and report each change" (the evidence title in step 20).
- "K, J, L and M work from any control in the player and from no other" (the evidence title in step 20): two players, keys on the first move only the first.
- "without expo-audio a player with a source renders every control disabled at the same size" (the evidence title in step 20), with the stub removed for the test.
- "a failed load shows that the audio cannot be played and disables the controls".
- "reports the position every update while playing and does not report a seek the app asked for": a `currentTime` equal to the last report causes no `seekTo`; a different one causes one and no report.
- "an app-owned player shows its props and only calls back": no `source`, presses call `onPlayingChange(true)` and `onCurrentTimeChange`, nothing else changes.
- "pending shows the Play button's loading state; error wins over pending".
- "the seek bar is disabled and out of the tab order until the length is known, and reads its value as time of length".
- "the root is a group named after the recording, audio player by default".
- "the handle plays, pauses and seeks in both modes".
- "the volume slider is hidden on a coarse pointer".
- "arrows, Home and End on a button seek or change the volume and prevent the default, and on a slider are left to the slider".

Create `test/slider-value-text.test.tsx`: "valueText becomes the slider's aria-valuetext and accessibility value text, and wins over percent".

Focused commands: `bun test ./test/audio-player.logic.test.ts ./test/audio-player.test.tsx ./test/slider-value-text.test.tsx ./test/slider-glass.test.tsx ./test/video.test.tsx ./test/skins-smoke.test.tsx ./test/anatomy-parts-data.test.tsx ./test/axes.test.ts ./test/docs-showcase.test.ts ./test/docs-library.test.ts ./test/detail-presentation.test.ts`, `bun run typecheck`, `bun run --cwd docs typecheck`, `bun run --cwd docs check:nav`, `bun run --cwd docs check:skins`, `bun run check:docs-components`, `bun run v4:specs:check`, `bun run check:api`, `bun run check:materials`, `bun run check:interactions`, `bun test ./tools/audit/state-recipes.test.ts`.

Visual matrix, by eye, at `components/audio-player`, `components/transcription/withaplayer` (`docs/src/lib/variant.ts:9-11`) and the Data page's Voice card: web, iOS and Android; light and dark; solid and glass; a phone width and a desktop width. Check that the sample plays on all three platforms, that the times do not shift as they count, the row at 240, 320 and 480 px, the three-up showing each platform's Button and Slider, the fallback row's footprint against a ready row, the keys on the web, VoiceOver and TalkBack reading the seek value as "time of length", and the transcript following playback in the card.

## 11. Acceptance criteria

- [ ] `AudioPlayer`, `AudioPlayerProps`, `AudioPlayerSource` and `AudioPlayerHandle` are exported from the package root and all three entries; the engine and logic files are exported from neither `src/style/public.ts` nor the root.
- [ ] `expo-audio` is an optional peer, required only in `audio-player.engine.ts`, directly inside a `try`; a build without it bundles and renders.
- [ ] Without `expo-audio`, a player with a `source` renders every control disabled at the ready row's size, says it cannot be played, and warns once in development.
- [ ] Without `source`, nothing plays and the controls show the props and call back only.
- [ ] Base64 speech plays through a `data:` URI on the web.
- [ ] `onCurrentTimeChange` reports every 250 ms while playing and after the player's own seeks; a `currentTime` equal to the last report is not a seek; an app seek is not echoed.
- [ ] The length reads "--:--" until known, and the seek bar is disabled and out of the tab order until then.
- [ ] K, J, L, M, arrows, Home and End behave as section 6 says on the web, only for the focused player; native has no key handling.
- [ ] Control names compose the recording's name; the seek bar reads "0:04 of 0:12"; the root is a group named "{label} player"; no live region.
- [ ] Back and Forward drop below 256, Volume below 448 and on coarse pointers; the unmeasured frame shows every requested control.
- [ ] The iOS and Android entries inject their Button, Slider and Icon; the three-up registers both.
- [ ] `Slider`'s `valueText` reaches `aria-valuetext` and the native accessibility value and wins over `percent`; nothing else about `Slider` changes.
- [ ] FILL root; `style` is `LayoutStyle`; no string enum; no style prop beyond layout.
- [ ] Materials role `inherited`; the row paints nothing in solid or glass.
- [ ] Docs page with its sample asset, Transcription's "With a player" variant, nav, live scope, repository entry after `transcription`, keyboard table, `c-voice` joined, platform reference row, three-up, API manifest, materials, interactions, state recipe (a disabled recipe only), axes subject, audit plan, smoke and anatomy rows, changeset.
- [ ] Every test in section 10 passes; the focused commands are clean.

## 12. Risks and open questions

1. **Which audio module.** Recommended: `expo-audio`, Expo's audio playback module for the SDK the docs app uses (`docs/package.json:7`), as an optional peer, matching DECISIONS section 12, item 3. It is not installed, so its API is described from its documentation, not from source: `useAudioPlayer(source, options)` with an update interval, a status hook, `play`, `pause`, `seekTo`, `replace`, and `loop`, `muted` and `volume` on the player. Step 5 confines every call to the engine file so a different shape changes one file. `expo-video` is rejected because its web player plays only through mounted video views (section 2).
2. **Base64 on native.** A `data:` URI plays in a browser. Whether `expo-audio`'s iOS and Android players accept one is not verified. Recommended: hand the `data:` URI to the engine on every platform, and verify on both simulators in step 8's check; if a platform refuses it, the page tells apps to write the speech to a file and pass its URI, and the component's JSDoc says so. Writing files would need a file-system peer the kit does not want.
3. **Seek bar keys.** shadcn.io moves 5 seconds per arrow on the seek bar. The kit `Slider` moves one step, and a 5 second step would make dragging snap to 5 seconds. Recommended: `step={1}` (arrows 1 second, Page Up and Down 10), with 5 seconds on the buttons' arrows and `seekOffset` on J and L. A slider option for a separate key step would be a second `Slider` extension for one consumer.
4. **Names in English.** Recommended: compose English words with `accessibilityLabel`, as `Video` does (`src/atoms/video/video.controls.tsx:67`, `:80`, `:86`), and leave `<part>Label` props for a later localisation pass that covers `Video` and `AudioPlayer` together. Eight part labels here and none on `Video` would make the two players disagree.
5. **Right-to-left order.** shadcn.io keeps the controls left to right in right-to-left pages. Recommended: follow the app's layout direction, as every kit `Row` does, because forcing a direction needs a style the kit's rows do not take; the `Slider` already maps its arrows to the visual direction (`src/atoms/slider/slider.shared.tsx:350-354`).
6. **Volume.** Recommended: volume only on a fine pointer and at 448 or more. Touch devices have hardware volume; a slider the size of the row's remainder third is not worth its place on a phone.
7. **The docs sample's provenance.** The docs need a short recording whose words match the card's transcript. Recommended: the owner records it, or approves a recording made with a speech synthesiser whose licence allows redistribution; the phase does not add a recording of unknown licence. Until then the page and the card cannot play anything, and step 8 waits.
8. **DECISIONS section 5.** The row "Audio playback capability | 43 | 42, 44" names phase 42 and phase 44 as users. Phase 42 plays nothing, and DECISIONS section 12, item 3 keeps voice preview app-owned for phase 44, whose `Depends on` is `none` in the phases table. So no phase imports this one and the header's `Unblocks` is `none`. Recommended: phase 44 may show an `AudioPlayer` in a docs example without importing the engine; the row should name no importer until one exists.
9. **Always-on core.** Play, the time, the seek bar and the length are always shown, with no way off. Recommended: keep it; a player without them is a different control (a play button), which `Button` with the `play` glyph already is.
10. **A shared clock.** `Video`'s `clock` has no hours and no unknown value (`src/atoms/video/video.controls.tsx:46-49`). Recommended: `AudioPlayer` uses its own `clockText`; moving `Video` to it is a separate patch, not part of this phase.
11. **Depends on 42.** DECISIONS section 2 lists 43 depending on nothing. The component imports nothing from phase 42, but this phase renders `Transcription` in its "With a transcript" example, adds the "With a player" variant to phase 42's page, and re-times phase 42's `VOICE_SEGMENTS`, so the header names 42. Phases land in number order, so the order is unchanged.

Not verified while planning:

- `expo-audio`'s API, version for SDK 57, web implementation, failure status field, and whether playback needs a config plugin (none is expected for playback alone).
- Native playback of a `data:` URI.
- That React Native Web's synthetic key event on the root reports `defaultPrevented` after the `Slider`'s `preventDefault`.
- That the `Slider`'s `accessibilityValue.text` is read by VoiceOver and TalkBack in place of the number.
- Bundle size; nothing was built or measured.
