# EnvironmentVariables

Package: @nannier/canvas
Version: 4.10.0
Status: source-snapshot (not proof of an npm release)
Source SHA-256: 7a3a0d2dd55f253017103df5f49fbe32b5d647f942c9e6643720b9cc0fa93e59

Source: `src/molecules/environment-variables/environment-variables.md`
Human reference: https://canvas.nannier.com/components/environment-variables

## Public imports

```tsx
import { EnvironmentVariables } from "@nannier/canvas";
```

The following examples are source excerpts. Supply application data and handlers; snippets using `tokens` read `const { tokens } = useTheme()` inside a component. Import React hooks from React. Intentional “Don't” examples illustrate unsupported patterns.

Hand over project settings in a card. One switch reveals the values together, and each optional copy button works while its value is hidden.

## Usage

```tsx
<EnvironmentVariables copy items={[
  { name: "OPENAI_API_KEY", value: "Example key for local development", required: true },
  { name: "DATABASE_URL", value: "postgres://localhost:5432/studio", required: true },
  { name: "DEBUG", value: "true" },
]} />
```

## Variants

### Shown

Start with public development settings visible.

```tsx
<EnvironmentVariables title="Development" defaultShowValues items={[
  { name: "NODE_ENV", value: "development" }, { name: "PORT", value: "3000" },
  { name: "LOG_LEVEL", value: "debug" }, { name: "NEXT_PUBLIC_API_URL", value: "http://localhost:3000/api" },
]} />
```

### Copy formats

Copy the value, a variable name or a shell export. The name of each copy button describes its action.

```tsx
<Stateful initial="">
  {(last, setLast) => <Column snug>
    <EnvironmentVariables copy title="Value" items={[{ name: "PORT", value: "3000" }]} onCopy={setLast} />
    <EnvironmentVariables copy copiesName title="Name" items={[{ name: "LOG_LEVEL", value: "debug" }]} onCopy={setLast} />
    <EnvironmentVariables copy copiesExport title="Shell export" items={[{ name: "NODE_ENV", value: "development" }]} onCopy={setLast} />
    <Typography small>{last ? "Copied " + last : "Choose a copy button"}</Typography>
  </Column>}
</Stateful>
```

### Required

Mark settings the service needs to start.

```tsx
<EnvironmentVariables items={[{ name: "UPLOAD_BUCKET", value: "studio-uploads", required: true },
  { name: "UPLOAD_REGION", value: "local" }]} />
```

### Controlled

This example returns its controlled reveal state to false after five seconds. Hiding early cancels the timer.

```tsx
<Stateful initial={false} resetAfter={5000}>
  {(shown, setShown) => <EnvironmentVariables title="Production" showValues={shown} onShowValuesChange={setShown}
    items={[{ name: "RELEASE_CHANNEL", value: "stable", required: true }]} />}
</Stateful>
```

### Placeholder values

Keep credentials on the server. The client receives only the placeholder.

```tsx
<EnvironmentVariables items={[{ name: "SIGNING_KEY", value: "Set on the server", required: true }]} />
```

## Do & Don't

### Choose what reaches the client

**Do** — Send a placeholder for credentials the reader must never receive.

```tsx
<EnvironmentVariables items={[{ name: "PAYMENT_TOKEN", value: "Set on the server" }]} />
```

**Don't** — Treat masking as access control. Values passed to the card are in app memory.

```tsx
<EnvironmentVariables items={[{ name: "PAYMENT_TOKEN", value: "Example of a client-visible token" }]} />
```

### Hand over a file

**Do** — Use CodeBlock for a whole environment file.

```tsx
<CodeBlock copy code={"PORT=3000\nDEBUG=true"} />
```

**Don't** — Put a file into a single variable row.

```tsx
<EnvironmentVariables items={[{ name: ".env", value: "PORT=3000\nDEBUG=true" }]} />
```

### Group settings

**Do** — Pass each variable as an item.

```tsx
<EnvironmentVariables items={[{ name: "REGION", value: "west", required: true }]} />
```

**Don't** — Assemble rows by hand and omit the reveal state.

```tsx
<Row><Typography small>REGION</Typography><Badge secondary>Required</Badge><Typography small>west</Typography></Row>
```

## Accessibility

The heading names the list. Each masked value reads “Hidden”. Toggling the switch updates every value silently. Tab moves from the switch to each copy button. Space or Enter activates the focused control. Use the label props to translate the interface and each item’s copy action.

## Supported props

### EnvironmentVariablesProps

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| items | readonly EnvironmentVariablesItem[] | yes |  | The variables, one row each, in order. |
| title | string \| undefined | no | "Environment variables" | The card's heading. Default "Environment variables". Also names the list of rows. |
| showValues | boolean \| undefined | no | false | Whether every value is shown. Omit for uncontrolled use. |
| defaultShowValues | boolean \| undefined | no | false | Whether values start shown, uncontrolled. Default false. |
| onShowValuesChange | ((show: boolean) => void) \| undefined | no |  | Called with true when values are shown and false when hidden, in both modes. |
| copy | boolean \| undefined | no | false | Draws a copy button on every row. Off by default. |
| copiesExport | boolean \| undefined | no | false | Copies a shell line, export NAME='value', with single quotes in the value escaped. |
| copiesName | boolean \| undefined | no | false | Copies the variable's name. |
| onCopy | ((text: string, event: GestureResponderEvent) => void) \| undefined | no |  | Called with the copied text when a copy button is pressed, before the clipboard write. |
| showValuesLabel | string \| undefined | no | "Show values" | The switch's label. Default "Show values". |
| requiredLabel | string \| undefined | no | "Required" | The badge on a required row. Default "Required". |
| maskedLabel | string \| undefined | no | "Hidden" | What a screen reader hears for a masked value. Default "Hidden". |
| testID | string \| undefined | no |  | E2E hook forwarded to the root element. |
| style | LayoutStyle | no |  | Composition within a parent only, never a restyle hook and never a width: the parent layout container provides the bounds. |

See [installation](https://canvas.nannier.com/ai/4.10.0/installation.md) for required peers and feature fallbacks.
