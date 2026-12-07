# shadcn.io facts: Message

Behaviour reference only. Source page: https://www.shadcn.io/ui/message (read 2026-12-05; fetched: true). Kind on shadcn.io: **component**.
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

Lays out one conversation turn on the sender's side: an avatar, the body, and a line for name, time or actions. It does not colour or format text; a person's words go in a Bubble, and an agent's markdown reply renders straight into the row. A full thread is the Chat pattern built on Message Scroller.

## Parts and props

### Message

Root row div (data-slot message). Reverses the row for end alignment; follows writing direction.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `align` | `"start" \| "end"` | "start" | Side of the conversation: start (theirs) or end (yours). End moves the avatar to the end side and aligns bubble, header and footer to that side. |
| `className` | `string` |  | Merged classes. |
| `data-align` | `attribute` |  | Mirrors align. |

### MessageAvatar

Slot for a picture (Avatar); can be left empty to keep alignment in a group.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged classes. |

### MessageContent

Column holding header, body (Bubble, markdown, attachments) and footer.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged classes. |

### MessageHeader

Line above the body for the sender name.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged classes. |

### MessageFooter

Line below the body for time, read receipt, delivery state or ghost icon action buttons; aligns to the row's side.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged classes. |

### MessageGroup

Stacks consecutive rows from one sender with a small gap; nothing else (does not merge bubbles or hide repeated avatars).

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged classes. |

## States

- align start vs end
- footer states in demos: failed send with Retry, read receipt (Read, Delivered)
- Copy button shows a check icon for two seconds
- Good/Bad response toggles use aria-pressed and share one state (selecting one clears the other)
- Retry clears rating and shows Thinking... briefly before reply returns (demo)
- Typing indicator line (role status) shown while the other side is writing

## Behaviour rules

- align end reverses the row, moving avatar to the end side; bubble and footer inside MessageContent line up on that side; a Bubble inside needs no align of its own. End follows writing direction (left in RTL). Owner: app sets align.
- Grouping: wrap rows in MessageGroup; app decides per row which shows the avatar (typically the last of a run) and leaves an empty MessageAvatar on others to keep bubbles lined up. Start a new group whenever sender changes.
- Name goes in MessageHeader; time/receipt/delivery goes in MessageFooter; both live inside MessageContent.
- Attachments sit in MessageContent beside the bubble, not inside it.
- Markdown replies: app renders markdown and places it in MessageContent directly, or inside a ghost Bubble (no frame, full width).
- Pattern demo: Copy writes text to clipboard and shows a check for two seconds (app-owned state); rating toggles set aria-pressed; Retry is faked with a timer; footer icon buttons use their label as both name and Tooltip.
- With AI SDK: Retry button calls regenerate({ messageId }).
- Typing indicator: line under last row with role=status, Marker 'Oliver is typing...' with shimmer text; remove when message arrives; keep text short because status regions re-read on each change.

## Keyboard and accessibility

- Layout only: plain divs with no role; side is visual only, so give each turn an audible sender via MessageHeader name or visually hidden text such as 'You said'.
- Avatar image needs its own alt (or empty if name is in text); when no header name, the alt is the only place a screen reader learns who spoke.
- Every icon-only button in MessageFooter needs a name (aria-label).
- Typing indicator uses role=status (polite) so announcements do not move focus.
- Good/Bad response buttons expose state via aria-pressed.

## Composed from

- Bubble
- Avatar
- Attachment
- Button
- Tooltip
- Marker
- Code Block (Pattern demo)

## Dependencies

- Base UI (installed component family)
- Clipboard API - only in the Pattern demo Copy
- @ai-sdk/react useChat regenerate - only in AI SDK example
- A markdown renderer - only examples (own small function; Streamdown in AI SDK Elements)
- lucide icon (RefreshCcw) - example

## Browser-only mechanisms

- Writing-direction (RTL) logical alignment via CSS
- Tooltip hover/focus on icon buttons
- Clipboard API
- CSS shimmer class on typing indicator text
- Plain div layout via CSS flex

## Data shapes

- AI SDK UIMessage { id, role: 'user' | 'assistant', parts[] } with regenerate({ messageId })
- Message turn: sender avatar src/alt/fallback initials, name, text, time, status (Delivered/Read/failed)

## Examples on the page

- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]

## AI Elements equivalent

AI SDK Elements Message (components/ai-elements/message.tsx). Migration maps Message to the shadcn.io Message with align end when from is user, MessageContent wraps user content in a muted end Bubble, MessageActions to MessageFooter, MessageAction to a ghost icon-sm Button with Tooltip; MessageResponse stays on Streamdown; branch parts and MessageToolbar kept.

## Notes

Message does not own text formatting or colour. Row fills container width (inferred). Header and footer sit within MessageContent. Footer in agent rows uses px-0 in the AI SDK example. Copy feedback 2 s is the only timing stated.

## Unverified

- Exact avatar size and gap values
- Whether Message fills full width (not stated)
