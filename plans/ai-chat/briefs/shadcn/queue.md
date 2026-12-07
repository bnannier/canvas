# shadcn.io facts: Queue

Behaviour reference only. Source page: https://www.shadcn.io/ui/queue (read 2026-12-05; fetched: true). Kind on shadcn.io: **pattern** (a documented composition with no installable file of its own).
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

Shows the to-do list an agent keeps and rewrites while it works, in two collapsible sections: To do (what is left) and Completed. Each section is one line with its count that opens onto its items, and an item moves between sections when the agent marks it done. Use it for a running list where what is left matters; use Plan for steps fixed up front and Task for steps taken one by one.

## Parts and props

### Queue (pattern, no own component file)

Page states Queue has no props of its own. Everything is Trace parts: the outer Trace holds two TraceCollapsible sections. The demo's code is what you copy.

### Trace

Outer container, and again as the inner list inside each section's content (one line per item).

### TraceCollapsible / TraceCollapsibleTrigger / TraceCollapsibleContent

A section (To do, Completed). The trigger wraps the section line; content holds the inner Trace of items. TraceCollapsible holds the open state; defaultOpen on the To do section shows what is left from the start. An item with a description is also a TraceCollapsible (line in trigger, description in content) and gets a chevron.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `defaultOpen` | `boolean` |  | Open from the start; recommended on the To do section. |

### TraceLine

One row: a section header or an item. Takes a status.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `status` | `"running" (also pending/error on sibling pages)` | none | For Queue only running is used: the in-progress item's title shimmers; set only while the chat streams. |

### TraceIcon / TraceTitle / TraceDescription

Leading icon, row text, and secondary text (description). Section lines use ListTodoIcon and ListChecksIcon; items use CircleIcon, CircleDotIcon (in progress) or CircleCheckIcon (done).

### AI Elements parts mapped by the migration prompt

QueueSection, QueueSectionTrigger, QueueSectionContent, QueueSectionLabel, QueueList, QueueItem, QueueItemIndicator, QueueItemContent, QueueItemDescription, QueueItemActions, QueueItemAction and attachment parts. QueueList drops its ScrollArea.

## States

- Item status pending: in To do, empty circle icon, no TraceLine status.
- Item status in_progress: stays in To do, dot icon, TraceLine status running only while chat streams (title shimmers); a screen reader needs an sr-only 'In progress' prefix in the title.
- Item status completed: moves to Completed, check icon, no status.
- Section open or closed (To do usually open; Completed often closed once the list grows).
- Section empty: hide the section entirely (an empty Completed line would open onto nothing).
- Item with description: collapsible with chevron; plain item: static text, not focusable.

## Behaviour rules

- Items move from To do to Completed when the agent marks them done. The app derives this from the todo list's status field.
- Every writeTodos tool call carries the whole list, so render only the last call; skip calls whose state is input-streaming because they hold a partial list. App owns this logic.
- Latest queue may be in an earlier message: search messages from the end for the first message with a finished tool-writeTodos part and render that list.
- Running status is set only while the chat streams so the item does not look busy after the agent stops. App passes this.
- Section open state is held by TraceCollapsible (component), initial value via defaultOpen. Demo 'Descriptions' starts To do open and Completed closed.
- Long lists: start Completed closed; for long To do, cap inner Trace height (example max-h-48) and scroll inside; do not drop items.
- Section titles carry counts such as '2 to do', '1 completed', so a closed section still shows its size.
- Demo at top has a Replay control that replays a todo sequence (4 completed at the end with a final reply text); the replay timing is not stated.

## Keyboard and accessibility

- Each section line is a button with aria-expanded; Enter or Space toggles.
- Item with description is a button too; a plain item is text and takes no focus (Tab skips it).
- Tab and Shift+Tab move between section lines and described items in open sections.
- Icons are aria-hidden. In-progress state is not announced by icon or shimmer, so prefix the title with an sr-only 'In progress' span.
- Section placement tells done versus not done.

## Composed from

- Trace (installed)
- Collapsible (listed under with-other-components)
- Message
- Bubble
- Message Scroller
- Button (listed)

## Dependencies

- lucide-react icons (CircleIcon, CircleDotIcon, CircleCheckIcon, ListTodoIcon, ListChecksIcon) - used by the demo
- Base UI collapsible via Trace - component
- ai SDK (tool, streamText, zod, message.parts with tool-writeTodos) - only the AI SDK example
- Tailwind classes sr-only, max-h-48, overflow-y-auto - demo/example

## Browser-only mechanisms

- CSS shimmer on the running TraceLine title
- sr-only visually hidden text
- Tab-order and button semantics from DOM
- Collapsible height animation via CSS
- overflow-y-auto scrolling container

## Data shapes

- Todo item: { content: string; status: "pending" | "in_progress" | "completed" }
- writeTodos tool input: { todos: Todo[] } (zod schema); tool execute returns "Saved."
- Message part: type "tool-writeTodos", with state (e.g. input-streaming) and input.todos
- Description item: title plus optional description text

## Examples on the page

- [object Object]
- [object Object]

## AI Elements equivalent

AI SDK Elements Queue (components/ai-elements/queue.tsx), rebuilt on Trace with the same exports; ScrollArea removed.

## Notes

Queue grows with the message; no fixed height unless you add one. No animation timings stated. Install command adds only Trace; sign-in is needed for the install command.

## Unverified

- Trace API props (status values list, TraceCollapsible props) were not fetched; pending and error come from the Plan and Task pages.
- Replay timing in the demo is not stated.
- Whether chevron is shown on plain section lines is not stated explicitly beyond 'opens onto'.
