# shadcn.io facts: Sandbox

Behaviour reference only. Source page: https://www.shadcn.io/ui/sandbox (read 2026-12-05; fetched: true). Kind on shadcn.io: **component**.
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

A small live playground for tutorials and docs: the reader edits HTML, CSS and JavaScript files and sees the resulting page in a sandboxed iframe, with a console capturing what the scripts log. There is no bundler, so JSX, TypeScript and npm imports do not run. Use Code Editor alone to show editable code without running it.

## Parts and props

### SandboxProvider

Holds the files and draws the bordered box; every part reads from it. Needs a height; panes fill it and scroll inside.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `files` | `SandboxFiles (path -> code)` |  | Controlled files. |
| `defaultFiles` | `SandboxFiles` | {} | Initial files, read once at mount. |
| `onFilesChange` | `(files: SandboxFiles) => void` |  | Called with every file after each edit. |
| `defaultActiveFile` | `string` | first file | File the editor opens on. |
| `delay` | `number` | 500 | Ms after last edit before preview reruns. |
| `className` | `string` |  | Merged classes (demos give a height). |

### SandboxLayout

Places parts side by side at 42rem width and above, stacked below.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  |  |

### SandboxTabs

Tabs root to switch views in one space; keeps every panel mounted so the console keeps receiving logs.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` | `string \| null` |  | Controlled active tab. |
| `defaultValue` | `string` | 0 | Initial tab. |
| `onValueChange` | `(value: string) => void` |  | Called with chosen tab. |
| `orientation` | `horizontal \| vertical` | horizontal |  |
| `render` | `ReactElement \| function` |  |  |
| `className` | `string` |  |  |

### SandboxTabsList

Tab strip.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `activateOnFocus` | `boolean` | false | Arrow focus also activates. |
| `loopFocus` | `boolean` | true | Arrow wraps. |
| `variant` | `default \| line` | line |  |
| `render` | `ReactElement \| function` |  |  |
| `className` | `string` |  |  |

### SandboxTabsTrigger

Single tab.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` | `string` |  | Tab value. |
| `disabled` | `boolean` |  | Disable tab. |
| `nativeButton` | `boolean` | true |  |
| `render` | `ReactElement \| function` |  |  |
| `className` | `string` |  |  |

### SandboxTabsContent

Tab panel.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` | `string` |  | Matches trigger. |
| `keepMounted` | `boolean` | false | Keep in DOM when hidden. |
| `render` | `ReactElement \| function` |  |  |
| `className` | `string` |  |  |

### SandboxCodeEditor

Editor with syntax display, optional file tabs and line numbers; built as textarea.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `readOnly` | `boolean` | false | Readable and copyable only. |
| `showLineNumbers` | `boolean` | false | Number lines. |
| `showTabs` | `boolean` | false | A tab per file above the code. |
| `wrapContent` | `boolean` | false | Wrap long lines. |
| `className` | `string` |  |  |

### SandboxFileExplorer

Nav list of files; open file button has aria-current. Becomes a row under 42rem.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  |  |

### SandboxPreview

Sandboxed iframe running the built page, with a Run again button.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `showRefreshButton` | `boolean` | true | Show Run again button. |
| `title` | `string` | Preview | Iframe accessible name. |
| `className` | `string` |  |  |

### SandboxConsole

Log region named Console with a Clear console button; each line carries data-level mirroring its level.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  |  |

## States

- Run state: preview reruns after delay ms of idle edits as a new document with a clean console.
- Active file.
- Active tab (Code, Preview, Console).
- readOnly editor.
- Narrow (below 42rem) stacked layout vs wide side by side.
- Console line levels: log, info, warn, error, debug, plus uncaught errors and unhandled rejections.
- Console capped at last 200 lines.

## Behaviour rules

- Preview is one page built from the first HTML file. A link to a CSS file and a script src to a JS file are replaced with the file's code inline. Unlinked CSS goes at start of head and unlinked JS at end of body, in object order; .mjs runs as a module; JSON and TypeScript files open in the editor but are not added alone (a script src linking one inlines it as plain JS).
- Reruns delay ms (default 500) after the last edit; Run again restarts at once from current files. Owner: component.
- A forwarding script in the frame sends console log, info, warn, error, debug, uncaught errors and unhandled rejections to SandboxConsole; errors show name and message; non-string values show as JSON. console.table and console.dir never reach it.
- Console empties on each rerun; it needs a SandboxPreview rendered in the same provider even if hidden in a tab.
- Files can't import each other; only a module can import a full CDN URL.
- defaultFiles read once at mount; use files and onFilesChange for controlled swap or saving.
- Editor keys: Tab inserts spaces up to next tab stop or indents all selected lines; Shift+Tab outdents; Enter keeps indentation and goes one step deeper after an opening bracket; Escape then Tab leaves the editor.
- Frame sandbox allows scripts, forms and dialogs only, no same-origin, so localStorage, sessionStorage and cookies throw; network stays open.
- Files owner: provider (controlled by app if files passed).

## Keyboard and accessibility

- Editor is a textarea named after the open file.
- Preview iframe named by title (default Preview).
- Console is a role log region named Console; Clear console and Run again buttons are labeled.
- File list is a nav landmark named Files; open file button has aria-current.
- SandboxTabs keep the Tabs keyboard model (arrows, Home, End).
- With readOnly, Tab moves focus normally.
- Hint text: Tab indents. Press Escape, then Tab or Shift+Tab, to move focus out of the editor.

## Composed from

- Code Editor
- Tabs
- Button
- Resizable (related)
- Prose (related)
- Dialog (related)
- Tooltip (related)

## Dependencies

- Base UI Tabs (component itself)
- Code Editor component (component itself)
- iframe with sandbox attribute and srcdoc-like generated document (component itself)
- window postMessage style console forwarding (component itself, inferred)
- Browser CSS container sizing at 42rem (component itself)

## Browser-only mechanisms

- iframe sandbox with allow-scripts, allow-forms, allow-modals-equivalent permissions
- Generated HTML document with inlined link and script tags
- Console method patching in the frame
- textarea overlay editor with tab-key handling
- Browser engine executing arbitrary HTML, CSS, JS
- CSS container query at 42rem for layout
- Opaque-origin storage errors

## Data shapes

- SandboxFiles: object from path (like /index.html, /styles.css, /script.js) to code string.
- Console entry: { level: log|info|warn|error|debug, text } (level inferred from data-level).
- onFilesChange receives the full SandboxFiles.

## Examples on the page

- [object Object]
- [object Object]
- [object Object]

## AI Elements equivalent

AI SDK Elements Sandbox was a different thing (a card for agent-run code); on shadcn.io those parts moved to Sandbox Run. This Sandbox is a new editor and runner with no Elements counterpart stated.

## Notes

Provider needs an explicit height (demos use h-96 style class). Layout breakpoint 42rem. Default delay 500 ms. Console keeps 200 lines.

## Unverified

- Exact syntax-highlighting engine used by the editor is not on this page (it defers to Code Editor).
- Whether the console entry text format uses a prefix per level is not stated.
- How the editor overlays highlighted text on the textarea is inferred from the anatomy and a11y notes.
