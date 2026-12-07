# Commit

Show a Git commit with its subject, short hash, author and changed files. Your app formats the time.

## Usage

```tsx
<Commit copy defaultOpen message="Fix the login redirect loop"
  hash="a1b2c3d4e5f60718293a4b5c6d7e8f9012345678" author="Ada Lovelace" time="2 hours ago"
  files={[
    { path: "app/auth/session.ts", modified: true, additions: 12, deletions: 3 },
    { path: "app/auth/redirect.test.ts", added: true, additions: 48 },
  ]} />
```

## Variants

### File statuses

Each row names the status and shows the number of lines added or removed.

```tsx
<Commit defaultOpen copy message="Replace the throttle with a rate limiter" hash="f89daba88a0b"
  files={[
    { path: "src/rate-limit.ts", added: true, additions: 45 },
    { path: "src/server.ts", modified: true, additions: 12, deletions: 3 },
    { path: "src/throttle.ts", deleted: true, deletions: 31 },
    { path: "test/rate-limit.ts", renamed: true },
  ]} />
```

### History

Keep each commit independently expandable.

```tsx
<Column snug>
  <Commit copy message="Bump the lockfile" hash="9f8e7d6c5b4a3928" time="Yesterday" meta="1 file"
    files={[{ path: "bun.lock", modified: true, additions: 4, deletions: 4 }]} />
  <Commit copy message="Rename the session store" hash="0a1b2c3d4e5f6071" time="Monday" meta="2 files"
    files={[{ path: "app/store/session-store.ts", renamed: true }, { path: "app/store/index.ts", modified: true }]} />
</Column>
```

### Author

Put the author's avatar beside the commit.

```tsx
<Commit copy message="Move the pricing table into its own route" hash="32f6c913da10" author="Ada Lovelace"
  avatar={<Avatar small name="Ada Lovelace" />} time="Yesterday" files={[{ path: "app/pricing.ts", renamed: true }]} />
```

### No files

Omit the list when the change has no file details. Readers can select the message and metadata.

```tsx
<Commit copy message="Tag the release" hash="5d4c3b2a190817f6" author="Release bot" time="Mar 4" />
```

### Actions

Give each icon action a name. The action and copy button work independently of the disclosure.

```tsx
<Stateful initial={false}>
  {(reviewed, setReviewed) => <Commit copy message="Tag the release" hash="5d4c3b2a190817f6" author="Release bot" time="Mar 4" meta={reviewed ? "Reviewed" : undefined}
  actions={[{ icon: "check", label: "Mark release commit reviewed", onPress: () => setReviewed(true) }]} />}
</Stateful>
```

### Disabled

Disable the disclosure while keeping its copy control available.

```tsx
<Commit disabled copy message="Bump the lockfile" hash="9f8e7d6c5b4a3928" time="Yesterday"
  files={[{ path: "bun.lock", modified: true, additions: 4, deletions: 4 }]} />
```

## Do & Don't

### Supply the changed files

**Do** — Let the card present the file list and its counts.

```tsx
<Commit copy message="Add routing" hash="ba55214" files={[{ path: "app/routes.ts", added: true, additions: 12 }]} />
```

**Don't** — Assemble a file list from plain text.

```tsx
<Collapsible title="Add routing"><Typography small>A app/routes.ts +12</Typography></Collapsible>
```

### Format the time for readers

**Do** — Give the card a localised timestamp.

```tsx
<Commit copy message="Add routing" hash="ba55214" time="Yesterday" />
```

**Don't** — Show an unformatted service timestamp.

```tsx
<Commit copy message="Add routing" hash="ba55214" time="2026-03-04T15:32:41.000Z" />
```

### Choose one status

**Do** — Use one status per path.

```tsx
<Commit copy message="Move the router" hash="1edbdf0" files={[{ path: "src/router.ts", renamed: true }]} />
```

**Don't** — Assign conflicting statuses.

```tsx
<Commit copy message="Move the router" hash="1edbdf0" files={[{ path: "src/router.ts", added: true, renamed: true }]} />
```

## Statuses

Map a tool's status string to one of the four file booleans, for example `{ path: file.path, renamed: file.status === "renamed" }`. Map copied, type-changed and unmerged paths to the closest status for your app. Format the tool's date before passing it as `time`.

## Accessibility

Tab moves through the disclosure, copy button and additional actions. Enter or Space activates the focused button. The disclosure announces its state. The named list identifies each path, status and nonzero line count.
