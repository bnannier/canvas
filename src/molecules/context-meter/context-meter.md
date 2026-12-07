# ContextMeter

Show the share of the model’s context window the conversation uses. Open the meter to inspect token counts.

## Usage

```tsx
<ContextMeter
  used={10660}
  limit={128000}
  items={[
    { label: "Input", value: 8420 },
    { label: "Output", value: 2240 },
    { label: "Reasoning", value: 980, nested: true },
  ]}
/>
```

## Variants

### Nearly full

```tsx
<ContextMeter warning used={117760} limit={128000}>
  <Typography small muted>Start a new chat to make room for longer replies.</Typography>
</ContextMeter>
```

### Full

```tsx
<ContextMeter full used={128000} limit={128000} />
```

### Without a breakdown

```tsx
<ContextMeter used={480} limit={128000} />
```

### In the composer

```tsx
<Stateful initial="Compare the two approaches">
  {(draft, setDraft) => (
    <ChatComposer value={draft} onChangeText={setDraft} onSend={() => setDraft("")}
      onAttach={() => {}} tools={<ContextMeter used={10660} limit={128000} />} />
  )}
</Stateful>
```

### Custom format

```tsx
<ContextMeter used={10660} limit={128000} formatValue={(value) => String(value)} />
```

### Disabled

```tsx
<ContextMeter disabled used={10660} limit={128000} />
```

## Do & Don't

### Place the meter beside the draft

**Do** — Give the conversation one meter in its composer.

```tsx
<ChatComposer value="" onChangeText={() => {}} onSend={() => {}}
  tools={<ContextMeter used={10660} limit={128000} />} />
```

**Don't** — Repeat the same meter in each message.

```tsx
<Column>
  <Bubble>First reply<ContextMeter used={10660} limit={128000} /></Bubble>
  <Bubble>Second reply<ContextMeter used={10660} limit={128000} /></Bubble>
</Column>
```

### Name the warning

**Do** — Pass the warning when usage reaches your app’s threshold.

```tsx
<ContextMeter used={117760} limit={128000} warning={117760 / 128000 >= 0.9} />
```

**Don't** — Rely on color alone to convey a warning.

```tsx
<Button small destructive>92% context</Button>
```

### Keep the counts together

**Do** — Let the meter calculate the percentage for the button and its breakdown.

```tsx
<ContextMeter used={10660} limit={128000} />
```

**Don't** — Maintain the button label and progress value separately.

```tsx
<Column>
  <Button small outline>8% context</Button>
  <Progress small value={0.12} accessibilityLabel="Context used" />
</Column>
```

## Counting tokens

Add the input and output tokens of the latest completed step that reports usage. Input already includes the earlier conversation, and output already includes reasoning tokens. Summing across messages or adding reasoning a second time overstates usage. Keep the last reported counts while a reply streams. Supply the model’s context limit and choose when your app should warn or mark the window full.
