# OpenInChat

Package: @nannier/canvas
Version: 4.10.0
Status: source-snapshot (not proof of an npm release)
Source SHA-256: 7a3a0d2dd55f253017103df5f49fbe32b5d647f942c9e6643720b9cc0fa93e59

Source: `src/molecules/open-in-chat/open-in-chat.md`
Human reference: https://canvas.nannier.com/components/open-in-chat

## Public imports

```tsx
import { OpenInChat } from "@nannier/canvas";
```

The following examples are source excerpts. Supply application data and handlers; snippets using `tokens` read `const { tokens } = useTheme()` inside a component. Import React hooks from React. Intentional “Don't” examples illustrate unsupported patterns.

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

## Supported props

### OpenInChatProps

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| prompt | string | yes |  | The text each app opens with: a question, a prompt, or a page's address with a request. |
| items | readonly OpenInChatItem[] \| undefined | no |  | The apps, top to bottom. Defaults to ChatGPT, Claude, T3 Chat, Scira, v0 and Cursor with their current addresses (documented on the page). |
| children | string \| undefined | no | "Open in chat" | The trigger's text. Defaults to "Open in chat". |
| accessibilityLabel | string \| undefined | no |  | Overrides the trigger's accessible name. It must contain the trigger's text; one that does not is ignored and the trigger is named by its text (Dropdown's `triggerLabel` rule). |
| onSelect | ((item: OpenInChatItem, url: string) => void) \| undefined | no |  | Called with the app and the address it opens, before it opens. It cannot stop the open. |
| copy | boolean \| undefined | no | false | Add a last row that copies the prompt and keeps the menu open. |
| copyLabel | string \| undefined | no |  | The copy row's text. Defaults to "Copy prompt". |
| onCopy | ((text: string) => void) \| undefined | no |  | Called with the prompt when the copy row is pressed, before the kit writes it to the clipboard. |
| open | boolean \| undefined | no | false | Controlled open state. Omit for uncontrolled use. |
| defaultOpen | boolean \| undefined | no | false | The initial open state for uncontrolled use. |
| onOpenChange | ((open: boolean) => void) \| undefined | no |  | Called with the next open state on every open and close. |
| end | boolean \| undefined | no | false | Align the menu's trailing edge with the trigger's. |
| disabled | boolean \| undefined | no | false | The trigger is inert and the menu never opens. |
| testID | string \| undefined | no |  | E2E hook forwarded to the root element. |
| style | LayoutStyle | no |  | Composition within a parent only: never a restyle and never a width. |

See [installation](https://canvas.nannier.com/ai/4.10.0/installation.md) for required peers and feature fallbacks.
