# Message

Package: @nannier/canvas
Version: 4.10.0
Status: source-snapshot (not proof of an npm release)
Source SHA-256: 7a3a0d2dd55f253017103df5f49fbe32b5d647f942c9e6643720b9cc0fa93e59

Source: `src/molecules/message/message.md`
Human reference: https://canvas.nannier.com/components/message

## Public imports

```tsx
import { Message, MessageGroup } from "@nannier/canvas";
```

The following examples are source excerpts. Supply application data and handlers; snippets using `tokens` read `const { tokens } = useTheme()` inside a component. Import React hooks from React. Intentional “Don't” examples illustrate unsupported patterns.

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

## Supported props

### MessageProps

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| children | ReactNode | no |  | The turn's body: a Bubble, a Markdown reply, attachments, any content, stacked in order. A string or number renders in the row's own body text. |
| end | boolean \| undefined | no | false | The reader's own side: the row reverses, so the avatar, the author line, the body and the footer line up at the end. A Bubble inside follows it and needs no `end`. |
| avatar | ReactNode | no |  | The sender's picture, normally `<Avatar account />`. It sits beside the body on the sender's side. |
| indent | boolean \| undefined | no | false | Keeps the avatar's gutter on a row that shows no avatar, so the rows of a run line up when only one of them shows the picture. Ignored with `compact`. |
| compact | boolean \| undefined | no | false | No gutter: the avatar rides the author line. The density a narrow thread uses. |
| author | string \| undefined | no |  | The sender's name, on the line above the body. It is also how a screen reader learns who spoke. |
| meta | string \| undefined | no |  | Muted text after the author: a provider, a model, a time. |
| description | string \| undefined | no |  | The muted line under the body: a time, a read receipt, a delivery state. With `error` it says what failed; with `streaming` it is the typing text ("Oliver is typing…"). |
| footer | ReactNode | no |  | Content under the body on the sender's side: retry and rating controls. It follows the Copy action when there is one. |
| copyValue | string \| undefined | no |  | The text a Copy action writes. Passing it adds a Copy button at the start of the footer line; it reads "Copied" or "Copy failed" for two seconds after a press and is disabled while the row is `streaming`. |
| onCopy | ((text: string, event: GestureResponderEvent) => void) \| undefined | no |  | Called with the text when Copy is pressed, before the kit writes it to the clipboard. An app with its own clipboard writes it here. |
| error | boolean \| undefined | no | false | The turn failed: `description` takes the destructive ink and is announced politely. |
| streaming | boolean \| undefined | no | false | The turn's content is still arriving: the row shows the typing dots beside `description`, or beside "Responding…" when there is none, and reports itself busy. Clear it when the reply is complete. A row may be `streaming` with no body yet. |
| accessibilityLabel | string \| undefined | no |  | Names the turn for a screen reader when it shows no `author`, for example "You said". The row then takes the group role with this name. |
| testID | string \| undefined | no |  | E2E hook forwarded to the root element. |
| style | LayoutStyle | no |  | Composition within a parent only, never a restyle hook and never a width: the parent layout container provides the bounds. |

### MessageGroupProps

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| children | ReactNode | no |  | Consecutive Message rows from one sender. Start a new group when the sender changes. |
| accessibilityLabel | string \| undefined | no |  | Names the run once for a screen reader (for example "Oliver"); the group then takes the group role. |
| testID | string \| undefined | no |  | E2E hook forwarded to the root element. |
| style | LayoutStyle | no |  | Composition within a parent only, never a restyle hook and never a width. |

See [installation](https://canvas.nannier.com/ai/4.10.0/installation.md) for required peers and feature fallbacks.
