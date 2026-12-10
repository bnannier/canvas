# Suggestions

Package: @nannier/canvas
Version: 4.10.0
Status: source-snapshot (not proof of an npm release)
Source SHA-256: 7a3a0d2dd55f253017103df5f49fbe32b5d647f942c9e6643720b9cc0fa93e59

Source: `src/molecules/suggestions/suggestions.md`
Human reference: https://canvas.nannier.com/components/suggestions

## Public imports

```tsx
import { Suggestion, Suggestions } from "@nannier/canvas";
```

The following examples are source excerpts. Supply application data and handlers; snippets using `tokens` read `const { tokens } = useTheme()` inside a component. Import React hooks from React. Intentional “Don't” examples illustrate unsupported patterns.

A row of prompt chips that sends the chosen chip’s text as the user's next message.

## Usage

```tsx
<Column snug>
  <Stateful initial="">
    {(sent, setSent) => <>
      <Suggestions onSelect={(text) => setSent(text)}>
        <Suggestion>Summarize this thread</Suggestion>
        <Suggestion>Draft a reply</Suggestion>
        <Suggestion>Fix the failing build</Suggestion>
        <Suggestion>Explain the error</Suggestion>
      </Suggestions>
      {sent && <Typography small>{sent}</Typography>}
    </>}
  </Stateful>
</Column>
```

## Variants

### Wrapping

Keep a short set visible across multiple lines.

```tsx
<Container xs start>
  <Suggestions wraps>
    <Suggestion>Review the diff</Suggestion>
    <Suggestion>Write release notes</Suggestion>
    <Suggestion>Find flaky tests</Suggestion>
    <Suggestion>Draft a reply</Suggestion>
  </Suggestions>
</Container>
```

### Trailing

```tsx
<Suggestions wraps end>
  <Suggestion>Show the changes</Suggestion>
  <Suggestion>Explain the fix</Suggestion>
</Suggestions>
```

### Without fades

```tsx
<Container xxxs start>
  <Suggestions plain>
    <Suggestion>Summarize this thread</Suggestion>
    <Suggestion>Draft a reply</Suggestion>
    <Suggestion>List the next steps</Suggestion>
  </Suggestions>
</Container>
```

### Icons

```tsx
<Suggestions>
  <Suggestion icon="lightbulb">Suggest launch ideas</Suggestion>
  <Suggestion icon="search">Find similar issues</Suggestion>
</Suggestions>
```

### Disabled while replying

```tsx
<Stateful initial={true}>
  {(pending, setPending) => (
    <Column snug>
      <Switch checked={pending} onChange={setPending}>Reply in progress</Switch>
      <Suggestions disabled={pending}>
        <Suggestion>Draft a reply</Suggestion>
        <Suggestion>Summarize this thread</Suggestion>
      </Suggestions>
    </Column>
  )}
</Stateful>
```

### Follow-ups

When a reader picks a prompt, clear the starter list. Show the next choices when the reply arrives.

```tsx
<Stateful initial="ready">
  {(phase, setPhase) => phase === "pending" ? (
    <Button small onPress={() => setPhase("answered")}>Finish reply</Button>
  ) : (
    <Suggestions wraps label="Follow-ups" onSelect={() => setPhase("pending")}>
      {(phase === "ready" ? ["Explain the build", "Review the diff"] : ["Show the failing test", "Draft a fix"]).map(text => (
        <Suggestion key={text}>{text}</Suggestion>
      ))}
    </Suggestions>
  )}
</Stateful>
```

## Do & Don't

### Send the label

**Do** — Send the words the reader chose.

```tsx
<Stateful initial="">{(sent, setSent) => <Column snug><Suggestions onSelect={setSent}><Suggestion>Review the diff</Suggestion></Suggestions><Typography small>{sent}</Typography></Column>}</Stateful>
```

**Don't** — Substitute a different request after the press.

```tsx
<Stateful initial="">{(sent, setSent) => <Column snug><Suggestions onSelect={() => setSent("Rewrite the entire file")}><Suggestion>Review the diff</Suggestion></Suggestions><Typography small>{sent}</Typography></Column>}</Stateful>
```

### Keep it short

**Do** — Give each chip one short instruction.

```tsx
<Suggestions wraps><Suggestion>Find issues</Suggestion><Suggestion>Add tests</Suggestion><Suggestion>Explain changes</Suggestion><Suggestion>Draft a reply</Suggestion></Suggestions>
```

**Don't** — Make readers scroll through a sentence to discover the action.

```tsx
<Suggestions><Suggestion>Read every change in this pull request and tell me which ones affect the public interface</Suggestion><Suggestion>Write a detailed summary of everything that changed and identify remaining work</Suggestion></Suggestions>
```

### Use the row

**Do** — Keep list semantics, focus reveal and scrolling together.

```tsx
<Suggestions><Suggestion>List next steps</Suggestion><Suggestion>Draft a reply</Suggestion></Suggestions>
```

**Don't** — Assemble a list of prompt buttons by hand.

```tsx
<ScrollView horizontal><Row snug><Chip onPress={() => {}}>List next steps</Chip><Chip onPress={() => {}}>Draft a reply</Chip></Row></ScrollView>
```

## What the app owns

Your app chooses the prompts, sends the selected text and decides when to replace or clear the list. Disable the row or hide it while a reply streams. If the focused chip disappears after a send, your app can return focus to its message input.

## Supported props

### SuggestionsProps

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| children | ReactNode | no |  | One Suggestion per prompt. An empty row renders nothing. |
| onSelect | ((text: string, event: GestureResponderEvent) => void) \| undefined | no |  | Receives the chosen chip's exact text and its press event. |
| wraps | boolean \| undefined | no | false | Wrap onto additional lines. The default row scrolls horizontally. |
| end | boolean \| undefined | no | false | Pack a wrapping row toward the trailing edge. |
| plain | boolean \| undefined | no | false | Hide the scrolling row's edge fades. |
| disabled | boolean \| undefined | no | false | Disable every chip while keeping the row visible. |
| label | string \| undefined | no | "Suggested prompts" | Accessible name of the list. |
| testID | string \| undefined | no |  | Test identifier of the root. |
| style | LayoutStyle | no |  | Layout within the parent. |

### SuggestionProps

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| children | string | yes |  | The visible prompt and the exact text delivered to onSelect. |
| icon | keyof IconGlyphProps \| undefined | no |  | Optional decorative glyph before the prompt. |
| disabled | boolean \| undefined | no | false | Disable this prompt. |
| accessibilityLabel | string \| undefined | no |  | Override the spoken name while preserving the sent text. |
| testID | string \| undefined | no |  | Test identifier of the chip. |

See [installation](https://canvas.nannier.com/ai/4.10.0/installation.md) for required peers and feature fallbacks.
