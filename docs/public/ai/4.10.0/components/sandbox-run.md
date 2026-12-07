# SandboxRun

Package: @nannier/canvas
Version: 4.10.0
Status: source-snapshot (not proof of an npm release)
Source SHA-256: 2a223f8415177259eda0754778d80737f7039c9a6453636a2de004221ba3f51a

Source: `src/organisms/sandbox-run/sandbox-run.md`
Human reference: https://canvas.nannier.com/components/sandbox-run

## Public imports

```tsx
import { SandboxRun } from "@nannier/canvas";
```

The following examples are source excerpts. Supply application data and handlers; snippets using `tokens` read `const { tokens } = useTheme()` inside a component. Import React hooks from React. Intentional “Don't” examples illustrate unsupported patterns.

Show the source, console output and written files from one code execution. The header names the run and its status. Readers can fold the card and return to the selected panel later.

## Usage

```tsx
<SandboxRun title="analyze.py" language="python" code={"import csv\nprint('3 regions')"}
  output="3 regions" files={["summary.csv", "chart.png"]} copy />
```

## Variants

### Status

An unmarked run is complete. Pass one status while it waits, runs or needs attention. If statuses overlap, error wins, followed by running and pending.

```tsx
<Column snug>
  <SandboxRun title="aggregate.py" running output="Reading orders…" />
  <SandboxRun title="analyze.py" output="3 regions" />
  <SandboxRun title="migrate.py" error output="ValueError: missing column" />
  <SandboxRun title="export.py" pending code="write_summary()" />
</Column>
```

### Streaming

Append console lines to the output string as they arrive. With a line cap the console follows new output until the reader scrolls up. Returning to the end resumes following.

```tsx
<Stateful initial={1}>
  {(count, setCount) => <Column snug>
    <SandboxRun running title="batch.py" code="process_batches()" maxLines={4} defaultValue="output"
      output={Array.from({ length: count }, (_, i) => "Processed batch " + (i + 1)).join("\n")} />
    <Button small secondary onPress={() => setCount(count + 1)}>Append batch</Button>
  </Column>}
</Stateful>
```

### Error

Open on the traceback so the reader can inspect the failed step.

```tsx
<Stateful initial={true}>
  {(open, setOpen) => <SandboxRun title="migrate.py" error language="python" code="load_orders()"
    output={"ValueError: missing column 'total'"} defaultValue="output" open={open} onOpenChange={setOpen} />}
</Stateful>
```

### Files

The Files tab shows the path count. A single panel appears directly under the header.

```tsx
<SandboxRun title="export.py" output="Exported 2 files" files={["reports/summary.csv", "charts/march.png"]}
  defaultValue="files" copy />
```

### Folded

Start folded when a reply has already summarized the result.

```tsx
<SandboxRun collapsed title="analyze.py" language="python" code="print(1)" output="1" />
```

### Disabled

Keep the current tab and disclosure state during a temporary interaction lock.

```tsx
<SandboxRun disabled title="migrate.py" code="load_orders()" output="42 rows" />
```

### Code execution

Inspect the source of a calculation, then switch to its console result.

```tsx
<SandboxRun title="Code execution" language="js" outputLabel="Console"
  code={"function fibonacci(n) {\n  if (n <= 1) return n;\n  return fibonacci(n - 1) + fibonacci(n - 2);\n}\n\nconsole.log(fibonacci(10));"} output="55" />
```

## Do & Don't

### Make room for the reply

**Do** — Fold a successful run when its reply appears.

```tsx
<SandboxRun collapsed title="analyze.py" output="Mean order value rose 12%" />
```

**Don't** — Keep every completed run open above the answer.

```tsx
<Column snug>
  <SandboxRun title="analyze.py" output="Mean order value rose 12%" />
  <SandboxRun title="export.py" output="Saved summary.csv" />
</Column>
```

### Label preliminary output

**Do** — Keep the running status while console text is arriving.

```tsx
<SandboxRun running title="batch.py" output="Processing 1 of 10…" />
```

**Don't** — Show a completed badge while the job is still processing.

```tsx
<SandboxRun title="batch.py" output="Processing 1 of 10…" />
```

### Keep run controls together

**Do** — Supply the run data so its state, tabs and panel controls stay together.

```tsx
<SandboxRun title="export.py" output="Wrote summary.csv" files={["summary.csv"]} copy />
```

**Don't** — Build a second run viewer from a disclosure, a tab strip and a separately selected output block.

```tsx
<Collapsible title="export.py" card defaultOpen>
  <Tabs tabs={["Output", "Files"]} />
  <CodeBlock code="Wrote summary.csv" />
</Collapsible>
```

## Accessibility

The disclosure announces its title, status word and expanded state on focus. Running marks the current panel busy and Reduce Motion keeps the badge still. Use the label props to translate the status and the three panel names.

## Supported props

### SandboxRunProps

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| title | string | yes |  | What ran: a file name ("analyze.py") or a task ("Code execution"). One line; truncates. |
| error | boolean \| undefined | no | false | The run failed: the error badge, "Error", and the output in the error colour. |
| running | boolean \| undefined | no | false | The run is in progress: the info badge, "Running", pulsing; the output streams. |
| pending | boolean \| undefined | no | false | The run has not started: the neutral badge, "Pending". |
| statusLabel | string \| undefined | no |  | Replaces the status word on the badge and in the header's name, to localise it. |
| open | boolean \| undefined | no | false | Whether the card is open. Omit for uncontrolled use. |
| defaultOpen | boolean \| undefined | no | false | Whether the card starts open, uncontrolled. |
| collapsed | boolean \| undefined | no | false | The card starts folded. Ignored when `open` or `defaultOpen` is given. |
| onOpenChange | ((open: boolean) => void) \| undefined | no |  | Called with the new open state when the header is pressed, in both modes. |
| disabled | boolean \| undefined | no | false | The header and the tabs stop responding; the card keeps its open state. |
| code | string \| undefined | no |  | The code that ran. Shown numbered in the Code tab. |
| language | string \| undefined | no |  | The code's grammar ("python", "ts"). |
| output | string \| undefined | no |  | The console output, ANSI colours included. Append to it as lines arrive. |
| files | readonly string[] \| undefined | no |  | The paths of the files the run wrote, one per line in the Files tab. |
| maxLines | number \| undefined | no |  | Caps each panel at this many lines; taller content scrolls, and the output follows its end. |
| value | "code" \| "files" \| "output" \| undefined | no |  | The selected tab. Omit for uncontrolled use. |
| defaultValue | "code" \| "files" \| "output" \| undefined | no |  | The tab selected first, uncontrolled. Default: the first tab with content. |
| onValueChange | ((value: "code" \| "output" \| "files") => void) \| undefined | no |  | Called with the tab the reader selected, in both modes. |
| copy | boolean \| undefined | no | false | Draws the copy control on each panel. |
| onCopy | ((text: string, event: GestureResponderEvent) => void) \| undefined | no |  | Called with the copied text when a panel's copy control is pressed. |
| actions | readonly CodeBlockAction[] \| undefined | no |  | Icon actions drawn in each panel's header before the copy control ("Download"). |
| codeLabel | string \| undefined | no |  | The Code tab's label. Default "Code". |
| outputLabel | string \| undefined | no |  | The Output tab's label. Default "Output". |
| filesLabel | string \| undefined | no |  | The Files tab's label. Default "Files". |
| testID | string \| undefined | no |  | E2E hook forwarded to the root element. |
| style | LayoutStyle | no |  | Composition within a parent only, never a restyle hook and never a width: the parent layout container provides the bounds. |

See [installation](https://canvas.nannier.com/ai/4.10.0/installation.md) for required peers and feature fallbacks.
