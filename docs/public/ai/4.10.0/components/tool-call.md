# ToolCall

Package: @nannier/canvas
Version: 4.10.0
Status: source-snapshot (not proof of an npm release)
Source SHA-256: 2a223f8415177259eda0754778d80737f7039c9a6453636a2de004221ba3f51a

Source: `src/molecules/tool-call/tool-call.md`
Human reference: https://canvas.nannier.com/components/tool-call

## Public imports

```tsx
import { ToolCall } from "@nannier/canvas";
```

The following examples are source excerpts. Supply application data and handlers; snippets using `tokens` read `const { tokens } = useTheme()` inside a component. Import React hooks from React. Intentional “Don't” examples illustrate unsupported patterns.

Show a tool call as one line. Its title says what happened and its disclosure opens onto the arguments and result.

## Usage

```tsx
<ToolCall title="Ran git status --short" detail="0.4s" icon="terminal" output=" M src/theme.ts" defaultOpen />
```

## Variants

### States

```tsx
<Trace label="Build checks">
  <ToolCall running title="Running the build" />
  <ToolCall title="Read the manifest" output={{ name: "canvas" }} />
  <ToolCall error defaultOpen title="Failed to run lint" output="Unused import on line 12." />
  <ToolCall denied title="Denied the cleanup request" />
  <ToolCall pending title="Waiting to run tests" />
</Trace>
```

### Input and output

```tsx
<ToolCall defaultOpen title="Searched for button examples" icon="search" detail="2 results"
  input={{ query: "button", limit: 2 }} output={["Buttons", "Button groups"]} />
```

### Terminal colours

```tsx
<ToolCall error ansi defaultOpen icon="terminal" title="Failed to run tests"
  output={"Button.test.tsx\n\u001b[31mFAIL\u001b[0m  Expected the button to be disabled."} />
```

### Running with partial output

The output follows its last line while the call runs. Set an output label to include a header and copy button. A stable key preserves the reader’s choice to expand or fold the line.

```tsx
<Ticker values={[1, 20, 40, 60, 61]}>
  {(count) => <ToolCall defaultOpen running={count <= 60} icon="terminal" outputLabel="Test log"
    title={count <= 60 ? "Running tests" : "Ran tests"}
    output={Array.from({ length: Math.min(count, 60) }, (_, i) => "Passed test " + (i + 1)).join("\n")} />}
</Ticker>
```

### Open in a dialog

```tsx
<Stateful initial={false}>
  {(open, setOpen) => (
    <Column snug>
      <ToolCall title="Read theme.ts" icon="fileText" onPress={() => setOpen(true)} />
      <Dialog open={open} onOpenChange={setOpen} title="theme.ts">
        <CodeBlock numbered copy language="ts" code={"export const spacing = 8;\nexport const radius = 12;"} />
      </Dialog>
    </Column>
  )}
</Stateful>
```

### Other results

```tsx
<ToolCall title="Fetched two issues" defaultOpen>
  <DataTable compact columns={["Issue", "State"]} rows={[["Restore focus", "Open"], ["Add shortcut", "Closed"]]} />
</ToolCall>
```

### Your own labels

```tsx
<Trace label="Vérifications">
  <ToolCall title="Fichier lu" inputLabel="Arguments" outputLabel="Résultat" input={{ id: 42 }} output="OK" defaultOpen />
  <ToolCall error title="Lecture échouée" errorLabel="Erreur" output="Fichier introuvable" defaultOpen />
</Trace>
```

### Disabled

```tsx
<ToolCall disabled icon="terminal" title="Ran pnpm test" detail="3.4s" output="60 tests passed." />
```

## Do & Don't

### Name the outcome

**Do** — Use the verb to describe the call’s state.

```tsx
<ToolCall running title="Reading the build log" />
```

**Don't** — Rely on the title’s animation to communicate progress.

```tsx
<ToolCall running title="Build log" />
```

### Pass structured data

**Do** — Pass the arguments as the tool received them.

```tsx
<ToolCall title="Read the build log" input={{ lines: 20 }} defaultOpen />
```

**Don't** — Assemble JSON by hand.

```tsx
<ToolCall title="Read the build log" input={'{"lines":20}'} defaultOpen />
```

### Keep long files in an overlay

**Do** — Give a whole file its own reading space.

```tsx
<Stateful initial={false}>
  {(open, setOpen) => <Column snug>
    <ToolCall title="Read settings.json" onPress={() => setOpen(true)} />
    <Dialog open={open} onOpenChange={setOpen} title="settings.json">
      <CodeBlock language="json" numbered code={'{"enabled": true}'} />
    </Dialog>
  </Column>}
</Stateful>
```

**Don't** — Fill the transcript with a file that needs a dedicated viewer.

```tsx
<ToolCall title="Read the entire build log" output={Array.from({ length: 1000 }, (_, i) => "Build step " + (i + 1)).join("\n")} />
```

### Keep the diagnostic available

**Do** — Put the error text in the output so readers can inspect it.

```tsx
<ToolCall error title="Failed to run lint" output="Unused import in index.ts on line 12." />
```

**Don't** — Put the entire diagnostic in a single truncated title.

```tsx
<ToolCall error title="Failed to run lint because index.ts contains an unused import on line 12." />
```

## Mapping your tool state

- **Input streaming or available while the reply streams.** Pass `running` and name the action “Running …”.
- **Input streaming or available after the reply stops.** Pass `error` for a stalled call. For a client-run tool still waiting, pass `pending` and say “Waiting to run …”.
- **Approval requested.** Show an approval question in place of the call.
- **Approval granted.** Pass `running`.
- **Approval refused or output denied.** Pass `denied` and say “Denied …”.
- **Output available.** Pass the result as `output` and say “Ran …”.
- **Output error.** Pass `error` and the error text as `output`. Say “Failed to run …”.

## Accessibility

Enter or Space opens a finished call with content. Tab reaches the output region for keyboard scrolling. A call with only a title reads as text. Include the state in its words so readers can follow the trace by ear.

## Supported props

### ToolCallProps

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| title | string | yes |  | The call in words, with its state in the tense: "Running git status", "Ran git status", "Failed to run git status", "Denied rm -rf dist". |
| detail | string \| number \| undefined | no |  | A short trailing value: a duration, an exit code, a result count. It never shrinks. |
| icon | keyof IconGlyphProps \| undefined | no | "wrench" | The tool's glyph. |
| mark | ReactNode | no |  | A leading mark the app owns (a connector's logo). Wins over `icon`. |
| running | boolean \| undefined | no | false | The call is in progress: the title takes the running treatment and an output block follows its end. |
| error | boolean \| undefined | no | false | The call failed: the line takes the destructive ink and `output` is drawn as failed output. |
| denied | boolean \| undefined | no | false | The reader refused the call, so it never ran: the line recedes. |
| pending | boolean \| undefined | no | false | The call has not started, or waits on something outside the reply: the line recedes. |
| input | unknown | no |  | The call's arguments. A string is shown as given; any other value is shown as indented JSON. Shown above the output under `inputLabel`. |
| output | unknown | no |  | What the call returned, or with `error` the failure text. A string is shown as given; any other value is shown as indented JSON. |
| ansi | boolean \| undefined | no | false | The output carries terminal colour codes: draw the colours instead of the codes. |
| children | ReactNode | no |  | Content after the blocks, for a result that is not text: a table, an image, a nested `Trace`. |
| inputLabel | string \| undefined | no | "Input" | The header of the input block. |
| outputLabel | string \| undefined | no |  | The output header. Defaults to "Output" when shown with arguments. A lone result has no header unless labelled. |
| errorLabel | string \| undefined | no |  | The failure header. Defaults to "Error" when shown with arguments. A lone failure has no header unless labelled. |
| onPress | ((event: GestureResponderEvent) => void) \| undefined | no |  | Press handler for a call with nothing to open in place: the line becomes a press target, for a long result the app shows in its own `Dialog` or `Drawer`. |
| open | boolean \| undefined | no | false | Controlled open state. |
| defaultOpen | boolean \| undefined | no | false | Initial open state when uncontrolled. |
| onOpenChange | ((open: boolean) => void) \| undefined | no |  | Called with the reader's choice when they open or fold the line. |
| disabled | boolean \| undefined | no | false | An interactive line that ignores input and is skipped by Tab. |
| accessibilityLabel | string \| undefined | no |  | Replaces the composed accessible name (the title, then the detail). |
| testID | string \| undefined | no |  | E2E hook forwarded to the root element. |
| style | LayoutStyle | no |  | Composition within a parent only, never a restyle hook and never a width. |

See [installation](https://canvas.nannier.com/ai/4.10.0/installation.md) for required peers and feature fallbacks.
