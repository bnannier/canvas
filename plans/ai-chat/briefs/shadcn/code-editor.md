# shadcn.io facts: Code Editor

Behaviour reference only. Source page: https://www.shadcn.io/ui/code-editor (read 2026-12-05; fetched: true). Kind on shadcn.io: **component**.
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

An editable code window: a plain textarea with transparent text over a syntax-highlighted copy of the same text, with an optional header (dots, title, copy button), optional line numbers, wrapping, and Tab indentation. Use it when code is meant to be changed (snippet to tweak, config to fill in, Sandbox files). For read-only or streaming code the page points to Code Block.

## Parts and props

### CodeEditor

Root. Holds the code string and language; wraps header and content.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` | `string` |  | Controlled code. |
| `defaultValue` | `string` | "" | Initial code when uncontrolled. |
| `onValueChange` | `(value: string) => void` |  | Called with the new code after each change. |
| `language` | `string` | "plaintext" | tsx, typescript, javascript, jsx, html, css, json, markdown, python, bash, sql, yaml, diff, or aliases ts, js, md, py, sh (yml also mentioned in FAQ). Anything else is plain text. |
| `className` | `string` |  | Merged with part classes (height class here or on Content fixes height). |

### CodeEditorHeader

Optional bar above the content (div, data-slot code-editor-header).

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged classes. |

### CodeEditorDots

Decorative window dots in the header.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged classes. |

### CodeEditorTitle

File-name title in the header.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged classes. |

### CodeEditorCopyButton

Ghost icon button that copies the current code (controlled or not) and shows a copied state.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `clickEffect` | `boolean` | true | Click effect. |
| `focusableWhenDisabled` | `boolean` | false | Focusable when disabled. |
| `isLoading` | `boolean` | false | Loading indicator. |
| `nativeButton` | `boolean` | true | Base UI render-prop concern. |
| `pill` | `boolean` | false | Fully rounded. |
| `size` | `Button sizes (default, icon, icon-xs ... xl)` | icon-xs | Button size. |
| `variant` | `default\|destructive\|ghost\|link\|outline\|secondary` | ghost | Button variant. |
| `render` | `ReactElement \| function` |  | Replace host element. |
| `className` | `string` |  | Merged classes. |

### CodeEditorContent

The text box (textarea) plus the colored layer beneath it, plus optional line-number gutter.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `autoFocus` | `boolean` |  | Focus the text box on mount. |
| `id` | `string` |  | Textarea id for a label's htmlFor. |
| `label` | `string` | "Code" | Accessible name of the text box. |
| `lineNumbers` | `boolean` | false | Gutter numbering each line; numbers are not part of the code (CSS-drawn, not selectable or copied). |
| `name` | `string` |  | Form field name on the textarea. |
| `placeholder` | `string` |  | Shown while empty. |
| `readOnly` | `boolean` | false | Selectable and copyable, not editable; Tab moves focus normally. |
| `required` | `boolean` |  | Blocks form submit while empty. |
| `tabSize` | `number` | 2 | Spaces per indent step and tab-character width. |
| `wrap` | `boolean` | false | Wrap long lines instead of scrolling sideways; wrapped lines keep one number. |
| `className` | `string` |  | Merged classes. |

## States

- Uncontrolled vs controlled value
- readOnly: no editing, Tab moves focus, keyboard hint removed
- Copy button copied state (data-copied) and polite Copied announcement
- lineNumbers on/off (data-numbered)
- wrap on/off (data-wrap)
- Empty: placeholder shown
- Unknown language: plain text, still editable
- Fixed height: content scrolls inside frame while header stays; auto height: grows with code
- Typing demo: controlled read-only with value grown on a timer

## Behaviour rules

- Tab inserts spaces up to the next tab stop, or indents every line of the selection; Shift+Tab outdents the current line or every selected line. Component owns this.
- Enter starts a new line at the same indentation, one step deeper after an opening bracket; between a bracket pair the closing bracket moves to its own line.
- Escape then Tab (or Shift+Tab) lets focus leave the editor; any other key typed between sets Tab back to indenting (pressing Shift, Control, Alt or Meta alone does not).
- The whole text is re-highlighted on every keystroke, synchronously (about 0.5 ms for a 300-line file).
- Value ownership: app can hold the value (value + onValueChange) or let the component hold it (defaultValue); copy button always copies the current code either way.
- Copy button copies the code and shows Copied via a polite live region.
- Line-number gutter width fits the last line number (CSS variable --code-editor-digits); numbers are not selectable or copyable.
- Fixed height makes the code scroll inside the frame with header fixed; long lines scroll sideways unless wrap.
- Theme: token colors come from --th-* CSS variables (e.g. --th-keyword, --th-string); a class on CodeEditor overrides them per instance.
- Typing demo: types at about 70 chars/second then a Replay button reruns it; with reduced motion the whole file appears at once. App owns the timer.

## Keyboard and accessibility

- Real textarea named by label (default Code); colored layer and line numbers are hidden from assistive tech
- Hidden hint on the textarea explains Escape then Tab to leave; hint removed when readOnly
- Copy button labeled Copy code, announces Copied via polite live region
- aria-labelledby wins over label; aria-describedby for field description/error, read before the Tab hint
- Keys: Tab, Shift+Tab, Enter, Escape
- Language-switch buttons in the demo use aria-pressed
- Typing demo respects reduced motion

## Composed from

- Button (copy button)
- Code Block (shares useHighlightedCode and highlighter-core file)

## Dependencies

- TanStack Highlight (syntax highlighter, needed by component, via highlighter-core file)
- useHighlightedCode hook (installed with the component)
- Clipboard API (needed by copy button)
- textarea / browser undo and IME (component)
- Base UI Button render prop (copy button)
- Native form submission via name/required (component)

## Browser-only mechanisms

- Transparent-text textarea overlaid on a highlighted layer with matched font, padding and line height
- Browser insert/undo, selection and input methods inherited from the textarea
- CSS-drawn line numbers (generated counters) so they are not selectable or copied
- CSS variables --th-* and --code-editor-digits for theming and gutter width
- Native form posting via name and required
- Tab trap / Escape escape hatch using DOM key handling
- Horizontal scroll vs wrap via CSS

## Data shapes

- code: string
- language: string (name or alias)
- Demo state: map of file to code string, current language

## Examples on the page

- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]

## AI Elements equivalent

None stated on the page.

## Notes

Page also positions it against Code Block (read-only, streams, diff variants) and Sandbox (editor plus live preview). Suitable for snippets and small files; for autocomplete, multi-cursor or thousand-line files the page recommends CodeMirror or Monaco. Frame uses card, muted and border colors. The anatomy lists root, header, dots, title, copy button, content.

## Unverified

- The FAQ says 'yml' is an alias although the API props list omits it
- Exact copied-state duration not stated
- Install command not visible (requires sign-in)
