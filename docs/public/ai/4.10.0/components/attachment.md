# Attachment

Package: @nannier/canvas
Version: 4.10.0
Status: source-snapshot (not proof of an npm release)
Source SHA-256: 7a3a0d2dd55f253017103df5f49fbe32b5d647f942c9e6643720b9cc0fa93e59

Source: `src/molecules/attachment/attachment.md`
Human reference: https://canvas.nannier.com/components/attachment

## Public imports

```tsx
import { Attachment, AttachmentGroup } from "@nannier/canvas";
```

The following examples are source excerpts. Supply application data and handlers; snippets using `tokens` read `const { tokens } = useTheme()` inside a component. Import React hooks from React. Intentional “Don't” examples illustrate unsupported patterns.

Show a file with its name, thumbnail or type icon, and optional actions. Your app picks the file, uploads it and opens its preview. Pass the current upload state back to the card.

## Usage

```tsx

<Stateful initial={{ removed: false, failed: true }}>
  {(state, setState) => <Column snug>
    <AttachmentGroup label="Attached files">
      <Attachment name="diagram.png" icon="fileImage" description="PNG · 880 KB" />
      {!state.removed && <Attachment name="notes.txt" error={state.failed}
        description={state.failed ? "Upload interrupted" : "Ready to send"}
        onRetry={state.failed ? () => setState({ ...state, failed: false }) : undefined}
        onRemove={() => setState({ ...state, removed: true })} />}
    </AttachmentGroup>
    {state.removed && <Button small outline onPress={() => setState({ removed: false, failed: false })}>Attach notes again</Button>}
  </Column>}
</Stateful>
```

## Variants

### Reference preview

Three portraits scroll above two file rows. The upload label comes from the app.

```tsx
<Container sm start>
  <Column cozy>
    <AttachmentGroup label="Portrait files">
      <Attachment stacked name="ada.jpg" src="/ada-lovelace.jpg" description="JPG · 820 KB" />
      <Attachment stacked name="grace.jpg" src="/grace-hopper.jpg" description="JPG · 1.1 MB" />
      <Attachment stacked name="rachel.jpg" src="/rachel-chen.jpg" description="JPG · 940 KB" />
    </AttachmentGroup>
    <Attachment block name="sales-dashboard.pdf" uploading description="Uploading · 64%" onRemove={() => {}} />
    <Attachment block name="message-renderer.tsx" icon="fileCode" description="TypeScript · 12 KB" onRemove={() => {}} />
  </Column>
</Container>
```

### States

A pending file gets a dashed outline. Supply progress as a fraction of the upload and use the notice for recovery instructions.

```tsx
<Column snug>
  <Attachment block name="brief.pdf" description="PDF · 320 KB" />
  <Attachment block name="cover.png" pending description="Ready to upload" />
  <Attachment block name="locked.pdf" disabled onPress={() => {}} description="Preview unavailable" />
  <Attachment block name="report.pdf" uploading progress={0.4} />
  <Attachment block name="index.csv" processing />
  <Attachment block name="notes.txt" error notice="Check your connection and retry." onRetry={() => {}} />
</Column>
```

### Sizes

```tsx
<Column snug>
  <Attachment name="research-summary.pdf" description="PDF · 2.4 MB" />
  <Attachment small name="research-summary.pdf" description="PDF · 2.4 MB" />
  <Attachment tiny name="research-summary.pdf" />
</Column>
```

### Thumbnail

```tsx
<Attachment name="portrait.jpg" src="/ada-lovelace.jpg" alt="Portrait of Ada Lovelace" description="JPG · 240 KB" />
```

### Stacked

```tsx
<Container xxxs start>
  <Attachment block stacked name="portrait.jpg" src="/ada-lovelace.jpg" alt="Portrait of Ada Lovelace" description="JPG · 240 KB" />
</Container>
```

### Pressable

```tsx
<Stateful initial={false}>
  {(open, setOpen) => (
    <Column snug>
      <Attachment name="research-summary.pdf" description="PDF · 2.4 MB" onPress={() => setOpen(true)} />
      <Dialog open={open} onOpenChange={setOpen} title="research-summary.pdf" description="Research summary for the spring release." dismissible />
    </Column>
  )}
</Stateful>
```

### Link

```tsx
<Attachment name="project-notes.txt" description="Open the published notes" href="https://example.org/" external />
```

### Actions

```tsx
<Stateful initial="Attached">
  {(status, setStatus) => (
    <Column snug>
      {status !== "Removed" && <Attachment name="notes.txt" error
        actions={[{ icon: "copy", label: "Copy link to notes.txt", onPress: () => setStatus("Link selected") }]}
        onRetry={() => setStatus("Retry requested")} onRemove={() => setStatus("Removed")} />}
      <Typography small muted>{status}</Typography>
    </Column>
  )}
</Stateful>
```

### Group

Scroll through the six files. Each file has its own snap position.

```tsx
<AttachmentGroup label="Project files">
  {["brief.pdf", "research-notes.md", "diagrams.svg", "test-results.csv", "samples.zip", "appendix.pdf"].map(name => (
    <Attachment key={name} name={name} description="Project attachment" />
  ))}
</AttachmentGroup>
```

### Wrapping group

```tsx
<AttachmentGroup tiny wraps end label="Sent files">
  <Attachment name="summary.pdf" />
  <Attachment name="notes.txt" />
</AttachmentGroup>
```

### Live upload

```tsx
<Ticker values={[0, 0.15, 0.4, 0.65, 0.85, 1]}>
  {(value) => <Attachment name="archive.zip" uploading={value < 1} progress={value} description={value === 1 ? "ZIP · 18 MB" : undefined} />}
</Ticker>
```

## Do & Don't

### Name the state

**Do** — Tell the reader what happened.

```tsx
<Attachment name="notes.txt" error description="Upload failed" />
```

**Don't** — Hide the error behind its colour.

```tsx
<Attachment name="notes.txt" error description="TXT · 2 KB" />
```

### Keep the state with the file

**Do** — Put the upload state on the file.

```tsx
<Attachment name="report.pdf" uploading progress={0.6} />
```

**Don't** — Split the name and progress into unrelated controls.

```tsx
<Row snug><Chip>report.pdf</Chip><Spinner small /></Row>
```

### Collect related files

**Do** — Give the list a name.

```tsx
<AttachmentGroup tiny wraps label="Sources"><Attachment name="report.pdf" /><Attachment name="notes.txt" /></AttachmentGroup>
```

**Don't** — Assemble a bare row for a list of files.

```tsx
<Row snug><Attachment tiny name="report.pdf" /><Attachment tiny name="notes.txt" /></Row>
```

## File lifecycle

Your app owns the picker, upload request, cancellation, retry and preview. When you create a temporary thumbnail URL, revoke it after removing the file or replacing the thumbnail with its permanent URL.

## Supported props

### AttachmentProps

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| name | string | yes |  | The file name: the card's title, one line, cut with an ellipsis. `ChatAttachmentData.name`. |
| description | string \| undefined | no |  | The muted second line, one line, cut with an ellipsis: type and size, or progress words ("PDF · 2.4 MB", "Uploading · 64%"). Without it an active state shows its own words (`statusLabel`). Not drawn at `tiny`. |
| notice | string \| undefined | no |  | A short line under the card, at every size: what happened or what to do next ("Try attaching the file again."). Destructive ink while `error`. `ChatAttachmentData.notice`. |
| error | boolean \| undefined | no | false | The upload or the processing failed: destructive ink, the failure words, and `onRetry`. |
| uploading | boolean \| undefined | no | false | Bytes are moving: a busy indicator in the media, and the bar when `progress` is passed. |
| processing | boolean \| undefined | no | false | Uploaded and being read by the service: a busy indicator in the media. |
| pending | boolean \| undefined | no | false | Picked and not sent: a dashed edge. |
| progress | number \| undefined | no |  | Upload completion as a fraction from 0 to 1, the scale of `Progress.value`. Draws a thin bar while `uploading`. Ignored otherwise. |
| statusLabel | string \| undefined | no |  | The words for the active state. Defaults: "Uploading", "Processing", "Upload failed"; `pending` has none. Shown as the second line when no `description` is passed, announced politely while `error`, and joined with the name to label the busy indicator ("Uploading report.pdf"). |
| tiny | boolean \| undefined | no | false | The name-only chip of a conversation row. |
| small | boolean \| undefined | no | false | A smaller two-line card, for beside message text. |
| stacked | boolean \| undefined | no | false | Media above the text: a tall image card. Ignored at `tiny`. |
| block | boolean \| undefined | no | false | Fill the parent instead of hugging the content. |
| disabled | boolean \| undefined | no | false | Dims the card and makes its body and every action inert. |
| media | ReactNode | no |  | An app-owned node for the media box: the app's own image component or file-type badge. |
| src | string \| number \| undefined | no |  | A thumbnail the kit draws: a URI or a bundled asset, square, cropped to cover. |
| alt | string \| undefined | no |  | Alternative text for `src`. Omit it when the name already says what the image is. |
| icon | keyof IconGlyphProps \| undefined | no |  | The type glyph. Default `fileText`. |
| onPress | ((event: GestureResponderEvent) => void) \| undefined | no |  | Press handler. Alone it makes the body (media and text) one press target: open a preview, select the file. With `href` it receives the link's press first and may call `event.preventDefault()` to route in the app. |
| href | string \| undefined | no |  | Makes the body a link, a real anchor on the web. Natively pair it with `onPress`, or pass `external`. |
| external | boolean \| undefined | no | false | With `href`: open in the system browser on every platform, and say so in the accessible name. |
| openLabel | string \| undefined | no |  | The body's accessible name. Default `Open <name>`, then "opens in the browser" for an external link. Passing it replaces both. |
| onRemove | (() => void) \| undefined | no |  | Shows the remove button. The app removes the file and cancels its upload. |
| removeLabel | string \| undefined | no |  | Default `Remove <name>`, and `Cancel uploading <name>` while `uploading`. |
| onRetry | (() => void) \| undefined | no |  | Shows the retry button, only while `error`. |
| retryLabel | string \| undefined | no |  | Default `Retry <name>`. |
| actions | readonly AttachmentAction[] \| undefined | no |  | Extra icon actions (download, copy link), each with its own `onPress`. |
| testID | string \| undefined | no |  | E2E hook forwarded to the root element. |
| style | LayoutStyle | no |  | Composition within a parent only: never a restyle and never a width. |

### AttachmentGroupProps

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| children | ReactNode | no |  | `Attachment` elements, one list item each. |
| wraps | boolean \| undefined | no | false | Lay the files out as a wrapping row instead of one scrolling row. |
| end | boolean \| undefined | no | false | Pack a wrapping group toward the trailing edge: a sender's own files. |
| plain | boolean \| undefined | no | false | Drop the edge fades of the scrolling row. |
| tiny | boolean \| undefined | no | false | Every file that passes no size is the name-only chip. |
| small | boolean \| undefined | no | false | Every file that passes no size is the smaller two-line card. |
| label | string \| undefined | no | "Attached files" | The list's accessible name ("Attached files"). |
| testID | string \| undefined | no |  | E2E hook forwarded to the root element. |
| style | LayoutStyle | no |  | Composition within a parent only: never a restyle and never a width. |

See [installation](https://canvas.nannier.com/ai/4.10.0/installation.md) for required peers and feature fallbacks.
