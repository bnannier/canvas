# CodeBlock

Package: @nannier/canvas
Version: 4.10.0
Status: source-snapshot (not proof of an npm release)
Source SHA-256: 7a3a0d2dd55f253017103df5f49fbe32b5d647f942c9e6643720b9cc0fa93e59

Source: `src/molecules/code-block/code-block.md`
Human reference: https://canvas.nannier.com/components/code-block

## Public imports

```tsx
import { CodeBlock } from "@nannier/canvas";
```

The following examples are source excerpts. Supply application data and handlers; snippets using `tokens` read `const { tokens } = useTheme()` inside a component. Import React hooks from React. Intentional “Don't” examples illustrate unsupported patterns.

Show source, commands, and tool output with syntax highlighting, clipboard copy,
line emphasis, diffs, collapsible excerpts, or tabs. Use `maxLines` to cap the code
area and `follows` to keep the end in view while output grows. Scrolling up pauses
following until the reader returns to the end. `streaming` reports the block as busy
and holds copy, `ansi` renders terminal formatting and strips escapes from the copied
text, and `error` marks failed output. Use `filename` to name the failure, `actions`
as a list of `CodeBlockAction` values for labelled header controls, and `footer` for content below the code. Pass the text
as `code` or a string child. `copyValue` overrides the text sent to the clipboard.

The variant axis picks the surface (`transcript` > `terminal` > `numbered` > `inline` > plain,
first match wins); the density axis is `compact` (the tightened ramp), `playground`
(the hand-off component page's JSX card: the block at the card corner, its header a 40
px bar on the card fill, 16 in and 8 out, its Copy a 28 px hairline button, and the code
16 above and below and 18 in at the default ramp), `snippet` (the page's own snippet, the
Usage section's block: the code-card corner with the code 16 above and below and 18 in
at the default ramp) or `guide` (a card's snippet, the block in a guidance card: a 10 px
corner with the code 12 above and below and 14 in at 12 / 1.65), in that order of
precedence; `copy`, `wrap`, `diff`,
`collapsible`, `attached`, `headerless`, `unbadged`, `ansi`, `error`, and `streaming`
combine with the block variants. `language` highlights TypeScript, JavaScript, TSX,
JSX, JSON, Bash, CSS, HTML, Python, Diff, YAML, Markdown, SQL, Go, and Rust. Other
languages render in one ink. The language labels the header when used alone and
appears as a badge beside a `filename`. Use `unbadged` to hide the badge for a label
such as "JSX · ButtonProps". With `headerless`, highlighting stays and the controls
float over the code's corner. Tab strips and terminal chrome keep their controls.
`ansi` takes precedence over `diff` and syntax highlighting for output lines.
`collapsible` shows the initial `collapsedLines` and applies `maxLines` when expanded.

The default well uses a 10 px corner, 12 px content inset, and 14 px mono text on
22.75 px lines. `compact` uses 10 px content insets and 12 px mono text on 19.5 px
lines. Syntax colours come from the theme. The TSX and JSX highlighter uses accent
for capitalised tag names, cyan for attribute names before `=`, mint for strings,
and subtle ink for comments. The terminal uses a dark window in every scheme.

`inline` honours `copy` alone of the orthogonal booleans: `<CodeBlock inline copy>`
is the import chip, a raised monospace pill (34 tall, the control corner, the
`popover` fill and `field-border` hairline, 12 px mono in `muted-foreground`)
whose whole surface is one copy button, with a trailing copy glyph that turns to
a check for a moment once the code is on the clipboard. The chip copies the code
verbatim, announces itself as "Copy" followed by the code, sets the code in one
ink (no syntax colours), and on the web its hairline turns to the accent under the
pointer. Under glass it is a control-layer pane.

When a line is wider than the block, Tab reaches the horizontal scroller and the
platform's arrow keys scroll it. Capped output gains a vertical scrolling stop when
it overflows, including with `wrap`. The block draws the theme's focus ring while
either scroller has keyboard focus. On phones, use the native scrolling gestures.

## Usage

```tsx
<CodeBlock
  language="ts"
  code={`const theme = getTheme();
setTheme(theme === "dark" ? "light" : "dark");`}
/>
```

## Variants

### Execution transcript

`transcript` renders raw execution output as selectable, soft-wrapped monospace text
in the active theme's foreground. Tabs, newlines and prompt markers remain verbatim.
It has no window chrome, card fill, border, syntax highlighting or expander.
It takes precedence over the other variants and ignores the display modifiers,
including `copy`, `diff` and `collapsible`; density still controls the type size.

```tsx
<CodeBlock transcript code={"$ bun test\nRan 42 tests across 6 files.\n42 pass, 0 fail"} />
```

### Syntax highlighting

```tsx
<CodeBlock
  language="tsx"
  code={`export function Hello({ name }: { name: string }) {
  // Greet the current user
  return <Badge primary>Hi {name}</Badge>;
}`}
/>
```

### Terminal

```tsx
<CodeBlock
  terminal
  code={`$ npm install @nannier/canvas
added 42 packages in 3s`}
/>
```

### Numbered

```tsx
<CodeBlock
  numbered
  language="ts"
  code={`const theme = getTheme();
setTheme(theme === "dark" ? "light" : "dark");`}
/>
```

### Inline

```tsx
<CodeBlock inline language="bash" code="npm install" />
```

### Inline copy

```tsx
<CodeBlock inline copy code={`import { Button } from "@nannier/canvas"`} />
```

### Compact

```tsx
<CodeBlock
  compact
  language="json"
  code={`{
  "theme": "system",
  "surface": "glass",
  "primary": "#6366f1"
}`}
/>
```

### Copy button

```tsx
<CodeBlock
  copy
  language="ts"
  code={`const theme = getTheme();
setTheme(theme === "dark" ? "light" : "dark");`}
/>
```

### Wrap long lines

```tsx
<CodeBlock
  wrap
  language="ts"
  code={`const message = "This is a very long line that would normally scroll horizontally, but wrap lets it soft-wrap onto the next line instead.";`}
/>
```

### Terminal label

```tsx
<CodeBlock
  terminal
  filename="deploy.sh"
  code={`$ ./deploy.sh --stage production
Build complete in 12s`}
/>
```

### Highlight lines

```tsx
<CodeBlock
  numbered
  language="tsx"
  highlightLines={["2-3"]}
  code={`export function Cta() {
  const label = getLabel();
  return <Button primary large>{label}</Button>;
}`}
/>
```

### Excerpt

```tsx
<CodeBlock
  numbered
  startLine={128}
  language="ts"
  code={`function resolveTokens(scheme: Scheme) {
  return scheme === "dark" ? darkTokens : lightTokens;
}`}
/>
```

### Diff

```tsx
<CodeBlock
  diff
  language="ts"
  code={`-const theme = "light";
+const theme = getTheme();
 setTheme(theme);`}
/>
```

### Collapsible

```tsx
<CodeBlock
  collapsible
  collapsedLines={3}
  language="ts"
  code={`export const tokens = {
  primary: "#6366f1",
  radius: 8,
  border: "#e4e4e7",
  muted: "#f4f4f5",
};`}
/>
```

### Tabs

```tsx
<CodeBlock
  tabs={[
    { label: "npm", code: "npm install @nannier/canvas" },
    { label: "yarn", code: "yarn add @nannier/canvas" },
    { label: "bun", code: "bun add @nannier/canvas" },
  ]}
/>
```

### Headerless

```tsx
<CodeBlock
  headerless
  copy
  language="tsx"
  code={`<Button primary>Save changes</Button>`}
/>
```

### Unbadged

```tsx
<CodeBlock
  unbadged
  copy
  filename="JSX · ButtonProps"
  language="tsx"
  code={`<Button outline small iconLeft={<Icon plus />}>Add item</Button>`}
/>
```

### Playground card

```tsx
<CodeBlock
  playground
  unbadged
  copy
  filename="JSX · ButtonProps"
  language="tsx"
  code={`<Button>Save changes</Button>`}
/>
```

### Page snippet

```tsx
<CodeBlock snippet headerless language="tsx" code={`<Button>Save changes</Button>`} />
```

### Guide snippet

```tsx
<CodeBlock
  guide
  headerless
  language="tsx"
  code={`<Row alignCenter cozy>
  <Button link href="/pricing">Pricing</Button>
</Row>`}
/>
```

### Capped output

The viewport fits twelve compact line heights. Wrapped or longer output scrolls
inside the block.

```tsx
<Container md>
  <CodeBlock compact wrap maxLines={12}>
    {Array.from({ length: 40 }, (_, index) =>
      `[${String(index + 1).padStart(2, "0")}] GET /api/chat 200 in ${12 + index}ms`
    ).join("\n")}
  </CodeBlock>
</Container>
```

### Streaming output

Scroll up while new lines arrive to inspect an earlier entry. Scroll back to the
end to resume following. Keep `streaming` true while the command is running.

```tsx
<Ticker values={[13, 14, 15, 16, 17, 18, 19, 20]} interval={1400}>
  {(length) => (
    <Container md>
      <CodeBlock terminal compact wrap maxLines={12} follows streaming copy filename="Build log">
        {[
          "$ pnpm build",
          ...Array.from({ length }, (_, index) =>
            `Compiled module ${index + 1} in ${18 + index}ms`
          ),
        ].join("\n")}
      </CodeBlock>
    </Container>
  )}
</Ticker>
```

### ANSI output

Use `ansi` to render terminal colours and styles. Copy strips the escape sequences.

```tsx
<Container md>
  <CodeBlock ansi wrap copy filename="Terminal">
    {`$ pnpm test
\x1b[32m✓\x1b[0m src/format.test.ts    \x1b[2m(4 tests)\x1b[0m
\x1b[32m✓\x1b[0m src/parse.test.ts     \x1b[2m(7 tests)\x1b[0m
\x1b[31m✗\x1b[0m src/stream.test.ts    \x1b[2m(3 tests / 1 failed)\x1b[0m

\x1b[31mAssertionError: expected 'hello' to be 'hello world'\x1b[0m

Tests  \x1b[1;31m1 failed\x1b[0m / \x1b[32m13 passed\x1b[0m (14)`}
  </CodeBlock>
</Container>
```

### Error output

Name the failure in the header so the error is identifiable by its text.

```tsx
<Container md>
  <CodeBlock error wrap copy filename="Error">
    {`TypeError: Cannot read properties of undefined (reading 'id')
    at formatMessage (src/messages.ts:18:20)
    at renderMessage (src/chat.ts:42:12)
    at renderThread (src/chat.ts:65:7)

Cannot render the selected message.`}
  </CodeBlock>
</Container>
```

### Header actions

An action with `selected` is a toggle. Keep it in sync with the setting it changes.

```tsx
<Stateful initial={false}>
  {(wrapped, setWrapped) => (
    <Container md>
      <CodeBlock
        copy
        wrap={wrapped}
        filename="Terminal"
        actions={[
          { icon: "textWrap", label: "Wrap lines", selected: wrapped, onPress: () => setWrapped(!wrapped) },
        ]}
        code={`$ pnpm lint
apps/web/components/message-list.tsx:42:12
  The message renderer expects an identifier for every row in the conversation.`}
      />
    </Container>
  )}
</Stateful>
```

### Footer

The footer stays below the code and the built-in expander.

```tsx
<Container md>
  <CodeBlock
    compact
    wrap
    filename="Build log"
    collapsible
    collapsedLines={4}
    maxLines={12}
    footer="Output from the latest build"
    code={Array.from({ length: 20 }, (_, index) => `Compiled module ${index + 1}`).join("\n")}
  />
</Container>
```

### Copy value

This copy control writes just the command shown on the first line.

```tsx
<Container md>
  <CodeBlock
    copy
    wrap
    filename="Terminal"
    copyValue="pnpm build"
    code={`$ pnpm build
> next build

✓ Compiled successfully`}
  />
</Container>
```

### More languages

```tsx
<CodeBlock
  copy
  tabs={[
    { label: "YAML", language: "yaml", code: "build:\n  enabled: true\n  targets: [web, native]" },
    { label: "SQL", language: "sql", code: "SELECT name\nFROM builds\nWHERE status = 'ready';" },
    { label: "Go", language: "go", code: 'func ready() bool {\n  return true\n}' },
    { label: "Rust", language: "rust", code: 'fn ready() -> bool {\n    true\n}' },
    { label: "Markdown", language: "markdown", code: "# Build notes\n\n- **Ready** to ship" },
    { label: "Patch", language: "diff", code: "@@ -1 +1 @@\n-status: pending\n+status: ready" },
  ]}
/>
```

### Default and compact output

```tsx
<Container md>
  <Column relaxed>
    <CodeBlock copy wrap filename="Terminal" code={`$ pnpm add ai @ai-sdk/react zod
Progress: resolving dependencies
Packages: +3
Done in 2s`} />
    <CodeBlock compact copy wrap filename="Terminal" code={`$ pnpm add ai @ai-sdk/react zod
Progress: resolving dependencies
Packages: +3
Done in 2s`} />
  </Column>
</Container>
```

## Do & Don't

### Plain

**Do** — Use CodeBlock so whitespace, line breaks, and indentation survive verbatim.

```tsx
<CodeBlock code={`const theme = getTheme();
setTheme(theme === "dark" ? "light" : "dark");`} />
```

**Don't** — A paragraph collapses the line breaks and indentation, so multi-line code reads as one run-on string.

```tsx
<Text style={{ fontSize: 13, fontFamily: "monospace" }}>const theme = getTheme(); setTheme(theme === "dark" ? "light" : "dark");</Text>
```

### Terminal

**Do** — Use the terminal variant: the prompt stays out of the selection, so a copy yields only the command, not the shell glyph.

```tsx
<CodeBlock terminal code="npm install @nannier/canvas" />
```

**Don't** — Selectable prompt text means a reader who copies the line drags the $ marker into their shell.

```tsx
<View style={{ width: "100%", alignSelf: "flex-start", borderRadius: 8, backgroundColor: palette["zinc-900"], padding: 16 }}>
  <Text style={{ fontSize: 13, color: palette["zinc-100"], fontFamily: "monospace" }}>$ npm install @nannier/canvas</Text>
</View>
```

### Numbered

**Do** — Use the numbered variant: the gutter stays out of the selection, so copying the block returns clean, runnable code.

```tsx
<CodeBlock numbered code={`const theme = getTheme();
setTheme(theme);`} />
```

**Don't** — Selectable line numbers get swept into the selection and pasted as 1 2 ahead of every line.

```tsx
<View style={{ width: "100%", alignSelf: "flex-start", flexDirection: "row", borderRadius: 8, borderWidth: 1, borderColor: tokens.border, backgroundColor: alpha(tokens.muted, 0.5), padding: 16 }}>
  <View style={{ marginRight: 16, alignItems: "flex-end" }}>
    <Text style={{ fontSize: 14, lineHeight: 28, color: alpha(tokens["muted-foreground"], 0.5), fontFamily: "monospace" }}>1</Text>
    <Text style={{ fontSize: 14, lineHeight: 28, color: alpha(tokens["muted-foreground"], 0.5), fontFamily: "monospace" }}>2</Text>
  </View>
  <View style={{ flexGrow: 1, flexShrink: 1, flexBasis: "0%" }}>
    <Text style={{ fontSize: 14, lineHeight: 28, color: tokens.foreground, fontFamily: "monospace" }}>const theme = getTheme();</Text>
    <Text style={{ fontSize: 14, lineHeight: 28, color: tokens.foreground, fontFamily: "monospace" }}>setTheme(theme);</Text>
  </View>
</View>
```

### Diff

**Do** — Use diff mode: markers stay out of the selection and the copy chip yields the post-change code.

```tsx
<CodeBlock diff copy language="ts" code={`-const theme = "light";
+const theme = getTheme();
 setTheme(theme);`} />
```

**Don't** — Hand-colored +/- rows leave the markers selectable, so a copied block pastes broken code.

```tsx
<View style={{ width: "100%", alignSelf: "flex-start", borderRadius: 8, borderWidth: 1, borderColor: tokens.border, backgroundColor: alpha(tokens.muted, 0.5), padding: 16 }}>
  <Text style={{ fontSize: 14, lineHeight: 28, color: palette["red-700"], fontFamily: "monospace" }}>-const theme = "light";</Text>
  <Text style={{ fontSize: 14, lineHeight: 28, color: palette["green-700"], fontFamily: "monospace" }}>+const theme = getTheme();</Text>
  <Text style={{ fontSize: 14, lineHeight: 28, color: tokens.foreground, fontFamily: "monospace" }}>setTheme(theme);</Text>
</View>
```

### Tabs

**Do** — One tabbed block keeps the package-manager alternatives in one place; the reader picks once.

```tsx
<CodeBlock terminal tabs={[
  { label: "npm", code: "npm install @nannier/canvas" },
  { label: "bun", code: "bun add @nannier/canvas" },
]} />
```

**Don't** — Stacked one-per-manager blocks repeat the same install three times and triple the page height.

```tsx
<Column snug>
  <CodeBlock terminal code="npm install @nannier/canvas" />
  <CodeBlock terminal code="yarn add @nannier/canvas" />
  <CodeBlock terminal code="bun add @nannier/canvas" />
</Column>
```

### Inline

**Do** — Reserve inline code for short tokens; move anything multi-line into a block.

```tsx
<Column snug>
  <Typography body>Run the setup command:</Typography>
  <CodeBlock code={`npm install @nannier/canvas
npm run build`} />
</Column>
```

**Don't** — A long, multi-step command crammed inline wraps mid-token and offers no horizontal scroll.

```tsx
<View style={{ maxWidth: 360, flexDirection: "row", flexWrap: "wrap", alignItems: "center" }}>
  <Text style={{ fontSize: 14, lineHeight: 28, color: tokens.foreground }}>Run </Text>
  <View style={{ alignSelf: "flex-start", borderRadius: 4, borderWidth: 1, borderColor: tokens.border, backgroundColor: tokens.muted, paddingHorizontal: 6, paddingVertical: 2 }}>
    <Text style={{ fontSize: 13, color: tokens.foreground, fontFamily: "monospace" }}>npm install @nannier/canvas && npm run build && npm run preview</Text>
  </View>
  <Text style={{ fontSize: 14, lineHeight: 28, color: tokens.foreground }}> to start.</Text>
</View>
```

### Output

**Do** — Cap and wrap tool output so readers can scroll within the message.

```tsx
<CodeBlock
  compact
  wrap
  maxLines={12}
  code={Array.from({ length: 20 }, (_, index) => `Compiled module ${index + 1}`).join("\n")}
/>
```

**Don't** — An uncapped log can push the rest of the conversation offscreen.

```tsx
<CodeBlock code={Array.from({ length: 20 }, (_, index) => `Compiled module ${index + 1}`).join("\n")} />
```

### Header actions

**Do** — Give each action an accessible label and use the block's header to keep the controls with its title.

```tsx
<Stateful initial={false}>
  {(wrapped, setWrapped) => (
    <CodeBlock
      filename="Build log"
      wrap={wrapped}
      actions={[
        { icon: "textWrap", label: "Wrap lines", selected: wrapped, onPress: () => setWrapped(!wrapped) },
      ]}
      code="A long build message can wrap across multiple rows in a narrow panel."
    />
  )}
</Stateful>
```

**Don't** — A separate icon-only button without an accessible name leaves its purpose unclear.

```tsx
<Stateful initial={false}>
  {(wrapped, setWrapped) => (
    <Column snug>
      <Button ghost iconLeft={<Icon textWrap />} onPress={() => setWrapped(!wrapped)} />
      <CodeBlock wrap={wrapped} code="A long build message can wrap across multiple rows in a narrow panel." />
    </Column>
  )}
</Stateful>
```

## Supported props

### CodeBlockProps

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| children | string \| undefined | no |  | One string child; code and active tabs take precedence. |
| ansi | boolean \| undefined | no | false | Read ANSI terminal escapes instead of diff or syntax tokens. |
| error | boolean \| undefined | no | false | Destructive edge, title and base ink for failed output. |
| streaming | boolean \| undefined | no | false | Hold copy while text is arriving; reports busy. |
| copyValue | string \| undefined | no |  | Exact copy payload, stripped of escapes under ansi. |
| code | string \| undefined | no |  | The code to render. Newlines are preserved (RN Text honors "\n"). |
| filename | string \| undefined | no |  | Optional filename label shown in a header bar above the surface. Honored by the plain and numbered variants (and the terminal chrome label); the inline pill has no header. When both are set, `filename` takes the header label and `language` renders as a trailing badge. |
| language | string \| undefined | no |  | The snippet's language. Drives syntax highlighting (ts/tsx/js/jsx, json, bash/sh, css, html, python — anything else renders monochrome) and the header/terminal label when no `filename` is given. |
| transcript | boolean \| undefined | no | false | Bare execution output: selectable, wrapped monochrome text with no card, header or expander. Takes precedence over terminal, numbered and inline; other display modifiers are ignored. |
| terminal | boolean \| undefined | no | false |  |
| numbered | boolean \| undefined | no | false |  |
| inline | boolean \| undefined | no | false |  |
| compact | boolean \| undefined | no | false | Density (pick one; default is the comfortable ramp). |
| playground | boolean \| undefined | no | false | The hand-off component page's JSX card (Component.dc.html lines 171 to 174, the playground's output): the block at the card corner, its header a 40 px bar on the card fill, 16 in and 8 out, with its Copy a 28 px hairline button, and the code 16 above and below, 18 in, at the default 13 / 1.7 ramp. `compact` wins when both are passed. |
| snippet | boolean \| undefined | no | false | The hand-off component page's own snippet (Component.dc.html line 283, the Usage section's block under its paragraph): the code-card corner, with the code 16 above and below and 18 in at the default 13 / 1.7 ramp. `compact` and `playground` win over it. |
| guide | boolean \| undefined | no | false | The hand-off component page's card snippet (Component.dc.html line 288, the block in a Usage guidance card): the card-snippet corner, with the code 12 above and below and 14 in at 12 / 1.65. Every other density wins over it. |
| copy | boolean \| undefined | no | false | Show a copy affordance (header-hosted when a header/chrome exists, else pinned top-right). On the `inline` variant the whole pill becomes the copy button: a raised mono chip with a trailing copy glyph that turns to a check once copied (an import line a reader takes away). |
| wrap | boolean \| undefined | no | false | Soft-wrap long lines instead of scrolling them horizontally. An overflowing unwrapped block is a keyboard tab stop; arrow keys use the platform's normal scrolling. |
| diff | boolean \| undefined | no | false | Render the code as a unified diff: the first column of every line is the marker ("+" added, "-" removed, anything else context). Added/removed rows tint green/red, markers stay out of the selection, and the copy chip yields the post-change code (context + added lines, markers stripped). |
| attached | boolean \| undefined | no | false | Square the top edge (no top radius/border) to sit flush under an adjoining bar. |
| headerless | boolean \| undefined | no | false | Draw no header bar: `language` still drives the highlighting, but neither it nor a `filename` labels the block, and `copy` floats over the code's top-right corner. For a snippet whose context already names it (a docs page's usage block). Plain and numbered variants; a `tabs` strip still needs its header, and the terminal keeps its chrome. |
| unbadged | boolean \| undefined | no | false | Keep the header bar but draw no trailing language badge beside the copy chip: `language` still drives the highlighting, for a header whose `filename` already names the language (the hand-off's playground bar, Component.dc.html lines 171 to 174, is "JSX · <Interface>" and a Copy button only). Nothing changes when there is no `filename`, since the language is then the header's label, not a badge. |
| highlightLines | readonly (string \| number)[] \| undefined | no |  | Emphasize lines: entries are 1-based line numbers or "start-end" ranges (e.g. `[2, "5-7"]`). Numbers refer to the displayed numbering, so they respect `startLine`. Plain and numbered variants only. |
| startLine | number \| undefined | no | 1 | First displayed line number for the numbered variant (default 1). |
| collapsible | boolean \| undefined | no | false | Fold long blocks behind a "Show all" expander (plain + numbered variants). |
| collapsedLines | number \| undefined | no | 8 | How many lines a collapsed block shows (default 8). |
| expanded | boolean \| undefined | no | false | Controlled expanded state for `collapsible`. |
| defaultExpanded | boolean \| undefined | no | false | Uncontrolled initial expanded state (default false). |
| onExpandedChange | ((expanded: boolean) => void) \| undefined | no |  | Called when the expander toggles (fires in both modes). |
| tabs | readonly CodeBlockTab[] \| undefined | no |  | Labeled code alternatives rendered as a tab strip in the header (or the terminal chrome) — the classic npm/yarn/bun switcher. Each tab supplies its own code and optional language/filename. |
| active | number \| undefined | no |  | Controlled active tab index. |
| defaultActive | number \| undefined | no |  | Uncontrolled initial tab index (default 0). |
| onTabChange | ((index: number) => void) \| undefined | no |  | Called with the next tab index when a tab is selected (fires in both modes). |
| prompt | string \| undefined | no | "$" | The terminal prompt marker (default "$"). Lines starting with it render as commands. |
| onCopy | ((code: string, event: GestureResponderEvent) => void) \| undefined | no |  | Called when the copy affordance is pressed, with the copied text. The chip also writes the clipboard itself (navigator.clipboard on web, the optional expo-clipboard peer on native), so this is for side effects, not plumbing. |
| testID | string \| undefined | no |  | E2E hook forwarded to the root element. |
| style | LayoutStyle | no |  | Composition within a parent only, never a restyle hook and never a width: the parent layout container provides the bounds. |
| maxLines | number \| undefined | no |  | Maximum visible code lines before vertical scrolling. No cap by default. |
| follows | boolean \| undefined | no | false | Follow the end until the reader scrolls up. Requires maxLines. |
| actions | readonly CodeBlockAction[] \| undefined | no |  | Named icon actions before the copy control. |
| footer | ReactNode | no |  | Content below the code and expander; terminal nodes own their colours. |

See [installation](https://canvas.nannier.com/ai/4.10.0/installation.md) for required peers and feature fallbacks.
