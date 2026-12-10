# Transcription

Package: @nannier/canvas
Version: 4.10.0
Status: source-snapshot (not proof of an npm release)
Source SHA-256: 7a3a0d2dd55f253017103df5f49fbe32b5d647f942c9e6643720b9cc0fa93e59

Source: `src/molecules/transcription/transcription.md`
Human reference: https://canvas.nannier.com/components/transcription

## Public imports

```tsx
import { Transcription } from "@nannier/canvas";
```

The following examples are source excerpts. Supply application data and handlers; snippets using `tokens` read `const { tokens } = useTheme()` inside a component. Import React hooks from React. Intentional “Don't” examples illustrate unsupported patterns.

Follow a recording in a paragraph of timed text. The current phrase takes the accent colour as the player advances.

Pair Transcription with AudioPlayer by sharing one playback position. Pass the time in seconds from your player and handle a seek request by moving the player to that time. When a model returns only plain text, render its text with Typography.

## Usage

```tsx
<Stateful initial={4.2}>
  {(time, seek) => <Transcription segments={[
    { text: "We checked the recording.", startSecond: 0, endSecond: 2 },
    { text: "The levels sound good,", startSecond: 2, endSecond: 4 },
    { text: "and the reply is ready.", startSecond: 4, endSecond: 6 },
    { text: "Play it back whenever you like.", startSecond: 6, endSecond: 8 },
  ]} currentTime={time} onSeek={seek} maxLines={4}/>}
</Stateful>
```

## Variants

### Reference preview

Pick a word to move the highlight to its starting time.

```tsx
<Stateful initial={7}>
  {(time, seek) => <Transcription segments={[
    { text: "Hello", startSecond: 0, endSecond: 1 },
    { text: "and", startSecond: 1, endSecond: 2 },
    { text: "welcome", startSecond: 2, endSecond: 3 },
    { text: "to", startSecond: 3, endSecond: 4 },
    { text: "this", startSecond: 4, endSecond: 5 },
    { text: "demonstration", startSecond: 5, endSecond: 6 },
    { text: "of", startSecond: 6, endSecond: 7 },
    { text: "the", startSecond: 7, endSecond: 8 },
    { text: "transcription", startSecond: 8, endSecond: 9 },
    { text: "component.", startSecond: 9, endSecond: 10 },
    { text: "Click", startSecond: 10, endSecond: 11 },
    { text: "any", startSecond: 11, endSecond: 12 },
    { text: "word", startSecond: 12, endSecond: 13 },
    { text: "to", startSecond: 13, endSecond: 14 },
    { text: "seek!", startSecond: 14, endSecond: 15 },
  ]} currentTime={time} onSeek={seek} />}
</Stateful>
```

### Static

Show the transcript at a saved position.

```tsx
<Transcription segments={[
    { text: "We checked the recording.", startSecond: 0, endSecond: 2 },
    { text: "The levels sound good,", startSecond: 2, endSecond: 4 },
    { text: "and the reply is ready.", startSecond: 4, endSecond: 6 },
    { text: "Play it back whenever you like.", startSecond: 6, endSecond: 8 },
  ]} defaultCurrentTime={3} />
```

### Seek

Each phrase links to its start in the recording.

```tsx
<Stateful initial={0}>
  {(time, seek) => <Transcription segments={[
    { text: "Pick any segment", startSecond: 0, endSecond: 2 },
    { text: "to seek through the recording,", startSecond: 2, endSecond: 4 },
    { text: "and the highlight follows along.", startSecond: 4, endSecond: 6 },
  ]} currentTime={time} onSeek={seek} />}
</Stateful>
```

### Following

A long transcript follows the current phrase inside its own two-line box. Scroll away to read another passage.

```tsx
<Container sm start>
  <Ticker values={[0, 2, 4, 6, 8, 10]} interval={2000}>
    {time => <Transcription segments={[
    { text: "Before we start, check the microphone level.", startSecond: 0, endSecond: 2 },
    { text: "Read the first paragraph aloud at your usual pace.", startSecond: 2, endSecond: 4 },
    { text: "Leave a moment of silence at the end.", startSecond: 4, endSecond: 6 },
    { text: "Listen back to the recording in a quiet room.", startSecond: 6, endSecond: 8 },
    { text: "If the words sound clear, save the take.", startSecond: 8, endSecond: 10 },
    { text: "You can return to this transcript whenever you like.", startSecond: 10, endSecond: 12 },
  ]} currentTime={time} maxLines={2} />}
  </Ticker>
</Container>
```

### No segments

Show the model’s full text when it supplies no timings.

```tsx
<Typography>The recording is ready for review.</Typography>
```


### With a player

Play the voice reply or pick a phrase to seek.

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

### In a reply

Place a transcript in a message body. A stable message ID preserves its scroll position as the player updates the time.

```tsx
<ChatThread label="Voice conversation" messages={[
  { id: "question", role: "user", content: "How did the rehearsal sound?" },
  { id: "recording", role: "assistant", content: "", body: (
    <Card>
      <Transcription label="Rehearsal transcript" defaultCurrentTime={2} segments={[
        { text: "I listened to the rehearsal.", startSecond: 0, endSecond: 2 },
        { text: "The second take sounds clear.", startSecond: 2, endSecond: 4 },
      ]} />
    </Card>
  ) },
]} />
```

## Do & Don't

### Share the player time

**Do** — Read the position from one player clock.

```tsx
<Stateful initial={0}>
  {(time, seek) => <Transcription segments={[
    { text: "We checked the recording.", startSecond: 0, endSecond: 2 },
    { text: "The levels sound good,", startSecond: 2, endSecond: 4 },
  ]} currentTime={time} onSeek={seek} />}
</Stateful>
```

**Don't** — Rewrite the timing data to move the highlight.

```tsx
<Stateful initial={1}>
  {time => <Transcription segments={[
    { text: "We checked the recording.", startSecond: time, endSecond: time + 2 },
    { text: "The levels sound good.", startSecond: time + 2, endSecond: time + 4 },
  ]} currentTime={time} />}
</Stateful>
```

### Keep long transcripts in view

**Do** — Cap the transcript using maxLines.

```tsx
<Transcription segments={[
    { text: "We checked the recording.", startSecond: 0, endSecond: 2 },
    { text: "The levels sound good,", startSecond: 2, endSecond: 4 },
    { text: "and the reply is ready.", startSecond: 4, endSecond: 6 },
    { text: "Play it back whenever you like.", startSecond: 6, endSecond: 8 },
  ]} defaultCurrentTime={3} maxLines={2} />
```

**Don't** — Wrap the whole transcript in a separate scroller.

```tsx
<ScrollView>
<Transcription segments={[
    { text: "We checked the recording.", startSecond: 0, endSecond: 2 },
    { text: "The levels sound good,", startSecond: 2, endSecond: 4 },
    { text: "and the reply is ready.", startSecond: 4, endSecond: 6 },
    { text: "Play it back whenever you like.", startSecond: 6, endSecond: 8 },
  ]} defaultCurrentTime={3} />
</ScrollView>
```

### Offer seeking when available

**Do** — Use a read-only transcript for a saved excerpt.

```tsx
<Transcription segments={[
    { text: "We checked the recording.", startSecond: 0, endSecond: 2 },
    { text: "The levels sound good,", startSecond: 2, endSecond: 4 },
  ]} defaultCurrentTime={1} />
```

**Don't** — Present a seek action that does nothing.

```tsx
<Transcription segments={[
    { text: "We checked the recording.", startSecond: 0, endSecond: 2 },
    { text: "The levels sound good,", startSecond: 2, endSecond: 4 },
  ]} defaultCurrentTime={1} onSeek={() => {}} />
```

## Accessibility

Name the group with `label`. Tab enters the seekable transcript at the current phrase. The arrow keys move between links in reading order, Home and End reach the ends, and Enter or Space seeks. The highlight updates quietly during playback. Reduce Motion makes following scrolls instant.

## Supported props

### TranscriptionProps

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| segments | readonly TranscriptionSegment[] | yes |  | Timed segments in reading order. An empty transcript renders nothing. |
| currentTime | number \| undefined | no |  | Playback position in seconds, held by the app. |
| defaultCurrentTime | number \| undefined | no | 0 | Initial position in seconds when currentTime is omitted. Defaults to zero. |
| onSeek | ((seconds: number) => void) \| undefined | no |  | Requests a seek to the chosen segment's start. Omit for read-only text. |
| maxLines | number \| undefined | no |  | Caps the transcript at this many lines and follows playback inside its own box. |
| label | string \| undefined | no | "Transcript" | Accessible name of the group. Defaults to Transcript. |
| testID | string \| undefined | no |  | Test identifier for the group. |
| style | LayoutStyle | no |  | Layout of the transcript in its parent. |

See [installation](https://canvas.nannier.com/ai/4.10.0/installation.md) for required peers and feature fallbacks.
