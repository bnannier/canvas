# InlineCitation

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
