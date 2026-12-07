# MessageBranch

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
