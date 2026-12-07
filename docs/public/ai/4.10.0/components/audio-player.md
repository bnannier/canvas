# AudioPlayer

Package: @nannier/canvas
Version: 4.10.0
Status: source-snapshot (not proof of an npm release)
Source SHA-256: 2a223f8415177259eda0754778d80737f7039c9a6453636a2de004221ba3f51a

Source: `src/molecules/audio-player/audio-player.md`
Human reference: https://canvas.nannier.com/components/audio-player

## Public imports

```tsx
import { AudioPlayer } from "@nannier/canvas";
```

The following examples are source excerpts. Supply application data and handlers; snippets using `tokens` read `const { tokens } = useTheme()` inside a component. Import React hooks from React. Intentional “Don't” examples illustrate unsupported patterns.

Play an inline recording with a seek bar and elapsed time. Supply a source to use the optional `expo-audio` peer. When the peer is unavailable the player keeps its controls in place and disables them. Apps with their own audio engine can drive the controls through props and callbacks. Configure the audio session in the app to choose silent-switch and background playback behavior.

## Usage

```tsx
<AudioPlayer source={{ uri: "/voice-sample.m4a" }} accessibilityLabel="Voice note" showSkip showMute />
```

## Variants

### Generated speech

Pass the encoded audio and its media type. This short synthesized greeting is bundled inline.

```tsx
<AudioPlayer source={{ mediaType: "audio/mpeg", base64: "/+MYxAALWS5ICUEQAif//////jf/GQn5wARO6BCKACGlAQB+CAY8oD/EZ/g/y5//12///DFQIFAxw+r///4/9v/v/6nRT8tf/+MYxA0Oyaq8AYFAAN4p4SbMQ8ZQRjCGE1tSf//193UfsOPPF8iGf3e9v/+n6UEQwcs/6hQ97FggERDVfx//Ff+i/+hLf6K3/+MYxAwPuXLgwcgwAvvDfFOQHpUkDrAQCEBaCYYERSfM97NftGZXyCE0ipAwINpFaZiAmMg+f//////lF1HG0BXI5GhABjbK/+MYxAgN4IsCGAFSBqLG6gICZrfpQF0TW1iioKyYKuQBQVh4FWha7zMYRyhpRdkDkf9Jz////dSIpQWeuhvWyHhD8Y6j4UfQ/+MYxAsOWfb2GUcoAHBddccOO5xrf9DTTnU9jjtBrbX///9vXl6p9y+vxIHOgcFIgHDgY4f///xwdtJV/7A/vkD6V6ULO4fK/+MYxAwPuq7oyYMoAMn3A9nGmDSESDqCYGD7PGCZFb/////////pRTsjv8qEYcv93Z3b/qhbJ/zxZPipZf//1AJAZQBGP//6/+MYxAgNKLqhucIQABjcxpjdDGmAjOpSgJhKGiwNBosDR7DsFeJf///BXlQ3nhK87/87ESwVPWFQ3UxBTUU0LjBVVVVVVVVV/+MYxA4AAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FNC4wVVVVVVVVVVVVVVVV/+MYxEkAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV/+MYxIQAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV/+MYxL8AAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV/+MYxMQAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV" }} accessibilityLabel="Greeting" />
```

### Skip and mute

Move two seconds in either direction or mute the recording.

```tsx
<AudioPlayer source={{ uri: "/voice-sample.m4a" }} accessibilityLabel="Voice note" seekOffset={2} showSkip showMute />
```

### Volume

Adjust the volume on fine-pointer devices when the row has room.

```tsx
<AudioPlayer source={{ uri: "/voice-sample.m4a" }} accessibilityLabel="Voice note" showMute showVolume />
```

### Time remaining

Count down to the end of the reply.

```tsx
<AudioPlayer source={{ uri: "/voice-sample.m4a" }} accessibilityLabel="Voice note" remaining />
```

### App-owned player

The app holds playback state. Connect these callbacks to your audio service.

```tsx
<Stateful initial={{ playing: false, time: 0 }}>
  {(state, set) => <AudioPlayer playing={state.playing} duration={12} currentTime={state.time}
    onPlayingChange={playing => set({ ...state, playing })} onCurrentTimeChange={time => set({ ...state, time })} accessibilityLabel="Call recording" />}
</Stateful>
```

### Cannot play

Keep the playback controls visible when a recording fails to load.

```tsx
<AudioPlayer error showSkip showMute showVolume accessibilityLabel="Voice reply" />
```

### With a transcript

Play to follow the spoken phrase. Pick a phrase to move the same recording to its start.

```tsx
<Stateful initial={0}>
  {(time, seek) => <Column snug>
    <AudioPlayer source={{ uri: "/voice-sample.m4a" }} accessibilityLabel="Voice reply" currentTime={time} onCurrentTimeChange={seek} />
    <Transcription segments={[
  { text: "I listened to the recording.", startSecond: 0, endSecond: 1.89 },
  { text: "The first take was quiet,", startSecond: 1.89, endSecond: 3.77 },
  { text: "but the second one sounds clear.", startSecond: 3.77, endSecond: 6.29 },
  { text: "I trimmed the silence", startSecond: 6.29, endSecond: 7.96 },
  { text: "and saved the new take.", startSecond: 7.96, endSecond: 9.74 },
  { text: "It is ready to review.", startSecond: 9.74, endSecond: 11.44 },
  ]} currentTime={time} onSeek={seek} maxLines={3} />
  </Column>}
</Stateful>
```

## Do & Don't

### Share one clock

**Do** — Feed position updates back to the transcript.

```tsx
<Stateful initial={0}>
  {(time, seek) => <Column snug>
    <AudioPlayer source={{ uri: "/voice-sample.m4a" }} accessibilityLabel="Voice reply" currentTime={time} onCurrentTimeChange={seek} />
    <Transcription segments={[
  { text: "I listened to the recording.", startSecond: 0, endSecond: 1.89 },
  { text: "The first take was quiet,", startSecond: 1.89, endSecond: 3.77 },
  { text: "but the second one sounds clear.", startSecond: 3.77, endSecond: 6.29 },
  { text: "I trimmed the silence", startSecond: 6.29, endSecond: 7.96 },
  { text: "and saved the new take.", startSecond: 7.96, endSecond: 9.74 },
  { text: "It is ready to review.", startSecond: 9.74, endSecond: 11.44 },
  ]} currentTime={time} onSeek={seek} maxLines={3} />
  </Column>}
</Stateful>
```

**Don't** — Drive the transcript with an independent timer.

```tsx
<Ticker values={[0, 1, 2]} interval={1000}>{time => <Column><AudioPlayer source={{ uri: "/voice-sample.m4a" }} /><Transcription currentTime={time} segments={[{ text: "Reply", startSecond: 0, endSecond: 2 }]} /></Column>}</Ticker>
```

### Connect external playback

**Do** — Omit source when another service owns the recording.

```tsx
<AudioPlayer duration={12} currentTime={4} pending />
```

**Don't** — Load a second recording to display an external player’s state.

```tsx
<AudioPlayer source={{ uri: "/voice-sample.m4a" }} accessibilityLabel="Voice note" currentTime={4} />
```

### Stream long recordings

**Do** — Pass the recording URI for a long clip.

```tsx
<AudioPlayer source={{ uri: "/voice-sample.m4a" }} accessibilityLabel="Voice note" showSkip showMute />
```

**Don't** — Package an entire recording inside the component tree.

```tsx
<AudioPlayer source={{ base64: "/+MYxAALWS5ICUEQAif//////jf/GQn5wARO6BCKACGlAQB+CAY8oD/EZ/g/y5//12///DFQIFAxw+r///4/9v/v/6nRT8tf/+MYxA0Oyaq8AYFAAN4p4SbMQ8ZQRjCGE1tSf//193UfsOPPF8iGf3e9v/+n6UEQwcs/6hQ97FggERDVfx//Ff+i/+hLf6K3/+MYxAwPuXLgwcgwAvvDfFOQHpUkDrAQCEBaCYYERSfM97NftGZXyCE0ipAwINpFaZiAmMg+f//////lF1HG0BXI5GhABjbK/+MYxAgN4IsCGAFSBqLG6gICZrfpQF0TW1iioKyYKuQBQVh4FWha7zMYRyhpRdkDkf9Jz////dSIpQWeuhvWyHhD8Y6j4UfQ/+MYxAsOWfb2GUcoAHBddccOO5xrf9DTTnU9jjtBrbX///9vXl6p9y+vxIHOgcFIgHDgY4f///xwdtJV/7A/vkD6V6ULO4fK/+MYxAwPuq7oyYMoAMn3A9nGmDSESDqCYGD7PGCZFb/////////pRTsjv8qEYcv93Z3b/qhbJ/zxZPipZf//1AJAZQBGP//6/+MYxAgNKLqhucIQABjcxpjdDGmAjOpSgJhKGiwNBosDR7DsFeJf///BXlQ3nhK87/87ESwVPWFQ3UxBTUU0LjBVVVVVVVVV/+MYxA4AAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FNC4wVVVVVVVVVVVVVVVV/+MYxEkAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV/+MYxIQAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV/+MYxL8AAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV/+MYxMQAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV", mediaType: "audio/mpeg" }} accessibilityLabel="Full recording" />
```

## Accessibility

Name the recording with `accessibilityLabel`. While a control has focus, K toggles playback, J and L skip, and M toggles mute. On buttons the horizontal arrows seek five seconds, the vertical arrows change volume, and Home and End seek to either end. Sliders keep their own arrow and paging keys. The seek value announces elapsed time and length.

## Supported props

### AudioPlayerProps

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| source | AudioPlayerSource \| undefined | no |  | The audio to play. With it the kit plays through the optional `expo-audio` peer; without it nothing plays and the props below describe what the controls show. |
| playing | boolean \| undefined | no | false | Whether the audio plays. With `source`, a request applied when it changes (`true` at mount starts playback once ready); without, what the Play button shows. |
| onPlayingChange | ((playing: boolean) => void) \| undefined | no |  | Called when playback starts or stops, by a control, a key, the ref, or the end of the audio. |
| currentTime | number \| undefined | no |  | The position in seconds. With `source`, a seek when it changes and differs from the last position the player reported; without, what the time and seek bar show. |
| onCurrentTimeChange | ((seconds: number) => void) \| undefined | no |  | Called with the position every 250 ms while playing, and after each seek the player makes. A seek the app asked for through `currentTime` is not reported back. |
| duration | number \| undefined | no |  | The length in seconds when nothing plays in the kit (no `source`). Absent or 0 shows "--:--". |
| loop | boolean \| undefined | no | false | Play again from the start at the end. |
| onEnd | (() => void) \| undefined | no |  | Called when the audio plays to its end (each time round, when looping). |
| muted | boolean \| undefined | no | false | Play without sound. With `source`, a request applied when it changes; without, what the mute control shows. |
| onMutedChange | ((muted: boolean) => void) \| undefined | no |  | Called when the mute control or the M key changes muting. |
| volume | number \| undefined | no |  | The volume, 0 to 1. Default 1. With `source`, a request applied when it changes; without, what the volume control shows. |
| onVolumeChange | ((volume: number) => void) \| undefined | no |  | Called with the new volume, 0 to 1, from the volume control or the Up and Down keys. |
| error | boolean \| undefined | no | false | The audio cannot be played: the controls disable and the Play button says so. |
| pending | boolean \| undefined | no | false | Playback was asked for and has not started: the Play button shows its loading state. |
| showSkip | boolean \| undefined | no | false | Show the back and forward buttons, each moving `seekOffset` seconds. |
| seekOffset | number \| undefined | no | 10 | Seconds the back and forward buttons and the J and L keys move. Default 10. |
| showMute | boolean \| undefined | no | false | Show the mute button. |
| showVolume | boolean \| undefined | no | false | Show the volume slider, on a fine pointer and at a width of 448 or more. |
| remaining | boolean \| undefined | no | false | Count the time down to the end ("-2:30") instead of up. |
| accessibilityLabel | string \| undefined | no | "audio" | The recording's name, used in the names of the player and its controls (default "audio"). |
| testID | string \| undefined | no |  | E2E hook forwarded to the root element. |
| style | LayoutStyle | no |  | Layout only: margins and placement from the parent layout. |
| ref | React.Ref<AudioPlayerHandle> | no |  | Ref to the underlying React Native host. Supports object refs and callback refs; native methods follow the platform's behavior. |

See [installation](https://canvas.nannier.com/ai/4.10.0/installation.md) for required peers and feature fallbacks.
