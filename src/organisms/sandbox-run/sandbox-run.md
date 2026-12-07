# SandboxRun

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
