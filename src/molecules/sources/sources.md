# Sources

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
