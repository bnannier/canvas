# shadcn.io facts: Task

Behaviour reference only. Source page: https://www.shadcn.io/ui/task (read 2026-12-05; fetched: true). Kind on shadcn.io: **pattern** (a documented composition with no installable file of its own).
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

Shows an agent's work as one collapsible line per task, such as 'Finding the project files', that opens onto the steps taken so far (search, read, edit). Titles read present tense while running and past tense when done. Use when the agent finds the next step only after the previous one; use Plan if steps are known up front and Tool for one call.

## Parts and props

### Task (pattern, no own props)

A Trace containing one or more TraceCollapsible tasks; each task's content holds an inner Trace of steps.

### TraceCollapsible

One task. Controlled with open={open ?? running} and onOpenChange, which receives the new boolean.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `open` | `boolean` |  | Controlled open state. |
| `defaultOpen` | `boolean` |  | Use for a failed task so the failing step is visible. |
| `onOpenChange` | `(open: boolean) => void` |  | Reports the reader's toggle. |

### TraceCollapsibleTrigger

The task line as a button named by its title.

### TraceLine

Task line or step line.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `status` | `"running" \| "error" \| none` | none | running: title shimmers; error: line turns destructive color. |

### TraceIcon

Step icons (SearchIcon, FileTextIcon); task line icon swaps spinner, check or alert by status in demos.

### TraceTitle

Title text carrying the state in words.

### TraceCollapsibleContent

Steps; stays mounted when closed (hidden only), so state inside is kept.

### Link around TraceLine

A step with somewhere to go (for example reading a file) is an anchor wrapping its line; styled with pointer cursor and full foreground on hover.

### AI Elements parts mapped

Task, TaskTrigger (takes title), TaskContent, TaskItem, TaskItemFile (kept as is).

## States

- Task running: status running, title in present tense (Updating the page metadata), spinner icon, opens automatically.
- Task done: no status, past tense (Updated the page metadata), check icon, closes automatically unless reader chose.
- Task error: status error, 'Failed to update ...', alert icon; open with defaultOpen on the failed step.
- Step error: step line also status error (e.g. Failed to edit app/page.tsx).
- Open or closed.

## Behaviour rules

- Task status derives from its steps: any step running gives running; any failed gives error; all done gives none. App computes this.
- Running task is open and finished tasks close, unless the reader toggled; the app holds open as undefined until first click and passes running as fallback; the reader's choice then wins. App owns that state; component only exposes open/onOpenChange.
- Closed task's steps stay mounted and hidden, preserving inner state.
- Tasks of one reply live in a single Trace; a reply can have several tasks.
- Streaming: write each task as a data part with its own id (e.g. data-task, id 'update', data { title, steps }); same type and id replaces, so send whole task each time. Client filters message.parts for data-task.
- Pending steps never exist; steps appear only once taken.
- Linked steps follow their link on Enter.
- Trace adds no live region; new steps are not announced automatically.

## Keyboard and accessibility

- Task line is a button with aria-expanded, named by its title.
- Tab moves to next task line or a linked step in an open task; Enter or Space toggles; Enter on a linked step follows it.
- Plain steps are not focusable.
- Spinner, check and alert icons are aria-hidden; shimmer and destructive color are visual only, so the title states Updating, Updated, Failed to update.
- No live region.

## Composed from

- Trace (installed)
- Collapsible
- Button
- Message
- Bubble
- Message Scroller

## Dependencies

- lucide-react icons (SearchIcon, FileTextIcon, spinner, check, alert) - demo
- Base UI collapsible via Trace - component
- Router link rendering an a element - optional, example
- ai SDK createUIMessageStream data parts - only AI SDK example

## Browser-only mechanisms

- CSS shimmer
- anchor links around steps and hover styling
- sr-only text
- CSS collapse animation
- Tab order from DOM

## Data shapes

- Task data part: { type: "data-task", id, data: { title, steps } }
- Step: label text with optional link target (e.g. /files/app/page.tsx), and status running/error/done (field names not given)
- Status mapping table: running, error, none

## Examples on the page

- [object Object]
- [object Object]

## AI Elements equivalent

AI SDK Elements Task (Collapsible with trigger and item parts; TaskItemFile kept).

## Notes

Page includes a Plan vs Task comparison: Plan lists all steps from start, has pending, title is goal with progress, one plan per reply; Task shows steps once taken, no pending, title is current/past action, one or more tasks per reply.

## Unverified

- Exact step data shape is not documented.
- Demo replay timings not stated.
