# SpeechInput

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

<!-- only: web -->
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
<!-- /only -->

<!-- only: ios android -->
### Recognition in your app

An app with the optional `expo-speech-recognition` module can connect its event hooks and permission request as below. Other recognition adapters, including `@react-native-voice/voice`, can use the same control.

```tsx
<CodeBlock language="tsx" code={`import { ExpoSpeechRecognitionModule as speech, useSpeechRecognitionEvent } from "expo-speech-recognition"

useSpeechRecognitionEvent("start", () => setListening(true))
useSpeechRecognitionEvent("end", () => setListening(false))
useSpeechRecognitionEvent("error", event => {
  setListening(false)
  if (event.error === "not-allowed") setDenied(true)
})
useSpeechRecognitionEvent("result", event => {
  if (event.isFinal && event.results[0]) appendPhrase(event.results[0].transcript)
})
async function start() {
  const permission = await speech.requestPermissionsAsync()
  setDenied(!permission.granted)
  if (permission.granted) speech.start({ lang: "en-US", continuous: true, interimResults: false })
}
<SpeechInput listening={listening} processing={transcribing} denied={denied}
  unsupported={!speech.isRecognitionAvailable()} onStart={start} onStop={() => speech.stop()} />`} />
```
<!-- /only -->
