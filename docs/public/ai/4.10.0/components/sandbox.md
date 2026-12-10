# Sandbox

Package: @nannier/canvas
Version: 4.10.0
Status: source-snapshot (not proof of an npm release)
Source SHA-256: 7a3a0d2dd55f253017103df5f49fbe32b5d647f942c9e6643720b9cc0fa93e59

Source: `src/organisms/sandbox/sandbox.md`
Human reference: https://canvas.nannier.com/components/sandbox

## Public imports

```tsx
import { Sandbox } from "@nannier/canvas";
```

The following examples are source excerpts. Supply application data and handlers; snippets using `tokens` read `const { tokens } = useTheme()` inside a component. Import React hooks from React. Intentional “Don't” examples illustrate unsupported patterns.

An editable playground for HTML, CSS and JavaScript. The editor builds one document without a bundler. On an inline page surface, the preview runs it after a pause in typing. Where inline preview is unavailable, supply the published page’s `url` to offer Open in browser. The editor still works and `onRun` receives each document.

## Usage

```tsx
<Sandbox console defaultFiles={[
  { name: "index.html", code: '<button id="go">Count</button> <output id="n">0</output>' },
  { name: "styles.css", code: "button { font: inherit; }" },
  { name: "app.js", code: "let count = 0;\ndocument.querySelector('#go').onclick = () => {\n  document.querySelector('#n').value = ++count;\n  console.log(count);\n};" },
]} />
```

## Variants

### One file

A single file shows its name above the editor. Run again restarts the page immediately.

```tsx
<Sandbox defaultFiles={[{ name: "index.html", code: "<h1>Hello</h1>" }]} />
```

### Line numbers and wrapping

Set the editor height in code lines. Long lines can wrap inside the pane.

```tsx
<Sandbox numbered wrap rows={6} defaultFiles={[{ name: "index.html", code: "<article>\n  <h1>Weekly notes</h1>\n</article>" }]} />
```

### Controlled files

Each edit returns the complete file list. An app can store it or reset it to a saved version.

```tsx
<Stateful initial={[{ name: "index.html", code: "<p>First draft</p>" }]}>
  {(files, setFiles) => <Column snug>
    <Button small outline onPress={() => setFiles([{ name: "index.html", code: "<p>First draft</p>" }])}>Reset files</Button>
    <Sandbox numbered rows={8} files={files} onFilesChange={setFiles} />
  </Column>}
</Stateful>
```

### Stacked

Keep both panes visible in a column at every width.

```tsx
<Sandbox stacked defaultFiles={[{ name: "index.html", code: "<h2>Weather report</h2>" }]} />
```

### Tabbed

Switch between Code and Preview. Both stay mounted as you switch. Narrow containers use this layout automatically.

```tsx
<Sandbox tabbed defaultFiles={[{ name: "index.html", code: "<p>Today's specials</p>" }]} />
```

### Read-only

Readers can switch files, copy text and rerun the page.

```tsx
<Sandbox readOnly defaultFiles={[{ name: "index.html", code: "<p>A finished lesson.</p>" }]} />
```

### Modules

A module can import from a full CDN address. Files cannot import each other.

```tsx
<Sandbox defaultFiles={[
  { name: "index.html", code: "<h1>Today's date</h1><output></output>" },
  { name: "app.mjs", code: 'import { format } from "https://esm.sh/date-fns@4.1.0";\ndocument.querySelector("output").textContent = format(new Date(), "PPP");' },
]} />
```

### Console

The inline preview captures messages, warnings and uncaught errors. Run again clears the lines and keeps the console’s open state.

```tsx
<Sandbox console defaultFiles={[
  { name: "index.html", code: "<p>Build log</p>" },
  { name: "app.js", code: 'console.log("Build started");\nconsole.warn("No release selected");\nthrow new Error("Missing version");' },
]} />
```

### Published page

Set the published address for Open in browser. Publish edits from your app’s `onRun` handler if the external page should reflect those edits.

```tsx
<Sandbox url="https://example.com" defaultFiles={[{ name: "index.html", code: "<h1>Example Domain</h1>" }]} />
```

## Do & Don't

### Choose the editor for the job

**Do** — Let readers edit and run a lesson in the playground.

```tsx
<Sandbox defaultFiles={[{ name: "index.html", code: "<p>Edit this lesson.</p>" }]} />
```

**Don't** — Present a transcript from a completed agent run as editable source.

```tsx
<Sandbox defaultFiles={[{ name: "result.log", code: "Build finished in 2s" }]} />
```

### Runnable files

**Do** — Supply plain JavaScript for the page to execute.

```tsx
<Sandbox defaultFiles={[{ name: "app.js", code: 'console.log("Hello")' }]} console />
```

**Don't** — Expect a TypeScript or JSX build step inside the playground.

```tsx
<Sandbox defaultFiles={[{ name: "app.tsx", code: "const App = () => <main>Hello</main>;" }]} />
```

## Accessibility

Use `accessibilityLabel` to name the playground and `previewLabel` to name its page. Arrow keys move between file tabs. In an editable keyboard surface, press Escape then Tab to leave the editor. Switching panes preserves their contents.

## How the page is built

- The first HTML file supplies the page. Without one, Sandbox starts with an empty head and body.
- Local file names are case-sensitive. A leading `./` or `/` is optional.
- A linked CSS file replaces its link with an inline style. A script with a matching source takes that file’s text. External links and scripts stay in the page.
- Unlinked CSS goes at the start of the head. Unlinked JavaScript goes at the end of the body. Both keep file order. A fragment receives styles before its content and scripts after it.
- Module files run as modules. JSON, JSX and TypeScript can be edited and are never added automatically. A script source naming one passes its text directly to the browser.
- Embedded style and script closing tags are escaped when inlining files.
- WebPreview owns console capture. The inline document runs with an opaque origin, which prevents access to storage and cookies. The app can provide its own preview as a child.

## Supported props

### SandboxProps

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| files | readonly SandboxFile[] \| undefined | no |  | The files, in order. Omit for uncontrolled use. The first HTML file is the page. |
| defaultFiles | readonly SandboxFile[] \| undefined | no |  | The files the playground starts with, uncontrolled. Read once. |
| onFilesChange | ((files: SandboxFile[]) => void) \| undefined | no |  | Called with every file after each edit, in both modes. |
| value | number \| undefined | no |  | Index of the open file. Omit for uncontrolled use. |
| defaultValue | number \| undefined | no |  | Index of the file the editor opens on, uncontrolled. Default 0. |
| onValueChange | ((value: number) => void) \| undefined | no |  | Called with the pressed file tab's index, in both modes. |
| stacked | boolean \| undefined | no | false | The editor above the preview at every width. |
| tabbed | boolean \| undefined | no | false | One pane at a time behind a Code and Preview switch, at every width. |
| numbered | boolean \| undefined | no | false | Draws line numbers in the editor. |
| wrap | boolean \| undefined | no | false | Wraps long lines in the editor. |
| readOnly | boolean \| undefined | no | false | The files can be read and copied, not edited. The preview still runs. |
| url | string \| undefined | no |  | Published HTTP or HTTPS address for the preview’s Open in browser action. |
| console | boolean \| undefined | no | false | Draws the console under the page. |
| delay | number \| undefined | no |  | Milliseconds of no editing before the preview reruns. Default 500. |
| children | ReactNode | no |  | The app's own page surface, in place of the kit's (where the kit has none). |
| onRun | ((html: string) => void) \| undefined | no |  | Called with each document the playground builds, as it starts to run. |
| onLog | ((log: WebPreviewLog) => void) \| undefined | no |  | Called with each line the page logs. |
| rows | number \| undefined | no |  | The height of the panes, in code lines. Default 14. |
| accessibilityLabel | string \| undefined | no |  | The playground's name for assistive technology. Default "Sandbox". |
| codeLabel | string \| undefined | no |  | Default "Code". |
| previewLabel | string \| undefined | no |  | Default "Preview". |
| runLabel | string \| undefined | no |  | Default "Run again". |
| consoleLabel | string \| undefined | no |  | Default "Console". |
| testID | string \| undefined | no |  | E2E hook forwarded to the root element. |
| style | LayoutStyle | no |  | Composition within a parent only, never a restyle hook and never a width: the parent layout container provides the bounds. |

See [installation](https://canvas.nannier.com/ai/4.10.0/installation.md) for required peers and feature fallbacks.
