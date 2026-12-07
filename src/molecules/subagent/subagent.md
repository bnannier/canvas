# Subagent

Show delegated work in a disclosure that holds the subagent’s task, tool calls and final report.

Use ToolCall for one call and ChainOfThought for several steps by the same agent. Subagent describes an actual run. Your app supplies the status and writes the title in the appropriate tense.

## Usage

```tsx
<Subagent title="Ran the research subagent" detail="48s" defaultOpen
  model="anthropic/claude-sonnet-4.5" tools={["runCommand", "readFile"]}
  task="Find out why image optimization reruns on every deploy."
  label="Research calls" report="The cache key includes the commit SHA. Every deploy gets a new key.">
  <ToolCall icon="terminal" title="Searched for cacheKey" detail="0.3s" output="scripts/optimize-images.ts:14" />
  <ToolCall icon="fileText" title="Read the optimizer" output="const cacheKey = commitSha" />
</Subagent>
```

## Variants

### Running

The first call opens the run. The completed run folds unless the reader chose its state.

```tsx
<Ticker values={[0, 1, 2, 3]} interval={2600} restIndex={3}>
  {(step) => (
    <Subagent running={step < 3} title={step < 3 ? "Running the research subagent" : "Ran the research subagent"}
      detail={step === 3 ? "8s" : undefined} report={step === 3 ? "Each deploy changes the key." : undefined}>
      {step >= 1 && <ToolCall key="search" running={step === 1}
        title={step === 1 ? "Searching for cacheKey" : "Found cacheKey"} output={step > 1 ? "optimize-images.ts:14" : undefined} />}
      {step >= 2 && <ToolCall key="read" running={step === 2}
        title={step === 2 ? "Reading the optimizer" : "Read the optimizer"} output={step === 3 ? "const cacheKey = commitSha" : undefined} />}
    </Subagent>
  )}
</Ticker>
```

### Without details

A specific title can carry the whole assignment.

```tsx
<Subagent title="Checked the image cache with the research subagent" detail="8s" report="The key changes on every deploy." />
```

### Failed

Keep completed calls available for inspection alongside the failed call.

```tsx
<Subagent error title="Failed to run the review subagent" detail="12s">
  <ToolCall icon="fileText" title="Read button.tsx" output="export const Button = createButton(skin)" />
  <ToolCall icon="terminal" error title="Failed to run pnpm lint" output="lint: command unavailable" />
</Subagent>
```

### Formatted report

```tsx
<Subagent defaultOpen title="Ran the research subagent"
  report={<Markdown compact>{"The cache key includes **commitSha**.\n\nUse the image digest as the key."}</Markdown>} />
```

### Controlled

```tsx
<Stateful initial={true}>
  {(open, setOpen) => (
    <Subagent open={open} onOpenChange={setOpen} title="Ran the research subagent" report="The key includes the commit SHA." />
  )}
</Stateful>
```

### Disabled

```tsx
<Subagent disabled title="Ran the research subagent" detail="48s">
  <ToolCall title="Found cacheKey" output="optimize-images.ts:14" />
  <ToolCall title="Read the optimizer" output="const cacheKey = commitSha" />
</Subagent>
```

## Do & Don't

### Keep calls inspectable

**Do** — Give each delegated call its own line.

```tsx
<Subagent title="Ran the research subagent" defaultOpen>
  <ToolCall title="Read the optimizer" output="const cacheKey = commitSha" />
</Subagent>
```

**Don't** — Put the full transcript in one tool result.

```tsx
<ToolCall title="Ran the research subagent" output={"Searched for cacheKey.\nRead the optimizer.\nThe key includes the commit SHA."} />
```

### Name the state

**Do** — Let the title tell readers that work is in progress.

```tsx
<Subagent running title="Running the research subagent" />
```

**Don't** — Use the same noun for every state.

```tsx
<Subagent running title="Research subagent" />
```

### Keep the task specific

**Do** — Add the assignment when it contributes information.

```tsx
<Subagent defaultOpen title="Ran the review subagent" task="Check whether the optimizer reuses cached images." />
```

**Don't** — Repeat the title in the task sentence.

```tsx
<Subagent defaultOpen title="Checked the optimizer cache" task="Check the optimizer cache." />
```

## Mapping your tool part

Keep the subagent row keyed by its tool call ID. Key each nested ToolCall by its own ID so open outputs survive updates and folds.

- `input-streaming` or `input-available` while the chat is streaming. Set `running` and write “Running the research subagent”.
- `output-available` with `preliminary: true`. Keep `running` and render the nested message’s tool parts as calls.
- Final `output-available`. Clear `running`, use “Ran the research subagent”, and supply the duration and text report.
- `output-error`, or an unfinished call when the chat stops. Set `error`, use “Failed to run the research subagent”, and keep the calls made so far. Mark the failed call with its own `error`.

The title and duration name the disclosure. Enter or Space toggles it. Running calls without output are plain text. Status changes and report text have no live region.
