# FileTree

Package: @nannier/canvas
Version: 4.10.0
Status: source-snapshot (not proof of an npm release)
Source SHA-256: 2a223f8415177259eda0754778d80737f7039c9a6453636a2de004221ba3f51a

Source: `src/molecules/file-tree/file-tree.md`
Human reference: https://canvas.nannier.com/components/file-tree

## Public imports

```tsx
import { FileTree, fileTreeFolders, fileTreeFrom } from "@nannier/canvas";
```

The following examples are source excerpts. Supply application data and handlers; snippets using `tokens` read `const { tokens } = useTheme()` inside a component. Import React hooks from React. Intentional “Don't” examples illustrate unsupported patterns.

Show the files changed in a turn as a hierarchy. Readers can open folders and pick a file. Use the picked path to load a preview in the surrounding application.

## Usage

```tsx
<FileTree
  label="Files changed"
  defaultValue="app/auth/session.ts"
  nodes={[
    { path: "app", name: "app", children: [
      { path: "app/auth", name: "auth", children: [
        { path: "app/auth/session.ts", name: "session.ts", modified: true },
        { path: "app/auth/redirect.test.ts", name: "redirect.test.ts", added: true },
      ] },
      { path: "app/index.ts", name: "index.ts" },
    ] },
    { path: "bun.lock", name: "bun.lock", modified: true },
  ]}
/>
```

## Variants

### From paths

Build nested folders from the paths in a change list. The first appearance of each path determines its position.

```tsx
<FileTree label="Files written" nodes={fileTreeFrom(["app/routes/login.tsx", { path: "app/routes/logout.tsx", added: true }, { path: "app/legacy.ts", deleted: true }])} />
```

### Collapsed

Start with the top-level folders closed. By default every folder opens, including folders that arrive later.

```tsx
<FileTree
  label="Files changed"
  collapsed
  nodes={[
    { path: "app", name: "app", children: [
      { path: "app/auth", name: "auth", children: [
        { path: "app/auth/session.ts", name: "session.ts", modified: true },
        { path: "app/auth/redirect.test.ts", name: "redirect.test.ts", added: true },
      ] },
      { path: "app/index.ts", name: "index.ts" },
    ] },
    { path: "bun.lock", name: "bun.lock", modified: true },
  ]}
/>
```

### Status

Mark each change with its letter. The row's accessible name includes the full change type.

```tsx
<FileTree nodes={fileTreeFrom([{ path: "account.ts", added: true }, { path: "auth.ts", modified: true }, { path: "legacy.ts", deleted: true }, { path: "settings.ts", renamed: true }])} />
```

### Controlled

Hold the open folders in application state to provide expand-all and collapse-all actions. Pass a file path to `value` to control the pick, or `null` to clear it.

```tsx
<Stateful initial={["src"]}>
  {(open, setOpen) => (
    <Column snug>
      <Row tight>
        <Button small ghost onPress={() => setOpen(fileTreeFolders(fileTreeFrom(["src/index.ts", "src/auth/session.ts"])))}>Expand all</Button>
        <Button small ghost onPress={() => setOpen([])}>Collapse all</Button>
      </Row>
      <FileTree nodes={fileTreeFrom(["src/index.ts", "src/auth/session.ts"])} expanded={open} onExpandedChange={setOpen} />
    </Column>
  )}
</Stateful>
```

## Do & Don't

### Preserve keyboard navigation

**Do** — Keep all files and folders inside one tree so the arrow keys can move through them.

```tsx
<FileTree nodes={fileTreeFrom(["src/index.ts"])} />
```

**Don't** — Represent each level as a separate disclosure.

```tsx
<Collapsible title="src"><Collapsible title="index.ts">Entry point</Collapsible></Collapsible>
```

### Work with path data

**Do** — Build folder prefixes once with the path helper.

```tsx
<FileTree nodes={fileTreeFrom(["src/one.ts", "src/two.ts"])} />
```

**Don't** — Repeat the parent folder for each changed path.

```tsx
<FileTree nodes={[{ path: "one/src", name: "src", children: [{ path: "one/src/a.ts", name: "a.ts" }] }, { path: "two/src", name: "src", children: [{ path: "two/src/b.ts", name: "b.ts" }] }]} />
```

### Name the change

**Do** — Mark the file with its status boolean.

```tsx
<FileTree nodes={[{ path: "index.ts", name: "index.ts", modified: true }]} />
```

**Don't** — Encode the status marker in the file name.

```tsx
<FileTree nodes={[{ path: "index.ts", name: "index.ts M" }]} />
```

## Supported props

### FileTreeProps

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| nodes | readonly FileTreeNode[] | yes |  | The tree's top-level files and folders, in the order to show them. |
| label | string \| undefined | no | "Files changed" | The tree's accessible name: "Files changed". |
| value | string \| null \| undefined | no |  | The picked file's path (controlled). Pass `null` for a controlled tree with nothing picked. Only files are picked; a folder opens and closes. |
| defaultValue | string \| undefined | no |  | The file picked at first (uncontrolled). |
| onValueChange | ((value: string) => void) \| undefined | no |  | Called with a file's path when the reader picks a different file. |
| expanded | readonly string[] \| undefined | no |  | The paths of the open folders (controlled). A folder not listed is closed. |
| defaultExpanded | readonly string[] \| undefined | no |  | The paths of the folders that start open (uncontrolled), read once. Without it every folder starts open, or closed with `collapsed`. |
| onExpandedChange | ((expanded: string[]) => void) \| undefined | no |  | Called when the reader opens or closes a folder, with the paths of every open folder after the change, in tree order. |
| collapsed | boolean \| undefined | no | false | Folders start closed. Ignored when `expanded` or `defaultExpanded` is given. |
| testID | string \| undefined | no |  | E2E hook forwarded to the root element. |
| style | LayoutStyle | no |  | Layout only: margins and position inside the parent. The tree's look is not restyled. |

See [installation](https://canvas.nannier.com/ai/4.10.0/installation.md) for required peers and feature fallbacks.
