# VoiceSelector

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
