# Phase 07: Prompt Input → ChatComposer

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/prompt-input |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/prompt-input.md` |
| Kind | Extension of `ChatComposer` |
| Canvas exports | No new export. Changed: `ChatComposer` and `Chat` (new props), `ChatComposerProps`, `ChatProps`; `Textarea` and `TextareaProps` gain `maxRows` |
| Tier and directory | `src/organisms/chat/`, plus one prop in `src/atoms/textarea/` |
| Docs page | `components/chat`, existing (and one variant on `components/textarea`, existing) |
| Depends on | 06 (the staged files are drawn by `Attachment` inside `AttachmentGroup tiny wraps`, and `Attachment` becomes an injected part of `createChat`) |
| Unblocks | 08 (the recomposed `Chat` keeps this composer), 21, 22 and 45 (`ModelSelector`, `ContextMeter` and `SpeechInput` sit in `tools`) |
| Size | M: no new component, but three behaviours in one shell, one Textarea capability, one hand-off knob that comes back, and focus rules to verify on three platforms |
| New capability needed | none |

## 1. What the shadcn component does

Prompt Input is the composer at the bottom of an agent chat: a text field that grows with its
text, attached files as chips above the text, a plus button that attaches files, model and
effort menus, and a send button that turns into a stop button while a reply is in flight. It is
a documented composition with no file of its own: the page says it has no props and no exports,
and the reader copies the recipe.

**Parts.** A form wrapping Input Group pieces: the group frame, the textarea, a leading addon
(chips), a trailing addon (the action row), a send button, an attach button. Attachment chips at
size `sm`. Two single-choice Dropdown Menus (model, grouped by provider, and effort).

**States.** Empty (send disabled and skipped by Tab); idle (up arrow, named Send); busy (the AI
SDK status is submitted or streaming: a square, named Stop); has attachments; files alone can be
sent (one demo only); composing with an input method.

**Behaviour rules** (the fifteen of the facts file, with the owner of each state):

1. Enter without Shift cancels the newline and submits the form, so it passes the same
   empty-text check as the button. Owner: the app's key handler.
2. Shift+Enter inserts a newline. Owner: the browser.
3. Enter is ignored while an input method is composing and while a reply streams. Owner: the
   app's key handler.
4. Submit: when the text is not empty (or files are present, in one demo), call `onSend` with the
   trimmed text, then clear the text and the attachment list. Owner: the app.
5. While busy, the same submit calls `stop()`. The button stays a submit button. Owner: the app.
6. The same element keeps focus when it flips from Send to Stop. Owner: the recipe's markup.
7. The plus button opens a hidden multiple-file input; each picked file becomes a chip; the
   input is reset so the same file can be picked again. Owner: the app.
8. One demo keeps file names only; the other keeps `File` objects so chips show sizes and a
   line under the field totals them on send. Owner: the app.
9. Paste: clipboard files are added to the list and the paste is cancelled; text pastes
   normally. Owner: the app.
10. Drop on the form adds the dropped files. Owner: the app.
11. Each chip has a remove button named Remove plus the file name. Owner: the app's list.
12. The two menus sit in the action row between plus and send, pushed to the trailing end;
    the selection lives in app state and is read at send time. Owner: the app.
13. The demo simulates two seconds of streaming after each send. Owner: the demo.
14. With the AI SDK: stop shows while the status is submitted or streaming; a message is sent
    as text plus a `FileList` built from the kept files; files with no text are allowed.
    Owner: the app.
15. The textarea grows with its content through a CSS property where the browser has it,
    otherwise it keeps a fixed minimum and scrolls, or a script sets its height. A maximum
    height caps it, then it scrolls. Owner: the stylesheet.

**Keyboard and accessibility.** The textarea is named Message. The icon buttons are named Attach
files, Send or Stop, and Remove plus the file name. A menu trigger is named with its setting and
value ("Model: GPT-5"). The file input is hidden from Tab and from screen readers. Tab order:
the chips' remove buttons, the textarea, plus, the two menu triggers, send (skipped while
disabled). Menu keys are the Dropdown Menu's.

**Data.** A text string; a list of file names or `File` objects; a model id and an effort id;
the AI SDK status.

**Unverified.**

- The exact AI Elements export list beyond the names in the page's migration prompt.
- Every pixel size: only the size tokens `icon-sm` and `sm` are stated.
- The two "Examples on the page" entries of the facts file are unreadable.
- Whether Enter while a reply streams inserts a newline or is swallowed. The facts say
  "ignored".

## 2. What Canvas has today

**The composer.** `ChatComposer` and `Chat` render one internal `Composer`
(`src/organisms/chat/chat.shared.tsx:575-577`, `:579`, `:643`). Its props are
`ChatComposerProps` (`src/organisms/chat/chat.shared.tsx:151-188`), and `ChatProps` is the
thread's props plus these (`src/organisms/chat/chat.shared.tsx:190`). From the outside in:

- A block with the anatomy part's ref and a width measurement
  (`src/organisms/chat/chat.shared.tsx:605`), styled per layout: the hand-off's column
  (`src/organisms/chat/chat.styles.ts:76`), the `assistant` column
  (`src/organisms/chat/chat.styles.ts:135`) or the `terminal` block
  (`src/organisms/chat/chat.styles.ts:168`).
- The well: `GlassSurface static layer="control"` whose border turns `ring` while the editor
  has focus; a plain `View` in `terminal` (`src/organisms/chat/chat.shared.tsx:603`, `:606`;
  `src/organisms/chat/chat.styles.ts:78`, `:137-140`, `:169`).
- Staged files, inside the well as its first row: the internal `Attachments`, one `Chip` with a
  paperclip per file, a spinner line while uploading and "Upload failed" in a polite live
  region (`src/organisms/chat/chat.shared.tsx:607`, `:248-266`). They are inert while
  `disabled` or `pending`.
- One row (`src/organisms/chat/chat.shared.tsx:608`; `src/organisms/chat/chat.styles.ts:79`,
  `:141`, `:171`): the terminal prompt glyph (`:609`); the attach `Button`, shown only with
  `onAttach`, always named "Attach files", `plus` in `assistant` and `paperclip` otherwise,
  disabled while `disabled`, `pending`, `attaching` or any file uploads (`:610`); the editor, a
  kit `Textarea` with `embedded`, `rows={1}` and the `composer` or `terminal` metrics
  (`:611-613`); and the send control in three forms that share one tree position (`:614-617`).
- The `meta` line, `assistant` only (`:620`), then `footer` (`:621`), then the standalone frame
  (`:624`).

**Send rules.** `filesPending` is `attaching` or any uploading or failed file
(`src/organisms/chat/chat.shared.tsx:586`). `canSend` needs not `disabled`, not `sendDisabled`,
not `pending`, not `filesPending`, and a non-blank draft or at least one file (`:587`). `send()`
passes the trimmed draft to `onSend` and refocuses the editor only in `terminal` (`:592-596`).

**Enter.** The key handler acts only in `terminal` (`src/organisms/chat/chat.shared.tsx:597-602`).
Its guard is `chatSubmitsOnEnter` (`src/organisms/chat/chat.logic.ts:26-36`): the key is Enter,
`shiftKey` is exactly `false`, no other modifier, not composing, key code not 229, not a repeat,
not already prevented.

**What the platforms give on a key press** (read in `node_modules`, versions 0.21.2 and 0.86.0):

- React Native Web passes the DOM `keydown` to `onKeyPress` before its own Enter handling, so
  `key`, `shiftKey`, `isComposing`, `keyCode` and `repeat` are all present and
  `preventDefault()` cancels the newline
  (`node_modules/react-native-web/dist/exports/TextInput/index.js:270-294`; its own composing
  test is `:75-77`).
- React Native's key press event carries `key` and nothing else
  (`node_modules/react-native/Libraries/Components/TextInput/TextInput.d.ts:502-504`), cannot
  be cancelled, and on Android reports the soft keyboard only (`:916`). `submitBehavior`
  exists (`:784`) but treats the soft and the hardware Return alike. There is no paste event
  prop.

So `chatSubmitsOnEnter` can only ever be true on the web, which is what its own comment says
(`src/organisms/chat/chat.logic.ts:26-27`).

**Growth of the text field.** The composer passes `rows={1}` and a `maxHeight: 160`
(`src/organisms/chat/chat.styles.ts:82`) through Textarea's `style`, which Textarea applies to
its wrapper view, not to the input (`src/atoms/textarea/textarea.shared.tsx:154`, `:435`,
`:438`). Nothing in `src/` grows a text field: Textarea forwards `numberOfLines`
(`src/atoms/textarea/textarea.shared.tsx:281`), which React Native Web turns into the `rows`
attribute of a `<textarea>` that cannot be resized and does not grow
(`node_modules/react-native-web/dist/exports/TextInput/index.js:377`, `:409`). Read from the
source and not run: on the web the composer stays one line tall and scrolls inside it; on iOS
and Android a multiline input grows by itself, but the cap sits on the wrapper, so past 160 the
input overflows a well that clips (`src/organisms/chat/chat.styles.ts:78`). Textarea's own docs
say the field grows (`src/atoms/textarea/textarea.shared.tsx:118-123`,
`src/atoms/textarea/textarea.md:144`), and the audit plan lists "autosize" as a Textarea
specific (`tools/audit/plan-specifics.ts:229`).

**Stop.** There is no stop control. `pending` blocks Send and keeps the draft editable
(`src/organisms/chat/chat.shared.tsx:167-168`, `:587`). A streaming reply is known only to the
thread, which locks message choices on it (`src/organisms/chat/chat.shared.tsx:517`); the
composer does not see it, so Send stays enabled while a reply streams. Argus draws its own "Stop
run" button in `footer` and passes `disabled`, `sendDisabled`, `pending`, `maxLength`,
`composerLabel`, `sendLabel` and `placeholder` (its `LiveWorkPanel.tsx:150-156`, read in the
Argus checkout on 2026-12-05).

**Tools.** There is no slot inside the well. `meta` is one muted line under an `assistant`
composer and `footer` is free content under the composer
(`src/organisms/chat/chat.shared.tsx:176-179`).

**Tests that pin today's behaviour.** `test/chat.test.tsx:10-27` (send, trim, the empty,
pending and disabled gates), `:29-46` (composer outside the thread, footer content), `:71-93`
(attach, `Remove notes.txt`, a file with no text sends `""`, the upload gates, "Upload failed",
the notice). `test/chat-terminal.test.tsx:12-33` (terminal Enter, composition, refocus, on all
three entries), `:35-49` (terminal send gates), `:51-57` (the `chatSubmitsOnEnter` truth table),
`:81-86` (the standard composer keeps Enter as a newline). `test/chat-look.test.ts:42-47`
(well, row), `:49-62` (32 px entry in a 46 px or 44 px well), `:152-161` (the `assistant` box).
`test/interaction-override.test.tsx:189`, `:249`, `:296` (pinned focus),
`test/skins-smoke.test.tsx:325` (the composer mounts on every entry),
`test/anatomy-parts-data.test.tsx:57` (Chat has exactly five parts).

**Docs.** `src/organisms/chat/chat.md:19` describes the composer ("keeps Enter available for
newlines"), `:21` the terminal rule, `:25` attachments. The page's Usage is
`src/organisms/chat/chat.md:50` and its thirteen variants start at `:65`. The detail page's
Variants grid shows only the ten labels the hand-off lists and its notes only the six paragraphs
whose first two words the hand-off names
(`docs/src/ui/detail/presentation-data.ts:3668-3694`, `docs/src/ui/detail/presentation.ts:52-61`,
`:64-76`); every other example is reached by its own route
(`docs/src/ui/detail/detail-page.tsx:67`, `:82-85`). The Chat detail spec drops the hand-off's
`streaming?` knob because Chat has no root prop of that name
(`tools/v4/handoff/cv-kit-data.js:60`, `tools/v4/derive-detail-specs.ts:55-58`,
`docs/src/core/data/detail-specs.ts:975-985`), and a test fails the moment such a prop exists
(`test/detail-specs.test.ts:115-119`).

**Registries.** `tools/api/manifest.ts:34`, `:38`; `tools/materials/manifest.ts:11`;
`tools/interactions/registry.ts:19`; `e2e/support/state-recipes.ts:2433-2439`;
`tools/audit/plan-specifics.ts:259-272`; `tools/tokens/shape-roles.ts:425`;
`tools/tokens/type-roles.ts:100`; `docs/src/core/platform-skins.ts:145`, `:165`. The hand-off
parity records under `tools/handoff-parity/` hold nothing for Chat.

**The hand-off.** Its composer is one column: staged chips above the well, then the well with a
paperclip, the draft and a 32 px send tile, then the footer
(`tools/v4/handoff/cv-kit-code3.js:133`). It draws no stop control, no tools and no growth.

**Missing.** A stop control. A slot for tools. Enter to send outside `terminal`. A text field
that grows and stops growing at a limit. A rule for where focus goes after a send. Staged files
drawn by the kit's `Attachment`.

## 3. Conversion decisions

| shadcn.io | Canvas | Note |
|---|---|---|
| Form wrapper | dropped | No form exists in React Native. One `send()` serves the control and the key handler, as today (`src/organisms/chat/chat.shared.tsx:592-602`) |
| Wrapper is the full width of its container | FILL | Existing (`useFillStyle("ChatComposer")`, `src/organisms/chat/chat.shared.tsx:585`) |
| Input Group frame | the well | Existing `GlassSurface` (`src/organisms/chat/chat.shared.tsx:606`) |
| Textarea | the embedded kit `Textarea` | Existing (`src/organisms/chat/chat.shared.tsx:612`) |
| Leading addon (chips) | the staged files row | `AttachmentGroup tiny wraps` from phase 06 |
| Trailing addon (action row) | the action row | Drawn only when `tools` is passed; otherwise today's single row |
| Send button | the send control | Existing `Button` |
| Attach button | the attach control | Existing, shown with `onAttach` |
| Attachment chips, size `sm` | `Attachment` at `tiny` | Phase 06; `tiny` is the hand-off's chat chip |
| Model and effort Dropdown Menus | content of `tools` | `ModelSelector` (phase 21), or the kit `Dropdown` |
| Send: `aria-label` Send | `sendLabel`, default "Send message" | Existing |
| Send: pill, `icon-sm`, default variant | dropped | The look is the hand-off's, not a prop |
| Send: `type` submit | dropped | No form. The reason it exists (one click must not both stop and send) is met by resolving the control once per press |
| Send: disabled when the text is empty | `canSend` | Existing rule, extended in section 6 |
| Attach: outline, pill, plus icon | dropped | Existing ghost round button; `plus` in `assistant`, `paperclip` otherwise |
| Attach: `aria-label` Attach files | fixed name "Attach files" | Existing |
| Textarea: `aria-label` Message | `composerLabel`, default "Message" | Existing |
| Textarea: `value`, `onChange` | `value`, `onChangeText` | Existing, controlled only |
| Textarea: `onKeyDown` | `sendsOnEnter` | The key handler is the kit's, not the app's |
| Textarea: padding class, 64 px floor | dropped | The hand-off's one-line 32 px entry stays |
| Textarea: content-sized growth, capped | `Textarea maxRows`, fixed at 7 lines by the composer | Section 5 |
| State: empty | Send disabled | Existing |
| State: idle | Send | Existing |
| State: busy | `pending` or `streaming`; Stop with `onStop` | New |
| State: has attachments | `attachments` | Existing data, new drawing |
| State: files alone can be sent | always | Existing rule (`src/organisms/chat/chat.shared.tsx:587`) |
| State: composing | `chatSubmitsOnEnter` | Existing guard |
| Rule 1: Enter sends | `sendsOnEnter`; always in `terminal` | Opt-in, web with a fine pointer only (section 6) |
| Rule 2: Shift+Enter newline | same | The guard needs `shiftKey` to be exactly `false` |
| Rule 3: Enter ignored while composing or streaming | same | While busy, Enter does nothing and never stops the reply |
| Rule 4: submit trims, then the app clears | `onSend(trimmed)`; the app clears the draft and the files | Existing contract |
| Rule 5: submit calls stop while busy | the control calls `onStop` | Never `onSend` in the same press |
| Rule 6: the element keeps focus across the flip | one `Button` element at one tree position | Section 6 |
| Rule 7: plus opens a hidden file input | `onAttach()` | The app owns the picker (`DECISIONS.md` section 4.6) |
| Rule 8: names or `File` objects, a total line | `ChatAttachmentData`; a total is `footer` content | The kit holds no files |
| Rule 9: paste adds files | dropped | React Native has no paste event; the app adds files through its own picker |
| Rule 10: drop adds files | dropped | React Native has no drop target |
| Rule 11: Remove plus the file name | `Attachment`'s default remove name | Phase 06; `onRemoveAttachment(id)` |
| Rule 12: menus between plus and send | `tools`, after the attach control | Packed from the leading edge (section 12, item 9) |
| Rule 13: simulated streaming | dropped | A demo. The docs example toggles state by hand |
| Rule 14: AI SDK status and `FileList` | `pending` is submitted, `streaming` is streaming; no `FileList` | The app owns transport |
| Rule 15: growth | a measured height between `rows` and `maxRows` | Section 5 |
| Hidden file input skipped by Tab | not applicable | No such node exists |
| Tab order | tree order | Section 6 |
| Menu keys | the tool's own | `Dropdown`, later `ModelSelector` |
| Trigger named "Model: GPT-5" | the tool's own name | Phase 21 |
| Mechanism: form `requestSubmit` and submit semantics | one `send()` and one resolved control | First row, rules 1 and 5 |
| Mechanism: hidden multiple-file input | `onAttach` | Rule 7 |
| Mechanism: paste event with clipboard files | dropped | Rule 9 |
| Mechanism: `dragover` and `drop` on the form | dropped | Rule 10 |
| Mechanism: `isComposing` and key code 229 | `chatSubmitsOnEnter` | It reads the same two fields and is false where they are absent |
| Mechanism: CSS content sizing of the textarea | a hidden kit `Text` measured with `onLayout` | Section 5 |
| Mechanism: `DataTransfer` building a `FileList` | dropped | Rule 14 |
| Mechanism: dropdown menu portals | the kit `Dropdown` overlay | Inside `tools` |
| Mechanism: focus ring and Tab order | the kit `Button` and `Textarea` | Section 6 |
| Icons (up arrow, plus, square) | `arrowUp`, `plus`, `paperclip`, `square` | All in `src/atoms/icon/icon.glyphs.ts` (`:80`, `:1419`, `:1349`, `:1714`) |
| AI SDK `useChat` | dropped | App code |
| AI Elements submit with spinner and error icons | dropped | The control is Send or Stop. Waiting is shown in the thread (`src/organisms/chat/chat.shared.tsx:228-246`) |
| AI Elements header, select, action menu trigger (outline pill with a plus) | staged files row, `tools`, the attach control | The trigger's look is dropped as for the attach button |
| AI Elements textarea | the embedded kit `Textarea` | As the Textarea row |
| AI Elements hover card, tabs, command parts, provider, attachment state | dropped | App state, or other phases' parts (phase 19, the kit `Command`) |

**Names.** No new export: `DECISIONS.md` section 2 fixes the composer as `ChatComposer`. The
new props are `streaming`, `onStop`, `stopLabel`, `tools` and `sendsOnEnter` on
`ChatComposerProps`, so `Chat` takes them too. `streaming`, `onStop` and `tools` are the names
of `DECISIONS.md` section 4.6. `sendsOnEnter` follows the kit's third-person verbs (`stacks`,
`wraps`). `Textarea` gains `maxRows` beside `rows`.

**One component.** The composer stays one component with slots. The action row, the stop form
and the staged row have one arrangement each, so they are not parts an app assembles.

**State.** The app owns everything it owns today, plus whether a reply is in flight
(`pending`, `streaming`) and what stopping does (`onStop`). The composer keeps one more piece of
internal state: whether its editor or its control has focus. The editor's measured height is
the `Textarea`'s own state (section 8, step 2), not the composer's.

**Browser-only mechanisms.**

- Form `requestSubmit` and submit-button semantics: one `send()` function and one resolved
  control.
- Hidden file input: `onAttach`. The app opens its own picker.
- Paste of files and drop of files: dropped. Neither has a React Native primitive, and a
  web-only handler is the escape hatch `CLAUDE.md` bans.
- The composition guard (`isComposing`, key code 229): `chatSubmitsOnEnter`, which reads the
  same two fields and is false wherever they are absent.
- The content-sized textarea: a hidden kit `Text` that holds the same text in the same type and
  width, measured with `onLayout`, sets the input's height (section 5). The CSS property is raw
  CSS with incomplete browser support, and `onContentSizeChange` cannot report a shrink on the
  web, where the reported height never falls below the element's own
  (`node_modules/react-native-web/dist/exports/TextInput/index.js:191-208`).
- Building a `FileList` with `DataTransfer`: dropped. `onSend` reports the text and the app
  sends its own list.
- Dropdown menu portals: the kit `Dropdown` and its overlay machinery.
- Focus ring and Tab order: the kit `Button` and `Textarea`.

## 4. Canvas API

```tsx
export interface ChatComposerProps {
  // Unchanged, each with today's meaning (src/organisms/chat/chat.shared.tsx:151-188):
  // terminal, autoFocus, value, onChangeText, onSend, placeholder, composerLabel, sendLabel,
  // sendDisabled, maxLength, pending, disabled, onAttach, attachments, onRemoveAttachment,
  // attaching, footer, meta, assistant, testID.

  /**
   * A reply is being written. Blocks sending as `pending` does, while the draft, the attach
   * control and the staged files stay usable. With `onStop` the send control becomes the stop
   * control. Inside `Chat`, when `onStop` is passed and this is omitted, a message with
   * `streaming: true` counts as this.
   */
  streaming?: boolean;
  /**
   * Turns the send control into a stop control while `pending` or `streaming`. The app cancels
   * its own request and then clears those flags; the control never calls `onSend` in that state.
   */
  onStop?: () => void;
  /** The stop control's accessible name. Default "Stop response". */
  stopLabel?: string;
  /**
   * Controls that belong to the next message: a model menu, a context meter, a microphone.
   * Passing it gives the composer an action row under the text, with these after the attach
   * control and the send control at the trailing end. They wrap at narrow widths.
   */
  tools?: ReactNode;
  /**
   * Enter sends and Shift+Enter adds a line, where a hardware keyboard reports its modifiers
   * and the primary pointer is fine. Everywhere else Enter keeps adding a line. `terminal`
   * always behaves this way on the web and ignores this prop.
   */
  sendsOnEnter?: boolean;
}

export interface ChatProps extends ChatThreadProps, ChatComposerProps {}

export interface TextareaProps /* extends TextEntryProps, MeasureProps, as today */ {
  /**
   * The most rows the field grows to. With it the field is exactly as tall as its text, from
   * `rows` up to this many, and scrolls inside past that. Below `rows` it counts as `rows`.
   * Without it nothing changes.
   */
  maxRows?: number;
}
```

**Axes and precedence.** No style axis is added. The new booleans are orthogonal to every
existing one, with these rules:

- Layout (existing): `terminal` wins over `assistant`
  (`src/organisms/chat/chat.shared.tsx:589`).
- The control: `disabled` first (a disabled Send, never Stop); then busy with `onStop` (Stop);
  then Send, enabled when `canSend`. Busy is `pending` or `streaming`.
- `sendDisabled` blocks Send only. It never disables Stop.
- `sendsOnEnter` is ignored in `terminal`.
- Status words (`DECISIONS.md` section 3.3): `pending` keeps today's meaning, a reply is awaited
  and nothing has arrived; `streaming` is the family's word for content still arriving. The
  composer takes no `running` and no `error`. Neither flag sets a busy state on the composer:
  it is a control, its state is in its control's name ("Send message" or "Stop response",
  `DECISIONS.md` section 3.10), and the thread already carries the busy state (section 6).
- Names: `stopLabel` follows `sendLabel` and `composerLabel`, the kit's `<part>Label` form for
  the name of a control inside a component (`src/organisms/chat/chat.shared.tsx:161-162`).

**Controlled and uncontrolled.** The draft stays controlled only (`value`, `onChangeText`).
`streaming` is the app's truth; inside `Chat` an explicit boolean wins over the value derived
from the messages. `Textarea maxRows` works with a controlled or an uncontrolled field, because
Textarea already tracks the current text in both modes
(`src/atoms/textarea/textarea.shared.tsx:224-225`).

**Callbacks.** `onStop()` takes no argument and fires once per press of the stop control. It
does not fire from the keyboard's Enter in the editor. `onSend` is unchanged.

**Sizing.** `ChatComposer` stays FILL (`useFillStyle("ChatComposer")`,
`src/organisms/chat/chat.shared.tsx:585`). It takes no measure axis. `tools` content is laid out
on a row axis, so a HUG control in it keeps its own width.

**Examples.**

```tsx
<Chat
  messages={messages}
  value={draft}
  onChangeText={setDraft}
  onSend={send}
  pending={waiting}
  onStop={cancel}
  sendsOnEnter
/>
```

```tsx
<ChatComposer
  value={draft}
  onChangeText={setDraft}
  onSend={send}
  streaming={replying}
  onStop={cancel}
  onAttach={pickFiles}
  attachments={staged}
  onRemoveAttachment={unstage}
/>
```

```tsx
<ChatComposer
  value={draft}
  onChangeText={setDraft}
  onSend={send}
  onAttach={pickFiles}
  tools={
    <Dropdown
      compact
      trigger={`Model: ${model.label}`}
      items={models.map((item) => ({ label: item.label, value: item.id, selected: item.id === model.id }))}
      onSelect={(item) => chooseModel(item.value)}
    />
  }
/>
```

## 5. Anatomy and look

**Anatomy parts.** Unchanged: Chat's five parts are the hand-off's, and the composer is one of
them, `Composer` (`src/organisms/chat/chat.shared.tsx:633-637`,
`test/anatomy-parts-data.test.tsx:57`). The pieces inside it are not numbered parts: staged
files, well, editor, action row, attach control, tools, send or stop control, meta line, footer.

**Does the hand-off draw it.** The composer, yes: `K.def('chat')` and its override
(`tools/v4/handoff/cv-kit-data.js:60`, `tools/v4/handoff/cv-kit-code3.js:133`, `:135`, `:139`).
The stop form, the action row and the growth, no: they are drawn from the vocabulary the
composer already uses, and the numbers that are not hand-off measurements are marked by eye.
The parity tooling records nothing for Chat, so nothing changes there; the detail spec changes
because of the `streaming` knob (section 8, step 8).

**Arrangement per layout.**

| | Default (the hand-off's) | `assistant` | `terminal` |
|---|---|---|---|
| Staged files | above the well, in the composer column | inside the box, first row | inside the block, first row |
| Without `tools` | one row: attach, editor, control | one row: attach, editor, control | prompt row: `❯`, attach, editor, control |
| With `tools` | editor row, then the action row: attach, tools, control | same | prompt row unchanged, then a tools line |
| Then | `footer` | `meta`, `footer` | `footer` |

Without `tools` and without files, every layout renders today's tree except inside the editor,
which gains the hidden sizing text and its measured `height` and `maxHeight` (in place of the
wrapper's `maxHeight: 160`). One line measures 32 (20 in `terminal`), so the 46 px and 44 px
boxes of `test/chat-look.test.ts:49-62` hold.

The default layout moves its staged files from inside the well to above it. That is where the
hand-off draws them (`tools/v4/handoff/cv-kit-code3.js:133`), and the composer column already
has the hand-off's 8 px gap for it (`src/organisms/chat/chat.styles.ts:76`). `assistant` and
`terminal` are not drawn by the hand-off and keep their files inside, as today
(`src/organisms/chat/chat.shared.tsx:607`).

**Metrics.**

| Piece | Value | Source |
|---|---|---|
| Staged files | `AttachmentGroup tiny wraps`: 26 px chips with a remove button (28 without), 6 apart | `plans/ai-chat/phases/06-attachment.md` section 5; `tools/v4/handoff/cv-kit-code3.js:133` |
| Well | unchanged | `src/organisms/chat/chat.styles.ts:78`, `:137-140`, `:169` |
| Editor, one line | 32 (default and `assistant`), 20 (`terminal`) | `src/atoms/textarea/textarea.styles.ts:243`, `:248` |
| Editor, at its limit | 7 lines: 164 (default, 10 + 7 x 22), 152 (`assistant`, 12 + 7 x 20), 140 (`terminal`, 7 x 20) | the same functions with 7 rows; 7 is the whole number of lines nearest today's 160 (`src/organisms/chat/chat.styles.ts:82`) |
| Attach control | unchanged: `Button ghost mediumIcon`, 32, glyph 16 | `src/organisms/chat/chat.shared.tsx:610`, `src/atoms/button/button.shared.tsx:135` |
| Send control | unchanged | `src/organisms/chat/chat.shared.tsx:614-617` |
| Stop form, default and `assistant` | the enabled send look: `Button primary mediumIcon circle` (with `composerSend` in the default layout), glyph `square` at 13 in `action-foreground` | the send tile of `tools/v4/handoff/cv-kit-code3.js:133`; glyph `src/atoms/icon/icon.glyphs.ts:1714`; 13 by eye |
| Stop form, `terminal` | the same `Button ghost small` with the word "Stop" in the terminal face | `src/organisms/chat/chat.shared.tsx:614`, `src/organisms/chat/chat.styles.ts:164` |
| Action row | a row, items on the bottom line, gap 8 (default) or 4 (`assistant`) | the gaps of `src/organisms/chat/chat.styles.ts:79`, `:141` |
| Tools region | takes the row's free width, wraps, items centred on a 32 px line, the row's gap between items and between lines | same gaps; 32 is the icon box (`src/atoms/button/button.shared.tsx:135`) |
| Tools line, `terminal` | a wrapping row under the prompt row, gap 8 | `src/organisms/chat/chat.styles.ts:169`, `:171` |
| Well height with `tools`, one line of text | 86 (default: 1 + 6 + 32 + 8 + 32 + 6 + 1), 84 (`assistant`: 1 + 5 + 32 + 8 + 32 + 5 + 1) | derived from the rows above |
| `meta`, `footer` | unchanged | `src/organisms/chat/chat.shared.tsx:620-621` |

In the `assistant` layout the stop form is always the primary look: today's quiet ghost form
applies only to a resting Send (`src/organisms/chat/chat.shared.tsx:616`).

**What `tools` may hold.** Kit controls no taller than 32 px that add no content pane and no
text field of their own: `ModelSelector`, `ContextMeter`, `SpeechInput`, a `Dropdown` (its
default trigger is a `Button small`, 32 tall, `src/atoms/dropdown/dropdown.shared.tsx:483-496`,
`src/atoms/button/button.styles.ts:262`), a ghost or icon `Button`, a `Chip`, a `Badge`. A
control's own control-layer surface (a Chip, the web Dropdown's secondary trigger) is the
control's and is allowed. Not a text field, not a second send control, not a raw view with a
style.
The composer does not disable, dim or restyle them: `disabled` and `pending` are passed to them
by the app.

**The growing editor.** `Textarea maxRows` draws nothing visible. Inside the view that holds
the input (`src/atoms/textarea/textarea.shared.tsx:436`) it adds a hidden kit `Text`, absolutely
positioned across the field's width, with the field's own text and box styles (the font, the
line height, the paddings, the border widths, and the Android label reserve on that path,
`src/atoms/textarea/textarea.shared.tsx:334-339`), holding the current text plus a zero-width
space so a trailing newline has height. It is invisible with `opacity: 0` and takes no touches
(`pointerEvents: "none"`), as the Input's pinned caret measures its own hidden text
(`src/atoms/input/input.shared.tsx:113-114`), and it is hidden from assistive tech with the three
props the terminal prompt glyph uses (`src/organisms/chat/chat.shared.tsx:609`). Its measured height, clamped between the existing
floor for `rows` and the same function for `maxRows`, is set as the input's `height`, and the
ceiling is also set as `maxHeight` so the unmeasured first frame is bounded. Past the ceiling
the input scrolls inside, which a multiline input does on every platform. Without `maxRows` no
node and no style is added.

**Skins.** Neither iOS nor Material 3 ships a composer, so all three skins stay the web skin
(`src/organisms/chat/chat.styles.ts:157-158`), with the platform `Button` and `Textarea` parts
and, from this phase, the platform `Attachment` part. No `PLATFORM-REFERENCES.md` change.

**Solid and glass.** Unchanged. The well is the static control-layer pane it is today
(`src/organisms/chat/chat.shared.tsx:606`) and replaces its fill and resting border where a
material renders; `terminal` paints no pane. The stop form is the same `Button`, so a primary
stop is brand-tinted glass exactly as a primary Send is. The action row, the tools region and
the hidden `Text` paint nothing. The staged chips are phase 06's content panes; in the default
layout they now sit on the conversation card instead of inside the well. The materials manifest
entry stays as it is (`tools/materials/manifest.ts:11`).

## 6. Behaviour

**The control.** One `Button` element at one position in the tree, resolved on every render:

| `disabled` | busy (`pending` or `streaming`) | `onStop` | The control |
|---|---|---|---|
| yes | any | any | Send, disabled |
| no | yes | passed | Stop, enabled, press calls `onStop` |
| no | yes | none | Send, disabled |
| no | no | any | Send, enabled when `canSend` |

`canSend` is today's expression with `streaming` added to the blockers: not `disabled`, not
`sendDisabled`, not `pending`, not `streaming`, no pending or failed file, and a non-blank draft
or a staged file (`src/organisms/chat/chat.shared.tsx:586-587`). A press reads the control as it
was rendered: a Stop press calls `onStop` and nothing else, so one press can never stop and send.

**Streaming rules.**

- `pending` keeps every meaning it has today, including that it disables the attach control and
  the staged chips (`src/organisms/chat/chat.shared.tsx:607`, `:610`).
- `streaming` blocks sending and nothing else: the person can type, attach and remove files for
  the next message while the reply is written.
- Inside `Chat`, the composer's `streaming` is the explicit prop when one is passed; otherwise it
  is true when `onStop` is passed and any message has `streaming: true`. Without `onStop`, a
  streaming message does not block Send, exactly as today. The thread keeps reading its messages
  only (`src/organisms/chat/chat.shared.tsx:517`).
- Stopping is the app's: it cancels the request, then clears `pending` and `streaming` (and the
  message's `streaming`). The control then resolves to Send again.
- Enter never stops a reply.

**Enter in the editor.**

| Layout | Web, fine pointer | Web, coarse pointer | iOS and Android |
|---|---|---|---|
| Default or `assistant`, no `sendsOnEnter` | newline (today) | newline | newline |
| Default or `assistant`, `sendsOnEnter` | Enter sends, Shift+Enter newline | newline | newline |
| `terminal` | Enter sends, Shift+Enter newline (today) | same (today) | newline (today) |

The guard is `chatSubmitsOnEnter` in every sending cell
(`src/organisms/chat/chat.logic.ts:26-36`). When it passes, the handler always cancels the
newline and then calls `send()`, which does nothing unless `canSend`: an empty draft, a busy
composer or a pending file swallow the key. The coarse-pointer test is `usePointerCoarse`
(`src/style/pointer.ts:38-40`), a pointer capability and not a window read
(`test/design-rules-shells.test.ts:148`): on a phone browser the soft Return key reports Enter
without Shift, and there is no other way to type a newline. On iOS and Android the key event has
no modifiers, so Return always adds a line, on the soft keyboard and on a hardware one
(section 12, item 2).

**Keyboard.**

| Keys | Where | Effect |
|---|---|---|
| Enter | editor, a sending cell of the table above | Cancels the newline; sends when Send is enabled |
| Shift+Enter | editor | Newline |
| Enter with Alt, Control or Meta; a held Enter; Enter while composing | editor | Text entry as the platform does it; never sends |
| Enter | editor, any other cell | Newline |
| Tab, Shift+Tab | composer | Tree order. Without `tools`: remove buttons of the staged files, attach, editor, control. With `tools`: remove buttons, editor, attach, each tool, control. A disabled control is skipped |
| Enter, Space | the control | Sends, or stops |
| Escape | editor | Unchanged: the kit's escape bridge (`src/atoms/textarea/textarea.shared.tsx:210`) |

**Focus.**

- Sending with Enter leaves focus in the editor.
- The control keeps its node across every form, so a focused Send that becomes Stop is still
  focused, and so is a focused Stop that becomes Send (facts rule 6).
- The control never stays focused while disabled. The composer tracks the control's focus with
  the `Button`'s `onFocus` and `onBlur` (`src/atoms/button/button.shared.tsx:72-74`, `:334-335`);
  when a focused control renders disabled and the composer itself is not `disabled`, focus moves
  to the editor in a layout effect (`src/style/use-isomorphic-layout-effect.ts:6`), before the
  browser can drop it to the page. This covers a pointer send that empties the draft with no
  stop form, and a stop that ends with an empty draft.
- `terminal` keeps its unconditional refocus after a send
  (`src/organisms/chat/chat.shared.tsx:595`, `test/chat-terminal.test.tsx:12-33`).
- An app that wants focus to stay on the control through a send sets `pending` or `streaming` in
  the same update that clears the draft, so the control goes from Send to Stop without a
  disabled render between them.
- On touch the control takes no focus, so the editor keeps it and the keyboard stays up.
  Not run; checked by eye in section 10.

**Roles, names, live regions.**

- Editor: a text box named `composerLabel`. Unchanged.
- Control: a button named `sendLabel` or `stopLabel`. Its disabled state is the `Button`'s
  (`src/atoms/button/button.shared.tsx:342`, `:347`), on the web as `aria-disabled` and on iOS
  and Android as the accessibility state.
- No new live region. A waiting or streaming reply is already announced by the thread's busy
  `progressbar` (`src/organisms/chat/chat.shared.tsx:239`), and a second announcement from the
  composer would speak twice.
- Attach: a button named "Attach files". Unchanged.
- Staged files: a list named "Attached files"; each file's remove button is named by
  `Attachment` ("Remove notes.txt", and "Cancel uploading notes.txt" while it uploads); a failed
  file's "Upload failed" is `Attachment`'s polite region. All from phase 06.
- Tools: each tool names itself. The composer adds no group role around them.
- The hidden sizing `Text` is not exposed on any platform.

**Pointer and touch.** Hover belongs to the kit controls. The control is the same `Button` as
today in every form, so its target and press feedback do not change. The action row wraps by
its own flex rules: no window read and no measurement.

**Phone.** At phone widths the tools region wraps onto more lines above the bottom line of the
action row, where the attach control and the send control stay. The composer has no overlay of
its own; a menu a tool opens presents the way that tool does on a phone.

## 7. Motion

Nothing new animates.

- The Send and Stop forms swap with no transition, as the enabled and disabled forms do today.
- The editor's height changes with its text, one line at a time, with no transition and no
  `LayoutAnimation`: an animated height would lag the caret.
- The thread's thinking loop is untouched (`src/organisms/chat/chat.shared.tsx:228-246`).
- Reduce Motion has nothing to reduce here.
- No tuning-harness obligation: this phase adds no effect judged by eye and edits no file listed
  under `sources` in `.tuning-harness.json`. The stop glyph's size is a static metric, checked in
  section 10.

## 8. Work breakdown

The checklist of `briefs/kit-conventions.md` section 14.2 is for a new component; the steps
below are the ones an extension touches, in order.

1. **Size baseline** (`DECISIONS.md` section 10). `bun run build` and `bun run check-size`;
   record the three whole-kit figures against `JS_MAX_GZIP` (`scripts/check-size.ts:153`) and
   the four named-import figures (`scripts/check-size.ts:381`).
2. **Textarea growth.**
   - Create `src/atoms/textarea/textarea.logic.ts` with two pure helpers:
     `grownHeight(natural, floor, ceiling)`, which returns `natural` rounded up and clamped into
     the two bounds, and `sizerText(text)`, which appends a zero-width space.
   - In `src/atoms/textarea/textarea.shared.tsx`: add `maxRows` with the JSDoc of section 4
     after `rows` (`:123`) and correct the `rows` sentence about growth (`:118-123`); compute the
     ceiling with the same floor function the active metrics use (`:338`) called with
     `Math.max(rows, maxRows)`; keep the measured height in state; render the hidden kit `Text`
     of section 5 in each of the three label paths, as the first child of the view that holds
     the input (`:375`, `:421`, `:436`), with `currentText` (`:225`); append
     `{ maxHeight, height }` to the field style only when `maxRows` is passed.
   - `src/atoms/textarea/textarea.md`: replace the claim of `:144` with "the field keeps that
     height and scrolls; pass `maxRows` to let it grow"; add one variant after "Measure"
     (`:130`), `### Growing`, with `<Textarea rows={1} maxRows={6} placeholder="Grows to six lines, then scrolls" accessibilityLabel="Notes" />`.
     Appending keeps every existing example file's number. "Growing" is not in Textarea's
     reference list (`docs/src/ui/detail/presentation-data.ts:1732-1741`), so the detail page's
     Variants grid leaves it out and it renders at `components/textarea/growing`
     (`docs/src/lib/variant.ts:9-11`).
3. **Logic** (`src/organisms/chat/chat.logic.ts`). Add
   `chatComposerControl({ disabled, sendDisabled, pending, streaming, stoppable, filesPending, hasDraft })`
   returning `{ stops, canSend }`, where `stoppable` is `!!onStop` and `hasDraft` is a non-blank
   draft or at least one staged file; `stops` is `!disabled && (pending || streaming) && stoppable`
   and `canSend` is section 6's expression, written as two boolean expressions and not as a chain of
   returns, so it is no hand-rolled resolver for `test/axes.test.ts`. `chatSubmitsOnEnter` is
   unchanged.
4. **Styles** (`src/organisms/chat/chat.styles.ts`). Add `EDITOR_MAX_ROWS = 7`;
   `composerActionRow` and `assistantComposerActionRow` (the two existing rows' direction, gap
   and bottom alignment, `:79`, `:141`); `composerTools(gap)` (row, wrap, centred items,
   `minHeight: 32`, grow and shrink with `minWidth: 0`); `terminalTools` (row, wrap, gap 8).
   Delete `editorHeight` (`:82`) and `composerAttachments` (`:80`), whose only readers this
   phase removes.
5. **Shell** (`src/organisms/chat/chat.shared.tsx`).
   - Props: add the five props with the JSDoc of section 4 to `ChatComposerProps`
     (`:151-188`); update the JSDoc of `pending` (`:167`) to name `streaming` and `onStop`.
   - Parts: add `Attachment` to `ChatParts` (`:209-220`) and to the `createChat` defaults
     (`:222`), imported the way `Button` is (`:10`); import `AttachmentGroup` from the same web
     entry phase 06 creates.
   - `Composer` (`:579`): destructure the new props, with `stopLabel = "Stop response"`; keep
     `filesPending` (`:586`) and replace the `canSend` expression (`:587`) with
     `chatComposerControl`; add the coarse-pointer read and extend the key handler (`:597-602`)
     to `terminal || (sendsOnEnter && !coarse)`; track the control's focus and add the layout
     effect of section 6.
   - Staged files: replace `:607` with
     `<AttachmentGroup tiny wraps label="Attached files">` holding, per file,
     `const { id, ...file } = attachment` and
     `<Attachment key={id} {...file} onRemove={onRemoveAttachment ? () => onRemoveAttachment(id) : undefined} disabled={disabled || pending} />`.
     Render it before the well in the default layout and as the well's first child in
     `assistant` and `terminal`.
   - Editor: pass `maxRows={s.EDITOR_MAX_ROWS}` and drop `style={s.editorHeight}` (`:612`).
   - Control: keep one `Button` at one position (`:614-617`); in each form the name is
     `stops ? stopLabel : sendLabel`, the press is `stops ? onStop : send`, the glyph is chosen
     with the spread the attach glyph uses (`:610`), and `disabled` is `!stops && !canSend`. The
     `assistant` ghost form applies only when `!stops && !canSend`.
   - Action row: when `tools` is passed, render the editor in its own row and then the action
     row (attach, then the tools region inside a `LayoutAxisProvider` with `ROW_AXIS`,
     `src/style/sizing.ts:79`, `:103`, then the control). In `terminal`, keep the prompt row and
     add the tools line under it.
   - `Chat` (`:643`): pass
     `streaming={props.streaming ?? (!!props.onStop && props.messages.some((message) => message.streaming))}`
     to `Composer`.
6. **Entries.** In `src/organisms/chat/chat.tsx`, `src/organisms/chat/chat.ios.tsx` and
   `src/organisms/chat/chat.android.tsx`, import `Attachment` from phase 06's matching entry (by
   the literal `.ios.js` and `.android.js` paths in the native two, as
   `src/organisms/chat/chat.ios.tsx:5-16` does) and add it to the parts object (`:18`). Update
   the `ChatComposer` summary (`:26`) to "A controlled multiline draft with send and stop,
   staged files, a tools row and an anchored footer."
7. **Docs page** (`src/organisms/chat/chat.md`).
   - Rewrite the paragraph at `:19`: Enter adds a line unless `sendsOnEnter` is set; the gates
     now include a streaming reply; `onStop` turns Send into Stop while `pending` or
     `streaming`; `tools` adds the action row; the field grows to seven lines. Wrap the
     sentence about Enter in platform blocks: the web text says Enter sends on a hardware
     keyboard, the two native texts say Return adds a line. Each `<!-- only: ... -->` and
     `<!-- /only -->` marker sits alone on its line inside the paragraph, as the page's table
     sentence does (`src/organisms/chat/chat.md:37-45`). No text names the other mobile
     platform (`test/docs-platform-content.test.ts`).
   - In the paragraph at `:25`, keep its first two words ("Set `onAttach`"), which the detail
     page matches (`docs/src/ui/detail/presentation-data.ts:3687-3694`), and add after its
     first 520 characters that staged files are drawn by `Attachment`.
   - Append three variants after the "Document Markdown" fence closes (`:193`) and before `## Do & Don't` (`:195`); the `## Acceptance criteria` at `:186` is inside that fence and is not an anchor.
     Placed there, after the last variant, the existing example files keep their numbers. They
     will be generated as `example-14`, `example-15` and `example-16`. None of the three is in
     Chat's reference list (`docs/src/ui/detail/presentation-data.ts:3668-3680`), so they render
     only at `components/chat/stopcontrol`, `components/chat/composertools` and
     `components/chat/entertosend` (`docs/src/lib/variant.ts:9-11`).

     ```tsx
     <Stateful initial={{ draft: "", replying: true }}>
       {(state, setState) => (
         <Chat
           style={{ height: 320 }}
           messages={[{ id: "ask", role: "user", content: "Summarize the release plan." }, { id: "reply", role: "assistant", content: "The plan has three stages…", streaming: state.replying }]}
           value={state.draft}
           onChangeText={(draft) => setState({ ...state, draft })}
           onSend={() => setState({ draft: "", replying: true })}
           onStop={() => setState({ ...state, replying: false })}
         />
       )}
     </Stateful>
     ```

     under `### Stop control`;

     ```tsx
     <Stateful initial="Balanced">
       {(mode, setMode) => (
         <ChatComposer value="Compare the two plans" onChangeText={() => {}} onSend={() => {}} onAttach={() => {}} tools={<Dropdown compact trigger={`Mode: ${mode}`} items={[{ label: "Fast", selected: mode === "Fast" }, { label: "Balanced", selected: mode === "Balanced" }, { label: "Thorough", selected: mode === "Thorough" }]} onSelect={(item) => setMode(item.label)} />} />
       )}
     </Stateful>
     ```

     under `### Composer tools`; and

     ```tsx
     <Stateful initial="">
       {(draft, setDraft) => (
         <ChatComposer sendsOnEnter value={draft} onChangeText={setDraft} onSend={() => setDraft("")} placeholder="Write a message" />
       )}
     </Stateful>
     ```

     under `### Enter to send`. Every tag is already in the live scope
     (`docs/src/core/live-scope.ts:210`, `:213`, `:231`, `:168`).
   - Add one Do and Don't group, `### Stop control`, in the form of the existing group (`:197`).
     Do, "Pass `onStop` so the one control stops the reply.":
     `<ChatComposer value="" onChangeText={() => {}} onSend={() => {}} streaming onStop={() => {}} />`.
     Don't, "Blocking Send while a reply streams leaves a dead control and no way to stop.":
     `<ChatComposer value="Next question" onChangeText={() => {}} onSend={() => {}} sendDisabled />`.
8. **The `streaming` knob.** A root `streaming` prop makes the dropped hand-off knob stale
   (`test/detail-specs.test.ts:115-119`).
   - Delete the `chat` entry of `DROPPED_KNOBS` (`tools/v4/derive-detail-specs.ts:55-58`).
   - Run `bun run v4:specs`: the Chat spec gains `{"kind":"boolean","prop":"streaming","value":false}`
     after `plain` and loses `dropped` (`docs/src/core/data/detail-specs.ts:975-985`).
   - In `docs/src/ui/detail/reference-specimens.tsx`, pass `streaming={props.streaming === true}`
     to `ChatSpecimen` (`:21`). The specimen (`:118-139`) keeps a `stopped` flag that resets when
     the knob changes; while the knob is on and not stopped it marks its assistant message
     `streaming: true` and passes `streaming` and an `onStop` that sets the flag. The knob then
     shows what the hand-off's shows, a reply being written, and the composer's Stop.
9. **Registries.**
   - `tools/interactions/registry.ts`, after `:19`, three rows whose test files step 11 creates:
     - add `{ id: "chat-stop", components: ["chat"], layer: "unit-web", file: "test/chat-composer.test.tsx", test: "composer turns Send into Stop only with onStop while a reply is pending or streaming" }`
     - add `{ id: "chat-enter-send", components: ["chat"], layer: "unit-web", file: "test/chat-composer.test.tsx", test: "sendsOnEnter sends on a hardware Enter and leaves Shift+Enter, composition and repeats to text entry" }`
     - add `{ id: "textarea-growth", components: ["textarea"], layer: "unit-web", file: "test/textarea-growth.test.tsx", test: "a field with maxRows is as tall as its text between rows and maxRows" }`
   - `tools/audit/plan-specifics.ts:268` becomes
     ``"Send blocked on an empty, pending, streaming, disabled or uploading draft; Enter kept for newlines unless `sendsOnEnter` or `terminal`; `sendDisabled` blocks Send alone"``,
     followed by three new lines:
     ``"with `onStop` the one send control becomes Stop while a reply is pending or streaming, keeps its node and its focus, and never stays focused while disabled"``,
     ``"the editor grows from one line to seven, then scrolls inside"`` and
     ``"`tools` adds an action row that wraps at phone width with Send at its trailing end"``.
   - `e2e/support/state-recipes.ts:2433-2439`: extend the comment to say the control's Stop form
     is the same kit Button. Then `bun test ./tools/audit/state-recipes.test.ts`; if it names a
     state of the stop form or of a tool as unanswered, add the recipe or the exemption it names
     to this entry.
   - `test/native-roles.test.ts:68-73`: add `"chat/example-14"` to the list, because the "Stop
     control" example writes messages.
   - No edit: `tools/api/manifest.ts` (no new export, and the snapshot holds names only),
     `tools/materials/manifest.ts`, `PLATFORM-REFERENCES.md`, `docs/src/core/platform-skins.ts`,
     `tools/tokens/shape-roles.ts` (no new corner), `tools/tokens/type-roles.ts` (no new text
     under 12 px), `tools/axes/` (no new resolver; if `bun test ./test/axes.test.ts` reports one,
     record it in `tools/axes/not-axes.ts` with its reason), `tools/handoff-parity/`,
     `tools/v4/repository-components.ts`, the docs registry and navigation, the showcase card
     and the Chat template.
10. **Generators**, in this order: `bun run v4:specs` (step 8), `bun tools/v4/derive-showcase.ts`
    (expect no change), `bun run docs:gen`, `bun run agent-docs:gen`.
11. **Tests.** Section 10.
12. **Size.** `bun run build` and `bun run check-size` again; report the deltas. The
    named-import budgets do not move (`DECISIONS.md` section 10).
13. **Changeset.** Create `.changeset/chat-composer-stop-tools.md` with the frontmatter
    `"@nannier/canvas": minor` and this text: "ChatComposer and Chat gain a stop control
    (`onStop`, with `pending` or the new `streaming`), a `tools` row for a model menu, a context
    meter or a microphone, and `sendsOnEnter`. The message field now grows with its text to
    seven lines and then scrolls, through the new `Textarea` prop `maxRows`. Staged files are
    drawn by `Attachment`. Minor justification: new user-visible options on existing components
    (`streaming`, `onStop`, `stopLabel`, `tools`, `sendsOnEnter` on ChatComposer and Chat;
    `maxRows` on Textarea). Every existing prop keeps its meaning."
14. **Verify** with section 10 and end the report with the Preview blocks for `components/chat/stopcontrol`, `components/chat/composertools`,
    `components/chat/entertosend` and `components/textarea/growing`.

## 9. Chat integration

This phase is the composer of `Chat`.

- `Chat` passes every new prop through its existing spread
  (`src/organisms/chat/chat.shared.tsx:642-643`). The thread ignores them.
- `Chat` derives the composer's `streaming` from its messages only when `onStop` is passed
  (section 6), so no existing `Chat` changes behaviour.
- `ChatComposer` used alone takes `streaming` from the app.
- Staged files follow phase 06's section 9: the spread mapping, `tiny`, `wraps`, the injected
  `Attachment` part, the `label`, and the staged row's place. As that section also says, this
  phase deletes `composerAttachments` itself, because it removes that style's only reader;
  phase 08 deletes the internal
  `Attachments` and the three remaining styles once the message rows stop using them
  (`src/organisms/chat/chat.shared.tsx:486`, `:492`). The wrapping group is used, so the well
  publishes no backdrop fill.
- Accepted visible changes for a Chat user, as phase 06 lists them: the chip's glyph becomes
  `fileText`; an uploading chip shows a spinner named "Uploading notes.txt" in place of the line
  under it; a failed chip is neutral with a destructive glyph. Added here: in the default layout
  the staged row sits above the well.
- Phase 08 keeps this `Composer` unchanged when it rebuilds the thread, and keeps the
  `streaming` derivation in `Chat` (section 8, step 5) as it is. The thread does not read the
  root `streaming`: phase 08 keeps deriving from the messages (section 12, item 11 here; its
  section 12, item 14). It draws the hand-off's streaming caret (`DECISIONS.md` section 12,
  item 6) on a message with `streaming`, which the detail specimen of step 8 already drives.
- Phases 21, 22 and 45 put their control in `tools`. Each must draw at 32 px or less with no
  content pane and no text field of its own and name itself; the composer gives it a row axis
  and nothing else.
- Argus is unaffected: it passes no `onStop`, no `streaming` and no `tools`, and its `footer`
  stop button keeps working.

## 10. Tests and verification

**Create `test/chat-composer.test.tsx`** (web entry, `ThemeProvider light solid` unless stated):

- "composer turns Send into Stop only with onStop while a reply is pending or streaming": with
  `streaming` and `onStop` the button is named "Stop response" and is enabled; a press calls
  `onStop` once and never `onSend`; the same with `pending`; `stopLabel` renames it; without
  either flag it is "Send message".
- "streaming without onStop blocks Send and keeps the draft, attach and staged files usable":
  Send is `aria-disabled`; "Attach files" and "Remove notes.txt" are not; with `pending` both
  are.
- "disabled wins over Stop and sendDisabled does not disable it".
- "Chat reads a streaming message as streaming only when onStop is passed": Send stays enabled
  without `onStop`; Stop appears with it; `streaming={false}` overrides the messages.
- "the control keeps its node and its focus when it flips": focus Send, rerender with
  `streaming`, `document.activeElement` is the same node and is named "Stop response"; rerender
  back with a draft, still the same node.
- "a focused control that becomes disabled hands focus to the editor": focus Send, rerender
  with an empty draft, the text box has focus; with `disabled` focus is not moved.
- "sendsOnEnter sends on a hardware Enter and leaves Shift+Enter, composition and repeats to
  text entry": Enter is prevented and sends the trimmed draft once; Shift+Enter, `isComposing`,
  key code 229 and `repeat` are not prevented; while `streaming` Enter is prevented and neither
  `onSend` nor `onStop` is called; without the prop Enter is not prevented.
- "sendsOnEnter stays off where the primary pointer is coarse": with the `matchMedia` stub of
  `test/pointer.test.tsx:20-36` answering true for `(pointer: coarse)`, Enter is not prevented;
  `terminal` still sends.
- "tools add an action row after the editor": tree order is text box, "Attach files", the
  tool, the control; without `tools` the order is today's.
- "staged files are a named list of Attachment chips" on all three entries, imported the way
  `test/chat-scroll.test.tsx:145-148` does.
- `chatComposerControl`: the table of section 6, case by case.

**Create `test/textarea-growth.test.tsx`:**

- "a field with maxRows is as tall as its text between rows and maxRows": fire the hidden
  text's layout handler the way `test/chat-scroll.test.tsx:156-160` fires one; the input's
  inline height follows it, never below the floor for `rows`, never above the ceiling for
  `maxRows`; for the three metrics (`composer small`, `composer`, `terminal`) at 7 rows the
  ceilings are 164, 152 and 140.
- "the hidden text is not exposed and holds the current text" in controlled and uncontrolled
  use.
- "without maxRows the field renders no extra node and no height".
- `grownHeight` and `sizerText` directly.

**Extend.**

- `test/chat-terminal.test.tsx`: `:81-86` stays as it is; add that `sendsOnEnter` changes
  nothing in `terminal`.
- `test/chat-look.test.ts`: the composer passes 7 as `maxRows`; with `tools` the action row has
  the row's gap; `:49-62` unchanged.
- `test/chat.test.tsx`: `:71-93` keeps passing against `Attachment`. Any query that now also
  matches the hidden text is narrowed to its role.
- `test/skins-smoke.test.tsx:325`: add `tools`, `streaming` and `onStop` to the row's props.

**Focused commands** (no CI, no full suite):

```bash
bun test ./test/chat-composer.test.tsx ./test/textarea-growth.test.tsx
bun test ./test/chat.test.tsx ./test/chat-terminal.test.tsx ./test/chat-look.test.ts ./test/chat-scroll.test.tsx
bun test ./test/textarea-look.test.tsx ./test/textarea-argus.test.tsx ./test/interaction-override.test.tsx
bun test ./test/skins-smoke.test.tsx ./test/anatomy-parts-data.test.tsx ./test/native-roles.test.ts
bun test ./test/axes.test.ts ./test/design-rules-shells.test.ts ./test/design-rules-source.test.ts
bun test ./test/design-rules-shape.test.ts ./test/design-rules-type-floors.test.ts ./test/public-api.test.ts
bun test ./test/detail-specs.test.ts ./test/detail-presentation.test.ts ./test/prop-table.test.tsx
bun test ./test/docs-platform-content.test.ts ./tools/docgen/doc-structure.test.ts
bun test ./tools/audit/state-recipes.test.ts ./tools/audit/checklists.test.ts
bun run check:interactions
bun run check:materials
bun run check:api
bun run v4:specs:check
bun run docs:gen:check
bun run agent-docs:gen:check
bun run typecheck
bunx tsc --noEmit -p docs/src/core
bun run --cwd docs typecheck
```

`bun run typecheck` covers the kit and `tools/audit`; the docs app's pass covers
`docs/src/ui/detail/reference-specimens.tsx` (step 8), which the `docs/src/core` project does
not include.

**By eye**, on `components/chat` (its "Attachments" example and the detail stage with the
`streaming` knob), on the variant routes `components/chat/stopcontrol`,
`components/chat/composertools` and `components/chat/entertosend`, and on
`components/textarea/growing`: web, iOS and Android; light and dark; solid and glass; a
desktop width and a 390 px phone width.

- The one-line well is still 46 px, and 44 px in `assistant`.
- The editor grows a line at a time to seven and then scrolls, with no clipped last line and no
  scrollbar before the limit, and shrinks when lines are deleted. On iOS and Android the hidden
  text and the input agree on the height at every line count.
- Send and Stop are the same tile; the square reads at 13.
- With a pointer: press Send, the reply starts, focus is on Stop; press it, focus is in the
  editor when the draft is empty.
- On a touch device: after Send the keyboard stays up.
- Tools wrap at 390 px with Send on the bottom line at the trailing end.
- In the default layout the staged chips sit above the well, 8 px from it.
- A physical keyboard on the web sends with Enter where `sendsOnEnter` is set; a phone browser
  does not.

## 11. Acceptance criteria

- [ ] No new export; `bun run check:api` passes with the snapshot untouched.
- [ ] Every existing `ChatComposerProps` prop keeps its meaning; `test/chat.test.tsx`,
      `test/chat-terminal.test.tsx` and `test/chat-look.test.ts` pass with only the edits of
      section 10.
- [ ] Without `onStop`, `streaming` and `tools`, a composer with no staged file renders today's
      tree in every layout, apart from the editor's hidden sizing text and its height styles.
- [ ] With `onStop`, the control is Stop while `pending` or `streaming`, is named `stopLabel`,
      calls only `onStop`, and is one node across all its forms.
- [ ] `disabled` shows a disabled Send; `sendDisabled` never disables Stop.
- [ ] `streaming` blocks Send and leaves the draft, the attach control and the staged files
      usable; `pending` behaves as before.
- [ ] Inside `Chat`, a streaming message blocks Send only when `onStop` is passed.
- [ ] `sendsOnEnter` sends on Enter on the web with a fine pointer and nowhere else; Shift+Enter,
      composition, modifiers and repeats never send; the default composer still adds a line.
- [ ] A focused control never stays focused while disabled; `terminal` still refocuses its
      editor.
- [ ] The editor grows from one line to seven and then scrolls, on the web, iOS and Android.
- [ ] `Textarea maxRows` is documented, and a Textarea without it is unchanged.
- [ ] `tools` adds the action row, wraps at phone width, and keeps Send at the trailing end.
- [ ] Staged files are `Attachment` chips in a named list; the internal `Attachments` is no
      longer used by the composer.
- [ ] No `Platform.OS` in the shell, no web fork, no DOM access, no raw CSS; the pointer
      capability comes from `usePointerCoarse`.
- [ ] Solid and glass both render; the well's material is unchanged and nothing new paints a
      pane.
- [ ] The Chat detail spec has a live `streaming` knob and no dropped knob;
      `bun run v4:specs:check` passes.
- [ ] `chat.md` and `textarea.md` describe the new behaviour; no native text names the other
      platform; the generated docs and agent references are refreshed.
- [ ] The interactions registry, the audit plan row and the native-roles list carry the entries
      of section 8.
- [ ] The size figures are recorded before and after.
- [ ] The changeset is a `minor` naming only `@nannier/canvas`.

## 12. Risks and open questions

1. **`streaming` is also the hand-off's knob name.** `DECISIONS.md` section 4.6 names the prop
   `streaming`, and the hand-off's Chat has a `streaming?` knob that draws a caret in the reply
   (`tools/v4/handoff/cv-kit-data.js:60`, `:62`). The two meanings agree (a reply is being
   written) but live in different places. Decision: follow `DECISIONS.md`, bring the knob back
   and let the specimen set both (section 8, step 8). Objection for the owner: if the knob should
   stay message-only, rename the composer prop (`replying`) and keep the drop; that changes
   `DECISIONS.md` section 4.6 and nothing else in this phase.
2. **Enter cannot send on iOS and Android, even on a hardware keyboard.** React Native's key
   event has no modifiers and cannot be cancelled, and `submitBehavior` would also make the soft
   Return send. Decision: Return adds a line on both, documented. `DECISIONS.md` section 4.6 says
   "on a hardware keyboard"; on native that needs a key-command module in Canvas's own native
   code, which is a separate decision for the owner.
3. **The coarse-pointer rule.** A tablet browser with a hardware keyboard has a coarse primary
   pointer, so `sendsOnEnter` stays off there. Decision: accept it; the alternative makes a
   newline impossible on every phone browser. `terminal` keeps its older rule and does send on a
   phone browser's Return, which is unchanged behaviour.
4. **The default stays "Enter adds a line".** `test/chat-terminal.test.tsx:81-86`,
   `src/organisms/chat/chat.md:19` and Argus depend on it. Decision: opt in. Making it the
   default is a breaking change for a major.
5. **The hidden text and a native input may disagree by a pixel.** Decision: one mechanism on
   every platform, checked by eye at each line count on iOS and Android. If they disagree,
   register `src/atoms/textarea/textarea.shared.tsx` as a platform mechanism
   (`test/design-rules-shells.test.ts:100-113`) and set the measured height on the web only,
   leaving native growth to the platform under the same `maxHeight`.
6. **Staged files move above the well in the default layout.** It is the hand-off's position and
   a visible change. Decision: move them, under the v4 visual authority. `assistant` and
   `terminal` do not move.
7. **The stop glyph is an outline.** The kit's `Icon` strokes its glyphs, so `square` is an
   outlined rounded square. Decision: use it at 13. A filled square needs a new glyph through
   `tools/icongen/icons.ts`; add it only if the outline reads poorly on the primary tile.
8. **`tools` always makes a second row.** A single microphone gets a whole row. Decision: keep
   one rule; an inline placement that depends on measured tool width cannot be right on the first
   frame.
9. **One slot, packed from the leading edge.** shadcn.io pushes its menus to the trailing end
   beside Send. `DECISIONS.md` section 4.6 places `tools` beside the attach control. Decision:
   follow it. An app that wants a trailing group passes a kit `Row` with `between`
   (`src/atoms/layout/layout.shared.tsx:127`). Not verified that a `Row` fills the tools region.
   No later phase adds a slot: phase 21 packs its selectors from the leading edge and needs none
   (its section 9); a trailing group that does not fill is reported to the owner, not fixed by
   a second slot.
10. **`pending` and `streaming` differ on the attach control.** `pending` disables attaching and
    removing; `streaming` does not. Decision: keep `pending` exactly as it is and give
    `streaming` the lighter rule, since its draft is the next message.
11. **The thread does not read the root `streaming`.** Message choices lock on a streaming
    message only. Decision: leave the thread to phase 08, which settles it (its section 12,
    item 14): the thread keeps deriving from its messages.
12. **Seven lines is fixed.** Decision: no `maxRows` on `ChatComposerProps` until an app asks;
    the number lives in one constant.
13. **The hidden text holds the draft.** A test or an app query by text can now match it.
    Decision: narrow such queries to roles; the node is hidden from assistive tech.
14. **No announcement when the control flips.** Decision: none, to avoid speaking twice with the
    thread's indicator. A standalone `ChatComposer` with no thread gets only the name change.
15. **Phase 06 lands first.** Settled: `Attachment`, `AttachmentGroup` and their `tiny` metrics
    are its, and phases land in number order (`DECISIONS.md` section 2), so they exist when this
    phase lands.
16. **The size ceiling.** The sizing code and the action row are small, but `Chat` now imports
    `Attachment`. Decision: measure, and raise `JS_MAX_GZIP` with a comment only if crossed.
17. **`ChatComposer` accepts an undeclared `flush`** (`src/organisms/chat/chat.shared.tsx:575`).
    Not touched here.
