# shadcn.io facts: Code Block

Behaviour reference only. Source page: https://www.shadcn.io/ui/code-block (read 2026-12-05; fetched: true). Kind on shadcn.io: **component**.
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

Shows text that must be read or copied exactly as written: source files, shell commands, stack traces, agent tool output. An optional header holds a title and actions (copy etc.); each line can carry a number, a highlight or a diff marker. Syntax highlighting is a separate synchronous hook so plain output stays light. For editable code use Code Editor; for an agent step with folded output, put it in Trace.

## Parts and props

### CodeBlock

Root div (data-slot code-block). Carries size and variant, which child parts read through group data attributes.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `size` | `"default" \| "sm"` | "default" | sm has tighter padding and text-xs code, for tool and trace output. |
| `variant` | `"default" \| "destructive"` | "default" | destructive tints border, title and text for errors and failed output. |
| `className` | `string` |  | Merged with part classes. |

### CodeBlockHeader

Row at the top holding the title and actions. Follows the parent's text direction (title at start, actions at end).

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged with part classes. |

### CodeBlockTitle

Header title; truncates on one line instead of pushing the button out, even when wrapped in a link.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged with part classes. |

### CodeBlockActions

Container for icon buttons. Inside the header it sits at the end; placed directly inside CodeBlock (no header) it floats at the top end corner, hidden until the block is hovered or focused, always visible on touch screens.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged with part classes. |

### CodeBlockContent

The pre/code body. Accepts a plain string (rendered as one text node) or CodeBlockLine children. Scrolls horizontally by default; a max-height class caps it and makes it scroll vertically.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `lineNumbers` | `boolean` | false | Numbers each line. A string child is split into lines; any other children need one CodeBlockLine per line. Numbers come from a CSS counter so they are never in a copied selection. |
| `startLine` | `number` | 1 | Number of the first line when lineNumbers is set; gutter widens to fit digits (e.g. 995 to 1005). |
| `wrap` | `boolean` | false | Wrap long lines instead of horizontal scrolling. |
| `className` | `string` |  | Merged with part classes (e.g. max-h-48). |

### CodeBlockLine

One line, used when a line needs a variant or highlighted tokens.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `variant` | `"added" \| "default" \| "highlighted" \| "removed"` | "default" | added/removed tint the line and put a + or minus marker in the gutter (outside text selection); highlighted tints with no marker. |
| `className` | `string` |  | Merged with part classes. |

### CodeBlockCopyButton

Icon button that copies its own value (not what the block shows). Ghost, icon-xs by default.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` | `string` |  | The exact text copied, regardless of block content. |
| `clickEffect` | `boolean` | true | Click effect on the button. |
| `focusableWhenDisabled` | `boolean` | false | Stay focusable when disabled. |
| `isLoading` | `boolean` | false | Show a loading indicator. |
| `nativeButton` | `boolean` | true | Base UI render-prop concern: whether a native button is rendered. |
| `pill` | `boolean` | false | Fully rounded corners. |
| `size` | `"default" \| "icon" \| "icon-lg" \| "icon-md" \| "icon-sm" \| "icon-xl" \| "icon-xs" \| "lg" \| "md" \| "sm" \| "xl" \| "xs"` | "icon-xs" | Button size. |
| `variant` | `"default" \| "destructive" \| "ghost" \| "link" \| "outline" \| "secondary"` | "ghost" | Button variant. |
| `render` | `ReactElement \| function` |  | Replace host element (Base UI). |
| `className` | `string` |  | Merged with part classes. |
| `disabled` | `boolean` |  | Used by the Streaming and Markdown demos to block copy until the block is complete (inferred from demo prose; not in the prop table). |

### CodeBlockFooter

Row below the content, for e.g. a Show more button.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged with part classes. |

### useHighlightedCode(code, language)

Synchronous hook returning an array of React nodes, one per line, to place inside CodeBlockLine. Unknown language returns plain lines without error. Trailing newline in code is ignored.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `code` | `string` |  | Code to highlight. |
| `language` | `string` |  | Language or alias from lib/highlighter-core.ts, or "ansi". |

### highlightCode(code, language)

Non-hook async variant for React Server Components (lib/highlighter). Resolves immediately to one node per line, or null for an unlisted language.

### stripAnsi

Helper exported from lib/highlighter-core.ts to remove ANSI escape codes before copying terminal output.

## States

- size: default | sm (tighter padding, text-xs)
- variant: default | destructive (edge, title, text in destructive color)
- line variant: default | highlighted | added | removed
- copy button: idle, copied (check; data-copied), failed (cross for two seconds; data-failed), disabled (used while streaming)
- content flags: data-numbered when lineNumbers, data-wrap when wrap
- collapsed vs expanded (height cap on or off or raised) in the Show more demos, held by the app
- streaming (partial text) vs complete

## Behaviour rules

- Copy button writes only its value prop to the clipboard and never reads the block text; a header can copy just a command while showing command plus output. Owner: app supplies value, component does the write.
- After a copy the button shows a success state; on failure it shows a cross for two seconds and sets data-failed. A polite live region announces Copied or Couldn't copy.
- For terminal output the app should pass the text through stripAnsi before giving it to the copy button.
- Wrap is not owned by the block: the Actions demo keeps wrap state in the app, passes it to CodeBlockContent wrap, and the toggle button reports it with aria-pressed.
- Lines scroll horizontally by default to preserve indentation; wrap suits prose-like output (errors, tool results).
- lineNumbers splits a string child on newlines; numbers and diff markers are CSS-drawn, so they are excluded from hand selections and an empty line keeps its newline.
- startLine sets the first number; gutter widens for more digits.
- Floating actions: CodeBlockActions directly inside CodeBlock appear on hover or focus-within, always shown on touch.
- Highlighting: each token is a span with a color class bound to a CSS variable (--th-*, 20 token vars plus 16 ansi colors), never inline styles. 13 languages (bash, css, diff, html, javascript, json, jsx, markdown, python, sql, tsx, typescript, yaml), aliases js ts md py sh shell shellscript zsh yml, plus ansi.
- ansi mode: 16 terminal colors as text or background, 256 and RGB codes mapped to nearest of 16, plus bold, dim, italic, underline, strikethrough, inverse; colors do not carry across lines.
- Streaming: a string child is one text node so each chunk updates one node; with highlighting the hook re-tokenizes the whole code on each update but keeps rendered nodes for lines whose content did not change. App should disable the copy button until the block is complete.
- Diff demo: the app reads the variant from the first character of each patch row and drops that character from the line; copy button copies the whole patch including markers.
- Highlighted and added lines share the same tint in eight of nine styles, only the + distinguishes them, so do not mix them in one block.
- Height cap: max-h-* class on content makes it scroll inside its border; scroll-fade utility fades edges that have more content (x by default, y once lines wrap, scroll-fade-y needed for a capped non-wrapping block).
- Show more: footer button; app holds expanded state, either removes the cap or raises it (max-h-64 to max-h-96 with scroll); button gets aria-expanded and aria-controls pointing at the content id.
- Long title truncates rather than pushing the copy button out.
- Header text direction follows parent dir; code content and line numbers always stay left-to-right (dir=ltr on the pre).
- Used inside Trace steps (size sm, wrap, capped height, destructive for failed step), inside Tabs (one block per TabsContent), in Message bodies and in Prose (keeps own styles).

## Keyboard and accessibility

- CodeBlockContent is a pre wrapping a code element with dir=ltr, in the tab order so a keyboard can focus and scroll it; set tabIndex -1 on short non-scrolling blocks to drop that stop.
- Tab / Shift+Tab move through header buttons, then content, then footer buttons in source order.
- Arrow keys scroll the focused content in the direction of overflow.
- Enter or Space on the copy button copies.
- Copy button accessible name is Copy; polite live region says Copied or Couldn't copy.
- Line numbers carry empty alt text so screen readers skip them where supported.
- Left to the app: aria-label on each added icon button, aria-pressed on toggles, a title naming what failed on destructive blocks (color alone says nothing to screen readers).
- Show more button should carry aria-expanded and aria-controls.

## Composed from

- Button (copy button styling)
- TanStack Highlight (via useHighlightedCode and lib/highlighter)

## Dependencies

- navigator.clipboard.writeText (component; needs secure origin, otherwise copy fails)
- @tanstack/highlight and its language grammars (component, via lib/highlighter-core.ts; install adds hook, highlighter and color variables)
- Base UI button (component)
- CSS counters for line numbers (component)
- ai SDK streamText route in the hero example only (example)
- TanStack Markdown (Markdown demo only)
- Trace, Tabs, Message, Prose (demos only)

## Browser-only mechanisms

- navigator.clipboard and secure-origin requirement
- CSS counters and pseudo-element markers for line numbers and diff markers (kept out of text selection)
- Tailwind group-data variants passing size and variant from root to parts
- CSS variable themed token colors (--th-*) via classes
- Hover/focus-within reveal of floating actions
- scroll-fade CSS mask utility on scrollable edges
- Native pre/code scrolling and keyboard scrolling of a focused scroll box
- User text selection semantics (numbers excluded)
- dir attribute inheritance and RTL
- Server-side rendering of highlighted HTML (highlightCode for RSC)

## Data shapes

- Highlighted code: array of React nodes, one per line
- Diff row: patch string whose first character (+, -, or space) selects the CodeBlockLine variant
- Log/tool output string, optionally containing ANSI escape sequences
- Language identifier string from the 13 languages or aliases or ansi

## Examples on the page

- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]

## AI Elements equivalent

Not stated on the page.

## Notes

Fills the width of its container (block-level) and keeps its own border; height is unconstrained unless a max-h class is set on the content. Copy failure indicator lasts 2 seconds. Header lays title at start and actions at end. Server rendering example uses highlightCode in an async RSC. Page also says CodeBlockCopyButton keeps no knowledge of block content.

## Unverified

- Exact copied-state duration for success (only the 2 second failure cross is stated for this page; Artifact page states 2 seconds for its copy check).
- Whether CodeBlockCopyButton accepts a disabled prop directly (the prose says to set disabled, but the props table does not list it; it likely inherits Button props).
- Install command contents were behind a sign-in wall and not read.
