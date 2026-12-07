# shadcn.io facts: Checkpoint

Behaviour reference only. Source page: https://www.shadcn.io/ui/checkpoint (read 2026-12-05; fetched: true). Kind on shadcn.io: **pattern** (a documented composition with no installable file of its own).
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

A labeled rule that follows an agent turn (for example 'Button renamed') with a Restore button that cuts the thread back to that point. Place after turns the reader may want to undo. There is no installable Checkpoint file; it is Marker with a Button in its label. For a note with nothing to restore use Marker alone.

## Parts and props

### Checkpoint (your own small function in the page)

A wrapper taking label and onRestore, rendered after the message it marks.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` |  | Checkpoint label text. |
| `onRestore` | `() => void` |  | Called when Restore is pressed. |

### Marker (variant="separator")

Row with a rule on either side of the label; plain div, no role.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `variant` | `"separator"` |  | Draws rules either side. |

### MarkerContent

Lines label and button up in one row (inline-flex, gap).

### Button (size="xs", variant="outline")

Restore button with aria-label 'Restore to <label>'.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `aria-label` | `string` |  | Names the checkpoint. |
| `onClick` | `() => void` |  | Restore handler. |

### AI Elements parts mapped

Checkpoint, CheckpointIcon (a MarkerIcon), CheckpointTrigger (Button xs outline; keeps its tooltip prop on a Tooltip).

## States

- Restore visible: only while a later message exists after the checkpoint.
- Restore hidden: on the last turn after restoring (label kept to mark the point); returns once the thread moves on (demo Continue button).
- Restore pressed during streaming: the stream must be stopped first, then the thread cut.

## Behaviour rules

- Restore replaces the thread with messages up to and including the turn the checkpoint follows; every later message is removed; the reader's next message continues from there. App owns the messages (e.g. setMessages(messages.slice(0, index + 1))).
- Restore only changes the thread; files, commits and other agent side effects stay. Pair with your own undo or word the label accordingly.
- Restore changes client messages; default transport sends the whole list on the next request; a server-side stored history must be trimmed by the app.
- While a reply streams, call stop then set messages, or the stream writes chunks back after the cut. In the demo, pressing Restore during the second reply ends it and removes it.
- Checkpoints come from the agent as a data part on its turn: type data-checkpoint, id, data { label }; reusing the id updates that checkpoint's label.
- Render a checkpoint after any message that carries a data-checkpoint part.
- When Restore disappears under focus, move focus to the next sensible control (demo focuses Continue; real app focuses message input).

## Keyboard and accessibility

- Marker is a plain div with no role; label is read as text between messages; the rules are CSS and not announced.
- Restore is a native button; Enter or Space restores.
- Each button needs an aria-label naming its checkpoint (Restore to Button renamed).
- Manage focus when the focused button is removed.

## Composed from

- Marker
- Button
- Message
- Chat
- Bubble
- Message Scroller
- Tooltip (AI Elements migration only)

## Dependencies

- @ai-sdk/react useChat (messages, setMessages, stop) - only AI SDK example
- ai SDK createUIMessageStream with data-checkpoint - only AI SDK example
- Base UI button - component

## Browser-only mechanisms

- CSS-drawn separator rules either side of label
- native button focus handling
- DOM focus management when the button unmounts

## Data shapes

- Checkpoint data part: { type: "data-checkpoint", id: string, data: { label: string } }
- Restore handler takes messageId: string; messages array of { id, parts }

## Examples on the page

- [object Object]

## AI Elements equivalent

AI SDK Elements Checkpoint (Separator with icon and trigger) rebuilt on Marker and Button.

## Notes

Row fills the width of the message column. Button size xs, outline variant.

## Unverified

- Marker API (other variants, MarkerIcon) was not fetched.
- The exact Continue demo behavior is described only briefly.
