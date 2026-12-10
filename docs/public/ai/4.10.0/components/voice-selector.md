# VoiceSelector

Package: @nannier/canvas
Version: 4.10.0
Status: source-snapshot (not proof of an npm release)
Source SHA-256: 7a3a0d2dd55f253017103df5f49fbe32b5d647f942c9e6643720b9cc0fa93e59

Source: `src/organisms/voice-selector/voice-selector.md`
Human reference: https://canvas.nannier.com/components/voice-selector

## Public imports

```tsx
import { VoiceSelector } from "@nannier/canvas";
```

The following examples are source excerpts. Supply application data and handlers; snippets using `tokens` read `const { tokens } = useTheme()` inside a component. Import React hooks from React. Intentional “Don't” examples illustrate unsupported patterns.

Choose a text-to-speech voice by name or search its attributes. Your app plays each sample and reports the current voice through `previewing`. A short list of three or four voices fits in a Select.

## Usage

```tsx
<VoiceSelector
  voices={[
    { value: "alloy", label: "Alloy", gender: "Neutral", accent: "American", description: "Balanced and clear" },
    { value: "fable", label: "Fable", gender: "Male", accent: "British", age: "Young", keywords: ["uk", "storyteller"] },
    { value: "nova", label: "Nova", gender: "Female", accent: "American", description: "Bright and quick" },
    { value: "shimmer", label: "Shimmer", gender: "Female", accent: "Australian", age: "Middle-aged" },
  ]}
  defaultValue="alloy"
/>
```

## Variants

### Groups

```tsx
<VoiceSelector voices={[{ value: "echo", label: "Echo", group: "Narration" }, { value: "nova", label: "Nova", group: "Conversation" }]} />
```

### Preview

```tsx
<Stateful initial="" resetAfter={3000}>
  {(playing, setPlaying) => <VoiceSelector voices={[{ value: "alloy", label: "Alloy", accent: "American" }, { value: "fable", label: "Fable", accent: "British" }]} previewing={playing || null} onPreview={voice => setPlaying(voice ?? "")} />}
</Stateful>
```

### Controlled

```tsx
<Stateful initial="alloy">
  {(voice, setVoice) => <Stateful initial={false}>
    {(open, setOpen) => <VoiceSelector voices={[{ value: "alloy", label: "Alloy", accent: "American" }, { value: "fable", label: "Fable", accent: "British" }]} value={voice} onValueChange={setVoice} open={open} onOpenChange={setOpen} />}
  </Stateful>}
</Stateful>
```

### Small trigger

```tsx
<VoiceSelector small voices={[{ value: "alloy", label: "Alloy", accent: "American" }, { value: "fable", label: "Fable", accent: "British" }]} />
```

### Disabled

```tsx
<VoiceSelector disabled defaultValue="alloy" voices={[{ value: "alloy", label: "Alloy", accent: "American" }, { value: "fable", label: "Fable", accent: "British" }]} />
```

### Shortcuts

```tsx
<VoiceSelector voices={[{ value: "echo", label: "Echo", shortcut: "Alt+1" }, { value: "nova", label: "Nova", shortcut: "Alt+2" }]} />
```

## Do & Don't

### Describe the voice

**Do** — Write the accent and gender as searchable words.

```tsx
<VoiceSelector voices={[{ value: "fable", label: "Fable", gender: "Male", accent: "British" }]} />
```

**Don't** — Use a country flag as the only description of an accent.

```tsx
<VoiceSelector voices={[{ value: "fable", label: "Fable 🇬🇧" }]} />
```

## Wiring a speech service

Store the selected value and send it as the voice ID for speech synthesis. Cache one sample per voice. When the app receives `onPreview(null)`, stop the current sample. Set `previewPending` while loading and clear `previewing` when playback ends. AudioPlayer can play the sample from its URI.

## Supported props

### VoiceSelectorProps

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| voices | readonly VoiceSelectorVoice[] | yes |  | The voices, in display order. |
| value | string \| undefined | no |  | The chosen voice's `value` (CONTROLLED). A value matching no voice shows the placeholder and is kept. |
| defaultValue | string \| undefined | no |  | Initial voice for uncontrolled use. |
| onValueChange | ((value: string) => void) \| undefined | no |  | Called with the picked voice's `value`. Picking the chosen voice again closes without a call. |
| open | boolean \| undefined | no | false | Whether the list is open (CONTROLLED). |
| defaultOpen | boolean \| undefined | no | false | Initial open state for uncontrolled use. |
| onOpenChange | ((open: boolean) => void) \| undefined | no |  | Called when the list opens or closes: the trigger, a pick, Escape, an outside press, the sheet's dismissal. |
| previewing | string \| null \| undefined | no |  | The `value` of the voice whose sample the app is playing or loading; null or omitted when none. |
| previewPending | boolean \| undefined | no | false | The `previewing` voice's sample is still loading: its button shows the loading state and ignores presses. |
| onPreview | ((value: string \| null) => void) \| undefined | no |  | Asks the app to play a voice's sample (`value`) or to stop (`null`). Called when a preview button is pressed (null when it is the playing voice's) and with null when the list closes while a sample plays. Omit to show no preview buttons. |
| placeholder | string \| undefined | no | "Select a voice" | Trigger text when no voice is chosen. Default "Select a voice". |
| searchPlaceholder | string \| undefined | no | "Search voices" | Search field prompt and name. Default "Search voices". |
| emptyMessage | string \| undefined | no |  | Shown when the search matches nothing. Default "No voices found". |
| accessibilityLabel | string \| undefined | no | "Voice" | The choice's purpose: names the panel and leads the trigger's name ("Voice, Alloy"). Default "Voice". |
| disabled | boolean \| undefined | no | false | Dims the trigger and blocks opening. |
| small | boolean \| undefined | no | false | The small trigger (32). Size precedence: `small` > `large`; pass neither for the medium control. |
| large | boolean \| undefined | no | false | The large trigger (48). Loses to `small`. |
| block | boolean \| undefined | no | false | The trigger fills its parent instead of hugging its text. |
| testID | string \| undefined | no |  | E2E hook forwarded to the trigger; the embedded Command takes `${testID}-panel`, so its list is `${testID}-panel-results`. |
| style | LayoutStyle | no |  | Composition within a parent only, never a restyle hook and never a width. |

See [installation](https://canvas.nannier.com/ai/4.10.0/installation.md) for required peers and feature fallbacks.
