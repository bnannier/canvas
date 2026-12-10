# InlineCitation

Package: @nannier/canvas
Version: 4.10.0
Status: source-snapshot (not proof of an npm release)
Source SHA-256: 7a3a0d2dd55f253017103df5f49fbe32b5d647f942c9e6643720b9cc0fa93e59

Source: `src/molecules/inline-citation/inline-citation.md`
Human reference: https://canvas.nannier.com/components/inline-citation

## Public imports

```tsx
import { InlineCitation } from "@nannier/canvas";
```

The following examples are source excerpts. Supply application data and handlers; snippets using `tokens` read `const { tokens } = useTheme()` inside a component. Import React hooks from React. Intentional “Don't” examples illustrate unsupported patterns.

A source chip beside a claim that shows readers where it came from.

## Usage

Where a pointer can hover, the chip links to the page and previews it on hover or keyboard focus. Elsewhere a press opens a card with the link inside. Escape closes the card.

```tsx
<InlineCitation href="https://react.dev/reference/rsc/server-components"
  title="Server Components" description="Components that render ahead of time, before bundling." />
```

## Variants

### After a paragraph

```tsx
<Column snug>
  <Typography>Server Components render ahead of time.</Typography>
  <Row wrap snug>
    <InlineCitation href="https://react.dev/reference/rsc/server-components" title="Server Components" />
    <InlineCitation href="https://nextjs.org/docs/app/getting-started/server-and-client-components" title="Server and Client Components" />
  </Row>
</Column>
```

### With a mark

```tsx
<InlineCitation href="https://react.dev/learn" title="Quick Start" mark={<Icon bookOpen decorative />} />
```

### Without a description

```tsx
<InlineCitation href="https://react.dev/learn" title="Quick Start" />
```

### Controlled

```tsx
<Stateful initial={false}>
  {(open, setOpen) => <InlineCitation href="https://react.dev" title="React" open={open} onOpenChange={setOpen} />}
</Stateful>
```

### Disabled

```tsx
<InlineCitation disabled href="https://react.dev" title="React" />
```

## Do & Don't

### Keep the source with its claim

**Do** — Place the source after the sentence it supports.

```tsx
<Column snug><Typography>State belongs to a position in the tree.</Typography><InlineCitation href="https://react.dev/learn/preserving-and-resetting-state" /></Column>
```

**Don't** — Leave readers to guess what the sources support.

```tsx
<Row wrap snug><InlineCitation href="https://react.dev" /><InlineCitation href="https://nextjs.org" /></Row>
```

### Preview the source

**Do** — Give readers a title to check before opening the page.

```tsx
<InlineCitation href="https://react.dev/learn" title="Quick Start" />
```

**Don't** — Assemble a separate tooltip and chip for the same source.

```tsx
<Tooltip label="Quick Start"><Chip link href="https://react.dev/learn">react.dev</Chip></Tooltip>
```

### Group longer lists

**Do** — Use Sources for a reply's complete bibliography.

```tsx
<Sources items={[{ href: "https://react.dev" }, { href: "https://nextjs.org" }]} />
```

**Don't** — Put a long row of chips beneath the whole reply.

```tsx
<Row wrap snug>{Array.from({ length: 20 }, (_, index) => <InlineCitation key={index} href={"https://example.com/articles/" + index} />)}</Row>
```

## Supported props

### InlineCitationProps

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| href | string | yes |  | The cited page's address. The chip displays its host. |
| title | string \| undefined | no |  | Heading of the card and part of the chip's accessible name. |
| description | string \| undefined | no |  | A short description beneath the title. |
| mark | ReactNode | no |  | A leading mark supplied by the app. |
| onPress | ((event: GestureResponderEvent) => void) \| undefined | no |  | Called before opening the cited page in the system browser. |
| open | boolean \| undefined | no | false | Controlled open state for the source card. |
| defaultOpen | boolean \| undefined | no | false | Initial open state for an uncontrolled card. |
| onOpenChange | ((open: boolean) => void) \| undefined | no |  | Called when the reader opens or closes the card. |
| disabled | boolean \| undefined | no | false | Disable the chip and hide its card. |
| accessibilityLabel | string \| undefined | no |  | Replaces the accessible name of the chip. |
| testID | string \| undefined | no |  | E2E hook on the root. |
| style | LayoutStyle | no |  | Outer layout composition. |

See [installation](https://canvas.nannier.com/ai/4.10.0/installation.md) for required peers and feature fallbacks.
