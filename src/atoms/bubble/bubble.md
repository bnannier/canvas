# Bubble

The coloured box around one piece of chat text, on the side of whoever said it.

Place bubbles in a column with a definite width. A framed bubble can occupy up to 80 percent of that width. Use `end` for the reader's messages. Each side follows the writing direction. Inside a `Message`, set `end` on the row. Its bubbles inherit that side.

## Usage

```tsx
<Column snug>
  <Bubble>Did the build pass?</Bubble>
  <Bubble end>Yes, in 42 seconds.</Bubble>
</Column>
```

## Variants

### Reference preview

A short conversation with a run from one sender and reactions on the last bubble.

```tsx
<Container sm>
  <Column apart>
    <Bubble end>Hey there! what's up?</Bubble>
    <BubbleGroup accessibilityLabel="Assistant">
      <Bubble>Hey! Want to see chat bubbles?</Bubble>
      <Bubble reactions="👍" reactionsLabel="One thumbs up">I can group messages, switch sides, and keep the conversation going.</Bubble>
    </BubbleGroup>
    <Bubble end>Sure. Hit me with your best demo.</Bubble>
    <Bubble reactions="👍 🔥 👀 +2" reactionsLabel="Thumbs up, fire, eyes and two more">Yes. This thread demonstrates its own layout as the conversation grows.</Bubble>
  </Column>
</Container>
```

### Intents

Keep a consistent look for each sender. Reserve destructive ink for a failed send or an error.

```tsx
<BubbleGroup>
  <Bubble>Reply</Bubble>
  <Bubble end>Your message</Bubble>
  <Bubble primary>Accent</Bubble>
  <Bubble secondary>Neutral</Bubble>
  <Bubble outline>Outlined</Bubble>
  <Bubble destructive>Failed to send</Bubble>
  <Bubble ghost>Unframed</Bubble>
</BubbleGroup>
```

### Ghost

Use the whole row for a long reply or formatted content.

```tsx
<Bubble ghost>
  <Markdown>{`**Build complete.** All three checks passed.\n\n- Types\n- Tests\n- Lint`}</Markdown>
</Bubble>
```

### Group

A group spaces consecutive messages eight points apart. Each bubble chooses its own side.

```tsx
<BubbleGroup accessibilityLabel="Oliver said">
  <Bubble>I pushed the fix.</Bubble>
  <Bubble>Can you review it today?</Bubble>
</BubbleGroup>
```

### Reactions

Put a badge or another control in the reactions slot. Bubble owns the overlap and reserves room for the next message.

```tsx
<BubbleGroup>
  <Bubble reactions={<Badge>👍 2</Badge>} reactionsLabel="Two thumbs up">I pushed the fix.</Bubble>
  <Bubble end reactionsTop reactionsStart reactions={<Badge>🎉</Badge>} reactionsLabel="One celebration">The tests passed.</Bubble>
</BubbleGroup>
```

### Suggested replies

Offer two to four short choices. A bubble with a press handler becomes a button.

```tsx
<Stateful initial="">
  {(answer, setAnswer) => (
    <BubbleGroup>
      <Bubble>Can I rename the button?</Bubble>
      <Bubble end outline onPress={() => setAnswer("Yes, rename it")}>Yes, rename it</Bubble>
      <Bubble end outline onPress={() => setAnswer("Keep the old name")}>Keep the old name</Bubble>
      <Bubble end outline disabled onPress={() => setAnswer("Rename all of them")}>Rename all of them</Bubble>
      {answer && <Bubble>{`Selected: ${answer}`}</Bubble>}
    </BubbleGroup>
  )}
</Stateful>
```

### Link

Supply an in-app navigation handler with an internal destination. Use `external` for links that open in the browser.

```tsx
<Stateful initial={false}>
  {(opened, setOpened) => (
    <BubbleGroup>
      <Bubble outline href="/components/container" onPress={(event) => { event.preventDefault(); setOpened(true); }}>Read the sizing guide</Bubble>
      {opened && <Bubble>Components take their width from their parent.</Bubble>}
      <Bubble outline external href="https://react.dev">Open React documentation</Bubble>
    </BubbleGroup>
  )}
</Stateful>
```

### Show more

Keep the disclosure state with the app. The bubble stays static while its child button toggles the text.

```tsx
<Stateful initial={false}>
  {(open, setOpen) => (
    <Bubble>
      {open ? "The build completed. All tests passed and a preview is ready for review." : "The build completed."}
      <Button link small onPress={() => setOpen(!open)}>{open ? "Show less" : "Show more"}</Button>
    </Bubble>
  )}
</Stateful>
```

### Read receipt

A receipt can name the time in its tooltip.

```tsx
<Bubble end reactions={<Tooltip trigger="Read" label="Read at 10:42" />}>I sent the invitation.</Bubble>
```

### Error details

Put the explanation behind a named trigger on the bubble's edge.

```tsx
<Bubble destructive reactions={<Popover trigger="Details" accessibilityLabel="Show error details" title="Build failed" description="Exit code 1. The configuration file is missing." />}>
  Failed to run the command.
</Bubble>
```

### Wide content

A long word wraps. Content with its own horizontal scroll area, such as a code block, scrolls inside the frame.

```tsx
<Bubble>
  <CodeBlock compact code="const result = await client.conversations.messages.list({ conversationId, includeAttachments: true });" />
</Bubble>
```

## Do & Don't

### Reactions

**Do** — Pass a badge in the reactions slot to keep it attached as the message wraps.

```tsx
<Bubble reactions={<Badge>👍 2</Badge>} reactionsLabel="Two thumbs up">Looks good.</Bubble>
```

**Don't** — Place a reaction beside the next message where its owner is ambiguous.

```tsx
<Column snug><Bubble>Looks good.</Bubble><Badge>👍 2</Badge><Bubble>I'll ship it.</Bubble></Column>
```

### Sender

**Do** — Name the sender of a run and keep its messages on the same side.

```tsx
<BubbleGroup accessibilityLabel="Sam said"><Bubble>Tests passed.</Bubble><Bubble>Ready for review.</Bubble></BubbleGroup>
```

**Don't** — Switch side and colour midway through one person's reply.

```tsx
<BubbleGroup><Bubble>Tests passed.</Bubble><Bubble end primary>Ready for review.</Bubble></BubbleGroup>
```

### Press targets

**Do** — Give each suggested reply one clearly named press target.

```tsx
<Stateful initial={false}>
  {(sent, setSent) => <Bubble end outline onPress={() => setSent(true)}>{sent ? "Confirmed" : "Confirm"}</Bubble>}
</Stateful>
```

**Don't** — Put another button inside a pressable bubble. Competing actions leave the reader guessing which one a tap will activate.

```tsx
<Bubble end outline>Choose between two actions</Bubble>
```

## Accessibility

Name the sender in text or on the group. A static bubble exposes its selectable text. Tab reaches enabled buttons and links. Enter follows a link and Enter or Space activates a button. An external link announces that it opens in the browser. Use `reactionsLabel` to give emoji a single accessible name. Give interactive reactions their own names and omit the group label.
