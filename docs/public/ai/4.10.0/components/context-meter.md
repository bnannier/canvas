# ContextMeter

Package: @nannier/canvas
Version: 4.10.0
Status: source-snapshot (not proof of an npm release)
Source SHA-256: 7a3a0d2dd55f253017103df5f49fbe32b5d647f942c9e6643720b9cc0fa93e59

Source: `src/molecules/context-meter/context-meter.md`
Human reference: https://canvas.nannier.com/components/context-meter

## Public imports

```tsx
import { ContextMeter } from "@nannier/canvas";
```

The following examples are source excerpts. Supply application data and handlers; snippets using `tokens` read `const { tokens } = useTheme()` inside a component. Import React hooks from React. Intentional “Don't” examples illustrate unsupported patterns.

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

## Supported props

### ContextMeterProps

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| used | number | yes |  | Tokens in the window now: the input plus the output of the latest step that reported usage. |
| limit | number | yes |  | The window's size in tokens, for the model in use. |
| items | readonly ContextMeterItem[] \| undefined | no |  | The breakdown rows, in order. Without them the card shows the bar alone. |
| children | ReactNode | no |  | Content under the rows: a sentence of advice, a Button that starts a new chat. |
| formatValue | ((value: number) => string) \| undefined | no |  | How a count is written. |
| warning | boolean \| undefined | no | false | The window is nearly full: a warning glyph on the control, the warning tone on the bar. |
| full | boolean \| undefined | no | false | The window is full: the destructive control, the destructive tone on the bar. |
| open | boolean \| undefined | no | false | Controlled open state of the card. |
| defaultOpen | boolean \| undefined | no | false | Initial open state when uncontrolled. |
| onOpenChange | ((open: boolean) => void) \| undefined | no |  | Called when the reader, the pointer or the focus opens or closes the card. |
| disabled | boolean \| undefined | no | false | The control ignores input, is skipped by Tab and opens no card. |
| accessibilityLabel | string \| undefined | no |  | Replaces the control's composed accessible name ("8% context"). |
| testID | string \| undefined | no |  | E2E hook forwarded to the root. |
| style | LayoutStyle | no |  | Composition within a parent only, never a restyle hook and never a width. |

See [installation](https://canvas.nannier.com/ai/4.10.0/installation.md) for required peers and feature fallbacks.
