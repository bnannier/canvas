# Phase 45: Speech Input → `SpeechInput`

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/speech-input |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/speech-input.md` |
| Kind | New kit component |
| Canvas exports | `SpeechInput`, type `SpeechInputProps`. Kit-internal, not public: `src/molecules/speech-input/speech-input.logic.ts` (`speechName`, `nextPress`, and `MIC_TEXT`, the capture contract's English strings that phase 46 imports by path), `src/molecules/speech-input/speech-input.motion.ts` (`SPEECH_RING`, the tuning source), `src/molecules/speech-input/speech-input.ring.tsx` (`SpeechRings`) |
| Tier and directory | molecule, `src/molecules/speech-input/` |
| Docs page | `components/speech-input`, new |
| Depends on | 07 (the "In the composer" example and section 9 place the control in the composer's `tools` slot, which that phase adds) |
| Unblocks | 46 (`MicSelector` follows the capture contract defined here and imports `MIC_TEXT`) |
| Size | M: one control over the injected platform `Button`, a five-state contract with the app, three listening rings on the loop primitive with the full tuning-harness procedure, and the docs and registry filing |
| New capability needed | none: speech recognition, recording and the microphone permission stay with the app (DECISIONS section 10 and section 12, item 3). The page names modules an app can wire (section 12, item 3); the kit depends on none |

## 1. What the shadcn component does

A round microphone button for dictation: press to start, press again to stop, and each finished phrase comes back as text through a callback. It uses the browser's speech recognition where there is one, and otherwise records audio and hands the recording to the app's transcription service. Where the text goes is the app's business.

Parts: one component, a wrapper carrying the state around a button with a ring animation and a glyph. Other props go to the button.

States:

- idle: a microphone glyph, named "Start voice input";
- listening: a stop square in the destructive look with three rings pulsing outward, named "Stop voice input";
- processing: a spinner while a recording is transcribed, presses ignored, focus kept, named "Transcribing";
- unsupported: the microphone disabled, named "Voice input isn't available in this browser";
- under reduced motion the rings are hidden and the square alone says it is listening.

Behaviour rules:

- A press toggles: idle starts listening, listening stops; Enter and Space do the same. Owner: the component.
- Where the browser recognizes speech, final phrases fire as they are heard; elsewhere one recording runs from one press to the next and is passed to `onAudioRecorded`, which resolves with text. Owner: the component runs the browser API; the app transcribes recordings.
- Support is detected after mount; the server renders a plain microphone. Owner: the component.
- The microphone is asked for only on a press, never on load. Owner: the component.
- On stop the button goes idle at once; the last phrase may arrive a moment later. Owner: the component.
- On any error (silence timeout, network, refusal, a rejected promise) it returns to idle and calls `onError`; text already received stays with the app. Owner: the component reports, the app keeps the text.
- After a refusal the next press asks again, as far as the browser allows. Owner: the browser.
- Listening always takes the destructive look, whatever the variant. Owner: the component.
- The callback gives each phrase, and the app appends it (previous plus a space plus the phrase, trimmed). Recognition splits on pauses, so the app must not send on each phrase. Owner: the app.
- No device choice: it uses the default microphone. Owner: the component.
- `lang` sets the recognition language, from the next press. Owner: the app's choice.

Keyboard and accessibility: one button whose name changes with the state; Enter and Space start and stop; while transcribing it keeps focus and ignores presses; the rings are hidden from screen readers and respect reduced motion; arriving text is not announced (it belongs in the target field or a live region).

Data: a string per final phrase; a recording in, a promise of text out; an error whose message is a recognition code; the state idle, listening, processing or unsupported.

Unverified:

- The ring animation's timing is not stated.
- Safari's behaviour is only implied by the support table.

## 2. What Canvas has today

- **`Button`** is the control. It has the intents `secondary` (`src/atoms/button/button.shared.tsx:77`), `destructive`, `outline`, `ghost` and the size and box props `small`, `large`, `icon`, `compactIcon` (28), `mediumIcon` (32) and `circle` (`src/atoms/button/button.shared.tsx:124-143`), `rounded` turning an `icon` square into a circle (`src/atoms/button/button.shared.tsx:152`), `iconLeft` (`src/atoms/button/button.shared.tsx:37`), `accessibilityLabel` and `onPress` (`src/atoms/button/button.shared.tsx:41-42`), `loading` and `disabled` (`src/atoms/button/button.shared.tsx:179-180`). A loading button is busy and disabled for presses (`src/atoms/button/button.shared.tsx:336`, `:342`). It sets no pressed state; `aria-pressed` exists in the kit on toggles such as `Chip` (`src/atoms/chip/chip.shared.tsx:557`), FlowEditor (`src/organisms/flow-editor/flow-editor.shared.tsx:533`), a calendar day (`src/organisms/calendar/calendar.accessibility.ts:10`) and a grabbed drag handle (`src/organisms/drag-drop/drag-drop.shared.tsx:834`). Heights are 32, 40 and 48, iOS 32, 50 and 58 (`src/atoms/button/button.styles.ts:261-265`, `:291-295`); the utility boxes are 28, 32 and 34 (`src/atoms/button/button.styles.ts:300`).
- **`ButtonAttention`** is the kit's precedent for a looping halo around a button: three `LoopView` layers on one channel, decorative to assistive tech, parked under Reduce Motion, sized from the host's own corners (`src/atoms/button/button-attention.tsx:8-42`).
- **The loop primitive.** `createLoopChannel({ period, shape })` (`src/style/loop.tsx:36-48`, `:98`), tracks with `inputRange`, `outputRange` and an `offset` that staggers layers on one channel (`src/style/loop.tsx:159-165`), and `LoopView` with `opacity` and `scale` (`src/style/loop.tsx:210-222`). Skeleton shares one channel across instances with a use count (`src/atoms/skeleton/skeleton.shared.tsx:172-198`). `useReducedMotion` is the live preference (`src/style/motion.ts:183`); `HOVER_EASING` records CSS's `ease` curve (`src/style/motion.ts:103`).
- **The hand-off's pulse.** `@keyframes pulse` grows a ring's spread from 0 to 10 px while it fades to transparent by 70 percent of the cycle (`tools/v4/handoff/Canvas v4.0.0 Component.dc.html:91`), run at `2.4s infinite` on a live timeline dot (`tools/v4/handoff/Canvas v4.0.0 Templates.dc.html:207`). Its ink is `--ion-ring`, the kit's `ring` token (`src/style/tokens.ts:443`) at 0.35 alpha dark and 0.28 light (`src/style/tokens.ts:272-273`).
- **The composer's tools slot** is planned by phase 07: controls no taller than 32 px with no pane and no text field of their own, `SpeechInput` named among them, `disabled` passed by the app (`plans/ai-chat/phases/07-prompt-input.md:473-480`). Its attach control is `Button ghost mediumIcon` with a 16 px glyph and its stop control uses `square` at 13 (`plans/ai-chat/phases/07-prompt-input.md:460-462`).
- Glyphs: `mic` (`src/atoms/icon/icon.glyphs.ts:1235`), `micOff` (`src/atoms/icon/icon.glyphs.ts:1240`), `square` (`src/atoms/icon/icon.glyphs.ts:1714`). None is missing.
- The harness: the FlowEditor route trio (`docs/src/app/(home)/testing/flow-editor.tsx:1-11`), the journeys list (`smoke/src/catalog/journeys.ts:15`), the shared-fixtures list (`tools/native/shared-fixtures.test.ts:35`), the config (`.tuning-harness.json`, sources and routes), and the evidence log's card rule and version 2 columns (`tools/native/liquid-motion.md:860-868`, `tools/native/liquid-motion.md:1329-1337`).

Missing: the control, its state contract with the app, the listening rings, and the shared English strings for microphone access that phase 46 needs.

## 3. Conversion decisions

| shadcn.io | Canvas |
|---|---|
| `SpeechInput` (span wrapper, button, rings, glyph) | `SpeechInput`, one component: a wrapper `View`, the injected `Button`, `SpeechRings` behind it |
| `data-state` idle, listening, processing, unsupported | the boolean props `listening`, `processing`, `unsupported`, plus `denied`; resolved by `statusOf`, first match `unsupported`, `denied`, `processing`, `listening` |
| Press toggles start and stop | the same; `onStart()` and `onStop()`, and `onListeningChange(listening)` |
| Internal listening state | `listening` (controlled) or `defaultListening` (uncontrolled), through `useControllableState` |
| `onTranscriptionChange(text)` | dropped: the app's recognizer gives the app its text, which never passes through the control (section 12, item 1) |
| `onAudioRecorded(blob)` returning text | dropped: the app records and transcribes; it sets `processing` while it does |
| `onError(error)` | dropped: the app's recognizer reports errors to the app, which sets `listening={false}` and shows its own message; a refusal sets `denied` |
| `lang` | dropped: the app passes the language to its recognizer |
| `focusableWhenDisabled` | dropped: an unsupported control stays focusable and named, as the kit `Button` keeps a disabled control in the accessibility tree; the processing state is `loading` |
| `nativeButton`, `render`, `className` | dropped: render concerns |
| `size` `icon-sm`, `icon`, `icon-lg` | `small` (28), default (32), `large` (the base control height, round) |
| `variant` default, secondary, outline, ghost | `secondary`, `outline`, `ghost`, or none (the Button's filled default) for the idle look |
| Listening always destructive | the same: `destructive` while listening, whatever the idle intent |
| Idle microphone glyph | `mic` |
| Listening stop square | `square` |
| Processing spinner, presses ignored, focus kept | the Button's `loading` |
| Unsupported, disabled with an explanatory name | `unsupported`: disabled, `micOff`, named "Voice input isn't available" |
| Refusal, next press asks again | `denied`: enabled, `micOff`, named "Start voice input, microphone access is blocked"; a press calls `onStart` and the app asks again |
| Three pulsing rings (`speech-input-ring` keyframes) | `SpeechRings`: three `LoopView` discs on one channel at the hand-off's `pulse` timing, offsets 0, 1/3, 2/3 (section 7) |
| Rings hidden from screen readers | the rings carry the decorative props of `src/atoms/button/button-attention.tsx:35` |
| Reduced motion hides the rings | the same: `useReducedMotion` (`src/style/motion.ts:183`) |
| Names change with the state | `speechName(status)`; no pressed state (section 12, item 2) |
| Arriving text not announced | the same; the app writes text into its field |
| Support detected after mount (SSR) | dropped: the app knows its recognizer and passes `unsupported`; the server renders what the app passes |
| Microphone requested only on press | the contract: the kit never asks for anything; the app asks inside `onStart` |
| Dependency: Web Speech API `SpeechRecognition` (browser-only) | the app's; the page shows a non-live wiring listing for it |
| Dependency: `getUserMedia`, `MediaRecorder`, `Blob` (browser-only) | the app's |
| Dependency: CSS keyframe `speech-input-ring` (browser-only) | the loop primitive, on CSS time on the web and the native driver on iOS and Android (`src/style/loop.tsx:14-26`) |
| Dependency: AI SDK `transcribe` and `fetch` to the app's transcription route (example only) | the app's |
| HTTPS requirement, permission prompts (browser-only) | the app's; `denied` reports the outcome |
| On stop the button goes idle at once; the last phrase may follow | the same: a press while listening resolves to idle at once; the app's recognizer may still deliver a last phrase |
| The app appends each phrase; never send per phrase | the contract's advice, in section 6 and the page's Do and Don't |
| No device choice: the default microphone | the same; choosing a device is phase 46's `MicSelector`, which the app wires to its recognizer |
| Composed with Input Group, Tooltip, Textarea, Native Select, Toggle and Spinner in the demos | the page's "In the composer" example puts it in the composer's `tools` slot (section 9); the other demo controls are the app's own composition |

**Exports.** One component, `SpeechInput`, per DECISIONS section 2.

**Who owns what.** The component owns the control, its look per state, the rings and the toggle. The app owns recognition, recording, transcription, the permission prompt, errors, the language, and the text. This is the **capture contract** that DECISIONS section 5 assigns to this phase and phase 46 reuses:

1. The app owns the device API, its permission prompt and its data.
2. The control asks through callbacks named for what the app does: here `onStart` and `onStop`; in phase 46 `onRequestPermission`.
3. The app reports the outcome through booleans with fixed meanings, the same names in both components: `denied` (microphone access was refused; asking again is allowed, and the control stays enabled), `unsupported` (this platform or build cannot capture; the control is disabled and says so).
4. The kit never asks for a permission on mount, on focus or on open; only a user's press reaches the app's request.
5. The English strings for these states live once, in `MIC_TEXT` in `speech-input.logic.ts`, and phase 46 imports them by path.

**Browser-only mechanisms.** Every one of them is the app's in Canvas, because DECISIONS section 12, item 3 keeps speech recognition app-owned. The only mechanism the kit replaces is the ring keyframe, with the loop primitive.

## 4. Canvas API

```ts
import type { LayoutStyle } from "../../style/sizing.js";

/**
 * A round microphone button for dictation. A press asks the app to start listening, a second
 * press to stop. The app runs speech recognition, puts the text where it belongs and reports
 * back through the booleans below; the kit plays no part in capture.
 */
export interface SpeechInputProps {
  /** Whether the app is listening (CONTROLLED). Pass it whenever recognition can end on its own (a silence timeout, an error). */
  listening?: boolean;
  /** Initial listening state for uncontrolled use. The control then toggles on each press only. */
  defaultListening?: boolean;
  /** Called with the requested state on each press, in both modes. */
  onListeningChange?: (listening: boolean) => void;
  /** Called when a press asks to start: start recognition here (and ask for the microphone the first time). */
  onStart?: () => void;
  /** Called when a press asks to stop: stop recognition here; the last phrase may still arrive. */
  onStop?: () => void;
  /** The app is turning a recording into text: a spinner, presses ignored, named "Transcribing". */
  processing?: boolean;
  /** Microphone access was refused. The control stays enabled and a press calls `onStart` so the app can ask again. */
  denied?: boolean;
  /** This platform or build cannot capture speech: disabled, named "Voice input isn't available". */
  unsupported?: boolean;
  /** Disabled for another reason (a reply is streaming). */
  disabled?: boolean;
  /** The raised neutral idle look (pick one; default is the Button's filled look). Precedence, the Button's: `secondary` > `outline` > `ghost`. Listening is always destructive. */
  secondary?: boolean;
  /** Outlined idle look. Loses to `secondary`. */
  outline?: boolean;
  /** The bare idle look the composer's tools take. Loses to `secondary` and `outline`. */
  ghost?: boolean;
  /** Size (pick one; default is the 32 px circle the composer's tools take). The 28 px circle. Precedence: `small` > `large`. */
  small?: boolean;
  /** The base control height as a circle (40, 50 on iOS). Loses to `small`. */
  large?: boolean;
  /** Replaces the idle name "Start voice input"; the other states keep theirs. */
  accessibilityLabel?: string;
  /** E2E hook on the button. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width. */
  style?: LayoutStyle;
}

export declare const SpeechInput: (props: SpeechInputProps) => React.ReactElement;
```

**Axes.** Status: `unsupported` > `denied` > `processing` > `listening`, else idle (`statusOf`). Intent of the idle look: `secondary` > `outline` > `ghost`, the order of the Button it renders through (`src/atoms/button/button.shared.tsx:208-214`), else the filled default (`intentOf`). Size: `small` > `large`, else the default (`sizeOf`). `disabled` is a state boolean. Each resolver is an exported first-match chain on the props object so `tools/axes/resolver-sites.ts` reads it.

**Controlled and uncontrolled.** `listening` with `defaultListening` and `onListeningChange`, through `useControllableState` (`src/style/use-controllable-state.ts:31`). Uncontrolled use cannot learn that recognition ended by itself, so the JSDoc tells apps to control it; uncontrolled use is for demos and for recognizers that never stop on their own.

**Callbacks.** A press in idle or denied calls `onListeningChange(true)` then `onStart()`; a press while listening calls `onListeningChange(false)` then `onStop()`. Nothing is called while processing, unsupported or disabled.

**Sizing.** HUG: a fixed round control. No `block` and no measure axis.

**The capture strings.** Kit-internal, in `speech-input.logic.ts`:

```ts
export const MIC_TEXT = {
  start: "Start voice input",
  stop: "Stop voice input",
  transcribing: "Transcribing",
  blocked: "microphone access is blocked",
  unavailable: "Voice input isn't available",
  allow: "Allow microphone access",
} as const;
```

Usage, the first example on the page:

```tsx
<SpeechInput ghost listening={listening} onListeningChange={setListening}
  onStart={recognizer.start} onStop={recognizer.stop} />
```

## 5. Anatomy and look

Anatomy parts, in the order a docs `AnatomyProvider` numbers them: **Button**, **Glyph**, **Ring**. The shell takes them with `useAnatomyPart` before its `AnatomyScope`: the wrapper around the Button, an `AnatomyPart` around the glyph node passed to `iconLeft`, and the first ring while listening.

| Piece | Metric | Source |
|---|---|---|
| Default | `Button mediumIcon circle`, 32 on every platform; glyph 16 | `src/atoms/button/button.shared.tsx:135`, `:143`; the composer's attach glyph (`plans/ai-chat/phases/07-prompt-input.md:460`) |
| `small` | `Button compactIcon circle`, 28; glyph 15 | `src/atoms/button/button.shared.tsx:133`; `src/atoms/button/button.styles.ts:300`; the compact icon button's glyph (`src/atoms/button/button.md:122`) |
| `large` | `Button icon rounded`, the base control height as a circle: 40 web and Android, 50 iOS; glyph 16 | `src/atoms/button/button.styles.ts:261-265`, `:291-295`; `src/atoms/button/button.shared.tsx:152`; the icon button's glyph (`src/atoms/tooltip/tooltip.md:124`) |
| Idle and denied glyph | `mic`, or `micOff` when denied or unsupported, in the Button's label ink | `src/atoms/icon/icon.glyphs.ts:1235`, `:1240` |
| Listening | `destructive`; `square` at 13 at every size, in the destructive foreground (section 12) | the composer's stop glyph (`plans/ai-chat/phases/07-prompt-input.md:462`), `src/atoms/icon/icon.glyphs.ts:1714` |
| Processing | the Button's `loading` spinner in the idle intent | `src/atoms/button/button.shared.tsx:179` |
| Rings | three discs the size of the button behind it, the destructive colour at the ring alpha (0.35 dark, 0.28 light), growing to the button's size plus 10 on each side and fading out | `tools/v4/handoff/Canvas v4.0.0 Component.dc.html:91`, `src/style/tokens.ts:272-273` |

The glyph sizes live in a small table in the shared shell (`GLYPH`), not in a skin file: the component paints nothing but the rings, and their numbers live in `speech-input.motion.ts` (section 7).

**Hand-off.** The hand-off draws no speech input. The control is the hand-off's round icon button, and the rings are its `pulse` keyframe (`tools/v4/handoff/Canvas v4.0.0 Templates.dc.html:207`). The parity tooling records it as a repository component (`tools/v4/repository-components.ts:42-50`).

**Skin per platform.** Neither iOS nor Material 3 ships a dictation control for apps (the keyboard's dictation key belongs to the system keyboard), so the control is the web look everywhere (design-language rule 4), drawn from the injected `Button` and `Icon` of each platform. No `speech-input.styles.ts`.

**Solid and glass.** The Button owns its material: a ghost button stays bare, a filled or destructive one takes the control layer with its brand tint (CLAUDE.md, the control layer). The rings are decorative ink, not a surface, in both modes, as `ButtonAttention`'s halo is. Under Reduce Transparency they keep their ink; under Reduce Motion they are not drawn. Materials role `inherited`.

## 6. Behaviour

**States.**

| Status | Button | Glyph | Name | Press |
|---|---|---|---|---|
| idle | idle intent | `mic` | "Start voice input" (or `accessibilityLabel`) | `onListeningChange(true)`, `onStart()` |
| listening | `destructive` | `square` | "Stop voice input" | `onListeningChange(false)`, `onStop()` |
| processing | idle intent, `loading` | spinner | "Transcribing" | none |
| denied | idle intent | `micOff` | "Start voice input, microphone access is blocked" | as idle |
| unsupported | idle intent, `disabled` | `micOff` | "Voice input isn't available" | none |
| `disabled` (any status but unsupported) | `disabled` | the status's | the status's | none |

`speechName(status, accessibilityLabel)` composes the names from `MIC_TEXT`.

**The contract in time.** The app starts its recognizer in `onStart`. Each final phrase arrives at the app, which appends it to its own field: `setDraft((draft) => \`${draft} ${phrase}\`.trim())`. When recognition ends on its own (silence, error), the app sets `listening={false}`. On a refusal it sets `denied` and `listening={false}`; the next press calls `onStart` again. While it turns a recording into text it sets `processing`. The control never sends text anywhere, never announces it, and never asks for the microphone.

**Keyboard.** The Button's: Enter and Space press it (hand-off `K.KB.button`, `tools/v4/handoff/cv-kit.js:101`). Focus stays on the control across every state change, because the same `Button` node renders in each state; while processing it is busy and ignores presses.

**Roles and names.** A button whose name follows the state. No `aria-pressed`: the name already says what a press does next, and a name that changes together with a pressed state is read twice (section 12, item 2). No live region: the text lands in the app's field, which a screen reader reads where it is.

**Pointer and touch.** The Button's hover, press and ripple. The rings take no touches (`pointerEvents="none"`).

**Layout.** The wrapper is the Button's size; the rings overflow it by 10 on each side and draw outside it, behind the Button, without moving anything around it.

## 7. Motion

**What moves.** Three ring discs, `LoopView`s in the wrapper behind the Button, each with a `scale` track and an `opacity` track on one channel, offsets 0, 1/3 and 2/3 so a new ring leaves every 800 ms. Nothing else moves. No layout property and no colour is animated, and React renders nothing per frame.

**The channel.** One channel per mounted control, created in a `useMemo` as `ButtonAttention` does (`src/atoms/button/button-attention.tsx:25-30`): `createLoopChannel({ period: SPEECH_RING.period, shape: ringShape })`, played from an effect while the status is `listening` and Reduce Motion is off, and stopped otherwise and on unmount. `ringShape(t)` is CSS's `ease` (`Easing.bezier(...SPEECH_RING.curve)`, the curve `HOVER_EASING` writes, `src/style/motion.ts:103`) from 0 to `fadeAt` and 1 after it, so the ring grows and fades over the first 70 percent and holds invisible for the rest, as the hand-off's keyframe does.

**The tracks.** On a ring of the button's diameter `d`: `scale` from 1 to `(d + 2 * travel) / d` and `opacity` from 1 to 0, both over the channel value 0 to 1. A ring is invisible at the cycle's end, so the wrap is never seen.

**Where the numbers live.** `src/molecules/speech-input/speech-input.motion.ts` holds only:

```ts
export const SPEECH_RING = {
  period: 2400,
  travel: 10,
  fadeAt: 0.7,
  curve: [0.25, 0.1, 0.25, 1],
  offsets: [0, 1 / 3, 2 / 3],
  alpha: { dark: 0.35, light: 0.28 },
} as const;
```

These are the hand-off's `pulse` (2.4 s, 10 px, 70 percent, CSS `ease`, the `--ion-ring` alphas) with shadcn.io's three rings. The file names no `duration:` and no `Easing.linear` (`test/design-rules-source.test.ts:148-160`, `:182-191`).

**Reduce Motion.** The rings are not rendered, and the channel never plays. The destructive look and the square say "listening" alone, as shadcn.io does. The live preference is followed: turning it on mid-listen removes the rings at once.

### Tuning harness

The listening ring is judged by eye, so the whole procedure applies (DECISIONS section 7, `plans/ai-chat/DECISIONS.md:495-499`).

1. **Reference first.** Record the hand-off's live timeline dot (`tools/v4/handoff/Canvas v4.0.0 Templates.dc.html:207`) for three full cycles, and the shadcn.io page's listening state, with the tuning-harness skill's recorder. Both captures are temporary and local and never committed.
2. **Card.** Add `### speech-input-listening` under `## References` in `tools/native/liquid-motion.md` (the section's rule is at `tools/native/liquid-motion.md:860-868`) and a `references` entry in `.tuning-harness.json` with the keys every entry has (`name: "speech-input-listening"`, `what`, `run`, `strips: []`, `card: "tools/native/liquid-motion.md#speech-input-listening"`). The card's items:
   1. A ring leaves the button's edge, grows 10 px and is gone by 70 percent of 2.4 s, easing out.
   2. A new ring leaves every 0.8 s; at most two read at once.
   3. The ring is the destructive colour at the focus ring's alpha, legible in both schemes and every palette, and never covers the glyph.
   4. The button itself does not move, scale or change colour during the loop.
   5. No seam at the cycle's wrap.
   6. Starting and stopping cut the rings cleanly, with no frozen ring left behind.
   7. Under Reduce Motion: no rings, the destructive square alone.
   8. At 28 px the rings still read as rings, not a blur.
3. **Harness route.** `/testing/speech-input`: the three sizes listening, one of each idle intent, a toggle per control, a live Reduce Motion readout, scheme and palette drivers, and one control inside a 32 px row framed like the composer's tools line to show any clipping.
4. **Config.** In `.tuning-harness.json` add `src/molecules/speech-input/speech-input.motion.ts` to `sources` and `/testing/speech-input` to `harness.routes`.
5. **Evidence.** Rows in a new `## SpeechInput listening ring` section of `tools/native/liquid-motion.md`, in the version 2 columns (`tools/native/liquid-motion.md:1329-1337`): harness rows while tuning, then shipped-surface rows on `/components/speech-input` (the Listening variant) for the web (dark and light, violet and one other palette), the iOS simulator and the Android emulator, each recorded for at least three cycles and across a start and a stop. `matches` is written only on a shipped-surface row, from a blind comparison with the card. A card item that cannot be matched goes to the owner as a decision.

## 8. Work breakdown

Follow `briefs/kit-conventions.md` section 14.2; the steps below name what is specific to this phase.

1. **Logic.** Create `src/molecules/speech-input/speech-input.logic.ts`, pure, no React Native import: `MIC_TEXT` (section 4), `speechName(status, accessibilityLabel)`, and `nextPress(status)` returning `"start"`, `"stop"` or null.
2. **Motion table.** Create `src/molecules/speech-input/speech-input.motion.ts` holding only `SPEECH_RING` (section 7); it is the file `.tuning-harness.json` lists.
3. **Rings.** Create `src/molecules/speech-input/speech-input.ring.tsx`: `SpeechRings({ diameter, color, playing })`, reading `SPEECH_RING`, with the channel, `ringShape`, and three `LoopView`s carrying the decorative props of `src/atoms/button/button-attention.tsx:35`, absolutely filling the wrapper at the button's corners, rendered before the Button so they sit behind it. It returns null under Reduce Motion or when not playing, and keeps no number of its own.
4. **Shell.** Create `src/molecules/speech-input/speech-input.shared.tsx`: `SpeechInputProps` with the JSDoc of section 4, the three exported resolvers as first-match chains on the props object, `statusOf(p)` (`unsupported`, `denied`, `processing`, `listening`, else `"idle"`), `intentOf(p)` (`secondary`, `outline`, `ghost`, else `"default"`) and `sizeOf(p)` (`small`, `large`, else `"default"`), `SpeechInputParts { Button, Icon }`, each defaulting to the web build, in the form of `PopoverParts` (`src/atoms/popover/popover.shared.tsx:164-166`), and `createSpeechInput(parts)`: `useControllableState` for `listening`, the status, the anatomy parts, a wrapper `View` of the button's size, `SpeechRings` while listening with `color = alpha(tokens.destructive, SPEECH_RING.alpha[scheme])` (`alpha` from `src/style/color.ts:10`), and one Button whose props follow section 6's table: the box (`mediumIcon circle`, `compactIcon circle`, or `icon rounded`), the intent (`destructive` while listening), `loading`, `disabled`, `iconLeft` glyph, `accessibilityLabel`, `onPress`, `testID`. The glyph sizes are the shell's `GLYPH` table.
5. **Entries.** `speech-input.tsx` (`export const SpeechInput = createSpeechInput();` with the JSDoc summary), `speech-input.ios.tsx` (`createSpeechInput({ Button, Icon })` from `../../atoms/button/button.ios.js` and `../../atoms/icon/icon.ios.js`), `speech-input.android.tsx` likewise with `.android.js`, each re-exporting `SpeechInputProps`.
6. **Barrel.** Add `export * from "./speech-input/speech-input.js";` to `src/molecules/index.ts` in alphabetical place.
7. **Glyphs.** None new. The component writes no text style, and the rings take the button's own corners read off its shape, as `ButtonAttention` does (`src/atoms/button/button-attention.tsx:30-33`), so `tools/tokens/type-roles.ts` and `tools/tokens/shape-roles.ts` take no entry.
8. **Page.** Create `src/molecules/speech-input/speech-input.md` (`briefs/kit-conventions.md` section 10.1).
   - Intro: what it is; the capture contract of section 3 in five sentences; that the kit asks for nothing and the app owns recognition.
   - Usage: `<SpeechInput ghost />`, uncontrolled, so the playground starts from the composer's look and a press shows the rings.
   - Variants, one fence each: "Listening" (`listening`, `onListeningChange` from a `Stateful`, `docs/src/core/live-state.tsx:43`), "Transcribing" (`processing`), "Blocked" (`denied`), "Unavailable" (`unsupported`), "Sizes" (`small`, default, `large`), "Intents" (filled, `secondary`, `outline`, `ghost`), "In the composer" (a `ChatComposer` whose draft is held in a `Stateful`, with the `SpeechInput` in `tools`; the shape of phase 21's and phase 22's "In the composer" examples, no `messages`).
   - A "Wiring a recognizer" section with non-live listings: the Web Speech API on the web (`SpeechRecognition`, `continuous`, `interimResults: false`, final results appended, `onend` setting `listening` false, `not-allowed` setting `denied`), and, in an `<!-- only: ios android -->` block, a React Native recognition module in the native app (section 12, item 3), each mapping its events onto the five props.
   - Do and Don't: appending phrases into the field against sending on each phrase; a controlled `listening` that the recognizer's end updates against an uncontrolled control beside a recognizer that can stop by itself; asking for the microphone in `onStart` against asking on page load.
   - No example names a mobile platform. Examples pass no style.
9. **Docs registration.**
   - `docs/src/core/data/components.ts`: `{ slug: "speech-input", name: "SpeechInput", category: "Molecules" }` directly after the `voice-selector` row and before the `flow-editor` row (`docs/src/core/data/components.ts:11` today).
   - `docs/src/data/nav.config.json`: `{ "slug": "speech-input", "label": "SpeechInput", "icon": "mic" }` after the `voice-selector` entry of "Surfaces & data" (the group's `chat` entry is at `docs/src/data/nav.config.json:494` today; `docs/src/data/nav.ts:9-11` maps the name). `bun run --cwd docs check:nav`.
   - `docs/src/core/live-scope.ts`: add `SpeechInput` to the kit import (`docs/src/core/live-scope.ts:3-141`) and to `LIVE_SCOPE` (`docs/src/core/live-scope.ts:159`).
10. **Repository filing.** In `tools/v4/repository-components.ts`, written inside the object literal directly after the `voice-selector` entry and before `flow-editor` (`tools/v4/repository-components.ts:42-50`). No `w`: it hugs, and the derivation reads only `w: "fill"` (`tools/v4/derive-detail-specs.ts:290`).

    ```ts
    "speech-input": {
      section: "Surfaces & data",
      after: "voice-selector",
      props: "SpeechInputProps",
      tier: "molecule",
      spec: {
        k: "@Intent:-|secondary|outline|ghost;@Size:-|small|large;listening?;processing?;denied?;unsupported?;disabled?",
        st: "-|hover|focus|disabled",
        an: ["Button", "Glyph", "Ring"],
        kb: "button",
      },
    },
    ```

    `kb: "button"` is the hand-off's own table (`tools/v4/handoff/cv-kit.js:101`), so no `REPOSITORY_KEYBOARD` row is added. Then `bun run v4:specs`.
11. **The card.** The subsection below. Then `bun tools/v4/derive-showcase.ts`.
12. **Generate.** `bun run docs:gen`.
13. **Platform references.** Add to `PLATFORM-REFERENCES.md`, after the `voice-selector` row: `| speech-input | Shared | Built | (none: iOS has no dictation button control for apps; dictation is a key of the system keyboard, and Speech framework recognition is an API with no control) | (none: Material 3 has no microphone button component; voice input is the keyboard's or an icon button an app composes) | [speech-input (Web)](https://www.shadcn.io/ui/speech-input) (shadcn.io Speech Input: a round microphone button that toggles browser speech recognition, with pulsing rings while listening) |`.
14. **Three-up.** `docs/src/core/platform-skins.ts`: import `SpeechInput as SpeechInputIOS` from `../../../src/molecules/speech-input/speech-input.ios.js` and the Android twin (the Video imports at `docs/src/core/platform-skins.ts:128-129` are the form), and add both to the two tables (`docs/src/core/platform-skins.ts:133`, and the Android table's first line). `bun run --cwd docs check:skins`.
15. **Public API.** `tools/api/manifest.ts`: `SpeechInput: { kind: "component", docs: "components/speech-input" }` and `SpeechInputProps: { kind: "type", docs: "components/speech-input" }`, in the form of the Command entries (`tools/api/manifest.ts:297-300`). `bun run check:api --write-snapshot`, then `bun run check:api`.
16. **Materials.** `tools/materials/manifest.ts`, in the form of the Divider entry (`tools/materials/manifest.ts:25`): `{"name": "SpeechInput", "tier": "molecules", "family": "speech-input", "docsRoute": "components/speech-input", "roles": ["inherited"], "target": "I listening rings are decorative ink behind a kit Button, which owns its material.", "unpaintedVariants": "No pane of its own in any state; the ghost idle look stays bare; the rings are never a surface.", "verification": ["inherited-composition", "semantic-state"]}`. `bun run check:materials`.
17. **Interactions.** `tools/interactions/registry.ts`: add `"speech-input"` to `inventory` (`tools/interactions/registry.ts:3-5`) and evidence rows `{ id: "speech-input-toggle", components: ["speech-input"], layer: "unit-web", file: "test/speech-input.test.tsx", test: "a press asks to start, the next asks to stop, and the name follows the state" }` and `{ id: "speech-input-blocked", components: ["speech-input"], layer: "unit-web", file: "test/speech-input.test.tsx", test: "processing ignores presses, denied still asks again, unsupported is disabled with its reason" }`. `e2e/support/state-recipes.ts`, in the form of the `disabled` rows (`e2e/support/state-recipes.ts:2045-2080`): `"speech-input": { disabled: disabled("unavailable", byRole("button", "Voice input isn't available")) }`; `unavailable` is the variant slug of "Unavailable" (`docs/src/lib/variant.ts:9-11`). No focus or pressed recipe: the control is a kit `Button`, and a recipe on a control another kit component renders answers nothing and fails the coverage test (`tools/audit/state-recipes.test.ts:383` onward). The shell writes `disabled={props.disabled || props.unsupported}` on the Button tag, so the signal reader sees which props disable it. The shell does not read `useHover`, so `tools/audit/state-recipes.test.ts:152` is unchanged. `bun run check:interactions`, `bun test ./tools/audit/state-recipes.test.ts`.
18. **Audit plan.** `tools/audit/plan-specifics.ts`, in the form of the `button-group` row (`tools/audit/plan-specifics.ts:190`): `{ slug: "speech-input", families: ["actions"], native: "DF / DF (neither platform ships a dictation control; the platform Button part stays)", specifics: ["capture contract: the app records, the kit asks nothing", "status precedence unsupported, denied, processing, listening", "destructive while listening whatever the intent", "names follow the state, no pressed state", "rings hidden under Reduce Motion"] }`.
19. **Axes.** `tools/axes/registry.ts`: import `statusOf as speechStatus`, `intentOf as speechIntent`, `sizeOf as speechSize` from `../../src/molecules/speech-input/speech-input.shared.tsx` and add three subjects in the form of `Button.size` (`tools/axes/registry.ts:248`): `SpeechInput.status` (members `["unsupported", "denied", "processing", "listening"]`), `SpeechInput.intent` (`["secondary", "outline", "ghost"]`), `SpeechInput.size` (`SIZES`, `tools/axes/registry.ts:151`). `bun run axes:record`.
20. **Smoke and anatomy suites.** `test/skins-smoke.test.tsx`: `{ name: "SpeechInput", dir: "molecules/speech-input", file: "speech-input", props: { listening: true } }` in the form of the Video row (`test/skins-smoke.test.tsx:150`). `test/anatomy-parts-data.test.tsx`: a listening `SpeechInput` registers `["Button", "Glyph", "Ring"]` (the CodeBlock case at `test/anatomy-parts-data.test.tsx:28-29` is the form).
21. **Harness.** Create `smoke/src/testing/speech-input.tsx` (`SpeechInputBody`, importing only `react` and `@nannier/canvas`), `smoke/src/app/testing/speech-input.tsx` and `docs/src/app/(home)/testing/speech-input.tsx` in the form of the FlowEditor trio (`docs/src/app/(home)/testing/flow-editor.tsx:1-11`); add `{ route: "/testing/speech-input", title: "SpeechInput", description: "Listening rings, sizes and Reduce Motion" }` after the last row of `smoke/src/catalog/journeys.ts` (`smoke/src/catalog/journeys.ts:15` is the model) and `"speech-input"` to the docs-route fixture list (`tools/native/shared-fixtures.test.ts:35`). Then the card, the config and the evidence rows of section 7.
22. **Tests.** Section 10.
23. **Generated references.** `bun run agent-docs:gen`.
24. **Size.** Build and measure the three bundles before and after against `JS_MAX_GZIP` (`scripts/check-size.ts:153`); raise it in the same commit, with the measured figures in the file's comment form, only if the kit crosses it.
25. **Changeset.** Create `.changeset/speech-input.md`, `"@nannier/canvas": minor`: "Add SpeechInput, a new public molecule: a round microphone button for dictation that asks the app to start and stop listening, shows listening, transcribing, blocked and unavailable states, turns destructive with three rings on the hand-off's pulse while listening, and hides the rings under Reduce Motion. The app owns recognition and the text. Minor justification: a new public component (SpeechInput) with its type (SpeechInputProps)."
26. **Verify** (section 10), with the evidence rows of section 7 written before any push, and commit with the repository's author identity. The report ends with the Preview block for `components/speech-input`.

### Joining the `c-voice` card

Phase 42 created the card (DECISIONS section 9). In `REPOSITORY_CARDS` (`tools/v4/repository-components.ts:82-93`), on `c-voice`, append `"speech-input"` to `links` and `"SpeechInput"` to `groupNames`.

The scene in `VoiceCard` (`docs/src/sections/data.tsx`) is left alone: the card plays a spoken reply and follows its transcript, and a dictation button there would show a second, unrelated job. The card's link takes the reader to the page, whose Listening variant shows the rings.

## 9. Chat integration

`SpeechInput` is one of the three controls (`ModelSelector`, `ContextMeter`, `SpeechInput`) that reach a conversation through the composer's `tools` slot and not through a `body` row (phase 07's `tools` prop, `plans/ai-chat/phases/07-prompt-input.md:323`, and its section 5, "What `tools` may hold", `:473-480`; DECISIONS section 4.6; `briefs/authoring-rules.md` section 3).

```tsx
<Chat
  messages={messages}
  value={draft}
  onChangeText={setDraft}
  onSend={() => send(draft)}
  streaming={streaming}
  onStop={stop}
  tools={
    <SpeechInput
      ghost
      listening={listening}
      onListeningChange={setListening}
      onStart={() => recognizer.start({ onPhrase: (phrase) => setDraft((d) => `${d} ${phrase}`.trim()) })}
      onStop={recognizer.stop}
      denied={recognizer.denied}
      unsupported={!recognizer.available}
      disabled={streaming}
    />
  }
/>
```

How it meets the slot rule:

- 32 px by default (`mediumIcon circle`), the height of the tools line; `small` is 28.
- No content pane: a ghost button is bare, and the rings are decorative ink, not a surface.
- No text field of its own: the phrases go into the composer's own field through `value`.
- It names itself in every state.
- The composer does not disable it; the app passes `disabled` while a reply streams.

Tab order in the composer: remove buttons, editor, attach, the microphone, send or stop (phase 07's map). Nothing in `ChatMessageData` changes. The app should not send on each phrase: recognition splits on pauses.

Nothing in Chat changes in this phase.

## 10. Tests and verification

Create `test/speech-input.logic.test.ts`:

- `statusOf` (imported from the shell) resolves `unsupported` over `denied` over `processing` over `listening`, and idle with none.
- `intentOf` and `sizeOf` resolve their precedence and the default.
- `speechName` gives each state's name, appends the blocked clause when denied, and uses `accessibilityLabel` for idle only.
- `nextPress` is "start" from idle and denied, "stop" from listening, null from processing and unsupported.

Create `test/speech-input.test.tsx` (web):

- "a press asks to start, the next asks to stop, and the name follows the state" (the evidence title in step 17), uncontrolled.
- "processing ignores presses, denied still asks again, unsupported is disabled with its reason" (the evidence title in step 17).
- "a controlled control renders the app's state and only reports presses".
- "listening is destructive with the square whatever the idle intent".
- "the rings render only while listening, hidden from assistive tech, and not under Reduce Motion".
- "the rings' channel stops on unmount and when listening ends".
- "disabled blocks presses in every state".
- "the button node and its focus persist across state changes".
- "the sizes map to the 28, 32 and base boxes".

Create `test/speech-input-motion.test.ts`: "the ring table is the hand-off pulse: 2400 ms, 10 px, fade by 0.7, CSS ease, three offsets a third apart", and that `ringShape` is 0 at 0, 1 at 0.7 and after, and increasing between.

Focused commands: `bun test ./test/speech-input.logic.test.ts ./test/speech-input.test.tsx ./test/speech-input-motion.test.ts ./test/design-rules-source.test.ts ./test/skins-smoke.test.tsx ./test/anatomy-parts-data.test.tsx ./test/docs-showcase.test.ts ./test/docs-library.test.ts ./test/detail-presentation.test.ts ./tools/native/shared-fixtures.test.ts ./test/axes.test.ts ./test/platform-references.test.ts ./tools/audit/checklists.test.ts ./tools/docgen/doc-structure.test.ts`, `bun run typecheck`, `bun run --cwd docs typecheck`, `bun run --cwd docs check:nav`, `bun run --cwd docs check:skins`, `bun run check:docs-components`, `bun run v4:specs:check`, `bun run check:api`, `bun run check:materials`, `bun run check:interactions`, `bun run axes:record`, `bun test ./tools/audit/state-recipes.test.ts`.

Visual matrix, by eye, at `components/speech-input`, `/testing/speech-input` and the page's "In the composer" example: web, iOS and Android; light and dark; violet and one other palette; solid and glass; a phone width (390) and a desktop width (1440). Check the rings against the card (section 7), the destructive square's centring at all three sizes, the rings inside the composer's tools line (clipped by the well, section 12, item 5; looked at and recorded, not a pass condition), the processing spinner keeping the size, the denied and unavailable glyphs, Reduce Motion toggled mid-listen, and VoiceOver and TalkBack reading the new name after each press.

## 11. Acceptance criteria

- [ ] `SpeechInput` and `SpeechInputProps` are exported from the package root and all three entries; the logic, motion and ring files are exported from neither `src/style/public.ts` nor the root.
- [ ] The kit captures nothing, asks for nothing and relays no text; the five props of the capture contract behave as sections 3 and 6 say.
- [ ] `onStart`, `onStop` and `onListeningChange` fire once per press in the right state, never while processing, unsupported or disabled.
- [ ] Status precedence `unsupported` > `denied` > `processing` > `listening`; intent `secondary` > `outline` > `ghost`; size `small` > `large`; each resolver registered in the axes registry.
- [ ] Listening is destructive with the square in every intent; names follow the state; no pressed state; focus persists.
- [ ] Three rings on one channel at 2400 ms, 10 px, faded by 70 percent, offsets a third apart, decorative, not drawn under Reduce Motion, stopped on unmount.
- [ ] The tuning card, the config entries and shipped-surface evidence rows exist; no open difference is reported as done.
- [ ] HUG; `style` is `LayoutStyle`; no string enum; no style prop beyond layout.
- [ ] The iOS and Android entries inject their Button and Icon; the three-up registers both.
- [ ] `MIC_TEXT` exists in `speech-input.logic.ts` for phase 46.
- [ ] Docs page with its wiring listings, nav, live scope, repository entry after `voice-selector`, `c-voice` joined, platform reference row, three-up, API manifest, materials, interactions, the `disabled` state recipe only (no focus or pressed recipe on the kit Button), audit plan, axes, smoke and anatomy rows, harness trio and journey, changeset.
- [ ] Every test in section 10 passes; the focused commands are clean.

## 12. Risks and open questions

1. **No text callback.** shadcn.io hands each phrase to `onTranscriptionChange` because it runs the recognizer. Recommended: Canvas has no text prop, because DECISIONS section 12, item 3 keeps recognition app-owned, and a callback the kit never calls would be a lie in the API. The page's wiring listings show where the app appends the phrase. If the owner later adds an optional recognition peer, an `onText` prop arrives with it, backward compatibly.
2. **Names, not a pressed state.** Recommended: the name changes ("Start voice input", "Stop voice input") and `aria-pressed` is not set, following shadcn.io and the composer's Send and Stop control (phase 07). A toggle that changes both its name and its pressed state is announced as "Stop voice input, pressed", which reads as the opposite of the truth. The kit `Button` has no pressed prop, and adding one for this control alone is not needed.
3. **Recognition modules an app can wire.** Named on the page only, never imported or listed as a peer: the Web Speech API on the web; `expo-speech-recognition` (a community Expo module over Apple's Speech framework and Android's `SpeechRecognizer`, which also runs on the web through the Web Speech API) and `@react-native-voice/voice` on iOS and Android. Recommended: the page shows `expo-speech-recognition` first because the docs app is an Expo app, with a sentence that any recognizer fits the contract. Neither package's current API was read for this plan (Not verified below).
4. **The ring's colour.** The hand-off's `pulse` rings in the accent's `--ion-ring`; shadcn.io's rings follow the destructive listening look. Recommended: the destructive colour at the `--ion-ring` alphas, so the rings match the button they come from; the accent ring around a red button reads as two signals. The tuning card's item 3 lets the owner reverse it on the shipped surface.
5. **Clipping in the composer.** The rings reach 10 px beyond a 32 px control. The composer well clips (`src/organisms/chat/chat.styles.ts:78`, `:139`; phase 07 keeps it), and the tools line has the 8 px row gap above it and 6 px of padding below (5 in `assistant`), so the rings are cut 6 px (5) under the control and overlap the editor line above by 2. No phase changes the composer for a tool (`briefs/authoring-rules.md` section 3). Recommended: accept the cut in a composer, since 10 px is the hand-off's number and the standalone control draws it whole. Owner decision: a smaller travel when the control sits in a composer.
6. **Uncontrolled use.** A recognizer that ends on silence leaves an uncontrolled control listening. Recommended: keep `defaultListening` for the kit's controllable-state convention and for demos, and say in the JSDoc and the page's Do and Don't that a real recognizer needs `listening` controlled.
7. **`denied` stays enabled.** shadcn.io returns to idle after a refusal and asks again on the next press. Recommended: the same, with `micOff` and the blocked clause in the name so the reason is visible and spoken; where the platform will not prompt again, the app's message (a toast, a settings link) is the app's.
8. **No `lang`.** Recommended: dropped, because the language is a parameter of the app's recognizer call; a prop the control cannot use would mislead.
9. **Names in English.** `accessibilityLabel` overrides the idle name only. Recommended: as phase 43, leave per-state label props to the localisation pass, so the kit's media and voice controls are localised together.
10. **A shared channel.** Recommended: one channel per mounted control, as `ButtonAttention` does, because two microphones listening at once are rare and their rings need not align. Persona's module-level clocks (phase 24) would add a use count for no visible gain.
11. **One stop square at every size.** The only sourced size for the square is the composer's stop glyph, 13, chosen by eye (`plans/ai-chat/phases/07-prompt-input.md:462`). Recommended: 13 at all three sizes, so no unsourced number enters the shell; check its centring and weight at 28 and at the large circle on the harness route, and if it reads wrong there, record a size per box in `GLYPH` as a by-eye value with its evidence row.
12. **Depends on 07.** DECISIONS section 2 lists 45 depending on nothing. The component imports nothing from phase 07, but its "In the composer" example and section 9 place it in the composer's `tools` slot, which phase 07 adds (DECISIONS section 5 names 45 among the slot's users), so the header names 07. Phases land in number order, so the order is unchanged.

Not verified while planning:

- `expo-speech-recognition`'s and `@react-native-voice/voice`'s current APIs and their Expo SDK 57 support.
- That React Native Web keeps focus on a `Pressable` while it turns disabled for `loading`, so focus is not lost while processing.
- That `LoopView` scale tracks from 1 to about 1.6 render without blur on the native drivers at 28 px.
- How the rings read where the composer well clips them, on each platform (section 12, item 5).
- Bundle size; nothing was built or measured.
