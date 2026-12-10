# Attachment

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
