# SpeechInput

Package: @nannier/canvas
Version: 4.10.0
Status: source-snapshot (not proof of an npm release)
Source SHA-256: 7a3a0d2dd55f253017103df5f49fbe32b5d647f942c9e6643720b9cc0fa93e59

Source: `src/molecules/speech-input/speech-input.md`
Human reference: https://canvas.nannier.com/components/speech-input

## Public imports

```tsx
import { SpeechInput } from "@nannier/canvas";
```

The following examples are source excerpts. Supply application data and handlers; snippets using `tokens` read `const { tokens } = useTheme()` inside a component. Import React hooks from React. Intentional “Don't” examples illustrate unsupported patterns.

A microphone button for dictating into a draft. A press asks your app to start recognition, and a second press asks it to stop. Your app owns the microphone permission, recording, transcription and final text. Pass `listening` while the recognizer is active and `processing` while a recording is being transcribed. Pass `denied` after a refusal so the reader can try again, or `unsupported` when capture is unavailable. The examples simulate those states without opening the microphone.

## Usage

```tsx
<SpeechInput ghost />
```

## Variants

### Listening

```tsx
<Stateful initial={true}>
  {(listening, setListening) => <SpeechInput listening={listening} onListeningChange={setListening} />}
</Stateful>
```

### Transcribing

```tsx
<SpeechInput processing />
```

### Blocked

```tsx
<Stateful initial={true}>
  {(blocked, setBlocked) => <SpeechInput denied={blocked} onStart={() => setBlocked(false)} />}
</Stateful>
```

### Unavailable

```tsx
<SpeechInput unsupported />
```

### Sizes

```tsx
<Row alignCenter relaxed><SpeechInput small /><SpeechInput /><SpeechInput large /></Row>
```

### Intents

```tsx
<Row alignCenter relaxed wrap><SpeechInput /><SpeechInput secondary /><SpeechInput outline /><SpeechInput ghost /></Row>
```

### In the composer

```tsx
<Stateful initial="">
  {(draft, setDraft) => (
    <ChatComposer value={draft} onChangeText={setDraft} onSend={() => setDraft("")}
      tools={<SpeechInput ghost onStop={() => setDraft((draft + " Let's review the plan.").trim())} />} />
  )}
</Stateful>
```

## Do & Don't

### Keep the draft editable

**Do** — Append each final phrase to the draft so the speaker can pause, revise or continue before sending.

```tsx
<CodeBlock language="javascript" code={'recognizer.onPhrase = phrase => setDraft(draft => (draft + " " + phrase).trim())'} />
```

**Don't** — Send a separate message on every pause.

```tsx
<CodeBlock language="javascript" code={'recognizer.onPhrase = phrase => send(phrase)'} />
```

### Follow the recognizer

**Do** — Control the listening state and clear it on the recognizer’s end event, including silence or an error.

```tsx
<Stateful initial={true}>
  {(listening, setListening) => <Row alignCenter cozy><SpeechInput listening={listening} onListeningChange={setListening} />
    <Button secondary small onPress={() => setListening(false)}>Simulate silence</Button></Row>}
</Stateful>
```

**Don't** — Leave a microphone listening after the recognizer can stop on its own.

```tsx
<SpeechInput defaultListening />
```

### Ask on press

**Do** — Request microphone access when the speaker chooses to dictate.

```tsx
<CodeBlock language="tsx" code={'<SpeechInput onStart={requestPermissionAndStart} />'} />
```

**Don't** — Prompt someone who has only opened the page.

```tsx
<CodeBlock language="tsx" code={'useEffect(() => { requestPermissionAndStart() }, [])'} />
```

## Wiring a recognizer

Keep one recognition session in your app and release it when the owning screen unmounts. Append only final results. A last phrase may arrive after Stop. When transcribing a recording, set `processing` until the request settles and retain the draft if transcription fails.

### Browser recognition

On the client, resolve the Web Speech API constructor and keep the recognizer in a ref. Use its events to drive the button. A recording-based fallback can feed the same field if browser recognition is unavailable.

```tsx
<CodeBlock language="javascript" code={`const Recognizer = window.SpeechRecognition ?? window.webkitSpeechRecognition
const recognition = Recognizer && new Recognizer()
if (recognition) {
  recognition.continuous = true
  recognition.interimResults = false
  recognition.onstart = () => { setDenied(false); setListening(true) }
  recognition.onend = () => setListening(false)
  recognition.onerror = ({ error }) => {
    setListening(false)
    if (error === "not-allowed") setDenied(true)
  }
  recognition.onresult = ({ results, resultIndex }) => {
    for (let i = resultIndex; i < results.length; i++) {
      if (results[i].isFinal) appendPhrase(results[i][0].transcript)
    }
  }
}
<SpeechInput listening={listening} denied={denied} unsupported={!recognition}
  processing={transcribing} onStart={() => recognition.start()} onStop={() => recognition.stop()} />`} />
```

## Supported props

### SpeechInputProps

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| listening | boolean \| undefined | no | false | Whether the app is listening (CONTROLLED). Pass it whenever recognition can end on its own (a silence timeout, an error). |
| defaultListening | boolean \| undefined | no | false | Initial listening state for uncontrolled use. The control then toggles on each press only. |
| onListeningChange | ((listening: boolean) => void) \| undefined | no |  | Called with the requested state on each press, in both modes. |
| onStart | (() => void) \| undefined | no |  | Called when a press asks to start: start recognition here (and ask for the microphone the first time). |
| onStop | (() => void) \| undefined | no |  | Called when a press asks to stop: stop recognition here; the last phrase may still arrive. |
| processing | boolean \| undefined | no | false | The app is turning a recording into text: a spinner, presses ignored, named "Transcribing". |
| denied | boolean \| undefined | no | false | Microphone access was refused. The control stays enabled and a press calls `onStart` so the app can ask again. |
| unsupported | boolean \| undefined | no | false | This platform or build cannot capture speech: disabled, named "Voice input isn't available". |
| disabled | boolean \| undefined | no | false | Disabled for another reason (a reply is streaming). |
| secondary | boolean \| undefined | no | false | The raised neutral idle look (pick one; default is the Button's filled look). Precedence, the Button's: `secondary` > `outline` > `ghost`. Listening is always destructive. |
| outline | boolean \| undefined | no | false | Outlined idle look. Loses to `secondary`. |
| ghost | boolean \| undefined | no | false | The bare idle look the composer's tools take. Loses to `secondary` and `outline`. |
| small | boolean \| undefined | no | false | Size (pick one; default is the 32 px circle the composer's tools take). The 28 px circle. Precedence: `small` > `large`. |
| large | boolean \| undefined | no | false | Uses the platform’s base control height as the circle diameter. Loses to `small`. |
| accessibilityLabel | string \| undefined | no |  | Replaces the idle name "Start voice input"; the other states keep theirs. |
| testID | string \| undefined | no |  | E2E hook on the button. |
| style | LayoutStyle | no |  | Composition within a parent only, never a restyle hook and never a width. |

See [installation](https://canvas.nannier.com/ai/4.10.0/installation.md) for required peers and feature fallbacks.
