# Phase 02: Code Block → CodeBlock

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/code-block |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/code-block.md` |
| Kind | Extension of `CodeBlock` |
| Canvas exports | `CodeBlock` (changed), `CodeBlockProps` (changed), `CodeBlockAction` (new type), `CodeBlockTab` (unchanged) |
| Tier and directory | `src/molecules/code-block/`, plus three shared internal modules under `src/style/` (clipboard, tail follow, the output cap constant) |
| Docs page | `components/code-block`, existing |
| Depends on | none |
| Unblocks | 03 (its engine imports `atTail`, `followsAfterScroll` and `TAIL_TOLERANCE` from the tail-follow module, not the hook); 05, 25, 29, 32 and 35 (the clipboard module and `useCopy`); 08 (it removes Chat's two re-exports of the tail-follow module and moves the six hook tests into `test/tail-follow.test.tsx`); 10, 26, 27, 28, 33 and 36 (the output props `maxLines`, `follows`, `streaming`, `ansi`, `error`, `actions`, and `stripAnsi`; the first four also import the shared cap `OUTPUT_LINES` from `src/style/output-lines.ts`); 38 (the clipboard module, the six added grammars and `sameSpans`) |
| Size | L: a capped output viewport, an ANSI parser, six grammars, copy states, header actions, a footer, a shared clipboard module, and the docs and audit records for each |
| New capability needed | none. `expo-clipboard` stays the optional peer it is today (root `package.json`, lines 143 and 157) |

## 1. What the shadcn component does

Code Block shows text that must be read or copied exactly as written: source files, shell
commands, stack traces, tool output. An optional header holds a title and icon actions, each
line can carry a number, a highlight or a diff marker, and highlighting is a separate
synchronous step so plain output stays cheap. It is the display surface the AI parts put
their output in; it does not edit.

**Parts**

- Root: carries a size (default or small) and a tone (default or destructive) that every part reads.
- Header: a row above the code, title at the start and actions at the end, following the page's text direction.
- Title: one line that truncates, so it never pushes the actions out, also when it is wrapped in a link.
- Actions: a group of icon buttons. Inside the header it sits at the end. With no header it floats over the top end corner.
- Content: the code. It takes one string (one text node) or one line part per line, and three flags: line numbers, the first line number, wrap.
- Line: one line with a variant: default, highlighted, added or removed.
- Copy button: an icon button that copies the value it is given, never what the block shows.
- Footer: a row under the code, used for a "Show more" button.
- Highlight function: code and a language in, one node per line out, synchronously. An async twin serves server rendering.
- ANSI stripper: a helper that removes escape codes before the app copies terminal output.

**States**

- Size and tone: set by the app.
- Line variant: set by the app per line.
- Copy button: idle, copied, failed, disabled. The component owns copied and failed; the app owns disabled.
- Numbered and wrapped: set by the app.
- Collapsed or expanded: held by the app in the "Show more" demos.
- Streaming or complete: known only to the app.

**Rules**

- The copy button writes only its own value. A header can copy a command while the block shows command and output. The app supplies the value, the component does the write.
- After a copy the button shows a success mark. On failure it shows a cross for two seconds. A polite live region says which happened. The component owns both.
- For terminal output the app strips the escape codes before handing the text to the copy button.
- Wrap is app state: the app passes it to the content and reports it on its own toggle button as a pressed state.
- Lines scroll sideways by default so indentation survives. Wrap is for prose-like output.
- With line numbers on, a string is split on newlines. Numbers and diff markers are drawn outside the text, so a selection never copies them, and an empty line keeps its height.
- The first line number is a prop, and the gutter widens to fit its digits.
- Floating actions (no header) are hidden until the block is hovered or holds focus, and always shown on a touch screen.
- Highlighting covers thirteen languages (bash, css, diff, html, javascript, json, jsx, markdown, python, sql, tsx, typescript, yaml) with common aliases. An unknown language renders plain and raises no error. A trailing newline is ignored.
- An "ansi" mode draws the sixteen terminal colours as text or background, maps 256-colour and RGB codes to the nearest of the sixteen, and draws bold, dim, italic, underline, strikethrough and inverse. A colour does not carry across a line break.
- While text streams in, a string child stays one text node. With highlighting on, the whole text is re-tokenized on each update but the rendered nodes of unchanged lines are kept. The app disables copy until the text is complete.
- In the diff demo the app reads each row's variant from its first character and drops that character. The copy button copies the whole patch, markers included.
- Highlighted and added lines share a tint in most themes, so the page says not to mix them in one block.
- A height cap on the content makes it scroll vertically inside its border. Edges with more content fade.
- "Show more" is a footer button. The app holds the state and either removes the cap or raises it. The button reports expanded and names the content it controls.
- The header follows the parent's text direction. Code and line numbers always run left to right.
- The block is used inside trace steps (small, wrapped, capped, destructive for a failed step), inside tabs, in message bodies and in prose.

**Keyboard and accessibility**

- The content is in the tab order so a keyboard can focus and scroll it. A short block that cannot scroll should not be a stop.
- Tab moves through header buttons, then the content, then footer buttons.
- Arrow keys scroll the focused content along its overflow.
- Enter or Space on the copy button copies. Its name is "Copy". The live region says "Copied" or "Couldn't copy".
- Line numbers are hidden from screen readers where the platform allows it.
- The app names each icon button it adds, reports a toggle's pressed state, and puts the failure in the title of a destructive block, since colour says nothing to a screen reader.

**Data**

- A code string, optionally with ANSI escape sequences. A language identifier. A patch whose first column is `+`, `-` or a space.

**Unverified**

- How long the success mark stays (the page states two seconds only for the failure cross).
- Whether the copy button takes `disabled` directly (the demos set it, the props table does not list it).
- What the install command adds (it sits behind a sign-in wall).

## 2. What Canvas has today

`CodeBlock` is a hand-off component (`K.def('code-block', ...)`, `tools/v4/handoff/cv-kit-data.js:44`,
drawn by `tools/v4/handoff/cv-kit-code3.js:87`). This section records the pre-phase baseline.
The owner's measured geometry takes precedence for the default and compact variants in
section 5. Files: the shell
`src/molecules/code-block/code-block.shared.tsx` (991 lines), the skins
`src/molecules/code-block/code-block.styles.ts` (510), the tokenizer
`src/molecules/code-block/tokenize.ts` (378), three thin entries
(`src/molecules/code-block/code-block.tsx:9`, `src/molecules/code-block/code-block.ios.tsx`,
`src/molecules/code-block/code-block.android.tsx`) and the page
`src/molecules/code-block/code-block.md` (408).

**Structure.** `createCodeBlock(skin)` takes a skin and no parts
(`src/molecules/code-block/code-block.shared.tsx:430`). All three platforms share one skin object
(`src/molecules/code-block/code-block.styles.ts:45-49`, `:457-510`), pinned by
`test/code-block-look.test.ts:80`. The root is FILL (`width: "100%"`,
`src/molecules/code-block/code-block.styles.ts:91`); the inline pill hugs (`:364`).

**Props** (all in `src/molecules/code-block/code-block.shared.tsx`):

| Job | Props | Lines |
|---|---|---|
| Text | `code`, `filename`, `language` | 169-183 |
| Variant, first match wins | `transcript` > `terminal` > `numbered` > `inline` > plain | 185-190, resolver 301-307 |
| Density, first match wins | `compact` > `playground` > `snippet` > `guide` > default | 192-212, resolver 313-319 |
| Copy | `copy`, `onCopy(code, event)` | 215-221, 286-291 |
| Wrapping | `wrap` | 222-223 |
| Diff | `diff` (first column is the marker) | 224-230, parser 364-370 |
| Chrome | `attached`, `headerless`, `unbadged` | 231-248 |
| Lines | `highlightLines`, `startLine` | 250-257, parser 375-401 |
| Collapsing | `collapsible`, `collapsedLines` (8), `expanded`, `defaultExpanded`, `onExpandedChange` | 259-268, state 656-660 |
| Tabs | `tabs`, `active`, `defaultActive`, `onTabChange`; `CodeBlockTab` | 157-166, 270-281, state 643-650 |
| Terminal | `prompt` (`$`) | 283-284, rows 689-702 |
| Plumbing | `testID`, `style?: LayoutStyle` | 293-297 |

Both resolvers are registered axis subjects (`tools/axes/registry.ts:461-462`).

**Grammars.** Seven: `ts`, `jsx`, `json`, `bash`, `css`, `html`, `python`
(`src/molecules/code-block/tokenize.ts:267-275`), reached through aliases (`:277-285`: js, mjs, cjs,
typescript, javascript, tsx, jsonc, sh, shell, zsh, console, scss, xml, svg, py). A grammar is an
ordered list of `Rule`s (`:49-55`): a token kind, a regex source with no capturing group, and an
optional `classify` that reads the match position (the shell's command position,
`:189-193`). `tokenize` joins the rules into one master regex per pass and returns spans per
line, monochrome for an unknown language (`:312-338`). Ten token kinds (`:21-31`) map to theme
inks in `syntaxColor` (`:360-378`); the light scheme's three hue inks are walked down in
lightness until they clear 4.5:1 on the well (`:340-349`), pinned by
`test/code-block-look.test.ts:55`. Byte cost today, gzip of the comment-stripped source measured
stand-alone: the whole tokenizer 2,894 B; per grammar ts 858, shell 554, jsx 516, python 400,
css 279, html 239, json 184.

**Scrolling and focus.** Unwrapped code sits in a horizontal kit `ScrollView`
(`src/molecules/code-block/code-block.shared.tsx:943-952`, terminal `:813`) that is a keyboard stop
only while it overflows (`useHorizontalScrollFocus`, `:626`, `src/style/use-scroll-focus.ts:93-97`);
the card draws the focus ring for it (`useFocusFrame`, `:629`, `src/style/focus-frame.tsx:80`).
There is no vertical scrolling and no height cap: a block is as tall as its code, or as its
first `collapsedLines` rows.

**Collapsing.** Component-owned and controllable. The expander is a button with an expanded
state and the labels "Show less" and "Show all N lines"
(`src/molecules/code-block/code-block.shared.tsx:955-972`). It does not name the region it controls.

**Copy.** The chip is a hand-drawn `Pressable` in a `RippleClip`, named "Copy code", then
"Copied" (`:461-510`). It sits in the header or the terminal chrome when one exists
(`:804-808`, `:908-912`), else floats over the top end corner with its measured width reserved
as an end inset on every row (`:835`, `:849`, `:974-985`). The payload is derived: commands only
for a prompt transcript, the post-change code for a diff, else the code (`:707-715`). The
clipboard write is private to the shell: a guarded `require("expo-clipboard")` (`:325-339`)
and `writeClipboard`, which reports success without awaiting the backend (`:341-352`). The
copied state lasts 1600 ms and its timer is cleared on unmount (`:662-670`, `:727`). There is
no failed state and no announcement; with no backend and no `onCopy` the chip does nothing and
warns in development (`:720-723`). `<CodeBlock inline copy>` is the copyable pill (`:521-566`).

**Line numbers, highlight, diff.** The gutter is a column outside the horizontal scroller
(`:924-939`); numbers and diff markers are real text with `userSelect: "none"`
(`src/molecules/code-block/code-block.styles.ts:233-236`, `:253-255`). A highlighted row takes
`primary-soft` (`:219-221`), a diff row `success-soft` or `destructive-soft` (`:226-229`), and
highlight wins where both apply (`src/molecules/code-block/code-block.shared.tsx:837-842`).

**Header, terminal, transcript.** The header bar exists when there is a tab strip or a
`filename` or `language` label (`:832-833`, `:886-915`); the label is one line (`:897`) but its
style has no shrink (`src/molecules/code-block/code-block.styles.ts:167-169`). The terminal is a
fixed dark window with a chrome bar (`src/molecules/code-block/code-block.shared.tsx:766-819`,
`src/molecules/code-block/code-block.styles.ts:297-357`). `transcript` is one selectable text with
no card (`src/molecules/code-block/code-block.shared.tsx:739-741`).

**Material and anatomy.** The card is a content-layer `GlassSurface` under a static material
theme (`:638`, `:873-874`), its header an inner fill (`:889`). Five anatomy parts, the hand-off's:
Frame, Filename, Code, Copy button, Line numbers (`:633-637`), pinned by
`test/anatomy-parts-data.test.tsx:28-29`.

**Tests that pin today's behaviour.** `test/code-block.test.tsx` (tokenizer `:18-133`, copy
`:135-151`, diff `:153-166`, collapsing `:168-198`, tabs `:200-233`, terminal and numbering
`:235-260`, headerless `:264-312`, transcript `:345-365`), `test/code-block-look.test.ts`
(metrics and ink contrast), `test/behavior-smoke-b.test.tsx:111-137`,
`test/v4-detail-capabilities.test.tsx:89-138` (inline copy), `test/skins-smoke.test.tsx:213`, and
`test/touch-target-coverage.test.ts:236` (two slop-bearing clips in the shell).

**Registries and docs.** `tools/api/manifest.ts:243-245`, `tools/materials/manifest.ts:70`,
`tools/interactions/registry.ts:36`, `tools/audit/plan-specifics.ts:240`,
`e2e/support/state-recipes.ts:2309-2314`, `tools/tokens/shape-roles.ts:411`. The detail spec is
generated from the hand-off (`docs/src/core/data/detail-specs.ts:895-908`), and the page's
Variants grid shows only the thirteen labels the hand-off lists
(`docs/src/ui/detail/presentation-data.ts:3337`, `docs/src/ui/detail/presentation.ts:52-61`); every
other example is reached by its own route (`docs/src/ui/detail/detail-page.tsx:67`, `:82-85`).
No kit component renders `CodeBlock` today; only the docs do.

**Missing.** A height cap with vertical scrolling. Output that follows its end. ANSI handling.
A failed copy state, a two-second window, an announcement, a way to hold copy, a way to name
the copied value. An error tone. Header actions and a footer. `children` as the code. Grammars
for diff, yaml, markdown, sql, go and rust. A shared clipboard module. Per-line highlight and
diff markers, which `DECISIONS.md` section 4.2 lists as gaps, already exist.

## 3. Conversion decisions

| shadcn part, prop, state or rule | Canvas form | Status |
|---|---|---|
| `CodeBlock` root | `CodeBlock` | there |
| `size="sm"` | `compact` | there (`src/molecules/code-block/code-block.shared.tsx:193`) |
| `variant="destructive"` | `error` | add |
| `className` on every part | none | dropped: no styling escape hatch; `style` is `LayoutStyle` (`:297`) |
| `CodeBlockHeader` | the header bar, drawn when `filename`, `language` or `tabs` is set; the terminal chrome | there (`:886-915`, `:793-809`) |
| `CodeBlockTitle` | `filename`, or `language` when there is no filename | there (`:171-183`) |
| Title truncates before the actions move | one line today; the label gains a shrink | add (fix) |
| Title wrapped in a link | none | dropped: `filename` is text; a link out is an `actions` entry |
| `CodeBlockActions` in the header | `actions`, a typed array drawn before the copy chip | add |
| `CodeBlockActions` with no header | the same `actions`, in the floating cluster beside the copy chip | add; the cluster exists for copy (`:974-985`) |
| Floating actions hidden until hover or focus | none | dropped: always shown, the touch behaviour on every platform; the cluster's width is reserved (`:849`) |
| `CodeBlockContent` string child | `code`, or `children` as one string | `code` there (`:170`); `children` add |
| `CodeBlockContent` with `CodeBlockLine` children | none | dropped: lines are addressed by number (`highlightLines`) or by the diff column (`diff`) |
| `lineNumbers` | `numbered` | there (`:189`) |
| `startLine`, gutter widens | `startLine`; the gutter is content-sized | there (`:257`, `test/code-block.test.tsx:254`) |
| `wrap` | `wrap` | there (`:223`) |
| `className="max-h-*"` | `maxLines`; the family's shared figure for shadcn.io's `max-h-64` is `OUTPUT_LINES` (12) in `src/style/output-lines.ts`, which this phase creates | add |
| `CodeBlockLine variant="highlighted"` | `highlightLines` | there (`:250-255`) |
| `CodeBlockLine variant="added"` and `"removed"` | `diff` | there (`:224-230`) |
| `CodeBlockCopyButton` | `copy` | there (`:215-221`) |
| Copy `value` | `copyValue` | add |
| Copy `disabled` | `streaming` | add |
| Copy `clickEffect`, `focusableWhenDisabled`, `isLoading`, `nativeButton`, `pill`, `size`, `variant`, `render` | none | dropped: Base UI button plumbing; the chip has one look from the skin |
| `CodeBlockFooter` | `footer` | add |
| "Show more" footer button, app-held | `collapsible` and its props, component-held and controllable | there (`:259-268`) |
| `useHighlightedCode` | `language`, through the in-kit tokenizer | there; not exported |
| `highlightCode` for server rendering | none | dropped: the tokenizer is synchronous and runs in render on every platform |
| `stripAnsi` | internal; under `ansi` the copy payload and `onCopy` never carry escapes | add (the component owns it) |
| Copy idle and copied | there, 1600 ms | change to 2000 ms |
| Copy failed for two seconds | failed state | add |
| Copy button named "Copy" | the chip keeps its name "Copy code" (`:499`) | there: the e2e recipes and tests find it by that name (section 6) |
| Polite live region saying "Copied" or "Couldn't copy" | an announcement of "Copied" or "Copy failed", the chip's own visible words | add |
| `data-numbered`, `data-wrap`, `data-copied`, `data-failed`, group data variants | the props and the copy state, read by one component | dropped |
| Streaming or complete | `streaming` | add |
| Wrap toggle with a pressed state | `wrap` plus an `actions` entry with `selected` | add |
| Sideways scrolling by default | there (`:943-952`) | there |
| Numbers and markers outside a selection; an empty line keeps its height | real text with `userSelect: "none"`; every row has `minHeight` of one line (`:734-735`) | there |
| Thirteen languages and aliases (`js ts md py sh shell shellscript zsh yml`) | seven grammars today, six added; `shellscript` joins the bash aliases | add |
| Token colours as CSS variables | `syntaxColor` from theme tokens | there |
| ANSI mode | `ansi` | add |
| Unchanged line nodes kept while streaming | rows keyed by index (`:853`), and a memoized row | add |
| Trailing newline ignored | kept as a last empty line | not adopted: it would change every existing block |
| Diff copy yields the whole patch | the post-change code (`:707-715`); `copyValue` gives the patch | there, different default |
| Do not mix highlighted and added | not a rule here | dropped: the tints differ and highlight wins (`:837-842`) |
| Height cap scrolls inside the border | `maxLines` | add |
| Fading scroll edges | none | dropped: see below |
| "Show more" raises the cap | `collapsible` with `maxLines` | add |
| Expander names what it controls | expanded state there (`:962-963`); `aria-controls` | add |
| Header follows direction, code stays left to right | header insets are logical; the code surface is pinned left to right | add |
| Content focusable only when it scrolls | horizontal there (`:626`); vertical | add |
| Tab order header, content, footer | the floating cluster moves before the code | add |
| Line numbers hidden from screen readers | the gutter is hidden | add |
| App names its buttons | `CodeBlockAction.label` is required | add |
| `navigator.clipboard`, secure origin | the shared clipboard module: `expo-clipboard` natively, `navigator.clipboard` on the web, the failed state when neither answers | there, moved |
| `@tanstack/highlight` | the in-kit tokenizer | there |
| Base UI button | the kit `Pressable` in a `RippleClip` (`:492-510`) | there |
| CSS counters and pseudo-element markers | text nodes in a gutter outside the scroller (`:924-939`) | there |
| Native `pre` scrolling and keyboard scrolling | the kit `ScrollView`, `useScrollFocus` and the focus frame | there, extended |
| `dir` inheritance | Yoga `direction` on the code surface | add |
| Used inside trace steps, tabs, messages, prose | composition by phases 01, 05 and 10; `tabs` is built in (`:270-281`) | there |
| Demo-only dependencies (the ai SDK `streamText` route, TanStack Markdown) | none | dropped: examples on the shadcn.io page only; the app owns the stream, and no phase in this plan renders a fence as a `CodeBlock` (section 9) |

**Names.** One component with props, per `DECISIONS.md` section 3.1. `error` is the family's
status word (section 3.3) and a plain boolean with nothing to win over, so it adds no
resolver. `streaming` is the word `ChatMessageData` already uses
(`src/organisms/chat/chat.shared.tsx:84`); it describes the text, not a status, and paints
nothing. `follows` is the word `MessageScroller` uses (section 4.3). `maxLines` follows
`collapsedLines`. `copyValue` is `DescriptionList`'s name for the same job
(`src/molecules/description-lists/description-lists.shared.tsx:115`). `ansi` follows `diff`: a
boolean that says how the text is read. It is not a `language` value, because a terminal block
needs `language` for its command lines and its label (`:699`, `:767`) while its output carries
the escapes. `children` is added because `DECISIONS.md` section 4.1 writes
`<CodeBlock terminal>{output}</CodeBlock>` and the hand-off's own renderer reads children text
(`tools/v4/handoff/cv-kit-code3.js:87`).

**Actions are data, the footer is a slot.** A header action has a fixed shape (glyph, name,
press, toggle), so it is a typed array (`DECISIONS.md` section 3.2), and the block draws it in
the right inks on the light well, the dark terminal and the floating cluster. A footer holds
free content.

**State.** The component owns copy feedback, the follow position, tabs and expansion (the last
two controllable, as today). The app owns the text, `streaming`, `error`, `wrap` and every
action's `selected`.

**Fading edges are dropped.** The kit has no shared edge-fade primitive, and `DECISIONS.md`
section 5 gives the faded-edge scroller to phase 06. A capped block shows the platform's
scroll indicator.

**Grammars.** Add six to `tokenize.ts` in its existing `Rule` form: `diff` (aliases `patch`),
`yaml` (`yml`), `markdown` (`md`), `sql`, `go` (`golang`) and `rust` (`rs`), and the bash
grammar gains the reference's `shellscript` alias. The first four
complete the reference's list; go and rust are the two languages agents edit most that it
lacks. "Shell output" gets no grammar: it is `terminal` with a prompt transcript (`:689-702`)
plus `ansi`. The `diff` grammar reads a whole patch (file headers, hunk headers, `+` and `-`
lines), which the `diff` boolean cannot (it treats `--- a/file` as a removed line, `:364-370`).
It needs two token kinds, `inserted` and `deleted`, painted in the status inks the diff markers
already use (`src/molecules/code-block/code-block.styles.ts:234`). Size estimate, from the
measured per-grammar costs in section 2: six grammars 1.6 to 2.2 KB gzip; the ANSI parser and
its ink table 0.7 to 1.0 KB; the shell additions 1.0 to 1.5 KB; the clipboard hook 0.3 KB net;
the tail-follow move nothing; one glyph 0.1 KB. Total 3.7 to 5.1 KB per platform build, against
a ceiling of `JS_MAX_GZIP = 323_584` (`scripts/check-size.ts:153`) and a last recorded
306,788 / 307,727 / 308,626 B (`scripts/check-size.ts:150`). The current total is not measured.
No named-import budget moves (`scripts/check-size.ts:381`): nothing in those four fixtures
imports `CodeBlock`.

**Clipboard module.** This phase creates `src/style/clipboard.ts`, internal, imported by path
as the shell imports its scroll hooks (`:4-5`), and absent from both `src/style/index.ts` and
`src/style/public.ts`. It holds:

- the guarded `require("expo-clipboard")`, moved verbatim and still directly inside its `try` (`scripts/verify-package.ts:91` and `:97` check that shape);
- `writeClipboard(text): Promise<boolean> | null`: `null` when no backend exists, else a promise that resolves `true` when the backend took the text and `false` when it refused. It never throws;
- `COPY_FEEDBACK_MS = 2000` and `COPY_WORDS = { copied: "Copied", failed: "Copy failed" }`;
- `useCopy(owner)`: returns `{ state, copy(text, handled) }`. `state` is `"idle"`, `"copied"` or `"failed"`, an internal value and never a prop. `copy(text, handled)` writes `text`; the caller calls its own `onCopy` first and passes `handled` true when one was given. The hook owns the timer and its cleanup, the announcement of `COPY_WORDS.copied` or `COPY_WORDS.failed` (section 6), and the development warning the shell prints today (`:720-723`), with `owner` naming the component in it. The idle word is each caller's own: "Copy code" here, "Copy" on a `Message`.

`CodeBlock` is its first user. `Commit`, `EnvironmentVariables`, `Artifact`, `CodeEditor` and
the message actions (phases 29, 32, 35, 38, 05) call `useCopy` and draw the control with the
kit `Button` they already take as a part; `OpenInChat` (phase 25) calls it from its Copy prompt row. **No public copy control is exported.** A component
that shows text the kit holds copies it itself and reports through `onCopy`; a public control
would need three entries, a platform-skins record, a materials entry and a docs home in a phase
that adds no page; and `<CodeBlock inline copy>` already is the public copy chip for a short
token.

**Tail follow.** The hook the capped viewport needs previously lived in Chat as `useChatTailFollow`.
This phase moves it to `src/style/tail-follow.ts:27-77`,
internal, imported by path as the clipboard module is, and in neither `src/style/index.ts` nor
`src/style/public.ts`. It is the one home of the follow rules and holds four things:

- `TAIL_TOLERANCE = 48`, the figure `chatAtBottom` hard-codes today (`src/organisms/chat/chat.logic.ts:23`);
- `atTail(offset, viewport, content, tolerance = TAIL_TOLERANCE)`: today's `chatAtBottom` body with the 48 made the default of a fourth argument;
- `followsAfterScroll(following, previous, offset, viewport, content, tolerance = TAIL_TOLERANCE)`: the former inline scroll handler's decision, lifted into a pure function (`src/style/tail-follow.ts:11-24`). At the tail it returns true, an offset more than 1 px above the previous one returns false, and anything else returns `following`;
- `useTailFollow(scroll, tolerance = TAIL_TOLERANCE)`: the hook, moved, its scroll handler calling `followsAfterScroll`.

That is a pure move plus one optional argument: no behaviour changes.
`src/organisms/chat/chat-scroll.ts` and `chatAtBottom`
(`src/organisms/chat/chat.logic.ts:22-24`) stay as re-exports, so Chat and its tests are
untouched until phase 08 removes both re-exports (phase 03, section 9). Phase 03 owns
anchoring, the jump button and the scroller's modes. Its engine keeps its own store and
animation frame and imports the three exports that are not the hook, so no follow rule and no
threshold is written twice (phase 03, section 3, and section 12 here).

**ANSI parser.** This phase creates `src/molecules/code-block/ansi.ts`: `parseAnsi(text)` returns styled spans per line and `stripAnsi(text)` the bare text. It reads SGR sequences only and removes every other escape sequence. Neither function is exported from the package.

**Output cap constant.** This phase creates `src/style/output-lines.ts`, which holds only `export const OUTPUT_LINES = 12;` under a comment with its arithmetic: twelve compact lines are 12 x 19.5 + 2 x 10 = 254 px (`src/molecules/code-block/code-block.styles.ts:63`, `:114`), the nearest whole line count to shadcn.io's `max-h-64` (256 px) that does not cut the last line. It is internal, imported by path as the clipboard module is, and in neither `src/style/index.ts` nor `src/style/public.ts`. `DECISIONS.md` section 5 gives the output height cap to this phase, so the one figure lives here: `ToolCall`, `Terminal`, `StackTrace` and `TestResults` (phases 10, 26, 27, 28) import it and pass `maxLines={OUTPUT_LINES}`, and none writes a second 12. `CodeBlock` itself reads no default from it: a block without `maxLines` stays uncapped.

## 4. Canvas API

```ts
import type { ReactNode } from "react";
import type { GestureResponderEvent } from "react-native";
import type { IconName } from "../../atoms/icon/icon.js";
import type { LayoutStyle } from "../../style/index.js";

/** One icon action in a code block's header, or floating beside its copy chip. */
export interface CodeBlockAction {
  /** The glyph the chip draws. */
  icon: IconName;
  /** The chip's accessible name, since it shows no text: "Wrap lines", "Download". */
  label: string;
  /** Called when the chip is pressed. */
  onPress?: (event: GestureResponderEvent) => void;
  /**
   * Makes the chip a toggle: it reports its pressed state and takes the accent's soft tone
   * while true. Pass `false` for a toggle that is off; omit it for a plain action.
   */
  selected?: boolean;
}

export interface CodeBlockProps {
  /** The code to render. Wins over `children`. */
  code?: string;
  /**
   * The code as the block's one string child, read when `code` is absent:
   * `<CodeBlock terminal>{output}</CodeBlock>`. Pass an expression; JSX text collapses its newlines.
   */
  children?: string;
  filename?: string;
  /** Unchanged, with six more grammars: diff, yaml, markdown, sql, go, rust. */
  language?: string;

  // Variant (pick one; default is the plain block). Unchanged.
  transcript?: boolean; terminal?: boolean; numbered?: boolean; inline?: boolean;

  // Density (pick one; default is the comfortable ramp). Unchanged.
  compact?: boolean; playground?: boolean; snippet?: boolean; guide?: boolean;

  // Orthogonal modifiers. The first six are unchanged.
  copy?: boolean; wrap?: boolean; diff?: boolean;
  attached?: boolean; headerless?: boolean; unbadged?: boolean;
  /**
   * The text carries ANSI escape sequences (command output): draw their colours and styles,
   * and keep the sequences out of the copied text. Wins over `diff` and over `language`
   * highlighting. Plain, numbered and terminal variants.
   */
  ansi?: boolean;
  /**
   * Failed output: the frame's edge, the header label and the code's base ink take the error
   * colour. Colour alone says nothing to a screen reader, so name the failure in `filename`
   * or in the line that holds the block.
   */
  error?: boolean;
  /**
   * The text is still arriving: the copy control is held and the block reports itself busy.
   * It opens, scrolls and announces nothing by itself.
   */
  streaming?: boolean;

  // Unchanged: lines, collapsing, tabs, the terminal prompt.
  highlightLines?: ReadonlyArray<number | string>; startLine?: number;
  collapsible?: boolean; collapsedLines?: number;
  expanded?: boolean; defaultExpanded?: boolean; onExpandedChange?: (expanded: boolean) => void;
  tabs?: ReadonlyArray<CodeBlockTab>;
  active?: number; defaultActive?: number; onTabChange?: (index: number) => void;
  prompt?: string;

  // Output (a capped code area for tool and command output).
  /**
   * Cap the code area at the height of this many lines; taller code scrolls vertically
   * inside the block, under the header and above the footer. With `collapsible`, the
   * collapsed block shows `collapsedLines` and the expanded one is capped here. Plain,
   * numbered and terminal variants.
   */
  maxLines?: number;
  /**
   * Keep the end of the code in view: on first render and as the text grows, until the
   * reader scrolls up; following resumes when they return to the end. Needs `maxLines`.
   */
  follows?: boolean;

  // Header and footer.
  /**
   * Icon actions drawn before the copy chip: in the header or the terminal chrome when the
   * block has one, else floating over the top end corner. Plain, numbered and terminal variants.
   */
  actions?: ReadonlyArray<CodeBlockAction>;
  /**
   * A row under the code, below the expander. A string is set in the header label's type; a
   * node is the app's own content. On the terminal pass a string.
   */
  footer?: ReactNode;

  /** The exact text the copy control writes, in place of what the block derives from its code. */
  copyValue?: string;
  /** Called with the copied text when the copy control is pressed. Unchanged. */
  onCopy?: (code: string, event: GestureResponderEvent) => void;
  testID?: string;
  style?: LayoutStyle;
}
```

Precedence and rules:

- Variant and density resolve as today (section 2). `error`, `ansi` and `streaming` stack with every variant and density; `inline` and `transcript` ignore all three, and also `maxLines`, `follows`, `actions` and `footer`.
- Code source: the active tab's `code`, then `code`, then `children`.
- Text reading: `ansi`, then `diff`, then `language`. On the terminal, `ansi` reads the output lines of a prompt transcript and every line of a block with no prompt line; a transcript's command lines keep `language` (`src/molecules/code-block/code-block.shared.tsx:699`).
- Group comments: the sketch's "Unchanged" words are plan notes, not source. `tools/docgen/extract-props.ts:257-264` turns each `//` comment into a props-table group, so the source keeps every existing group comment verbatim, puts `ansi`, `error`, `streaming` and `copyValue` in the existing modifiers group, adds no comment before `highlightLines`, and adds `// Output` and `// Header and footer` after `style`, the interface's last member, so `onCopy`, `testID` and `style` keep their group.
- Copy payload: `copyValue`, then the derived payload (`src/molecules/code-block/code-block.shared.tsx:707-715`), with escapes stripped under `ansi`.
- Controlled and uncontrolled state is unchanged: `expanded` and `active` with their defaults and change callbacks. Nothing new is controllable; the follow position and the copy feedback are internal.
- Sizing: FILL, bounds from the parent, no measure axis. The cap is a height in lines, never a width. `maxLines` has no default; the family's shared figure is the kit-internal `OUTPUT_LINES = 12` (`src/style/output-lines.ts`, section 3), which a kit consumer passes as `maxLines={OUTPUT_LINES}` and which is not public, so an app example writes the number.

```tsx
<CodeBlock terminal ansi compact wrap maxLines={12} follows streaming={running} copy>
  {output}
</CodeBlock>

<CodeBlock error compact wrap maxLines={8} filename="pnpm lint failed" copy code={stderr} />

<CodeBlock
  numbered
  wrap={wrapped}
  filename="server.log"
  maxLines={16}
  copy
  actions={[
    { icon: "textWrap", label: "Wrap lines", selected: wrapped, onPress: () => setWrapped(!wrapped) },
    { icon: "download", label: "Download", onPress: saveLog },
  ]}
  footer="Showing the last 400 lines"
  code={log}
/>
```

## 5. Anatomy and look

The owner's 2026-12-05 geometry instruction in `plans/ai-chat/HANDOFF.md` governs the
default and compact blocks. The measurements below come from the desktop and phone
previews in `plans/ai-chat/briefs/shadcn/measured/code-block.md`. The basic block was
448 px wide in the 638 px desktop preview and 316 px wide in the 348 px phone preview.
The Canvas component fills the parent's bounds. The comparison examples use a fluid
`Container md` with a 448 px cap.

| Part | Measured reference | Canvas implementation |
|---|---|---|
| Frame | 1 px border, 10 px corner, 24 px above the block | Default and compact use these values. Inside Trace, the 8 px body inset and the block's 16 px top margin produce 24 px together. |
| Header | Default padding 12 px top and sides, compact 10 px. Bottom 0, gap 8 px. Single-line title at 14/20 or 12/16, weight 500. The four-line size example measures 32 px and about 26 px across its respective headers. | Default and compact use the measured insets, gap and type. The title shrinks and truncates to leave room for actions. |
| Code well | Default mono 14 px on 22.75 px lines, compact 12 px on 19.5 px lines. Side and bottom padding 12 px or 10 px. Top padding 8 px or 6 px under a header, 12 px or 10 px without one. | The default and compact plain and numbered blocks use these type and inset values. Colours and font faces follow Canvas roles. |
| Actions | 24 × 24 px buttons, 12 px glyphs, 8 px radius, and 4 px gap. Header group uses −4 px vertical and −6 px trailing margins. | Default and compact copy and actions use this icon-only geometry. Floating controls are 8 px from the top and trailing edge, remain visible, and reserve an inset in the rows. |
| Capped viewport | Fixed and maximum height examples keep overflow inside the block. The reference's `max-h-64` is 256 px. | The cap is `maxLines × lineHeight + 2 × bodyInset`. Twelve compact lines give a 254 px cap, including 10 px of padding at each end in a headerless block. The fade treatment remains open. |
| Gutter | The measured line grid leaves 12 px between the digit column and the code. | Measured default and compact gap, digits pinned outside horizontal scrolling and hidden from assistive technology. Wrapped and unwrapped alignment still need a rendered check. |
| Error | Destructive edge and text in the header and code. The reference error frame has a transparent bed. | Canvas maps the edge and base ink to the destructive roles and keeps its material model. |
| Footer | A separate row below the viewport, such as the footer in “Show more.” | A footer row follows the expander. A string takes the header type, and the caller can supply a node. |

The five anatomy parts are Frame, Filename, Code, Copy button and Line numbers. The new
controls and viewport sit inside the existing anatomy scope. All three platforms use one
skin and preserve the native scrolling and touch machinery. The `playground`, `snippet`
and `guide` densities keep their hand-off metrics. The Canvas `terminal` variant keeps its
dark chrome with traffic dots. The reference's named terminal preview uses a plain header
with a terminal glyph, a remaining visual difference. The `inline` pill and raw
`transcript` keep their own presentation.

The plain card is a content-layer `GlassSurface`. The error edge is a state border and
stays above that material. The terminal keeps its solid dark surface. Header actions draw
a selected state with `primary-soft` and `primary-text`.

ANSI red, green and yellow use the error, success and warning roles. Blue, magenta and
cyan use `chart-6`, `chart-7` and `chart-2`. White uses `foreground`, black uses
`subtle-foreground`, and bright black uses `muted-foreground`. Status backgrounds use
their washes, chart backgrounds use the existing soft alpha, and neutral backgrounds
use `muted`. Bold, italic, underline and strike set text styles. Dim uses the muted ink
for uncoloured text. Inverse sets the background to the ink and the text to the bed's fill.
The mapping uses literal theme roles. Contrast is an audit measurement, including any
shortfall, with colour, font and material parity still open under the hand-off.

The hand-off comparison checks the existing prop inventory. The generated detail spec
keeps its original anatomy, playground knobs and thirteen variant labels. The new
examples live at their variant routes. Their props are generated from the public interface.

## 6. Behaviour

| Copy event | Feedback |
|---|---|
| Press with an available backend or `onCopy` | Immediate copied glyph and accessible name. |
| Backend refuses the current write and the caller supplied no handler | Failed glyph and accessible name. |
| Press with neither a backend nor a handler | Failed feedback and a development warning. |
| Press again | Starts a new write and restarts the 2000 ms feedback window. |
| Streaming | The block reports busy and copy is disabled. |
| Unmount | Clears the feedback timer and ignores any late response. |

`onCopy` receives the payload first. `copyValue` overrides the derived payload and ANSI
mode strips escapes before copy. Native announcement requests use
`AccessibilityInfo.announceForAccessibility`. On the installed React Native Web build
the focused control's accessible name carries the feedback. Desktop and native screen
reader speech remain **NOT CHECKED**.

A capped viewport starts at its top unless `follows` is set. In that case it starts at the
end and follows growth until the reader scrolls past a tolerance of one line height.
Returning to the end resumes tracking. Chat keeps its own 48 px tolerance. A folded
block shows its excerpt and applies the cap when expanded. Follow applies to the capped
viewport only. CodeBlock defaults to wrapping in Trace content and respects an explicit
`wrap={false}`. Elsewhere an omitted `wrap` keeps horizontal scrolling for long lines.

Streaming and follow are independent. Streaming holds copy and sets the busy state.
Text updates refresh visible code without announcing each chunk. ANSI suppresses partial
escape sequences and carries the last update from a carriage-return progress line.
Code keeps empty rows and the final empty row after a trailing newline.

| Key | Effect |
|---|---|
| Tab or Shift+Tab | Traverses the tab strip, actions, copy, each overflowing scroller, expander and focusable footer controls in order. Floating controls come before the code. |
| Up, Down, Page Up, Page Down, Home or End | Scrolls the focused vertical viewport. |
| Left or Right | Scrolls the focused horizontal viewport. |
| Enter or Space | Activates a focused action, copy, expander or tab. |

Each overflowing scroller gets its own focus target and the block draws the focus ring.
Actions use their `label` as the accessible name and expose
`accessibilityState.selected` with `aria-pressed` for a toggle. Copy reports its disabled
state and the code reports busy with the React Native and ARIA aliases. The expander
exposes `aria-controls` for its code region on web. Numbers are hidden from assistive
technology. The gutter and source remain left to right while header, footer and controls
follow the app direction. The capped viewport enables native nested scrolling.

## 7. Motion

Follow jumps to the end with `animated: false`. Copy swaps its glyph and accessible name
immediately, and the expander opens or closes without introducing a new animation.
`COPY_FEEDBACK_MS = 2000` is the feedback timer. The streaming docs example uses the docs
ticker, which holds a representative frame under Reduce Motion. Motion, touch and
keyboard interaction are **NOT CHECKED** in the rendered builds.

## 8. Work breakdown

1. **Clipboard module.** Create the module of section 3 by moving
   `src/molecules/code-block/code-block.shared.tsx:323-352` into it and adding `useCopy`.
   Create `test/clipboard.test.tsx` with the cases of section 10.
2. **Tail follow.** Create the module of section 3 with its four exports (`TAIL_TOLERANCE`,
   `atTail`, `followsAfterScroll`, `useTailFollow`). Reduce `src/organisms/chat/chat-scroll.ts` to
   `export { useTailFollow as useChatTailFollow } from "../../style/tail-follow.js";` and make
   `chatAtBottom` in `src/organisms/chat/chat.logic.ts` a re-export of `atTail`
   (`export { atTail as chatAtBottom } from "../../style/tail-follow.js";`).
   `test/chat-scroll.test.tsx` and `test/chat.test.tsx:56-57` must pass untouched.
   Create `test/tail-follow.test.tsx` for the tolerance argument and the two pure functions
   (section 10). Do not copy the six hook tests of `test/chat-scroll.test.tsx:34-143` into it:
   they keep running against the hook through the re-export, and phase 08 moves them here when
   it deletes the re-export (phase 03, section 9).
3. **Tokenizer** (`src/molecules/code-block/tokenize.ts`): add the six rule lists, their
   `GRAMMARS` keys and aliases (`:267-285`), and `shellscript: "bash"`; add `inserted` and `deleted` to `TokenKind` and to
   `syntaxColor`; add a pure `sameSpans(a, b)`; correct the header comment (`:6-9`).
4. **ANSI.** Create the parser of section 3 with its sixteen reference colours for the
   nearest-colour mapping. The reference values are used for distance only and never painted.
5. **Skin** (`src/molecules/code-block/code-block.styles.ts` and the `CodeBlockSkin` interface,
   `src/molecules/code-block/code-block.shared.tsx:69-154`): an `error` argument on `surface`,
   `headerBar`, `headerLabel`, `codeText` and `terminalOuter`; `terminalErrorOutput`;
   `outputCap(lines, density, type)`; `actionButton`; `footerBar`, `footerText` and their
   terminal pair; a failed argument on `copyText`; `disabledOpacity`; `ansiInk` and `ansiWash`;
   `flexShrink: 1` and `minWidth: 0` on `headerLabel`; the left-to-right pin on the code row
   and the terminal body. In the same step create `src/style/output-lines.ts` (section 3): a
   comment giving the 254 px arithmetic and shadcn.io's 256 px, and
   `export const OUTPUT_LINES = 12;`, nothing else. Do not add it to `src/style/index.ts` or
   `src/style/public.ts`; `CodeBlock`'s shell does not import it.
6. **Shell** (`src/molecules/code-block/code-block.shared.tsx`), in this order:
   props and JSDoc of section 4 with the two new `//` group comments; `children` in the code
   source (`:652`, and the transcript's at `:740`); `useCopy` in place of the local state, timer
   and write (`:662-670`, `:717-729`), with `copyValue` and the stripped payload; the failed and
   held states in `CopyChip` and `InlineCopy`; an `ActionChip`; the clusters in the header
   (`:901`), the chrome (`:805`) and the floating wrapper (`:974-985`), which moves before the
   code surface; an inner `OutputViewport` component that owns the vertical `ScrollView`, the
   scroll focus and the follow hook, mounted only when `maxLines` is set so an uncapped block
   renders today's tree (its focus frame is taken in the block body and passed down, so the
   root draws either ring); the ANSI branch in `parsed` and in the terminal rows; the memoized row;
   the footer; the busy state; the gutter hidden; `aria-controls` with a `useId` region id.
7. **Entries.** Export the `CodeBlockAction` type from all three entries
   (`src/molecules/code-block/code-block.tsx:10` and its two siblings) and update the summary
   JSDoc (`:5-8`).
8. **Glyph.** Add `"text-wrap"` (present in `node_modules/lucide-static/icon-nodes.json`) to the
   "Interface" category of `CATEGORIES` in `tools/icongen/icons.ts` (label at `:68`), beside the
   `text-align-*` glyphs (`:72`), and run `bun run icons:gen`, which rewrites
   `src/atoms/icon/icon.glyphs.ts`. It yields the `textWrap` name the wrap-toggle example uses.
9. **Registries.**
   - `tools/api/manifest.ts`: add `CodeBlockAction: { kind: "type", docs: "components/code-block" },` after line 245, then `bun run check:api --write-snapshot`.
   - `test/touch-target-coverage.test.ts:236`: the shell's count becomes 3 (the action chip's clip).
   - `e2e/support/state-recipes.ts:2309-2314`: add `disabled: disabled("streamingoutput", byRole("button", "Copy code")),`. The audit reads the new disabled control from the source and requires the recipe and an example that disables it, so the "Streaming output" fence writes `streaming` on the `CodeBlock` tag (`tools/audit/interaction-signals.ts` reads the props a disabled value is true with from the example's code). Then run `bun test ./tools/audit/state-recipes.test.ts`; if it reports a state of the action chip or the capped viewport's tab stop as unanswered, add the recipe or exemption it names in this entry.
   - `tools/interactions/registry.ts`: add `{ id: "code-copy-feedback", components: ["code-block"], layer: "unit-web", file: "test/code-block.test.tsx", test: "shows Copy failed for two seconds when the clipboard refuses" }` and `{ id: "code-output-follow", components: ["code-block"], layer: "unit-web", file: "test/code-block-output.test.tsx", test: "follows the end as the text grows until the reader scrolls up" }`.
   - `tools/audit/plan-specifics.ts:240`: `specifics` becomes `["mono font per platform (Menlo on iOS)", "copy action with its copied, failed and held states", "focusable horizontal scroll", "focusable vertical scroll in a capped block", "output that follows its end", "syntax and ANSI ink contrast in all looks"]`.
   - `tools/axes/`: no new subject. If `bun test ./test/axes.test.ts` reports a first-match chain in the parser or a grammar classifier, record it in `tools/axes/not-axes.ts` with the reason, as line 14 records the tokenizer's.
   - No edit: `tools/materials/manifest.ts`, `PLATFORM-REFERENCES.md`, `tools/tokens/shape-roles.ts`, `tools/tokens/type-roles.ts` (no text under 12 px), `tools/handoff-parity/`, `tools/v4/repository-components.ts`, `docs/src/core/platform-skins.ts`.
10. **Docs page** (`src/molecules/code-block/code-block.md`). Keep the thirteen reference
    variant labels and the note that starts "When a line"; `test/detail-presentation.test.ts:57-68`
    and the note matcher (`docs/src/ui/detail/presentation.ts:63-75`) depend on them. Extend the
    first two paragraphs, the only prose the detail page shows above the fold, with the new
    booleans and the language list. Add these variants after "Guide snippet", one fence each:
    "Capped output" (`compact wrap maxLines`), "Streaming output" (the docs `Ticker`,
    `docs/src/core/live-state.tsx:184`, feeding `terminal maxLines follows streaming copy`),
    "ANSI output", "Error output", "Header actions" (the docs `Stateful`,
    `docs/src/core/live-state.tsx:43`, holding the wrap toggle), "Footer", "Copy value",
    "More languages" (`tabs` over yaml, sql, go, rust, markdown and a patch). Add two Do and
    Don't groups: "Output" (cap and wrap tool output; do not put an uncapped log in a thread)
    and "Header actions" (name every action and give the block a header; do not hand-compose
    buttons beside it). Examples pass no style and name no other mobile platform.
    Code Block is a hand-off page, so its Variants list shows only the reference labels
    (`docs/src/ui/detail/presentation.ts:52-61`); the new variants render at their variant
    routes (`docs/src/lib/variant.ts:9-11`), which section 10 inspects by eye.
11. **Generate**, in order: `bun run icons:gen`, `bun run check:api --write-snapshot`,
    `bun run docs:gen`, `bun run agent-docs:gen`. `bun run v4:specs:check` must pass with no
    edit. `bun tools/v4/derive-showcase.ts` is not needed: the `c-code-block` card
    (`docs/src/sections/data.tsx:564-566`) is unchanged.
12. **Tests** of section 10.
13. **Changeset.** Add `.changeset/code-block-output.md`:

    ```md
    ---
    "@nannier/canvas": minor
    ---

    CodeBlock can now hold tool and command output: `maxLines` caps the code area and scrolls it, `follows` keeps the end in view while text arrives, `ansi` draws terminal colours, `error` marks failed output, and `streaming` holds the copy control until the text is complete. The copy control now reports a failed copy, stays in its copied state for two seconds, announces the result, and takes `copyValue`. Header `actions`, a `footer`, the code as `children`, and highlighting for diff, yaml, markdown, sql, go and rust are added. Minor justification: new user-visible options on CodeBlock (`maxLines`, `follows`, `ansi`, `error`, `streaming`, `actions`, `footer`, `copyValue`, `children`) and the new `CodeBlockAction` type.
    ```

## 9. Chat integration

`Chat` does not render `CodeBlock` today. A fenced block in a message is drawn as mono text by
the Markdown renderer (`src/organisms/chat/markdown.shared.tsx:59`), and the fence's info string
is discarded (`src/organisms/chat/markdown.logic.ts:48`). This phase changes nothing a thread
draws. Its one edit under `src/organisms/chat/` is the tail-follow move of step 2, which keeps
both names and both test files.

What the thread gets later, from other phases:

- Phase 05's `Message` calls `useCopy` for its Copy action (`copyValue`, the same name as this block's prop). Phase 08 passes no `copyValue` to a row (phase 05, section 9, step 6), so the thread gains no copy action from this.
- `ToolCall`, `Terminal`, `StackTrace`, `TestResults`, `SandboxRun` and `AgentCard` put a `CodeBlock` in a `TraceLine` body or a card and reach a thread through phase 08's `body` slot; `ChainOfThought` and `Subagent` import no `CodeBlock` and get their output through `ToolCall`'s blocks. They use `compact wrap maxLines` (the tool call, the terminal, the stack trace and the test results at `OUTPUT_LINES`), `follows` and `streaming` while a step runs, `ansi` for command output and `error` for a failed step.
- No phase in this plan turns a fenced block into a `CodeBlock`; phase 08 leaves fences as mono text. `createChat` builds its replies from the same `createMarkdown` (`src/organisms/chat/chat.shared.tsx:223`, `:226`), so such a change would bring `CodeBlock` into `Chat`'s imports, which DECISIONS.md section 10 does not list, and needs that decision first. It would pass the info string as `language`, map an `ansi` fence to the boolean, and pass `streaming` for the unclosed fence the parser already emits (`src/organisms/chat/markdown.logic.ts:72`).

## 10. Tests and verification

| File | Cases |
|---|---|
| `test/clipboard.test.tsx` (create) | no backend returns `null`; a resolving backend gives copied, then idle after 2000 ms with the fake timers of `test/docs-hero-specimens.test.tsx:30-33`; a rejecting backend gives failed; `handled` keeps copied when the backend refuses; a second press restarts the window; unmount clears the timer; each result is announced once |
| `test/code-block.test.tsx` (extend) | `children` renders and `code` wins; `copyValue` is what `onCopy` receives; "shows Copy failed for two seconds when the clipboard refuses"; `streaming` disables copy and sets `aria-busy`; an action renders a named button, fires `onPress`, and reports `aria-pressed` only when `selected` is a boolean; actions sit in the header when there is one and float when there is none; a string footer renders; the expander's `aria-controls` matches the region id; the gutter is `aria-hidden`; each new grammar classifies one representative line and an alias resolves; `sameSpans` |
| `test/code-block-output.test.tsx` (create) | `maxLines` mounts one vertical scroller whose `maxHeight` is the formula of section 5 for each density, and none without it; "follows the end as the text grows until the reader scrolls up", with the frame spies of `test/chat-scroll.test.tsx:11-26`; no move without `follows`; the viewport's tab index is 0 only while it overflows; `collapsible` with `maxLines` shows `collapsedLines` rows collapsed; `OUTPUT_LINES` is 12, and a `compact` block with `maxLines={OUTPUT_LINES}` caps its viewport within one compact line (19.5) of 256 px |
| `test/code-block-ansi.test.ts` (create) | sixteen foreground and background codes; bright codes; 256-colour and RGB map to the nearest of sixteen; bold, dim, italic, underline, strikethrough, inverse and their resets; no carry across a line; other sequences removed; a cut sequence withheld; a carriage return restarts the line; `stripAnsi` leaves the bare text; the copy payload under `ansi` has no escapes |
| `test/code-block-look.test.ts` (extend) | the error edge and ink; every ANSI ink at 4.5:1 on the light well, the dark well and the terminal; `inserted` and `deleted` inks; the action chip is square at the copy chip's height; the footer's box; one skin object on every platform still |
| `test/tail-follow.test.tsx` (create) | `useTailFollow` with a tolerance argument keeps following within it and releases beyond it, with the frame spies of `test/chat-scroll.test.tsx:11-26`; `TAIL_TOLERANCE` is 48; `atTail` with and without its fourth argument, the two cases of `test/chat.test.tsx:56-57` among them; `followsAfterScroll`: true at the tail, false after an offset more than 1 px above the previous one, unchanged for a move of 1 px or less and for an unchanged offset under grown content. `test/chat-scroll.test.tsx` stays untouched |

Unchanged and required to pass: `test/anatomy-parts-data.test.tsx`, `test/behavior-smoke-b.test.tsx`,
`test/v4-detail-capabilities.test.tsx`, `test/skins-smoke.test.tsx`, `test/chat.test.tsx`.

Focused commands (no CI, no full suite):

```bash
bun test ./test/clipboard.test.tsx ./test/code-block.test.tsx ./test/code-block-output.test.tsx ./test/code-block-ansi.test.ts ./test/code-block-look.test.ts
bun test ./test/tail-follow.test.tsx ./test/chat-scroll.test.tsx ./test/chat.test.tsx ./test/behavior-smoke-b.test.tsx ./test/v4-detail-capabilities.test.tsx
bun test ./test/anatomy-parts-data.test.tsx ./test/skins-smoke.test.tsx ./test/touch-target-coverage.test.ts ./test/icon-glyphs.test.ts
bun test ./test/axes.test.ts ./test/design-rules-shells.test.ts ./test/design-rules-source.test.ts ./test/design-rules-shape.test.ts ./test/design-rules-type-floors.test.ts
bun test ./tools/audit/state-recipes.test.ts ./tools/audit/checklists.test.ts ./tools/docgen/doc-structure.test.ts
bun test ./test/detail-presentation.test.ts ./test/detail-specs.test.ts ./test/prop-table.test.tsx ./test/public-api.test.ts
bun run check:api && bun run check:materials && bun run check:interactions && bun run v4:specs:check
bun run docs:gen:check && bun run agent-docs:gen:check
bun run typecheck
```

`bun run typecheck` covers `src/`, `tools/api`, `tools/audit` (with the materials manifest,
`e2e/support/state-recipes.ts` and the interactions registry) and `tools/axes`; a bare
`bunx tsc --noEmit` checks `src/` alone.

Once per phase, with a fresh build: `bun run build`, `bun run verify-package` (the moved
guarded require), `bun run check-size` before and after (record the three figures),
`bun run check-parity:check`.

By eye, on `components/code-block` and the variant routes `components/code-block/cappedoutput`,
`components/code-block/streamingoutput`, `components/code-block/ansioutput`,
`components/code-block/erroroutput`, `components/code-block/headeractions` (route form:
`docs/src/lib/variant.ts:9-11`): web, iOS and Android; light and dark; solid and glass; phone
and desktop widths. Check: the cap's height and the scroll indicator; following and the
release on scroll up, by touch and by wheel; a capped block inside a scrolling page on Android;
ANSI inks on the well and on the terminal in both schemes; the error edge under glass; the
chip cluster in the header, in the chrome and floating, with a long filename truncating before
it; the footer; one right-to-left pass for the code direction; VoiceOver and TalkBack hearing
"Copied" and "Copy failed" and skipping the gutter; a desktop screen reader on the web for the
same two words (section 12, item 14). Finish with the Preview blocks for each new variant
route named in this by-eye list.

## 11. Acceptance criteria

**Rendered verification: NOT CHECKED.** Chromium failed at `bootstrap_check_in` with
`Permission denied (1100)`. The escalated launch did not receive approval. Web, iOS and
Android rendering, comparison in light and dark and solid and glass, interaction on
touch and with a keyboard, and screen reader speech all remain unverified.

- [x] The docs source keeps the thirteen reference labels and the keyboard note. The page structure and example parsing checks pass.
- [ ] Compare the default and compact examples at the measured widths and states in section 5. Confirm the legacy docs densities and the retained terminal, inline and transcript presentations in solid and glass. **NOT CHECKED.**
- [ ] Confirm 24 px above a default or compact block in Trace, with automatic wrapping at 390 px and the horizontal behavior when `wrap={false}`. **NOT CHECKED.**
- [ ] `maxLines` caps the code area and scrolls it vertically on web, iOS and Android. An uncapped block mounts no vertical scroller and no follow hook. **Rendered behavior NOT CHECKED.**
- [ ] `follows` keeps the end in view while text grows, releases on a scroll up, resumes at the end, and never animates. **Rendered behavior NOT CHECKED.**
- [ ] `ansi` draws sixteen colours as text and background, maps 256 and RGB codes, draws the six styles, resets at each line, and shows no escape byte, including across a chunk boundary.
- [ ] Copied text never contains an escape sequence; `copyValue` wins over the derived payload.
- [ ] The copy control shows its result for two seconds and is disabled while `streaming`. Check both announcements with desktop and native screen readers. **Speech NOT CHECKED.**
- [ ] `error` paints the edge, the header label and the base ink, keeps the edge under glass, and adds no role or text. **Rendered appearance NOT CHECKED.**
- [ ] Actions render in the header, the terminal chrome or the floating cluster, each with its `label` as its name; a `selected` action is a toggle.
- [ ] `footer` renders under the expander; a string takes the block's own type.
- [ ] The six grammars highlight; an unknown language still renders monochrome.
- [ ] API grammar: flat booleans, no string enum, no style or width prop, `CodeBlockProps` still an `interface`, text only through `code`, `children`, `filename`, `footer` and `label`.
- [ ] One skin object on all three platforms; no `Platform.OS` in the shell; no platform parts.
- [ ] Solid mode preserves the material node count, and glass retains the existing surface model. **Rendered appearance NOT CHECKED.**
- [ ] Verify keyboard traversal, focus rings, overflow and scroll actions from section 6. **NOT CHECKED in a browser.**
- [ ] The gutter is hidden from assistive technology and the expander names its region on the web. **Speech NOT CHECKED.**
- [ ] Anatomy is still the hand-off's five parts.
- [ ] The clipboard module is the only place that touches a clipboard backend; `verify-package` accepts its require.
- [ ] `OUTPUT_LINES` in `src/style/output-lines.ts` is the family's one output cap: imported by path, and in neither `src/style/index.ts`, `src/style/public.ts` nor the package root.
- [ ] Chat's tail follow behaves as before and both of its test files pass untouched.
- [ ] Registries of step 9 updated; `check:api`, `check:materials`, `check:interactions`, `v4:specs:check`, `docs:gen:check`, `agent-docs:gen:check` pass.
- [ ] Record measured sizes before and after on the three builds and pass the existing gzip ceiling. An exceeded ceiling remains an unmet gate.
- [x] A `minor` changeset naming only `@nannier/canvas`.

## 12. Risks and open questions

1. **The Variants grid will not show the new examples.** The detail page of a hand-off
   component lists only the hand-off's thirteen labels, shows the first two intro paragraphs
   and takes no extra guidance section (section 2). Recommended: accept it. The new examples
   live at their own routes, in search and in the agent docs, as "Inline copy" and "Headerless"
   already do, and the props table documents every new prop. Do not edit the generated
   presentation data.
2. **Tail follow is this phase's, settled.** `DECISIONS.md` section 5 as amended names 02 as
   the owner of the hook and of `src/style/tail-follow.ts`, because a molecule should not import
   a hook from an organism's directory and a second hook would be the private copy that section
   forbids. The split with phase 03: this module is the only place the follow rules and the
   48 px tolerance are written (`atTail`, `followsAfterScroll`, `TAIL_TOLERANCE`); phase 03's
   engine imports those three and does not call `useTailFollow`, because it needs one store and
   one cancellable frame for three modes (phase 03, section 3). The module stays after phase 08:
   the capped viewport here keeps using the hook. Phase 08 removes only the two Chat re-exports
   and moves the six hook tests into `test/tail-follow.test.tsx` (phase 03, section 9).
3. **`streaming`, not `running`.** Section 3.3 of `DECISIONS.md` names `running` as the shared
   status word. Recommended: keep `streaming` here. The prop describes the text and paints no
   status; a caller writes `streaming={running}`.
4. **ANSI inks.** The implementation uses the existing theme roles directly. Audit light
   and dark ink contrast and record any shortfalls. Colour, font and material parity remain
   open under `plans/ai-chat/HANDOFF.md`.
5. **Size.** Record the three measured gzip figures and compare them with the existing
   ceiling. Any increase to the ceiling requires the owner's decision.
6. **Hand-drawn action chips against "Dogfood the kit".** Recommended: keep them in the copy
   chip's look. The copy chip is the hand-off's own part of this component, a kit `Button`
   beside it would not match it, would be wrong on the fixed dark terminal in a light scheme,
   and would make the component divergent per platform.
7. **The floating cluster reserves its width on every row.** With several actions that is a
   wide inset on a phone. Recommended: document that a block with actions takes a header
   (`filename` or `language`), and keep the floating cluster for one or two chips.
8. **A footer node on the terminal** is drawn in the page scheme's inks on a dark bed.
   Recommended: document "pass a string on the terminal" and do not wrap the node in a nested
   theme.
9. **Very long output is not virtualized.** Every line is a row; the cap limits the viewport,
   not the row count. Recommended: leave it, and have the docs say an app trims a long log to
   its tail. A windowed body is a later change with its own measurements.
10. **Two keyboard stops on an unwrapped capped block.** No scroll view scrolls both axes on
    Android. Recommended: accept; the tool-output recipe wraps and has one stop.
11. **No public copy control.** Phase 05's Copy action needs only the kit `Button` plus
    `useCopy` (its section 3), so no export is proposed there. `DescriptionList`'s copy button, which
    ships no clipboard write (`src/molecules/description-lists/description-lists.shared.tsx:336`),
    could adopt the module; that is outside this phase.
12. **Corrections to `DECISIONS.md`.** Applied in the amended file: section 4.2 cites the
    clipboard write at 341 to 352 with its guard at 325 to 339 and says per-line highlight and
    diff markers exist; the section 2 table lists 02 among phase 05's dependencies; section 5
    names 02 as the owner of the tail-follow hook and 03 of anchoring and the jump button; and
    the section 2 table lists `02` for phase 03, whose engine imports this phase's tail-follow
    module.
13. **Rendered review is pending.** Check title truncation before the controls move, the
    measured padding and type at 390 px and 1280 px, left-to-right code in a right-to-left
    app, and the cap on each runtime. Differences to record include the legacy terminal
    chrome, the always-visible floating controls, the pinned gutter and retained empty
    and trailing-newline rows, and the absent scroll-edge fade.
14. **The web has no announcement call.** React Native Web's `announceForAccessibility` is an
    empty function (section 6), so on the web a copy result reaches a screen reader only as the
    focused control's changed name, which not every reader speaks. Recommended: ship that, check
    it with a desktop screen reader in this phase's visual pass, and if a reader stays silent
    add the web voice once, in `useCopy` (a polite live text its caller renders with the kit's
    pair, `accessibilityLiveRegion` and `aria-live`, as
    `src/molecules/alert/alert.shared.tsx:299-300` does), never per consumer. Reason: the hook
    is the one copy path of `CodeBlock`, `Message`, `Commit`, `EnvironmentVariables`, `Artifact`
    and `CodeEditor`, so the fix lands once. Phase 03 meets the same gap for its row
    announcements and answers it with the web's `log` role.
15. **The output cap constant is this phase's, settled.** `DECISIONS.md` section 5 names 02 as
    the owner of the output height cap, and two later phases each planned the same twelve
    lines under a name of their own (a constant in the tool call's logic file, and
    `OUTPUT_LINES` in a module the terminal phase would have created). One threshold has one
    name (`briefs/authoring-rules.md` section 2), so this phase creates
    `src/style/output-lines.ts` with `OUTPUT_LINES = 12` and phases 10, 26, 27 and 28 import
    it. A caller passes the cap explicitly. The compact 254 px viewport target remains
    **NOT CHECKED** on a device.
