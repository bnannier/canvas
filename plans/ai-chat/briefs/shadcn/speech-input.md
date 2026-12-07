# shadcn.io facts: Speech Input

Behaviour reference only. Source page: https://www.shadcn.io/ui/speech-input (read 2026-12-05; fetched: true). Kind on shadcn.io: **component**.
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

A round microphone button for dictation: press to start, press again to stop, and each finished phrase is returned as text through a callback. Uses the browser's speech recognition where available, otherwise records audio and hands it to the app's transcription service. Text destination is the app's job.

## Parts and props

### SpeechInput

Single component: span wrapper (data-slot speech-input, data-state) around a Button with ring animation and icon. Other props and className go to the Button.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `onTranscriptionChange` | `(text: string) => void` |  | Called with each final piece of text (not the whole transcript); in Firefox once per recording. |
| `onAudioRecorded` | `(audioBlob: Blob) => Promise<string>` |  | Fallback when no speech recognition: receives the recording, resolves with text. Without it the button stays disabled in those browsers. |
| `onError` | `(error: Error) => void` |  | Called when listening stops on error (message is code such as no-speech, network, not-allowed; refused/missing mic; rejected onAudioRecorded). Button is already idle. |
| `lang` | `string (BCP 47)` | "en-US" | Recognition language; applies on next press; not used in recording fallback. |
| `focusableWhenDisabled` | `boolean` | false | Focusable when disabled. |
| `nativeButton` | `boolean` | true | Base UI render concern. |
| `render` | `ReactElement \| function` |  | Replace host element. |
| `className` | `string` |  | Merged classes. |
| `size / variant (Button props)` | `icon-sm \| icon \| icon-lg; default \| secondary \| outline \| ghost` | icon | Passed to Button; page's demos show these. |

## States

- idle: microphone icon, label Start voice input
- listening: stop square in destructive look with three rings pulsing out, label Stop voice input
- processing: spinner while onAudioRecorded transcribes, presses ignored, keeps focus, label Transcribing
- unsupported: microphone disabled, label Voice input isn't available in this browser (browser can neither recognize nor record, or can only record and no onAudioRecorded)
- Reduced motion: rings hidden, stop square alone signals listening

## Behaviour rules

- Press toggles: idle starts listening; listening stops. Enter and Space do the same.
- Chrome, Edge, Safari use the browser's speech recognition and fire final phrases as heard; Firefox records from one press to the next and passes a Blob to onAudioRecorded.
- Support is detected after mount; server renders a plain microphone.
- Microphone is requested only on press, never on load; recognition object created on press.
- On stop the button goes idle immediately; the last phrase may arrive shortly after.
- On any error (no-speech timeout, network, not-allowed, refusal, rejected promise) it returns to idle and calls onError; already-transcribed text should be kept by the app.
- Always switches to the destructive look while listening regardless of variant.
- App owns where text goes; callback gives each phrase so app appends (e.g. previous + ' ' + text, trimmed). Recognition splits sentences on pauses, so don't auto-send per phrase.
- No device-selection prop; uses default mic (editing getUserMedia call needed to use a Mic Selector device id, only affects Firefox recording path).

## Keyboard and accessibility

- One button whose aria-label changes with state (Start voice input, Stop voice input, Transcribing, Voice input isn't available in this browser)
- Enter and Space start/stop
- While transcribing it keeps focus and ignores presses
- Pulsing rings hidden from screen readers
- Arriving text is not announced; put it in the target field or an aria-live region
- Rings respect reduced motion

## Composed from

- Button
- Input Group (demo)
- Native Select (language demo)
- Tooltip, Textarea, Toggle, Spinner (listed as related/with-other)

## Dependencies

- Web Speech API SpeechRecognition (component, Chrome/Edge/Safari)
- MediaDevices.getUserMedia and MediaRecorder (component, Firefox fallback)
- Blob
- speech-input-ring CSS keyframe added to stylesheet (component)
- AI SDK transcribe + @ai-sdk/openai whisper-1 (server example only)
- fetch (example only)

## Browser-only mechanisms

- Web Speech API (SpeechRecognition) and its browser support matrix
- MediaRecorder / getUserMedia and permission prompts; HTTPS requirement
- CSS keyframe ring animation speech-input-ring
- Blob upload
- Post-mount feature detection for SSR

## Data shapes

- text: string per final phrase
- audioBlob: Blob in, Promise<string> out
- error: Error whose message is a recognition error code
- data-state: idle | listening | processing | unsupported

## Examples on the page

- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]

## AI Elements equivalent

AI SDK Elements Speech Input (components/ai-elements/speech-input). Same SpeechInput, onTranscriptionChange, onAudioRecorded, lang. Differences: default size icon (use icon-lg instead of lg), uses theme destructive variant while listening, creates recognition on press not mount, disabled with explanatory label when unsupported.

## Notes

Chrome sends audio to its speech service so needs network. Mic needs secure context (HTTPS or localhost). If the user refuses, the button returns to idle and the next press asks again as far as the browser allows. Sizes reuse Button icon sizes and stay round.

## Unverified

- Ring animation timing not stated
- Whether Safari behaves identically is only implied by the table
