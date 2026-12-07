# ChainOfThought

Package: @nannier/canvas
Version: 4.10.0
Status: source-snapshot (not proof of an npm release)
Source SHA-256: 2a223f8415177259eda0754778d80737f7039c9a6453636a2de004221ba3f51a

Source: `src/molecules/chain-of-thought/chain-of-thought.md`
Human reference: https://canvas.nannier.com/components/chain-of-thought

## Public imports

```tsx
import { ChainOfThought } from "@nannier/canvas";
```

The following examples are source excerpts. Supply application data and handlers; snippets using `tokens` read `const { tokens } = useTheme()` inside a component. Import React hooks from React. Intentional “Don't” examples illustrate unsupported patterns.

Group several tool calls under one summary. The summary opens while the calls run and folds when the answer starts. Once a reader toggles it, their choice persists. Your app sets `running` and `error` and writes the title, including the count. Use ToolCall for a single call and Reasoning for a model’s thinking.

## Usage

```tsx
<ChainOfThought defaultOpen title="Researched in 3 steps" label="Research steps">
  <ToolCall icon="search" title="Found the cache implementation" output="src/cache.ts" />
  <ToolCall icon="fileText" title="Read the cache policy" output="Entries expire after 30 seconds." />
  <ToolCall icon="terminal" title="Ran the cache tests" output="4 tests passed." />
</ChainOfThought>
```

## Variants

### Running

```tsx
<Ticker values={[0, 1, 2, 3]}>
  {(tick) => (
    <ChainOfThought running={tick < 3} title={tick < 3 ? "Researching" : "Researched in 3 steps"}>
      <ToolCall icon="search" running={tick === 0} title={tick === 0 ? "Finding the cache" : "Found the cache"} output={tick > 0 ? "src/cache.ts" : undefined} />
      {tick >= 1 && <ToolCall icon="fileText" running={tick === 1} title={tick === 1 ? "Reading the policy" : "Read the policy"} output={tick > 1 ? "Expiry is 30 seconds." : undefined} />}
      {tick >= 2 && <ToolCall icon="terminal" running={tick === 2} title={tick === 2 ? "Running tests" : "Ran tests"} output={tick === 3 ? "4 tests passed." : undefined} />}
    </ChainOfThought>
  )}
</Ticker>
```

### With a failure

```tsx
<ChainOfThought error title="Researched in 3 steps, 1 failed" label="Research steps">
  <ToolCall icon="search" title="Found the cache" output="src/cache.ts" />
  <ToolCall icon="fileText" title="Read the policy" output="Expiry is 30 seconds." />
  <ToolCall error icon="terminal" title="Failed to run tests" output="Cannot find the test configuration." />
</ChainOfThought>
```

### Search results

```tsx
<ChainOfThought defaultOpen title="Checked 2 sources">
  <TraceLine defaultOpen icon="globe" title="Found the API references" detail="2 results">
    <Trace label="API references">
      <TraceLine external title="React Native accessibility" href="https://reactnative.dev/docs/accessibility" />
      <TraceLine external title="React useId" href="https://react.dev/reference/react/useId" />
    </Trace>
  </TraceLine>
  <ToolCall title="Read the references" output="Both document accessible names." />
</ChainOfThought>
```

### Hostnames as badges

```tsx
<ChainOfThought defaultOpen title="Checked the documentation in 2 steps">
  <ToolCall defaultOpen title="Found documentation sites">
    <BadgeGroup>
      <Badge secondary small mono>developer.mozilla.org</Badge>
      <Badge secondary small mono>reactnative.dev</Badge>
      <Badge secondary small mono>docs.expo.dev</Badge>
      <Badge secondary small mono>typescriptlang.org</Badge>
    </BadgeGroup>
  </ToolCall>
  <ToolCall title="Checked site availability" output="All four sites responded." />
</ChainOfThought>
```

### Controlled

```tsx
<Stateful initial={false}>
  {(open, setOpen) => (
    <ChainOfThought title="Checked 2 files" open={open} onOpenChange={setOpen}>
      <ToolCall title="Read the manifest" output="package.json" />
      <ToolCall title="Read the lockfile" output="bun.lock" />
    </ChainOfThought>
  )}
</Stateful>
```

### Disabled

```tsx
<ChainOfThought disabled title="Researched in 3 steps">
  <ToolCall title="Found the cache" output="src/cache.ts" />
  <ToolCall title="Read the policy" output="Expiry is 30 seconds." />
  <ToolCall title="Ran the tests" output="4 tests passed." />
</ChainOfThought>
```

## Do & Don't

### Group related calls

**Do** — Give a single call its own line.

```tsx
<ToolCall title="Read the manifest" output="package.json" />
```

**Don't** — Add a second disclosure around a lone call.

```tsx
<ChainOfThought title="Read one file"><ToolCall title="Read the manifest" output="package.json" /></ChainOfThought>
```

### Write the state into the title

**Do** — Tell the reader how many steps finished and whether any failed.

```tsx
<ChainOfThought error title="Checked 2 files, 1 failed">
  <ToolCall title="Read the manifest" output="package.json" />
  <ToolCall error title="Failed to read the lockfile" output="File missing." />
</ChainOfThought>
```

**Don't** — Use the same generic title throughout a run.

```tsx
<ChainOfThought running title="Research"><ToolCall running title="Reading the manifest" /></ChainOfThought>
```

### Pass steps directly

**Do** — Give each step to the chain in execution order.

```tsx
<ChainOfThought title="Checked 2 files">
  <ToolCall title="Read the manifest" /><ToolCall title="Read the lockfile" />
</ChainOfThought>
```

**Don't** — Wrap steps in a second list. The chain supplies their Trace.

```tsx
<ChainOfThought title="Checked 2 files">
  <Trace><ToolCall title="Read the manifest" /><ToolCall title="Read the lockfile" /></Trace>
</ChainOfThought>
```

## Writing the summary

Render the last message’s tool parts in order, keyed by their call IDs. Keep the same chain mounted when the answer starts so opened steps retain their state. Format counts and plural forms in the reader’s language.

- **Reply streaming, before its first text part.** Set `running` and use “Researching”.
- **Answer started or work ended.** Clear `running` and use “Researched in N steps”.
- **Any failed step.** Set `error` and append “, K failed” to the summary.
- **Step waiting.** Set `pending` and use “Search …”.
- **Step input streaming or available.** Set `running` and use “Searching …”.
- **Step output available.** Supply `output` and use “Searched …”.
- **Step output error.** Set `error`, supply the error as `output`, and use “Failed to search …”.

## Supported props

### ChainOfThoughtProps

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| title | string | yes |  | The summary, with its state and count in the words: "Researching" while it runs, "Researched in 3 steps" once done, "Researched in 3 steps, 1 failed" after a failure. |
| detail | string \| number \| undefined | no |  | A short trailing value on the summary line, for example a duration. It never shrinks. |
| icon | keyof IconGlyphProps \| undefined | no | "listChecks" | The summary line's leading kit glyph, kept in every status. |
| children | ReactNode | no |  | The steps, in the order they happened: `ToolCall` or `TraceLine` elements. They are listed under the summary; with none, the summary is a plain line. |
| label | string \| undefined | no |  | Names the list of steps for assistive technology, for example "Research steps". |
| running | boolean \| undefined | no | false | The work is in progress: the title takes the running treatment, the line reports busy and opens. |
| error | boolean \| undefined | no | false | A step failed: the summary takes the destructive ink. Say so in `title`. |
| open | boolean \| undefined | no | false | Controlled open state. When passed, the line no longer opens or folds by itself. |
| defaultOpen | boolean \| undefined | no | false | Initial open state when uncontrolled and not running. |
| onOpenChange | ((open: boolean) => void) \| undefined | no |  | Called with the reader's choice when they open or fold the summary. |
| disabled | boolean \| undefined | no | false | The summary ignores input and is skipped by Tab. It still opens and folds with `running`. |
| accessibilityLabel | string \| undefined | no |  | Replaces the summary line's composed accessible name (the title, then the detail). |
| testID | string \| undefined | no |  | E2E hook forwarded to the root element. |
| style | LayoutStyle | no |  | Composition within a parent only, never a restyle hook and never a width. |

See [installation](https://canvas.nannier.com/ai/4.10.0/installation.md) for required peers and feature fallbacks.
