# CodeEditor

Edit a snippet or a small file with syntax highlighting, optional line numbers and a copy action. Use CodeBlock for read-only or streaming output.

## Usage

```tsx
<CodeEditor filename="theme.ts" language="ts" numbered copy defaultValue={"export const hue = 285;\n"} />
```

## Variants

### Reference preview

Change the counter's initial value or update the button label. The filename and copy control stay above the editable source.

```tsx
<CodeEditor filename="Counter.tsx" language="tsx" copy defaultValue={`import { useState } from "react"

export function Counter() {
  const [count, setCount] = useState(0)

  return (
    <button onClick={() => setCount(count + 1)}>
      Count: {count}
    </button>
  )
}`} />
```

### Line numbers

Each logical line gets one number, including empty lines. Copy takes only the file contents.

```tsx
<CodeEditor filename="palette.ts" language="ts" numbered defaultValue={"const violet = 285;\nconst cyan = 205;\nconst rose = 20;"} />
```

### Wrapping

Wrap long lines to keep the whole expression visible in a narrow column.

```tsx
<CodeEditor wrap numbered language="sql" defaultValue={"SELECT customer_id, COUNT(*) AS orders FROM purchases GROUP BY customer_id ORDER BY orders DESC;"} />
```

### Controlled

Keep the current file in app state and show its character count.

```tsx
<Stateful initial={'{ "name": "canvas" }'}>
  {(value, change) => <Column snug>
    <CodeEditor filename="package.json" language="json" value={value} onChangeText={change} />
    <Typography caption>{value.length} characters</Typography>
  </Column>}
</Stateful>
```

### Read-only

Keep the editor in place when the file temporarily becomes read-only.

```tsx
<CodeEditor filename="deploy.sh" language="bash" readOnly copy value="echo ready" />
```

### Disabled

A disabled field and its copy action leave the keyboard focus order.

```tsx
<CodeEditor filename="draft.ts" language="ts" defaultValue="export const ready = false;" copy disabled />
```

### Capped height

The header stays in place while a longer file scrolls below it.

```tsx
<CodeEditor filename="sample.ts" language="ts" numbered maxRows={8} defaultValue={Array.from({ length: 40 }, (_, i) => "const value" + i + " = " + i + ";").join("\n")} />
```

### Languages

Change the grammar while preserving the reader's text.

```tsx
<Stateful initial={0}>
  {(index, select) => <Column snug>
    <ButtonGroup items={["TypeScript", "Python", "Plain"]} active={index} onSelect={select} accessibilityLabel="Highlight language" />
    <CodeEditor language={["ts", "python", "plain"][index]} defaultValue="result = calculate(42)" />
  </Column>}
</Stateful>
```

### Plain text

Omit the grammar to edit an unhighlighted file. Files longer than 20,000 characters also use plain text.

```tsx
<CodeEditor filename="notes.txt" placeholder="Write a note" description="Notes for the release." />
```

### Typing

An app can reveal a draft over time. With Reduce Motion enabled, the whole line appears immediately.

```tsx
<Stateful initial={0}>
  {(replay, setReplay) => <Column snug>
    <Ticker key={replay} values={Array.from({ length: 23 }, (_, i) => "export const hue = 285;".slice(0, i + 1))} interval={35} restIndex={22}>
      {value => <CodeEditor filename="theme.ts" language="ts" readOnly value={value} />}
    </Ticker>
    <Button small outline onPress={() => setReplay(replay + 1)}>Replay</Button>
  </Column>}
</Stateful>
```

## Do & Don't

### Edit source files

**Do** — Use the editor when the reader needs indentation and syntax colours.

```tsx
<CodeEditor language="ts" filename="config.ts" defaultValue="export const retries = 3;" />
```

**Don't** — Present a prose field as a code editor.

```tsx
<Textarea label="config.ts" defaultValue="export const retries = 3;" />
```

### Display output

**Do** — Use a code block for source that readers only inspect.

```tsx
<CodeBlock language="ts" code="const answer = 42;" copy />
```

**Don't** — Add a focusable editor to a transcript for a static code sample.

```tsx
<CodeEditor readOnly value="const answer = 42;" />
```

## Accessibility

The filename names the field by default. Supply an accessibilityLabel for an untitled file and a description for instructions or validation feedback. Screen readers encounter one text field. Line numbers and highlighted copies stay out of the accessibility tree.

## Platforms

<!-- only: web -->
Tab indents and Shift+Tab outdents. Enter keeps the current indentation and splits matching brackets. Press Escape followed by Tab or Shift+Tab to move focus out of the field. Programmatic indent edits can interrupt the browser's undo history. The mobile apps wrap long lines automatically.
<!-- /only -->
<!-- only: ios -->
The editor wraps long lines and colours the text inside the native field. Enter keeps the indentation. An inserted tab character becomes spaces.
<!-- /only -->
<!-- only: android -->
The editor wraps long lines and colours the text inside the native field. Enter keeps the indentation. An inserted tab character becomes spaces.
<!-- /only -->
