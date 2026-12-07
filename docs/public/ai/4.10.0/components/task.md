# Task

Package: @nannier/canvas
Version: 4.10.0
Status: source-snapshot (not proof of an npm release)
Source SHA-256: 2a223f8415177259eda0754778d80737f7039c9a6453636a2de004221ba3f51a

Source: `src/molecules/task/task.md`
Human reference: https://canvas.nannier.com/components/task

## Public imports

```tsx
import { Task } from "@nannier/canvas";
```

The following examples are source excerpts. Supply application data and handlers; snippets using `tokens` read `const { tokens } = useTheme()` inside a component. Import React hooks from React. Intentional “Don't” examples illustrate unsupported patterns.

Show the steps an agent discovers as it works. Use a TraceLine for a single activity and a ToolCall for a call with inputs or output. Your app supplies the steps, sets `running` or `error`, and writes the title in the appropriate tense. A running or failed task opens automatically. A finished task folds unless the reader has chosen to keep it open or you supplied `defaultOpen`.

## Usage

```tsx
<Task defaultOpen icon="search" title="Found the project files" detail="3 files" steps={[
  { id: "manifest", icon: "fileText", title: "Read package.json" },
  { id: "layout", icon: "fileText", title: "Read app/layout.tsx" },
  { id: "docs", icon: "globe", title: "Read the project README", href: "https://github.com/facebook/react/blob/main/README.md", external: true },
]} />
```

## Variants

### Running

```tsx
<Task running icon="search" title="Finding the project files" steps={[
  { icon: "search", title: "Searched for metadata", detail: "12 results" },
  { icon: "fileText", title: "Read app/layout.tsx" },
  { icon: "fileText", running: true, title: "Reading app/page.tsx" },
]} />
```

### Failed

```tsx
<Task error icon="fileText" title="Failed to update the page metadata" steps={[
  { title: "Edited app/layout.tsx" },
  { title: "Failed to edit app/page.tsx", error: true },
]} />
```

### Linked steps

```tsx
<Stateful initial={false}>
  {(showFile, setShowFile) => showFile ? (
    <Column snug>
      <CodeBlock code="export const title = 'Home';" />
      <Button small onPress={() => setShowFile(false)}>Back to task</Button>
    </Column>
  ) : (
    <Task defaultOpen icon="fileText" title="Checked the metadata" steps={[
      { title: "Read app/page.tsx", href: "/files/app/page.tsx", onPress: (event) => {
        event.preventDefault();
        setShowFile(true);
      } },
      { title: "Read the React documentation", href: "https://react.dev", external: true },
    ]} />
  )}
</Stateful>
```

### Several tasks

```tsx
<Trace label="Agent tasks">
  <Task icon="search" title="Found the project files" steps={[{ title: "Read package.json" }]} />
  <Task icon="fileText" running title="Updating the page metadata" steps={[{ title: "Editing app/layout.tsx", running: true }]} />
</Trace>
```

### Disabled

```tsx
<Task disabled icon="fileText" title="Read the button sources" steps={[
  { title: "Read button.tsx" }, { title: "Read button.styles.ts" },
]} />
```

## Do & Don't

### Group tasks by reply

**Do** — Keep the tasks from one reply in a single list.

```tsx
<Trace label="Agent tasks">
  <Task title="Found the project files" />
  <Task title="Updated the metadata" />
</Trace>
```

**Don't** — Start a separate list for every task in the same reply.

```tsx
<Column snug>
  <Trace label="Agent tasks"><Task title="Found the project files" /></Trace>
  <Trace label="Agent tasks"><Task title="Updated the metadata" /></Trace>
</Column>
```

### Write the state into the title

**Do** — Describe what is happening or what happened.

```tsx
<Task error title="Failed to update the metadata" steps={[{ error: true, title: "Failed to edit app/page.tsx" }]} />
```

**Don't** — Give running, failed and completed tasks the same label.

```tsx
<Task error title="Metadata" steps={[{ error: true, title: "Page file" }]} />
```

### Add steps as they happen

**Do** — Append each step when the agent starts it. Keep a stable step ID when you replace a step.

```tsx
<Task running title="Finding the project files" steps={[{ id: "search", running: true, title: "Searching for metadata" }]} />
```

**Don't** — Include future steps the agent has yet to take.

```tsx
<Task running title="Finding the project files" steps={[{ title: "Searching for metadata", running: true }, { title: "Will edit app/page.tsx" }]} />
```

## Streaming updates

Keep a task's ID across updates. Replace its data with the complete current title, status and steps. In a Chat thread, place the reply's Trace in the assistant message's `body` slot.

## Supported props

### TaskProps

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| title | string | yes |  | The task, in the present tense while it runs and the past once done: "Updating the page metadata". |
| detail | string \| number \| undefined | no |  | A short trailing value on the task line, for example "3 files". |
| icon | keyof IconGlyphProps \| undefined | no |  | The task line's leading kit glyph, kept in every status. |
| steps | readonly TaskItem[] \| undefined | no |  | The steps taken so far, in order. With none, the task is a plain line. |
| running | boolean \| undefined | no | false | The task is in progress: its title takes the running treatment, it reports busy, and it opens. |
| error | boolean \| undefined | no | false | The task failed: its line takes the destructive ink and it opens onto its steps. |
| open | boolean \| undefined | no | false | Controlled open state. When passed, the task no longer opens or folds by itself. |
| defaultOpen | boolean \| undefined | no | false | Initial open state when uncontrolled, for a task that is neither running nor failed. |
| onOpenChange | ((open: boolean) => void) \| undefined | no |  | Called with the reader's choice when they open or fold the task. |
| disabled | boolean \| undefined | no | false | The reader cannot open or fold the task: its line ignores presses and is skipped by Tab. The follow rule still opens and folds it. |
| accessibilityLabel | string \| undefined | no |  | Replaces the task line's composed accessible name (title, then detail). |
| testID | string \| undefined | no |  | E2E hook forwarded to the root element. |
| style | LayoutStyle | no |  | Composition within a parent only, never a restyle hook and never a width. |

See [installation](https://canvas.nannier.com/ai/4.10.0/installation.md) for required peers and feature fallbacks.
