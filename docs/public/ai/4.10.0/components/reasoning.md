# Reasoning

Package: @nannier/canvas
Version: 4.10.0
Status: source-snapshot (not proof of an npm release)
Source SHA-256: 7a3a0d2dd55f253017103df5f49fbe32b5d647f942c9e6643720b9cc0fa93e59

Source: `src/molecules/reasoning/reasoning.md`
Human reference: https://canvas.nannier.com/components/reasoning

## Public imports

```tsx
import { Reasoning } from "@nannier/canvas";
```

The following examples are source excerpts. Supply application data and handlers; snippets using `tokens` read `const { tokens } = useTheme()` inside a component. Import React hooks from React. Intentional “Don't” examples illustrate unsupported patterns.

Show a model’s thinking as one line that opens while text streams in and folds when the answer starts.

Pass each part’s accumulated text as children. Readers can open or close the disclosure at any time after its first words arrive.

## Usage

```tsx
<Reasoning detail="12s" defaultOpen>
  {"Read the lockfile first.\nThen compare its versions with the manifest."}
</Reasoning>
```

## Variants

### Streaming

Start the stream to open the line. Finish it to fold the line and reveal the duration. Try closing it yourself during the next run.

```tsx
<Stateful initial={false}>
  {(streaming, setStreaming) => (
    <Column cozy>
      <Reasoning streaming={streaming} detail="4s">The image cache key changed between deploys.</Reasoning>
      <Button outline small onPress={() => setStreaming(!streaming)}>{streaming ? "Finish stream" : "Start stream"}</Button>
    </Column>
  )}
</Stateful>
```

### A reasoning part in a reply

Advance the reply one chunk at a time. The first words make the line expandable. Once the reply finishes, reopen the thought to read the whole explanation.

```tsx
<Stateful initial={3}>
  {(step, setStep) => (
    <Container sm>
      <Column relaxed>
        <Bubble end>Why is deployment taking longer?</Bubble>
        <Reasoning streaming={step < 3}>
          {step === 0 ? "" : step === 1 ? "Install and build times are stable." : "Install and build times are stable. The image cache is cold on each deploy because its key changes with every commit."}
        </Reasoning>
        {step === 3 && <Typography body>Image optimization is the slow phase. Key its cache to the source images so unchanged assets can be reused.</Typography>}
        <Button small outline onPress={() => setStep((step + 1) % 4)}>
          {["Receive first words", "Receive more words", "Finish reply", "Replay"][step]}
        </Button>
      </Column>
    </Container>
  )}
</Stateful>
```

### Before the first words

An empty running line displays its title and has no tab stop.

```tsx
<Reasoning streaming />
```

### With a duration

Supply the duration in the units and language your readers use.

```tsx
<Container sm>
  <Reasoning detail="12s">The install and build timings are typical. Image optimization accounts for most of the delay.</Reasoning>
</Container>
```

### Markdown

Pass a formatted child for text containing lists, emphasis or code.

```tsx
<Reasoning defaultOpen>
  <Markdown compact>{"Compare the **install** time with the last build.\n\n- Read the lockfile.\n- Inspect the cache key."}</Markdown>
</Reasoning>
```

### Your own words

Both titles can use the language of the surrounding conversation.

```tsx
<Reasoning thinkingLabel="Réflexion en cours" thoughtLabel="Réflexion terminée" detail="12 s">
  {"Comparer les versions du manifeste."}
</Reasoning>
```

### Controlled

Store the reader’s choice if your app controls when the panel opens.

```tsx
<Stateful initial={true}>
  {(open, setOpen) => (
    <Reasoning open={open} onOpenChange={setOpen} detail="8s">
      {"The build log points to a cold cache."}
    </Reasoning>
  )}
</Stateful>
```

### In a trace

Keep reasoning and tool steps in the order they occurred.

```tsx
<Trace label="Deploy investigation">
  <Reasoning detail="2s">Start with the slowest deploy phase.</Reasoning>
  <TraceLine icon="search" title="Read the build log" detail="3 phases" />
  <Reasoning streaming>Image optimization takes longer than the build.</Reasoning>
</Trace>
```

### Disabled

Disable the disclosure while the surrounding view cannot accept input.

```tsx
<Reasoning disabled detail="12s">The cache key includes the commit hash.</Reasoning>
```

## Do & Don't

### Follow the stream

**Do** — Let the reasoning line manage its title and disclosure together.

```tsx
<Reasoning streaming>Checking the previous build.</Reasoning>
```

**Don't** — Rebuild the title switch on a generic step and lose the automatic disclosure.

```tsx
<Stateful initial={true}>
  {(running) => <TraceLine running={running} title={running ? "Thinking" : "Thought"}>Checking the previous build.</TraceLine>}
</Stateful>
```

### Preserve each part

**Do** — Give each reasoning part its own stable identity so readers can reopen it independently.

```tsx
<Trace label="Investigation">
  <Reasoning key="manifest" detail="3s">Check the manifest.</Reasoning>
  <Reasoning key="lockfile" detail="2s">Compare the lockfile.</Reasoning>
</Trace>
```

**Don't** — Merge distinct parts into one disclosure when readers need to revisit a specific step.

```tsx
<Reasoning>{"Check the manifest.\nCompare the lockfile."}</Reasoning>
```

### Show elapsed time

**Do** — Keep the final duration visible when the reasoning is folded.

```tsx
<Reasoning detail="12s">The cache key changes on every deploy.</Reasoning>
```

**Don't** — Bury the duration in the reasoning text.

```tsx
<Reasoning>{"12s — The cache key changes on every deploy."}</Reasoning>
```

## Stream ownership

Set `streaming` while both the reply and its reasoning part are streaming. This lets the line finish when a reply stops early. Measure elapsed time in the app or on the server and pass its formatted value as `detail`. When a reasoning row appears in Chat, clear the thread’s `pending` state to avoid showing a second waiting line. Omit the reasoning row when the reply has no reasoning part.

## Accessibility

The title names the state and the finished duration joins its accessible name. Enter or Space toggles a line with content. Focusing or touching the panel keeps it open through completion. The text streams silently, and Reduce Motion holds the running title still.

## Supported props

### ReasoningProps

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| children | ReactNode | no |  | The reasoning so far. A string is drawn as plain muted text with its line breaks kept; pass a node (a `Markdown`) to format it. While empty the line is plain text and cannot be opened. |
| streaming | boolean \| undefined | no | false | The reasoning is still arriving: the title reads `thinkingLabel`, takes the running treatment, and the line stays open until the reader folds it. Pass "the reply is streaming and this part is streaming", so a stream that stops early ends it. |
| detail | string \| number \| undefined | no |  | How long the thinking took, already formatted ("12s"). Shown after the title once `streaming` is off. |
| icon | keyof IconGlyphProps \| undefined | no | "lightbulb" | The leading kit glyph. |
| thinkingLabel | string \| undefined | no | "Thinking" | The title while `streaming`. |
| thoughtLabel | string \| undefined | no | "Thought" | The title once `streaming` is off. |
| open | boolean \| undefined | no | false | Controlled open state. The line then stops following the stream. |
| defaultOpen | boolean \| undefined | no | false | Initial open state when uncontrolled. |
| onOpenChange | ((open: boolean) => void) \| undefined | no |  | Called with the reader's choice when they open or fold the line. |
| disabled | boolean \| undefined | no | false | The line ignores input and is skipped by Tab. It still follows the stream. |
| accessibilityLabel | string \| undefined | no |  | Replaces the composed accessible name (the title, then the detail). |
| testID | string \| undefined | no |  | E2E hook forwarded to the root element. |
| style | LayoutStyle | no |  | Composition within a parent only, never a restyle hook and never a width. |

See [installation](https://canvas.nannier.com/ai/4.10.0/installation.md) for required peers and feature fallbacks.
