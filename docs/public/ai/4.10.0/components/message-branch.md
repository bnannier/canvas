# MessageBranch

Package: @nannier/canvas
Version: 4.10.0
Status: source-snapshot (not proof of an npm release)
Source SHA-256: 7a3a0d2dd55f253017103df5f49fbe32b5d647f942c9e6643720b9cc0fa93e59

Source: `src/molecules/message-branch/message-branch.md`
Human reference: https://canvas.nannier.com/components/message-branch

## Public imports

```tsx
import { MessageBranch } from "@nannier/canvas";
```

The following examples are source excerpts. Supply application data and handlers; snippets using `tokens` read `const { tokens } = useTheme()` inside a component. Import React hooks from React. Intentional “Don't” examples illustrate unsupported patterns.

Several versions of one message, one shown at a time, with Previous and Next and a count.

Your app keeps the versions. Save the current reply before regenerating so the reader can return to it. Use Checkpoint to remove later turns from the conversation.

## Usage

```tsx
<MessageBranch defaultValue={2}>
  <Message key="r1">Cache the response for five minutes.</Message>
  <Message key="r2">Memoise the selector so it runs once per change.</Message>
  <Message key="r3">Move the query to the server and stream the rows.</Message>
</MessageBranch>
```

## Variants

### Loop

```tsx
<MessageBranch loop>{["Cache the response.", "Memoise the selector.", "Stream the rows."]}</MessageBranch>
```

### Edited prompt

```tsx
<Message end accessibilityLabel="You said">
  <MessageBranch defaultValue={1}>
    <Bubble>Make it shorter.</Bubble>
    <Bubble>Make it shorter and friendlier.</Bubble>
  </MessageBranch>
</Message>
```

### Controlled with copy

```tsx
<Stateful initial={0}>
  {(shown, setShown) => (
    <Message author="Assistant" copyValue={["Cache the response.", "Stream the rows."][shown]}>
      <MessageBranch value={shown} onValueChange={setShown}>{["Cache the response.", "Stream the rows."]}</MessageBranch>
    </Message>
  )}
</Stateful>
```

### Regenerate

```tsx
<Stateful initial={["Start with a sketch."]}>
  {(replies, setReplies) => (
    <Column snug>
      <MessageBranch key={replies.length} defaultValue={replies.length - 1}>
        {replies.map((text, index) => <Message key={index}>{text}</Message>)}
      </MessageBranch>
      <Button small outline onPress={() => setReplies([...replies, replies.length % 2 ? "Outline the main flows." : "Sketch one screen at a time."])}>Regenerate</Button>
    </Column>
  )}
</Stateful>
```

### Translated

```tsx
<MessageBranch selectorLabel="Versiones" previousLabel="Versión anterior" nextLabel="Versión siguiente"
  formatCount={(position, count) => position + " de " + count}>
  {["Empieza con un boceto.", "Dibuja la primera pantalla."]}
</MessageBranch>
```

### Disabled

```tsx
<MessageBranch disabled>{["Cache the response.", "Memoise the selector.", "Stream the rows."]}</MessageBranch>
```

## Do & Don't

### Keep versions together

**Do** — Group complete alternatives for the same message.

```tsx
<MessageBranch><Message>Cache the response.</Message><Message>Stream the rows.</Message></MessageBranch>
```

**Don't** — Put page navigation under a single reply.

```tsx
<Column snug><Message>Cache the response.</Message><Pagination compact total={2} /></Column>
```

### Restore a conversation

**Do** — Give a restore action its own checkpoint.

```tsx
<Checkpoint title="Query updated" onRestore={() => {}} />
```

**Don't** — Treat later turns as alternative versions of one reply.

```tsx
<MessageBranch><Message>Query updated.</Message><Message>Tests added.</Message></MessageBranch>
```

## Working with versions

A list supplies one version per item. A fragment holds a whole version together. Key each version by its stable ID so its local state follows it. A version mounts when first shown and keeps its state when hidden.

Use `value`, `defaultValue`, and `onValueChange` for the zero-based index. Appending a version preserves the displayed index. To open on a regenerated reply, key the branch by the newest reply's ID and pass its index as `defaultValue`. In a Chat message, put the branch in the message's `body` and keep the streaming reply visible.

## Supported props

### MessageBranchProps

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| children | ReactNode | no |  | Versions, oldest first. Each child or fragment is one version. Give elements stable keys. |
| value | number \| undefined | no |  | Controlled index, starting at zero. |
| defaultValue | number \| undefined | no | 0 | Initial uncontrolled index. |
| onValueChange | ((value: number) => void) \| undefined | no |  | Reports the zero-based index when the reader changes versions. |
| loop | boolean \| undefined | no | false | Wrap around at either end. |
| disabled | boolean \| undefined | no | false | Disable both arrows. |
| end | boolean \| undefined | no | false | Align at the end outside a Message. Inside a Message the row supplies its side. |
| selectorLabel | string \| undefined | no | "Versions" | Accessible name of the group. |
| previousLabel | string \| undefined | no | "Previous version" | Accessible name of the preceding version action. |
| nextLabel | string \| undefined | no | "Next version" | Accessible name of the following version action. |
| formatCount | ((position: number, count: number) => string) \| undefined | no |  | Format the one-based position and total for display and announcement. |
| testID | string \| undefined | no |  | E2E hook forwarded to the root. |
| style | LayoutStyle | no |  | Composition within the parent layout. |

See [installation](https://canvas.nannier.com/ai/4.10.0/installation.md) for required peers and feature fallbacks.
