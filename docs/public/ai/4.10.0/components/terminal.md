# Terminal

Package: @nannier/canvas
Version: 4.10.0
Status: source-snapshot (not proof of an npm release)
Source SHA-256: 7a3a0d2dd55f253017103df5f49fbe32b5d647f942c9e6643720b9cc0fa93e59

Source: `src/molecules/terminal/terminal.md`
Human reference: https://canvas.nannier.com/components/terminal

## Public imports

```tsx
import { Terminal } from "@nannier/canvas";
```

The following examples are source excerpts. Supply application data and handlers; snippets using `tokens` read `const { tokens } = useTheme()` inside a component. Import React hooks from React. Intentional “Don't” examples illustrate unsupported patterns.

Show a shell command an agent ran, its output and how it ended. The command opens as its first output arrives. A failed or latest command stays open until the reader folds it.

Use `CodeBlock terminal` for a command the reader can copy and run, and `Chat terminal` for a transcript layout. Run model-written commands in a server-side sandbox. Set `FORCE_COLOR=1` there to request coloured output and pass `ansi` to display it.

## Usage

```tsx
<Trace label="Agent steps">
  <Terminal command="pnpm lint" exitCode={1} detail="1.2s"
    output={"src/theme.ts:12:7  Unused import: tokens\n1 problem (1 error)"} />
  <Terminal command="pnpm build" exitCode={0} latest copy output="Built in 4.8s" />
</Trace>
```

For an AI SDK tool part, set `running` during input streaming, input availability and preliminary output. Pass the final output string and exit code when available. Set `error` when the tool fails or the chat stops before the command completes. Match the latest tool call ID to set `latest`.

## Variants

### Running

Append chunks to the same output string. Scroll up to pause following and return to the bottom to resume.

```tsx
<Ticker values={[0, 1, 2, 3, 4]} interval={900} restIndex={4}>
  {(step) => <Terminal command="pnpm build" latest running={step < 4} exitCode={step < 4 ? null : 0}
    output={["Compiling modules", "Checking types", "Writing assets", "Built in 4.8s"].slice(0, step).join("\n")} />}
</Ticker>
```

### Exit code

```tsx
<Trace label="Checks">
  <Terminal command="pnpm install" exitCode={0} />
  <Terminal command="pnpm lint" exitCode={1} output={"Checking source files\n\nsrc/theme.ts\n  12:7  Unused import: tokens\n\nsrc/build.ts\n  31:3  Expected a return value\n\n2 errors found"} />
</Trace>
```

### Failed to run

```tsx
<Terminal command="pnpm build" error output="The working directory is unavailable." />
```

### No output

```tsx
<Terminal command="pnpm install" exitCode={0} />
```

### ANSI output

```tsx
<Terminal command="pnpm test" latest ansi output={"\u001b[32mPASS\u001b[0m checkout.test.ts"} />
```

### Follow output

Scroll back to read an earlier line. Returning to the end resumes following.

```tsx
<Ticker values={[12, 16, 20, 24, 28, 32, 36, 40]} interval={900} restIndex={7}>
  {(count) => <Terminal command="pnpm test" running={count < 40} latest
    output={Array.from({ length: count }, (_, i) => "Passed case " + (i + 1)).join("\n")} />}
</Ticker>
```

### Copy

```tsx
<Terminal command="pnpm build" latest copy output="Built in 4.8s" />
```

### Latest command

```tsx
<Trace label="Build checks">
  <Terminal command="pnpm lint" output="No warnings" />
  <Terminal command="pnpm test" output="8 tests passed" />
  <Terminal command="pnpm build" latest output="Built in 4.8s" />
</Trace>
```

### Custom title

```tsx
<Terminal command="pnpm test checkout" error title="Couldn’t run checkout tests" output="The test runner was unavailable." />
```

### Disabled

```tsx
<Terminal disabled command="pnpm build" exitCode={0} output="Built in 2.1s" />
```

## Do & Don't

### Name the outcome

**Do** — Include the exit code in the title by passing it to the component.

```tsx
<Terminal command="pnpm lint" exitCode={1} output="Unused import" />
```

**Don't** — Rely on colour alone to explain the failure.

```tsx
<Terminal command="pnpm lint" exitCode={1} title="pnpm lint" output="Unused import" />
```

### Group related commands

**Do** — Keep consecutive commands in one trace so readers can navigate them as a list.

```tsx
<Trace label="Checks">
  <Terminal command="pnpm lint" />
  <Terminal command="pnpm test" />
</Trace>
```

**Don't** — Start a separate list for each step in the same run.

```tsx
<Column>
  <Trace label="Lint"><Terminal command="pnpm lint" /></Trace>
  <Trace label="Tests"><Terminal command="pnpm test" /></Trace>
</Column>
```

### Share a snippet

**Do** — Use a code block for a command readers can run themselves.

```tsx
<CodeBlock terminal copy code="pnpm install" />
```

**Don't** — Present a suggested command as a completed run.

```tsx
<Terminal command="pnpm install" exitCode={0} />
```

## Accessibility

The title names the result in words. Enter or Space opens a command with output. Tab moves to its copy control and overflowing log, where the arrow keys scroll. Output updates silently and Reduce Motion holds the running treatment still.

## Supported props

### TerminalProps

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| command | string | yes |  | The command as it was run, for example "pnpm build". The title is composed from it. |
| output | string \| undefined | no |  | Everything the command has printed so far, as one string. Empty or absent: the line is plain text with no toggle. Replace the string as chunks arrive. |
| exitCode | number \| null \| undefined | no |  | The exit code once the command has ended; `null` or absent while it runs or when it never ran. A nonzero code is a failure and is named in the title. |
| running | boolean \| undefined | no | false | The command is running: the title reads "Running …" and takes the running treatment. |
| error | boolean \| undefined | no | false | The command failed without an exit code (the tool errored, or the run was stopped): "Failed to run …". A nonzero `exitCode` is a failure without this prop. |
| pending | boolean \| undefined | no | false | The command has not started: "Waiting to run …", and the line recedes. |
| latest | boolean \| undefined | no | false | This is the newest command of its run: it stays open on its output after it ends. Clear it when a later command starts, and the line folds unless the reader opened it. |
| title | string \| undefined | no |  | Replaces the composed title words, for an app that localises or rewords them. |
| detail | string \| number \| undefined | no |  | A short trailing value, usually the duration: "4.8s". |
| ansi | boolean \| undefined | no | false | The output carries ANSI escape sequences: draw their colours and keep them out of copies. |
| maxLines | number \| undefined | no |  | Cap the output at this many lines before it scrolls. |
| prompt | string \| undefined | no |  | Show the command above its output in a terminal window with this prompt. |
| copy | boolean \| undefined | no | false | Show the copy control in the output's chrome. |
| copyValue | string \| undefined | no |  | The exact text the copy control writes. |
| onCopy | ((text: string, event: GestureResponderEvent) => void) \| undefined | no |  | Called with the copied text when the copy control is pressed. |
| open | boolean \| undefined | no | false | Controlled open state. Passing it turns off the built-in open rule. |
| defaultOpen | boolean \| undefined | no | false | Initial open state when uncontrolled, before the built-in rule applies. |
| onOpenChange | ((open: boolean) => void) \| undefined | no |  | Called with the reader's choice when they open or fold the line. |
| disabled | boolean \| undefined | no | false | The reader cannot open or fold the line: it ignores presses and is skipped by Tab. The open rule still opens and folds it. |
| accessibilityLabel | string \| undefined | no |  | Replaces the line's composed accessible name (title and detail). |
| testID | string \| undefined | no |  | E2E hook forwarded to the line's root. |
| style | LayoutStyle | no |  | Composition within a parent only, never a restyle hook and never a width. |

See [installation](https://canvas.nannier.com/ai/4.10.0/installation.md) for required peers and feature fallbacks.
