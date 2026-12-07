# Persona

An assistant’s presence, drawn in the active palette. It breathes while idle, draws rings inward while listening, and dims when the session sleeps. Reduced Motion gives each state a distinct still drawing.

## Usage

```tsx
<Persona />
```

## Variants

### Listening

```tsx
<Persona listening />
```

### Thinking

```tsx
<Persona thinking />
```

### Speaking

```tsx
<Persona speaking />
```

### Asleep

```tsx
<Persona asleep />
```

### Small

```tsx
<Persona small />
```

### Large

```tsx
<Persona large />
```

### With caption

Use the caption as a polite live region. On devices without live-region announcements the reader can navigate to it.

```tsx
<Persona listening>Listening</Persona>
```

### Stacked

```tsx
<Persona large thinking stacked>Preparing a reply</Persona>
```

### Decorative in a message

Use a decorative orb when the surrounding text already identifies the state.

```tsx
<ChatThread label="Trip planning" style={{ height: 180 }} messages={[
  { id: "request", role: "user", content: "What should I pack?" },
  { id: "reply", role: "assistant", author: "Travel assistant", content: "Checking the forecast…", providerIcon: <Persona small decorative thinking /> },
]} />
```

### Follows a chat status

Pass the status from the conversation. A submitted prompt starts the thinking state. Text streaming from the assistant starts the speaking state.

```tsx
<Stateful initial="submitted">
  {(status, setStatus) => (
    <Column snug>
      <Persona thinking={status === "submitted"} speaking={status === "streaming"} />
      <Button small outline onPress={() => setStatus(status === "submitted" ? "streaming" : "submitted")}>Change status</Button>
    </Column>
  )}
</Stateful>
```

## Do & Don't

### The newest reply

**Do** — Keep one live Persona beside the newest reply. A static Avatar identifies the assistant beside earlier messages.

```tsx
<Column snug>
  <Avatar small name="Assistant" />
  <Persona small speaking />
</Column>
```

**Don't** — Animating every past reply makes it harder to locate the active one.

```tsx
<Column snug>
  <Persona small speaking />
  <Persona small speaking />
</Column>
```

### Captions

**Do** — Give Persona the caption so its live region can announce a change.

```tsx
<Persona listening>Listening</Persona>
```

**Don't** — A separate label loses the live region and can repeat the drawing’s spoken name.

```tsx
<Row snug alignCenter>
  <Persona listening />
  <Typography>Listening</Typography>
</Row>
```
