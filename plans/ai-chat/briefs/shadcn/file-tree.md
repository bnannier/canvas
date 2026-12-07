# shadcn.io facts: File Tree

Behaviour reference only. Source page: https://www.shadcn.io/ui/file-tree (read 2026-12-05; fetched: true). Kind on shadcn.io: **pattern** (a documented composition with no installable file of its own).
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

Shows the files an agent changed in one turn as folders that open and close and files the reader can pick, with the picked file marked. Put it under a reply that touched several files. For one file use a Tool line; for large browsable trees use Tree View.

## Parts and props

### FileTreeNode (demo function, not a library export)

Recursive renderer: folder nodes render a Collapsible whose trigger is a ghost small Button with chevron, folder icon and name; children in CollapsibleContent indented with inline-start margin. File nodes render a ghost small Button with file icon and name.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `node` | `FileNode` |  | The node to render. |
| `onSelect` | `(path: string) => void` |  | Called with the file path when picked. |
| `selected` | `string` |  | Currently selected path. |

### Collapsible / CollapsibleTrigger / CollapsibleContent

Folder open and close; demo sets defaultOpen on every folder.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `defaultOpen` | `boolean` |  | Remove to start closed; can be a condition so only the folders along one file's path open. |
| `open` | `boolean` |  | Controlled; use with a Set of open paths. |
| `onOpenChange` | `(open: boolean) => void` |  | Receives new state. |

### Button

Used for folder triggers and file rows with variant ghost and size sm; aria-current true on the picked file.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `variant` | `string` |  | ghost |
| `size` | `string` |  | sm |

### Status marker (Change status demo)

File node status draws A, M or D at row end in success, warning, destructive colors; screen reader hears the word after the name.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `status` | `added \| modified \| deleted` |  | On the file node. |

## States

- Folder open or closed (demo default open).
- File selected (accent background plus aria-current) or not.
- File change status: added, modified, deleted (Change status demo).
- Chevron rotated 90 degrees when open; mirrored for RTL.

## Behaviour rules

- Picking a file sets selected path in app state; what happens next is app choice (such as showing its contents in a Code Block). Owner: app holds selected; component holds folder open state unless controlled.
- Folders toggle with Enter or Space; files in a closed folder are skipped by Tab.
- Expand all and Collapse all: app holds a Set of open folder paths, passes open per folder and updates in onOpenChange.
- toTree(paths) builds nested nodes from flat paths: splits on slash, creates folders as needed, de-duplicates via Set, keeps arrival order (sort first for alphabetical).
- Chevron rotates with a transition that is turned off for reduced motion.
- Children indent by a 1rem inline-start margin.

## Keyboard and accessibility

- Folder is a button with aria-expanded.
- File is a plain button; aria-current marks picked file.
- Icons aria-hidden.
- No tree role and no arrow-key navigation: Tab reaches every folder and every file in open folders; Enter or Space opens a folder or picks a file.
- RTL: ms-4 indent flips and chevron mirrors; open chevron points down in both directions.
- Reduced motion: chevron transition disabled via motion-reduce.

## Composed from

- Collapsible
- Button
- Code Block (to show picked file)
- Message
- Scroll Area (related)
- Badge (related)
- Tree View (alternative)
- Tool (alternative)
- Trace (related)

## Dependencies

- Base UI Collapsible (component itself)
- lucide-react ChevronRightIcon, FileIcon, FolderIcon (component itself)
- cn utility (component itself)
- AI SDK useChat messages and tool-writeFile parts (example only)

## Browser-only mechanisms

- CSS group-aria-expanded rotate transition on the chevron
- CSS dir(rtl) selectors for mirroring
- Logical margin ms-4
- Collapsible height animation
- Tab order skipping hidden content
- aria-current attribute

## Data shapes

- FileNode: { children?: FileNode[], name: string, path: string, type: "file" | "folder" }, plus optional status for the Change status demo.
- AI SDK: tool-writeFile parts in output-available whose input has path; flatMap to array of paths, then toTree.

## Examples on the page

- [object Object]
- [object Object]

## AI Elements equivalent

AI SDK Elements File Tree: FileTree (with expanded and selection state), FileTreeFolder, FileTreeFile (calls onSelect with its path; FileTreeActions render next to the button, not inside it), FileTreeIcon, FileTreeName, FileTreeActions.

## Notes

Demo container is max-w-xs, text-sm, py-6, column flex filling width. Rows are full-width left-aligned small ghost buttons. Folders start open by default.

## Unverified

- Exact status field values on nodes are inferred from added, modified, deleted letters A, M, D.
- Change status demo source is not shown on the page.
