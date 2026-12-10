# Sources

Package: @nannier/canvas
Version: 4.10.0
Status: source-snapshot (not proof of an npm release)
Source SHA-256: 7a3a0d2dd55f253017103df5f49fbe32b5d647f942c9e6643720b9cc0fa93e59

Source: `src/molecules/sources/sources.md`
Human reference: https://canvas.nannier.com/components/sources

## Public imports

```tsx
import { Sources } from "@nannier/canvas";
```

The following examples are source excerpts. Supply application data and handlers; snippets using `tokens` read `const { tokens } = useTheme()` inside a component. Import React hooks from React. Intentional “Don't” examples illustrate unsupported patterns.

A counted disclosure under an assistant reply that opens onto the pages it cites.

## Usage

Add the sources after the reply finishes streaming. Each page opens in the system browser. Untitled pages show their host.

```tsx
<Sources defaultOpen items={[
  { href: "https://react.dev/reference/rsc/server-components", title: "Server Components" },
  { href: "https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/" },
]} />
```

## Variants

### Closed

Keep long conversations compact by starting with the list folded.

```tsx
<Sources items={[{ href: "https://react.dev/learn", title: "Quick Start" }]} />
```

### Without titles

```tsx
<Sources defaultOpen items={[
  { href: "https://react.dev/learn" },
  { href: "https://www.w3.org/WAI/" },
]} />
```

### With marks

Supply a leading mark for a page when you have one.

```tsx
<Sources defaultOpen items={[
  { href: "https://react.dev/learn", title: "Quick Start", mark: <Icon bookOpen decorative /> },
]} />
```

### Controlled

```tsx
<Stateful initial={false}>
  {(open, setOpen) => <Sources open={open} onOpenChange={setOpen}
    title="Quellen anzeigen" label="Quellen" items={[{ href: "https://de.react.dev" }]} />}
</Stateful>
```

### Disabled

```tsx
<Sources disabled items={[{ href: "https://react.dev" }, { href: "https://www.w3.org" }]} />
```

### Composed by hand

Compose Trace lines when the list also includes an in-app destination. Your navigation handler opens that route on a device.

```tsx
<Stateful initial={false}>
  {(reading, setReading) => (
    <Column cozy>
      <Trace label="Sources">
        <TraceLine icon="fileText" title="Sizing guide" href="#sizing" onPress={event => { event.preventDefault(); setReading(true); }} />
        <TraceLine external title="React" href="https://react.dev" />
      </Trace>
      {reading && <Typography small>The parent provides the bounds.</Typography>}
    </Column>
  )}
</Stateful>
```

## Do & Don't

### Count each page once

**Do** — Keep the first occurrence of each address before passing the list. Its length supplies the count.

```tsx
<Sources items={[{ href: "https://react.dev/learn", title: "Quick Start" }]} />
```

**Don't** — Pass duplicate citations from the model as separate pages.

```tsx
<Sources items={[{ href: "https://react.dev/learn" }, { href: "https://react.dev/learn" }]} />
```

### Group the reply's sources

**Do** — Place one list after the finished reply.

```tsx
<Column cozy>
  <Typography>React components can share state through their parent.</Typography>
  <Sources items={[{ href: "https://react.dev/learn/sharing-state-between-components" }]} />
</Column>
```

**Don't** — Put a separate count under every paragraph.

```tsx
<Column cozy>
  <Typography>Lift the state to the parent.</Typography>
  <Sources items={[{ href: "https://react.dev/learn" }]} />
  <Typography>Pass its value to both children.</Typography>
  <Sources items={[{ href: "https://react.dev/learn" }]} />
</Column>
```

### Keep the disclosure interactive

**Do** — Give readers the counted disclosure so they can open its links.

```tsx
<Sources items={[{ href: "https://react.dev/learn" }]} />
```

**Don't** — Draw the header with an icon and text alone.

```tsx
<Row snug><Icon globe decorative /><Typography small>Used 1 source</Typography></Row>
```

## Supported props

### SourcesProps

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| items | readonly SourcesItem[] | yes |  | The pages, de-duplicated by the app. An empty list renders nothing. |
| title | string \| undefined | no |  | Replaces the composed title ("Used 1 source", "Used 3 sources"). |
| label | string \| undefined | no | "Sources" | Names the list of links for assistive technology. |
| open | boolean \| undefined | no | false | Controlled open state of the list. |
| defaultOpen | boolean \| undefined | no | false | Initial open state when uncontrolled. |
| onOpenChange | ((open: boolean) => void) \| undefined | no |  | Called with the reader's choice when they open or fold the list. |
| disabled | boolean \| undefined | no | false | The line ignores input and is skipped by Tab; the list stays as it is. |
| onPressItem | ((index: number, event: GestureResponderEvent) => void) \| undefined | no |  | Called with the source's index and the press before its page opens. |
| accessibilityLabel | string \| undefined | no |  | Replaces the counted line's accessible name. |
| testID | string \| undefined | no |  | E2E hook forwarded to the counted line's root. |
| style | LayoutStyle | no |  | Composition within a parent only, never a restyle hook and never a width. |

See [installation](https://canvas.nannier.com/ai/4.10.0/installation.md) for required peers and feature fallbacks.
