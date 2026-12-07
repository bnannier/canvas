# shadcn.io facts: Bubble

Behaviour reference only. Source page: https://www.shadcn.io/ui/bubble (read 2026-12-05; fetched: true). Kind on shadcn.io: **component**.
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

The coloured box around one line of chat text, on the side of whoever said it, with room for reactions hanging over its edge. On its own it suits a compact thread without names or pictures; inside a Message it follows the row's side. The ghost variant drops the frame so a markdown AI reply can fill the row.

## Parts and props

### Bubble

Root div (data-slot bubble) with colour variant and side.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `align` | `"start" \| "end"` | "start" | Side of the conversation: start (theirs) or end (yours). Follows writing direction. Inside a Message the Message's align governs. |
| `variant` | `"default" \| "destructive" \| "ghost" \| "muted" \| "outline" \| "secondary" \| "tinted"` | "default" | Visual style; ghost removes background, padding, rounded corners and the 80% width cap. |
| `className` | `string` |  | Merged classes. |
| `data-align / data-variant` | `attributes` |  | Mirror props. |

### BubbleContent

The text box. Breaks long words, clips overflow. Can be rendered as a button or link via render.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `render` | `ReactElement \| (props, state) => ReactElement` |  | Replace host element, e.g. a button or an anchor, to make the bubble clickable. |
| `className` | `string` |  | Merged classes. |

### BubbleGroup

Packs consecutive bubbles from one sender closer together; sets no side.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged classes. |

### BubbleReactions

Overlay holding emoji, counts, icon buttons; overlaps the bubble edge and takes no layout space.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `align` | `"start" \| "end"` | "end" | Which end of the bubble the reactions sit at. |
| `side` | `"top" \| "bottom"` | "bottom" | Above or below the bubble edge. |
| `className` | `string` |  | Merged classes. |
| `data-align / data-side` | `attributes` |  | Mirror props. |

## States

- variants: default, secondary, muted, tinted, outline, destructive, ghost (seven values; the page description says six colours plus ghost)
- align: start or end
- reactions side: top or bottom; reactions align start or end
- BubbleContent as button or link (interactive suggested reply)
- Collapsible: collapsed (first 180 characters) vs expanded
- destructive bubble used for failed send or errors

## Behaviour rules

- Bubble is capped at 80% of the width it sits in, except ghost.
- BubbleContent breaks words too long for a line (URLs, hashes); non-wrapping content (wide code, tables) is clipped because overflow is hidden; give it its own horizontal scroll wrapper inside the bubble.
- Clickable suggested reply: pass button or a to BubbleContent via render; click handler or href on it; text becomes its name; focus and Enter come from the element. Two to four short choices recommended. Owner: app.
- Reactions overlap the bubble's bottom edge at the end corner and take no layout space, so leave a wider gap after a bubble with reactions; side top moves over top edge; align start moves to the other corner.
- Collapsible demo: shows first 180 characters; Show more (Collapsible trigger inside the bubble) swaps in the full text; Show less cuts back. App-owned open state.
- Tooltip demo: read-receipt check icon button in BubbleReactions with a Tooltip giving read time.
- Popover demo: info button in BubbleReactions named 'Show error details' opens a Popover with exit code and missing file, for selectable/copyable details.
- Pick one colour per side and keep it (tinted or default for reader, muted for other side; destructive only for failure; ghost for long replies).
- Group demo: each bubble keeps its own align; last bubble's reaction has align start.

## Keyboard and accessibility

- Bubble is a styled div with no role; colour and side are visual only, so name the sender in text (Message header).
- BubbleReactions emoji are read one at a time; give the set role=img and an aria-label naming them once, e.g. 'Reactions: thumbs up, fire'.
- BubbleContent as button or link is named by its own text; Enter and focus come from the native element.
- Icon-only buttons inside BubbleReactions need aria-label.

## Composed from

- Message (parent)
- Collapsible (example)
- Tooltip (example)
- Popover (example)
- Button (example)

## Dependencies

- Base UI useRender-style render prop (component)
- Toast (sonner-like) - suggested replies example shows a toast
- Clipboard not used
- CSS overflow/word-break - component

## Browser-only mechanisms

- render prop swapping host element to button/anchor (a, href)
- CSS overflow-wrap and overflow hidden
- 80% max-width cap via CSS
- absolutely positioned overlapping reactions (negative offset)
- Tooltip hover and Popover portal
- writing-direction logical start/end

## Data shapes

- Reaction set: emoji list with optional '+N' count
- Suggested reply: short label string with onClick or href
- Error detail: exit code and missing file text

## Examples on the page

- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]

## AI Elements equivalent

None stated on the page (the Message page's migration maps Elements' Message to Message + Bubble).

## Notes

Width cap is 80% of the container (except ghost). Reactions take no layout space. Adding a custom colour means adding an eighth entry to the variants in the installed file. Page counts seven variants in the demo but the meta description says six colours plus ghost.

## Unverified

- Exact padding, radius and colour tokens
- Whether tinted and default differ beyond colour
