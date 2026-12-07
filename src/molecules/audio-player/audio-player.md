# AudioPlayer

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
