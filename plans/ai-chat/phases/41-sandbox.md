# Phase 41: Sandbox → Sandbox

> The owner selected the open-in-browser fallback for the Sandbox preview on web on 2026-12-06. Compose the Phase 40 fallback in the preview pane.

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/sandbox |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/sandbox.md` |
| Kind | New kit component |
| Canvas exports | `Sandbox`; types `SandboxProps`, `SandboxFile`. Kit-internal, not public: `buildSandboxDocument` |
| Tier and directory | organism, `src/organisms/sandbox/` |
| Docs page | `components/sandbox`, new |
| Depends on | 38 (`CodeEditor`, its `flush`, `headerless`, `rows`, `maxRows`, `accessibilityLabel` and `language`); 40 (`WebPreview`, its `html` path, `accessibilityLabel`, `flush`, `headerless`, `grow`, `consoleOpen` and `onConsoleOpenChange`, its console capture and its fallback, and the `WebPreviewLog` type) |
| Unblocks | none |
| Size | M: a composition of three kit components with one pure document builder, a debounce, a container-measured layout and the full docs and registry filing of a new organism |
| New capability needed | none of its own. The live page is phase 40's web view capability; where that is missing the preview pane draws phase 40's fallback and the editor keeps working |

## 1. What the shadcn component does

A small live playground for tutorials and documentation: the reader edits HTML, CSS and JavaScript
files and sees the resulting page in a sandboxed frame, with a console that lists what the scripts
logged. There is no bundler, so JSX, TypeScript and package imports do not run.

**Parts.**

- **Provider.** Holds the files, a map from a path to its code, and draws the bordered box every
  other part sits in. The app may hold the files (`files` with `onFilesChange`, which receives
  every file after each edit) or leave them to the component (`defaultFiles`, read once). It also
  takes the file the editor opens on (default: the first) and `delay`, the idle time after the
  last edit before the preview reruns (default 500 ms). It needs a height; the panes fill it and
  scroll inside.
- **Layout.** Places its children side by side at a container width of 42rem and above, stacked
  below.
- **Tabs, tab list, trigger, panel.** An alternative to the layout: one space switched between
  Code, Preview and Console. Panels stay mounted so the console keeps receiving lines while
  hidden. The tabs keep the usual model: arrows, Home, End, optional activation on focus, looping,
  a line or a default look, a vertical orientation, a disabled trigger.
- **Code editor.** The Code Editor with optional file tabs above it, line numbers, wrapping and a
  read-only flag. It is named after the open file.
- **File explorer.** A navigation list of the files named "Files"; the open file's button is
  marked current. It becomes a row below 42rem.
- **Preview.** The sandboxed frame running the built page, named "Preview" by default, with a
  "Run again" button that can be hidden.
- **Console.** A log region named "Console" with a "Clear console" button. Each line carries its
  level.

**States, and who owns each.**

| State | Owner |
|---|---|
| The files | the component, or the app when controlled |
| The open file | the component (an initial value from the app) |
| The active tab (Code, Preview, Console) in the tabbed composition | the component, or the app when controlled |
| The built document and its run | the component |
| Console lines, at most the last 200 | the component |
| Narrow or wide arrangement | derived from the container's width |
| Read-only editor | the app |

**Rules.**

- The preview is one page built from the first HTML file. A `link` to a CSS file and a `script`
  whose `src` names a JavaScript file are replaced by that file's code inline. CSS files that
  nothing links go at the start of the head, and JavaScript files that nothing links at the end of
  the body, in the files' own order. A `.mjs` file runs as a module. JSON and TypeScript files
  open in the editor but are not added on their own; a `script src` that names one inlines it as
  plain JavaScript.
- The preview reruns `delay` ms after the last edit, as a new document with a clean console. Run
  again restarts at once from the current files.
- A forwarding script in the frame sends `console.log`, `info`, `warn`, `error` and `debug`,
  uncaught errors and unhandled rejections to the console. Errors show their name and message;
  values that are not strings show as JSON. `console.table` and `console.dir` never arrive.
- The console needs a preview in the same provider, even one hidden in a tab.
- Files cannot import each other. Only a module can import, and only a full CDN address.
- The frame allows scripts, forms and dialogs, with no same origin, so storage and cookies throw.
  The network stays open.
- The editor's keys are the Code Editor's: Tab indents, Shift+Tab outdents, Enter keeps
  indentation, Escape then Tab leaves. With read-only, Tab moves focus.

**Unverified** (from the facts file): which highlighting engine the editor uses, which the page
defers to Code Editor; whether a console line's text carries a prefix per level; how the editor
overlays its highlighted text, which the facts infer.

## 2. What Canvas has today

**Nothing runs code.** The kit has no playground and, before phases 38 and 40, neither an editor
nor a page surface. `SandboxRun` (phase 33) is a different component: a card for code an agent
already ran, which runs nothing.

**What this phase composes.**

- `CodeEditor` (phase 38, `plans/ai-chat/phases/38-code-editor.md`): `value`, `onChangeText`,
  `language`, `accessibilityLabel`, `numbered`, `wrap`, `readOnly`, `headerless`, `flush`, `rows`,
  `maxRows`.
  A divergent build (it injects `Button`), so it arrives here as a part.
- `WebPreview` (phase 40, `plans/ai-chat/phases/40-web-preview.md`): `html`, `accessibilityLabel`,
  `headerless`, `flush`, `grow`, `console`, `consoleOpen`, `onConsoleOpenChange`, `consoleLabel`,
  `onLog`, `children`. It inlines the
  console bridge into an `html` document, keeps captured lines to the last 200, empties them on a
  new document, and draws a notice where no page surface exists. Also a divergent build.
- `Tabs` is a row of triggers with no panels: `tabs`, `active`, `defaultActive`, `onSelect`
  (`src/organisms/tabs/tabs.shared.tsx:133-142`), the `pills` and `underline` looks
  (`:148-150`), a per-tab `disabled` and `icon` (`:125-131`). A row longer than its container
  pans in an overflow scroller unless `wrap` is set (`:154-161`). It takes no accessible name for
  its tablist and draws no panels: `TabsProps` (`:133-174`) holds no `label`, and the row is a
  bare `accessibilityRole="tablist"` (`:630`). It is a divergent build
  (`docs/src/core/platform-skins.ts:137`).
- `Button` with `ghost` and the 28 px `compactIcon` box
  (`src/atoms/button/button.shared.tsx:126`, `:132-133`); the `refreshCw` glyph
  (`src/atoms/icon/icon.glyphs.ts:1487`).

**Layout machinery.**

- A component that switches arrangement measures its own width:
  `useContainerBreakpoint(map, options)` with `seedViewport`
  (`src/style/container.ts:111`, `:101`). A `Responsive` map is desktop-first: `base`, then an
  override at or below a breakpoint key (`src/style/responsive.tsx:65`). The steps are `sm` 640,
  `md` 768, `lg` 1024 (`src/style/tokens.ts:949-952`). 42rem is 672 px, which is on no step.
- `useControllableState` (`src/style/use-controllable-state.ts:31`), `useFillStyle`
  (`src/style/sizing.ts:244`), `useReducedMotion` (`src/style/motion.ts:183`).

**Frame metrics.** The code card: sunken fill, 1 px border, the `codeCard` corner
(`src/molecules/code-block/code-block.styles.ts:79`, `:89`, read from
`platformShape.web.codeCard`, `src/style/platform-shape.ts:92`), and its 36 px header band
(`:141`) with 14 start and 12 end (`:155-156`), 8 start, 6 top and 0 bottom when the band hosts
a tab strip (`:163`), and a mono 12 / 16 label (`:167`).

**Docs and registries.** Each is cited at its step in section 8.

## 3. Conversion decisions

**Kind: new kit component.** It is a composition, but the document builder, the rerun timing and
the arrangement are behaviour an app should not rewrite, and DECISIONS section 2 fixes it as its
own export.

**Fallback first.** Where no page surface exists (the web on phase 40's default path; iOS and
Android without the peer), the Sandbox is unchanged in shape: the editor, the file tabs, the
arrangement and the rerun all work, and the preview pane draws phase 40's notice, "Preview
unavailable", at the pane's footprint with no action, because a generated document has no address
to open. `onRun` still fires with each built document, and an app with its own surface passes it
as `children`, which the preview pane draws in place of the notice. The console captures nothing
on that path and shows no lines.

**One component, no composable parts.** The source's provider, layout, tabs, editor, explorer,
preview and console become one `Sandbox` whose arrangement is a boolean axis. The kit has no
context-provider composition for a component of this size, and every part's props reduce to a
handful of flags.

**Document assembly** is `buildSandboxDocument(files)` in `sandbox.logic.ts`, pure and tested:

1. A file's key is its name with a leading `./` or `/` removed. Matching is exact and
   case-sensitive. A kind is read from the extension: `html` (`.html`, `.htm`), `css`, `script`
   (`.js`), `module` (`.mjs`), and `data` (`.json`, `.ts`, `.tsx`, `.jsx`) for files that are
   never added on their own.
2. The entry is the first `html` file. With none, the entry is an empty document with a head and
   a body.
3. In the entry, each `link` tag whose `href` keys a `css` file is replaced by a `style` element
   holding that file's code. Each `script` tag whose `src` keys any file is replaced by an inline
   `script` holding that file's code, keeping the tag's own `type` and adding `type="module"`
   for a `module` file. A tag whose target is not a file is left as written.
4. `css` files nothing linked are added as `style` elements at the start of the head, in file
   order. `script` and `module` files nothing linked are added at the end of the body, in file
   order. `data` files are not added.
5. An entry with no head takes the styles before everything; one with no body takes the scripts
   after everything.
6. Inlined code is made safe for its element: `</script` becomes `<\/script` inside a script and
   `</style` becomes `<\/style` inside a style.
7. The result is a string. The console bridge is not added here: `WebPreview` adds it to every
   `html` document it draws.

**Arrangement.**

| Container | Default | `stacked` | `tabbed` |
|---|---|---|---|
| wider than `sm` (640) | split: editor pane and preview pane side by side, equal widths | editor pane above preview pane | one pane at a time behind a Code and Preview switch |
| `sm` and below (a phone, a chat column) | tabbed | stacked | tabbed |

The source stacks below 42rem. Two full panes stacked on a phone push the preview off the screen,
and the on-screen keyboard covers it while typing, so the narrow default is the switch; `stacked`
restores the source's arrangement. The threshold is the kit's `sm` step, not 672.

**Mapping.**

| shadcn | Canvas | Note |
|---|---|---|
| `SandboxProvider` | `Sandbox` | the frame and the state |
| `files`, `defaultFiles`, `onFilesChange` | the same three names | an array of `SandboxFile`, so order is explicit |
| `SandboxFiles` (path to code) | `SandboxFile { name, code, language }` | a file's name is its key |
| `defaultActiveFile` | `defaultValue`, with `value` and `onValueChange` | an index; DECISIONS 3.6 selection words |
| `delay` | `delay`, default 500 | |
| Height class | `rows`, default 14 | the panes' height in code lines |
| `className` (every part) | dropped | no class hook |
| `SandboxLayout` | the default arrangement | container-measured |
| `SandboxTabs` and its parts | `tabbed` | the kit `Tabs` part, `pills` |
| Tabs `value`, `defaultValue`, `onValueChange` | dropped | the view is the component's; section 12, item 4 |
| Tabs `orientation`, `variant`, `activateOnFocus`, `loopFocus`, trigger `disabled`, `nativeButton`, `render` | dropped | the kit `Tabs` owns its look and keyboard model |
| Panel `keepMounted` | always | hidden panes stay mounted with `display: "none"` |
| A Console tab | dropped | the console sits under the page in the preview pane |
| `SandboxCodeEditor` | the `CodeEditor` part | `flush headerless`; the Sandbox draws the pane header |
| `readOnly` | `readOnly` | |
| `showLineNumbers` | `numbered` | |
| `wrapContent` | `wrap` | |
| `showTabs` | automatic | file tabs show when there is more than one file |
| `SandboxFileExplorer` | dropped | the file tabs are the one file switcher; an app that wants a tree puts phase 30's `FileTree` beside a controlled `Sandbox` (`value`, `onValueChange`) |
| `SandboxPreview` | the `WebPreview` part, `headerless flush grow` | |
| Preview `title` | `previewLabel`, default "Preview" | |
| `showRefreshButton` (default true) | always drawn | a default-on boolean is not kit grammar, and a playground with timers needs a restart |
| `SandboxConsole` | `console` | `WebPreview`'s console |
| Clear console | `WebPreview`'s Clear | |
| Line levels log, info, warn, error, debug | plain, warning, error | info and debug draw as plain lines (phase 40) |
| `data-level` | dropped | DOM hook |
| Last 200 lines | `WebPreview`'s cap | |
| Rerun after `delay`; Run again at once | `sandbox.logic.ts` and a timer in the shell | |
| A new document with a clean console | a new `html` and a new key on the preview | |
| Forwarding script | `WebPreview`'s bridge | `console.table` and `console.dir` are not forwarded there either |
| Document rules | `buildSandboxDocument` | above |
| Files cannot import each other; modules import CDN addresses | unchanged | a property of running one document |
| Scripts, forms and dialogs only, no same origin | phase 40's policy for an `html` document | opaque origin on every live path; popups follow phase 40 |
| Editor named after the open file | `accessibilityLabel` set to the file's name | |
| Files nav landmark, `aria-current` | the `Tabs` part's tablist and selected state | unnamed: `Tabs` takes no name (section 12, item 12) |
| Editor keys and hint | `CodeEditor`'s | per platform, as phase 38 states |
| iframe, sandbox attribute | `WebPreview`'s frame | |
| Console method patching | `WebPreview`'s bridge | |
| Container query at 42rem | `useContainerBreakpoint` at `sm` | |
| Opaque-origin storage errors | unchanged | documented on the page |
| Composed from Code Editor, Tabs, Button | parts | |
| Resizable, Prose, Dialog, Tooltip (related) | dropped | not part of the component |
| Base UI Tabs | the kit `Tabs` | |

## 4. Canvas API

```ts
import type { ReactNode } from "react";
import type { LayoutStyle } from "../../style/index.js";
import type { WebPreviewLog } from "../web-preview/web-preview.js";

/** One file of the playground. */
export interface SandboxFile {
  /** The file's name and key ("index.html", "styles.css", "app.js"). Links and script sources in the HTML refer to it. */
  name: string;
  /** The file's text. */
  code: string;
  /** The editor's grammar for this file. Default: read from the name's extension. */
  language?: string;
}

export interface SandboxProps {
  // Files.
  /** The files, in order. Omit for uncontrolled use. The first HTML file is the page. */
  files?: ReadonlyArray<SandboxFile>;
  /** The files the playground starts with, uncontrolled. Read once. */
  defaultFiles?: ReadonlyArray<SandboxFile>;
  /** Called with every file after each edit, in both modes. */
  onFilesChange?: (files: SandboxFile[]) => void;

  // Open file.
  /** Index of the open file. Omit for uncontrolled use. */
  value?: number;
  /** Index of the file the editor opens on, uncontrolled. Default 0. */
  defaultValue?: number;
  /** Called with the pressed file tab's index, in both modes. */
  onValueChange?: (value: number) => void;

  // Arrangement (pick one; default splits a wide container and switches a narrow one).
  // Precedence when both are passed: stacked, then tabbed.
  /** The editor above the preview at every width. */
  stacked?: boolean;
  /** One pane at a time behind a Code and Preview switch, at every width. */
  tabbed?: boolean;

  // Editor.
  /** Draws line numbers in the editor. */
  numbered?: boolean;
  /** Wraps long lines in the editor. */
  wrap?: boolean;
  /** The files can be read and copied, not edited. The preview still runs. */
  readOnly?: boolean;

  // Preview.
  /** Draws the console under the page. */
  console?: boolean;
  /** Milliseconds of no editing before the preview reruns. Default 500. */
  delay?: number;
  /** The app's own page surface, in place of the kit's (where the kit has none). */
  children?: ReactNode;
  /** Called with each document the playground builds, as it starts to run. */
  onRun?: (html: string) => void;
  /** Called with each line the page logs. */
  onLog?: (log: WebPreviewLog) => void;

  // Size.
  /** The height of the panes, in code lines. Default 14. */
  rows?: number;

  // Words.
  /** The playground's name for assistive technology. Default "Sandbox". */
  accessibilityLabel?: string;
  /** Default "Code". */
  codeLabel?: string;
  /** Default "Preview". */
  previewLabel?: string;
  /** Default "Run again". */
  runLabel?: string;
  /** Default "Console". */
  consoleLabel?: string;

  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width: the parent layout container provides the bounds. */
  style?: LayoutStyle;
}
```

**Axes and precedence.** Arrangement: `stacked`, `tabbed`, or none; `arrangementOf(p, narrow)`
returns the one in force, exported for the axes registry. More than one passed warns in
development.

**Controlled and uncontrolled.** Files:
`useControllableState<ReadonlyArray<SandboxFile>>(files, defaultFiles ?? NO_FILES, (next) =>
onFilesChange?.([...next]))`, the wrapper handing the app a mutable array (a `useState` setter
takes it); an edit replaces the open file's `code` and passes a new array. Open file:
`useControllableState(value, defaultValue ?? 0, onValueChange)`, clamped to the files. The view in a
tabbed arrangement is internal and starts on Code.

**Sizing.** FILL: `useFillStyle("Sandbox")`. Height comes from `rows`. No measure axis.

**Examples.**

```tsx
<Sandbox console defaultFiles={[
  { name: "index.html", code: '<button id="go">Count</button><output id="n">0</output>' },
  { name: "styles.css", code: "button { font: inherit; }" },
  { name: "app.js", code: "let n = 0;\ngo.onclick = () => { n += 1; console.log(n); };" },
]} />
```

```tsx
const [files, setFiles] = useState(saved);
<Sandbox files={files} onFilesChange={setFiles} numbered rows={20} delay={800}
  onRun={(html) => store(html)} />
```

```tsx
<Sandbox readOnly tabbed defaultFiles={lesson} accessibilityLabel="Flexbox lesson" />
```

## 5. Anatomy and look

The hand-off draws no playground. The Sandbox is one code card holding two flush panes, so it
borrows the code card's metrics and draws nothing new but a divider.

| Part | Metric | Source |
|---|---|---|
| Frame | sunken fill, 1 px `tokens.border`, the `codeCard` corner (14, the skin reads `platformShape.web.codeCard`), `overflow: "hidden"` | `src/molecules/code-block/code-block.styles.ts:79`, `:89`; `src/style/platform-shape.ts:92` |
| Pane header | a row, 36 px floor, 14 start and 12 end, hairline under; holding a tab strip, 8 start, 6 top, 0 bottom so the underline sits on the hairline | the code card header, `code-block.styles.ts:141`, `:155-156`, `:163` |
| File tabs | the `Tabs` part, underline look, in the editor pane's header | `src/organisms/tabs/tabs.shared.tsx:150` |
| Single file | the file's name as the header label, mono 12 / 16 subtle ink | `code-block.styles.ts:167` |
| View switch | the `Tabs` part, `pills`, in the one header of a tabbed arrangement | `src/organisms/tabs/tabs.shared.tsx:148` |
| Preview label | the header label type, in the preview pane's header | `code-block.styles.ts:167` |
| Run again | `Button ghost compactIcon`, `refreshCw`, at the end of the preview header (the one header when tabbed) | `src/atoms/button/button.shared.tsx:132-133` |
| Editor pane | `CodeEditor flush`, `rows` and `maxRows` both set to `rows` | phase 38 |
| Preview pane | `WebPreview headerless flush grow` | phase 40 |
| Divider | 1 px `tokens.border`: vertical in a split, horizontal when stacked | `src/style/tokens.ts:67` |
| Pane height | the editor's own: `rows` lines of its code type plus its insets; the preview pane stretches to it (`grow`). Tabbed, the panes area keeps the editor's last laid-out height as its `minHeight`, so the preview keeps it while the editor is hidden. Stacked, the preview takes `WebPreview`'s ratio (no `grow`) | phases 38 and 40 |

**Skins.** One look: `iosSkin` and `androidSkin` are `webSkin`. Neither platform ships a code
playground (design-language rule 4). The tabs, the button, the editor and the preview are the
platform's kit parts.

**Solid and glass.** The frame is the one content pane: `GlassSurface layer="content"`. Both
inner components are `flush`, so they add no pane, border or corner. The header bands go through
`innerFill`. The page pixels take no material (phase 40). In solid mode the tree holds no
material node.

**Docs tooling.** A `REPOSITORY_COMPONENTS` entry (section 8, step 8).

## 6. Behaviour

**State.** `files` and `value`, the open file's index (controllable); `view` (`"code"` or `"preview"`, internal, used
only when tabbed); `document` (the last built HTML) and `run` (a counter that keys the preview);
`consoleOpen` (internal, starts open, as the source's console is always shown), passed to the
preview as `consoleOpen` with `onConsoleOpenChange`, so a rerun's remount does not close it;
`editorHeight` (the editor pane's last non-zero laid-out height, the tabbed panes' floor).

| Event | Effect |
|---|---|
| mount | build and run at once; `onRun` |
| an edit in the editor | the open file's `code` changes; `onFilesChange`; the rerun timer restarts at `delay` |
| `files` changes from outside | the rerun timer restarts at `delay` |
| the timer fires | build; when the document differs from the last, set it, bump `run`, `onRun` |
| Run again | cancel the timer; build; set the document, bump `run` even when unchanged; `onRun` |
| a file tab is pressed | `onValueChange`; the editor shows that file; no rerun |
| the view switch is pressed | the other pane shows; both stay mounted; no rerun |
| unmount | the timer is cleared |

A new `run` remounts the preview, which gives a fresh page and, through phase 40, an empty
console. `scheduleRun` and `shouldRun` in `sandbox.logic.ts` hold the timing decisions so they are
tested without a timer.

**Language of a file.** `languageOf(file)`: the file's `language`, else from the extension
(`html` and `htm` as `html`, `css`, `js` and `mjs` as `js`, `json`, `ts`, `tsx`, `jsx`, `md`),
else none, which the editor draws as plain text.

**Keyboard.**

| Key | Where | Effect |
|---|---|---|
| Tab, Shift+Tab | between parts | file tabs or the view switch, the editor, Run again, the page, the console |
| Arrow keys, Home, End | file tabs, the view switch | the kit `Tabs` model |
| Tab, Shift+Tab, Enter, Escape then Tab | inside the editor | `CodeEditor`'s rules, per platform (phase 38) |
| Enter, Space | Run again | reruns at once |

**Focus.** Switching files keeps focus on the pressed tab. Switching the view does not move focus
into the pane. A rerun never takes focus from the editor.

**Accessibility.**

- Root: a group named by `accessibilityLabel`.
- File tabs: the `Tabs` part's tablist; each tab is named by its file's name and the open file
  is its selected tab. The tablist carries no name of its own and the editor pane no panel
  role, because `Tabs` takes no name and draws no panel (section 2; section 12, item 12).
- Editor: named by the open file's name.
- View switch: the `Tabs` part's tablist, tabs named by `codeLabel` and `previewLabel`. A hidden
  pane is out of the accessibility tree (`display: "none"`).
- Preview: `WebPreview`'s page, named by `previewLabel`; its console is phase 40's log region.
- Run again: a button named by `runLabel`.
- A rerun announces nothing; the console's own region speaks new lines where phase 40 says it
  does.

**Pointer and touch.** Nothing of its own: every control is a kit part with its own feedback and
touch floor.

**Phones.** At `sm` and below the default arrangement is tabbed, so the editor and the page each
take the full width. No overlay.

## 7. Motion

None of its own. Panes switch at once; the rerun swaps the page at once. The delay before a rerun
is a behaviour timing, not an animation: `delay`, default 500 ms, in the props. Reduce Motion
changes nothing here. No tunable table and no `tuning-harness` row.

## 8. Work breakdown

Follow `briefs/kit-conventions.md` section 14.2; its step numbers are in brackets.

1. **Size baseline** (DECISIONS section 10). `bun run build` and `bun run check-size`; record the
   whole-kit figures against `JS_MAX_GZIP` (`scripts/check-size.ts:153`).
2. **Logic.** Create `src/organisms/sandbox/sandbox.logic.ts`, pure, no React Native import:
   `SandboxFile`; `DEFAULT_DELAY = 500`; `DEFAULT_ROWS = 14`; `fileKey(name)`; `kindOf(name)`;
   `languageOf(file)`; `buildSandboxDocument(files)` by the seven rules of section 3;
   `replaceCode(files, index, code)`; `clampActive(index, count)`;
   `arrangementOf(props, narrow)`; `shouldRun(previous, next, forced)`.
3. **Shell** [1]. Create `src/organisms/sandbox/sandbox.shared.tsx`: `SandboxProps`;
   `SandboxSkin`; `SandboxParts { Tabs; Button; CodeEditor; WebPreview }`;
   `createSandbox(skin, parts)`. It imports `Icon` directly, and `GlassSurface`, `Text`, `View`,
   `useFillStyle`, `useTheme`, `innerFill`, `useControllableState` from `../../style/index.js`,
   `useContainerBreakpoint` from `../../style/container.js` (map `{ base: false, sm: true }`,
   `seedViewport`), and `AnatomyScope`, `AnatomyPart`, `useAnatomyPart` from
   `../../style/anatomy.js`. The rerun timer is a `setTimeout` held in a ref and cleared on change
   and unmount. Both panes are always rendered; the hidden one takes `display: "none"`. The editor
   is `<CodeEditor flush headerless value={open.code} onChangeText={edit}
   accessibilityLabel={open.name} language={languageOf(open)} rows={rows} maxRows={rows} .../>`
   with `numbered`, `wrap` and `readOnly` forwarded. The preview is `<WebPreview key={run}
   html={document} headerless flush .../>` with `grow` except when stacked,
   `accessibilityLabel={previewLabel}`, `consoleOpen` and
   `onConsoleOpenChange` from the shell's state, and `children`, `console`, `consoleLabel` and
   `onLog` forwarded. Anatomy as in CodeBlock (`src/molecules/code-block/code-block.shared.tsx:633-637`):
   take `useAnatomyPart` for "Frame", "File tabs", "Editor", "Preview header", "Run again" and
   "Preview" first, render the tree inside one `AnatomyScope`, spread the Frame and Preview
   header handlers on their host views, and wrap the `Tabs`, `CodeEditor`, Run again `Button`
   and `WebPreview` parts in `<AnatomyPart part={...}>`.
4. **Styles** [1]. Create `src/organisms/sandbox/sandbox.styles.ts`: `webSkin` with the section 5
   table, each number commented with its source, the frame corner read as
   `platformShape.web.codeCard` (as `src/molecules/code-block/code-block.styles.ts:79` does);
   `export const iosSkin = webSkin;` and `export const androidSkin = webSkin;`.
5. **Entries** [1]. Create `sandbox.tsx`, `sandbox.ios.tsx`, `sandbox.android.tsx`: each calls
   `createSandbox(skin, { Tabs, Button, CodeEditor, WebPreview })` with the four parts imported
   from their platform entries by literal path, and exports `Sandbox` with a JSDoc summary,
   `SandboxProps` and `SandboxFile`.
6. **Barrel** [2]. Add `export * from "./sandbox/sandbox.js";` to `src/organisms/index.ts` after
   the `row-menu` line (`src/organisms/index.ts:15`), in alphabetical place.
7. **Docs page** [3]. Create `src/organisms/sandbox/sandbox.md`:
   - Intro: a live playground for HTML, CSS and JavaScript; no bundler; what the preview pane
     draws where no page surface exists.
   - `## Usage`: section 4's first example.
   - `## Variants`: `### One file`; `### Line numbers and wrapping`; `### Controlled files` (a
     Reset button beside it restoring the saved files); `### Stacked`; `### Tabbed`;
     `### Read-only`; `### Modules` (an `app.mjs` importing from a CDN address, with the sentence
     that files cannot import each other); `### Console` (a script that logs, warns and throws).
   - `## How the page is built`: the seven rules as a short list, and that storage and cookies
     throw in the page.
   - `## Do & Don't`: `Sandbox` for code the reader runs against `SandboxRun` for code an agent
     already ran; plain HTML, CSS and JavaScript against JSX or TypeScript, which do not run.
8. **Docs registration and repository component** [4] [5]. In
   `docs/src/core/data/components.ts` add
   `{ slug: "sandbox", name: "Sandbox", category: "Organisms", stageAlign: "start" },` after the
   `web-preview` row and before the `flow-editor` row (`docs/src/core/data/components.ts:11`). In
   `docs/src/data/nav.config.json` add `{ "slug": "sandbox", "label": "Sandbox", "icon": "app-window" }`
   after `web-preview` and before `board` (`docs/src/data/nav.config.json:499`). Add
   `Sandbox` to `docs/src/core/live-scope.ts` (as `:49` and `:221`). In
   `tools/v4/repository-components.ts`:
   - `REPOSITORY_COMPONENTS`, after `"web-preview"` and before `"flow-editor"`
     (`tools/v4/repository-components.ts:43`):
     `"sandbox": { section: "Surfaces & data", after: "web-preview", props: "SandboxProps", tier: "organism", spec: { k: "@Arrangement:-|stacked|tabbed;console?1;numbered?;wrap?;readOnly?;rows#6..24=14", an: ["Frame", "File tabs", "Editor", "Preview header", "Run again", "Preview"], kb: "sandbox", w: "fill" } },`.
     The Usage example supplies `defaultFiles`, which no knob drives. The console is not an
     anatomy part of the Sandbox: it is drawn inside the `WebPreview` part's scope, which the
     Sandbox cannot measure separately.
   - `REPOSITORY_KEYBOARD`, after `"web-preview"` (`tools/v4/repository-components.ts:54`):
     `"sandbox": [["Tab · Shift+Tab", "Moves between the file tabs, the editor, Run again, the page and the console"], ["Arrow keys · Home · End", "Move between file tabs"], ["Tab (in the editor)", "Indents; Esc, then Tab leaves the editor"], ["Enter · Space", "Presses Run again"]],`.
   - `REPOSITORY_CARDS`, the `c-agent-output` entry: append `"sandbox"` to `links` (after
     `"web-preview"`) and `"Sandbox"` to `groupNames`. A playground does not fit the scene in a
     line or two; the scene in `docs/src/sections/data.tsx` is left alone (DECISIONS section 9).
9. **Generators.** `bun run v4:specs`, `bun tools/v4/derive-showcase.ts`, `bun run docs:gen` [6].
10. **Platform references** [7]. Add beside the `web-preview` row of `PLATFORM-REFERENCES.md`:
    `| sandbox | Shared | Built | (none: iOS has no code playground control; the platform Tabs, Button, CodeEditor and WebPreview parts stay) | (none: Material 3 has no code playground component; the platform Tabs, Button, CodeEditor and WebPreview parts stay) | [sandbox (Web)](https://www.shadcn.io/ui/sandbox) (shadcn.io Sandbox: editable HTML, CSS and JavaScript files with a live page and a console; drawn in the Canvas v4 vocabulary) |`.
11. **Three-up** [8]. Add `Sandbox: SandboxIOS` and `Sandbox: SandboxAndroid` to
    `docs/src/core/platform-skins.ts` (`:136`, `:156`). Run `bun run --cwd docs check:skins`.
12. **Public API** [9]. Add to `tools/api/manifest.ts` beside `:310-316`: `Sandbox`
    (`kind: "component"`), `SandboxProps` and `SandboxFile` (`kind: "type"`), all with
    `docs: "components/sandbox"`. Run `bun run check:api --write-snapshot`, then
    `bun run check:api`.
13. **Materials** [10]. Add to `tools/materials/manifest.ts`, in the form of `:92`:
    `{"name": "Sandbox", "tier": "organisms", "family": "sandbox", "docsRoute": "components/sandbox", "roles": ["static", "inherited"], "target": "G playground frame holding a flush CodeEditor and a flush WebPreview; Tabs and the Run again Button own their control treatments; I page pixels.", "unpaintedVariants": "The panes, the divider and the header labels paint no pane of their own.", "verification": ["solid-appearance", "glass-appearance", "mode-switch", "accessibility-fallback", "runtime-capability", "semantic-state"]}`.
    Run `bun run check:materials`.
14. **Interactions** [11]. Add `"sandbox"` to `inventory` in `tools/interactions/registry.ts`
    (`:3-5`) and one evidence row in the form of `:17`:
    `{ id: "sandbox-rerun", components: ["sandbox"], layer: "unit-web", file: "test/sandbox.test.tsx", test: "sandbox rebuilds its document after the delay and at once on Run again" }`.
    Add to `e2e/support/state-recipes.ts`, in the form of the tabs entry
    (`e2e/support/state-recipes.ts:2570-2576`):
    `sandbox: { focus: focus("default", byRole("textbox", "index.html")), pressed: pressed("default", byRole("button", "Run again")) },`.
    No hover recipe: the shell reads no hover primitive, and the audit holds hover recipes to the
    components whose own source takes a resting pointer
    (`tools/audit/state-recipes.test.ts:140-153`); the pinned list at `:152` does not change. Run
    `bun run check:interactions` and `bun test ./tools/audit/state-recipes.test.ts`.
15. **Audit plan row** [12]. Add to `tools/audit/plan-specifics.ts`, in the form of `:281`:
    `{ slug: "sandbox", families: ["text-entry", "data-display"], native: "DF / DF (neither platform ships a code playground; the platform Tabs, Button, CodeEditor and WebPreview parts stay)", specifics: ["one document built from the first HTML file with linked and unlinked files inlined", "rerun after the delay, at once on Run again, each as a new page with an empty console", "split, stacked or tabbed by the container's own width", "hidden panes stay mounted", "preview pane draws the notice where no page surface exists"] }`.
16. **Axes** [13]. `arrangementOf` chooses between `stacked` and `tabbed`, so it is an axis
    subject. In `tools/axes/registry.ts` import
    `import { arrangementOf as sandboxArrangement } from "../../src/organisms/sandbox/sandbox.logic.ts";`
    before the sidebar import (`:88`), and add after `Navbar.density` (`:522`):
    `subject({ id: "Sandbox.arrangement", components: ["Sandbox"], pages: ["sandbox"], resolver: "src/organisms/sandbox/sandbox.logic.ts#arrangementOf", members: ["stacked", "tabbed"], resolve: (p) => sandboxArrangement(p, false), notes: ["With neither passed, a container at or below sm resolves to tabbed."] }),`
    (a two-argument resolver wrapped as `:189` wraps `requestedSchemeOf`). Run
    `bun run axes:record` and commit `test/fixtures/axes.json`.
17. **Design-rule registries** [14]. Add `"organisms/sandbox": ["codeCard"]` to `COMPONENT_ROLES`
    in `tools/tokens/shape-roles.ts` after `organisms/row-menu` (`:435`); the skin reads the role
    itself (step 4), which `test/design-rules-shape.test.ts:163-166` requires of a listed role.
    The shell holds no `Pressable`. No text under 12 px, so no entry in
    `tools/tokens/type-roles.ts`.
18. **Tests** [15]. Section 10.
19. **Generated references** [18]. `bun run agent-docs:gen`; `bun run designmd:gen` for the shape
    role.
20. **Size and changeset** [19]. `bun run check-size`; estimate 1.5 to 2.5 KB gzip per build.
    Create `.changeset/sandbox.md` with `"@nannier/canvas": minor` and: "Add Sandbox, a new
    public organism: a live playground where the reader edits HTML, CSS and JavaScript files and
    sees the page they make, with a console. It composes CodeEditor and WebPreview, builds one
    document with no bundler, and reruns after a pause in typing. Where no page surface exists
    the preview pane says so and the editor keeps working. Minor justification: 1 new public
    component (Sandbox) with its types (SandboxProps, SandboxFile)."
21. **Verify** [20] with section 10, and end the report with the Preview block for
    `components/sandbox`.

## 9. Chat integration

Sandbox reaches a thread only as a `body` row (phase 08): `{ id, role: "assistant", content: "Try
changing the gap.", body: <Sandbox defaultFiles={lesson} console /> }`. It is FILL; in a turn's
content column at `sm` or below it draws the tabbed arrangement by its own measurement. Nothing
in Chat changes in this phase.

## 10. Tests and verification

**`test/sandbox-logic.test.ts`** (new file), mostly `buildSandboxDocument`:

- The first HTML file is the entry; a second HTML file is ignored; no HTML file gives an empty
  document that still takes the styles and scripts.
- A `link` to a CSS file becomes a `style` with its code; a `link` to an address that is no file
  is unchanged; `href` forms `styles.css`, `./styles.css` and `/styles.css` all match.
- A `script src` to a `.js` file becomes an inline script; to a `.mjs` file an inline module; to
  a `.json` or `.ts` file an inline plain script; to a CDN address unchanged; a `type` already on
  the tag is kept.
- Unlinked CSS lands at the start of the head and unlinked scripts at the end of the body, each
  in file order; a linked file is not added twice.
- Unlinked `.json` and `.ts` files are not added.
- An entry with no head and no body.
- `</script>` inside a script and `</style>` inside a style are escaped.
- The output never contains the console bridge.
- `languageOf` for each extension and for an explicit `language`; `kindOf`; `fileKey`;
  `replaceCode` returns a new array and leaves other files identical; `clampActive`;
  `arrangementOf` for each flag at both widths; `shouldRun` for unchanged, changed and forced.

**`test/sandbox.test.tsx`** (new file), web entry inside `ThemeProvider`, with fake timers and a
`WebPreview` part replaced by a recorder where a case reads what it received:

- "sandbox rebuilds its document after the delay and at once on Run again": an edit changes
  nothing before `delay`, then the preview receives the new `html` and a new key and `onRun`
  fires; Run again does so at once, even with unchanged files.
- "sandbox reports every file after an edit": `onFilesChange` receives the whole array with one
  changed `code`; uncontrolled keeps its own; controlled shows only what `files` says.
- "sandbox switches files without rerunning"; the editor's name is the open file's name and its
  language follows the extension.
- "sandbox shows file tabs only for more than one file".
- "sandbox keeps both panes mounted when tabbed": the hidden pane is in the tree and out of the
  accessibility tree.
- "sandbox arranges by its own width": split above `sm`, tabbed at and below, `stacked` and
  `tabbed` at both, driven through the container measurement.
- "sandbox draws the preview notice where no page surface exists" (the real web `WebPreview`):
  "Preview unavailable" with no action, and the editor still edits.
- "sandbox draws the app's own surface": `children` replaces the notice.
- `readOnly` reaches the editor; the timer is cleared on unmount.
- "sandbox keeps the console open across reruns": the preview receives `consoleOpen` true, a
  press on the toggle closes it, and the next rerun's new preview receives the same value.
- "sandbox names the preview by previewLabel": the preview part receives `accessibilityLabel`
  equal to `previewLabel`, never the playground's `accessibilityLabel`.
- Solid: under `<ThemeProvider solid>` the tree holds no material node; under glass exactly one
  pane.

**Registry tests.** A `test/skins-smoke.test.tsx` row in the form of `:213`:
`{ name: "Sandbox", dir: "organisms/sandbox", file: "sandbox", props: { console: true, defaultFiles: [{ name: "index.html", code: "<p>Hi</p>" }, { name: "app.js", code: "console.log(1)" }] } }`.
A case in `test/anatomy-parts-data.test.tsx` beside Chat's (`:52-57`) for the Usage props, which
render the split arrangement with three files, expecting
`["Editor", "File tabs", "Frame", "Preview", "Preview header", "Run again"]`.

**Commands.**

- `bun test ./test/sandbox.test.tsx ./test/sandbox-logic.test.ts`
- `bun test ./test/skins-smoke.test.tsx ./test/anatomy-parts-data.test.tsx ./test/docs-showcase.test.ts ./test/docs-library.test.ts ./test/detail-presentation.test.ts ./test/platform-references.test.ts ./test/design-rules-shells.test.ts ./test/design-rules-shape.test.ts ./test/axes.test.ts`
- `bun test ./tools/audit/state-recipes.test.ts ./tools/audit/checklists.test.ts ./tools/docgen/doc-structure.test.ts`
- `bun run typecheck`, `bun run --cwd docs typecheck`, `bun run --cwd docs check:nav`,
  `bun run --cwd docs check:skins`, `bun run check:docs-components`, `bun run check:api`,
  `bun run check:materials`, `bun run check:interactions`, `bun run v4:specs:check`

**By eye and by hand.** `components/sandbox`: web, iOS, Android; light and dark; solid and glass;
phone and desktop widths.

- One frame: no doubled border or corner around either pane; the divider is one hairline; the
  two headers are the same height.
- Web on phase 40's default path: the notice fills the preview pane at the editor's height.
- iOS and Android with the peer (and the web if phase 40's step B landed): typing changes the
  page half a second after the last key; Run again restarts a counter; a logged line, a warning
  and a thrown error reach the console; the console is empty after each rerun; a module importing
  from a CDN address runs; reading `localStorage` in the page throws and the error is listed.
- A phone: the Code and Preview switch; the keyboard does not hide the editor's caret; switching
  to Preview after an edit shows the rerun page.
- Resizing a desktop window across 640 px of container width keeps the editor's text, its
  selection and the page's state.

## 11. Acceptance criteria

- [ ] `Sandbox`, `SandboxProps` and `SandboxFile` are exported from the package root and all
      three entries; `buildSandboxDocument` is not.
- [ ] Every prop has a JSDoc line; no string enum in a public type; no `style` beyond
      `LayoutStyle`; no height or width prop.
- [ ] The document follows the seven rules of section 3, each covered by a logic test.
- [ ] The preview reruns `delay` ms after the last edit and at once on Run again, each time as a
      new page with an empty console; an unchanged document does not rerun on the timer.
- [ ] Files and the open file work controlled and uncontrolled; `onFilesChange` receives every
      file.
- [ ] The arrangement follows the container's own width, never the window's; `stacked` and
      `tabbed` hold at every width; hidden panes stay mounted.
- [ ] Where no page surface exists the preview pane draws the notice and the editor, tabs and
      `onRun` work; `children` replaces the notice.
- [ ] The preview is named by `previewLabel`, and its console stays open or closed across reruns.
- [ ] One frame and, in glass mode, one pane; solid mode renders no material node.
- [ ] The shell imports no platform file and no `Platform`; `Tabs`, `Button`, `CodeEditor` and
      `WebPreview` arrive as parts; the skins are the web skin.
- [ ] `components/sandbox` exists after `web-preview` in the rail; `c-agent-output` links it.
- [ ] Every registry in section 8 holds its entry and its check passes.
- [ ] The changeset is a minor naming only `@nannier/canvas`.
- [ ] The report ends with the Preview block for `components/sandbox`.

## 12. Risks and open questions

1. **On the web the Sandbox is half a component without phase 40's step B.** The editor works and
   the preview pane is a notice, in the docs too. Recommended: ask the owner for the web-frame
   authorization (DECISIONS section 12, item 2) before this phase ships, naming this component as
   the second user. If it is declined, ship as written and lead the docs page's intro with what
   the web draws.
2. **Narrow default is tabbed, not stacked.** The source stacks. Recommended: tabbed, for the
   reason in section 3, with `stacked` for an app that wants the source's arrangement.
3. **The threshold is `sm` (640), not 42rem (672).** Recommended: the kit's step; an off-scale
   breakpoint is what `test/design-rules-source.test.ts` exists to keep out.
4. **The Code and Preview view is not controllable.** Recommended: internal until a caller needs
   to open the preview from outside; then add `view`, `defaultView` and `onViewChange` in the
   `value` vocabulary phase 33 uses for its tabs.
5. **No file explorer and no add, rename or delete.** The source has none of the last three
   either. Recommended: file tabs only; a tree is phase 30's `FileTree` beside a controlled
   Sandbox.
6. **`files` is an array, not a path map.** Recommended: the array, because the build order
   depends on file order and an object's key order is a convention, not a contract. An app with a
   map converts it in one line, and the docs page shows that line.
7. **Regular-expression HTML rewriting.** `buildSandboxDocument` finds `link` and `script` tags by
   pattern, not with a parser, since no HTML parser exists on iOS or Android. A tag split across
   lines in an unusual way, or one inside a comment, may be missed or rewritten. Recommended:
   accept, cover the common forms in tests, and state the supported forms on the docs page.
8. **Untrusted code runs in the page.** The playground runs whatever the files hold. Phase 40's
   opaque origin keeps it from the app's storage, but the network is open. Recommended: say so on
   the docs page, and point an app that runs model-written code for a signed-in user to
   `WebPreview`'s `origins` and `scriptless` instead.
9. **Dialogs and popups.** The source allows dialogs and no popups; phase 40 allows popups on the
   web step and opens new windows in place on iOS and Android. Recommended: follow phase 40 and
   record the difference here; a Sandbox-only policy would be a second security table.
10. **`rows` sets the height.** The source uses a height class. Recommended: line counts, as
    phase 38 does; a `grow` that fills a parent's height would need `CodeEditor` to take a height
    it does not have.
11. **Rerun remounts the page** by key, so a running animation restarts on every rerun.
    Recommended: accept; a clean page and a clean console are the source's rule. The console's
    open state lives in the Sandbox (section 6), so the remount does not close it.
12. **The tablists are unnamed.** The source names its file list "Files"; the kit `Tabs` takes
    no name and draws no panel (section 2), so neither tablist is named and the panes carry no
    panel role. Each tab is still named by its file or view. Recommended: ship unnamed; a `label`
    on `Tabs` is a backward-compatible kit extension for its own change, after which the Sandbox
    passes "Files" and `accessibilityLabel`.

Not verified while planning: that `display: "none"` keeps a native web view running and receiving
messages on both platforms; that `CodeEditor` keeps its selection when its `value` and `language`
change with the open file; that a `flush` `WebPreview` with `grow` stretches to the editor's height
inside a row on iOS; the bundle growth; the `c-agent-output` scene phase 26 writes.
