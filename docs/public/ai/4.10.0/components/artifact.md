# Artifact

Package: @nannier/canvas
Version: 4.10.0
Status: source-snapshot (not proof of an npm release)
Source SHA-256: 7a3a0d2dd55f253017103df5f49fbe32b5d647f942c9e6643720b9cc0fa93e59

Source: `src/organisms/artifact/artifact.md`
Human reference: https://canvas.nannier.com/components/artifact

## Public imports

```tsx
import { Artifact } from "@nannier/canvas";
```

The following examples are source excerpts. Supply application data and handlers; snippets using `tokens` read `const { tokens } = useTheme()` inside a component. Import React hooks from React. Intentional “Don't” examples illustrate unsupported patterns.

Keep a generated document beside the conversation. A fixed header names the document and holds its actions. Give the panel a bounded height to let readers scroll the document independently.

## Usage

```tsx
<Stateful initial="Updated 1 minute ago">
  {(status, setStatus) => {
    const notes = [
      "Release notes", "Navigation", "The workspace menu remembers the last project you opened.",
      "Search", "Filter saved searches by owner, team, or date.",
      "Documents", "Copy the current revision or share it with a reviewer.",
      "Notifications", "Choose which project updates appear in your inbox.",
      "Accessibility", "Keyboard users can move through each section in reading order.",
      "Rollout", "The update arrives for existing workspaces next week."
    ].join("\n\n");
    return status === "Closed"
      ? <Button ref={button => button?.focus()} onPress={() => setStatus("Ready")}>Open release notes</Button>
      : <Artifact title="Release notes" description={status} copyValue={notes} style={{ height: 320 }}
          actions={[{ icon: "download", label: "Download", onPress: () => setStatus("Download requested") }]}
          onClose={() => setStatus("Closed")}>
          <Typography body>{notes}</Typography>
        </Artifact>;
  }}
</Stateful>
```

## Variants

### Streaming

Describe the work in progress. Copy and document actions wait until the content is complete.

```tsx
<Artifact title="Release notes" description="Writing" streaming copyValue="New workspace menu">
  <Typography body>New workspace menu</Typography>
</Artifact>
```

### Code

Use a flush body for edge-to-edge code.

```tsx
<Artifact title="theme.ts" description="TypeScript" flush copyValue="export const radius = 16;">
  <CodeBlock attached language="ts" code="export const radius = 16;" />
</Artifact>
```

### Actions

The app handles file downloads and sharing. Each label also names its tooltip.

```tsx
<Stateful initial="Ready">
  {(status, setStatus) => <Artifact title="Project summary" description={status}
    actions={[{ icon: "download", label: "Download", onPress: () => setStatus("Download requested") },
      { icon: "share2", label: "Share", onPress: () => setStatus("Share requested") }]}>
    <Typography body>The review is complete.</Typography>
  </Artifact>}
</Stateful>
```

### Without close

Omit the close handler for a document that stays on the page.

```tsx
<Artifact title="Project brief" copyValue="Prepare the first release.">
  <Typography body>Prepare the first release.</Typography>
</Artifact>
```

### Beside a chat

Give each panel its own column. The row stacks when the panels need more room. A phone app can also mount the document inside a bottom Drawer.

```tsx
<Row stacks>
  <Column span={7}><Stateful initial={{ draft: "", comments: [] as string[] }}>
    {(state, setState) => <Chat style={{ height: 320 }} value={state.draft}
      onChangeText={draft => setState({ ...state, draft })}
      onSend={comment => setState({ draft: "", comments: [...state.comments, comment] })}
      messages={[{ id: "request", role: "user", content: "Draft the release notes." },
        { id: "reply", role: "assistant", content: "The release notes are ready for review." },
        ...state.comments.map((content, id) => ({ id, role: "user" as const, content }))]} />}
  </Stateful></Column>
  <Column span={5}><Artifact title="Release notes" description="Ready" style={{ height: 320 }}>
    <Typography body>The workspace menu remembers your last project.</Typography>
  </Artifact></Column>
</Row>
```

## Do & Don't

### Copy complete documents

**Do** — Keep Copy disabled while the document is arriving.

```tsx
<Artifact title="Draft" description="Writing" streaming copyValue="First paragraph" />
```

**Don't** — Offer an incomplete draft as a finished file.

```tsx
<Artifact title="Draft" description="Writing" copyValue="First paragraph" />
```

### Return focus after closing

**Do** — Move focus to the control that opens the panel.

```tsx
<Stateful initial={true}>
  {(open, setOpen) => open
    ? <Artifact title="Release notes" onClose={() => setOpen(false)} />
    : <Button ref={button => button?.focus()} onPress={() => setOpen(true)}>Open release notes</Button>}
</Stateful>
```

**Don't** — Remove the focused panel without providing a way back.

```tsx
<Stateful initial={true}>
  {(open, setOpen) => open ? <Artifact title="Release notes" onClose={() => setOpen(false)} /> : null}
</Stateful>
```

## Accessibility

The title is a heading and names the panel. The description announces status changes. Tab moves through the actions and into an overflowing document. Arrow keys scroll the focused document and Escape dismisses an action tooltip.

## Supported props

### ArtifactProps

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| title | string | yes |  | The artifact's name, shown in the header, read as a heading and naming the panel's region. |
| description | string \| undefined | no |  | One line under the title: a status or meta line ("Updated 1 minute ago", "Writing"). Announced politely when it changes. |
| children | ReactNode | no |  | The artifact itself: text, a CodeBlock or a view of the app's. Scrolls inside the panel when the panel has a bounded height. |
| copyValue | string \| undefined | no |  | The text the Copy action writes. A Copy action shows only when this is given. |
| onCopy | ((text: string, event: GestureResponderEvent) => void) \| undefined | no |  | Called with the copied text when Copy is pressed, before the clipboard write. |
| copyLabel | string \| undefined | no |  | The Copy action's resting name and tooltip. Default "Copy". |
| actions | readonly ArtifactAction[] \| undefined | no |  | Icon actions after Copy, in order. |
| onClose | (() => void) \| undefined | no |  | Called when Close is pressed. Close shows only when this is given; the app removes the panel and returns focus. |
| closeLabel | string \| undefined | no |  | The Close button's name and tooltip. Default "Close". |
| streaming | boolean \| undefined | no | false | The content is still arriving: Copy and every action are disabled and the body is busy. Close stays enabled. |
| flush | boolean \| undefined | no | false | Drops the body's padding so a CodeBlock or an embedded view runs edge to edge. |
| accessibilityLabel | string \| undefined | no |  | The region's name, when it should differ from `title`. |
| testID | string \| undefined | no |  | E2E hook forwarded to the root element. |
| style | LayoutStyle | no |  | Parent composition only. Supply a bounded height, or a bounded flex parent, for the body to scroll. |

See [installation](https://canvas.nannier.com/ai/4.10.0/installation.md) for required peers and feature fallbacks.
