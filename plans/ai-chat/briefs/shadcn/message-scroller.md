# shadcn.io facts: Message Scroller

Behaviour reference only. Source page: https://www.shadcn.io/ui/message-scroller (read 2026-12-05; fetched: true). Kind on shadcn.io: **component**.
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

The scrolling part of a chat transcript. The row marked as a turn start (usually the question just sent) settles near the top of the view with the end of the previous answer above it, and the reply grows into the space below. Older messages prepended above do not move what the reader is reading. For a log read once from the top, Scroll Area is enough.

## Parts and props

### MessageScrollerProvider

Context provider holding scroll configuration and state; hooks work anywhere beneath it, even outside the MessageScroller frame.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `autoScroll` | `boolean` | false | Follow new content only while the reader is already at the live edge. Wheel, touch, keyboard scroll and explicit jumps release it. |
| `defaultScrollPosition` | `"start" \| "end" \| "last-anchor"` | "end" | Opening position on first non-empty render, applied once (and re-applied if the prop changes). last-anchor opens at the last scrollAnchor row and falls back to end when the turn fits or no anchor exists. For end and last-anchor the viewport carries data-pending-scroll until applied. |
| `scrollEdgeThreshold` | `number` | 8 | Distance from either edge that still counts as at start or end; drives state attributes and jump button visibility. |
| `scrollMargin` | `number` | 0 | Margin applied to the aligned edge for scrollToMessage, visibility and programmatic targets. |
| `scrollPreviousItemPeek` | `number` | 64 | Extra margin added to scrollMargin when a newly appended scrollAnchor item is positioned so part of the previous item stays visible. |

### MessageScroller

Root div (data-slot message-scroller) that fills its parent and carries min-h-0. Writes data attributes.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged classes. |
| `data-autoscrolling` | `string (attribute)` |  | Present while programmatically scrolling to the latest message. |
| `data-pending-scroll` | `string (attribute)` |  | Present until defaultScrollPosition applied, or skipped for empty transcript. |
| `data-scrollable` | `"start" \| "end" \| "start end" (attribute)` |  | Edges the viewport can scroll toward; absent means content fits. |

### MessageScrollerViewport

The scrolling element; focusable labelled region.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `aria-label` | `string` | "Messages" | Accessible name. |
| `preserveScrollOnPrepend` | `boolean` | true | Keep the first visible message item (with a messageId) stable when older rows are prepended. |
| `role` | `string` | "region" | Landmark role. |
| `tabIndex` | `number` | 0 | Makes the viewport keyboard-scrollable. |
| `className` | `string` |  | Merged classes. |
| `data-autoscrolling / data-pending-scroll / data-scrollable` | `attributes` |  | Same attributes as the root. |

### MessageScrollerContent

The column of rows; role log live region; contains an internal spacer that makes room for anchored rows.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `aria-busy` | `boolean` |  | Mark busy while a turn streams. |
| `aria-relevant` | `string` | "additions" | Live region updates to announce; new rows only by default. |
| `role` | `string` | "log" | ARIA role of the message list. |
| `spacerClassName` | `string` |  | Class for the internal spacer. |
| `className` | `string` |  | Merged classes. |

### MessageScrollerItem

Wrapper for each row; has content-visibility auto with 10rem placeholder size.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `messageId` | `string` |  | Stable row id used by scrollToMessage, visibility tracking and prepend preservation. |
| `scrollAnchor` | `boolean` | false | Marks the row as a turn boundary that can anchor newly appended turns. |
| `className` | `string` |  | Merged classes. |
| `data-message-id / data-scroll-anchor` | `attributes` |  | Mirror the props. |

### MessageScrollerButton

Jump button to start or end edge, built on Button.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `behavior` | `ScrollBehavior` | "smooth" | Scroll behavior. |
| `children` | `ReactNode` |  | Custom content; defaults to scroll icon and accessible label. |
| `direction` | `"start" \| "end"` | "end" | Edge it scrolls toward. |
| `size` | `Button sizes (default, icon, icon-lg, icon-md, icon-sm, icon-xl, icon-xs, lg, md, sm, xl, xs)` | "icon-sm" | Button size. |
| `variant` | `default \| destructive \| ghost \| link \| outline \| secondary` | "secondary" | Button variant. |
| `render` | `ReactElement \| (props, state) => ReactElement` | <Button /> | Custom render target; state has active and direction. |
| `className` | `string` |  | Merged classes. |
| `data-active / data-direction / data-size / data-variant` | `attributes` |  | data-active true/false says whether it can currently scroll. |

### useMessageScroller()

Hook returning scroll commands.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `scrollToMessage(messageId, options?) => boolean` | `function` |  | Scroll to a mounted message id. Returns false if rows are mounted but none has that id; if no row has mounted yet it remembers the id and scrolls when it arrives (permalink). |
| `scrollToEnd(options?) => boolean` | `function` |  | Scroll to the latest message. |
| `scrollToStart(options?) => boolean` | `function` |  | Scroll to the top. |
| `options.align` | `"start" \| "center" \| "end" \| "nearest"` | "start" | How a message target aligns (scrollToMessage only; the other two read only behavior). |
| `options.behavior` | `ScrollBehavior` | "auto" | Instant jump by default; the jump button uses smooth. |
| `options.scrollMargin` | `number` |  | Defaults to provider scrollMargin. |

### useMessageScrollerScrollable()

Hook returning edge state.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `start` | `boolean` |  | More content above (true when not at top). |
| `end` | `boolean` |  | More content below; stays false while autoScroll is following a reply. |

### useMessageScrollerVisibility()

Hook for reading position; its observer only runs while a component calls it.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `currentAnchorId` | `string \| null` |  | Id of the last scrollAnchor item at or above the reading line; stays current while its long answer fills the view. |
| `visibleMessageIds` | `string[]` |  | Ids of rows with messageId intersecting the viewport, in document order. |

## States

- pending initial scroll (data-pending-scroll set; viewport hidden)
- autoscrolling (data-autoscrolling present during programmatic scroll)
- scrollable edges: start, end, start end, or none (data-scrollable)
- following (autoScroll engaged, end reported false) vs released (reader took over)
- jump button active vs inert (data-active)
- anchored turn with spacer padding below vs reply having grown past the bottom edge

## Behaviour rules

- New anchored row appended: scroller brings it to scrollMargin + scrollPreviousItemPeek (64 px default) below the top of the view; any top padding on content adds to that. A spacer below lets it get there before the reply exists, and the reply fills the space. Rows without scrollAnchor are never brought to the top; anchoring follows the prop, not role (a join marker can anchor). Owner: component; anchor flag from app.
- autoScroll (off by default): follows the reply while the reader is at the bottom; wheel, touch drag or scroll key releases it. Dragging the scrollbar does not release while a reply still fills the space under an anchored question: the scroller puts the question back. Following resumes on reaching bottom, pressing jump button or calling scrollToEnd. With an anchored question it holds near the top first, following takes over once the reply reaches the bottom edge.
- Opening position applied once on the first non-empty render: end (default), start, or last-anchor (opens with last anchored row near top and previous turn peeking; falls back to bottom if no anchor or the last turn fits).
- Prepending older rows: with preserveScrollOnPrepend (default true) the viewport tracks the first visible row that has a messageId and restores its offset after rows land above; rows without messageId cannot serve as reference. To page history, watch start from useMessageScrollerScrollable turn false.
- scrollToMessage/scrollToEnd/scrollToStart default to instant jump (auto); the jump button scrolls smoothly.
- Edge threshold 8 px decides at-start/at-end and jump button visibility.
- Jump button labelled Scroll to end or Scroll to start; inert and leaves tab order when nothing in its direction.
- Scrolling never rerenders rows: position, anchoring and follow state live outside React and are written to data-* attributes; only components calling a hook rerender.
- Each item uses content-visibility: auto with 10rem placeholder so offscreen rows skip layout/paint but stay in DOM.
- Virtualization is outside the component: use the viewport as the virtualizer scroll element; jump button and scroll state keep working, but anchoring, prepend preservation and visibility tracking do not (they need MessageScrollerItem rows directly in content).
- Entrance animation for sent messages is a set of animate-in classes on the user's item changing only transform, opacity and blur (never height or margin, which would disturb measured layout); under reduced motion the row appears in place.
- Fills its parent: parent needs a height; in flex layouts give it min-h-0 flex-1.

## Keyboard and accessibility

- Viewport: focusable region labelled Messages (override via aria-label); Tab reaches it.
- Content: role log, aria-relevant additions (announces added rows, not text growing inside a row); set aria-busy while streaming.
- Arrow Up/Down scroll a short step; Page Up/Down and Space/Shift+Space scroll about a view height; Home scrolls to the oldest loaded message; End to the newest.
- Any scroll key, wheel or touch drag tells the scroller the reader has taken over and it stops following.
- Jump button is a real button; Space/Enter press it and scroll to that edge.
- Tab order: transcript, anything focusable inside, then jump button while active.
- Reduced motion: entrance animation disabled.

## Composed from

- Button (jump button)
- Message
- Bubble
- Marker
- Attachment
- Command (listed as related)

## Dependencies

- Base UI (installed component)
- React context/hooks
- Browser: scroll events, wheel/touch/keyboard detection, content-visibility CSS, scroll-behavior smooth, IntersectionObserver-style visibility observer (inferred), layout measurement - used by the component
- @tanstack/react-virtual - only in the virtualization example
- @ai-sdk/react and ai (DefaultChatTransport) - only in the AI SDK example

## Browser-only mechanisms

- scrollTop/scrollHeight DOM scrolling and scroll keys
- wheel and touch event detection to release auto-follow
- data-* attribute state with CSS selectors (in-data-[scrollable~=start])
- content-visibility: auto
- inline script to avoid SSR flash / data-pending-scroll hiding
- sticky-free but CSS animate-in classes for entrances
- find in page / selection support for off-screen rows
- scrollbar dragging detection
- min-h-0 flex layout

## Data shapes

- MessageScrollerScrollOptions = { align?: 'start' | 'center' | 'end' | 'nearest'; behavior?: ScrollBehavior; scrollMargin?: number }
- Scrollable = { start: boolean; end: boolean }
- Visibility = { currentAnchorId: string | null; visibleMessageIds: string[] }
- Row = { messageId: string; scrollAnchor?: boolean }
- Chat message from useChat with parts[] (text parts rendered)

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
- [object Object]

## AI Elements equivalent

Replaces AI SDK Elements Conversation (StickToBottom-based), per the Chat page migration section.

## Notes

Defaults: scrollPreviousItemPeek 64, scrollEdgeThreshold 8, scrollMargin 0, defaultScrollPosition end, autoScroll false. Item placeholder size 10rem. Jump button default size icon-sm, variant secondary. Page mentions 24 px scrollMargin only as a demo setting.

## Unverified

- Exact internal implementation of visibility observer (assumed IntersectionObserver-like)
- Exact class strings of the installed styles
