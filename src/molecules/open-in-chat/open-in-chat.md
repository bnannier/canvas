# OpenInChat

Open a question in another AI app. The reader chooses the destination before the prompt leaves the page.

## Usage

```tsx
<OpenInChat prompt="How do I rebrand Canvas with one hue?" />
```

## Variants

### Chosen apps

```tsx
<OpenInChat prompt="Explain the palette tokens." items={[
  { name: "ChatGPT", url: "https://chatgpt.com/", param: "prompt" },
  { name: "Claude", url: "https://claude.ai/new", param: "q" },
  { name: "Cursor", url: "https://cursor.com/link/prompt", param: "text" },
]} />
```

### Groups and marks

```tsx
<OpenInChat prompt="Read https://react.dev and explain hooks." items={[
  { name: "ChatGPT", url: "https://chatgpt.com/", param: "prompt", group: "Chat", mark: <Avatar tiny initials="C" /> },
  { name: "Claude", url: "https://claude.ai/new", param: "q", group: "Chat", mark: <Avatar tiny initials="A" /> },
  { name: "v0", url: "https://v0.app", param: "q", group: "Code", mark: <Avatar tiny initials="V" /> },
  { name: "Cursor", url: "https://cursor.com/link/prompt", param: "text", group: "Code", mark: <Avatar tiny initials="Cu" /> },
]} />
```

### Copy prompt

```tsx
<OpenInChat copy prompt="How does the palette change in dark mode?" />
```

### Custom label

```tsx
<OpenInChat prompt="Suggest three chart colors." items={[
  { name: "Claude", label: "Continue with Claude", url: "https://claude.ai/new", param: "q" },
]} />
```

### Custom trigger text

```tsx
<OpenInChat prompt="Compare the two options.">Ask another assistant</OpenInChat>
```

### End aligned

```tsx
<Row end>
  <OpenInChat end prompt="Explain the difference between the palettes." />
</Row>
```

### Disabled

```tsx
<OpenInChat disabled prompt="Summarize this answer." />
```

## Do & Don't

### Keep the prompt short

**Do** — Link to the document so the question fits in the address.

```tsx
<OpenInChat prompt="Read https://react.dev/learn and explain how state works." />
```

**Don't** — Paste the full document into the prompt.

```tsx
<OpenInChat prompt={"Explain the following chapter. " + "Each component holds its own state. ".repeat(100)} />
```

### Only the apps your readers use

**Do** — Offer the destinations your team supports.

```tsx
<OpenInChat prompt="Review this design." items={[
  { name: "ChatGPT", url: "https://chatgpt.com/", param: "prompt" },
  { name: "Claude", url: "https://claude.ai/new", param: "q" },
  { name: "Cursor", url: "https://cursor.com/link/prompt", param: "text" },
]} />
```

**Don't** — List all six destinations when readers only use three.

```tsx
<OpenInChat prompt="Review this design." />
```

### Logos come from the app

**Do** — Supply a familiar mark or initials alongside the name.

```tsx
<OpenInChat prompt="Describe this pattern." items={[
  { name: "Claude", url: "https://claude.ai/new", param: "q", mark: <Avatar tiny initials="C" /> },
]} />
```

**Don't** — Substitute a generic CPU glyph for a provider's mark.

```tsx
<OpenInChat prompt="Describe this pattern." items={[
  { name: "Claude", url: "https://claude.ai/new", param: "q", mark: <Icon cpu /> },
]} />
```

## App addresses

These defaults follow the provider list recorded on December 5, 2026. Apps can change their parameters. Pass your own `items` to update a destination.

- ChatGPT uses `https://chatgpt.com/` with `prompt`.
- Claude uses `https://claude.ai/new` with `q`.
- T3 Chat uses `https://t3.chat/new` with `q`.
- Scira uses `https://scira.ai/` with `q`.
- v0 uses `https://v0.app` with `q`.
- Cursor uses `https://cursor.com/link/prompt` with `text`.
