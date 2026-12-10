# MessageScroller

Package: @nannier/canvas
Version: 4.10.0
Status: source-snapshot (not proof of an npm release)
Source SHA-256: 7a3a0d2dd55f253017103df5f49fbe32b5d647f942c9e6643720b9cc0fa93e59

Source: `src/organisms/message-scroller/message-scroller.md`
Human reference: https://canvas.nannier.com/components/message-scroller

## Public imports

```tsx
import { MessageScroller, MessageScrollerItem } from "@nannier/canvas";
```

The following examples are source excerpts. Supply application data and handlers; snippets using `tokens` read `const { tokens } = useTheme()` inside a component. Import React hooks from React. Intentional “Don't” examples illustrate unsupported patterns.

Read a conversation in a bounded transcript. Its parent supplies the height. New questions can rest near the top while an answer grows into the space below.

## Usage

```tsx
<MessageScroller follows showJump style={{ height: 220 }}>
  <MessageScrollerItem id="m0" anchor><Message end><Bubble>How does a component get its width?</Bubble></Message></MessageScrollerItem>
  <MessageScrollerItem id="m1"><Message><Bubble>Its parent supplies the bounds. A field fills its column and a button hugs its label.</Bubble></Message></MessageScrollerItem>
  <MessageScrollerItem id="m2" anchor><Message end><Bubble>How do I place fields side by side?</Bubble></Message></MessageScrollerItem>
  <MessageScrollerItem id="m3"><Message><Bubble>Place them in a Row and give each column a span.</Bubble></Message></MessageScrollerItem>
  <MessageScrollerItem id="m4" anchor><Message end><Bubble>What about a narrow view?</Bubble></Message></MessageScrollerItem>
  <MessageScrollerItem id="m5"><Message><Bubble>Use a stacking Row to move the fields onto separate lines.</Bubble></Message></MessageScrollerItem>
</MessageScroller>
```

## Variants

### Anchored turn

Send a turn to reserve room for its reply. The previous turn stays visible above the question.

```tsx
<Stateful initial={1}>
  {(turns, setTurns) => (
    <Column snug>
      <MessageScroller follows style={{ height: 200 }}>
        {Array.from({ length: turns }, (_, index) => [
          <MessageScrollerItem key={"q" + index} id={"q" + index} anchor><Message end><Bubble>Show revision {index + 1}.</Bubble></Message></MessageScrollerItem>,
          <MessageScrollerItem key={"a" + index} id={"a" + index}><Message><Bubble>Revision {index + 1} is ready for review.</Bubble></Message></MessageScrollerItem>,
        ])}
      </MessageScroller>
      <Button small onPress={() => setTurns(turns + 1)}>Send next turn</Button>
    </Column>
  )}
</Stateful>
```

### Following a reply

Scroll up to read an earlier line. Return to the end to follow the reply again.

```tsx
<Ticker values={[8, 12, 16, 20]} interval={1400}>
  {(lines) => (
    <MessageScroller follows streaming showJump style={{ height: 180 }}>
      <MessageScrollerItem id="request" anchor><Message end><Bubble>List the files as they finish.</Bubble></Message></MessageScrollerItem>
      <MessageScrollerItem id="report"><Message><Bubble>{Array.from({ length: lines }, (_, index) => "Checked file " + (index + 1)).join("\n")}</Bubble></Message></MessageScrollerItem>
    </MessageScroller>
  )}
</Ticker>
```

### Long transcript

Use the jump button to return to the latest update.

```tsx
<MessageScroller showJump opensAtStart style={{ height: 240 }}>
  {Array.from({ length: 28 }, (_, index) => (
    <MessageScrollerItem key={index} id={"update-" + index}>
      <Message><Bubble>Review update {index + 1} of 28</Bubble></Message>
    </MessageScrollerItem>
  ))}
</MessageScroller>
```

### Opens at the start

Begin at the oldest loaded row.

```tsx
<MessageScroller opensAtStart style={{ height: 220 }}>
  <MessageScrollerItem id="m0" anchor><Message end><Bubble>How does a component get its width?</Bubble></Message></MessageScrollerItem>
  <MessageScrollerItem id="m1"><Message><Bubble>Its parent supplies the bounds. A field fills its column and a button hugs its label.</Bubble></Message></MessageScrollerItem>
  <MessageScrollerItem id="m2" anchor><Message end><Bubble>How do I place fields side by side?</Bubble></Message></MessageScrollerItem>
  <MessageScrollerItem id="m3"><Message><Bubble>Place them in a Row and give each column a span.</Bubble></Message></MessageScrollerItem>
  <MessageScrollerItem id="m4" anchor><Message end><Bubble>What about a narrow view?</Bubble></Message></MessageScrollerItem>
  <MessageScrollerItem id="m5"><Message><Bubble>Use a stacking Row to move the fields onto separate lines.</Bubble></Message></MessageScrollerItem>
</MessageScroller>
```

### Opens at the last turn

Start at the last anchored question when its answer extends past the viewport. Short turns open at the end.

```tsx
<MessageScroller opensAtAnchor style={{ height: 128 }}>
  <MessageScrollerItem id="m0" anchor><Message end><Bubble>How does a component get its width?</Bubble></Message></MessageScrollerItem>
  <MessageScrollerItem id="m1"><Message><Bubble>Its parent supplies the bounds. A field fills its column and a button hugs its label.</Bubble></Message></MessageScrollerItem>
  <MessageScrollerItem id="m2" anchor><Message end><Bubble>How do I place fields side by side?</Bubble></Message></MessageScrollerItem>
  <MessageScrollerItem id="m3"><Message><Bubble>Place them in a Row and give each column a span.</Bubble></Message></MessageScrollerItem>
  <MessageScrollerItem id="m4" anchor><Message end><Bubble>What about a narrow view?</Bubble></Message></MessageScrollerItem>
  <MessageScrollerItem id="m5"><Message><Bubble>Use a stacking Row to move the fields onto separate lines.</Bubble></Message></MessageScrollerItem>
</MessageScroller>
```

### Load history

Load an earlier page on reaching the start. Guard the load while a request is in flight and stop when history is exhausted.

```tsx
<Stateful initial={10}>
  {(first, setFirst) => (
    <MessageScroller showJump onReachStart={() => { if (first > 0) setFirst(first - 5); }} style={{ height: 180 }}>
      {Array.from({ length: 20 - first }, (_, i) => (
        <MessageScrollerItem key={first + i} id={"entry-" + (first + i)}><Message><Bubble>Journal entry {first + i + 1}</Bubble></Message></MessageScrollerItem>
      ))}
    </MessageScroller>
  )}
</Stateful>
```

### Flush

Use flush when the row content provides its own spacing.

```tsx
<MessageScroller flush style={{ height: 160 }}>
  <MessageScrollerItem id="m0" anchor><Message end><Bubble>How does a component get its width?</Bubble></Message></MessageScrollerItem>
  <MessageScrollerItem id="m1"><Message><Bubble>Its parent supplies the bounds. A field fills its column and a button hugs its label.</Bubble></Message></MessageScrollerItem>
  <MessageScrollerItem id="m2" anchor><Message end><Bubble>How do I place fields side by side?</Bubble></Message></MessageScrollerItem>
  <MessageScrollerItem id="m3"><Message><Bubble>Place them in a Row and give each column a span.</Bubble></Message></MessageScrollerItem>
  <MessageScrollerItem id="m4" anchor><Message end><Bubble>What about a narrow view?</Bubble></Message></MessageScrollerItem>
  <MessageScrollerItem id="m5"><Message><Bubble>Use a stacking Row to move the fields onto separate lines.</Bubble></Message></MessageScrollerItem>
</MessageScroller>
```

### As a list

Expose the transcript as a named list of individual items.

```tsx
<MessageScroller list label="Review history" style={{ height: 160 }}>
  <MessageScrollerItem id="m0" anchor><Message end><Bubble>How does a component get its width?</Bubble></Message></MessageScrollerItem>
  <MessageScrollerItem id="m1"><Message><Bubble>Its parent supplies the bounds. A field fills its column and a button hugs its label.</Bubble></Message></MessageScrollerItem>
  <MessageScrollerItem id="m2" anchor><Message end><Bubble>How do I place fields side by side?</Bubble></Message></MessageScrollerItem>
  <MessageScrollerItem id="m3"><Message><Bubble>Place them in a Row and give each column a span.</Bubble></Message></MessageScrollerItem>
  <MessageScrollerItem id="m4" anchor><Message end><Bubble>What about a narrow view?</Bubble></Message></MessageScrollerItem>
  <MessageScrollerItem id="m5"><Message><Bubble>Use a stacking Row to move the fields onto separate lines.</Bubble></Message></MessageScrollerItem>
</MessageScroller>
```

## Do & Don't

### Bound the transcript

**Do** — Give the viewport a composition height.

```tsx
<MessageScroller style={{ height: 180 }}><Typography>Review complete.</Typography></MessageScroller>
```

**Don't** — An unbounded transcript can expand with every new row.

```tsx
<MessageScroller><Typography>Review complete.</Typography></MessageScroller>
```

### Choose turn boundaries

**Do** — Mark the start of a turn.

```tsx
<MessageScrollerItem id="answer"><Message><Bubble>Review complete.</Bubble></Message></MessageScrollerItem>
```

**Don't** — Anchoring an answer moves the question away.

```tsx
<MessageScrollerItem id="answer" anchor><Message><Bubble>Review complete.</Bubble></Message></MessageScrollerItem>
```

### Keep items direct

**Do** — Pass each item directly or inside an array or fragment.

```tsx
<MessageScroller style={{ height: 180 }}><MessageScrollerItem id="entry"><Message><Bubble>Review complete.</Bubble></Message></MessageScrollerItem></MessageScroller>
```

**Don't** — A layout wrapper hides the row from the scroller’s item order.

```tsx
<MessageScroller style={{ height: 180 }}><Column><MessageScrollerItem id="entry"><Message><Bubble>Review complete.</Bubble></Message></MessageScrollerItem></Column></MessageScroller>
```

## Scroll commands

A ref exposes `MessageScrollerHandle`. Each command returns whether the scroller accepted it.

- `scrollToStart()` moves to the oldest row.
- `scrollToEnd()` returns to the newest row and resumes following when enabled.
- `scrollToMessage(id, options)` goes to a stable row id. Call it before loading the first rows to open a permalink. The alignment options in `MessageScrollerScrollOptions` take precedence in the order `center`, `end`, `nearest`. Omitting them aligns the start. Set `animated` to glide when motion is enabled.

`MessageScrollerProps` includes callbacks for scrollable edges (`MessageScrollerScrollable`) and visible ids and current anchor (`MessageScrollerVisibility`). Visibility is sampled only while its callback is present.

## Accessibility

`MessageScroller` is a log named by `label`, and `streaming` marks it busy. A `MessageScrollerItem` can supply an `announcement` when a new row completes. History loaded above the reader stays quiet. Use `list` for list and list-item semantics. The overflowing viewport takes keyboard focus and the jump button returns focus to it. Reduce Motion makes scroll commands instant.

## Limits

Every row is mounted. Pass `MessageScrollerItemProps` to items directly inside the scroller, including arrays or fragments. Rows inside other components cannot participate in anchoring, history restoration or commands by id.

## Supported props

### MessageScrollerProps

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| children | ReactNode | no |  | The rows: `MessageScrollerItem` elements in transcript order, passed directly or through arrays and fragments. Any other node (an empty state, a typing line) renders in place. |
| label | string \| undefined | no | "Messages" | The transcript's accessible name. |
| follows | boolean \| undefined | no | false | Keep the end in view while content grows. Scrolling up by more than a rounding step away from the end pauses it; reaching the end, the jump button or `scrollToEnd()` resumes it. |
| streaming | boolean \| undefined | no | false | A turn's content is still arriving: marks the transcript busy so a screen reader waits for the finished row. |
| showJump | boolean \| undefined | no | false | Show the jump button while there are rows below the view. |
| jumpLabel | string \| undefined | no | "Scroll to end" | The jump button's accessible name. |
| opensAtAnchor | boolean \| undefined | no | false | Open at the last `anchor` row, with the end of the turn before it showing above. Falls back to the end when no row is an anchor or the last turn fits. Opening axis: `opensAtAnchor`, then `opensAtStart`; with neither the transcript opens at the end. |
| opensAtStart | boolean \| undefined | no | false | Open at the oldest loaded row. |
| flush | boolean \| undefined | no | false | No padding around the rows and no gap between them: the rows bring their own rhythm. |
| list | boolean \| undefined | no | false | A list whose rows are list items, instead of a live log. A list announces nothing by itself. |
| onReachStart | (() => void) \| undefined | no |  | The view is at the oldest loaded row: on arrival, once after opening when it opens there or the rows fit, and after a prepend that leaves it there. Guard re-entry while a load runs. |
| onScrollableChange | ((scrollable: MessageScrollerScrollable) => void) \| undefined | no |  | An edge gained or lost rows beyond it. |
| onVisibleChange | ((visible: MessageScrollerVisibility) => void) \| undefined | no |  | The rows in view or the current anchor changed. Position is sampled only while this is passed. |
| testID | string \| undefined | no |  | E2E hook forwarded to the root element. |
| style | LayoutStyle | no |  | Parent composition only: a bounded height, or a place in a bounded flex parent. |
| ref | React.Ref<MessageScrollerHandle> | no |  | A command handle exposing scrollToEnd, scrollToStart and scrollToMessage. |

### MessageScrollerItemProps

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| id | string | yes |  | The row's stable id, unique in its scroller: what `scrollToMessage`, prepending and `onVisibleChange` name it by. |
| anchor | boolean \| undefined | no | false | The row starts a turn. Appended, it settles near the top of the view with the end of the previous turn showing above it, and the reply grows into the room below. Flag the reader's own message; a row that should not move the view carries no flag. |
| announcement | string \| undefined | no |  | What a screen reader says when this row arrives, where the platform has no live log. Spoken once per value, never for rows present at opening or prepended above. |
| children | ReactNode | no |  | The row's content. |
| testID | string \| undefined | no |  | E2E hook forwarded to the row's root element. |
| style | LayoutStyle | no |  | Parent composition only. |

See [installation](https://canvas.nannier.com/ai/4.10.0/installation.md) for required peers and feature fallbacks.
