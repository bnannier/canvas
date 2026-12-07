# Phase 38: Code Editor → CodeEditor

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/code-editor |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/code-editor.md` |
| Kind | New kit component |
| Canvas exports | `CodeEditor`; type `CodeEditorProps`. Kit-internal, not public: `CodeInput` and `CODE_INPUT_PAINTS` (`src/style/code-input/`) |
| Tier and directory | molecule, `src/molecules/code-editor/` |
| Docs page | `components/code-editor`, new |
| Depends on | 02 (the clipboard module's `useCopy` and `COPY_WORDS`, the six added grammars and their aliases, and `sameSpans`) |
| Unblocks | 41 (composes `CodeEditor` as its file editor) |
| Size | L: one shell, a pure editing-rules module, and a kit-internal editing surface with an iOS and an Android fork, because the web and the two native platforms cannot highlight an editable field the same way; plus the full docs and registry filing of a new molecule |
| New capability needed | none: no new peer and no native module. The editing surface is a kit-internal `src/style` module with platform forks |

## 1. What the shadcn component does

An editable code window for snippets and small files: the reader types into a plain multi-line text
box whose own text is transparent, and a highlighted copy of the same text is drawn underneath it
with the same font, padding and line height, so the colours appear to belong to the text being
edited. Read-only and streaming code belongs to the Code Block; this one is for code that changes.

**Parts.**

- **Root.** Owns the code string and the language name. The app may hold the code (`value` with
  `onValueChange`) or leave it to the component (`defaultValue`, empty by default). An unknown
  language is plain text and stays editable.
- **Header**, optional: a bar above the content holding three decorative window dots, a file-name
  title, and a copy button.
- **Copy button.** A ghost icon button named "Copy code". It copies the current code in either
  ownership mode, shows a copied state, and says "Copied" through a polite live region.
- **Content.** The text box, the highlighted layer beneath it, and an optional line-number gutter.
  It takes: focus on mount, a placeholder shown while empty, an accessible name (default "Code"), a
  read-only flag, line numbers, wrapping, a tab size (default 2), and the form attributes `id`,
  `name` and `required`.

**States, and who owns each.**

| State | Owner |
|---|---|
| The code | the app, or the component when uncontrolled |
| Copied, for a short time after a copy | the component |
| Read-only: selectable and copyable, not editable, Tab moves focus | the app (a flag) |
| Empty: the placeholder shows | derived from the code |
| Line numbers on or off, wrap on or off | the app (flags) |
| Tab leaves or Tab indents (the Escape latch) | the component |
| Fixed height (code scrolls inside, header stays) or auto height (grows with the code) | the app, through a height class |

**Rules.**

- Tab inserts spaces up to the next tab stop, or indents every line the selection touches.
  Shift+Tab removes one step from the current line or from every selected line.
- Enter starts the new line at the current line's indentation, one step deeper after an opening
  bracket. Pressed between a bracket pair, it also moves the closing bracket to its own line.
- Escape, then Tab or Shift+Tab, lets focus leave. Any other key typed in between sets Tab back to
  indenting; a modifier pressed alone does not.
- The whole text is highlighted again on every keystroke, synchronously.
- The gutter is as wide as the last line number. Numbers are not selectable and are not copied. A
  wrapped line keeps one number.
- Long lines scroll sideways unless wrapping is on.
- Token colours come from theme variables, which a class on the root can override per instance.
- The colored layer and the numbers are hidden from assistive technology. The text box carries a
  hidden hint that explains Escape then Tab; the hint is absent when read-only.
- A typing demo on the page grows a read-only value on an app timer (about 70 characters a second)
  and offers Replay; with reduced motion the whole file appears at once.

**Unverified** (from the facts file): whether `yml` is an alias, which the FAQ claims and the props
table omits; how long the copied state lasts; the install command.

## 2. What Canvas has today

**No editable code surface exists.** The kit has a read-only code card and a plain multi-line field,
and nothing that joins them.

- `CodeBlock` draws highlighted code as rows of nested `Text` spans (`LineSpans`,
  `src/molecules/code-block/code-block.shared.tsx:434`), tokenized once per text change
  (`:678`), on a content pane (`:874`). Its factory takes no parts
  (`createCodeBlock(skin)`, `:430`). It has no input.
- The tokenizer is synchronous and returns spans per line: `tokenize(code, language)`
  (`src/molecules/code-block/tokenize.ts:312`), with `resolveLanguage` (`:288`) and
  `syntaxColor(kind, tokens, dark)` (`:360`). An unknown language yields one plain span per line.
  Seven grammars exist today (`:267`); phase 02 adds six.
- The code card's metrics live in the CodeBlock skin: the 13 / 22.1 code type
  (`src/molecules/code-block/code-block.styles.ts:62`), the 12 / 20.4 compact type (`:63`), the
  sunken bordered surface at the `codeCard` corner (`:79`, `:89`), row and body insets of 16 and 14
  (`:113`, `:114`), the 36 px header bar (`:141`), the 12 / 16 mono header label (`:167`) and the
  gutter (`:242`, `:247`, `:253`). They are members of the exported `webSkin`.
- `Textarea` is the kit's multi-line field: one `TextInput multiline`
  (`src/atoms/textarea/textarea.shared.tsx:438`), FILL (`:213`), with Escape bridged to the
  escape layers (`:210`) and the brand selection colour (`:284`). Its `terminal` variant
  (`:90`) is bare monospace prompt metrics for a transcript composer: 13 / 20 type and zeroed
  padding (`src/atoms/textarea/textarea.styles.ts:246-248`). Textarea has no highlighting, no
  line numbers, no Tab handling and no selection control, and `rows` is a floor (`:123`).
- The kit `TextInput` is React Native's with the theme ink, the themed focus ring and the theme
  face applied (`src/style/text.tsx:143-152`). A nested `Text` keeps its parent's mono face
  (`src/style/text.tsx:65-71`). The mono family is Menlo on iOS and the generic monospace on
  Android and the web (`src/style/mono.ts:17-21`).
- The caret colour is already set through style keys React Native's types do not list:
  `caretColor` for the web and `cursorColor` for Android
  (`src/atoms/input/input.styles.ts:328-335`).
- `useInputEscapeBridge` hands Escape from a field to the escape layers
  (`src/style/escape-layer.ts:203`). `chatSubmitsOnEnter` shows the web key event the kit reads
  from `onKeyPress`: `key`, `shiftKey`, composition (`src/organisms/chat/chat.logic.ts:28`).
- `useControllableState` is the controlled and uncontrolled pair
  (`src/style/use-controllable-state.ts:31`).

**What React Native gives, read from the installed packages.**

- Web (React Native Web 0.21.2, `node_modules/react-native-web/dist/exports/TextInput/index.js`):
  a multi-line `TextInput` is a `textarea`. `children` are not forwarded (the forwarded prop list
  at lines 52 to 70 has none), so styled spans inside the field are impossible. `onKeyPress`
  receives the DOM keydown and can prevent it (lines 270 to 294). `selection` is applied in a
  layout effect (lines 314 to 318). The base style zeroes padding and disables resize (lines 398
  to 410). So the web path is the source's overlay: both layers are DOM text in one font, which
  is why their metrics match.
- iOS and Android (React Native 0.86,
  `node_modules/react-native/Libraries/Components/TextInput/TextInput.js`): `children` reach the
  native view on both platforms (the Android branch at lines 736 to 777 passes them and refuses
  `value` together with children), and the shadow node builds the field's attributed string from
  the text and then from the `Text` children
  (`ReactCommon/react/renderer/components/textinput/BaseTextInputShadowNode.h`, lines 176 to 191).
  So a native field can carry coloured spans as its own editable text, with no overlay. iOS adds
  5 px of top padding to a multi-line field unless a padding is set (lines 683, 977).
- On iOS and Android the key event carries no modifiers and cannot be cancelled, which phase 07
  recorded (`plans/ai-chat/phases/07-prompt-input.md:986-990`). Tab and Shift+Tab on a hardware
  keyboard therefore cannot be intercepted there.

**How a platform difference in mechanism is carried.** The shells test forbids a shell importing a
platform file by its platform path (`test/design-rules-shells.test.ts:74-81`) and judges a shell's
named imports for divergence only when they resolve inside the component trees
(`test/design-rules-shells.test.ts:71`, `:89`). The divergence reader reads an entry's import of
any module with platform builds of its own, other than a `.shared` module, as an unknown look
(`tools/skins/divergence.ts:419-428`), so the entries must not import the surface; the shell does. The kit's precedent for one API over different platform
machinery is a `src/style` module with `.ios` and `.android` forks, imported by its base path:
`src/style/glass-surface/material-runtime.ts:49-52` names itself the web runtime and the fallback
for any platform without its own. The web docs render the `.ios.tsx` and `.android.tsx` entries
through React Native Web (`src/organisms/flow-editor/flow-editor.ios.tsx:6-8`), where a fork is
never resolved, so the three-up keeps working.

**Docs and registries.** `REPOSITORY_COMPONENTS` holds post-hand-off components
(`tools/v4/repository-components.ts:42`); the other registries are named in section 8.

## 3. Conversion decisions

**Kind: new kit component.** Not an extension of `Textarea`: an editor needs a second layer, a
gutter, key rules and a header, none of which a form field should carry, and Textarea's label,
counter and floating-label anatomy have no place in a code card. Not an extension of `CodeBlock`:
that component's whole contract is read-only rows, and its factory takes no parts.

**Fallback first.** The complete fallback is the plain editor: the same frame, header, gutter and
field with the text in the foreground ink and no highlight colours. It is what every platform
draws for an unknown or absent `language`, and what any platform draws above `HIGHLIGHT_LIMIT`
characters. Highlighting is an enhancement of that editor, never a requirement of it.

**Per-platform design, inside one shell.**

| Platform | Editing surface | Highlighting | Wrapping | Line numbers | Tab on a hardware keyboard |
|---|---|---|---|---|---|
| Web | `TextInput multiline` with transparent ink, absolutely filled over the row layer | the row layer underneath, DOM text in the same face, so exact | both modes: unwrapped scrolls sideways, `wrap` wraps | exact in both modes: a number shares its row with the line | Tab, Shift+Tab, Enter, Escape then Tab, all from `onKeyPress` |
| iOS, Android | `TextInput multiline` whose children are the coloured spans | inside the field itself, so exact by construction | always wraps; the unwrapped mode is not available | from a hidden measuring row layer; held to the device check in section 10 | an inserted tab character becomes spaces and Enter keeps indentation, from the text change; Shift+Tab and Escape then Tab are not available |

An exact overlay cannot be guaranteed on iOS or Android: a `Text` row and a native text view do not
share line metrics, and nothing in this repository can prove otherwise. So the native build does not
overlay at all.

**Where the difference lives.** The shell has no platform branch. The surface is the kit-internal
`CodeInput` in `src/style/code-input/`, whose base file is the web build and whose `.ios` and
`.android` forks are the native one, as `GlassSurface` is built. The task brief asked for the
difference to be an injected part from the entry files; that cannot work here, because the web
docs render the iOS and Android entries through React Native Web, where a field with `Text`
children draws an empty box. Section 12, item 1.

**Mapping.**

| shadcn | Canvas | Note |
|---|---|---|
| `CodeEditor` root | `CodeEditor` | one component, no sub-parts exported |
| `value`, `defaultValue`, `onValueChange` | `value`, `defaultValue`, `onChangeText` | the kit text-field form (`Textarea`, `Input`); `useControllableState`; default `""` |
| `language` | `language` | the kit tokenizer's names and aliases (`resolveLanguage`, `src/molecules/code-block/tokenize.ts:288`), including `yml` for `yaml` once phase 02 adds it; unknown is plain text |
| `className` (every part) | dropped | the kit has no class hook; look comes from boolean props |
| Height class on the root or the content | `rows` (floor) and `maxRows` (cap) | a height is not a prop in the kit; `rows` is Textarea's name, `maxRows` the cap phase 07 adds beside it |
| `CodeEditorHeader` | drawn when `filename` or `copy` is set; `headerless` removes it | CodeBlock's header bar |
| `CodeEditorDots` | dropped | decoration of a desktop window; the v4 code card header has none |
| `CodeEditorTitle` | `filename` | CodeBlock's prop name for the same label |
| `CodeEditorCopyButton` | `copy`, with `copyValue` and `onCopy` | the kit `Button` part and phase 02's `useCopy` |
| Copy button `clickEffect`, `focusableWhenDisabled`, `isLoading`, `nativeButton`, `pill`, `size`, `variant`, `render` | dropped | Base UI and button styling concerns; the control is always the ghost icon button |
| `CodeEditorContent` | the body of `CodeEditor` | not a separate part |
| `autoFocus` | `autoFocus` | forwarded to the field |
| `id` | dropped | a DOM id for `htmlFor`; the name comes from `accessibilityLabel` |
| `label` (default "Code") | `accessibilityLabel`, default `filename` or "Code" | the field's accessible name; a kit field's `label` is a visible label (DECISIONS 3.5) |
| `aria-labelledby` | dropped | the kit names a field by `accessibilityLabel`; an id reference needs a DOM id the app does not have |
| `aria-describedby` | `description` | read after the name and before the Tab hint: `accessibilityHint` on iOS and Android, a hidden description `Text` referenced by `aria-describedby` on the web (section 6) |
| `lineNumbers` | `numbered` | CodeBlock's name (`src/molecules/code-block/code-block.shared.tsx:189`) |
| `name`, `required` | dropped | native form posting; React Native has no form. An app validates the value it holds |
| `placeholder` | `placeholder` | |
| `readOnly` | `readOnly` | selectable, copyable, Tab moves focus, no hint |
| `tabSize` | `tabSize`, default 2 | the indent step only; see the next row |
| Tab-character width from `tabSize` | dropped | a tab stop width is the CSS `tab-size` property; React Native has no equivalent |
| `wrap` | `wrap` | web: both modes. iOS and Android always wrap |
| Controlled and uncontrolled | both | |
| Copied state, `data-copied` | `useCopy` state, 2000 ms | the copy control's name changes |
| Polite "Copied" live region | `useCopy`'s announcement | spoken on iOS and Android; on the web the control's changed name carries it (phase 02) |
| `data-numbered`, `data-wrap`, `data-slot` | dropped | DOM styling hooks |
| Empty state | the field's placeholder | |
| Unknown language | the plain editor | the fallback |
| Fixed height scrolls inside, header stays | `maxRows` | web: one vertical scroller around both layers. Native: section 6 |
| Auto height grows with code | the default | |
| Tab and Shift+Tab indent | `applyKey` on the web; `applyTyped` (tab character only) on iOS and Android | section 6 |
| Enter keeps indentation, deeper after an opening bracket, splits a bracket pair | `applyKey` on the web; `applyTyped` on iOS and Android | |
| Escape then Tab leaves | web only | the native key event cannot be cancelled; focus is moved by touch there |
| Highlight on every keystroke | `tokenize` in a memo keyed by text and language | rows keep their identity through `sameSpans` |
| Gutter width fits the last number | `gutterDigits(count)` | a minimum width in character cells |
| Numbers not selectable or copied | `userSelect: "none"` on the gutter text | CodeBlock's rule (`src/molecules/code-block/code-block.styles.ts:253`) |
| `--th-*` theme variables | `syntaxColor(kind, tokens, dark)` | one palette per scheme; no per-instance override |
| `--code-editor-digits` | `gutterDigits` | |
| Hidden layers | `aria-hidden` and `accessible={false}` on the row layer and the gutter | |
| Hidden Tab hint | appended to the hidden description `Text`, only in the build whose surface handles keys (`CODE_INPUT_PAINTS` false), absent when `readOnly` | |
| Typing demo, Replay | docs example only | app-owned timer; `Ticker` (`docs/src/core/live-state.tsx:184`) |
| Language-switch buttons | docs example only | a `ButtonGroup` over `language` |
| Transparent-text textarea overlay | web build of `CodeInput` | |
| Browser undo, selection, input methods | the platform field's own | a programmatic edit resets the browser's undo history; section 12 |
| CSS counters for numbers | gutter `Text` rows | |
| Horizontal scroll or wrap through CSS | a horizontal kit `ScrollView` on the web | |
| Tab trap through DOM key handling | `onKeyPress` on the web | |
| (not in the source) | `flush` | Card's and Chat's word (`src/molecules/card/card.shared.tsx:167`, `src/organisms/chat/chat.shared.tsx:138`); phase 41 embeds the editor in its own frame |
| Composed from Button | the `Button` part | |
| Composed from Code Block (shared highlighter) | the kit tokenizer, imported from `../code-block/tokenize.js` | |
| TanStack Highlight, `useHighlightedCode` | dropped | the kit tokenizer replaces them |
| Clipboard API | `src/style/clipboard.ts` (phase 02) | |
| Base UI Button render prop | dropped | |

## 4. Canvas API

```ts
import type { GestureResponderEvent } from "react-native";
import type { LayoutStyle } from "../../style/index.js";

export interface CodeEditorProps {
  // Value.
  /** The code. Omit for uncontrolled use. */
  value?: string;
  /** The code the editor starts with, uncontrolled. Default "". */
  defaultValue?: string;
  /** Called with the whole text after every edit, in both modes. */
  onChangeText?: (text: string) => void;

  // Content.
  /** The grammar ("ts", "json", "python"). An unknown or absent name edits as plain text. */
  language?: string;
  /** The file name, drawn as the header's label. */
  filename?: string;
  /** The field's accessible name. Default: `filename`, or "Code". */
  accessibilityLabel?: string;
  /** A sentence read after the name: what the code is for, or what is wrong with it. */
  description?: string;
  /** Shown in the muted ink while the editor is empty. */
  placeholder?: string;

  // Density (default is the comfortable ramp).
  /** The 12 px code type and the tighter insets. */
  compact?: boolean;

  // Orthogonal modifiers.
  /** Draws a line-number gutter. Numbers are never selected or copied. */
  numbered?: boolean;
  /**
   * Wraps long lines in place of scrolling sideways; a wrapped line keeps one number.
   * <!-- only: web -->
   * On iOS and Android the editor always wraps, with or without this prop.
   * <!-- /only -->
   * <!-- only: ios -->
   * On iOS the editor always wraps, with or without this prop.
   * <!-- /only -->
   * <!-- only: android -->
   * On Android the editor always wraps, with or without this prop.
   * <!-- /only -->
   */
  wrap?: boolean;
  /** Draws the copy control in the header. Draws the header when no `filename` is set. */
  copy?: boolean;
  /** Removes the header. Wins over `filename` and `copy`. */
  headerless?: boolean;
  /**
   * Drops the frame's border, corner and pane so the editor runs edge to edge inside a parent
   * surface that already draws them (a Card or a parent panel).
   */
  flush?: boolean;

  // State.
  /** Selectable and copyable, not editable. Tab moves focus as on any field. */
  readOnly?: boolean;
  /** Dims the editor and takes it and its copy control out of the focus order. */
  disabled?: boolean;
  /** Focuses the field on mount. */
  autoFocus?: boolean;

  // Editing.
  /** Spaces per indent step. Default 2. */
  tabSize?: number;
  /** The fewest lines the code area is tall. Default 3. */
  rows?: number;
  /** Caps the code area at this many lines; longer code scrolls inside, under the header. */
  maxRows?: number;

  // Copy.
  /** The text the copy control writes, in place of the current code. */
  copyValue?: string;
  /** Called with the copied text when the copy control is pressed. */
  onCopy?: (text: string, event: GestureResponderEvent) => void;

  // Focus.
  /** Called when the field takes focus. */
  onFocus?: () => void;
  /** Called when the field loses focus. */
  onBlur?: () => void;

  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width: the parent layout container provides the bounds. */
  style?: LayoutStyle;
}
```

**Axes and precedence.** Density: `compact`, or none. `headerless` wins over `filename` and `copy`.
`disabled` wins over `readOnly`. `maxRows` below `rows` is raised to `rows`. No intent or size
axis.

**Controlled and uncontrolled.** `useControllableState(value, defaultValue ?? "", onChangeText)`.
The copy control copies `copyValue` when given, otherwise the current text in either mode.

**Sizing.** FILL: `useFillStyle("CodeEditor")`. No measure axis; a narrower editor sits in a
`Container` step or a `Row` span.

**Examples.**

```tsx
<CodeEditor filename="theme.ts" language="ts" numbered copy
  defaultValue={'export const hue = 285;\n'} />
```

```tsx
const [json, setJson] = useState('{\n  "name": "canvas"\n}');
<CodeEditor language="json" accessibilityLabel="Package manifest" value={json}
  onChangeText={setJson} maxRows={12} description={error} />
```

```tsx
<CodeEditor filename="deploy.sh" language="bash" readOnly copy wrap value={script} />
```

## 5. Anatomy and look

The owner's later geometry instruction governs this component. The recorded dark source at both
reference widths and the implementation checks are in
`briefs/shadcn/measured/code-editor.md` and `reports/38-code-editor.md`. Canvas keeps its
theme colours, registered faces and role-based material.

| Part | Measured reference | Canvas |
|---|---|---|
| Frame | 1 px border, 14 px corners | Shared code-card snippet corner, sunken fill and focus border |
| Header | 40 px high including its bottom hairline, 12 px horizontal inset and 12 px gap | Same; headerless removes the whole bar |
| Window marks | Three neutral 10 px circles with 6 px gaps | Decorative, hidden from assistive technology |
| Filename | 13 / 19.5 regular, muted ink | Interface face and muted ink |
| Copy | 24 px square, 12 px glyph | Kit compact icon Button, 28 px square, 12 px glyph |
| Body | 12 px vertical and 16 px horizontal insets, 13 / 20 regular monospace | Same in default density, using the registered mono face in both layers |
| Reference counter | Eleven lines, 286 px tall including the header and border | Same intrinsic height; the parent supplies the width |
| Gutter | One number per logical line | Mono digits sized by a hidden probe; a rounded-up advance prevents three-digit numbers wrapping in Chromium |
| Selection, syntax, placeholder | Scheme-dependent inks | Canvas selection and grammar colours, muted placeholder |

**Layout.** Root (FILL) holds the frame. The frame is a column: header, then the code area. The
code area is a row: the gutter column, then the code column. The code column holds the row layer
in normal flow (one row per line, each at least one line height tall) with `CodeInput` absolutely
filled over it. With `maxRows` the gutter and the code column sit inside one vertical kit
`ScrollView`, so they scroll together and the header stays. On the web and unwrapped, the code
column is a horizontal kit `ScrollView` whose content is as wide as the longest row plus 16 px,
which keeps the field from ever reaching its own wrap width.

**Skins.** One look. `iosSkin` and `androidSkin` are `webSkin` (design-language rule 4: neither
platform ships a code editor control; a system text view is a prose field). The platform's own mono
face applies through `MONO_FONT`. The copy control is the platform's `Button`, taken as a part.

**Solid and glass.** The frame is a content pane: `GlassSurface layer="content"` with the frame
style as its shape, as CodeBlock's is (`code-block.shared.tsx:874`). The header band and the
focused state stay over the pane; the header fill goes through `innerFill`. The field is a
text-entry well inside that pane and takes no second pane (stable static glass, no liquid). In
solid mode `GlassSurface` is the plain box and the tree holds no material node. With `flush` the
frame is a plain `View` with no border, corner or pane in either mode: the parent surface owns
them.

**Docs tooling.** A `REPOSITORY_COMPONENTS` entry (section 8, step 10) places the page, names the
props the knobs drive and lists the anatomy parts; `test/detail-presentation.test.ts` reads the
same entry to know the component has no reference presentation.

## 6. Behaviour

**State.** `value` (controllable); `copy` state from `useCopy`; `focused`; `tabLeaves` (the Escape
latch, web only); `pending` (a selection to apply after a programmatic edit).

| Event | From | To and effect |
|---|---|---|
| typing | any | the field reports text; `applyTyped` may rewrite it (native); `onChangeText` |
| handled key (web) | `tabLeaves` false | `applyKey` returns the edit; the event is prevented; value and `pending` are set |
| Escape (web) | focused | `tabLeaves` true; Escape still reaches the escape layers |
| Tab or Shift+Tab (web) | `tabLeaves` true | not prevented; focus leaves; `tabLeaves` false on blur |
| any other key (web) | `tabLeaves` true | `tabLeaves` false; a modifier alone changes nothing |
| selection event | `pending` set | `pending` cleared |
| copy press | idle | `onCopy`, then `copy(text, handled)` from `useCopy("CodeEditor")`; copied or failed for 2000 ms |

**Which rules run.** The shell picks the editing rules by the surface it renders, never by
`Platform`: when `CODE_INPUT_PAINTS` is false (the web build, whose surface handles keys) it runs
`applyKey` in `onKeyPress`, keeps the Escape latch and adds the Tab hint; when it is true (the iOS
and Android builds, whose key event cannot be cancelled) it runs `applyTyped` on each text change
and passes no `onKeyPress` rule, so a key is never handled twice.

**Editing rules** (`code-editor.logic.ts`, pure, unit-tested):

- `applyKey(edit, key, tabSize)` for the web. `edit` is `{ value, start, end }`; `key` is the
  DOM keydown's fields that `chatSubmitsOnEnter` reads (`src/organisms/chat/chat.logic.ts:28-29`):
  `{ key, shiftKey, altKey?, ctrlKey?, metaKey?, isComposing?, keyCode? }`. A key with Alt,
  Control or Meta held is not owned. Tab with a collapsed selection inserts spaces to the next stop; with a
  selection it indents every touched line. Shift+Tab removes up to one step from each touched
  line. Enter inserts a newline and the current line's leading whitespace, one step more after
  `{`, `[` or `(`, and when the next character is the matching closer it puts that closer on a
  third line at the original indentation. Returns the new `{ value, start, end }`, or `null` for a
  key it does not own. It returns `null` during composition (`isComposing`, or `keyCode` 229), so
  input methods are untouched.
- `applyTyped(previous, next, caret, tabSize)` for iOS and Android: when `next` differs from
  `previous` by one inserted tab character, it becomes spaces to the next stop; by one inserted
  newline, the Enter rule above applies. Any other change returns `null` and the text is taken
  as typed.
- `HIGHLIGHT_LIMIT = 20000` characters: above it the spans are one plain span per line.

**Selection after an edit.** The shell passes `selection` to the field only on the render that
follows a programmatic edit and clears it on the next selection event, so the field's selection is
otherwise its own.

**Scrolling.** Web: the field never scrolls itself, because it is exactly as tall and as wide as
the row layer; the browser reveals the caret by scrolling the kit scrollers around it. iOS and
Android: the field does not scroll (`scrollEnabled={false}`) and grows with its text; with
`maxRows` the shell scrolls the vertical `ScrollView` to the caret's row, found from
`caretLine(value, start)` and the measured row offsets.

**Native field settings.** `autoCapitalize="none"`, `autoCorrect={false}`, `spellCheck={false}`,
`autoComplete="off"`, `smartInsertDelete={false}`, `textAlignVertical="top"`, and an explicit
zero padding so iOS adds none of its own. Android receives children and no `value`.

**Keyboard.**

| Key | Web | iOS and Android, hardware keyboard |
|---|---|---|
| Tab | indents to the next stop, or indents the selected lines | an inserted tab character becomes spaces; where the platform moves focus instead, focus moves |
| Shift+Tab | outdents the line or the selected lines | not handled |
| Enter | new line at the same indentation, deeper after an opening bracket | the same, from the text change |
| Escape, then Tab or Shift+Tab | focus leaves the editor | not available; focus moves by touch |
| Escape | also closes an enclosing escape layer | Android back closes an enclosing overlay |
| Read-only: Tab | moves focus | moves focus |
| Arrow keys, selection, undo | the platform field's own | the platform field's own |

**Focus.** One tab stop for the field, one for the copy control. The frame shows the focus. The
ring colour is the field's on every focus, as a text field's is (`src/style/text.tsx:17-18`).

**Accessibility.**

- Field: the platform text field role, named by `accessibilityLabel`. React Native Web drops
  `accessibilityHint` and reads `aria-describedby` as a list of element ids
  (`node_modules/react-native-web/dist/modules/createDOMProps/index.js:297-299`), so the shell
  renders one hidden description `Text` (a `nativeID` from React's `useId`, as Textarea names its
  label, `src/atoms/textarea/textarea.shared.tsx:217`, `:418`; `aria-hidden`, so it is read only
  through the reference) holding `description` and, where the Tab hint applies, the hint, and
  passes its id as the field's `aria-describedby`. On iOS and Android the same text is the
  field's `accessibilityHint`. The hint, "Press Escape, then Tab, to leave the editor.", follows
  the description and is present only when `CODE_INPUT_PAINTS` is false and the field is not
  `readOnly`.
- Row layer, gutter and probe: `aria-hidden`, `accessible={false}`,
  `importantForAccessibility="no-hide-descendants"`.
- Copy control: named "Copy code", then "Copied" or "Copy failed" for 2000 ms; iOS and Android
  speak the result (`useCopy`).
- `disabled`: the field is not editable, both controls leave the focus order, and the field
  reports the disabled state.
- No live region: the editor announces nothing while the reader types.

**Pointer and touch.** Pointer and touch place the caret and select through the platform field.
The copy control keeps the platform touch floor through the `Button` part. No hover state of the
editor's own.

**Phones.** No overlay. On a narrow web container the unwrapped editor scrolls sideways; an app
that prefers wrapping there passes `wrap`.

## 7. Motion

None of its own. The copy glyph swaps at once. The caret blink is the platform's. Nothing is judged
by eye as motion, so no tunable table and no `tuning-harness` row is owed. Reduce Motion changes
nothing here; the docs typing example shows its whole text at once under Reduce Motion.

## 8. Work breakdown

Follow `briefs/kit-conventions.md` section 14.2; its step numbers are in brackets.

1. **Size baseline** (DECISIONS section 10). `bun run build` and `bun run check-size`; record the
   whole-kit figures against `JS_MAX_GZIP` (`scripts/check-size.ts:153`).
2. **Logic.** Create `src/molecules/code-editor/code-editor.logic.ts`, pure, no React Native
   import: `HIGHLIGHT_LIMIT`; `indentOf(line)`; `nextStop(column, tabSize)`;
   `applyKey(edit, key, tabSize)`; `applyTyped(previous, next, caret, tabSize)`;
   `lineCount(value)`; `gutterDigits(count)` (the digit count, floor 2);
   `caretLine(value, offset)`; `editorSpans(value, language)` (calls `tokenize`, or one plain
   span per line above the limit); `editorLabel(accessibilityLabel, filename)`.
3. **Editing surface.** Create the kit-internal module, in neither `src/style/index.ts` nor
   `src/style/public.ts`, imported by path as phase 02's clipboard module is:
   - `src/style/code-input/code-input-props.ts`: `CodeInputProps` (the kit `TextInput` props the
     shell passes, plus `spans: ReadonlyArray<ReadonlyArray<{ text: string; color: string }>>`,
     already coloured by the shell through `syntaxColor`, and `textStyle`). The module imports
     nothing from a component tree: no `src/style` module does today, and a type import of
     `CodeToken` from `src/molecules/code-block/tokenize.ts` would start that direction.
   - `src/style/code-input/code-input.tsx`: the web build and the fallback for any platform
     without its own. A `forwardRef` to the kit `TextInput multiline` with
     `StyleSheet.absoluteFill`, `FOCUS_RESET`, transparent ink and the caret colour. It ignores
     `spans`. Exports `CodeInput` and `CODE_INPUT_PAINTS = false`.
   - `src/style/code-input/code-input.ios.tsx` and `code-input.android.tsx`: a `forwardRef` to the
     kit `TextInput multiline scrollEnabled={false}` whose children are one kit `Text` per span
     in its `color`, joined by newline text, and no `value`. Each exports `CodeInput` and
     `CODE_INPUT_PAINTS = true`. Each imports only the props file and `../primitives.js`.
4. **Shell** [1]. Create `src/molecules/code-editor/code-editor.shared.tsx`: `CodeEditorProps`;
   `CodeEditorSkin`; `CodeEditorParts { Button }`; `createCodeEditor(skin, parts)`. It imports
   `CodeInput` and `CODE_INPUT_PAINTS` from `../../style/code-input/code-input.js`, `useCopy` and
   `COPY_WORDS` from `../../style/clipboard.js`, `syntaxColor` and `sameSpans` from
   `../code-block/tokenize.js`, `Icon` directly, and `GlassSurface`, `ScrollView`, `Text`, `View`,
   `useFillStyle`, `useTheme`, `useControllableState`, `innerFill` from `../../style/index.js`,
   and `AnatomyScope`, `AnatomyPart` and `useAnatomyPart` from `../../style/anatomy.js`. The row
   layer is a memoized line component (not the kit `Row`), one per line, compared with
   `sameSpans`. When `CODE_INPUT_PAINTS` is true the row layer's code text is drawn at
   `opacity: 0` and only when `numbered` or `maxRows` needs its measurements; when false it is
   the visible highlight. The rules run per section 6, "Which rules run". It exports
   `densityOf(p)` (`compact`, else `"default"`) for the axes registry (step 18). Anatomy, as
   CodeBlock takes its parts (`src/molecules/code-block/code-block.shared.tsx:633-637`): take
   `useAnatomyPart` for "Frame", "Header", "Title", "Copy button", "Gutter" and "Code" before
   one `AnatomyScope` around the tree, and wrap the copy `Button` in
   `<AnatomyPart part={copyPart}>`, so the Button's own parts (`src/atoms/button/button.shared.tsx:247-251`)
   and the kit `TextInput`'s "Native input" (`src/style/text.tsx:145`) register nothing. The
   hidden description `Text` of section 6 sits in the frame, absolutely placed at `opacity: 0`
   with no height and `overflow: "hidden"`, so it takes no space and draws nothing. No `Platform`
   import.
5. **Styles** [1]. Create `src/molecules/code-editor/code-editor.styles.ts`: `webSkin` built from
   the imported CodeBlock `webSkin` members named in section 5, plus `frameFocused(tokens)`,
   `placeholder(tokens)`, `slack: 16` and `disabledOpacity`;
   `export const iosSkin = webSkin;` and `export const androidSkin = webSkin;`.
6. **Entries** [1]. Create `code-editor.tsx`, `code-editor.ios.tsx`, `code-editor.android.tsx`:
   each calls `createCodeEditor(skin, { Button })` with the platform's Button imported by a
   literal path, as `src/organisms/flow-editor/flow-editor.ios.tsx:3` does, and exports
   `CodeEditor` with a JSDoc summary and `CodeEditorProps`.
7. **Barrel** [2]. Add `export * from "./code-editor/code-editor.js";` to `src/molecules/index.ts`
   after the `code-block` line (`src/molecules/index.ts:7`).
8. **Docs page** [3]. Create `src/molecules/code-editor/code-editor.md`:
   - Intro: edits code; read-only and streaming code is `CodeBlock`.
   - `## Usage`: section 4's first example.
   - `## Variants`: `### Line numbers`; `### Wrapping`; `### Controlled` (a value in state with a
     character count under it); `### Read-only`; `### Disabled`; `### Capped height`
     (`maxRows={8}` on forty lines); `### Languages` (a `ButtonGroup` switching `language` over
     one editor); `### Plain text` (no language); `### Typing` (a read-only value grown by
     `Ticker`, with `restIndex` on the last frame so Reduce Motion holds the whole file,
     `docs/src/core/live-state.tsx:184-201`).
   - `## Platforms`, in `<!-- only: ... -->` blocks: the web block lists the Tab keys; the iOS
     block and the Android block each say the editor wraps and keeps indentation on Enter.
   - `## Do & Don't`: `CodeEditor` for code the reader changes against a `Textarea` with a mono
     font; `CodeBlock` for code that only streams against a read-only `CodeEditor`.
9. **Docs registration** [4]. In `docs/src/core/data/components.ts` add
   `{ slug: "code-editor", name: "CodeEditor", category: "Molecules", stageAlign: "start" },` to
   `ENTRIES` directly after the `schema-display` row and before the `flow-editor` row
   (`docs/src/core/data/components.ts:11`). In the "Surfaces & data" group of
   `docs/src/data/nav.config.json` add `{ "slug": "code-editor", "label": "CodeEditor", "icon": "code-xml" }`
   after the `schema-display` entry and before `board` (`docs/src/data/nav.config.json:499`).
   Add `CodeEditor` to the kit import and the scope object of `docs/src/core/live-scope.ts` (as
   `:49` and `:221`).
10. **Repository component** [5]. In `tools/v4/repository-components.ts`:
    - In `REPOSITORY_COMPONENTS`, directly after the `"schema-display"` entry and before
      `"flow-editor"` (`tools/v4/repository-components.ts:43`), write
      `"code-editor": { section: "Surfaces & data", after: "schema-display", props: "CodeEditorProps", tier: "molecule", spec: { k: "filename=theme.ts;language:ts|json|css|python=ts;numbered?1;copy?1;wrap?;compact?;flush?;readOnly?;disabled?", an: ["Frame", "Header", "Title", "Copy button", "Gutter", "Code"], kb: "code-editor", w: "fill" } },`.
    - In `REPOSITORY_KEYBOARD`, after the `"schema-display"` row and before `"flow-editor"`
      (`tools/v4/repository-components.ts:54`), write
      `"code-editor": [["Tab", "Indents to the next stop, or indents the selected lines"], ["Shift+Tab", "Outdents the line or the selected lines"], ["Enter", "Starts a line at the same indentation, deeper after an opening bracket"], ["Esc, then Tab", "Leaves the editor"]],`.
    - In the `c-agent-output` entry of `REPOSITORY_CARDS`, append `"code-editor"` to `links` (after
      `"schema-display"`) and `"CodeEditor"` to `groupNames`. The scene shows what an agent made;
      an editor is an input and does not fit it in a line or two, so the scene in
      `docs/src/sections/data.tsx` is left alone (DECISIONS section 9).
11. **Generators.** `bun run v4:specs`, `bun tools/v4/derive-showcase.ts`, `bun run docs:gen` [6].
12. **Platform references** [7]. Add beside the `code-block` row (`PLATFORM-REFERENCES.md:147`):
    `| code-editor | Shared | Built | (none: iOS has no code editor control; UITextView is a prose text view with no gutter or token colours) | (none: Material 3 has no code editor component; its text fields are form fields) | [code-editor (Web)](https://www.shadcn.io/ui/code-editor) (shadcn.io Code Editor: an editable code window with line numbers, wrapping and Tab indentation; drawn in the Canvas v4 vocabulary) |`.
13. **Three-up** [8]. In `docs/src/core/platform-skins.ts` import `CodeEditor` from the two
    platform entries and add `CodeEditor: CodeEditorIOS` and `CodeEditor: CodeEditorAndroid` to the
    tables (`docs/src/core/platform-skins.ts:136`, `:156`); the injected Button makes it divergent.
    Run `bun run --cwd docs check:skins`.
14. **Public API** [9]. Add to `tools/api/manifest.ts` beside `:310-311`:
    `CodeEditor: { kind: "component", docs: "components/code-editor" }` and
    `CodeEditorProps: { kind: "type", docs: "components/code-editor" }`.
    Run `bun run check:api --write-snapshot`, then `bun run check:api`.
15. **Materials** [10]. Add to `tools/materials/manifest.ts`, in the form of `:70`:
    `{"name": "CodeEditor", "tier": "molecules", "family": "code-editor", "docsRoute": "components/code-editor", "roles": ["static", "inherited"], "target": "G code card holding a text-entry well; the copy Button owns its control treatment.", "unpaintedVariants": "The field, gutter and token inks paint no pane of their own.", "verification": ["solid-appearance", "glass-appearance", "mode-switch", "accessibility-fallback", "runtime-capability", "semantic-state"]}`.
    Run `bun run check:materials`.
16. **Interactions** [11]. Add `"code-editor"` to `inventory` in `tools/interactions/registry.ts`
    (`:3-5`) and one evidence row in the form of `:17`:
    `{ id: "code-editor-editing", components: ["code-editor"], layer: "unit-web", file: "test/code-editor.test.tsx", test: "code editor indents with Tab and leaves with Escape then Tab" }`.
    Add to `e2e/support/state-recipes.ts`, in the form of the textarea entry
    (`e2e/support/state-recipes.ts:2232-2238`):
    `"code-editor": { focus: focus("default", byRole("textbox")), pressed: pressed("default", byRole("button", "Copy code")), disabled: disabled("disabled", byRole("textbox")) },`.
    The shell reads no hover primitive, so the pinned list at
    `tools/audit/state-recipes.test.ts:152` does not change. Run `bun run check:interactions` and
    `bun test ./tools/audit/state-recipes.test.ts`.
17. **Audit plan row** [12]. Add to `tools/audit/plan-specifics.ts`, in the form of `:240`:
    `{ slug: "code-editor", families: ["text-entry"], native: "DF / DF (neither platform ships a code editor; the platform Button part stays)", specifics: ["highlight layer and gutter hidden from assistive technology", "Tab indents and Escape then Tab leaves, web", "native field carries its own coloured spans and always wraps", "plain editor for an unknown language and above the highlight limit", "copy copies the current text in both ownership modes"] }`.
18. **Axes** [13]. `densityOf` in the shell is a hand-rolled resolver (`tools/axes/resolver-sites.ts`
    counts an `if (p.x) return ...` function). In `tools/axes/registry.ts` import it as
    `codeEditorDensity` beside CodeBlock's import (`tools/axes/registry.ts:73`) and add, beside
    `:462`, `subject({ id: "CodeEditor.density", components: ["CodeEditor"], pages: ["code-editor"], resolver: "src/molecules/code-editor/code-editor.shared.tsx#densityOf", members: ["compact"], resolve: codeEditorDensity }),`.
    Then run `bun run axes:record` (it refreshes `test/fixtures/axes.json`).
19. **Design-rule registries** [14]. No `COMPONENT_ROLES` entry in `tools/tokens/shape-roles.ts`:
    the editor's own source reads no corner role (the `codeCard` corner arrives inside the
    imported CodeBlock skin functions), and the test fails a listed role that no corner of the
    component reads (`test/design-rules-shape.test.ts:163-166`). The shell holds no `Pressable`.
    No text under 12 px, so no entry in `tools/tokens/type-roles.ts`.
20. **Tests** [15]. Section 10.
21. **Generated references** [18]. `bun run agent-docs:gen`.
22. **Size.** Build and `bun run check-size` again; report the deltas. Estimate 2.5 to 4 KB gzip
    per platform build. Raise `JS_MAX_GZIP` in the same commit only if crossed.
23. **Changeset** [19]. Create `.changeset/code-editor.md` with `"@nannier/canvas": minor` and:
    "Add CodeEditor, a new public molecule for code the reader changes: syntax colours while
    typing, optional line numbers, wrapping, a header with a copy control, and Tab indentation on
    the web. On iOS and Android the field carries its own coloured text and always wraps. Minor
    justification: 1 new public component (CodeEditor) with its type (CodeEditorProps)."
24. **Verify** [20] with section 10, and end the report with the Preview block for
    `components/code-editor`.

## 9. Chat integration

CodeEditor reaches a thread only as a `body` row (phase 08): `{ id, role: "assistant", content:
"Here is the script. Change it before I run it.", body: <CodeEditor filename="migrate.sh"
language="bash" value={script} onChangeText={setScript} copy /> }`. It is FILL and spans
the row's stretching content column (86 percent of the thread in the default layout, the reading column less the 4 px inset in `assistant`, the full width in `terminal`; phase 08, section 5). On the web Tab indents inside it, so a reader leaves it with Escape then
Tab. Nothing in Chat changes in this phase.

## 10. Tests and verification

**`test/code-editor-logic.test.ts`** (new file):

- `applyKey` Tab: collapsed at columns 0, 1 and 2 with `tabSize` 2 and 4; a three-line selection
  indents all three and keeps the selection over them.
- `applyKey` Shift+Tab: removes one step, removes a partial step, leaves an unindented line alone,
  outdents each selected line.
- `applyKey` Enter: keeps indentation; adds a step after `{`, `[` and `(`; splits `{|}` into three
  lines; replaces a selection.
- `applyKey` returns `null` for a letter, for Tab during composition, and for Escape.
- `applyTyped`: one inserted tab becomes spaces to the stop; one inserted newline takes the Enter
  rule; a paste, a deletion and a replacement return `null`.
- `gutterDigits` for 1, 9, 10, 99, 100, 1000; `lineCount` for `""`, one line, a trailing newline;
  `caretLine` at 0, mid-line, after a newline.
- `editorSpans`: an unknown language gives one plain span per line; a text above
  `HIGHLIGHT_LIMIT` does too.

**`test/code-editor.test.tsx`** (new file), web entry inside `ThemeProvider`:

- "code editor indents with Tab and leaves with Escape then Tab": a Tab keydown is prevented and
  `onChangeText` receives two spaces; after Escape a Tab keydown is not prevented; after Escape
  and a letter, Tab is prevented again.
- "code editor reports edits in both ownership modes": uncontrolled keeps its own text;
  controlled shows only what `value` says.
- "code editor names the field": `accessibilityLabel`, then `filename`, then "Code"; the field's
  `aria-describedby` names the hidden description `Text`, which holds `description` and then the
  Tab hint; the hint is absent with `readOnly`.
- "code editor hides its highlight layer and gutter from assistive technology".
- "code editor draws one number per line": three lines give 1, 2, 3; none without `numbered`.
- "code editor copies the current text": `onCopy` receives the edited text; `copyValue` wins; the
  control reads "Copied" and returns after 2000 ms with fake timers.
- "code editor draws a header for a filename or a copy control, and none when headerless".
- "code editor read-only does not handle Tab"; "code editor disabled removes both tab stops".
- Solid: under `<ThemeProvider solid>` the tree holds no material node.
- "code editor flush draws no frame": no border, no corner, and no material node under glass.

**Registry tests.** A `test/skins-smoke.test.tsx` row in the form of `:213`:
`{ name: "CodeEditor", dir: "molecules/code-editor", file: "code-editor", props: { filename: "a.ts", language: "ts", numbered: true, copy: true, defaultValue: "const x = 1;\nconsole.log(x);" } }`.
A case in `test/anatomy-parts-data.test.tsx` beside Chat's (`:52-57`) expecting
`["Code", "Copy button", "Frame", "Gutter", "Header", "Title"]`.

**Commands.**

- `bun test ./test/code-editor.test.tsx ./test/code-editor-logic.test.ts`
- `bun test ./test/skins-smoke.test.tsx ./test/anatomy-parts-data.test.tsx ./test/docs-showcase.test.ts ./test/docs-library.test.ts ./test/detail-presentation.test.ts ./test/platform-references.test.ts ./test/design-rules-shells.test.ts ./test/design-rules-shape.test.ts ./test/axes.test.ts`
- `bun test ./tools/audit/state-recipes.test.ts ./tools/audit/checklists.test.ts ./tools/docgen/doc-structure.test.ts`
- `bun run typecheck`, `bun run --cwd docs typecheck`, `bun run --cwd docs check:nav`,
  `bun run --cwd docs check:skins`, `bun run check:docs-components`, `bun run check:api`,
  `bun run check:materials`, `bun run check:interactions`, `bun run v4:specs:check`

**By eye and by hand.** `components/code-editor`: web, iOS, Android; light and dark; solid and
glass; phone and desktop widths.

- Web, each of Chromium, Firefox and Safari: the caret sits on the coloured glyph it edits at the
  start, middle and end of a 120-character line, unwrapped and wrapped; a selection covers exactly
  the coloured text; the last line of a 200-line file aligns; typing past the right edge scrolls
  the caret into view; typing below a `maxRows` cap scrolls it into view; undo after a Tab edit.
- iOS and Android, on a device or simulator: colours follow typing with no caret jump at the start,
  middle and end of a line; Enter keeps indentation; quotes and double hyphens stay as typed; an
  input method composes normally; with `numbered` on a file whose lines wrap, every number sits on
  the first row of its line; with `maxRows` the caret stays in view while typing at the end; a
  hardware Tab on each platform, recorded as observed.
- A registered `fonts` theme: the mono face is the theme's in the field and in the row layer.

## 11. Acceptance criteria

- [ ] `CodeEditor` and `CodeEditorProps` are exported from the package root and all three entries;
      `CodeInput` is not.
- [ ] Every prop has a JSDoc line; no string enum in the public type; no `style` beyond
      `LayoutStyle`.
- [ ] An unknown language, and a text above the limit, edit as plain text in the same frame.
- [ ] Web: Tab, Shift+Tab and Enter follow section 6; Escape then Tab leaves; composition is never
      intercepted.
- [ ] Web: the caret and selection sit on the coloured text in the three browsers, unwrapped and
      wrapped.
- [ ] iOS and Android: the field carries its own coloured text, wraps, and keeps indentation on
      Enter.
- [ ] Line numbers are never selected or copied; the gutter is as wide as the last number.
- [ ] The copy control copies the current text in both modes and shows copied or failed for two
      seconds.
- [ ] The highlight layer, gutter and probe are hidden from assistive technology; the field is
      named and described.
- [ ] The shell imports no platform file and no `Platform`; Button arrives as a part; the skins
      are the web skin.
- [ ] Solid mode renders no material node; glass mode draws one content pane, and none with
      `flush`.
- [ ] `components/code-editor` exists after `schema-display` in the rail; `c-agent-output` links it.
- [ ] Every registry in section 8 holds its entry and its check passes.
- [ ] The changeset is a minor naming only `@nannier/canvas`.
- [ ] The report states, per platform, what the by-hand list found, and ends with the Preview block.

## 12. Risks and open questions

1. **The surface is a `src/style` module with platform forks, not an injected part.** The brief
   asked for the difference to go through the entry files. An injected native surface would be
   rendered by React Native Web in the web docs' iOS and Android columns, where a field's `Text`
   children are dropped, so those columns would show an empty box. Recommended: the `src/style`
   fork, the pattern `GlassSurface` already uses, with `Button` as the one injected part. If the
   owner prefers injection, the base file still has to be what the web resolves, which is the
   same module layout under another name.
2. **Native line numbers rest on a measuring layer.** `Text` rows and a native text view may wrap
   one line differently, which would put a number one row off below it. Recommended: ship the
   measuring layer, run the device check in section 10, and if a platform fails it, that
   platform's build draws no gutter (`numbered` documented as a no-op there) until a native
   measure exists. Decide from the device evidence, per platform.
3. **No unwrapped mode on iOS and Android.** A native multi-line field wraps at its width, and
   sizing it to its longest line needs a measurement that arrives a frame late. Recommended: wrap
   always on native and say so in the prop's JSDoc and the docs page.
4. **No Shift+Tab or Escape latch on iOS and Android.** The native key event cannot be read with
   modifiers or cancelled. Recommended: accept; a native key-command module is an owner decision
   phase 07 already recorded, and it should be made once for both components.
5. **Programmatic edits reset the browser's undo history.** Setting the value from `applyKey`
   replaces the textarea's content, so undo after a Tab edit may not step back through earlier
   typing. Recommended: check in the three browsers; if undo is lost, keep the rule and document
   it, since a kit-owned history is a feature of a real editor, which the source page itself sends
   readers to for large files.
6. **Caret reveal on the web relies on the browser** scrolling ancestor scrollers to the caret.
   Recommended: verify per browser; where one does not, scroll the vertical `ScrollView` to
   `caretLine` as the native build does, and accept sideways reveal by hand in that browser.
7. **Wrapped overlay on the web.** Both layers wrap by the same rules at the same width, but this
   plan cannot prove every browser breaks a long token at the same glyph. Recommended: the by-eye
   check decides; if one browser differs, `wrap` in that browser is a known difference to bring to
   the owner, not a silent fallback.
8. **iOS smart punctuation.** If the device check shows curly quotes or dashes replacing typed
   characters, `applyTyped` gains one rule that restores the ASCII character just typed.
9. **`HIGHLIGHT_LIMIT` is a guess.** 20,000 characters is not measured. Recommended: time
   `tokenize` on a 20,000-character TypeScript file on a mid-range Android device in this phase and
   set the number so a keystroke stays under 8 ms.
10. **Tab-character width.** Existing tab characters draw at the platform's default width.
    Recommended: accept; new indentation is always spaces.
11. **`rows` and `maxRows` instead of a height.** The source fixes height with a class.
    Recommended: line counts, the names Textarea uses and phase 07 extends.
12. **No `actions` in the header.** CodeBlock gains `actions` in phase 02; the editor does not.
    Recommended: add it when a caller needs a second header control; phase 41 draws its controls
    in its own toolbar.

Not verified while planning: that a native field with `Text` children and a changing child list
keeps its caret on both platforms through fast typing; that `selection` applied for one render
places the caret without a flicker on iOS and Android; whether a hardware Tab inserts a character
or moves focus on Android; that `aria-describedby` text and `accessibilityHint` both reach the
field through the kit `TextInput`; the CodeBlock skin member names beyond those cited; the bundle
growth; the `c-agent-output` scene phase 26 writes.
