# Message

One conversation turn on its sender's side, with a picture, a name, the body, and a line for time and actions.

## Usage

```tsx
<Column cozy>
  <Message avatar={<Avatar account name="Oliver" />} author="Oliver"><Bubble>Can you review the change?</Bubble></Message>
  <Message end accessibilityLabel="You said"><Bubble>Yes, after lunch.</Bubble></Message>
</Column>
```

## Variants

### Reference preview

The avatar sits at the bottom of a turn. A delivery receipt sits underneath the bubble.

```tsx
<Container sm>
  <Column loose>
    <Message end avatar={<Avatar account name="You" />}><Bubble>Deploying to prod real quick.</Bubble></Message>
    <Message avatar={<Avatar account name="Oliver" />}><Bubble>It's 4:55 PM. On a Friday.</Bubble></Message>
    <Message end avatar={<Avatar account name="You" />} description="Delivered"><Bubble>It's a one-line change.</Bubble></Message>
    <Message avatar={<Avatar account name="Oliver" />}>
      <BubbleGroup><Bubble>It's always a one-line change 😭.</Bubble><Bubble reactions="👍" reactionsLabel="One thumbs up">Alright, let me take a look.</Bubble></BubbleGroup>
    </Message>
    <Message streaming description="Oliver is typing..." />
  </Column>
</Container>
```

### Sides

```tsx
<Column cozy>
  <Message author="Olivia"><Bubble>Which branch is ready?</Bubble></Message>
  <Message end author="You"><Bubble>The preview branch.</Bubble></Message>
</Column>
```

### Markdown reply

A formatted reply fills the available content column.

```tsx
<Stateful initial={false}>
  {(saved, setSaved) => <Message author="Assistant" footer={<Button ghost small onPress={() => setSaved(!saved)}>{saved ? "Saved" : "Save"}</Button>}>
    <Markdown>{`**Build results**\n\n| Check | Result |\n| --- | --- |\n| Types | Passed |\n\nRun the checks locally:\n\n\x60\x60\x60sh\nbun test\n\x60\x60\x60`}</Markdown>
  </Message>}
</Stateful>
```

### Group

Start a new group when the sender changes. Keep the avatar gutter on the earlier rows with `indent`.

```tsx
<MessageGroup accessibilityLabel="Oliver">
  <Message indent><Bubble>I pushed the fix.</Bubble></Message>
  <Message avatar={<Avatar account name="Oliver" />}><Bubble>Can you review it?</Bubble></Message>
</MessageGroup>
```

### Compact

```tsx
<Message compact author="Assistant" meta="Claude" avatar={<Avatar tiny name="Assistant" />}>
  <Bubble>The preview is ready.</Bubble>
</Message>
```

### Status line

```tsx
<MessageGroup accessibilityLabel="You said">
  <Message end description="Read"><Bubble>The build passed.</Bubble></Message>
  <Message end description="Delivered"><Bubble>Can you review it?</Bubble></Message>
</MessageGroup>
```

### Failed send

```tsx
<Stateful initial={false}>
  {(sent, setSent) => <Message end accessibilityLabel="You said" error={!sent} description={sent ? "Delivered" : "Not delivered"}
    footer={!sent && <Button small ghost onPress={() => setSent(true)}>Retry</Button>}>
    <Bubble destructive={!sent}>Deploy the preview</Bubble>
  </Message>}
</Stateful>
```

### Typing

A streaming row can hold a partial reply or just a typing line. Copy becomes available when streaming ends.

```tsx
<Column cozy>
  <Message author="Assistant" streaming description="Assistant is typing…" copyValue="Checking the build.">Checking the build.</Message>
  <Message accessibilityLabel="Assistant" streaming />
</Column>
```

### Actions

```tsx
<Stateful initial="">
  {(rating, setRating) => <Message author="Assistant" copyValue="The build passed." footer={<Row snug>
    <Chip selectable selected={rating === "good"} onSelectedChange={on => setRating(on ? "good" : "")}>Good</Chip>
    <Chip selectable selected={rating === "bad"} onSelectedChange={on => setRating(on ? "bad" : "")}>Bad</Chip>
    <Button small ghost onPress={() => setRating("retried")}>Retry</Button>
  </Row>}>
    {rating === "retried" ? "The build passed again." : "The build passed."}
  </Message>}
</Stateful>
```

### Attachments

Place the sender's files after the message text.

```tsx
<Message end accessibilityLabel="You said">
  <Bubble>Here are the source files.</Bubble>
  <AttachmentGroup tiny wraps end><Attachment name="report.pdf" /><Attachment name="notes.txt" /></AttachmentGroup>
</Message>
```

## Do & Don't

### Side

**Do** — Set the side once on the turn.

```tsx
<Message end author="You"><Bubble>Ready.</Bubble></Message>
```

**Don't** — Set the side on a child bubble. Its enclosing row supplies the side.

```tsx
<Message author="You"><Bubble end>Ready.</Bubble></Message>
```

### Sender

**Do** — Give the row an accessible sender when the name is hidden.

```tsx
<Message end accessibilityLabel="You said"><Bubble>Thanks.</Bubble></Message>
```

**Don't** — Rely on alignment alone to identify who spoke.

```tsx
<Message end><Bubble>Thanks.</Bubble></Message>
```

### Group alignment

**Do** — Reserve the gutter with indent when a run shares one picture.

```tsx
<MessageGroup accessibilityLabel="Oliver"><Message indent>One more thing.</Message><Message avatar={<Avatar account name="Oliver" />}>I added a test.</Message></MessageGroup>
```

**Don't** — Insert a placeholder avatar. An empty identity adds noise to the conversation.

```tsx
<Message avatar={<Avatar account />} author="Oliver">One more thing.</Message>
```

### Author line

**Do** — Put the name on the row that owns it.

```tsx
<Message author="Oliver" meta="10:41">I pushed the fix.</Message>
```

**Don't** — Put the author in a separate message.

```tsx
<MessageGroup><Message>Oliver</Message><Message>I pushed the fix.</Message></MessageGroup>
```

## Accessibility

Show `author`, or pass `accessibilityLabel` on the row or once on the group. Tab reaches controls in reading order. Copy keeps focus and displays its result for two seconds. A streaming row exposes a named busy progress bar, and an error announces its description politely. The typing dots hold still with Reduce Motion enabled.
