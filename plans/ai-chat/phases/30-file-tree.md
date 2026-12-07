# Phase 30: File Tree → `FileTree`

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/file-tree |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/file-tree.md` |
| Kind | New kit component |
| Canvas exports | `FileTree`, utilities `fileTreeFrom`, `fileTreeFolders`, types `FileTreeProps`, `FileTreeNode` |
| Tier and directory | molecule, `src/molecules/file-tree/` |
| Docs page | `components/file-tree`, new |
| Depends on | 29 (the file-status letters, words and tones in `src/style/file-status.ts`, which that phase creates) |
| Unblocks | none |
| Size | M: the kit's first tree, with flat row rendering, roving keyboard focus with open, close and parent moves, two controlled state pairs, two pure helpers, and the full set of registry entries for a new public component |
| New capability needed | none |

## 1. What the shadcn component does

The files an agent changed, drawn as folders that open and close and files the reader can pick. shadcn.io publishes it as a pattern, not an installable file: a recursive demo function over Collapsible and Button.

Parts.

- `FileTreeNode` is the demo's recursive function. It takes `node`, `onSelect(path)` and `selected`, and draws a folder or a file. State owner: the app passes `selected`.
- A folder is a `Collapsible` whose trigger is a ghost, small, full-width, left-aligned `Button` with a chevron, a folder glyph and the name; its content holds the children. The demo passes `defaultOpen` to every folder; it may instead be a condition, so only the folders along one file's path start open. A folder's open state can be controlled through `open` and `onOpenChange`, with the app holding a `Set` of open paths. State owner: the component, or the app when controlled.
- A file is the same `Button` with a file glyph and the name. The picked file carries `aria-current="true"`.
- A status marker sits at the end of a file's row: `added`, `modified` or `deleted` drawn as A, M or D in the success, warning or destructive colour. A screen reader hears the word after the name.

States.

- Folder open or closed. The demo starts every folder open. Owner: the component, or the app's `Set`.
- File selected: an accent background and `aria-current`. Owner: the app.
- Change status, one of three. Owner: the app's data.
- Chevron turned 90 degrees while its folder is open, mirrored in a right-to-left layout.

Behaviour rules.

- Picking a file sets the selected path in app state. The app owns `selected`.
- A folder toggles on press, Enter or Space. The component holds a folder's open state unless the app controls it.
- Files in a closed folder are skipped by Tab.
- Expand all and Collapse all are the app's: it fills or empties its `Set` of open paths.
- `toTree(paths)` builds the nested nodes from flat paths: split each on the slash, create the folders, drop duplicates with a `Set`, keep arrival order.
- The chevron's transition is off under reduced motion.
- Children indent 1rem from the inline start.

Keyboard and accessibility as shadcn.io states them.

- A folder is a button with `aria-expanded`; a file is a plain button with `aria-current` when picked.
- Glyphs are `aria-hidden`.
- There is no tree role and there are no arrow keys: Tab reaches every folder and every file in an open folder.
- Right to left: the indent flips to the other side and the chevron mirrors; an open chevron points down in both directions.
- Reduced motion: the chevron's transition is turned off.

Composed from: Collapsible, Button. Related or alternative on the page: Code Block (to show the picked file), Message, Scroll Area, Badge, Tree View (alternative), Tool (alternative), Trace.

Dependencies: Base UI Collapsible, lucide `ChevronRightIcon`, `FileIcon` and `FolderIcon`, the `cn` utility, the AI SDK's `useChat` and a `tool-writeFile` part (example only).

Browser-only mechanisms: the `group-aria-expanded` rotate selector, `dir(rtl)` selectors, the logical margin `ms-4`, the Collapsible height animation, a tab order that skips hidden content, `aria-current`.

Data shape: `FileNode { children?, name, path, type: "file" | "folder" }` with an optional status. The AI SDK example flat-maps tool parts to paths and calls `toTree`.

The AI Elements counterpart splits the same job into `FileTree` (holding expanded and selection state), `FileTreeFolder`, `FileTreeFile` (with `onSelect(path)` and a `FileTreeActions` slot beside the button), `FileTreeIcon`, `FileTreeName` and `FileTreeActions`.

Notes from the page: the demo container is capped narrow and set in small text; rows are full-width, left-aligned, small ghost buttons; folders start open.

Unverified in the facts file:

- The exact field and values of the status (the "Change status" demo's source is not shown).
- The two examples on the page could not be read (the facts file lists them as unreadable objects).

## 2. What Canvas has today

Canvas has no tree. Nothing under `src/` writes a `tree` or `treeitem` role (a search finds only the `haspopup` value type at `src/atoms/button/button.shared.tsx:200`), and `REPOSITORY_COMPONENTS` holds one component, `flow-editor` (`tools/v4/repository-components.ts:43-49`). The nearest components each stop short.

- **Sidebar** is two levels and no more: `sections` of rows (`src/organisms/sidebar/sidebar.shared.tsx:196`). A row is a button with `accessibilityState.selected` and `aria-current="page"`, and its comment records why: `aria-selected` is invalid on a button (`src/organisms/sidebar/sidebar.shared.tsx:652-659`). A collapsible section header is a button with `aria-expanded` (`src/organisms/sidebar/sidebar.shared.tsx:739-742`). There is no recursion and no tree role.
- **Collapsible** is one header and one panel (`src/molecules/collapsible/collapsible.shared.tsx:127-189`). Its iOS skin already draws the tree idiom's caret: `chevronRight` turning 90 degrees (`src/molecules/collapsible/collapsible.styles.ts:154-155`); its web skin turns a `chevronDown` 180 (`src/molecules/collapsible/collapsible.styles.ts:48-50`). Nesting Collapsibles would give one disclosure button per folder and no way to move between rows with arrows.
- **StackedList** is a flat list of rows with a leading, a name and a trailing slot (`src/molecules/stacked-lists/stacked-lists.shared.tsx:74-113`); it has status booleans on the item with first-match precedence (`src/molecules/stacked-lists/stacked-lists.shared.tsx:89-100`) and no nesting.
- **Listbox** is the kit's roving-focus list and the closest behaviour: one tab stop, a focus cursor kept apart from the selection (`src/atoms/listbox/listbox.shared.tsx:286-297`), a row key handler that takes Space itself and passes the rest to the hook (`src/atoms/listbox/listbox.shared.tsx:175-180`), a per-row hover hook (`src/atoms/listbox/listbox.shared.tsx:164`), and a container kept as a native view with `collapsable={false}` so its role and name reach a screen reader (`src/atoms/listbox/listbox.shared.tsx:313-322`). Its skin is one shared look on three platforms (`src/atoms/listbox/listbox.styles.ts:71-72`).
- **Roving focus.** `useRovingFocus` handles ArrowUp, ArrowDown, Home and End for a vertical group, skips disabled items, and wraps unless `loop` is false (`src/style/use-roving-focus.ts:70-76`, `:140-161`). Its key handler is web-only, and native rows keep their own focus (`src/style/use-roving-focus.ts:17-21`). It has no ArrowLeft or ArrowRight for a vertical group.
- **Roles.** React Native's `Role` type includes `tree`, `treegrid` and `treeitem`, and its native parser accepts them (read in `node_modules/react-native`, version 0.86.0: `Libraries/Components/View/ViewAccessibility.d.ts` lines 417 to 419 and `ReactCommon/react/renderer/components/view/accessibilityPropsConversions.h` lines 749 to 753). `test/native-roles.test.ts:15-17` reads the accepted set from that parser, so a `role="tree"` passes it with no cast. React Native Web 0.21.2 writes `aria-level`, `aria-setsize`, `aria-posinset`, `aria-selected` and `aria-expanded` to the DOM (its `createDOMProps` module). React Native's View types carry `aria-expanded` and `aria-selected` but not the three position attributes, so the kit casts them where it needs them (`windowedListItem`, `src/style/list-semantics.tsx:53-55`).
- **Controlled state.** `useControllableState` latches the mode at mount and fires the callback in both modes (`src/style/use-controllable-state.ts:31-72`). The charts use `null` for "controlled, nothing selected" (`src/charts/chart/chart.shared.tsx:112`).
- **A pure helper exported beside its component.** `applyBoardMove` lives in a logic file (`src/organisms/board/board.logic.ts:53`), is re-exported from the entries (`src/organisms/board/board.tsx:8`, `src/organisms/board/board.ios.tsx:24`), is recorded as a `utility` (`tools/api/manifest.ts:287`) and is in the docs' live scope (`docs/src/core/live-scope.ts:140`).
- **Parts.** The glyphs `folder`, `folderOpen`, `file`, `chevronRight` and `chevronLeft` exist (`src/atoms/icon/icon.glyphs.ts:812`, `:817`, `:705`, `:364`, `:363`). `DisclosureRotation` turns a glyph on the kit's ease in 180 ms, always by 180 degrees (`src/style/disclosure-rotation.tsx:8-19`); it is reached through `Icon`'s `disclosure` prop (`src/atoms/icon/icon.shared.tsx:268`), whose one kit caller is Accordion's activity look (`src/molecules/accordion/accordion.activity.tsx:13`), and it is not exported from `src/style/index.ts`. Collapsible does not use it: it runs its own `Animated` spin to a skin angle (`src/molecules/collapsible/collapsible.shared.tsx:221-233`). `statusColors` gives the status inks (`src/style/status.ts:38-51`). `isRTL()` is the kit's direction read (`src/style/rtl.ts:18`), and `paddingStart` is how a skin indents on the reading side (`src/molecules/code-block/code-block.styles.ts:130`).

What is missing: nested data, a row that knows its depth, expansion state for many folders at once, tree semantics, and the left and right arrow moves.

## 3. Conversion decisions

One component takes typed nested nodes (DECISIONS section 3). It renders the visible rows flat, one `Pressable` per row, and says the nesting through `aria-level` and the indent, so roving indices are plain and no folder wraps its children in another view.

The component goes beyond the source in one deliberate way: it is a real tree (the `tree` and `treeitem` roles, one tab stop, arrow keys), where shadcn.io ships buttons reached by Tab. A reader with a keyboard should not have to Tab through every file an agent touched to get past the tree.

| shadcn.io | Canvas | Decision |
|---|---|---|
| `FileTreeNode` demo function (`node`, `onSelect`, `selected`) | `FileTree` with `nodes` | one component; recursion is internal |
| `FileNode.name`, `FileNode.path` | `FileTreeNode.name`, `FileTreeNode.path` | kept; `path` is the identity |
| `FileNode.type: "file" \| "folder"` | the presence of `children` | dropped as a field: a node with `children` is a folder |
| `FileNode.children` | `FileTreeNode.children` | kept |
| Optional status (added, modified, deleted) | booleans on the node: `added`, `modified`, `deleted`, plus `renamed` | flat booleans; `renamed` is added so a commit's files can feed a tree unchanged |
| `selected` and `onSelect(path)` | `value`, `defaultValue`, `onValueChange(value)` | the family's selection words; the component can also hold the pick itself |
| Folder `defaultOpen` on every folder | folders start open; `collapsed` starts them closed | the source's demo default, with a named off word (a boolean defaults off) |
| `defaultOpen` as a condition, so only one file's path opens | `defaultExpanded` with those folder paths | the uncontrolled seed |
| Folder `open` and `onOpenChange` with an app `Set` | `expanded`, `defaultExpanded`, `onExpandedChange(expanded)` over folder paths | one controlled pair for the whole tree, an array where the source has a `Set` |
| Collapsible, Trigger, Content | none | not composed: rows are flat and the tree owns expansion |
| Ghost small Button rows | the tree's own `Pressable` row | a `Button` cannot carry the `treeitem` role or the position attributes |
| `aria-current="true"` on the picked file | `aria-selected` and `accessibilityState.selected` on the `treeitem` | `aria-selected` is the valid state on a tree item (the Sidebar's comment at `src/organisms/sidebar/sidebar.shared.tsx:654-658` covers the button case) |
| Folder button with `aria-expanded` | `aria-expanded` and `accessibilityState.expanded` on the folder's `treeitem` | kept |
| No tree role, Tab reaches every row | `role="tree"`, one tab stop, arrow keys | changed on purpose (above) |
| Status letter at the row end in the status colour, word for a screen reader | the same: A, M, D or R in the status ink, the word in the row's name | kept |
| Accent background on the picked file | the accent's soft wash | Listbox's chosen row |
| Chevron turned 90 degrees when open | `DisclosureRotation` with a quarter turn | kept; the mechanism gains an angle parameter |
| Chevron mirrored in right to left, pointing down when open in both directions | `chevronLeft` turning -90 degrees when `isRTL()`, which also ends pointing down | kept |
| Chevron transition off under reduced motion | the mechanism's own Reduce Motion rule | kept |
| Children indent 1rem at the inline start | `paddingStart` of 24 per level, from the skin | changed: 24 is the hand-off's disclosure indent and lines a child's caret under its parent's glyph (section 5) |
| Files in a closed folder skipped by Tab | a closed folder's rows are not mounted | kept |
| Expand all, Collapse all through the app's `Set` | `expanded={fileTreeFolders(nodes)}` and `expanded={[]}` | the helper gives every folder path |
| `toTree(paths)` | `fileTreeFrom(files)` | a public pure helper, because every agent emits flat paths |
| Glyphs `aria-hidden` | decorative `Icon`s, hidden from assistive technology | kept |
| `ChevronRightIcon`, `FileIcon`, `FolderIcon` (lucide) | the kit glyphs `chevronRight`, `file`, `folder`, `folderOpen`; `icon` on a node replaces its glyph | kit glyphs |
| `cn` utility, class names | none | dropped: no class hooks |
| Base UI Collapsible | none | dropped |
| AI SDK `useChat`, `tool-writeFile` | none | example only; the app maps tool parts to paths |
| Code Block showing the picked file | the app renders a `CodeBlock` from `value` | composed by the app |
| Message | a `body` row (section 9) | neighbour |
| Scroll Area | the page or the app's `ScrollView` | the tree owns no scroller |
| Badge (related) | none | the status is ink, not a pill |
| Tree View (alternative) | none | this is a tree for files, not a general tree view (section 12) |
| Tool, Trace (alternative, related) | none | neighbours in a thread |
| `group-aria-expanded` rotate selector | the open state passed to `DisclosureRotation` | replaced |
| `dir(rtl)` selectors | `isRTL()` | replaced |
| Logical margin `ms-4` | `paddingStart` | replaced |
| Collapsible height animation | `LayoutAnimation` natively on a reader's toggle, a plain show and hide on the web | the kit's |
| Narrow demo container, small text | FILL; a `Container` step caps it; 14 px names | the parent provides the bounds |
| AI Elements `FileTreeFolder`, `FileTreeFile`, `FileTreeIcon`, `FileTreeName` | node fields | typed data |
| AI Elements `FileTreeActions` beside a file | none | dropped: a row is one press target; per-row actions would need sibling buttons on every row (section 12) |

## 4. Canvas API

```ts
import type { IconName } from "../../atoms/icon/icon.glyphs.js";
import type { LayoutStyle } from "../../style/index.js";

/** One file or folder in a tree. */
export interface FileTreeNode {
  /**
   * The node's full path, unique in the tree: its identity for selection and expansion, and
   * its key.
   */
  path: string;
  /** The name the row shows, usually the path's last segment. One line, cut with an ellipsis. */
  name: string;
  /**
   * The folder's contents, in the order to show them. A node with `children`, an empty list
   * included, is a folder; a node without is a file.
   */
  children?: readonly FileTreeNode[];
  /** New: an "A" at the row's end in the success ink, read as "added". */
  added?: boolean;
  /** Changed: an "M" in the warning ink, read as "modified". */
  modified?: boolean;
  /** Removed: a "D" in the destructive ink, read as "deleted". */
  deleted?: boolean;
  /** Moved: an "R" in the info ink, read as "renamed". */
  renamed?: boolean;
  /** A glyph in place of the default file or folder glyph. */
  icon?: IconName;
}

export interface FileTreeProps {
  /** The tree's top-level files and folders, in the order to show them. */
  nodes: readonly FileTreeNode[];
  /** The tree's accessible name: "Files changed". */
  label?: string;

  /**
   * The picked file's path (controlled). Pass `null` for a controlled tree with nothing
   * picked. Only files are picked; a folder opens and closes.
   */
  value?: string | null;
  /** The file picked at first (uncontrolled). */
  defaultValue?: string;
  /** Called with a file's path when the reader picks a different file. */
  onValueChange?: (value: string) => void;

  /** The paths of the open folders (controlled). A folder not listed is closed. */
  expanded?: readonly string[];
  /**
   * The paths of the folders that start open (uncontrolled), read once. Without it every
   * folder starts open, or closed with `collapsed`.
   */
  defaultExpanded?: readonly string[];
  /**
   * Called when the reader opens or closes a folder, with the paths of every open folder
   * after the change, in tree order.
   */
  onExpandedChange?: (expanded: string[]) => void;
  /** Folders start closed. Ignored when `expanded` or `defaultExpanded` is given. */
  collapsed?: boolean;

  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Layout only: margins and position inside the parent. The tree's look is not restyled. */
  style?: LayoutStyle;
}

/**
 * Builds nested nodes from flat paths: splits each path on "/", creates each folder once,
 * and keeps the order the paths arrive in. An entry is a path, or an object with a path and
 * its status booleans.
 */
export declare function fileTreeFrom(
  files: readonly (string | Pick<FileTreeNode, "path" | "added" | "modified" | "deleted" | "renamed">)[],
): FileTreeNode[];

/** The path of every folder in a tree, in tree order: what "expand all" passes to `expanded`. */
export declare function fileTreeFolders(nodes: readonly FileTreeNode[]): string[];
```

Precedence. A node's status resolves first match in the order `deleted`, `added`, `renamed`, `modified`, by `nodeStatusOf(node)`; a node with none draws no letter. For expansion: `expanded` wins over `defaultExpanded`, which wins over `collapsed`. `value` wins over `defaultValue`.

Names. `value` is the family's word for a selection (DECISIONS section 3). Expansion takes `expanded`, `defaultExpanded` and `onExpandedChange`, the triple `CodeBlock` already uses for one boolean (`src/molecules/code-block/code-block.shared.tsx:264-268`), here over a list of paths. Accordion spells its open panels as `value` (`src/molecules/accordion/accordion.shared.tsx:142-146`), which is not available here because the tree's `value` is the picked file; `expanded` is also the word of the native state (`accessibilityState.expanded`). `label` names the tree, as it names the kit's lists (`src/style/list-semantics.tsx:35-42`).

Controlled and uncontrolled. Both pairs work either way and independently: an app may control the pick and leave expansion to the tree. Uncontrolled expansion is stored as the reader's own toggles over a default (section 6), so folders that arrive later, while an agent is still writing files, take the default instead of appearing closed.

Sizing. FILL through `useFillStyle("FileTree")` (`src/style/sizing.ts:244`): every row spans the tree, and the tree spans its parent. A `Container` step caps it.

What the component does not own: reading a file, showing its contents, scrolling, and sorting (the order is the data's).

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

```tsx
<FileTree
  label="Files the agent wrote"
  nodes={fileTreeFrom([
    "app/routes/login.tsx",
    { path: "app/routes/logout.tsx", added: true },
    { path: "app/legacy/redirect.ts", deleted: true },
  ])}
  onValueChange={openFile}
/>
```

```tsx
<Column snug>
  <Row tight>
    <Button ghost small onPress={() => setOpen(fileTreeFolders(nodes))}>Expand all</Button>
    <Button ghost small onPress={() => setOpen([])}>Collapse all</Button>
  </Row>
  <FileTree label="Files changed" nodes={nodes}
    value={picked} onValueChange={setPicked}
    expanded={open} onExpandedChange={setOpen} />
</Column>
```

## 5. Anatomy and look

Anatomy, in the order the docs number it:

1. **Tree.** The root: a column of rows, no pane.
2. **Folder row.** Caret, glyph, name.
3. **Chevron.** The caret of a folder row.
4. **Glyph.** `folder` or `folderOpen` on a folder, `file` on a file, or the node's `icon`.
5. **Name.** The row's text.
6. **File row.** An empty caret cell, glyph, name and, at the end, the status.
7. **Status.** The letter at the row's end.

Metrics. The hand-off does not draw a tree, so every metric is one the kit or the hand-off already uses.

| Part | Metric | Source |
|---|---|---|
| Row | padding 6 vertical, 10 at the end, `10 + 24 * depth` at the start (`paddingStart`); 8 between cells | Listbox's small row, `src/atoms/listbox/listbox.styles.ts:38`; the hand-off's disclosure gap, `tools/v4/handoff/cv-kit-data.js:42` |
| Indent | 24 per level | the hand-off's disclosure content indent (a 16 caret and its 8 gap), `tools/v4/handoff/cv-kit-data.js:42`; a child's caret sits under its parent's glyph |
| Row corner | `platformShape.web.insetRow` (10) | the hovered inset row, `src/molecules/collapsible/collapsible.styles.ts:105-107` |
| Caret | `chevronRight`, 16, `subtle-foreground`, in a 16 cell that a file row keeps empty | `tools/v4/handoff/cv-kit-data.js:42`; `src/molecules/collapsible/collapsible.styles.ts:154-155` |
| Glyph | 16, `subtle-foreground` | the caret's size |
| Name | 14 / 18.2, weight 400, `foreground`; weight 500 on the picked file; one line, takes the remaining width | the hand-off's menu row type, `tools/v4/handoff/cv-kit-overlays.js:41`; Listbox's 18.2 leading and 500 weight, `src/atoms/listbox/listbox.styles.ts:47` |
| Status | `MONO_FONT` 12 / 16, weight 600, ink `statusColors(tokens, tone).ink` | the kit's mono label size, `src/molecules/code-block/code-block.styles.ts:168`; `src/style/status.ts:38-51` |
| Picked row | the accent's soft wash, `tokens["primary-soft"]` | `src/atoms/listbox/listbox.styles.ts:59` |
| Hovered row | `hoverFill(tokens)` through `webHover` | `src/atoms/listbox/listbox.styles.ts:57` |
| Pressed row | the `muted` fill; on Android the surface ripple | `src/atoms/listbox/listbox.styles.ts:56`, `:65` |
| Focus ring | the kit Pressable's ring, inset so a clipping parent such as a `Card` cannot cut it | `INSET_FOCUS_RING`, `src/style/pressable.tsx:65` |
| Row height | 30.2 on the web (18.2 and two 6s), which is the hand-off's compact menu row of 30; `skin.minTarget` (44 or 48) as `minHeight` on iOS and Android | `tools/v4/handoff/cv-kit-overlays.js:41`; `src/style/touch-target.ts:56` |

Status tones: `added` success, `modified` warning, `deleted` error, `renamed` info (`tools/v4/handoff/cv-kit.js:17`), read with the letters and words from phase 29's kit-internal `src/style/file-status.ts`. No text is under 12 px, so `tools/tokens/type-roles.ts` takes no entry. The row reads one corner role, declared as `"molecules/file-tree": ["insetRow"]` in `COMPONENT_ROLES` (`tools/tokens/shape-roles.ts:360`).

Skins per platform. DECISIONS section 6 rules that none of the family's jobs has an iOS or Material 3 control, so the iOS and Android skins are the web skin (`export const iosSkin = webSkin; export const androidSkin = webSkin;`), in the platform's face, with `minTarget: platformMinTarget()` (`src/style/touch-target.ts:64-68`) and `surfaceRipple` (`src/style/ripple.ts:16`). The tree composes no platform control (its only kit part is `Icon`, which is one look everywhere), so the three entries inject nothing and the component is not a divergent build. Section 12, item 6 records the one doubt about the iOS claim.

Solid and glass. The tree is rows of ink and paints no pane in either mode (DECISIONS section 8); its materials role is `inherited`. The hovered and pressed fills go through `withInnerFill`, as Listbox's rows do, so inside a glass `Card` they are ink tints. The picked wash is already translucent. With glass off the tree is byte-identical.

How the docs record it. The hand-off has no `file-tree` renderer, so the component is filed in `tools/v4/repository-components.ts` with its own spec and keyboard table, and its detail page shows its current examples in place of a reference (`test/detail-presentation.test.ts:51`). Section 8 gives the entry.

## 6. Behaviour

Rows. `visibleRows(nodes, isOpen)` in the logic file walks the tree depth first and returns one entry per visible node: the node, its depth, whether it is a folder and open, its position among its siblings, its sibling count, and the index of its parent row. A closed folder's descendants are not in the list and are not mounted.

Expansion state.

| Mode | Stored | A folder is open when |
|---|---|---|
| controlled (`expanded` given at mount) | nothing | its path is in `expanded` |
| uncontrolled | the reader's toggles, a map from path to open or closed | the map has it open; or the map has no entry and the default says open |

The default for a folder the reader has not touched: in `defaultExpanded` when that was given (read once), else open unless `collapsed`. A toggle writes the map (uncontrolled) and calls `onExpandedChange` with every open folder's path in tree order (both modes). A folder keeps its own state while an ancestor is closed.

Selection state. `useControllableState(value, defaultValue ?? null, ...)` (`src/style/use-controllable-state.ts:31-72`). Pressing a file that is not picked sets it and calls `onValueChange(path)`. Pressing the picked file does nothing. Pressing a folder never changes the pick. A `value` that names no visible file selects nothing visible and is kept.

Keyboard map (web; the hook's key handling does not run natively).

| Key | On | Effect |
|---|---|---|
| Tab | outside the tree | focus enters on the cursor row: the picked file if it is visible, else the first row |
| Tab, Shift+Tab | inside the tree | focus leaves; the tree is one tab stop |
| ArrowDown, ArrowUp | any row | moves the cursor to the next or previous visible row; stops at the ends |
| Home, End | any row | first, last visible row |
| ArrowRight | closed folder | opens it; the cursor stays |
| ArrowRight | open folder | moves to its first child, if it has one |
| ArrowRight | file | nothing |
| ArrowLeft | open folder | closes it; the cursor stays |
| ArrowLeft | closed folder or file | moves to the parent folder's row; nothing at the top level |
| Enter, Space | folder | opens or closes it |
| Enter, Space | file | picks it |

In a right-to-left layout ArrowLeft and ArrowRight swap, as the caret does. Moving the cursor never picks a file: selection does not follow focus, because picking a file may load it.

The cursor is `useRovingFocus({ count, active, onActivate, orientation: "vertical", loop: false })` with `onActivate` moving the cursor only, the way Listbox's multi mode keeps focus apart from selection (`src/atoms/listbox/listbox.shared.tsx:286-297`). The row's key handler takes ArrowLeft, ArrowRight and Space itself (Space with the `repeat` guard, Enter left to the Pressable) and passes every other key to the hook's handler, as Listbox's row does (`src/atoms/listbox/listbox.shared.tsx:175-180`). The cursor is stored as a path, not an index, so it survives rows appearing and disappearing above it.

Focus management.

- Opening or closing a folder keeps focus on that folder's row.
- When a row that holds focus leaves the list (a controlled `expanded` change closes an ancestor, or `nodes` drops it), focus moves to its nearest visible ancestor's row, or the first row.
- Picking a file keeps focus on its row.

Roles, names and state.

| | Web | iOS and Android |
|---|---|---|
| Tree | `role="tree"`, `aria-label` | the same `role` and `accessibilityLabel`, on a view kept with `collapsable={false}` |
| Row | `role="treeitem"`, `aria-level` (depth plus one), `aria-setsize`, `aria-posinset` | `role="treeitem"`; no level is exposed |
| Folder | `aria-expanded` | `accessibilityState={{ expanded }}` |
| File | `aria-selected` | `accessibilityState={{ selected }}` |
| Name | the row's `accessibilityLabel` and `aria-label`: `rowLabel(node, status)`, the name then the status word | the same |

The three position attributes are written through one small cast object beside the literal `role`, in the form of `windowedListItem` (`src/style/list-semantics.tsx:53-55`), so no role value is cast (`test/native-roles.test.ts:103-110`). The caret, the glyph and the status letter are hidden from assistive technology. There is no live region: nothing changes without the reader's press.

What iOS and Android announce for the two tree roles is not verified (section 12, item 2). The expanded and selected states are the ones every kit disclosure and list already rely on natively.

Pointer and touch. One press target per row, the whole row: a folder's caret is not a second control. A resting pointer washes the row (`useHover` per row, `src/style/hover.tsx:82`); a press shows the `muted` fill, or the ripple on Android. Rows are at least 44 or 48 tall on iOS and Android.

Phones and narrow panes. No overlay and no drawer form. The name cuts at the tail on one line; the indent stays 24 per level at every width.

Development warnings: two nodes with the same `path` warn once, naming the path, because selection and expansion are keyed by it.

## 7. Motion

- **Caret.** A quarter turn in 180 ms on the kit's ease, through `DisclosureRotation`: a compositor transition on the web, a native-driver timing on devices. This phase adds an optional `degrees` parameter to it (default 180, so `Icon`'s `disclosure` is unchanged) and passes 90, or -90 with `chevronLeft` when `isRTL()`. The 180 ms and the ease stay where they are (`src/style/disclosure-rotation.tsx:13`, `:17`). The quarter-turn caret itself is not new to the kit: Collapsible's iOS skin draws it (`src/molecules/collapsible/collapsible.styles.ts:154-155`).
- **Rows appearing.** On iOS and Android a reader's toggle calls `LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut)` before the state change, as Collapsible (`src/molecules/collapsible/collapsible.shared.tsx:235-242`), with `enableAndroidLayoutAnimations()` once at module scope (`src/molecules/collapsible/collapsible.shared.tsx:193`). The web shows and hides rows at once.
- **Selection, hover, press.** No animation beyond the kit's hover transition.

Reduce Motion. The caret's duration is 0 and the toggle skips `LayoutAnimation` (`src/molecules/collapsible/collapsible.shared.tsx:238`). Nothing loops.

Tuning harness. No obligation. `src/style/disclosure-rotation.tsx` is not listed in `.tuning-harness.json`, no number changes, and the skin holds no motion value. A controlled `expanded` change from the parent is not eased, for the reason Collapsible's is not.

## 8. Work breakdown

Follow `plans/ai-chat/briefs/kit-conventions.md` section 14.2; the steps below name what is specific to this phase.

1. **Rotation.** In `src/style/disclosure-rotation.tsx`, add `degrees = 180` to the props of `DisclosureRotation` (`src/style/disclosure-rotation.tsx:8`) and use it in the web transform and the native interpolation. No caller changes.
2. **Logic.** Create `src/molecules/file-tree/file-tree.logic.ts`, pure, no React Native import:
   - `fileTreeFrom(files)`: trims a leading `./` or `/`, skips empty segments, creates each folder once with its joined prefix as `path`, appends children in arrival order, and for a path seen twice keeps the first position and the later entry's status.
   - `fileTreeFolders(nodes)`: depth first.
   - `visibleRows(nodes, isOpen)`: the row list of section 6.
   - `rowLabel(node, status)`, which reads `STATUS_WORD`; `STATUS_LETTER`, `STATUS_WORD` and `STATUS_TONE` are imported from `../../style/file-status.js` (phase 29's module), not declared here, and `nodeStatusOf` stays this component's resolver (step 4).
   - `parentPath(rows, index)` and `nearestVisible(rows, path)` for the left-arrow move and focus recovery.
3. **Skin.** Create `src/molecules/file-tree/file-tree.styles.ts`: `FileTreeSkin`, `webSkin` with the metrics of section 5 (`indent: 24`, `rowInset: 10`, the row corner read as `platformShape.web.insetRow`, `rowHover: webHover(...)`, `ripple: (tokens) => surfaceRipple(tokens)`, `minTarget: platformMinTarget()`), then `export const iosSkin = webSkin; export const androidSkin = webSkin;`.
4. **Shell.** Create `src/molecules/file-tree/file-tree.shared.tsx`:
   - the two interfaces of section 4 with their JSDoc;
   - `export function nodeStatusOf(node: FileTreeNode)`, a first-match chain in the order `deleted`, `added`, `renamed`, `modified`;
   - `createFileTree(skin)`; inside it a `TreeRow` component of its own, so each row has a hover hook, in the form of Listbox's `ListRow` (`src/atoms/listbox/listbox.shared.tsx:161-168`);
   - the root `View` with `role="tree"`, `accessibilityLabel` and `aria-label` from `label`, `collapsable={false}`, `testID` and `[fill, style]`;
   - each row a `Pressable` with `role="treeitem"`, the state and position attributes of section 6, `style` from the skin with `paddingStart: skin.rowInset + skin.indent * depth`, the roving props from `getItemProps(index)` composed with the anatomy refs (`useComposedRefs`, `src/atoms/listbox/listbox.shared.tsx:168`), and `android_ripple` from the skin;
   - the caret as `<DisclosureRotation expanded={open} degrees={rtl ? -90 : 90}>`, imported by path from `../../style/disclosure-rotation.js` (it stays out of `src/style/index.ts` and `src/style/public.ts`), around an `Icon` whose glyph is `chevronLeft` when `isRTL()` and `chevronRight` otherwise;
   - `enableAndroidLayoutAnimations()` once at module scope.
5. **Entries.** Create `file-tree.tsx`, `file-tree.ios.tsx` and `file-tree.android.tsx`: `export const FileTree = createFileTree(webSkin);` (the platform skin in the other two), a JSDoc summary on the export in the web entry, `export { fileTreeFrom, fileTreeFolders } from "./file-tree.logic.js";` and `export type { FileTreeProps, FileTreeNode } from "./file-tree.shared.js";` in all three, as Board re-exports its helper (`src/organisms/board/board.tsx:8`).
6. **Barrel.** Add `export * from "./file-tree/file-tree.js";` to `src/molecules/index.ts`, in alphabetical order after the `field` line (`src/molecules/index.ts:12`).
7. **Page.** Create `src/molecules/file-tree/file-tree.md` (`plans/ai-chat/briefs/kit-conventions.md` section 10.1). Usage is the first example of section 4. Variants, one fence each: "From paths" (the second example, without `onValueChange`), "Collapsed" (the first example's nodes with `collapsed`), "Status" (a flat list of four files, one per status), "Controlled" (the third example inside the docs' `Stateful` helper, as Accordion's controlled example uses it, `src/molecules/accordion/accordion.md:121`). Do and Don't: a `FileTree` against nested `Collapsible`s; `fileTreeFrom` against hand-built nodes for flat paths; a status boolean against a `Badge` in the name. Examples pass no style and name no mobile platform.
8. **Docs registration.** `docs/src/core/data/components.ts`: add `{ slug: "file-tree", name: "FileTree", category: "Molecules", stageAlign: "start" }` directly after the `commit` row and before the `flow-editor` row (`docs/src/core/data/components.ts:11`). `docs/src/data/nav.config.json`: add `{ "slug": "file-tree", "label": "FileTree", "icon": "list-tree" }` after the `commit` entry of the "Surfaces & data" group (`docs/src/data/nav.config.json:402`); `docs/src/data/nav.ts:9` maps it to the `listTree` glyph (`src/atoms/icon/icon.glyphs.ts:1110`). `docs/src/core/live-scope.ts`: add `FileTree`, `fileTreeFrom` and `fileTreeFolders` to the import and to the scope object, as `applyBoardMove` is in both (`docs/src/core/live-scope.ts:140`, `:171`).
9. **Repository filing.** In `tools/v4/repository-components.ts`, inside the object literal, directly after the `commit` entry and before `"flow-editor"` (`tools/v4/repository-components.ts:43`):

   ```ts
   "file-tree": {
     section: "Surfaces & data",
     after: "commit",
     props: "FileTreeProps",
     tier: "molecule",
     spec: {
       k: "label=Files changed;collapsed?",
       st: "-|hover|focus",
       an: ["Tree", "Folder row", "Chevron", "Glyph", "Name", "File row", "Status"],
       kb: "file-tree",
       w: "fill",
     },
   },
   ```

   `nodes` is not a knob (the knob grammar has no list form, `tools/v4/derive-detail-specs.ts:167-183`); the playground takes it from the page's first example. In `REPOSITORY_KEYBOARD`, before the `flow-editor` row (`tools/v4/repository-components.ts:53-55`), in the same order:

   ```ts
   "file-tree": [
     ["Tab · Shift+Tab", "Enters the tree on the picked file or its first row, and leaves it"],
     ["ArrowUp · ArrowDown", "Moves to the previous or next visible row"],
     ["ArrowRight", "Opens a closed folder; on an open folder, moves to its first child"],
     ["ArrowLeft", "Closes an open folder; otherwise moves to the parent folder"],
     ["Home · End", "First · last visible row"],
     ["Enter · Space", "Opens or closes a folder; picks a file"],
   ],
   ```

   `file-tree` is a key of its own, so the row is required (`tools/v4/derive-detail-specs.ts:302-307`).
10. **Showcase card.** In `REPOSITORY_CARDS`, on the `c-agent-output` card: append `"file-tree"` to `links` and `"FileTree"` to `groupNames`. The scene in `docs/src/sections/data.tsx` is left alone: a tree is several rows, not a line or two, which is the DECISIONS section 9 rule for a joining phase. Then `bun run v4:specs` and `bun tools/v4/derive-showcase.ts`.
11. **Generate.** `bun run docs:gen`.
12. **Platform references.** Add to `PLATFORM-REFERENCES.md`, beside the other AI rows: `| file-tree | Shared | Built | (none: iOS has no file tree control; the HIG's outline view is a desktop control, and an iOS app shows a file hierarchy as lists that push one another) | (none: Material 3 has no tree component; nested content is composed from list items) | [file-tree (Web)](https://www.shadcn.io/ui/file-tree) (shadcn.io File Tree: folders that open and close and files the reader picks, each with a change marker) |`. The row is `Shared` and every skin is the web skin, so `docs/src/core/platform-skins.ts` is unchanged, which `bun run --cwd docs check:skins` confirms.
13. **Public API.** `tools/api/manifest.ts`: `FileTree` as `{ kind: "component", docs: "components/file-tree" }`; `FileTreeProps` and `FileTreeNode` as `{ kind: "type", docs: "components/file-tree" }`; `fileTreeFrom` and `fileTreeFolders` as `{ kind: "utility", docs: "components/file-tree" }`, in the form of `applyBoardMove` (`tools/api/manifest.ts:287`). `bun run check:api --write-snapshot`, then `bun run check:api`.
14. **Materials.** `tools/materials/manifest.ts`, one entry in the form of BadgeGroup's (`tools/materials/manifest.ts:17`): `{"name": "FileTree", "tier": "molecules", "family": "file-tree", "docsRoute": "components/file-tree", "roles": ["inherited"], "target": "I tree rows: caret, glyph, name and status ink on the surface they sit on; the picked, hovered and pressed rows are inner fills.", "unpaintedVariants": "No pane, rim or frame in any state; a tree inside a Card takes the card's material.", "verification": ["inherited-composition", "semantic-state"]}`. `bun run check:materials`.
15. **Interactions.** `tools/interactions/registry.ts`: add `"file-tree"` to `inventory` (`tools/interactions/registry.ts:3-6`) and two `evidence` rows whose `test` strings are the exact titles of tests in `test/file-tree.test.tsx`: `{ id: "file-tree-keyboard", components: ["file-tree"], layer: "unit-web", file: "test/file-tree.test.tsx", test: "the arrow keys move through visible rows, open and close folders, and step to a parent" }` and `{ id: "file-tree-selection", components: ["file-tree"], layer: "unit-web", file: "test/file-tree.test.tsx", test: "pressing a file picks it and pressing a folder only opens or closes it" }`. `e2e/support/state-recipes.ts`, in the form of `listbox`'s (`e2e/support/state-recipes.ts:2165-2170`): `"file-tree": { hover: hover("default", byRole("treeitem", /^index\.ts/)), focus: focus("default", stopIn(byRole("tree"), "treeitem")), pressed: pressed("default", byRole("treeitem", /^index\.ts/)) }`. The hovered and pressed row is a file that is not picked, so the wash is the hover's and not the selection's. The shell reads `useHover`, so add `"file-tree"` in slug order (after `"dropdown"`) to the pinned list at `tools/audit/state-recipes.test.ts:152`. `bun run check:interactions`, `bun test ./tools/audit/state-recipes.test.ts`.
16. **Audit plan.** `tools/audit/plan-specifics.ts`, in the form of the Listbox row (`tools/audit/plan-specifics.ts:210`): `{ slug: "file-tree", families: ["navigation", "data-display"], native: "shared", specifics: ["APG tree: one tab stop, arrows move, right opens or enters, left closes or steps to the parent", "flat rows with `aria-level`, `aria-setsize` and `aria-posinset` on the web", "selection does not follow focus; only files are picked", "uncontrolled folders that arrive later take the default", "status precedence deleted, added, renamed, modified, with the word in the row's name", "the caret and the arrow keys mirror in a right-to-left layout"] }`.
17. **Axes.** `tools/axes/registry.ts`: add `import { nodeStatusOf } from "../../src/molecules/file-tree/file-tree.shared.tsx";` beside the `leadOf` import (`tools/axes/registry.ts:76`) and `subject({ id: "FileTree.node status", components: ["FileTree"], pages: ["file-tree"], resolver: "src/molecules/file-tree/file-tree.shared.tsx#nodeStatusOf", members: ["deleted", "added", "renamed", "modified"], resolve: nodeStatusOf })`, in the form of `StackedList.item badge` (`tools/axes/registry.ts:506`). If the resolver scan reads the expansion precedence as an axis, list it in `tools/axes/not-axes.ts` with the reason. `bun run axes:record`.
18. **Shape roles.** `tools/tokens/shape-roles.ts`: add `"molecules/file-tree": ["insetRow"]` to `COMPONENT_ROLES` (`tools/tokens/shape-roles.ts:360`). `bun run designmd:gen`.
19. **Tests.** Section 10.
20. **Generated references.** `bun run agent-docs:gen`.
21. **Size.** Build and measure the three bundles before and after against `JS_MAX_GZIP` (`scripts/check-size.ts:153`); raise it in the same commit, with the measured figures in the file's own comment form, only if the kit crosses it. `NAMED_IMPORT_BUDGETS` (`scripts/check-size.ts:381`) is unchanged.
22. **Changeset.** Create `.changeset/file-tree.md`, `"@nannier/canvas": minor`: "Add FileTree, a new public molecule and the kit's first tree: the files an agent changed as folders that open and close and files the reader picks. It takes typed nested nodes with a status boolean per node (added, modified, deleted, renamed), holds or reports the picked file and the open folders, and is a real tree for a keyboard and a screen reader: one tab stop, arrow keys, levels. `fileTreeFrom` builds the nodes from flat paths and `fileTreeFolders` lists every folder for an expand-all. Minor justification: one new public component (FileTree) with its types (FileTreeProps, FileTreeNode) and two public utilities (fileTreeFrom, fileTreeFolders)."
23. **Verify** (section 10) and commit with the repository's author identity.

## 9. Chat integration

Nothing in Chat changes in this phase. `src/organisms/chat/` is not edited.

A tree reaches a thread as a `body` row (phase 08's field):

```tsx
{ id: "m9", role: "assistant", content: "", body: <FileTree label="Files changed" nodes={fileTreeFrom(paths)} onValueChange={openFile} /> }
```

The tree is FILL, so it takes the row's content column (86 percent of the thread in the default layout, the reading column less 4 px in `assistant`, the full width in `terminal`; phase 08, section 5). A thread that shows the picked file puts a `CodeBlock` in the next `body` row of the same turn (order inside a turn is the order of rows), driven by the app's own state; the tree does not load or show file contents. Because the tree is one tab stop, a thread with several trees stays quick to move through.

## 10. Tests and verification

**`test/file-tree.test.tsx`** (a new file; web entry, inside `ThemeProvider`, state read through `aria-*`):

- Roles: the root is a `tree` with its label; rows are `treeitem`s with `aria-level`, `aria-setsize` and `aria-posinset`; a folder has `aria-expanded`; a file has `aria-selected`.
- Defaults: every folder open; `collapsed` closes them all; `defaultExpanded` opens exactly its paths and beats `collapsed`.
- Uncontrolled expansion: a toggle hides and shows a folder's rows; `onExpandedChange` receives every open folder path in tree order; a folder closed inside a closed parent is still closed when the parent reopens.
- Late nodes: after a rerender with a new folder in `nodes`, the new folder is open by default and a folder the reader closed is still closed.
- Controlled expansion: a toggle calls `onExpandedChange` and the rows do not change until `expanded` does.
- Selection: titled exactly "pressing a file picks it and pressing a folder only opens or closes it". Also: `defaultValue`, controlled `value`, `value={null}`, pressing the picked file calls nothing.
- Keyboard: titled exactly "the arrow keys move through visible rows, open and close folders, and step to a parent". Also: Home and End; no wrap at the ends; Space and Enter on a folder and on a file; moving the cursor does not pick.
- Tab stops: exactly one row has `tabIndex` 0, the picked file's when visible and the first row's otherwise.
- Focus recovery: with focus on a file, a controlled `expanded` change that closes its folder moves focus to the folder's row.
- Status: the letter is drawn, the row's name ends with the word, `deleted` with `modified` draws D.
- Duplicate paths warn once.
- Reduce Motion, with `AccessibilityInfo.isReduceMotionEnabled` spied to resolve true as `test/reduced-motion.test.tsx:20` does: an open folder's caret wrapper carries a 0 ms transition (`src/style/disclosure-rotation.tsx:17`). The `LayoutAnimation` skip cannot be seen in a web test, because the web never calls it (`supportsNativeDriver` is false there, `src/style/motion.ts:54`); it is checked by eye on a device.
- Materials: the tree under `<ThemeProvider glass>` holds no material node and equals the solid tree.

**`test/file-tree-logic.test.ts`** (a new file): `fileTreeFrom` (nesting, one folder per prefix, arrival order, a leading `./` and `/`, empty segments, strings and objects mixed, a repeated path), `fileTreeFolders`, `visibleRows` (depth, sibling position and count, parent index, closed folders skipped), `rowLabel`, `nearestVisible`.

**`test/file-tree-look.test.ts`** (a new file, modelled on `test/code-block-look.test.ts:59-65`): for both schemes and the five palettes, the four status inks, `foreground` and `subtle-foreground` hold 4.5:1 on `background` and `card`, and on each of them under the picked wash and under the hover fill.

**Existing suites to extend.**

- `test/skins-smoke.test.tsx`: a row in the form of Collapsible's (`test/skins-smoke.test.tsx:216`): `{ name: "FileTree", dir: "molecules/file-tree", file: "file-tree", props: { label: "Files", nodes: [{ path: "app", name: "app", children: [{ path: "app/index.ts", name: "index.ts", modified: true }] }] } }`.
- `test/anatomy-parts-data.test.tsx`: a tree with one open folder holding one file with a status registers `["Chevron", "File row", "Folder row", "Glyph", "Name", "Status", "Tree"]` (the Collapsible case at `test/anatomy-parts-data.test.tsx:24-25` is the model). Each part is registered on its first row only.
- The rotation change of step 1 is covered in `test/file-tree.test.tsx` by one more case: on the web an open folder's caret wrapper carries a 90 degree rotation, and `<Icon chevronDown disclosure expanded />` still carries 180.

**Focused commands.**

```bash
bun test ./test/file-tree.test.tsx ./test/file-tree-logic.test.ts ./test/file-tree-look.test.ts
bun test ./test/skins-smoke.test.tsx ./test/anatomy-parts-data.test.tsx ./test/axes.test.ts ./test/reduced-motion.test.tsx
bun test ./test/design-rules-shells.test.ts ./test/design-rules-source.test.ts ./test/design-rules-shape.test.ts ./test/design-rules-type-floors.test.ts
bun test ./test/touch-target-coverage.test.ts ./test/platform-references.test.ts ./test/native-roles.test.ts
bun test ./test/docs-showcase.test.ts ./test/docs-library.test.ts ./test/detail-presentation.test.ts ./test/detail-specs.test.ts ./test/docs-platform-content.test.ts
bun test ./tools/audit/state-recipes.test.ts ./tools/audit/checklists.test.ts ./tools/docgen/doc-structure.test.ts
bun run check:api && bun run check:materials && bun run check:interactions && bun run v4:specs:check
bun run check:docs-components
bun run --cwd docs check:skins && bun run --cwd docs check:nav
bun run typecheck
```

Once for the phase: `bun run docs:gen:check`, `bun run agent-docs:gen:check`, `bun run designmd:gen:check`, `bun run --cwd docs typecheck`, the build and `check-size`. No CI run and no full suite.

**By eye.** `/components/file-tree`:

- Web, iOS, Android; light and dark; solid and glass (the two must match); 390 and 1440 wide.
- Four levels of nesting; a long name cutting before a status letter; all four statuses; a picked file under a resting pointer.
- Keyboard on the web: the ring on the cursor row, every key of section 6, focus recovery.
- VoiceOver and TalkBack on a device: what a folder row and a file row say, and whether the expanded and selected states are spoken (section 12, item 2).
- A right-to-left run: the indent side, the caret's glyph and turn, the arrow keys.
- Reduce Motion on: the caret and the rows land at once.
- The largest system font size on iOS and Android.
- The Icon page's disclosure example and the Accordion page's activity look, the two places that draw `Icon disclosure` (`docs/src/core/examples/atoms/icon/example-8.tsx:8`, `src/molecules/accordion/accordion.activity.tsx:13`), to confirm the half turn is unchanged after step 1.

The report ends with the Preview block for `components/file-tree`.

## 11. Acceptance criteria

- [ ] `FileTree`, `fileTreeFrom` and `fileTreeFolders` are exported from `@nannier/canvas` with `FileTreeProps` and `FileTreeNode`; nothing else of this phase is public.
- [ ] No string enum, no `style` restyle and no class hook in the API; a node's status is four booleans resolving `deleted`, `added`, `renamed`, `modified`; a node with `children` is a folder.
- [ ] `value`, `defaultValue` and `onValueChange` work controlled and uncontrolled, with `null` for a controlled empty pick; only files are picked.
- [ ] `expanded`, `defaultExpanded`, `onExpandedChange` and `collapsed` work controlled and uncontrolled; folders start open by default; a folder added later takes the default.
- [ ] The root is a `tree` and each row a `treeitem` on all three platforms with no role cast; the web rows carry level, set size and position; folders report expanded and files report selected.
- [ ] The tree is one tab stop on the web; every key of section 6 works; moving the cursor never picks; left and right swap in a right-to-left layout.
- [ ] Focus never falls out of the tree when a focused row leaves it.
- [ ] A closed folder's rows are not mounted.
- [ ] Indentation is the skin's `paddingStart` of 24 per level; no call site passes a style.
- [ ] The status is a letter in the status ink with the word in the row's name; nothing relies on colour alone; the letters, words and tones are imported from phase 29's `src/style/file-status.ts` and not declared in this phase.
- [ ] One look on the web, iOS and Android; rows meet the 44 and 48 floors on devices; `PLATFORM-REFERENCES.md` has the `Shared` row; `docs/src/core/platform-skins.ts` is unchanged.
- [ ] No material node in solid or glass; the two trees are identical.
- [ ] The caret turns a quarter in 180 ms and lands at once under Reduce Motion; `Icon disclosure` still turns 180 degrees.
- [ ] `components/file-tree` renders with its playground, anatomy, states and keyboard table; `c-agent-output` links `file-tree`.
- [ ] `file-tree` is declared before `flow-editor` in `REPOSITORY_COMPONENTS`, `REPOSITORY_KEYBOARD` and `ENTRIES`, directly after `commit`.
- [ ] API, materials, interactions, state recipes, hover list, audit plan, axes and shape-role registries each have their entry and their check passes.
- [ ] The focused commands of section 10 pass; the changeset is a minor naming only `@nannier/canvas`.

## 12. Risks and open questions

1. **A real tree, where the source ships buttons.** Decided: `tree` and `treeitem` roles, one tab stop and arrow keys. The roles are in React Native's type and native parser and React Native Web writes the attributes, so nothing is cast or emulated. The cost is a keyboard model the source's readers do not have, and it is the standard one for a tree.
2. **What the tree roles say natively is unverified.** This phase read the type and the parser, not a device. iOS may give `tree` and `treeitem` no trait, and neither platform exposes a level through React Native. Recommended: ship the roles, rely on the expanded and selected states and the row's name, and check with VoiceOver and TalkBack in the by-eye pass. If a platform announces something wrong or drops the row, spell the roles for the runtime in a `src/style/tree-role.ts` this phase would add, as `src/style/listbox-role.ts` does for the listbox (the web keeps the tree roles, devices get `list` and `listitem`), and add that file to the two allowed by `test/native-roles.test.ts:103-110`.
3. **Folders start open.** The source's demo opens every folder and the job is to show what changed, so the default is open and `collapsed` is the named off word. A tree with hundreds of files then mounts every row; item 9 covers that.
4. **Two public utilities beyond the DECISIONS table.** DECISIONS section 2 lists `FileTree` alone. Decided: export `fileTreeFrom` and `fileTreeFolders`, on the `applyBoardMove` precedent, because an agent emits flat paths and every consumer would otherwise write the same two functions (the source's own page ships `toTree` as copy-and-paste code). If the owner prefers no utilities, both stay in the logic file, the docs examples lose "From paths" and "Controlled", and nothing else changes.
5. **`renamed` is an addition.** The source has three statuses. Decided: four, so the `files` of a `Commit` pass to `fileTreeFrom` unchanged. The letters, words and tones come from `src/style/file-status.ts`, which phase 29 creates, so `Depends on` names 29, which DECISIONS section 2 does not list. Recommended: add 29 to this phase's dependency cell there.
6. **Does iOS ship a control for this job?** DECISIONS section 6 says no component of the family has one, and this phase follows it: one shared look and a none note. The doubt: SwiftUI has `OutlineGroup` and hierarchical `List`s, which draw indented rows with a trailing disclosure caret, mainly in sidebars; the HIG's outline view page covers the desktop only. This phase did not open the HIG to confirm that. Recommended: keep the shared look, since a file tree in a conversation is content and not a sidebar, and word the none note as in step 12. If the owner reads `OutlineGroup` as the control for the job, the iOS skin needs its own row (a trailing caret, 44 pt grouped rows), the row becomes `Light`, and the phase grows by a skin and its three-up registration.
7. **Indent of 24, not the source's 16.** 24 is the hand-off's disclosure indent and aligns a child's caret under its parent's glyph. At 390 wide, five levels use 120 px of indent. If deep trees crowd on a phone, 16 (the caret cell alone) is the fallback; it has no alignment to recommend it.
8. **No per-row actions.** AI Elements has a `FileTreeActions` slot beside a file. Dropped here: it needs a shell row with sibling buttons on every row and a seam rule for their slop, which is the Commit header's problem multiplied by the row count. It can be added later as a typed `actions` list on the node without a break.
9. **No windowing.** Every visible row is mounted, each folder with one `Animated.Value` on devices. Fine for the tens of files an agent changes; a tree of thousands of visible rows needs a windowed list, which the flat row model allows later (the rows are already an array with set size and position).
10. **No type-ahead.** The ARIA pattern lets a letter jump to the next matching row; `useRovingFocus` has no such key and the hand-off's listbox table promises it only for the listbox. Not in this phase.
11. **Web rows are 30 tall on a touch screen.** The web skin has no touch floor, as Listbox's has not (its rows are a recorded gap, `test/touch-target-coverage.test.ts:97`). Decided: ship at 30 on the web. `usePointerCoarse` (`src/style/pointer.ts:38`) could raise the floor on a coarse pointer; no kit component does that yet, so it is a kit-wide decision.
12. **`DisclosureRotation` gains a parameter.** A shared style file changes. The default keeps its one caller, `Icon`'s `disclosure`, at 180 degrees, and the by-eye pass checks both places that draw it.
13. **Not a general tree view.** The names, glyphs and statuses are a file tree's. A settings tree or an outline of headings would want other glyphs, multi-select or checkboxes. Decided: keep the scope; `icon` on a node is the only opening.
14. **A status on a folder.** The booleans are on every node, so a folder may carry one (a new directory). The source shows them on files only. Kept, since forbidding it needs a rule and gains nothing.
15. **`value` uses `null` for a controlled empty pick.** `useControllableState` treats `undefined` as uncontrolled, so "controlled, nothing picked" needs a value; the charts already use `null` for it.
16. **`LayoutAnimation` with many rows.** Opening a folder of a hundred files eases a hundred rows in. If that stutters on a device, skip the ease above a row count; decide in the by-eye pass.
17. **The status inks over the picked wash.** `test/file-tree-look.test.ts` checks 4.5:1 for each status ink over the accent's soft wash in ten looks. If one fails, the picked row draws its status in `foreground`; decide from the test's output.
18. **Size.** One small molecule and two helpers; measure and raise with figures only if the ceiling is crossed.

Not verified in this phase:

- The two examples on the shadcn.io page and the exact status values (unreadable or not shown in the facts file).
- What VoiceOver and TalkBack announce for `tree` and `treeitem`, and whether any native screen reader conveys depth.
- The HIG's position on outlines for iOS (item 6).
- React Native Web's handling of the position attributes was read in its `createDOMProps` module, not seen in a browser's accessibility tree.
- Whether the resolver scan (`tools/axes/resolver-sites.ts`) reads the expansion precedence as an axis (step 17).
- Whether the docs generator accepts a function call (`fileTreeFrom(...)`) inside a fence the way Board's page uses `applyBoardMove` inside a handler (`src/organisms/board/board.md:148`); the scope entry is the same, the position in the expression differs.