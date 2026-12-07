# Queue

Show the latest list of work an agent can revise as it goes. Each item moves to Completed when its status flags clear. Pass `running` while the reply streams to animate the item in progress. Give a long list a `maxItems` cap so each section scrolls independently. Use Plan for a fixed sequence with a progress count, and Task for steps the agent discovers as it works.

## Usage

```tsx
<Queue running items={[
  { id: "sources", title: "Read the button sources" },
  { id: "loading", title: "Add the loading prop" },
  { id: "tests", title: "Update the tests", running: true },
  { id: "changeset", title: "Write the changeset", pending: true },
  { id: "review", title: "Open a pull request", pending: true },
]} />
```

## Variants

### Descriptions

```tsx
<Queue defaultCompletedOpen items={[
  { id: "meta", title: "Update the page metadata", description: "Title, description and social image for every docs page." },
  { id: "links", title: "Failed to check the external links", error: true },
  { id: "sitemap", title: "Regenerate the sitemap", pending: true },
]} />
```

### Long list

```tsx
<Queue maxItems={5} defaultCompletedOpen items={[
  { title: "Check the installation guide" },
  { title: "Update the test fixtures" },
  { title: "Verify the redirects" },
  ...["Button", "Card", "Menu", "Tabs", "Dialog", "Alert", "Badge", "Chip", "Input", "Field", "Form", "Select", "Switch", "Toast"]
    .map(name => ({ id: name, title: `Review the ${name} example`, pending: true })),
]} />
```

### Stopped

```tsx
<Queue items={[
  { id: "notes", title: "Review the release notes", running: true },
  { id: "links", title: "Check the links", pending: true },
]} />
```

### Translated

```tsx
<Queue running label="Lista de tareas" todoLabel="Por hacer" completedLabel="Completado" items={[
  { id: "links", title: "Revisar los enlaces", running: true, accessibilityLabel: "Revisar los enlaces, en curso" },
  { id: "notes", title: "Leer las notas" },
]} />
```

## Do & Don't

### Show the latest complete list

**Do** — Keep one queue for the reply and replace its items as complete updates arrive.

```tsx
<Queue items={[{ id: "guide", title: "Review the guide" }, { id: "notes", title: "Write the release notes", pending: true }]} />
```

**Don't** — Append a second copy when the list changes.

```tsx
<Column snug>
  <Queue items={[{ id: "guide", title: "Review the guide", pending: true }]} />
  <Queue items={[{ id: "guide", title: "Review the guide" }, { id: "notes", title: "Write the release notes", pending: true }]} />
</Column>
```

### Say what failed

**Do** — Write the failure in the visible title.

```tsx
<Queue items={[{ title: "Failed to fetch the release notes", error: true }]} />
```

**Don't** — Leave the reader to infer the failure from the icon.

```tsx
<Queue items={[{ title: "Fetch the release notes", error: true }]} />
```

### Choose the list by how work changes

**Do** — Group remaining and finished work when the agent can revise its list.

```tsx
<Queue items={[{ title: "Inspect the failing check" }, { title: "Update the fixture", pending: true }]} />
```

**Don't** — Use a queue for a fixed sequence whose step order matters. Use Plan to show that sequence and its progress.

```tsx
<Queue items={[{ title: "Step 1. Prepare the build" }, { title: "Step 2. Publish the build", pending: true }]} />
```

## Streaming updates

A tool can send its entire list repeatedly. Search backward through the conversation for the latest finished list and skip partial input. In its assistant message's `body`, render one Queue with a stable message ID and stable item IDs. Map each item's content to `title`, pending to `pending: true`, in progress to `running: true` and completed to no status flag.
