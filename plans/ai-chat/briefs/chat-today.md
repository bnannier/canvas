# The Canvas chat today

Reference brief for the AI-chat component phases. Everything below was read from the
repository at the state of 2026-12-05 (package version 4.9.0, `package.json`), on branch
`main`. Nothing was executed: no build, no generator, no test run. Behaviour claims come
from reading source and from reading what the tests assert, not from running them. Where
something was not verified the text says **UNVERIFIED**.

Conventions: paths are relative to the repository root, `file:N` is one line, `file:N-M`
a range. `chat.shared.tsx` means `src/organisms/chat/chat.shared.tsx`. "Hand-off" means
the vendored v4 design hand-off in `tools/v4/handoff`, which `CLAUDE.md` names the visual
authority.

---

## 1. Files and architecture

### 1.1 Files

| File | Lines | Role |
|---|---|---|
| `src/organisms/chat/chat.shared.tsx` | 648 | The whole component tree: data types, props, every internal piece, `createChat(skin, parts)`. |
| `src/organisms/chat/chat.styles.ts` | 172 | The `ChatSkin` interface, the one `webSkin`, every style constant and style function (default, assistant, terminal). |
| `src/organisms/chat/chat.logic.ts` | 36 | Pure helpers: `chatThreadRows`, `chatAtBottom`, `chatSubmitsOnEnter`, plus re-exports of Markdown logic under the old `chat*` names (`chat.logic.ts:1`). |
| `src/organisms/chat/chat-scroll.ts` | 58 | `useChatTailFollow`, the tail-following hook. |
| `src/organisms/chat/chat.tsx` | 32 | Web entry: calls `createChat(webSkin, {web parts})`, exports `Chat`, `ChatThread`, `ChatMessage`, `ChatComposer`, `Markdown` and the types (`chat.tsx:18-32`). |
| `src/organisms/chat/chat.ios.tsx`, `chat.android.tsx` | 32 each | Identical to the web entry except they import the `.ios` / `.android` builds of the injected parts and `iosSkin` / `androidSkin` (`chat.ios.tsx:5-18`, `chat.android.tsx:5-18`). |
| `src/organisms/chat/markdown.logic.ts` | 92 | `markdownBlocks`, `markdownRuns`, block/run types. |
| `src/organisms/chat/markdown.shared.tsx` | 64 | `createMarkdown(skin, parts, fillRoot)`, `MarkdownProps`, `MarkdownParts`. |
| `src/organisms/chat/markdown.styles.ts` | 51 | `MarkdownSkin`, web skin, terminal styles. |
| `src/organisms/chat/chat.md` | 209 | The docs source (prose, examples, Do and Don't). Examples are generated from it, see section 11. |
| `src/atoms/textarea/textarea.shared.tsx` / `.styles.ts` | 447 / 248 | The composer's editor (`embedded`, `terminal`, `composer` modes). |
| `src/organisms/index.ts:22` | | `export * from "./chat/chat.js"`, the public export. |

The web `chat.tsx` is "the base; Metro falls back to it on native" for other components
(see the comment in `src/atoms/textarea/textarea.tsx:4`), and each platform entry file is
the only place platform parts are chosen, in line with the `createX(skin, parts)` rule in
`CLAUDE.md`.

### 1.2 `createChat` and its parts

`createChat(skin: ChatSkin, parts: Partial<ChatParts>)` (`chat.shared.tsx:222`) is a factory
that closes over the skin and the injected parts and returns `{ Chat, ChatThread,
ChatMessage, ChatComposer }` (`chat.shared.tsx:647`). It does not return `Markdown`; each
entry file builds that separately with `createMarkdown` (`chat.tsx:31`).

`ChatParts` (`chat.shared.tsx:209-220`) = `MarkdownParts` (`Checkbox`, `DataTable`,
`Divider`; `markdown.shared.tsx:19`) plus:

| Part | Type | Used for |
|---|---|---|
| `Button` | `ComponentType<ButtonProps>` | Message actions, activity toggles, attach, send, question Back/Next/Submit. |
| `Textarea` | `ComponentType<TextareaProps & RefAttributes<RNTextInput>>` | Composer editor (ref used for terminal refocus) and the question custom-answer field. |
| `Spinner` | | "Uploading name..." line next to an uploading attachment (`chat.shared.tsx:261`). |
| `Chip` | | Attachment chips, both saved (message) and staged (composer) (`chat.shared.tsx:253`). |
| `Radio`, `RadioGroup` | | Single-choice questions. |
| `Checkbox` | | Multi-choice questions, and Markdown task lists. |
| `FormSection` | | Wraps a multi-choice question (title + "Select all that apply"). |
| `Switch` | | The "Select multiple" mode switch. |
| `Card` | | Frames the active question form (`QuestionFrame`, `chat.shared.tsx:390`). |

Defaults for every part are the web builds imported at the top of the file
(`chat.shared.tsx:10-18`). `DataTable` and `Divider` have no destructuring default in
`createChat` (`chat.shared.tsx:222`) so `createMarkdown`'s own web defaults apply when a
platform entry omits them (`markdown.shared.tsx:25`).

Two Markdown renderers are built inside `createChat` (`chat.shared.tsx:223-226`):
`Markdown` (document body skin, `fillRoot=false`) and `AssistantMarkdown` (the same, with
`body` replaced by the skin's `assistantBody` and `spacing: REPLY_SPACING`).

### 1.3 The `ChatSkin` interface (`chat.styles.ts:38-47`)

There is exactly one implementation, `webSkin` (`chat.styles.ts:145-155`);
`iosSkin = androidSkin = webSkin` (`chat.styles.ts:157-158`) because "conversation content
has no OS-specific control shape" (`chat.styles.ts:156`). Platform look comes only from the
injected parts.

| Member | Signature | What it styles | webSkin value |
|---|---|---|---|
| `message` | `(tokens, user: boolean) => ViewStyle` | The default-layout user bubble; `{}` for non-users. | `primary-soft` fill, radius `platformShape.web.bubble` (16), `borderBottomEndRadius` `bubbleTail` (4), padding 13 by 9 (`chat.styles.ts:146-148`). |
| `body` | `(tokens) => TextStyle` | Default-layout message text (plain user text, plain mode, question receipts). | 14 / 21.7, `foreground` (`chat.styles.ts:149`). |
| `label` | `(tokens) => TextStyle` | Author line, question titles in receipts. | 11 / 14, weight 500, `subtle-foreground` (`chat.styles.ts:150`). |
| `muted` | `(tokens, error?) => TextStyle` | Provider text, "Reply failed", "Upload failed", attachment notices, question counter, "Answers sent". | 11 / 14, `subtle-foreground`; `destructiveText(tokens)` when `error` (`chat.styles.ts:151`). |
| `assistantMessage` | `(tokens) => ViewStyle` | The `assistant` layout's user bubble. | `muted` fill, radius `assistantBubble` (10), padding 16 by 12 (`chat.styles.ts:153`). |
| `assistantBody` | `(tokens) => TextStyle` | `assistant` layout text and its Markdown body. | 15 / 21 `foreground` (`chat.styles.ts:154`). |

Everything else (frame, rows, composer, terminal) is exported as module-level style
constants or functions in the same file, not through the skin, and is read directly by
`chat.shared.tsx` through `import * as s` (`chat.shared.tsx:24`).

### 1.4 Internal pieces and where they live

All line numbers are `chat.shared.tsx` unless stated.

| Piece | Component / helper | Lines | Notes |
|---|---|---|---|
| Thread (scroll port + list) | `Thread` (internal, `framed` flag) | 507-573 | `ChatThread` is `<Thread framed />` (503-505). |
| Thread frame | `Frame = framed && !terminal ? GlassSurface : View` | 521, 530 | |
| Empty state | inline `<View style={s.empty}>{emptyState}</View>` | 555 | Shown only when `!messages.length && !pending`. |
| Message row (dispatcher) | `MessageRow` | 450-453 | `activity` goes to `ActivityRow`, everything else to `SpokenRow`. |
| Message (public) | `ChatMessage` | 411-413 | `<MessageRow {...props} />`; no anatomy. |
| Message layout (spoken) | `SpokenRow` | 455-499 | Roles, author line, bubble, notice, attachments, actions, streaming, error. |
| Bubble | inline `GlassSurface layer="content"` | 465-467 | User turns only, not terminal. |
| Author line | inline `View style={s.identity}` | 478-482 | Avatar slot (`providerIcon`), author, provider. |
| Markdown body | `Markdown` / `AssistantMarkdown` | 223-226, 464 | Assistant/system replies; user and `plain` are `Text selectable`. |
| Streaming indicator | `<Thinking label="Responding…" />` | 493 | There is **no streaming cursor** (see 4.3). |
| Pending indicator | `<Thinking label={pendingLabel} icon={pendingIcon} />` | 568 | After the list, inside the scroller. |
| Thinking (dots) | `Thinking` | 228-246 | Three dots + label, `progressbar`. |
| Notice (callout) | inline `GlassSurface static layer="content"` | 485 | Default layout only; muted text elsewhere (495). |
| Attachments row | `Attachments` | 248-266 | Used for saved (message) and staged (composer) files. |
| Action row | inline | 487-491 | Buttons from `message.actions`. |
| Question form | `Questions` | 268-409 | Wizard, receipt, history. Sub-states below. |
| Activity line | `ActivityRow` | 415-430 | One muted line that expands to Markdown. |
| Folded activity group | `ActivityGroup` | 432-448 | Several activity lines in one. |
| Folding logic | `chatThreadRows` | `chat.logic.ts:5-19` | |
| Composer | `Composer` (internal, `framed` flag) | 579-625 | `ChatComposer` is `<Composer framed />` (575-577). |
| Composer variants | default / `assistant` ("desk") / `terminal` | 589, 603-612 | Chosen by style objects, one component. |
| Footer | inline | 621 | `footer` ReactNode under the surface. |
| Meta line | inline | 620 | `assistant` only. |
| Attach button | inline `Button` | 610 | |
| Send button | inline `Button`, 3 forms | 614-617 | |
| Root | `Chat` | 627-646 | `Thread` + `Composer` in one frame, plus the anatomy scope. |
| Tail follow | `useChatTailFollow` | `chat-scroll.ts:6-57` | |
| Enter rule | `chatSubmitsOnEnter` | `chat.logic.ts:28-36` | |

`Questions` sub-states (all in `chat.shared.tsx`):

| Sub-state | Lines | Rendered when |
|---|---|---|
| Position (controlled or local) | 271-273 | always; clamped to `[0, questions.length-1]`, non-finite becomes 0 |
| Submitted receipt | 334-345 | `message.questionsSubmitted` |
| Disabled history (all questions read-only) | 385 | `message.questionsDisabled` (and not submitted) |
| Active form (one question + counter + Back/Next/Submit + mode switch) | 386-408 | otherwise; no question renders `null` (386) |
| Single-choice question | 373-380 | `RadioGroup` + trailing "Write my own answer" radio |
| Multi-choice question | 370-372 | `FormSection` + `Checkbox selection` per option + "Write my own answer" checkbox |
| Custom answer editor | 381 | `Textarea dense`, `rows=3`, `maxLength=1000`, shown when `__custom` selected |
| "Select multiple" switch | 346-358, 382, 406 | single-choice questions only (hidden on `multiple` questions) |

### 1.5 Context and wiring

- `ChatAnatomyContext` (201) carries the four anatomy targets from `Chat` down to `Thread`
  and `Composer`; standalone pieces see `undefined` (193-195 comment).
- `useFillStyle("Chat" | "ChatThread" | "ChatMessage" | "ChatComposer")` gives each root the
  FILL sizing nature (`chat.shared.tsx:457, 509, 585, 629`). No chat component takes
  `MeasureProps` (no `sm`, `start`, ...): confirmed by the props lists in section 2.
- `Chat` renders `Thread` and `Composer` with the same props object (`{...props}`), then
  overrides `style`, `testID` and `framed` (642-643). Props that exist on both halves
  (`disabled`, `pending`, `terminal`, `assistant`, `testID`) therefore reach both.
- None of the four components uses `forwardRef`; there is no imperative handle (grep of
  `src/organisms/chat` for `forwardRef` found nothing).

---

## 2. Public API

Public exports of the package from this folder (`src/organisms/index.ts:22`,
`tools/api/manifest.ts:29-42`, fixture `test/fixtures/public-api.json:85-96, 238-239`):
values `Chat`, `ChatThread`, `ChatMessage`, `ChatComposer`, `Markdown`; types `ChatProps`,
`ChatThreadProps`, `ChatMessageProps`, `ChatComposerProps`, `ChatMessageData`,
`ChatAttachmentData`, `ChatQuestionData`, `ChatQuestionAnswerData`, `MarkdownProps`.
`chatThreadRows`, `chatAtBottom`, `chatSubmitsOnEnter`, `chatBlocks`, `chatRuns`,
`useChatTailFollow` and every style constant are **not** public (only tests import them by
path). `MarkdownParts`, `MessageActionCallbacks` and `QuestionCallbacks` are not exported
(the last two are interfaces the public props extend, `chat.shared.tsx:55-70`).

The exported component doc strings are at `chat.tsx:20-27, 30`.

### 2.1 Data types

#### `ChatMessageData` (`chat.shared.tsx:73-105`)

| Field | Type | Required | Behaviour |
|---|---|---|---|
| `id` | `string \| number` | yes | React key and callback identity. Keep it stable while streaming (`chat.md:5`). `Questions` is keyed on it (484), so a changed id resets the form's local guards. |
| `role` | `"user" \| "assistant" \| "system"` | yes | `user` is the only role that is right-aligned, bubbled and plain-text. `assistant` and `system` share the left layout (476). Only `assistant` can show a question form (484). Default author name: `You` / `System` / `Assistant` (460). |
| `content` | `string` | yes | Markdown for `assistant` and `system`; literal for `user` or when `plain`. An empty `content` draws no body (483) but the rest of the message still draws (this is how attachment-only or action-only messages work). |
| `author` | `string` | no | Shown as an author line only when named (473-474); see 4.1. Also the summary label of an `activity` message. |
| `provider` | `string` | no | Muted text beside the author (481). Counts as "named". |
| `providerIcon` | `ReactNode` | no | App-supplied mark before the author text (479); not drawn in terminal. Anatomy part "Avatar" (479). The app must label the image. |
| `attachments` | `readonly ChatAttachmentData[]` | no | Saved files shown as chips (485-486, 492). |
| `actions` | `readonly { id: string; label: string; primary?: boolean }[]` | no | Buttons under the message; see 4.6. |
| `streaming` | `boolean` | no | Shows the "Responding..." indicator (493), disables actions (458) and question forms (287), suppresses the thread-level pending indicator (517, 568). |
| `questions` | `readonly ChatQuestionData[]` | no | Form under an `assistant` message only (484). |
| `questionAnswers` | `readonly ChatQuestionAnswerData[]` | no | Controlled answers. |
| `questionIndex` | `number` | no | Controlled zero-based position; omitted means local state (271). |
| `questionsSubmitted` | `boolean` | no | Read-only receipt with "Answers sent" (334-345). |
| `questionsDisabled` | `boolean` | no | Read-only history of all questions (385). |
| `error` | `boolean` | no | Adds a polite-live "Reply failed" label in the error ink (494). Does **not** recolour the body. |
| `notice` | `string` | no | Delivery or supplementary text: warning callout (default layout), muted line (assistant, terminal). For `activity` it is the second half of the summary (419). |
| `activity` | `boolean` | no | Work done rather than said: one muted expandable line; see 4.8. |

#### `ChatAttachmentData` (`chat.shared.tsx:27-33`)

| Field | Type | Required | Behaviour |
|---|---|---|---|
| `id` | `string` | yes | Key and `onRemoveAttachment(id)` argument. |
| `name` | `string` | yes | Chip text; accessible name `Open <name>` when `onOpen` exists, else `<name>` (258). |
| `uploading` | `boolean` | no | Adds a `Spinner` "Uploading <name>..." (261); chip not pressable (256); blocks sending and attaching in the composer (586, 610). |
| `error` | `boolean` | no | Destructive chip, "Upload failed" polite-live text (262), chip not pressable, blocks sending (586). |
| `notice` | `string` | no | Muted line under the chip, error ink if `error` (263). |

#### `ChatQuestionData` (`chat.shared.tsx:36-42`)

| Field | Type | Required | Behaviour |
|---|---|---|---|
| `id` | `string` | yes | Matches `ChatQuestionAnswerData.questionId`. |
| `title` | `string` | yes | Radio group label, multi-choice `FormSection` title, custom field label `Your answer: <title>` (381). |
| `multiple` | `boolean` | no | Checkboxes and always-visible Submit; hides the "Select multiple" switch (382, 388, 406). |
| `options` | `readonly { id; label; description? }[]` | yes | `__custom` is reserved: options with that id are filtered out and replaced by the built-in "Write my own answer" (371-372, 378-379). |

#### `ChatQuestionAnswerData` (`chat.shared.tsx:45-53`)

| Field | Type | Behaviour |
|---|---|---|
| `questionId` | `string` | Required. |
| `optionId` | `string` | Single-choice selection. `__custom` requires non-blank `customText`. |
| `optionIds` | `string[]` | Multi-choice selection. Must be non-empty, duplicate-free and known (299-308). |
| `multiple` | `boolean` | Set to `true` when a person switched a single-choice question to multi-select. Must be `true` or absent to be valid (303). |
| `customText` | `string` | Used when the selection includes `__custom`; at most 1000 characters (306), trimmed on submit (313). |

### 2.2 `ChatMessageProps` (`chat.shared.tsx:107-122`), extends `QuestionCallbacks` and `MessageActionCallbacks`

| Prop | Type | Default | Behaviour |
|---|---|---|---|
| `message` | `ChatMessageData` | required | |
| `onOpenAttachment` | `(attachment) => void` | none | Makes saved chips pressable; the app opens the file. |
| `plain` | `boolean` | false | Assistant text as literal `Text` (464). |
| `terminal` | `boolean` | false | Flat monospace transcript. |
| `assistant` | `boolean` | false | Desktop-window layout (ignored when `terminal`, 461). |
| `testID` | `string` | none | On the row root (476). |
| `onAction` | `(messageId, actionId) => void` | none | Absent callback disables actions (458). |
| `onQuestionAnswerChange` | `(messageId, answers) => void` | none | Both answer callbacks required for an editable form (297). |
| `onSubmitQuestionAnswers` | `(messageId, answers) => void` | none | |
| `onQuestionIndexChange` | `(messageId, index) => void` | none | Called when navigation changes (271). |
| `disabled` | `boolean` | false | Locks question forms and actions. |
| `pending` | `boolean` | false | Same. |

### 2.3 `ChatThreadProps` (`chat.shared.tsx:124-149`), extends the same two callback interfaces

| Prop | Type | Default | Behaviour |
|---|---|---|---|
| `messages` | `readonly ChatMessageData[]` | required | Rendered eagerly in a `ScrollView`, no virtualisation (531-569). |
| `onOpenAttachment` | fn | none | As above. |
| `pending` | `boolean` | false | Thread-level thinking indicator unless a message is `streaming` (568); also locks question forms and actions (561). |
| `pendingLabel` | `string` | `"Assistant is thinking…"` (507) | Indicator text and accessible name. |
| `pendingIcon` | `ReactNode` | none | Provider mark before the dots. |
| `label` | `string` | `"Conversation"` (507) | Names the scroll host and the list (538-539, 556). |
| `emptyState` | `ReactNode` | none | Centered when no messages and not pending (555). |
| `plain` | `boolean` | false | |
| `terminal` | `boolean` | false | |
| `flush` | `boolean` | false | Drops the frame (530). Applies to a standalone thread only (`framed && flush`); `Chat` applies it itself (641). |
| `assistant` | `boolean` | false | |
| `testID` | `string` | none | Frame root. |
| `style` | `LayoutStyle` | none | Parent composition only; width keys are a type error. |
| (inherited) | `onAction`, `onQuestion*`, `onSubmitQuestionAnswers`, `disabled`, `pending` | | `pending` is shared with the indicator above. |

### 2.4 `ChatComposerProps` (`chat.shared.tsx:151-188`)

| Prop | Type | Default | Behaviour |
|---|---|---|---|
| `value` | `string` | required | Controlled draft. |
| `onChangeText` | `(value) => void` | required | |
| `onSend` | `(value) => void` | required | Receives the trimmed draft; an attachments-only send passes `""` (test `chat.test.tsx:82-83`). The app clears the draft. |
| `terminal` | `boolean` | false | Bare prompt; Enter sends. |
| `autoFocus` | `boolean` | false | Forwarded to the Textarea (612). |
| `placeholder` | `string` | `"Message the assistant…"` (579) | |
| `composerLabel` | `string` | `"Message"` | Accessible name of the editor (612). |
| `sendLabel` | `string` | `"Send message"` | Accessible name of the send button (614-617). |
| `sendDisabled` | `boolean` | false | Blocks only sending (587). |
| `maxLength` | `number` | none | Hard cap passed to the native field (612; `showCount` is not used so Textarea does not soften it). |
| `pending` | `boolean` | false | Blocks sending, disables attach and chip removal (587, 607, 610); the draft stays editable. |
| `disabled` | `boolean` | false | Disables the editor, attach, chip removal and sending. |
| `onAttach` | `() => void` | none | Shows the attach button (610). |
| `attachments` | `readonly ChatAttachmentData[]` | none | Staged files shown above the editor row (607). |
| `onRemoveAttachment` | `(id) => void` | none | Adds a remove affordance to each staged chip. |
| `attaching` | `boolean` | false | Blocks attaching and sending (586, 610). |
| `footer` | `ReactNode` | none | Under the composer surface, outside the scroller (621). |
| `meta` | `string` | none | `assistant` only: muted end-aligned line under the surface (620). |
| `assistant` | `boolean` | false | |
| `testID` | `string` | none | |

`ChatComposer` (the component) is typed `ChatComposerProps & { flush?: boolean }`
(`chat.shared.tsx:575`), so a standalone composer accepts `flush`, but `ChatComposerProps`
does not declare it, so it is missing from the extracted props docs. See open questions.

### 2.5 `ChatProps` (`chat.shared.tsx:190`)

`interface ChatProps extends ChatThreadProps, ChatComposerProps {}`. Chat has one
component-level prop that exists only here by composition: `style` (thread's
`LayoutStyle`) lands on the outer frame (641). `Chat` forwards `testID` as `testID`,
`${testID}-thread`, `${testID}-composer` (641-643).

### 2.6 `MarkdownProps` (`markdown.shared.tsx:9-18`)

| Prop | Type | Behaviour |
|---|---|---|
| `children` | `string` | Untrusted source; nothing becomes HTML, a link or an image. |
| `compact` | `boolean` | Block gap 6 instead of 10; heading sizes 17 / 15 / 14 instead of 20 / 17 / 14 (`markdown.styles.ts:19, 30`). |
| `terminal` | `boolean` | 13 px monospace, flat horizontally scrolling tables. |
| `accessibilityLabel`, `testID` | `string` | Root view. |

---

## 3. Layout modes

All metrics are `src/organisms/chat/chat.styles.ts` unless noted. Corner values come from
`platformShape.web` (`src/style/platform-shape.ts:92`): `card` 16 (`shape.web.card`),
`composer` 16, `chatNotice` 10, `bubble` 16, `bubbleTail` 4, `assistantComposer` 12,
`assistantBubble` 10. Tokens are the v4 hand-off values in `src/style/tokens.ts`
(dark: `card` `#12121a`, `surface-sunken` `#0e0e15`, `secondary` `#1e1e29`,
`subtle-foreground` `#7f7f93`, `field-border` `rgba(255,255,255,.16)`; `tokens.ts:306-332`).

### 3.1 Default card (the hand-off look)

| Part | Metric |
|---|---|
| `Chat` root | FILL; `flexGrow 1, flexShrink 1, flexBasis auto, minHeight 0, overflow hidden` (`:51`); frame = `card` fill, 1 px `border`, radius 16 (`:55`). The parent must bound the height (docs "Bound the thread", `chat.md:197-208`). |
| Thread scroller | content padding 16, `gap 14` (`:53`), blocks `gap 14` (`:75`). |
| Message row | assistant: `paddingEnd: 14%`; user: right-aligned, `paddingStart: 14%` (`:59-60`), so a bubble is at most about 86% wide. |
| Message content | parts stack `gap 6` (`:61`); user content `alignItems: flex-end` (`:62`). |
| Assistant reply | plain text 14 / 21.7 `foreground` (`:149`), no frame; Markdown compact. |
| User bubble | `primary-soft` fill, 16 radius, trailing-bottom corner 4, padding 13 by 9 (`:146-148`); plain text only. |
| Author line | only on a reply the app names (`author`, `provider` or `providerIcon`); user turns never get one in this mode (473-474). 11 / 14 weight 500 `subtle-foreground`; provider text 11 / 14 `subtle-foreground`. Row `gap 6`, wraps (`:64`). |
| Notice | warning callout: `warning-soft` fill, radius 10, padding 8 by 10, `gap 8`, `circleAlert` 14 in `warning`, text 12 / 17.4 `muted-foreground` (`:70-71`; component 485). |
| Attachments (message) | chip row `gap 8`, `compact` gap 6 (`:65, 69`); each chip a kit `Chip` with a decorative paperclip 14. |
| Actions | row `gap 6` wrap (`:68`); `Button small`, `primary` or `secondary` (488). |
| Thinking indicator | `thinking` row `gap 8`, min height 24, wrap (`:94`); dots 5 px, `gap 3`, `subtle-foreground` (`:96, 98`); label 13 / 18 `muted-foreground` (`:95`). In the thread it sits under the list with `paddingVertical 4` (`:84`). |
| Empty state | `flexGrow 1`, centered both ways, `paddingVertical 16` (`:93`), the hand-off's `flex:1; display:grid; place-items:center`. |
| Composer | outer: `padding 10, gap 8, borderTop 1 border` (`:76`); surface: radius 16, 1 px `field-border` (`ring` focused), `surface-sunken` fill, `padding 6, paddingStart 12, gap 8`, `overflow hidden` (`:78`); row `flexDirection row, gap 8, alignItems flex-end` (`:79`). Editor `Textarea embedded composer small rows=1` = 14 / 22, 5 px vertical padding, 0 horizontal, min height 32 (`textarea.styles.ts:240-243`), capped at `maxHeight 160` (`:82`). Attach: `Button ghost mediumIcon circle` paperclip 16. Send: `Button primary composerSend mediumIcon circle`, `arrowUp` 15. Surface height one-line = 32 + 2*6 + 2*1 = 46 (pinned by `chat-look.test.ts:49-62`). |
| Footer | `flexShrink 0, gap 8` under the surface (`:83`). |

### 3.2 `assistant` (the Claude desktop window layout)

`desk = assistant && !terminal` (`chat.shared.tsx:461, 518, 589`). Reference card
`claude-desktop-chat` in `tools/native/liquid-motion.md:1248` (measured on the Claude
desktop window, 2026-11-08). Introduced by commit `ef15bbac2` (changelog `CHANGELOG.md:136-142`).

| Part | Metric |
|---|---|
| Column | thread content and composer share one centered column: `width 100%, maxWidth 816` (768 composer box + 2 x 24 gutter, `:102-105, 120`), `alignSelf center`. |
| Thread content | `paddingHorizontal 40` (24 gutter + 16 inset), `paddingVertical 24` (`:121`). |
| Narrow | measured container width under `NARROW_WIDTH` 480 (`:117`; measured with `useContainerWidth` at 519-520, 590-591): thread gutter 12 + 4 = 16, composer gutter 12 (`:122-124`). |
| Assistant row | `paddingStart 4` (so text starts 20 in from the composer edge) (`:109, 126`). Text 15 / 21 (`:154`). Markdown spacing: paragraphs 12 apart, list items 0 (`REPLY_SPACING`, `:114`). |
| User row | right-aligned, `paddingStart 20%` (`:125`), bubble = `assistantMessage`: `muted` fill, radius 10, padding 16 by 12 (`:153`). Tint passed to `GlassSurface` is `tokens.muted` (466). |
| Author line | shown on any named turn, the user's too (473-474). |
| Rhythm | a turn that changes speaker sits `TURN_GAP` 40 above, same-speaker blocks `BLOCK_GAP` 20 (`:111-112`, applied as a `marginTop` wrapper, 562-565). The pending indicator gets `TURN_GAP` when messages exist (568). `assistantBlocks` has no `gap` (`:128`). |
| Notice | not a callout: muted 11 / 14 line **after** actions and attachments (495). |
| Attachments | non-compact, after the actions (492). |
| Actions | `Button small`, `outline` unless `primary` (488). |
| Activity line | `paddingStart 4`, label 14 / 21 `muted-foreground` (`:132-134`). |
| Question stack | `gap 28` instead of 14 (`:130-131`). |
| Composer | no divider; `paddingHorizontal 24, paddingTop 4, paddingBottom 16, gap 8` (`:135`); surface radius 12, 1 px `border` (`ring` focused), `surface-raised` fill, `paddingVertical 5, paddingHorizontal 6, gap 8`, shadow `#000` opacity .08, radius 12, offset (0, 2) (`:137-140`); row `gap 4` (`:141`). Textarea `composer` (not `small`): 15 / 20, 6 by 8, min 32 (`textarea.styles.ts:241-243`), box height 44 (pinned `chat-look.test.ts:152-161`). Attach icon is `plus` 16. Send is a quiet disabled ghost circle until `canSend`, then `primary` circle without `composerSend` (616-617). |
| Meta line | `meta` 12 / 16 `muted-foreground`, `alignSelf flex-end`, `paddingHorizontal 4` (`:143`); drawn only when `desk` (620). |

### 3.3 `flush`

`flush` style = transparent fill, no border, radius 0 (`:57`). Applied to the `Chat`
root (not in terminal, 641), to a standalone `ChatThread` (`framed && flush`, 530) and to
a standalone `ChatComposer` (624, via the undeclared prop). It does not touch the default
composer's top hairline (`:76`) or the assistant layout metrics. Documented combination:
`assistant flush` for Wizard and Drawer bodies (`chat.md:9`, `wizard.md:81`).

### 3.4 `terminal`

Flat transcript on the host's fill (no `ChatFrame` surface, no frame; 530, 639).

| Part | Metric |
|---|---|
| Content | `padding 12 by 10, gap 10` (`:161`); blocks `gap 12` (`:163`); a message `gap 4, flexGrow 1` (`:162`). |
| Type | `TERMINAL_FONT` 13 / 20 (`:165`); label = same with weight 600 (`:166`); muted = `muted-foreground`, or error ink (`:167`). |
| Author line | always drawn: glyph + author: `❯` user, `●` assistant, `·` system, then the provider (480-481). Avatar not drawn. |
| Bubble | none; user text is plain and keeps whitespace (test `chat-terminal.test.tsx:59-68`). |
| Actions | `Button small`, `outline` unless primary; row `gap 8` (`:72`, 487-491). Attachments after the actions, non-compact. Notice and "Reply failed" as monospace muted lines. |
| Activity | never folded (`chatThreadRows(messages, true)`, `chat.logic.ts:10`); each line expands to `Markdown terminal`. |
| Questions | framed by a plain `View`, not the `Card` (390). |
| Composer | outer `borderTop 1` (ring colour when focused), inner surface a plain `View` with `borderBottom 1` (ring when focused), `padding 12 by 10, gap 8` (`:168-169`); row `alignItems flex-start, gap 8` (`:171`); `❯` prompt (hidden from assistive tech, 609); Textarea `terminal` (13 / 20 mono, zero padding, implies `embedded`, `dense`); **Send** is `Button ghost small` with a monospace "Send" face (614). Footer padded 12 / 10 (`:170`). |
| Enter | hardware Enter sends, Shift+Enter inserts a newline (597-602). |

### 3.5 `plain`

`plain` (on `Chat`, `ChatThread`, `ChatMessage` only, not the composer) makes assistant
and system text a literal `Text selectable` at the layout's body style (464); user text is
always literal. Activity details stay Markdown. Used by the docs Chat template
(`docs/src/core/data/templates/chat.tsx:70`) and Argus (`ProjectClarificationDialog.tsx:146`).

---

## 4. Message rendering pipeline

### 4.1 Roles, author and provider

- `user` right-aligned bubble (default and `assistant`) or `❯` row (terminal). `assistant`
  and `system` are left-aligned and rendered identically except the default author name
  (460) and the terminal glyph (480).
- Author line rule (468-474): `named = !!author || !!provider || providerIcon != null`;
  `identified = terminal || (named && (desk || !user))`. So default layout: replies only;
  `assistant`: any named turn; terminal: every turn, with defaults `You`, `System`,
  `Assistant` (460).
- The hand-off draws the author line as `author · provider` in one span
  (`cv-kit-code3.js:131`); Canvas draws two sibling `Text`s with a row gap (480-481).
- `providerIcon` is a free `ReactNode`; Canvas draws no default avatar. The hand-off's base
  preview draws a 28 px sparkles tile (see 12.1); the code-driven Chat does not.

### 4.2 Markdown grammar (`markdown.logic.ts`, `markdown.shared.tsx`)

Block parser `markdownBlocks` (`markdown.logic.ts:35-74`), line oriented, no nesting:

| Block | Syntax recognised | Notes |
|---|---|---|
| Fenced code | opening line `` ``` `` or `~~~` (3+), up to 3 leading spaces (`:42`); closes on the same character with equal or greater length and nothing else on the line (`:44`) | The info string (language) is discarded. An **unclosed** fence at end of input is emitted as a code block (`:72`), which is what makes a streaming code block render (pinned by `chat.test.tsx:55`). |
| Table | a line containing `|` followed by a delimiter row of the same cell count, each cell `:?-{3,}:?` (`:51`); body rows continue while non-blank and containing `|` (`:53`) | Cells honour `\|` and `|` inside backtick spans (`:13-33`). Alignment colons are accepted and ignored. |
| Rule | `---`, `***`, `___`, 3+ (`:56`) | |
| Heading | `#` to `######` followed by whitespace, optional closing hashes (`:57`) | `accessibilityRole="header"`, `aria-level` (`markdown.shared.tsx:58`). |
| List item | `-`, `*`, `+`, or `1.` / `1)` (`:58`) | Each item is its own block. Ordered marker keeps the source number (`${n}.`), bullet is `•` (`:65`). Indent = leading whitespace (tab = 4) / 2, capped at 6 (`:66`), rendered `paddingStart 16 x level`. |
| Task item | list item starting `[ ]` or `[x]` (`:64`) | Rendered as a disabled `Checkbox selection small` (`markdown.shared.tsx:57`). |
| Quote | `>` (`:59`) | One block per line, not merged, no nesting. |
| Paragraph | everything else; consecutive lines are joined with `\n` (`:39`) | |

Inline parser `markdownRuns` (`:77-92`): only `` `code` ``, `**strong**` and `*emphasis*`,
matched by one regex (`:79`) with no nesting, no `__strong__` or `_em_`, no escapes.
Anything else (HTML, `[text](url)`, `![img](url)`, autolinks, strikethrough, hard breaks)
is literal text; tests pin that no `img`, `a`, `script`, `iframe` is ever created
(`chat.test.tsx:48-58`, `markdown.test.tsx:38-45`). Text is `selectable`.

Rendering skin (`markdown.styles.ts`): body 14 / 21.7; headings 600 at 1.3 leading, sizes
`[20,17,14]` (compact `[17,15,14]`), level 1 in `DISPLAY_FONT`, levels 4-6 use the level 3
size (`:30-37`); strong 600, emphasis italic; inline code `MONO_FONT` 12.6 on `secondary`
fill, **no padding or radius** (`:26`); quote = 2 px start border + 10 start padding
(`:27`); list gap 8, marker `subtle-foreground` (`:21, 23`). Tables are the kit `DataTable
compact stacks` (`markdown.shared.tsx:54`); in terminal a hand-built flat `role="table"`
inside a horizontal `ScrollView` (`:43-53`). A rule is the kit `Divider`.

Streaming implication: the whole string is re-parsed and the whole block list re-rendered
on every content change (`useMemo` on `children`, `markdown.shared.tsx:28`). No incremental
parse, no memoised blocks, no per-block keys beyond the index (`:32-37`). An unclosed
`**` shows literal asterisks until closed; a half-typed table stays a paragraph until its
delimiter row arrives.

### 4.3 Streaming, pending, error, notice

| State | Source | What draws | Lines |
|---|---|---|---|
| Streaming | `message.streaming` | Content as-is, then `Thinking "Responding…"` inside the message. | 493 |
| Pending | `pending` and no message streaming | `Thinking` (label `pendingLabel`, optional `pendingIcon`) under the list, inside the scroller. | 517, 568 |
| Error | `message.error` | `Reply failed` text, `accessibilityLiveRegion="polite"`, error ink; body unchanged. | 494 |
| Notice | `message.notice` | Default: warning callout between the questions and the attachments; assistant/terminal: muted line last. | 485, 495 |

`Thinking` (228-246): a `View` with `accessibilityRole="progressbar"`, label, `busy: true`
and `aria-busy`, three 5 px dots driven by `LoopView` opacity on a `createLoopChannel({ period: 1200 })`
(231-243): each dot `inputRange [0, .25, .5, 1]` to `outputRange [.35, 1, .35, .35]` with
`offset: index / 6`. Under Reduced Motion the channel is parked at 0.4 and not played (235).
The loop runs outside React render (no state), and stops on unmount.

**There is no streaming caret or cursor.** The hand-off draws one (see 12.4); Canvas shows
only the "Responding..." dots below the text. No message-level `reasoning`, `thinking`
content, tool-call part or step list exists either: the only structured extras are
`activity`, `actions`, `questions`, `attachments`, `notice`.

### 4.4 Attachments

Message attachments: `<Attachments compact>` in default layout between notice and actions
(486) and non-compact after actions in assistant and terminal (492). Each is a `Chip` with a
decorative paperclip (254), `onPress` only when `onOpenAttachment` is set and the file is not
uploading or failed (256), `onRemove` only in the composer (257). Composer staged files:
`Attachments` with `onRemove`, disabled when `disabled || pending` (607); staged chips are
**not pressable** (no `onOpen` is passed there). Canvas never reads, uploads or opens a file
(`chat.md:25`).

### 4.5 Message markdown versus user text

User messages are always `Text selectable` (464): `**bold**` and `` `code` `` are shown
literally. The hand-off runs the user turn through `mdi` (bold and inline code,
`cv-kit-code3.js:120, 131`). See section 12.

### 4.6 Actions

`message.actions` renders `Button small` per action: `primary={action.primary}`,
`secondary` (default layout, non-primary) or `outline` (assistant, terminal, non-primary)
(488). `onPress` calls `onAction(message.id, action.id)` unless disabled. `actionsDisabled =
disabled || pending || message.streaming || !onAction` (458); in a thread `pending` is
`pending || some message streaming` (561). Actions never submit the draft or an answer.

### 4.7 Question form state machine (`Questions`, 268-409)

Inputs: `message.questions`, controlled `questionAnswers`, controlled or local position,
flags `questionsSubmitted`, `questionsDisabled`, `streaming`, thread `disabled`/`pending`,
and the three callbacks. Output: callbacks only; Canvas stores nothing except the local
position (when `questionIndex` is undefined) and two refs.

States:

1. **Locked** (`locked = busy || questionsDisabled || questionsSubmitted`, 296; `busy` =
   `disabled || pending || streaming`, 287). `editable = !locked && both answer callbacks`
   (297). An uneditable form renders disabled controls and nothing calls back.
2. **Submitted receipt** (334-345): per question the title (`label`), a "Multiple answers
   selected by you" line when the question was single-choice but the answer carries
   `multiple` (340), each selected label or custom text, then "Answers sent" (polite live).
3. **History** (`questionsDisabled`, 385): every question and option, disabled, with the
   custom editor `readOnly` and the mode switch disabled; no counter, no Back/Next/Submit.
4. **Active** (386-408): `Card flat selected compact testID="chat-active-question"` (a plain
   `View` in terminal) with: counter `View` (accessible, role text, `tabIndex -1`, label
   `Question i of n`, polite live, `FOCUS_RESET`; 392-394), the current question, and an
   action row: `Back` (label "Previous question", disabled at index 0), then `Next` or
   `Submit` (labels "Next question" / "Submit answer"), then the "Select multiple" switch
   (single-choice questions only).

Transitions:

| Event | Result |
|---|---|
| Radio chosen, not `__custom`, not last question | `advance(answer)`: normalise and save via `onQuestionAnswerChange`, then `setPosition(index + 1)` (375). |
| Radio chosen, `__custom` or last question | `change(answer)`: save only (376). |
| Checkbox toggled | `change` with `optionIds` (365-368); adds `customText: ""` when `__custom` selected. |
| Custom text edited | `change` with the text sliced to 1000 (381). |
| `Next` (shown when not `showSubmit` and `valid` or custom selected, 389) | `advance(answer)`. Disabled until `valid`. |
| `Submit` (shown for multi-choice or last question, 388) | `advance(answer)`; on the last question: if any earlier question is not valid, jump to the first unresolved (329-330), else `submitted.current = true` and `onSubmitQuestionAnswers(id, all normalised answers)` (331-332). |
| `Back` | `setPosition(index - 1)` guarded by `advancing`. |
| "Select multiple" on | answer becomes `{ multiple: true, optionIds: [...selected], customText? }` (352); off: first selected choice (354-355). |

Guards: `advancing.current` (index being left) blocks double activation until the controlled
index catches up (281-285 resets on index change); `submitted.current` blocks a second final
submit; a busy period that ends without `questionsSubmitted` clears both so retry works
(289-295). Index change moves focus to the counter via `focusInto` (283). Validity
(`valid`, 299-308): non-empty, no duplicates, `multiple` false/absent for single answers,
only known option ids, `__custom` needs non-blank text under 1000 characters.
`replacing` rebuilds answers in question order (315-318). All of this is pinned by
`test/chat.test.tsx` (see section 10).

### 4.8 Activity lines and folding

`message.activity` rows ignore `role`, `provider`, `providerIcon`, `actions`, `attachments`,
`questions`, `error` and `streaming` display (`MessageRow`, 451). They draw
(`ActivityRow`, 415-430): a `Button plainLink start` whose label is
`[author ?? "Activity", notice].filter(Boolean).join(" · ")` (419), a trailing
chevron-right or chevron-down 12 px in `subtle-foreground`, `aria-expanded`, disabled when
`content` is empty (424); expanded: `Markdown compact` (or terminal) inside a 2 px start
hairline, 12 start padding, 8 start margin (`:91`). Accessible name:
`<summary>, show|hide details` (423). A streaming activity message still counts for the
thread-level "any message streaming" (517).

`chatThreadRows(messages, terminal)` (`chat.logic.ts:5-19`) walks once: a run of 2 or more
consecutive `activity` messages becomes one row with `items`; a single activity message is
a normal row; in terminal nothing folds. It keeps the original index of the run's first
message and preserves object identity (`chat-activity-grouping.test.tsx:12-25`), and is
linear (test reads each `activity` getter at most twice, `:27-41`). `ActivityGroup`
(432-448): one `Button plainLink` whose text is the authors joined with `, ` (numberOfLines
1), accessible name `<n> steps: <summary>, show|hide details` (441), expanding to nested
`ActivityRow`s (no `listitem` role on nested ones, 422). Open state is local `useState`,
keyed by the first message's id (560): a run that grows keeps its open state and its
nested rows' state (test `chat-activity-grouping.test.tsx:64-82`).

---

## 5. Scrolling

### 5.1 Structure

`Thread` renders a React Native `ScrollView` (531-569) with `keyboardShouldPersistTaps="handled"`,
`nestedScrollEnabled`, `scrollEventThrottle={32}`, `accessibilityLabel`/`aria-label` =
`label`, `tabIndex` from `useScrollFocus("vertical")`. Messages are mapped eagerly into a
`View` with `listProps({ label })` (556); there is no `FlatList`, `FlashList` or windowing.
The pending indicator is a sibling of that list inside the scroller (568).

### 5.2 `useChatTailFollow` (`chat-scroll.ts`)

State in a ref: `{ following, offset, viewport, content }` (7), a pending rAF id (8), a
`mounted` flag (9). Constant: `chatAtBottom(offset, viewport, content) = content - viewport - offset <= 48`
(`chat.logic.ts:22-24`).

| Event | Handler | Effect |
|---|---|---|
| Mount | effect (19-27) | `mounted = true`, `requestFollow()`; unmount cancels the frame and clears the flag. |
| `requestFollow()` | 10-18 | No-op unless mounted, `following`, and no frame pending. Schedules one `requestAnimationFrame` that calls `scroll.current?.scrollToEnd({ animated: false })` if still following. Coalesces streaming updates and both size callbacks into one move. |
| ScrollView `onLayout` | 29-34 (called from `chat.shared.tsx:541-545`) | Stores viewport height; if already at the bottom by the stored offset/content, `following = true`; `requestFollow`. |
| `onContentSizeChange` | 35-40 (546-549) | Stores content height; at-bottom check against the stored offset; `requestFollow`. |
| `onScroll` | 41-55 (550-552) | At bottom: `following = true`. Else if `offset < previousOffset - 1`: `following = false` (only real upward movement pauses). Stores all three numbers. If following and (resized or just resumed) it requests a follow. |
| Messages / pending / label / icon change | effect (513) | `requestFollow()` on every render where those props changed identity. |

Constants: 48 px threshold, 1 px upward tolerance, one frame coalescing, non-animated
(`animated: false`), event throttle 32 ms. The follow is `scrollToEnd` of the
`ScrollView`, never a spring. Reduced Motion is irrelevant to scrolling since nothing is
animated (`chat.md:17`).

On web the scroll host is the first element child of the thread `testID` node and
`scrollToEnd` becomes `scroll({ top, left: 0, behavior: "auto" })` (test
`chat-scroll.test.tsx:145-179`).

### 5.3 Keyboard focus of the thread

`useScrollFocus("vertical")` (`src/style/use-scroll-focus.ts:9-27`) tracks viewport and
content height and returns `tabIndex 0` only while the content overflows (`-1` otherwise).
`useFocusFrame()` supplies the ring: the scroller gets `frame.target` handlers and
`FOCUS_RESET`, and `frame.innerRing()` draws a ring on the frame (570), because a ring on
a flush scroller inside a clipping frame would be hidden (`src/style/focus-frame.tsx:1-17`).
Pinned for e2e by `e2e/support/state-recipes.ts:2433-2440` (focus recipe on the
"Long conversation" example). Natively the frame ring is not drawn (focus-frame comment,
`:23-26`).

### 5.4 What does not exist today

- **No jump-to-latest / scroll-to-bottom button** and no unread or new-message indicator
  when the reader has scrolled up (grep of `chat.shared.tsx` and `chat-scroll.ts`: no such
  element).
- **No animated following** (explicit: `animated: false`, `chat.md:17`).
- **No imperative handle**: no `ref`, no `scrollToEnd`, `scrollToMessage`, or composer
  `focus()` for the app (no `forwardRef`).
- **No "scroll to message id"**, no anchor on prepend of older messages. Argus loads earlier
  messages with a Button outside Chat (`ChannelConversation.tsx:80`).
- No windowing or virtualisation, no `onEndReached` / `onStartReached`.
- No scroll position persistence, no scroll-state callback (`onScroll` not exposed).
- No sticky headers, date separators or unread divider.
- No live-region announcement of streamed text (no `aria-live` on the thread or message
  content; the only live regions are the ones listed in section 7).

---

## 6. Composer

### 6.1 Composition (`Composer`, 579-625)

```
outer View (fill style / composer style / terminal / assistant, onLayout for anatomy + width)
  Surface = terminal ? View : GlassSurface static layer="control" stateBorder={focused}
    [staged attachments row]  (attachments?.length)
    row:
      [terminal prompt glyph]  (terminal)
      [attach Button]          (onAttach)
      editor View > Textarea ref autoFocus terminal onKeyPress value onChangeText placeholder
                    accessibilityLabel rows={1} (dense | composer + small unless desk) embedded
                    maxLength disabled style={maxHeight 160} onFocus/onBlur
      send Button
  [meta Text]   (meta && desk)
  [footer View] (footer)
```

For a standalone `ChatComposer` the whole body is wrapped in a `GlassSurface layer="content"`
frame (624). `focused` is real focus or an `InteractionOverride`'s pinned focus
(`usePinnedFocus`, 584) and drives the surface's border colour.

### 6.2 Textarea modes it relies on

- `embedded` (`textarea.shared.tsx:151-152, 179-180`): bare editor, implies `flush`; no
  `GlassPane` (331), no border, transparent fill (329), `FOCUS_RESET` (345). The parent
  supplies the visible focus treatment (Chat's surface border).
- `composer` (`:91-96, 168-173, 337-339`): `composerText` / `composerField` / `composerMinHeight`
  (`textarea.styles.ts:240-243`): `small` is 14 / 22 at 5 by 0 in (the v4 entry), default is
  15 / 20 at 6 by 8 in; min height = 10 or 12 + rows x 22 or 20 = 32 for one row;
  `numberOfLines` = `rows ?? 1` (`:281`).
- `terminal` (`:89-90, 168`): `terminalText` mono 13 / 20, zero padding, `terminalMinHeight`
  (`textarea.styles.ts:246-248`); `embedded = props.embedded || props.terminal` so terminal
  implies embedded; Chat passes `dense: true` with it (612) which only affects the metrics
  if neither `terminal` nor `composer` wins (precedence `terminal > composer > dense`,
  `:168-173`).
- `dense` is used by the question custom-answer field (381).
- Growth: Textarea sets `minHeight` and Chat sets `maxHeight 160`; there is **no explicit
  auto-grow code** in Textarea or Chat (grep for `scrollHeight`, `contentSize`, `autoGrow`
  found none). Growth beyond one row therefore relies on the host `TextInput` behaviour on
  each platform. **UNVERIFIED** on web.
- Not exposed from Chat: `showCount`, `label`, `error`, `returnKeyType`, `onSubmitEditing`,
  `readOnly`, `systemFocus`, `rows`.

### 6.3 Send rules

```
filesPending = attaching || attachments.some(uploading || error)        (586)
canSend = !disabled && !sendDisabled && !pending && !filesPending
          && (value.trim().length > 0 || attachments.length > 0)         (587)
send() = if (!canSend) return; onSend(value.trim()); if (terminal) editor.focus()  (592-596)
```

- Blocks: empty and whitespace-only draft without files; `disabled`; `sendDisabled`
  (draft, attach and chips stay interactive); `pending` (draft stays editable); `attaching`;
  any staged file `uploading` or `error`.
- An attachments-only send calls `onSend("")` (test `chat.test.tsx:82-83`).
- The app owns clearing `value`, transport, cancel, retry, duplicate prevention.
- The send `Button` reflects `disabled={!canSend}`; assertions use `aria-disabled`.

### 6.4 Enter handling

Only in terminal (`chat.shared.tsx:597-602`): `chatSubmitsOnEnter(event)` is true for
`key === "Enter"` with `shiftKey === false` (the field must be present, so native soft
keyboard events that omit modifiers stay a newline), no alt/ctrl/meta, not `isComposing`,
`keyCode !== 229`, not `repeat`, not already `defaultPrevented` (`chat.logic.ts:28-36`).
It calls `event.preventDefault()` then `send()`. In the default and `assistant` layouts
Enter is **always a newline**; the only send path is the send button (test
`chat-terminal.test.tsx:81-86`). The Textarea wraps `onKeyPress` with `useInputEscapeBridge`
(`textarea.shared.tsx:210`).

### 6.5 Attachments, footer, meta, autoFocus

- Attach: shown when `onAttach` is passed; disabled while `disabled`, `pending`, `attaching`
  or any staged file is uploading (610); fixed accessible name "Attach files"; paperclip in
  default and terminal, `plus` in `assistant`. Canvas opens no picker; no paste or drop
  handling exists (grep for `onPaste|onDrop|clipboard` in the chat and Textarea folders: none).
- Staged chips: removable via `onRemoveAttachment(id)`, accessible name `Remove <name>`
  (supplied by `Chip`, test `chat.test.tsx:79`).
- Footer: arbitrary `ReactNode` below the surface, `gap 8`, anchored outside the scroller.
- Meta: `assistant` only (620). Plain `Text`, not interactive.
- `autoFocus`: passed straight to the Textarea; the docs example uses it for terminal.

### 6.6 What does not exist today

- **No stop / cancel control** (Argus renders its own "Stop run" Button inside `footer`,
  `argus/Apps/Argus/src/features/board/LiveWorkPanel.tsx:150-156`).
- **No model, effort, mode or provider menus** (`meta` is a read-only string).
- **No file paste or drag-and-drop**; **no image preview chips** (only name chips).
- **No suggestions or prompt chips** (the docs template builds them in `footer`,
  `docs/src/core/data/templates/chat.tsx:76-82`).
- No mention or slash-command UI, voice input, character counter, draft history.
- No Enter-to-send in the default or `assistant` layouts, no configurable send key.
- No `onKeyPress`, `onFocus`, `onBlur`, ref or `readOnly` pass-through.
- No message-level toolbar: copy, regenerate, edit, thumbs up or down, branch.

---

## 7. Accessibility

| Concern | Implementation |
|---|---|
| Thread landmark | Scroll host named `label` (default "Conversation") in both `accessibilityLabel` and `aria-label` (538-539). Keyboard stop only while overflowing (5.3). |
| List semantics | The message container is `role="list"` named `label` (`listProps`, 556; `listProps` defined in the shared list-semantics module under `src/style`, imported at `chat.shared.tsx:9`); each message row and each activity row/group is `role="listitem"` (`LIST_ITEM`, 422, 440, 476). Nested activity rows inside a group are not list items (422). The pending indicator is outside the list (568). Pinned: `chat-activity-grouping.test.tsx:43-62`. |
| Busy indicators | `Thinking` is `progressbar` with `accessibilityLabel` = its text, `accessibilityState.busy`, `aria-busy` (239); icon and dots hidden from AT (240-241). |
| Live regions | `Reply failed` (494), `Upload failed` (262), `Answers sent` (344), question counter (392), all `polite`. **Streamed message text is not announced.** |
| Question counter and focus | Counter `View` is `accessible`, `role text`, `tabIndex -1`, named `Question i of n`; when the index changes `focusInto(progress)` moves DOM focus (web, `preventScroll`) or the screen reader (native) there (283; `src/style/accessibility-focus.ts:87-93`). Pinned `chat.test.tsx:133`. |
| Question controls | `RadioGroup` with label = title (arrow navigation from the kit); `Checkbox selection` with `accessibilityLabel` = option label (kept stable when checked, changelog `df2879a`); `FormSection` group named by the title; Switch named "Select multiple"; Back/Next/Submit named "Previous question" / "Next question" / "Submit answer". |
| Buttons | Send, attach and remove have fixed or prop-supplied names (`sendLabel`, "Attach files", `Remove <name>`). Activity toggles name the summary plus show/hide and set `aria-expanded` (423, 441). |
| Terminal | Prompt glyph hidden (609). |
| Disabled | Text-entry state via the Textarea (`textEntryState`, `textarea.shared.tsx:287`); buttons expose `aria-disabled` (tests read it). |
| Focus after send | Only terminal returns focus to the editor (595); in other layouts focus stays on the send button. |
| Hard-coded English | Not parameterised: "Responding…", "Reply failed", "Upload failed", "Uploading <name>…", "Answers sent", "Select multiple", "Write my own answer", "Select all that apply", "Multiple answers selected by you", "No answer", "Back", "Next", "Submit", "Previous question", "Next question", "Submit answer", "Attach files", "Question i of n", "Your answer: <title>", "Activity", "You", "System", "Assistant", "N steps: ...". Only `label`, `pendingLabel`, `placeholder`, `composerLabel`, `sendLabel` are props. |

---

## 8. Materials

### 8.1 How each surface paints

The glass model and "solid is a complete appearance" are in `CLAUDE.md`. In code
(`src/style/glass-surface/material-resolution.ts:55-57`) a surface that is not `floating`
resolves to solid on the **web** (fallback `"design"`), even in glass mode. Nothing in Chat
is `floating`, so the web chat is always its solid skin. On iOS and Android the shared
renderer applies native material where supported.

| Surface | Primitive | Layer | Notes |
|---|---|---|---|
| `Chat` root frame | `GlassSurface layer="content"` (639-641), plain `View` in terminal | content | Skin style = `root` + `frame(tokens)` (`card` fill, border, radius 16) (`flush` removes). |
| Standalone `ChatThread` frame | `GlassSurface layer="content"` (521, 530) | content | Inside `Chat` the thread frame is a plain `View` (`framed={false}`). `layer="content"` is still passed to that `View` (530), an unknown prop to a host `View` (harmless but untidy). |
| User bubble | `GlassSurface layer="content" tint={primary-soft}` (default) or `tint={muted}` (assistant) (466) | content | Tint wins over the layer's. Solid on web. |
| Notice callout | `GlassSurface static layer="content" tint={warning-soft}` (485) | content, static | Default layout only. |
| Composer surface | `GlassSurface static layer="control" stateBorder={focused}` (603-606) | control, static | `stateBorder` keeps the focus ring colour as a real border over the material. In terminal `Surface` is a plain `View` that is nevertheless handed `static`, `layer`, `stateBorder` (606). |
| Standalone `ChatComposer` frame | `GlassSurface layer="content"` (624) | content | |
| Assistant replies, activity lines, author lines | none | n/a | "Assistant content and layout remain unfilled" (manifest). |
| Question frame | kit `Card flat selected compact` | n/a | The Card owns its own material. |
| Markdown tables / checklists | kit `DataTable`, `Checkbox` | n/a | Own treatment. |
| Editor | `Textarea embedded` | n/a | No `GlassPane` when embedded (`textarea.shared.tsx:331`); the composer surface is the material. |

Solid mode: every surface renders the plain box, so the solid tree is the skin itself.
The `assistant` composer's shadow is a literal `shadowColor "#000"` and `surface-raised`
(`chat.styles.ts:137-140`); `surface-raised` is the hand-off's `--sf4` (`tokens.ts:321, 361`).

### 8.2 Manifest entries (`tools/materials/manifest.ts:7-11`)

| Name | roles | `target` | `unpaintedVariants` |
|---|---|---|---|
| `Chat` | `inherited`, `liquid` | Static content message bubbles and inherited conversation layout; existing native controls own material. | Assistant content and layout remain unfilled. |
| `ChatThread` | `inherited`, `liquid` | same | same |
| `ChatComposer` | `inherited`, `liquid` | same | same |
| `ChatMessage` | `static`, `inherited` | same | same |
| `Markdown` | `inherited` | Read-only document ink inherits its parent; existing table and checklist components own their treatment. | No independent pane, remote media or executable markup. |

All five: `family: "chat"`, `docsRoute: "components/chat"`, `tier: "organisms"`.
Verification recipes for the four chat renderables: `solid-appearance`, `glass-appearance`,
`mode-switch`, `accessibility-fallback`, `semantic-state`, `runtime-capability`; for
`Markdown`: `inherited-composition`, `semantic-state`. Observation: the manifest describes
the composer as `liquid` while the code uses `static` on its surface (603); the roles are
"internal tooling metadata" (`tools/materials/README.md`). `bun run check:materials` reconciles
exports with the manifest and docs routes, so a new exported renderable needs an entry.
The tint tokens `glass-tint*`, `warning-soft`, `primary-soft` live in `src/style/tokens.ts`.

---

## 9. Anatomy targets

`Chat` (only) registers five parts with the docs `AnatomyProvider`, in the hand-off's order
(`chat.shared.tsx:630-638`): `Thread`, `Assistant message`, `User message`, `Avatar`,
`Composer`. They are taken before the `AnatomyScope`, so nothing inside (Markdown, Buttons,
Textarea) registers its own (631-632). Declared as `anatomy.parts` in
`docs/src/core/data/detail-specs.ts:982`; asserted sorted as `["Assistant message",
"Avatar", "Composer", "Thread", "User message"]` by `test/anatomy-parts-data.test.tsx:52-58`.

| Part | Where attached | Lines |
|---|---|---|
| Thread | `AnatomyPart` around the whole `ChatFrame` | 640 |
| Assistant message | the body (bubble or text) of the **first** non-user message with `content` | 524-528, 483 |
| User message | the body of the first user message with `content` | same |
| Avatar | the `providerIcon` of the first message that has one | 526, 479 |
| Composer | the composer's outer `View` ref and layout | 605 |

Edge cases: (a) a part drawn by many messages goes to the first one only (523 comment);
(b) the selection uses `role !== "user" && content`, so if that first message is an
`activity` row (which never reaches `SpokenRow`, 451) the "Assistant message" target is
attached to a row that draws nothing for it (**observed from the code, not run**);
(c) `ChatThread`, `ChatMessage` and `ChatComposer` standalone register nothing;
(d) the e2e check lists the Avatar part as undrawn in the reference specimen because it
passes no `providerIcon` (`e2e/behavior/anatomy-markers.e2e.ts:23`).

---

## 10. Tests

Run with `bun test`. The harness is `bun:test` with `@testing-library/react` in a DOM
(jsdom-style), under `<ThemeProvider light solid>`. A refactor must keep these constraints.

| File | What it pins |
|---|---|
| `test/chat.test.tsx` (610 lines) | **Send**: trimmed `onSend`, once; blocked on empty, `pending`, `disabled` (`:10-27`). **Composer outside thread**, stable author node identity across a streaming update, `Responding…` vs `Assistant is thinking…`, error and notice text (`:29-46`). **Safe markdown**: no `img/a/script`, literal HTML, fenced code, unclosed fence streams, `chatAtBottom` numbers (`:48-58`). **Provider mark** role `img`, `provider` text, `onOpenAttachment` receives the data (`:61-69`). **Attachments**: attach/remove callbacks, attachments-only send gives `""`, uploading/error/`attaching` block send, "Upload failed" text (`:71-93`). **Indicators**: `progressbar` names "Assistant is thinking…" (+ `pendingIcon`) then "Responding…", gone when idle (`:96-106`). **Question wizard**: counter text `1 of 2`, Back disabled at 0, radio click saves and advances (callback sequence, `indices [1]`), focus moves to the new counter, arrow-key change, single final `Submit answer` delivery, receipt with "Answers sent" (`:114-153`); custom answer: `__custom`, 1000 cap on the `textbox` named `Your answer: <title>`, blank blocks submit, trim, receipt (`:155-176`); locked states (`pending`/`disabled`/`streaming`/`questionsDisabled`/missing callbacks) fire no callback (`:178-198`); iOS and Android entries (radio/checkbox roles) (`:200-214`); multi-choice with custom, validation matrix (empty, duplicate, unknown, mixed shape, blank custom) (`:216-264`); exact checkbox names on all three platforms (`:266-289`); counters for 1 and 4 questions, no "Skip" (`:291-315`); Back revises answers per platform (`:317-352`); duplicate-click guard, locked controls (`:354-377`); index clamp (`:379-386`); history vs busy (`:388-411`); submit retry after a busy period, never after a receipt (`:413-432`); Submit only on multi/last, Next on revisited singles (`:434-459`); blank custom shows disabled Next (`:461-483`); "Select multiple" state machine and `multiple: true` payload per platform (`:485-566`); **actions**: `(messageId, actionId)` incl. numeric id, blocked by `disabled`/`pending`/streaming message/missing `onAction`, `sendDisabled` blocks Send only, data not mutated, per platform (`:569-610`). |
| `test/chat-look.test.ts` (186) | Skin numbers as listed in section 3: frame 16 / border; content `padding 16, gap 14`; bubble corner 16 / tail 4 / 13 by 9; composer 10 / 8 / hairline, surface radius 16 / `field-border` / `surface-sunken` / 6 / start 12, row `flex-end gap 8`; the editor is 32 px, 14 / 22 (15 / 20 assistant), weight 400, and box heights 46 and 44; notice order (notice, file, action), 12 px, `warning-soft`, gap 8, action row gap 6, secondary action fill; dots 5 px / gap 3, label 13 muted; no author line on a named user turn (default) but yes on a reply and (assistant) on a user turn, none when `author` absent; activity label 13 / 18 default, 14 / 21 assistant, in single and folded form; Markdown 14 / 21.7, heading sizes, `DISPLAY_FONT`, mono code on `secondary`, root gaps 6 and 10; assistant column 768 / 816 / gutters / 4 / 20%; `TURN_GAP` 40, `BLOCK_GAP` 20, `REPLY_SPACING`; `assistantMessage` 10 radius `muted`; composer 12 radius `surface-raised`, no top border, shadow .08 / 12, meta 12. These are style-constant assertions: renaming or re-valuing an exported style constant in `chat.styles.ts` breaks them. |
| `test/chat-scroll.test.tsx` (179) | `useChatTailFollow` with a fake `requestAnimationFrame`: one non-animated `scrollToEnd` per frame for repeated updates; a geometry event at the old offset cannot cancel follow; scrolling up cancels a queued follow and later growth/resize leave the reader alone; returning to the bottom resumes (including for local height changes); viewport resize follows the tail and shrink-to-fit resumes a paused reader; unmount cancels the frame and stale callbacks do nothing. Plus per platform (web, ios, android): mounting `ChatThread testID="thread"` whose first element child is the scroll host, layout events, message commit and content/viewport changes each cause a `scroll({top, left:0, behavior:"auto"})`. Constrains the DOM shape of the thread root. |
| `test/chat-terminal.test.tsx` (86) | Per platform: terminal editor is focused with `autoFocus`, 13 px, `TERMINAL_FONT`, zero vertical padding; Shift+Enter, IME and keyCode 229 stay text entry; plain Enter is `preventDefault`ed and sends the trimmed value; clicking Send refocuses the editor; send gates (`pending`, `sendDisabled`, `disabled`, `attaching`, blank, uploading) with the editor staying editable except when `disabled`; `chatSubmitsOnEnter` truth table (including modifier-less native Enter = newline); terminal transcript: `❯ User` and `● Claude` labels, 13 px heading, no frame border, whitespace-preserving user text, no radius; `Markdown terminal` keeps heading levels, `table` / `row` / `columnheader` / `cell` roles, header width `72px`, fenced tabs; default composer keeps Enter as a newline. |
| `test/chat-activity-grouping.test.tsx` (89) | `chatThreadRows` indices, identity, singleton rows, empty input, `terminal` bypass; linear cost (at most 2 reads of `activity` per message at 2000 and 4000 messages); rendered mixed run: group name `2 steps: Read, Check, show details`, `marginTop` of TURN_GAP / BLOCK_GAP on the row wrapper of each run, exactly 5 `listitem`s and still 5 after expanding, singleton details, action ids; open groups and nested details keep node identity while streaming grows them, the thread-level pending indicator is hidden while an activity message streams and returns after; terminal activity is individually expandable. |
| `test/markdown.test.tsx` (52) | Per platform entry: six heading levels, checklists as disabled `checkbox` with `aria-checked`, all table columns as `columnheader`s, no raw `| --- |` or `[x]` in text; Chat and Markdown share the grammar; raw HTML, `![]()`, `[]()` and `~~~html` fences stay inert; `markdownBlocks` table with escaped and in-code pipes, alignment row, nested list indent, quad-backtick fence. |
| `test/anatomy-parts-data.test.tsx:52-58` | The five Chat parts (section 9). |
| `test/skins-smoke.test.tsx:278-326` | Mount smoke for `Chat`, `ChatThread` (actions + questions), `ChatMessage` (error + notice), `ChatComposer`, `Markdown` on all three skins (`dir: "organisms/chat", file: "chat"`). |
| `test/detail-reference-specimens.test.tsx:48-86`, `test/detail-knobs.test.ts:68-71` | The docs detail spec for `chat` targets `ChatProps` and renders the whole `Chat` (not the `ChatMessage` example); the specimen is interactive (typing and sending appends a user message and clears the draft); `ChatMessage` falls through to the normal renderer (`referenceSpecimen` returns `undefined`). |
| `test/interaction-override.test.tsx:189, 249, 296` | `ChatComposer` takes pinned focus like a real focus, stays unchanged when `disabled`, and is byte-identical without an override. |
| `test/native-roles.test.ts:50-71` | Whitelists `src/organisms/chat/chat.shared.tsx`, `docs/src/core/data/templates/chat.tsx`, `docs/src/brand/hero-showcase-data.tsx` and the generated chat examples (`chat/example-0..11`, `dont-0-*`) for `role:` keys because `ChatMessageData.role` is an author. A new example or a new file with message data needs an entry here. |
| `test/hover-lift.test.tsx:276-279` | Mentions "Chat" only as a sidebar item label (unrelated). |
| `test/fixtures/public-api.json:85-96, 238-239` | The public export names and kinds. |
| `e2e/` | `e2e/support/state-recipes.ts:2433-2440` (focus recipe), `e2e/behavior/anatomy-markers.e2e.ts:23`, `e2e/visual/pixel-digests.json:224-233` (digests and sizes only, no images). |

Generic repo-wide scan tests (design rules, sizing, glass tint, no-style-escape) also
cover this folder by directory scanning; I did not open them, so their exact
constraints on a new chat file are **UNVERIFIED** (`test/design-rules-*.test.ts`,
`test/glass-*.test.tsx`).

---

## 11. Docs

### 11.1 `chat.md` structure (`src/organisms/chat/chat.md`)

| Section | Lines | Content |
|---|---|---|
| Intro prose (16 paragraphs) | 3-47 | Intent; message data; the card look; `assistant`; `activity`; `actions`; Markdown subset; scrolling; composer; `terminal`; `Markdown terminal`; attachments; questions (4 paragraphs); Markdown. Two `<!-- only: ... -->` platform blocks for the table sentence (38-46). |
| `## Usage` | 50-63 | Default example (a `Chat` with two messages). |
| `## Variants` | 65-193 | 13 `###` examples: Assistant layout, Flush with a model line, Terminal transcript, Long conversation, Streaming, Pending, Anchored actions, Message choices, Delivery notice, Attachments, Selectable questions, Separate pieces, Document Markdown. |
| `## Do & Don't` | 195-209 | "Bound the thread", one Do and one Don't. |

`bun run docs:gen` (do not run here) generates, from this file, the files in
`docs/src/core/examples/organisms/chat/` (all begin `@generated by tools/docgen`):

| File | Source |
|---|---|
| `chat-docs.tsx`, `chat-docs.android.tsx` | The `ComponentDocs` object: `overview` paragraphs, `examples` (label + code + render), `donts`. The Android file resolves platform blocks. (Metro picks `chat-docs.android.tsx` in the Android build; the iOS registry points at `chat-docs.tsx`: `docs/src/core/registry.ios.ts:76`, `registry.android.ts:76`, `registry.ts:72`.) |
| `example-0.tsx` | Usage (carries `Example.playground` with the `Chat` code). |
| `example-1.tsx` ... `example-13.tsx` | The 13 Variants in order: 1 Assistant layout, 2 Flush, 3 Terminal, 4 Long, 5 Streaming, 6 Pending, 7 Anchored actions, 8 Message choices, 9 Delivery notice, 10 Attachments, 11 Selectable questions, 12 Separate pieces, 13 Document Markdown. |
| `dont-0-do.tsx`, `dont-0-dont.tsx` | Do & Don't. |

Index registration: `docs/src/core/docs-index.ts:25, 136`. Preview strings:
`docs/src/core/previews.ts:71` (and `.ios.ts`, `.android.ts`).

### 11.2 Docs route and registries

- Route: `components/chat`, a dynamic page under `docs/src/app/(components)/components/[slug]`.
- Nav: `docs/src/data/nav.config.json:494, 787` (icon `message-circle`, two groups).
- Catalog: `docs/src/core/data/components.ts:14` (`category: "Organisms"`, `stageAlign: "start"`).
- Related-name grouping: `docs/src/data/library.ts:149` (children `ChatThread`, `ChatMessage`,
  `ChatComposer`, `Markdown`): sub-parts share this single page, and the manifest points all
  of them at `components/chat` (`tools/api/manifest.ts:29-42`).
- Platform skins for the three-up: `docs/src/core/platform-skins.ts:5-6, 145, 165`.
- Detail spec: `docs/src/core/data/detail-specs.ts:975-985`: one boolean knob `plain`;
  `dropped: streaming` (it is on `messages[]`); anatomy parts; `fill: true`; `keyboard: "text"`.
- Audit specifics: `tools/audit/plan-specifics.ts:259-272` (the checklist the owner holds
  Chat to).
- Shape and type role registries: `tools/tokens/shape-roles.ts:425` (`organisms/chat` uses
  `card`, `composer`, `chatNotice`, `bubble`, `bubbleTail`, `assistantComposer`,
  `assistantBubble`) and `tools/tokens/type-roles.ts:100` (`webSkin.label`, `webSkin.muted`
  both `small`).

### 11.3 `presentation-data.ts` and `reference-specimens.tsx`

- `docs/src/ui/detail/presentation-data.ts:3668-3727`: the `chat` entry of the generated
  detail presentation: `variants` (the ten non-layout examples, "Long conversation" to
  "Document Markdown"), `variantNotes: ["Selectable questions"]`, `introCount: 3`,
  `noteCount: 6` with `noteLeads` (`messages remain`, `chatthread follows`, `set onattach`,
  `both answer`, `the current`, `markdown reuses`), `related`, the hand-off custom properties
  the page uses (`--bg2 --fd --ft --ion --ion-fg --ion-soft --ion-tx --ln --ln2 --sf --sf2 --tx3`)
  and `tokenDeltas` for `plain` (removes `--sf2`). A second mention (`:5691`) is `chat` in a
  `related` list. This file is data derived from the hand-off, so new chat paragraphs in
  `chat.md` change `noteCount` expectations (**UNVERIFIED** whether a test pins them).
- `docs/src/ui/detail/reference-specimens.tsx:20-21, 114-141`: `ChatSpecimen`, the working
  conversation for the detail page: two messages (`brand-question`, `brand-answer`), a
  `useState` draft and a send handler appending a user message, `style={{ height: 320 }}`,
  `placeholder="Message"`, in a 520 max-width box. Its `height` style is a reviewed docs
  exception (`tools/docs/component-usage-exceptions.ts:113-117`).
- Other docs consumers: `docs/src/sections/data.tsx:712-729` (a live `ShowcaseCard`; its
  caption still says "bubbles 18 with a 6 tail · composer 20 on glass", stale against the
  16 / 4 and 16 of the current skin), `docs/src/brand/hero-showcase-data.tsx:96-101` (hero
  tile, `autoFocus={false}`), `docs/src/core/data/templates/chat.tsx` (the Chat template).

---

## 12. The v4 hand-off's chat (the visual authority)

Two drawings exist in the hand-off. The first is the **default preview** in
`tools/v4/handoff/cv-kit-data.js:60-62` (`K.def('chat', ...)`), used when a page passes no
`messages` array (`cv-kit-code3.js:135` falls back to it). The second is the
**code-driven renderer** in `tools/v4/handoff/cv-kit-code3.js:119-139`, used when
`messages` is an array. Canvas's skin cites the second (`chat.styles.ts:7-9`).

Custom properties (dark scheme, `Canvas v4.0.0 Component.dc.html:52-60`; light at `:70-78`):
`--bg2 #0e0e15` / `#fafafd`, `--sf #12121a` / `#ffffff`, `--sf2 #171720` / `#ffffff`,
`--sf3 #1e1e29` / `#f1f1f6`, `--ln rgba(255,255,255,.08)` / `rgba(17,17,24,.08)`,
`--ln2` `.16` alpha, `--tx #f4f4f8`, `--tx2 #a4a4b6`, `--tx3 #7f7f93` / `#6c6c82`,
`--ion oklch(.74 .17 hue)`, `--ion-fg #0a0a0f`, `--ion-tx oklch(.8 .14 hue)`,
`--ion-soft` = ion at .16 alpha (.1 light), `--bad #ff6b7a`, `--warn #f6b84c`,
`--warn-soft rgba(246,184,76,.14)`. Canvas maps these literally in `src/style/tokens.ts`:
`--sf`=`card`, `--bg2`=`surface-sunken`, `--sf3`=`secondary`, `--ln`=`border`,
`--ln2`=`field-border`, `--tx3`=`subtle-foreground`, `--ion-soft`=`primary-soft`,
`--warn-soft`=`warning-soft`, `--sf4`=`surface-raised` (`tokens.ts:306-332, 346-372`;
`--ln`/`--tx2` to `border`/`muted-foreground` inferred from how the skin uses them).

### 12.1 Default preview (`cv-kit-data.js:60-62`)

- Knobs `plain?`, `streaming?`; anatomy parts, in order: Thread, Assistant message, User
  message, Avatar, Composer (`:60`).
- Root: `width:100%; max-width:520px; flex column; gap:12px; padding:16px; border-radius:16px;
  background:var(--bg2); border:1px solid var(--ln)` (marker 1, Thread).
- Row `b(me,text,i)`: `display:flex; gap:10px`, `row-reverse` for the user. Non-user rows
  carry an avatar tile `28x28`, `border-radius:9px`, `background:var(--ion-soft)`,
  `color:var(--ion-tx)`, a 14 px `sparkles` icon (marker 4).
- Bubble: `max-width:72%`; padding `10px 14px` (`4px 0` for a `plain` assistant); `border-radius:16px`;
  user `background:var(--ion); color:var(--ion-fg); border-bottom-right-radius:6px`; assistant
  (not plain) `background:var(--sf2); border:1px solid var(--ln); border-bottom-left-radius:6px`;
  `font:400 14px/1.5`. User marker 3, assistant marker 2.
- Streaming cursor: `inline-block; width:7px; height:14px; margin-left:3px; vertical-align:-2px;
  background:var(--ion); animation:blink 1s step-end infinite`.
- Composer: `margin-top:4px; height:44px; padding:0 6px 0 14px; border-radius:999px;
  background:var(--sf); border:1px solid var(--ln2)`; text `Message` in `var(--tx3)`; a 32 px round
  `var(--ion)` send tile with a 14 px `send` icon (marker 5).

Canvas does not draw this version: no avatar tile (an app passes `providerIcon`), no solid
accent bubble, no pill composer.

### 12.2 Code-driven renderers (`cv-kit-code3.js`)

Chat (`:135-136`): `O('chat')` returns, when `messages` is an array, a frame
`width:min(100%,560px)`, `height` from `style.height` or `max-height:440px`, flex column,
`border:1px solid var(--ln); border-radius:16px; background:var(--sf); overflow:hidden`
(marker 1), containing a thread scroller (marker 2) `flex:1; min-height:0; overflow:auto;
padding:16px; flex column; gap:14px` with `thread(p)` then `pend(p)`, then `composer(p)`.
`ChatThread` (`:137`): the same scroller alone, `width:min(100%,560px); height:(style.height||280)px`,
same border, radius and fill. `ChatMessage` (`:138`): `width:min(100%,520px)` around `msgH`.
`ChatComposer` (`:139`): `width:min(100%,560px)`, border, radius 16, `--sf` fill around `composer(p)`.

Message `msgH(m, p)` (`:128-131`): a flex column, `gap:6px`, `align-items:flex-end` for the
user, `flex-start` otherwise, containing in order:

1. Author line, only if `!me && (m.author || m.provider)`: `font:500 11px; color:var(--tx3)`,
   text `author · provider` (one span).
2. Body div: `max-width:86%`; user padding `9px 13px`, radius `16px 16px 4px 16px`
   (bottom-right 4) on `background:var(--ion-soft)`; assistant padding `2px 0`, radius 0,
   no fill; `font:400 14px/1.55`; error colour `var(--bad)` applied to the whole body; user
   text goes through `mdi` (escape, then `**x**` as weight 600 and `` `x` `` as inline code),
   assistant text through `K.md(content, true)`; streaming appends the 7 x 14 `blink`
   caret with `margin-left:2px` (not 3).
3. Notice: `display:flex; gap:8px; align-items:flex-start; max-width:86%; padding:8px 10px;
   border-radius:10px; background:var(--warn-soft); font:400 12px/1.45; color:var(--tx2)`, a
   14 px `circleAlert` in `var(--warn)`.
4. Attachments: row `gap:6px; flex-wrap:wrap` (`flex-end` for the user); each chip
   `height:28px; padding:0 10px; border-radius:8px; inline-flex; gap:6px; background:var(--sf3);
   border:1px solid var(--ln); font:400 12px`, a 13 px `fileText` icon in `var(--tx3)`.
5. Actions: row `gap:6px; wrap`; `K.btn({ small, primary, secondary: !primary })`.
6. Questions: a static box per question, `padding:10px 12px; border:1px solid var(--ln);
   border-radius:12px; background:var(--sf2); gap:6px`; title `500 13px`; each option a row
   `gap:8px; font:400 13px` with a 14 px radio dot (first option selected: `--ion`).
   A drawing only, no interaction, no counter, no Back/Next/Submit, no custom answer.

`thread(p)` (`:132`): the messages, or when empty and `emptyState` is set,
`<div style="flex:1;display:grid;place-items:center">` around it. `pend(p)` (`:134`), only when
`p.pending`: `display:flex; align-items:center; gap:8px; font:400 13px; color:var(--tx2)`;
optional `pendingIcon` in `var(--ion-tx)`; three dots `5x5`, `border-radius:50%`,
`background:var(--tx3)`, `animation:dots 1.2s <i*.15s> infinite` in a `gap:3px` span;
optional `pendingLabel` text.

`composer(p)` (`:133`): flex column `gap:8px; padding:10px; border-top:1px solid var(--ln)`;
attachment chips `height:26px; padding:0 6px 0 10px; border-radius:8px; background:var(--sf3);
font:400 12px`, a 12 px `fileText` and an 11 px `x` (`var(--tx3)`); the field row:
`display:flex; align-items:flex-end; gap:8px; padding:6px 6px 6px 12px; border-radius:16px;
background:var(--bg2); border:1px solid var(--ln2)` containing a 16 px `paperclip` in
`var(--tx3)` with `margin-bottom:8px` (only when `onAttach`), a value span `flex:1;
min-height:22px; padding:5px 0; font:400 14px` (`var(--tx)` or `var(--tx3)` for the
placeholder, default text `Message`), and a `32x32` circle send tile: `var(--ion)` and
`var(--ion-fg)` when there is a value, else `var(--sf3)` and `var(--tx3)`, with a 15 px
`arrowUp`. Then `footer` in a `div` (no gap override; the column gap 8 applies).

`K.md(src, compact)` (`:121-127`) is the hand-off's Markdown: tables (any line starting `|`,
bordered `radius 10`, rows `grid gap:10px; padding:7px 12px`, header `background:var(--sf2);
weight 500; color var(--tx2)`, `font 400 13px`), headings `#`..`###` only (`600`, size
`[20|17, 17|15, 14]`, `line-height 1.3`, `margin-top:6px` unless first, level 1 in the display
face), task items (`15x15` box, radius 4, 1.5 px border `--ln2`, checked fill `--ion` with a 10 px
`check`), bullets `-`/`*` (`color var(--tx3)` bullet, `gap:8px`, 14 / 1.5), paragraphs one `<p>` **per
source line** (14 / 1.55), inline `**bold**` (600) and `` `code` `` (`font:400 .9em var(--fm);
padding:1px 5px; border-radius:5px; background:var(--sf3)`); block gap 10 (6 compact). It has
no ordered lists, quotes, fences, rules, italics or nesting.

### 12.3 Keyframes

| Name | Definition | Where | Used by |
|---|---|---|---|
| `blink` | `@keyframes blink{50%{opacity:0}}` | `Canvas v4.0.0 Component.dc.html:89` (also `Skins.dc.html:72`, `Inputs.dc.html:72`, `Foundations.dc.html:72` and other pages at line 72) | the 7 x 14 streaming caret, `animation: blink 1s step-end infinite` (`cv-kit-data.js:62`, `cv-kit-code3.js:131`). |
| `dots` (Component page) | `@keyframes dots{0%,80%,100%{opacity:.25}40%{opacity:1}}` | `Canvas v4.0.0 Component.dc.html:92`; `Templates.dc.html:35` | the pending dots. |
| `dots` (all other pages) | `@keyframes dots{0%,80%,100%{opacity:.25;transform:translateY(0)}40%{opacity:1;transform:translateY(-2px)}}` | `Skins.dc.html:74`, `Inputs.dc.html:74`, `Foundations.dc.html:74`, `Layout.dc.html:74`, `Charts.dc.html:74`, `Library.dc.html:74`, `Navigation.dc.html:74`, `Overlays.dc.html:74`, `Controls.dc.html:74`, `Data.dc.html:74` | the pending dots on those pages (a 2 px lift). |

Timing: dots `1.2s`, delay `i x .15s` (0, .15, .3), peak at 40% (480 ms) of the cycle, floor
.25; blink `1s`, `step-end`, off for the second half of each second.

### 12.4 Where Canvas matches, differs, or goes beyond

Matches (pinned by `chat-look.test.ts`): frame 16 / `card` / hairline; thread 16 and gap 14;
message gap 6; user bubble `primary-soft`, 16 with a 4 tail, 13 by 9, about 86% (row
`paddingStart 14%`); 14 / 21.7 body; author line 500 11 `subtle-foreground`, replies only;
notice colours, 10 radius, 8 / 10 padding, gap 8, 12 / 17.4 text; action buttons `small`
primary or secondary at gap 6; pending dots 5 px / gap 3, 13 px label; composer 10 padding, gap
8, top hairline, 16 corner well on `field-border`, 6 / 12 padding, 32 px round send with an
`arrowUp` 15; empty state centered; Markdown sizes and 600 headings.

Differs (read from source; none is pinned by a test unless noted):

| Hand-off | Canvas |
|---|---|
| Streaming caret (`blink`, 7 x 14, `--ion`) beside the text. | None. Only a "Responding..." dots row below the content (493). |
| Dots: delay `i x .15s`, floor .25, peak 40%, and (non-Component pages) a 2 px lift. | `LoopView` opacity only, floor .35, peak at 25% of a 1200 ms cycle, `offset: index / 6` (an offset of 200 ms per dot, `chat.shared.tsx:242`). Per `src/style/loop.tsx:157-163, 182-186` a positive offset reads the channel **ahead**, so dot 2 peaks first and dot 0 last: the wave runs right to left against the CSS delay's left to right. **UNVERIFIED** at runtime. |
| `--bad` colour on the whole body when `error`. | Body unchanged; a "Reply failed" label (the hand-off has none) (494). |
| User text through `mdi` (bold and inline code). | Always literal text (464). |
| Order: author, body, notice, attachments, actions, questions. | Default layout: identity, body, **questions**, notice, attachments, actions (483-491). |
| Attachment chip: 28 px, `fileText` 13, border `--ln`, static. | Kit `Chip` with a paperclip 14, pressable, removable, with Spinner and error states (253-263). |
| Notice `max-width:86%`. | No max width (`s.notice`, `chat.styles.ts:70`). |
| Author line `author · provider` as one span. | Two texts (480-481). |
| Root `width:min(100%,560px)`, `max-height:440px` default. | FILL: the parent supplies the width and a bounded height (`chat.styles.ts:51`); standalone thread frame and composer frame fill their parent. |
| `K.md`: no ordered lists, quotes, fences, rules, italics; one `<p>` per line; headings 1-3; inline code with 1/5 padding and radius 5. | Superset parser (4.2). Consecutive lines merge into one paragraph; headings 1-6; inline code has no padding or radius (`markdown.styles.ts:26`); table is the kit `DataTable`, not the hand-off's grid. |
| Heading `margin-top:6px`. | Uniform block gap instead (6 or 10), or 12/0 in `assistant`. |
| Question box is a static drawing. | The full wizard (4.7). |
| Composer attach icon plain 16 px glyph with `margin-bottom:8`. | A 32 px ghost circle `Button`, with an accessible name. |
| Composer placeholder drawn as a span. | A real multiline `Textarea`. |
| Anatomy: the code-driven renderer marks `a(1)` on the frame and `a(2)` on the scroller only. | `Chat` registers the five parts of the default preview (section 9). |

Beyond the hand-off (Canvas-only, no hand-off drawing): the `assistant` desktop layout
(3.2, reference `claude-desktop-chat`, not the hand-off), `terminal` (3.4), `flush`, `meta`,
`activity` lines and their folding (4.8), the question wizard with the `__custom` answer and
the "Select multiple" override (4.7), `sendDisabled`, `onAttach` and the staged-file states
(`uploading`, `error`, `notice`), `providerIcon`, `pendingIcon`/`pendingLabel`, `plain`,
standalone `ChatThread`, `ChatMessage`, `ChatComposer`, and standalone `Markdown`.
`CLAUDE.md` says the owner asked for the hand-off look "exactly", including animations, and
for the `blink` and `dots` loops to be restored (`CLAUDE.md`, "Visual authority" and
"Motion"): the caret is the one chat motion drawn in the hand-off that Canvas lacks.

---

## 13. Consumers

### 13.1 This repository

| Place | What it does | Evidence |
|---|---|---|
| Docs component page | The whole `chat.md` example set, three-platform scope. | section 11 |
| Docs detail specimen | `ChatSpecimen`, working conversation, `height: 320`. | `docs/src/ui/detail/reference-specimens.tsx:114-141` |
| Docs template "Chat" | `Chat plain` with `messages`, `pending`, `placeholder`, `sendLabel`, `label`, and a horizontal `ScrollView` of suggestion `Chip`s in `footer`. Replies are simulated with a 1 s timeout; message ids are `user-${Date.now()}` strings. | `docs/src/core/data/templates/chat.tsx:27-90` |
| Docs showcase card | `Chat` with `messages`, `pending`, `placeholder`, `onAttach`, a looping scripted demo; replies carry `provider: "Claude"`. | `docs/src/sections/data.tsx:712-731`, `docs/src/sections/data.data.ts:89-100` |
| Hero tile | `Chat autoFocus={false} label value messages onChangeText onSend testID`. | `docs/src/brand/hero-showcase-data.tsx:96-101` |
| Wizard `assistant` body | Wizard imports `ASSISTANT_COLUMN_MAX` and `ASSISTANT_GUTTER` from `chat.styles.ts` so its scrolled body aligns with Chat's column (`src/organisms/wizard/wizard.styles.ts:2, 46-48`). The documented child is `<Chat assistant flush meta="Claude CLI" .../>` inside `scrollBody={false}` (`src/organisms/wizard/wizard.md:70-98`; `wizard.shared.tsx:34, 45-51`). This is a **source-level coupling** to a Chat style constant. |
| Docs app chrome | `docs/src/ui/templates/app-chrome.tsx:35` only lists "Chat" as a nav item label (`messageCircle` icon); it does not use the component. |
| `smoke/`, `examples/`, `consumer/`, `e2e/` | No import or JSX of the chat components (searched `smoke/src`, `examples`, `consumer`, `e2e`). `e2e` only has the focus recipe, the anatomy exception and pixel digests (section 10). `consumer/cli.mjs` mentions Markdown as a docs format, unrelated. |
| Generated docs and agent references | `docs/public/ai/<version>/components/chat.md`, `docs/public/llms*.txt`, `AGENTS.md`, `USAGE.md`, `PLATFORM-REFERENCES.md` mention Chat; they are generated and not hand-edited. `tools/agent-docs`, `tools/docgen`, `tools/audit` read the chat entry. |
| `Markdown` outside chat | Only docs/test mentions in this repo; no kit component imports it. |

### 13.2 Sibling checkouts (read-only)

| Checkout | Accessible | Findings |
|---|---|---|
| `/Users/bnannier/Workspaces/argus` | yes | The real consumer (`Apps/Argus/package.json:19` pins `@nannier/canvas` `4.7.0`, which differs from the 4.9.0 source here). Details below. |
| `/Users/bnannier/Workspaces/argus-server` | yes | No TypeScript or TSX use of `Chat`, `ChatThread`, `ChatMessage`, `ChatComposer` or `Markdown`; the only `@nannier/canvas` hits are JSON contract result files (`contracts/factory-e2e-*-result.json`). |
| `/Users/bnannier/Workspaces/pacman` | yes | No `@nannier/canvas` import and no use. |
| `/Users/bnannier/Workspaces/lookout` | yes | No `@nannier/canvas` import and no use. |

Argus usage (all under `Apps/Argus/src`, imports from `@nannier/canvas`):

| Site | Component and props |
|---|---|
| `features/board/LiveWorkPanel.tsx:150-156` (ticket drawer) | `<Chat assistant flush label emptyState autoFocus value onChangeText onSend disabled sendDisabled pending maxLength composerLabel sendLabel placeholder footer />`. `footer` holds the copy and a destructive "Stop run" `Button`. Messages from `liveWorkChatMessages(feed)` (`live-work-feed.ts:111-115`), which maps tool/process rows to `{ role: "system", activity: true, author, notice, content }`. |
| `app/testing/chat.tsx:26` | Hidden fixture: `<Chat assistant flush messages value onChangeText onSend placeholder onAttach />`. |
| `features/collaboration/ChannelConversation.tsx:81` | `<Chat assistant messages value onChangeText onSend maxLength onQuestionAnswerChange onQuestionIndexChange onSubmitQuestionAnswers sendDisabled pending pendingIcon pendingLabel label composerLabel placeholder onAction emptyState footer ...>`. Messages (`:47-60`) use `providerIcon` (an `Image` 22 px), `author`, `error`, `questions`, `questionAnswers`, `questionIndex`, `questionsSubmitted`, `questionsDisabled`, `notice`, and one `actions` entry per message ("Reply in thread"). A streaming message is appended manually (`:63`). |
| `features/projects/PlanningWizard.tsx:521-523` | `<Chat messages value onChangeText onSend maxLength onQuestionAnswerChange onQuestionIndexChange onSubmitQuestionAnswers onAction pending disabled pendingIcon pendingLabel label composerLabel placeholder emptyState assistant flush meta footer onAttach attachments attaching onRemoveAttachment onOpenAttachment />` inside the Wizard `assistant` body. Messages (`:460-466`) use `role` "system" for checkpoints, `actions`, `plain`-style content, `notice`. This is the only site that uses attachments. |
| `features/projects/ProjectClarificationDialog.tsx:146-153` | `<ChatMessage assistant plain pending disabled message={{ id, role, author, provider, content, questions, questionAnswers, questionIndex, questionsDisabled }} onQuestionIndexChange onQuestionAnswerChange onSubmitQuestionAnswers />`: the standalone message as a question card in a dialog. |
| `features/projects/ProjectPlanView.tsx:81` | `<ChatMessage assistant message={{ id, role: "assistant", author, content }} />`: Markdown plan viewer. |
| `features/projects/PlanningDiscussion.tsx`, `RepositoryUnderstanding.tsx` | Build `ChatMessageData` (with `streaming`, `error`, `actions`) for the wizard thread. |
| `features/visual/VisualQualityView.tsx:147`, `features/board/WorkDialog.tsx:126` | `<Markdown compact accessibilityLabel testID>` for a dossier and a description preview. |
| Tests | `ChatProps` / `ChatMessageData` types in `SharedPlanning.test.tsx`, `LiveWorkPanel.test.tsx` (`activity: true` pinned at `:102`). |

Summary of what real apps use: `assistant` (every Argus `Chat` and `ChatMessage` uses it),
`flush` (drawer and wizard), `meta` (wizard), `plain` (dialog), `activity` rows from a feed, `footer`
for custom controls (including stop), `emptyState`, `pendingIcon` + `pendingLabel` +
`label` + `composerLabel` + `placeholder` + `sendLabel` + `maxLength`, `sendDisabled` + `disabled`
+ `pending`, the full question trio with controlled `questionIndex`, `questionsSubmitted`,
`questionsDisabled`, `actions` + `onAction`, `providerIcon` as an `Image`, attachments
with `onAttach`/`onRemoveAttachment`/`onOpenAttachment`/`attaching`. Not used by any
consumer found: `terminal`, `ChatThread`, `ChatComposer` standalone, `streaming` on a
message in the examples I read (set in `PlanningDiscussion.tsx:85` and `live-work-messages.ts`).
Real apps work around missing capabilities in `footer` (stop run) and outside Chat
(load earlier messages, error banners, retry buttons around the conversation).

---

## 14. Decomposition notes

### 14.1 Already separable (pure or nearly pure)

| Candidate | Why it is separable |
|---|---|
| Tail follower / scroller | `useChatTailFollow` is a self-contained hook (needs only `{ scrollToEnd }`), tested in isolation (`chat-scroll.test.tsx`), with its pure `chatAtBottom`. `Thread` already composes it with `useScrollFocus` and `useFocusFrame`. A `MessageScroller` is a short extraction (`chat.shared.tsx:507-573`) plus an imperative ref and a jump-to-latest button, which do not exist yet. |
| Markdown renderer | Already a public, independent component (`createMarkdown`, `Markdown`), with its own logic, skin and tests. It is the natural body for a response, reasoning or code part. Not streaming-optimised (4.2). |
| Chat logic | `chatThreadRows`, `chatAtBottom`, `chatSubmitsOnEnter` are pure and unit-tested. |
| Activity line and group | `ActivityRow` and `ActivityGroup` take only data and flags, own their local open state, and depend only on `Button`, `Icon`, `Markdown` and styles. Good seed for tool-call, reasoning and step components, though they depend on `createChat` closure parts (`Button`, `Markdown`). |
| Thinking indicator | `Thinking` (228-246) uses only theme, `LoopView` and styles; takes `label`, `icon`, `terminal`. Trivially extractable as a shimmer, typing or status line. |
| Attachment chip row | `Attachments` (248-266) depends on `Chip`, `Spinner`, `Icon`, `skin.muted`; props are plain data and callbacks. |
| Question wizard | `Questions` is one big closure, but its interface is data in, callbacks out; it is separable at the cost of moving its parts (`Radio`, `RadioGroup`, `Checkbox`, `FormSection`, `Switch`, `Textarea`, `Card`, `Button`). |
| Composer | `Composer` (579-625) is already a public component (`ChatComposer`) with its own props and `framed` flag; it reads `ChatAnatomyContext` and `useContainerWidth` only. The Textarea modes (`embedded`, `composer`, `terminal`) are in the atom. |
| Bubble / message layout | The bubble is two lines (465-467) and the message layout is inside `SpokenRow` (455-499); separable but intertwined with notice, attachment and action ordering. |

### 14.2 Entangled

- **Layout mode is a prop threaded through everything**: `terminal`, `assistant` (as `desk`)
  and `flush` are read in `SpokenRow`, `Thread`, `Composer`, `ActivityRow`, `Questions` and
  inside styles to pick between three style sets and three render orders (notice, attachments,
  actions each move between the default and the desk/terminal order, 485-495). Any new
  part must decide its three looks, or the mode must become a context.
- **One closure owns every part**: all internals are defined inside `createChat` so they close
  over `skin`, the injected `Button`, `Chip`, `Textarea`, ... and the two Markdown renderers.
  Extracting a piece means either passing those as props or building a second `createX`.
- **Anatomy context**: `Thread` computes first-of-kind targets across all messages
  (523-528) and hands them to `MessageRow`; the `Composer` reads its part from context.
- **`Chat` shares one props object between `Thread` and `Composer`**, including names with
  two meanings (`pending`, `disabled`, `testID`, `terminal`, `assistant`).
- **Streaming has three separate representations**: `message.streaming` (per message dots),
  `pending` (thread-level dots) and the activity rows (which count for "any streaming" but
  draw nothing). A new streaming or reasoning part must pick one.
- **`ChatMessageData` is a flat bag**: every extra feature added so far (`questions`,
  `actions`, `activity`, `notice`, `attachments`) became more optional fields on the same
  type and more branches in `SpokenRow`. There is no `parts` array, no message-level
  composition API and no typed content parts (reasoning, tool call, sources, code, image).
- **Wizard imports Chat style constants** (`ASSISTANT_COLUMN_MAX`, `ASSISTANT_GUTTER`), so
  these two exports of `chat.styles.ts` are a cross-component contract.
- **`ChatSkin` is mostly a stub**: one implementation shared by all platforms, with the real
  style surface being module constants. Adding per-platform chat parts means adding per-
  platform skin work that this architecture currently avoids by design ("conversation content
  has no OS-specific control shape").

### 14.3 Backward-compatibility constraints (cannot change without a major version)

Public surface is guarded by `bun run check:api` (`tools/api/manifest.ts`,
`test/fixtures/public-api.json`); removing or renaming any export there is a break, and adding
an export needs a manifest entry and a docs route. In addition:

1. All field names, optionality and meanings in `ChatMessageData`, `ChatAttachmentData`,
   `ChatQuestionData`, `ChatQuestionAnswerData` (section 2.1), including the reserved option id
   `__custom`, the 1000 character limit, the single-versus-multi answer shapes, and the
   `multiple: true` override semantics. Argus persists these shapes.
2. Callback signatures: `onSend(trimmedText)`, `onAction(messageId, actionId)`,
   `onQuestionAnswerChange(messageId, answers)`, `onSubmitQuestionAnswers(messageId, answers)`,
   `onQuestionIndexChange(messageId, index)`, `onOpenAttachment(attachment)`,
   `onRemoveAttachment(id)`, `onAttach()`. Message ids may be numbers.
3. Controlled-only data flow: Chat never stores messages, drafts or answers (only a local
   question position when `questionIndex` is undefined).
4. Send semantics: Enter is a newline except in `terminal`; the exact gating in 6.3.
5. Boolean-style API: `assistant`, `terminal`, `flush`, `plain`, `sendDisabled`, `pending`,
   `disabled`, `attaching`; no string-enum style props are acceptable (`CLAUDE.md`).
6. Accessible names and roles that tests and Argus rely on (section 7), including the
   `progressbar` indicator, `list` / `listitem` structure (the grouping test counts exactly 5 list
   items), `Question i of n`, `Previous question` / `Next question` / `Submit answer`, `Send message`,
   `Attach files`, `Open <name>`, `Remove <name>`, the `"<n> steps: ..., show details"` pattern.
7. DOM and test hooks: `${testID}-thread` / `${testID}-composer`, `chat-active-question`,
   and, for `chat-scroll.test.tsx`, the thread root's first element child being the scroll host.
8. Layout contracts: FILL sizing, the parent bounding the height, `style: LayoutStyle`, the
   `assistant` metrics (768 composer, 816 column, 24 gutter, 480 narrow breakpoint, 40 / 20 gaps)
   that Wizard and Argus layouts depend on, and every exported style constant that
   `test/chat-look.test.ts` asserts (section 10).
9. `useChatTailFollow` behaviour: 48 px threshold, never animated, resumes at the bottom.
10. Markdown grammar: it is a public component, so tightening or changing what it parses
    (including "info strings dropped", "unclosed fence is code", "one block per list item") can
    break documents; HTML, links and images must stay inert.
11. `ChatSkin` is not exported, but `createChat(skin, parts)` shapes the platform entry files;
    the `createX(skin, parts)` rule and the seams in `test/design-rules-shells.test.ts` (no
    platform import in a shared shell, substitution only through parts) apply to any new piece.
12. Docs contract: `chat.md` examples are generated into numbered files (`example-0..13`),
    and `test/native-roles.test.ts:71` lists them by number, so inserting an example in the
    middle of `chat.md` renumbers files and breaks that list. `presentation-data.ts` mirrors
    note counts and variant names.
13. A new material renderable needs a `tools/materials/manifest.ts` entry; new shape roles need
    `tools/tokens/shape-roles.ts` and `platform-shape.ts` entries; type roles
    `tools/tokens/type-roles.ts`.
14. Version policy: new public options are a minor (changelog precedent, e.g. `assistant`,
    `flush`, `terminal`); removing a field or changing default behaviour is a major
    (`CLAUDE.md`, "Version"). Each change needs a changeset in `.changeset/`.

---

## Open questions and unverified items

1. `ChatComposer`'s standalone `flush` prop is accepted by the component type but absent
   from `ChatComposerProps` and from the docs. Intentional?
2. The pending-dots stagger direction (`offset: index / 6` reading ahead) versus the hand-off's
   `animation-delay: i * .15s` looks reversed by my reading of `src/style/loop.tsx:157-186`; a
   sampled run is needed to confirm. Also the floor (.35 vs .25), the peak (25% vs 40%) and the
   missing 2 px lift on non-Component hand-off pages.
3. Composer auto-growth on web is not implemented in code I could find; I did not run it.
4. `Surface = terminal ? View : GlassSurface` passes `static`, `layer`, `stateBorder` to a host
   `View` in terminal mode, and `Frame` passes `layer` to a `View` inside `Chat`; I did not check
   whether react-native-web warns about these.
5. The "Assistant message" anatomy target can land on an `activity` message that draws no
   anatomy part (section 9); not exercised by the tests I read.
6. I did not read the generic design-rule tests (`test/design-rules-*.test.ts`, `test/glass-*`)
   or `check:skins`, so their constraints on new chat files are unknown to me.
7. I did not read the hand-off's `Templates.dc.html` chat template (`t.chat`) or any `.dc.html`
   page's chat block, only the JS renderers and the keyframe lines; the docs template header
   says it follows `t.chat` (`docs/src/core/data/templates/chat.tsx:5`).
8. `docs/src/sections/data.tsx:712` caption ("bubbles 18 with a 6 tail · composer 20 on glass") is
   stale relative to the 16 / 4 and 16 radii in code.
9. Manifest roles say the composer is `liquid` while its surface is `static`; which is intended?
10. Whether `presentation-data.ts`'s `noteCount: 6` and `variants` are pinned by a test (new
    `chat.md` paragraphs may change them) is unverified.
11. Argus pins `@nannier/canvas` `4.7.0` but a postinstall overlay may substitute the sibling
    build (`argus/docs/architecture/understanding-argus.md:1230`); which Canvas version Argus
    actually runs against was not determined.
