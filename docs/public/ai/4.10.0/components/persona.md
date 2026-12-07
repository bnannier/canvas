# Persona

Package: @nannier/canvas
Version: 4.10.0
Status: source-snapshot (not proof of an npm release)
Source SHA-256: 2a223f8415177259eda0754778d80737f7039c9a6453636a2de004221ba3f51a

Source: `src/atoms/persona/persona.md`
Human reference: https://canvas.nannier.com/components/persona

## Public imports

```tsx
import { Persona } from "@nannier/canvas";
```

The following examples are source excerpts. Supply application data and handlers; snippets using `tokens` read `const { tokens } = useTheme()` inside a component. Import React hooks from React. Intentional “Don't” examples illustrate unsupported patterns.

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

## Supported props

### PersonaProps

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| listening | boolean \| undefined | no | false | The assistant hears the user. Rings travel inward. |
| thinking | boolean \| undefined | no | false | The assistant is preparing a reply. Sparks turn inside the orb. |
| speaking | boolean \| undefined | no | false | A reply is streaming or audio is playing. |
| asleep | boolean \| undefined | no | false | The session is paused. Wins over speaking, thinking and listening, in that order. |
| small | boolean \| undefined | no | false | 32 points, for an avatar gutter. |
| large | boolean \| undefined | no | false | 128 points. Wins over small. The default is 64. |
| children | ReactNode | no |  | A visible status caption and polite live region. |
| stacked | boolean \| undefined | no | false | Centers the caption below the orb. |
| decorative | boolean \| undefined | no | false | Hides a bare orb from assistive technology. |
| accessibilityLabel | string \| undefined | no |  | Localized name for a bare orb. Defaults to the current state. |
| style | LayoutStyle | no |  |  |
| testID | string \| undefined | no |  |  |

See [installation](https://canvas.nannier.com/ai/4.10.0/installation.md) for required peers and feature fallbacks.
