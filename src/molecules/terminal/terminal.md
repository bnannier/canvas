# Terminal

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
