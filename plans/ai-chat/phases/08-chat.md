# Phase 08: Chat → Chat, ChatThread, ChatMessage

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/chat |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/chat.md` |
| Kind | Recomposition of `Chat` |
| Canvas exports | No new export. Rebuilt inside with every prop kept: `Chat`, `ChatThread`, `ChatMessage`. Changed type: `ChatMessageData` gains `body?: ReactNode`. Untouched: `ChatComposer`, `Markdown` and every other exported type |
| Tier and directory | organism, `src/organisms/chat/` |
| Docs page | `components/chat`, existing (new variant "In a thread"; no repository entry, no showcase card of its own) |
| Depends on | 01 (activity rows are drawn by `TraceLine`, a folded run holds a `Trace`); 02 (this phase deletes Chat's two re-exports of the tail-follow module that phase creates and moves the six hook tests beside it); 03 (`MessageScroller` and two Chat-owned scrollers from `createMessageScroller` arrive as parts from the three entries, and `MessageScrollerItem` carries each row); 04 (`createBubble` draws the person's bubble); 05 (`Message` arrives as a part and lays out a row, `TypingLine` and the `TYPING` table draw both typing lines, the side context reaches the bubble); 06 (`AttachmentGroup` and the `Attachment` part draw a message's files); 07 (the composer, the injected `Attachment` part and the root `streaming` and `onStop` derivation are kept as that phase leaves them) |
| Unblocks | none (no later phase lists this one in its `Depends on`: every later phase may assume the `body` slot has landed and shows its part as a `body` row, DECISIONS section 2) |
| Size | L: five internal replacements under a frozen public API, one new data field with layout, grouping and reading rules, three motion effects with a reference card, and the largest test surface in the kit |
| New capability needed | none |

Line numbers below are those of the repository on 2026-12-05, before phases 01 to 07 land. Phase 07 edits `src/organisms/chat/chat.shared.tsx`, so find each site by the symbol named beside its number.

## 1. What the shadcn component does

Chat on shadcn.io is the thread of an AI conversation: the person's messages in bubbles on the end side, the agent's steps and reply laid straight on the page, and a text field at the bottom. It is a recipe with no file, no props and no exports. The reader copies the demo and owns the thread, which is assembled from Message Scroller, Message, Bubble and Input Group, with Trace and Code Block in the demo.

**Parts.** None of its own. The thread is a Message Scroller, each turn a Message, the person's words a Bubble (end side, muted), the field an Input Group, the agent's steps a Trace, code in a reply a Code Block. The demo adds a Dropdown Menu on the plus button, an Empty state and Tooltips.

**States.** Busy (the AI SDK status is submitted or streaming); idle; empty (an Empty state with a hint); the jump button active or inert; a Trace step that reads Thinking while reasoning streams and folds to Thought; a command step that reads Running and then Ran with its output; a Code Block whose copy button stays off until the closing fence arrives.

**Behaviour rules.** Twelve, each mapped in section 3:

1. Each person turn is a scroll anchor: added, it is brought to the top of the thread, 64 px down so the end of the previous turn shows, and the bottom is padded to leave room for the reply. The scroller owns the mechanics; the app sets the flag.
2. `autoScroll` (off by default, on in the usage snippet): once the reply outgrows the room under the question the thread follows each new line, stops when the reader scrolls by wheel, finger or keyboard, and resumes at the bottom or on the jump button. Without it a long reply runs below the fold and the jump button appears.
3. To pin the thread to the bottom like a messaging app: no anchor, `autoScroll` on. The peek of the previous turn is a provider setting.
4. The opening position defaults to the end; last anchor and start are the other two. The viewport is invisible until the first scroll has run.
5. Enter in the field sends, Shift+Enter is a newline, Enter is ignored during IME composition. The app owns this in the demo's key handler.
6. The person's turn fades and rises into place when sent, unless reduced motion is requested. The demo owns it.
7. The demo field is prefilled with the next scripted message. Demo only.
8. While a reply streams, send and Reset are disabled and the content is marked busy; the app derives busy from the status and may show a stop button.
9. The agent's turn has no bubble: a Trace of steps first, then a Markdown reply, with fenced code in a Code Block.
10. The plus button's menu in the demo is layout only.
11. Message Scroller fills its parent, so the parent must have a height.
12. Reset restarts the scripted thread.

**Keyboard and accessibility.** The transcript viewport is a focusable region named Messages. The content column is a log, a polite live region that reports added turns. The jump button is inert and out of the tab order while nothing is below. The app must supply a label on the field, a name on every icon-only button and the busy state while streaming. With the transcript focused the arrow keys, Page Up and Down, Home and End scroll it. Tab order: Reset, transcript, step or copy buttons inside, the jump button while shown, the field and its buttons. Reduced motion skips the entrance.

**Data.** The demo's turn is `{ id, role, text }`. The AI SDK message is `{ id, role, parts[] }` with reasoning, tool call and text parts. `useChat` returns the messages, a status (submitted, streaming, ready, error), `sendMessage`, `stop` and `regenerate`.

**Unverified.**

- Whether Reset is a full reset of the thread (the facts file infers it from the demo's text).
- The exact Trace and Input Group APIs (not on this page).
- The entrance's duration and curve: the page states no animation timing.

## 2. What Canvas has today

Canvas already ships this component. `createChat(skin, parts)` (`src/organisms/chat/chat.shared.tsx:222`) returns `Chat`, `ChatThread`, `ChatMessage` and `ChatComposer` (`src/organisms/chat/chat.shared.tsx:647`), built in three thin entries that inject the platform's controls (`src/organisms/chat/chat.ios.tsx:18`). The skin is one look on the three platforms (`src/organisms/chat/chat.styles.ts:157`, `src/organisms/chat/chat.styles.ts:158`). What each piece does today:

- **Data.** `ChatMessageData` (`src/organisms/chat/chat.shared.tsx:73`) carries `id`, `role`, a required `content` string (`src/organisms/chat/chat.shared.tsx:76`), `author`, `provider`, `providerIcon`, `attachments`, `actions`, `streaming` (`src/organisms/chat/chat.shared.tsx:84`), the question fields, `error` (`src/organisms/chat/chat.shared.tsx:96`), `notice` and `activity` (`src/organisms/chat/chat.shared.tsx:104`). There is no slot for content the app renders itself.
- **Thread.** `Thread` (`src/organisms/chat/chat.shared.tsx:507`) is a kit `ScrollView` inside a frame (`src/organisms/chat/chat.shared.tsx:530-554`). It follows the end through `useChatTailFollow` (`src/organisms/chat/chat.shared.tsx:510-513`), is a keyboard stop with an inner ring while it overflows (`src/organisms/chat/chat.shared.tsx:514-516`, `src/organisms/chat/chat.shared.tsx:570`), measures its own width for the `assistant` gutter (`src/organisms/chat/chat.shared.tsx:519-520`), and throttles scroll events at 32 ms (`src/organisms/chat/chat.shared.tsx:553`). Its children are the empty state (`src/organisms/chat/chat.shared.tsx:555`), a labelled list of rows (`src/organisms/chat/chat.shared.tsx:556-566`) and the pending line (`src/organisms/chat/chat.shared.tsx:568`). It has no jump button, no anchoring, no busy state and no entrance.
- **Rows.** `chatThreadRows` folds consecutive activity into one row outside the terminal layout (`src/organisms/chat/chat.logic.ts:5-19`). `SpokenRow` (`src/organisms/chat/chat.shared.tsx:455-499`) draws the identity line (`src/organisms/chat/chat.shared.tsx:478-482`), the body, which is skipped when `content` is empty (`src/organisms/chat/chat.shared.tsx:483`), then questions, the notice callout, files, actions, the Responding line, "Reply failed" and the muted notice (`src/organisms/chat/chat.shared.tsx:484-495`). The person's bubble is a `GlassSurface` on the content layer (`src/organisms/chat/chat.shared.tsx:465-467`). Every row is a list item (`src/organisms/chat/chat.shared.tsx:476`).
- **Activity.** `ActivityRow` and `ActivityGroup` (`src/organisms/chat/chat.shared.tsx:415-448`) are a `Button plainLink` with a chevron and a panel behind a start rule (`src/organisms/chat/chat.styles.ts:91`), in 13/18 subtle ink by default (`src/organisms/chat/chat.styles.ts:88`), 14/21 muted ink in `assistant` (`src/organisms/chat/chat.styles.ts:134`) and the 13/20 mono in the terminal layout (`src/organisms/chat/chat.styles.ts:167`).
- **Typing lines.** `Thinking` (`src/organisms/chat/chat.shared.tsx:228-246`) is a busy `progressbar` named by its label, with three dots on one loop channel of 1200 ms, each dot reading a sixth of a cycle ahead of the one before (`src/organisms/chat/chat.shared.tsx:232-242`). Its visible label line is the 13/18 muted `thinkingLabel` (`src/organisms/chat/chat.styles.ts:95`).
- **Files.** The internal `Attachments` draws chips from the injected `Chip` and `Spinner` (`src/organisms/chat/chat.shared.tsx:248-266`), used twice on a message (`src/organisms/chat/chat.shared.tsx:486`, `src/organisms/chat/chat.shared.tsx:492`).
- **Root.** `Chat` (`src/organisms/chat/chat.shared.tsx:627-646`) takes the five anatomy parts and spreads its props into the thread and the composer (`src/organisms/chat/chat.shared.tsx:642-643`).

**Tests that pin today's behaviour.** `test/chat.test.tsx:29` (stable identity while a message streams, with the Responding text at `test/chat.test.tsx:40`), `test/chat.test.tsx:96` (both typing lines are progressbars, `test/chat.test.tsx:99-105`), `test/chat.test.tsx:67` (a message's file opens by its name), `test/chat.test.tsx:79` and `test/chat.test.tsx:90` (staged composer files, phase 07's), `test/chat.test.tsx:592` (actions blocked while disabled, pending or streaming); `test/chat-look.test.ts:28-40` (thread and bubble metrics), `test/chat-look.test.ts:65-84` (order and gaps under a reply), `test/chat-look.test.ts:86-90` (dots), `test/chat-look.test.ts:103-110` and `test/chat-look.test.ts:172-179` (activity type), `test/chat-look.test.ts:127-145` (the `assistant` column and gaps); `test/chat-scroll.test.tsx:27-143` (the follow hook) and `test/chat-scroll.test.tsx:145-179` (the thread on three platforms); `test/chat-activity-grouping.test.tsx:43-89` (folding, names, turn gaps, five list items, identity while a run grows); `test/chat-terminal.test.tsx:59-68` (terminal labels); `test/anatomy-parts-data.test.tsx:52-58` (the five parts).

**Docs and consumers.** The page is `src/organisms/chat/chat.md` (Usage at `src/organisms/chat/chat.md:50`, thirteen variants from `src/organisms/chat/chat.md:65`, one Do and Don't at `src/organisms/chat/chat.md:197-209`). Its hand-off presentation lists ten variant labels and six notes matched by their first two words (`docs/src/ui/detail/presentation-data.ts:3668-3694`, `docs/src/ui/detail/presentation.ts:64-76`). The showcase card is `docs/src/sections/data.tsx:712-731`, the template `docs/src/core/data/templates/chat.tsx:26-92`, the detail specimen `docs/src/ui/detail/reference-specimens.tsx:111-141`. The Wizard imports two style constants (`src/organisms/wizard/wizard.styles.ts:2`). Argus is the outside consumer (`briefs/chat-today.md` section 13.2).

**Missing.** A way to put a kit part in a turn. The hand-off's streaming caret, its dots timing and its row entrance (section 5). Everything else in the shadcn recipe that Canvas wants is already here or arrives with phases 01 to 07; this phase puts `Chat` on those parts so the family has one scroller, one bubble, one row, one file card and one status line.

## 3. Conversion decisions

| shadcn.io item | Kind | Canvas form |
|---|---|---|
| No props, no exports | part | `Chat` keeps its typed API. One field is added, `ChatMessageData.body` |
| Thread is a Message Scroller | composed from | `ChatThread` renders a scroller built with `createMessageScroller`, each row a `MessageScrollerItem`. Internal; no prop of the scroller is exposed |
| Each turn is a Message | composed from | a row is `Message compact` in the default and `assistant` layouts; the terminal layout keeps Chat's own row |
| The person's words are a Bubble (end, muted) | composed from | two private bubbles from `createBubble`: the thread bubble (default intent on the end side, the hand-off's `primary-soft` wash) and the desk bubble (`secondary`, the `assistant` layout's neutral fill) |
| The field is an Input Group | composed from | `ChatComposer`, as phase 07 leaves it |
| The agent's steps are a Trace (demo) | composed from | `activity` messages drawn by `TraceLine`, a folded run holding a `Trace`; or a `Trace` passed as a `body` row |
| Code in a reply is a Code Block (demo) | composed from | dropped inside Markdown: a fence stays mono text (`src/organisms/chat/markdown.shared.tsx:59`, DECISIONS sections 10 and 12.8). An app passes a `CodeBlock` as a `body` row |
| Dropdown Menu on the plus button (demo) | composed from | dropped: layout only in the demo. Attaching is `onAttach`; other controls sit in the composer's `tools` slot (phase 07) |
| Empty state (demo) | composed from | the existing `emptyState` slot (`src/organisms/chat/chat.shared.tsx:555`) |
| Tooltip (demo) | composed from | dropped: every icon-only control in Chat has an accessible name and the hand-off draws no tooltip |
| Busy | state | composer: phase 07's `streaming` and `pending`. Thread: the scroller's `streaming` busy state, set while any message streams; message actions and question forms stay blocked (`src/organisms/chat/chat.shared.tsx:458`, `src/organisms/chat/chat.shared.tsx:561`) |
| Idle | state | Send enabled by phase 07's `chatComposerControl` |
| Empty | state | `emptyState`, shown when there are no messages and nothing is pending |
| Jump button active or inert | state | not shown: `showJump` is not passed (section 6) |
| Trace step Thinking to Thought | state | not Chat's: `Reasoning` (phase 09) as a `body` row. Before a reply starts, `pending` shows the typing line |
| Command step Running to Ran with output | state | not Chat's: `ToolCall` (phase 10) as a `body` row, or an `activity` message whose words carry the state |
| Copy button off until the closing fence | state | not in Chat: no `CodeBlock` is drawn by Markdown. `CodeBlock streaming` (phase 02) covers it in a `body` row |
| AI SDK status values | state | the app maps them: submitted to `pending`, streaming to `streaming` on the message (and on the composer), error to `error` on the message, ready to nothing |
| Rule 1: each person turn is a scroll anchor | behaviour | not used: `ChatThread` flags no row `anchor` and stays pinned to the end. Anchoring is `MessageScroller`'s, for an app that composes its own thread |
| Rule 2: follow the reply, release on scroll | behaviour | `follows`, always on in `ChatThread`, released by offset (more than 48 from the end) and resumed at the end, as today |
| Rule 3: pin to the bottom; the peek of the previous turn (`scrollPreviousItemPeek`, the 64 px anchoring offset) | behaviour | this is `ChatThread`'s configuration: no anchor, `follows`. The peek is not used because no row anchors; it is `MessageScroller`'s fixed anchoring rule, not a prop (phase 03) |
| Rule 4: opening position, hidden until placed | behaviour | the thread opens at the end (the scroller's default; neither opening boolean is passed). The hold until the first position is the scroller's (phase 03) |
| Rule 5: Enter sends, Shift+Enter, IME | behaviour | phase 07: `sendsOnEnter` and `chatSubmitsOnEnter` (`src/organisms/chat/chat.logic.ts:28-36`). Unchanged here |
| Rule 6: the person's turn fades and rises | behaviour | the row entrance of section 7, on every row appended after the thread opened, as the hand-off draws it; skipped under Reduce Motion |
| Rule 7: prefilled demo field | behaviour | dropped: demo only |
| Rule 8: busy while streaming, stop button | behaviour | composer per phase 07 (`streaming`, `onStop`); the thread's busy state as above; Reset is the app's |
| Rule 9: agent turn unframed, Trace then Markdown, fences as Code Block | behaviour | replies are unframed today and stay so; steps are `activity` rows or a `body` row; fences stay mono text |
| Rule 10: plus menu is layout only | behaviour | dropped; `onAttach` and `tools` |
| Rule 11: the parent supplies the height | behaviour | the same contract: `root` and `thread` take their height from the parent (`src/organisms/chat/chat.styles.ts:51-52`), documented at `src/organisms/chat/chat.md:197-209` |
| Rule 12: Reset restarts the thread | behaviour | the app's: Chat holds no messages, so the app replaces `messages`. A replaced thread is a new opening and nothing rises (section 7) |
| Viewport is a focusable region named Messages | accessibility | the scroller's viewport, a tab stop only while rows overflow, named by `label` (default "Conversation") |
| Content column is a log | accessibility | `list`: rows are list items, as tests and Argus rely on. No live log. State is spoken by the two busy progressbars and the polite "Reply failed" |
| Jump button inert while nothing is below | accessibility | not applicable: no jump button |
| App supplies the field label, button names, busy | accessibility | built in: `composerLabel`, `sendLabel`, phase 07's `stopLabel`; Chat sets the busy state itself |
| Scroll keys with the transcript focused | keyboard | the platform's own on the focused viewport; Chat adds no key handler |
| Tab order | keyboard | thread (while it overflows), then the controls inside rows in reading order, then the composer |
| Reduced motion skips the entrance | accessibility | kept: rows land at once, the caret holds solid, the dots hold still |
| Base UI | dependency | none: React Native primitives and kit parts |
| `@ai-sdk/react` `useChat` | dependency | none: data in, callbacks out. The docs name no SDK |
| `requestSubmit`, `onKeyDown`, `isComposing` | dependency | phase 07 |
| Markdown renderer | dependency | the kit's `Markdown`, unchanged |
| DOM scroll container and scroll keys | browser only | the kit `ScrollView` inside `MessageScroller` |
| `requestSubmit` and the textarea key handler | browser only | phase 07's composer |
| `isComposing` and key code 229 | browser only | `chatSubmitsOnEnter` reads both where the platform reports them (`src/organisms/chat/chat.logic.ts:28-36`) |
| Wheel, touch and key detection to release following | browser only | release by offset, the rule of `src/style/tail-follow.ts`, which phase 02 creates from Chat's hook |
| `aria-busy` and the log live region | browser only | `aria-busy` with `accessibilityState.busy` on the viewport, set by the scroller; list semantics in place of a log |
| Hydration flash handling | browser only | the scroller's opening hold (phase 03) |
| CSS fade and rise, `prefers-reduced-motion` | browser only | `Animated.timing` on the native driver and `useReducedMotion` (section 7) |
| Dropdown portal and Tooltip hover | browser only | dropped with their parts |
| `Turn = { id, role, text }` | data | `ChatMessageData`: `id`, `role`, `content` |
| AI SDK message with `parts[]` | data | one row per part: a text part is a message with `content`; any other part is a message whose `body` is the kit part the app built. No typed union of parts |
| `useChat` result | data | `messages`; `pending` and `streaming`; `onSend`; `onStop` (phase 07); regenerate is a message action (`actions`, `onAction`) |
| AI Elements Conversation, its scroll button, empty state, download and `messagesToMarkdown` | equivalent | pinned to the end is `ChatThread`; no scroll button; `emptyState`; download and Markdown export are the app's, from its own `messages` |

**Names.** No export is added, renamed or removed. `body` is the name DECISIONS section 4.7 fixes.

**One component, one new field.** The shadcn recipe exposes its parts and lets the reader compose them. Canvas already has the composed component with a data API, and Argus builds on it, so the recomposition happens inside: the parts replace Chat's private drawing code and no prop of theirs leaks out. What a reader would have composed by hand (a tool call between two paragraphs) arrives as rows: order inside a turn is the order of `messages`.

**State.** Unchanged: the app owns messages, drafts, answers and every status flag. Chat owns the scroll position (through the scroller), the open state of each activity line, the local question position, and now which rows are entering.

**Why `content` stays required.** A row that carries only `body` passes `content: ""`. Making `content` optional would break every consumer that reads the field as a string from its own `ChatMessageData` values, which Argus does and persists (`briefs/chat-today.md` section 14.3). Empty content already draws no body (`src/organisms/chat/chat.shared.tsx:483`).

**Browser-only mechanisms.** Listed in the table. The only new machinery in this phase is motion, and it runs on `LoopView` and `Animated` (section 7).

## 4. Canvas API

The only API change is one field. The types below show the message type with the new field, flattened for reference, and the two props types that take it. Only `body` and the JSDoc on `content`, `body` and `streaming` are new; every other JSDoc line and both `extends` clauses (`src/organisms/chat/chat.shared.tsx:73-106`, `:124`) stay as they are. Nothing else in `ChatThreadProps`, `ChatMessageProps` or `ChatProps` changes (`src/organisms/chat/chat.shared.tsx:107-149`, `src/organisms/chat/chat.shared.tsx:190`); `ChatComposerProps` is phase 07's.

```ts
import type { ReactNode } from "react";
import type { LayoutStyle } from "../../style/index.js";

/** Application-owned message data. Update content under the same id while streaming. */
export interface ChatMessageData {
  id: string | number;
  role: "user" | "assistant" | "system";
  /** The message's text. Pass "" on a row that carries only `body`. */
  content: string;
  /**
   * Content the app renders for this row: one kit part such as a `Trace`, a `CodeBlock` or an
   * `Attachment`. It sits in the row's column directly under `content`, outside the bubble, and
   * spans the column. A row may carry `body` alone. Order inside a turn is the order of rows, so
   * text, a tool call, more text and the sources are four messages with the same `role`. Chat
   * adds no role, label or state to it: the part names itself and shows its own status. On an
   * `activity` row it sits in the expanded panel under the markdown.
   */
  body?: ReactNode;
  author?: string;
  provider?: string;
  /** Application-supplied provider mark; give the image/icon an accessible provider name. */
  providerIcon?: ReactNode;
  attachments?: readonly ChatAttachmentData[];
  /** Application-owned choices beneath the message; omit once the choice is resolved. */
  actions?: readonly { id: string; label: string; primary?: boolean }[];
  /** Content is still arriving: the Responding line shows, and a caret blinks under the text (not in the terminal layout, nor on a row with `body`). */
  streaming?: boolean;
  /** Optional structured question form beneath assistant content. */
  questions?: readonly ChatQuestionData[];
  questionAnswers?: readonly ChatQuestionAnswerData[];
  questionIndex?: number;
  questionsSubmitted?: boolean;
  questionsDisabled?: boolean;
  /** Marks a failed reply with an explicit error label as well as error ink. */
  error?: boolean;
  /** Persisted delivery, fallback, or other supplementary information. */
  notice?: string;
  /** Work the assistant did rather than said: one muted line that expands to its content. */
  activity?: boolean;
}

/** Unchanged. FILL; the parent supplies the height. */
export interface ChatThreadProps {
  messages: readonly ChatMessageData[];
  onOpenAttachment?: (attachment: ChatAttachmentData) => void;
  pending?: boolean;
  pendingLabel?: string;
  pendingIcon?: ReactNode;
  label?: string;
  emptyState?: ReactNode;
  plain?: boolean;
  terminal?: boolean;
  flush?: boolean;
  assistant?: boolean;
  disabled?: boolean;
  onAction?: (messageId: string | number, actionId: string) => void;
  onQuestionAnswerChange?: (messageId: string | number, answers: ChatQuestionAnswerData[]) => void;
  onSubmitQuestionAnswers?: (messageId: string | number, answers: ChatQuestionAnswerData[]) => void;
  onQuestionIndexChange?: (messageId: string | number, index: number) => void;
  testID?: string;
  style?: LayoutStyle;
}

/** Unchanged. FILL. `ChatMessage` renders one row alone, as a list item. */
export interface ChatMessageProps {
  message: ChatMessageData;
  onOpenAttachment?: (attachment: ChatAttachmentData) => void;
  plain?: boolean;
  terminal?: boolean;
  assistant?: boolean;
  disabled?: boolean;
  pending?: boolean;
  onAction?: (messageId: string | number, actionId: string) => void;
  onQuestionAnswerChange?: (messageId: string | number, answers: ChatQuestionAnswerData[]) => void;
  onSubmitQuestionAnswers?: (messageId: string | number, answers: ChatQuestionAnswerData[]) => void;
  onQuestionIndexChange?: (messageId: string | number, index: number) => void;
  testID?: string;
}
```

**Axes.** Unchanged. Layout: `terminal`, then `assistant`, then the default card (`src/organisms/chat/chat.shared.tsx:518`). `flush` and `plain` are orthogonal. `body` is content, not an axis.

**State.** Controlled data only, as today. `body` is rendered as given on every render; Chat keeps no copy of it. Keep the element's identity stable across renders (the same component at the same row `id`) so a part keeps its own state while the message updates.

**Sizing.** `Chat`, `ChatThread` and `ChatMessage` stay FILL (`src/organisms/chat/chat.shared.tsx:457`, `src/organisms/chat/chat.shared.tsx:509`). A row with `body` gets a column of definite width, so a FILL part resolves and a HUG part hugs at the start. `body` is never capped by Chat beyond the row's own side padding (section 5).

**Usage.** The parent bounds the height in each example.

```tsx
// A step list between two paragraphs. Three rows, one turn.
<Chat
  messages={[
    { id: "ask", role: "user", content: "Why does the release build fail?" },
    { id: "plan", role: "assistant", author: "Planner", content: "I will run the build and read the log." },
    {
      id: "steps",
      role: "assistant",
      content: "",
      body: (
        <Trace label="Build steps">
          <TraceLine icon="terminal" title="Ran pnpm build" detail="41s">
            <CodeBlock terminal compact>{buildLog}</CodeBlock>
          </TraceLine>
          <TraceLine icon="fileText" title="Read config.ts" />
        </Trace>
      ),
    },
    { id: "answer", role: "assistant", content: "The port is read as a **string**. Parse it before the server starts." },
  ]}
  value={draft}
  onChangeText={setDraft}
  onSend={send}
/>
```

```tsx
// The worked example of DECISIONS section 4.7: text, a tool call, more text and the sources.
// `ToolCall` is phase 10's and `Sources` phase 18's; their props are those phases' to define,
// so the two elements are built elsewhere in the app and only placed here.
declare const toolCall: ReactNode; // a <ToolCall> element
declare const sources: ReactNode; // a <Sources> element

const turn: ChatMessageData[] = [
  { id: "t1", role: "assistant", author: "Researcher", content: "I will check the changelog first." },
  { id: "t2", role: "assistant", content: "", body: toolCall },
  { id: "t3", role: "assistant", content: "Version 4 removed the alias. Use the palette prop.", streaming },
  { id: "t4", role: "assistant", content: "", body: sources },
];

<ChatThread assistant label="Research" messages={[question, ...turn]} />
```

```tsx
// One row alone, with text and a part under it.
<ChatMessage message={{ id: "diff", role: "assistant", content: "Here is the change.", body: <CodeBlock diff>{patch}</CodeBlock> }} />
```

How the worked example draws: `t1` carries the author line, because the app named it there and only there; `t2` and `t4` are rows with no text, so they draw the part and nothing else; the four rows are one turn because their `role` is the same side as the row before, which sets them 14 apart in the default layout, 20 in `assistant` and 12 in the terminal layout (section 5); the caret and the Responding line belong to `t3` alone.

## 5. Anatomy and look

**Anatomy parts.** Unchanged, in the hand-off's order: Thread, Assistant message, User message, Avatar, Composer (`tools/v4/handoff/cv-kit-data.js:60`; `src/organisms/chat/chat.shared.tsx:633-637`). `Message`, the bubbles, the scroller, `TraceLine` and `Attachment` sit below Chat's `AnatomyScope` (`src/organisms/chat/chat.shared.tsx:640`) and register nothing. The body target keeps wrapping the bubble or the reply (`src/organisms/chat/chat.shared.tsx:483`). One fix: the "Assistant message" target goes to the first message that is not the person's, has `content` and is not `activity` (today an activity row can take it and draw no part, `src/organisms/chat/chat.shared.tsx:525`).

**Row tree, default and `assistant` layouts.**

```
MessageScrollerItem (the list item in a thread; turn margin and the assistant gutter on its style)
└─ row entrance wrapper (one node; animated only on a row that entered)
   └─ outer row View (testID, FILL, side padding; the list item when ChatMessage renders alone)
      └─ Message compact end={user} (author, meta and avatar only when the turn is identified)
         └─ content column (Chat's own, gap 6)
            ├─ body target: the bubble (person) or the reply (Markdown or plain text), then the caret line while streaming
            ├─ body (the app's part)
            ├─ questions
            ├─ notice callout (default layout)
            ├─ files (default layout)
            ├─ actions
            ├─ files (assistant layout)
            ├─ Responding line, "Reply failed", muted notice (assistant layout)
```

The terminal layout keeps today's tree (`src/organisms/chat/chat.shared.tsx:476-497`) with `body` in the same place, under `content`.

**Metrics.** Every value is today's unless the last column says otherwise.

| What | Value | Source | Change |
|---|---|---|---|
| Thread padding and row gap, default | 16, 14 | `src/organisms/chat/chat.styles.ts:53`; `tools/v4/handoff/cv-kit-code3.js:136` | none; now the public `MessageScroller`'s web skin `content` and `metrics`, the same 16 and 14 (phase 03, section 9, step 3) |
| Thread, `assistant` | column 816 centred, 24 above and below, no gap; rows carry 40 or 20 above | `src/organisms/chat/chat.styles.ts:111-112`, `src/organisms/chat/chat.styles.ts:120-121` | the 40 (or 16 when narrower than 480) side gutter moves from the content to each item, the empty state and the pending line |
| Thread, terminal | 12 by 10, rows 12 apart | `src/organisms/chat/chat.styles.ts:161`, `src/organisms/chat/chat.styles.ts:163` | the content gap becomes 12 (it is 10 today with the rows 12 apart inside a list), so the pending line sits 12 under the last row |
| Row side padding | 14 percent, 20 percent in `assistant`, 4 start inset for replies there | `src/organisms/chat/chat.styles.ts:59-60`, `src/organisms/chat/chat.styles.ts:125-126` | none |
| Content column | gap 6; end aligned for the person | `src/organisms/chat/chat.styles.ts:61-62` | stretches when the row has questions or `body` |
| Identity line | 11/14 weight 500 subtle ink, provider 11/14, icon first, 6 apart | `src/organisms/chat/chat.styles.ts:64`, `src/organisms/chat/chat.styles.ts:150-151` | drawn by `Message compact` with the same numbers (phase 05, section 5) |
| Person's bubble, default | `primary-soft`, 16 with a 4 tail, 13 by 9, text 14/21.7 | `src/organisms/chat/chat.styles.ts:146-149`; `tools/v4/handoff/cv-kit-code3.js:131` | drawn by the thread bubble (phase 04) |
| Person's bubble, `assistant` | `muted`, corner 10, 16 by 12, text 15/21 | `src/organisms/chat/chat.styles.ts:153-154` | drawn by the desk bubble |
| Activity line | 14/20 `muted-foreground`, chevron, panel behind a 2 px start rule 8 in with 12 padding | phase 01, section 5 | default layout: was 13/18 subtle ink. `assistant`: was 14/21. Interactive lines are at least 44 tall on iOS and 48 on Android (section 12) |
| Activity line, terminal | 13/20 mono, muted | `src/organisms/chat/chat.styles.ts:167` | none: Chat-owned |
| Files on a message | `AttachmentGroup tiny wraps`, 6 apart | phase 06, section 9 | the `fileText` glyph, the spinner in the glyph's place, a neutral failed chip; 6 where `assistant` and terminal had 8 (`src/organisms/chat/chat.styles.ts:65`) |
| Typing line | three 5 px dots 3 apart in subtle ink, label 13/18 muted | `src/organisms/chat/chat.styles.ts:94-98`; `tools/v4/handoff/cv-kit-code3.js:134` | drawn by `TypingLine`; timing changes (section 7) |
| Caret | 7 by 14 in `primary`, 2 from the start, on a line of the body's line height (21.7, or 21 in `assistant`) directly under the text | `tools/v4/handoff/cv-kit-code3.js:131` | new |
| `body` | no padding, no fill, no cap of its own; 6 under the text and 6 above what follows | the column gap | new |

**The `body` row.**

- Place: in the content column directly under `content` and above questions, the notice, files and actions. It is outside the bubble: on the person's turn the bubble hugs the text and the part sits under it across the row.
- Width: the row's column stretches whenever the message has `body` (as it does for questions today, `src/organisms/chat/chat.styles.ts:63`), because a FILL part collapses in a content-sized column (`src/style/sizing.ts:236-241`). The column is as wide as the row allows: 86 percent of the thread in the default layout, the reading column less the 4 px inset in `assistant` (80 percent for the person), the full width in the terminal layout, whose column already grows (`src/organisms/chat/chat.styles.ts:162`). A painted sibling in the same row (the notice callout, a Markdown table) is then as wide as the column too, as in a question row.
- Identity line: the rule does not change (`src/organisms/chat/chat.shared.tsx:473-474`). A body-only row whose message names an `author`, `provider` or `providerIcon` draws the line above the part; one that names none draws none. In the terminal layout every spoken row is labelled today; a row with `body`, empty `content` and no named author draws no label, so a turn of several rows is not labelled on every part.
- Gaps and turn grouping: a body row is a row. Rows are 14 apart in the default layout; in `assistant` a row sits 40 under a row from the other side and 20 under a row from the same side (`src/organisms/chat/chat.shared.tsx:562-565`); 12 in the terminal layout. Nothing else groups rows: there is no turn wrapper and no shared bubble.
- Activity folding: `chatThreadRows` is unchanged. A `body` row that is not `activity` ends an activity run on either side of it, as any spoken row does (`src/organisms/chat/chat.logic.ts:10-13`). An `activity` message with `body` is still an activity line: the part sits in its expanded panel under the markdown, and the line is expandable when it has `content` or `body`.
- Anatomy: a body-only row has no `content`, so it takes no anatomy target.

**Skins.** One look on the web, iOS and Android, as today (`src/organisms/chat/chat.styles.ts:157-158`): no platform ships a conversation control (design language rule 4; the `chat` row of `PLATFORM-REFERENCES.md`). The injected controls keep their platform shape. `MessageScroller`, the two Chat-owned scrollers and `Message` inject the platform `Button`, so they are divergent builds and arrive as parts from the three entries (phase 03, section 9, step 3; phase 05, section 9, step 2; `briefs/authoring-rules.md` section 3). The two bubbles inject nothing and are built in the shell from `createBubble` (phase 04, section 9, step 1).

**Materials.** Unchanged in role. The frame is the content-layer `GlassSurface` it is today (`src/organisms/chat/chat.shared.tsx:521`, `src/organisms/chat/chat.shared.tsx:639`). The person's bubble is a content pane, now through `Bubble`'s `GlassPane` with the same tints (`primary-soft`, or `muted` on the desk bubble). A file card is `Attachment`'s content pane. The scroller, `Message`, `TraceLine`, the typing lines and the caret paint no pane. `body` is the app's part and brings its own material. In solid mode the tree holds no material node. The entries in `tools/materials/manifest.ts:7-11` stay as they are.

**Hand-off parity.** The hand-off draws `chat` (`tools/v4/handoff/cv-kit-data.js:60-62`, `tools/v4/handoff/cv-kit-code3.js:119-139`). The kit follows the code-driven renderer, which draws real messages (`test/chat-look.test.ts:26`). Four points were open (DECISIONS section 12.6):

| Point | What the hand-off draws | The kit today | Phase 08 |
|---|---|---|---|
| Streaming caret | A 7 by 14 block in the accent, `margin-left:2px`, `blink 1s step-end infinite`, appended after the content inside the body (`tools/v4/handoff/cv-kit-code3.js:131`). A reply's content is the Markdown block, a column, so the caret starts a line of its own under the last block. The keyframe hides it for the second half of each second (the Component page, line 89). The static preview draws it after the last word instead, 3 px in (`tools/v4/handoff/cv-kit-data.js:62`) | none; a Responding typing line under the content (`src/organisms/chat/chat.shared.tsx:493`) | The caret on its own line under the text, blinking on a one second step. The Responding line stays (section 12) |
| Dots | Three dots on `dots 1.2s` with delays of 0, 150 and 300 ms (`tools/v4/handoff/cv-kit-code3.js:134`). The keyframe is defined on ten pages as opacity .25 at 0, 80 and 100 percent and 1 at 40 percent with a 2 px lift at the peak (the Data page, line 74); the Templates page has no lift (line 35); the Component page defines no `dots` keyframe, so its own preview holds still | 1200 ms, floor .35, peak at 25 percent, no lift, straight segments, and each dot reads a sixth of a cycle ahead of the one before, so by the code the last dot leads (`src/organisms/chat/chat.shared.tsx:242`, `src/style/loop.tsx:185`) | The Data page's keyframe: floor .25, peak at 40 percent, back at 80, a 2 px lift, each dot 150 ms after the one before, the first leading |
| Row entrance | The Data page's chat card gives every row `rise .4s cubic-bezier(.2,.8,.2,1) both`, from 16 px lower and transparent (lines 70 and 392). The Templates page uses `rise .35s both` from 12 px (lines 33 and 176). The Component page's chat renderer uses none (`tools/v4/handoff/cv-kit-code3.js:135-137`) | none | Rows appended after the thread opened rise once: 16 px and opacity, 400 ms, that curve |
| Row gap | 14 in the code-driven renderer (`tools/v4/handoff/cv-kit-code3.js:136-137`), 12 in the static preview (`tools/v4/handoff/cv-kit-data.js:62`), 10 on the Data card and the Templates page | 14 (`src/organisms/chat/chat.styles.ts:53`) | 14, the renderer the kit follows. No change |

How the parity tooling records it: `chat` is a hand-off component, so nothing is added to `tools/v4/repository-components.ts`. The `streaming` knob that phase 07 restores drives the caret on the detail page (phase 07, section 8, step 8). The motion goes through the tuning harness with a new reference card (section 7).

## 6. Behaviour

**Thread on the scroller.** `ChatThread` renders `<Scroller follows list label={label} streaming={streaming}>` as the frame's first child, where `Scroller` is the layout's scroller part: `MessageScroller` by default, `AssistantScroller` in `assistant`, `TerminalScroller` in the terminal layout (section 8, step 7), and `streaming` is today's derivation, `messages.some((message) => message.streaming)` (`src/organisms/chat/chat.shared.tsx:517`).

- Which rows anchor: none. No item is flagged `anchor`, so an appended row never moves the view by itself and no spacer opens. The thread is a messaging-app thread pinned to the end, which is what it is today and what Argus's panels rely on.
- Follow: within 48 of the end the view follows every growth of the content (a new row, streaming text, a question form changing height, the typing line mounting, a resize), with one unanimated move per frame. Scrolling more than 48 away pauses it; returning resumes it. These are the rules of `useChatTailFollow` today, now run by the scroller's engine on the same pure functions (phase 03, section 6). The effect that requested a follow on every data change (`src/organisms/chat/chat.shared.tsx:513`) goes: a change that does not grow the content needs no move.
- Opening: at the end. Neither opening boolean is passed.
- Empty state and the pending line: children of the scroller that are not items, in today's places. The empty state still fills the thread (`src/organisms/chat/chat.styles.ts:93`).
- Jump button: off. `showJump` is not passed and there is no prop for it. Reasons: the hand-off draws none; a flat boolean that defaults on cannot be switched off later (DECISIONS section 3.4); and it would be a new control over every existing thread, Argus's included. So this is not a visible change. An app that wants the button composes `MessageScroller` itself.
- Busy: the viewport is marked busy while a message streams. This is new and not visible; it tells a screen reader the transcript is still changing.
- Throttle: scroll events arrive every 16 ms instead of 32 (phase 03, section 9, step 8). Not public.

**Streaming rules.**

- `pending` with no streaming message shows the pending typing line under the last row (`src/organisms/chat/chat.shared.tsx:568`). It is not a row and never rises.
- A message with `streaming` shows the caret under its text (not in the terminal layout, and not on a row that carries `body`, whose part shows its own state) and the Responding line. Both go when the flag clears. The app keeps the row's `id` stable while `content` grows, so nothing remounts and nothing rises again.
- While any message streams, or `pending` or `disabled` is set, message actions and question forms are blocked, as today.
- The thread does not read the root `streaming` that phase 07 added for the composer. `ChatThreadProps` has no such prop and gains none; an app that waits for a first token uses `pending`.

**Activity lines.** A line opens and folds on press, Enter or Space (`TraceLine`). Chat holds each line's open state so it can keep today's accessible names. A run keeps its state while it grows, because its row is keyed by the first message's `id` (`src/organisms/chat/chat.shared.tsx:560`). A message with neither `content` nor `body` is static text that Tab skips; today it is a disabled button. A line's content mounts at its first open and then stays mounted (phase 01). Chat maps no status onto a line in this phase: `streaming` and `error` on an activity message draw nothing, as today (section 12).

**Keyboard map.**

| Key | Focus is on | Effect |
|---|---|---|
| Tab, Shift+Tab | the page | The thread's viewport while its rows overflow, then every control inside the rows in reading order (an expandable activity line, a file chip that opens, question controls, action buttons, whatever is focusable inside a `body`), then the composer |
| Arrow Up and Down, Page Up and Down, Home, End, Space | the thread's viewport, on the web | The browser scrolls the viewport. Moving more than 48 from the end pauses following; reaching the end resumes it |
| Enter, Space | an expandable activity line | Opens or folds it |
| Enter, Space | a file chip with `onOpenAttachment`, an action button | Opens the file; calls `onAction` |
| the question form's keys | a question | Unchanged (`src/organisms/chat/chat.shared.tsx:268`) |
| Enter, Shift+Enter | the composer | Phase 07's map |

Chat adds no key handler of its own in this phase.

**Focus.** The scroller draws the viewport's inner ring, so `frame.innerRing()` goes (`src/organisms/chat/chat.shared.tsx:570`). An entering row is focusable from its first frame; the entrance changes opacity and a transform, never layout or hit testing. A row's focus is never moved by Chat. The composer's focus rules are phase 07's.

**Roles, labels, live regions.**

- The viewport is the list and carries `label`, on one node where today the scroll view and the list both carry it (`src/organisms/chat/chat.shared.tsx:538-539`, `src/organisms/chat/chat.shared.tsx:556`).
- Each row is one list item: the `MessageScrollerItem` in a thread, the outer row when `ChatMessage` renders alone. A closed thread has the same count and order of list items as today. Two exceptions: a message's files are now a nested list (phase 06's `AttachmentGroup` and its cells), and a `body` part that is a list brings its own items. An open activity run adds one list item per line, because the lines of a `Trace` are list items.
- `Message` names the sender through its header; Chat passes `author` and `meta` only when the turn is identified, so nothing is announced that is not drawn.
- Both typing lines stay busy progressbars named by their label ("Assistant is thinking…" by default, "Responding…"). "Reply failed" stays a polite region (`src/organisms/chat/chat.shared.tsx:494`).
- Activity names stay "<summary>, show details" and "<n> steps: <summary>, hide details", passed to `TraceLine` as `accessibilityLabel`.
- The caret is decorative and hidden from assistive technology. The entrance says nothing.
- `body`: Chat adds no role, name or state. A screen reader reaches the row as a list item and reads its content in order: the sender if drawn, the text, then the part with the names the part gives itself. A body-only row is a list item whose content is the part. The app names its part (`Trace label`, a `CodeBlock`'s title) and puts state in its words (DECISIONS section 3.10).
- No row is announced on arrival: under `list` the scroller is not a live log, and Chat passes no `announcement`. That is today's behaviour (section 12).

**Pointer and touch.** Hover belongs to the parts. On iOS and Android an interactive activity line is a 44 or 48 target; a static one stays text height. No overlay is involved, so there is no phone presentation.

## 7. Motion

Three effects, all from the hand-off (the parity table in section 5). None changes layout, and none commits React state per frame.

**Typing dots.** Machinery: `TypingLine`, which phase 05 creates in `src/molecules/message/typing-line.tsx`, with one loop channel per line and three `LoopView`s (`src/style/loop.tsx:98`, `src/style/loop.tsx:432`). Each dot gets two tracks on that channel, opacity and `translateY`, which `LoopView` animates (`src/style/loop.tsx:214-221`). The numbers move out of the skin module into a new file, `src/molecules/message/message.motion.ts`, which this phase creates because it changes them (DECISIONS section 7; phase 05, section 7):

| Constant | Value | Source |
|---|---|---|
| `period` | 1200 | `dots 1.2s` (`tools/v4/handoff/cv-kit-code3.js:134`) |
| `stops` | 0, 0.4, 0.8, 1 | the keyframe's 0, 40, 80 and 100 percent (the Data page, line 74) |
| `opacity` | 0.25, 1, 0.25, 0.25 | the same keyframe |
| `lift` | 0, -2, 0, 0 | `translateY(-2px)` at the peak |
| `stagger` | 150 | `${i*.15}s`: dot `i` runs 150 ms after dot `i - 1`, the first leading |
| `curve` | 0.25, 0.1, 0.25, 1 | CSS `ease`, the default timing function between keyframes |
| `parked` | 0.4 | today's park phase, kept |

The file also exports the two tracks built from the table: each moving segment sampled at eight points along `curve`, since a track is straight between its points (`src/style/loop.tsx:159-164`). A dot's `offset` is `-index * stagger / period`: the track reads the channel that many cycles ahead (`src/style/loop.tsx:185`), a negative value reads behind, and the wrap handles it (`src/style/loop.tsx:93-96`). The table also drives `Message`'s own `streaming` line, which is the point of sharing it.

**Caret.** Machinery: one `LoopView` per caret on one module-level channel, started when the first caret mounts and stopped when the last unmounts, exactly as the Input's pinned caret does on the same hand-off blink (`src/atoms/input/input.shared.tsx:91-93`, `src/atoms/input/input.shared.tsx:103-111`). Table `CHAT_CARET` in a new file, `src/organisms/chat/chat.motion.ts`, which this phase creates: `period: 1000`, opacity 1, 1, 0, 0 at 0, 0.5, 0.501, 1 (visible for the first half second, hidden for the second, with no fade).

**Row entrance.** Machinery: `Animated.timing` on one `Animated.Value` per entering row, driving opacity from 0 to 1 and `translateY` from the travel to 0, with `useNativeDriver: supportsNativeDriver` (`src/style/motion.ts:54`). It is the mechanism of the kit's `Reveal` (`src/atoms/reveal/reveal.shared.tsx:179-200`). Table `CHAT_RISE` in `src/organisms/chat/chat.motion.ts`, the new file above:

| Constant | Value | Source |
|---|---|---|
| `duration` | 400 | `rise .4s` on the Data page's chat rows (line 392) |
| `travel` | 16 | `translateY(16px)` in that page's keyframe (line 70), the Component page's too (line 88) |
| `curve` | 0.2, 0.8, 0.2, 1 | `cubic-bezier(.2,.8,.2,1)` on the same rows |

400 is inside the 100 to 700 ms rule for a literal `duration` (`test/design-rules-source.test.ts:149-159`).

Which rows rise is decided by a pure function, `chatEnteringRows(previous, next)`, added to `src/organisms/chat/chat.logic.ts`. It takes the row keys of the last commit (null before the first) and of this render and returns the keys that enter:

- before the first commit: none. A thread that opens with history lands still;
- the last commit had no rows: every row. The first message of a new conversation rises, and so does a history that arrives after an empty mount;
- otherwise, find the last row of this render that was also in the last commit. If there is none the thread was replaced and nothing rises. If there is one, the new rows after it rise; rows before it (older history prepended, a row inserted mid-thread) do not.

The thread computes the set during render from a ref of the committed keys and updates the ref in an effect. Each row sits in one wrapper inside its `MessageScrollerItem`: an `Animated.View` when the row entered, a plain `View` otherwise, chosen once at mount so the row's subtree never remounts. The wrapper is inside the item, never the item, because the scroller measures items (phase 03, section 3). The pending line, the empty state and a standalone `ChatMessage` have no wrapper.

`Reveal` itself is not used: it starts when a block scrolls into view, so history rows would rise as the reader scrolls back through them, and its timing is its own (460 ms, an out cubic, `src/atoms/reveal/reveal.styles.ts:32-41`).

**Reduce Motion** (`useReducedMotion`, `src/style/motion.ts:183`, read live). The dots park at `parked` and take no lift track, so they hold still on the baseline at three opacities. The caret holds solid, as the Input's does. A row lands at once: the wrapper is the plain `View`, and an entrance in flight when the setting turns on jumps to its end. State stays readable in every case: the busy progressbars, their labels and the text are unchanged.

**Tuning harness.** All three are judged by eye against a recording, so all three go through the harness (DECISIONS section 7; `CLAUDE.md`, "Motion").

- Reference card `v4-chat-motion`, written under `## References` in `tools/native/liquid-motion.md` (`tools/native/liquid-motion.md:860`) and declared in `.tuning-harness.json` `references`. Record from the vendored hand-off in a browser, before any kit change: the Data page's chat card while a message is sent and the typing bubble runs (entrance and dots), and the Component page's chat with the `streaming` knob and its Streaming variant (caret, in both placements). The card lists: the caret's size, colour, step and its place under a Markdown reply; the dots' period, order, floor, peak and lift; the entrance's travel, duration and curve; and the three open differences below.
- Harness route `/testing/chat-motion` (three new files, section 8): a default and an `assistant` thread, a control that appends a person's row and then a reply, one that prepends history, one that replaces the thread, one that toggles `streaming` on the last reply, one that toggles `pending`, and a render counter.
- `.tuning-harness.json`: add `src/molecules/message/message.motion.ts` and `src/organisms/chat/chat.motion.ts`, the two new files, to `sources`, and `/testing/chat-motion` to `harness.routes`. No skin module is listed.
- Evidence rows in `tools/native/liquid-motion.md` before any push: a harness row, then shipped-surface rows for `components/chat`, the Data page's `c-chat` card and `templates/chat`, on the web, iOS and Android, each with its `Surface` and `Versus reference` cells.
- Open differences that lead the report and go to the owner as decisions, never into the log as matches: the caret trails the last word in the hand-off's static preview and on a person's turn; the Templates page's entrance is 350 ms on the default curve from 12 px; rows present when the hand-off page loads rise there and do not here.

## 8. Work breakdown

Each numbered replacement (steps 2 to 8) leaves the kit green and can be committed alone. Before step 1 phases 01 to 07 have landed.

1. **Baseline.** `bun run build` and `bun run check-size`; note the three gzip figures. Capture the Chat docs page, the `c-chat` card and the chat template in the matrix of section 10. Run the test files of section 10 and confirm they pass.

2. **Typing lines on `TypingLine`.** No tree change outside the line.
   - `src/organisms/chat/chat.shared.tsx`: import `TypingLine` and the message `webSkin` from the message directory phase 05 creates. Replace `Thinking` at both call sites (`src/organisms/chat/chat.shared.tsx:493`, `src/organisms/chat/chat.shared.tsx:568`) with `TypingLine`, passing the skin, the label, `pendingIcon` on the pending line, and `labelStyle={s.terminalMuted(tokens)}` where `terminal` is set. Delete `Thinking` (`src/organisms/chat/chat.shared.tsx:228-246`).
   - `src/organisms/chat/chat.styles.ts`: delete `thinking`, `thinkingLabel`, `dots`, `dot` (`src/organisms/chat/chat.styles.ts:94-98`).
   - `test/chat-look.test.ts:86-90`: read the same numbers from the message skin's `typing` styles.
   - Guard: `test/chat.test.tsx:96` and `test/chat-activity-grouping.test.tsx:64` pass untouched (role, name, busy state, presence).

3. **Files on a message on `Attachment`.**
   - `src/organisms/chat/chat.shared.tsx`: replace both uses of the internal `Attachments` (`src/organisms/chat/chat.shared.tsx:486`, `src/organisms/chat/chat.shared.tsx:492`) with `<AttachmentGroup tiny wraps end={user}>` (imported directly, as phase 07 imports it) holding, per file, `const { id, ...file } = attachment` and `<Attachment key={id} {...file} onPress={...} />`, where `Attachment` is the injected part phase 07 adds to `ChatParts` and `onPress` calls `onOpenAttachment(attachment)` and is passed only when the handler exists and the file is neither uploading nor failed. Render nothing when the message has no files. Delete `Attachments` (`src/organisms/chat/chat.shared.tsx:248-266`), and `Spinner` and `Chip` from `ChatParts`, the defaults and the imports (`src/organisms/chat/chat.shared.tsx:209-222`).
   - The three entries: drop the `Spinner` and `Chip` imports and parts (`src/organisms/chat/chat.ios.tsx:7-8`, `src/organisms/chat/chat.ios.tsx:18`, and the same lines of `src/organisms/chat/chat.tsx` and `src/organisms/chat/chat.android.tsx`).
   - `src/organisms/chat/chat.styles.ts`: delete `attachments`, `attachment`, `messageAttachments` (`src/organisms/chat/chat.styles.ts:65-66`, `src/organisms/chat/chat.styles.ts:69`).
   - `test/skins-smoke.test.tsx:278-280`: the comment names an attachment Chip; say `Attachment`.
   - Guard: `test/chat.test.tsx:67` (the message file's name "Open release-plan.pdf", `Attachment`'s default `openLabel`) and `test/chat-look.test.ts:65-84` pass untouched; `test/chat.test.tsx:79` and `test/chat.test.tsx:90` test the composer's staged files and stay as phase 07 leaves them. No chat test asserts the visible "Uploading <name>…" line today; it goes with `Attachments`, and the uploading state is named by the `Attachment` spinner.

4. **Activity rows on `TraceLine`.** Default and `assistant` layouts only. The data API (`activity`, `author`, `notice`, `content`) is unchanged; only the drawing moves.
   - `src/organisms/chat/chat.shared.tsx`: import `Trace` and `TraceLine` from the web build of the trace directory phase 01 creates. Replace `ActivityRow` and `ActivityGroup` (`src/organisms/chat/chat.shared.tsx:415-448`) with three internal components:
     - `ActivityLine({ message, assistant, alone, nested })`: holds `open`; renders `<TraceLine title={summary} open={open} onOpenChange={setOpen} accessibilityLabel={...}>` with today's summary (`src/organisms/chat/chat.shared.tsx:419`). Its children are the markdown (`Markdown compact`, or `AssistantMarkdown` in `assistant`) and then `message.body`, and are passed only when the message has `content` or `body`; the label "<summary>, show details" or "hide details" is passed only then. Outside a run it is wrapped in a `View` that carries `testID`, `assistantActivity` in `assistant` (`src/organisms/chat/chat.styles.ts:132`), and `LIST_ITEM` when `alone`. Nested, it is the bare line.
     - `ActivityRun({ items, assistant })`: holds `open`; one `TraceLine` titled with the joined authors (`src/organisms/chat/chat.shared.tsx:437`), named "<n> steps: <summary>, show details" or "hide details", whose child is `<Trace>` of `ActivityLine nested` keyed by each item's `id`.
     - `TerminalActivity`: today's `ActivityRow` reduced to its terminal branch (the `Button plainLink`, `terminalMuted`, `activityBody`), with `message.body` under the markdown in its panel.
   - `src/organisms/chat/chat.styles.ts`: delete `activityLabel`, `activityNested`, `activityGroupBody`, `assistantActivityLabel` (`src/organisms/chat/chat.styles.ts:88-90`, `src/organisms/chat/chat.styles.ts:134`). Keep `activity`, `activityBody` and `assistantActivity`, which the terminal line and the inset still read.
   - Tests: `test/chat-look.test.ts:103-110` and `test/chat-look.test.ts:172-179` assert 14 px on a 20 px line in both layouts and drop the two deleted style reads; `test/chat-activity-grouping.test.tsx:57` counts seven list items (an open run's two lines are items of its `Trace`). Every name query in `test/chat-activity-grouping.test.tsx:47-87` passes untouched, including identity while the run grows (`test/chat-activity-grouping.test.tsx:75-77`) and the terminal test (`test/chat-activity-grouping.test.tsx:84-89`).

5. **Rows on `Message` and `Bubble`.** Default and `assistant` layouts only.
   - `src/organisms/chat/chat.shared.tsx`: add `Message: ComponentType<MessageProps>` to `ChatParts` (`src/organisms/chat/chat.shared.tsx:209-220`) with the web build `Message` as its default in `createChat` (`src/organisms/chat/chat.shared.tsx:222`), imported the way `Button` is (`src/organisms/chat/chat.shared.tsx:10`). `Message` injects the platform `Button`, so it is a divergent build and arrives as a part (phase 05, section 9, step 2). In `createChat` beside `AssistantMarkdown` (`src/organisms/chat/chat.shared.tsx:226`), build the thread bubble and the desk bubble from `createBubble` as phase 04, section 9, step 1 states them; `createBubble` and the bubble skin come from the shared and style modules phase 04 creates (the bubble injects nothing).
   - The three entries: import `Message` from the three message entries phase 05 creates (`message.ios.js`, `message.android.js`, `message.js` in `src/molecules/message/`) by literal path and pass it in the `createChat` call (`src/organisms/chat/chat.ios.tsx:18`).
   - Split `SpokenRow` (`src/organisms/chat/chat.shared.tsx:455-499`) by layout. `TerminalRow` keeps today's tree with only its terminal branches. The other row follows phase 05, section 9, steps 1 to 6: the outer `View` (testID, FILL, side style, `LIST_ITEM` only when `alone`), `Message compact end={user}` with `author`, `meta` and the `avatar` anatomy node only when identified, and Chat's content column as its one child with lines 483 to 495 in today's order. The bubble takes `message.content` as a string child and no `end`. Chat passes `Message` no `streaming`, `error`, `description`, `footer` or `copyValue`: the Responding line, the failure line, the notice and the actions stay Chat's own lines in the content column, and the thread shows no Copy action.
   - `src/organisms/chat/chat.styles.ts`: delete `ChatSkin.message` and `webSkin.message` (`src/organisms/chat/chat.styles.ts:39`, `src/organisms/chat/chat.styles.ts:146-148`); keep `identity` (`src/organisms/chat/chat.styles.ts:64`), which the terminal row still reads (`src/organisms/chat/chat.shared.tsx:478`); add two column alignment styles, `hugContent` and `stretchContent`, for the `alignSelf` values of phase 05, section 9, step 3.
   - `tools/tokens/shape-roles.ts:425`: drop `bubble` and `bubbleTail`; keep `assistantBubble`.
   - Tests: `test/chat-look.test.ts:36-37`, `test/chat-look.test.ts:182` and `test/chat-look.test.ts:184` read the box from the Bubble skin. `test/chat-look.test.ts:38-39`, `test/chat-look.test.ts:65-84`, `test/chat-look.test.ts:93-99`, `test/chat-look.test.ts:164-170`, `test/chat.test.tsx:29`, `test/chat.test.tsx:592`, `test/chat-terminal.test.tsx:59-68` and `test/anatomy-parts-data.test.tsx:52-58` pass untouched.
   - In the same step, the anatomy fix of section 5: add `&& !message.activity` to `firstAssistant` (`src/organisms/chat/chat.shared.tsx:525`).

6. **The `body` slot.**
   - `src/organisms/chat/chat.shared.tsx`: add `body?: ReactNode` to `ChatMessageData` after `content` with the JSDoc of section 4, and the one-line JSDoc on `content` and `streaming`. Render `message.body` directly after the body target in both row components. Give the content column the stretching alignment when the message has questions or `body`. In `TerminalRow`, skip the label line when the row has `body`, empty `content` and no `author`, `provider` or `providerIcon`.
   - `src/organisms/chat/chat.logic.ts`: add `chatHasBody(message)`, true unless `body` is `undefined`, `null` or `false`.
   - New file `test/chat-body.test.tsx`, created here (section 10).

7. **The thread on `MessageScroller`.**
   - `src/organisms/chat/chat.styles.ts`: add two scroller skins spread from the scroller's web skin (phase 03, section 8): `assistantScrollerSkin` (`content` is `assistantContent`, metrics 24 and 0) and `terminalScrollerSkin` (`content` is `terminalContent`, metrics 10 and 12). The default thread uses the public `MessageScroller`, whose web skin already draws 16 and 14, so `content` (`src/organisms/chat/chat.styles.ts:53`) loses its reader: delete it and point `test/chat-look.test.ts:30` at the scroller's web skin `content`. Remove the horizontal padding from `assistantContent` (`src/organisms/chat/chat.styles.ts:121`) and add `assistantRowGutter = { paddingHorizontal: ASSISTANT_GUTTER + MESSAGE_INSET }`; `assistantNarrowContentGutter` stays as the narrow value (`src/organisms/chat/chat.styles.ts:124`). Set `terminalContent`'s gap to 12 (`src/organisms/chat/chat.styles.ts:161`). Delete `blocks`, `assistantBlocks`, `terminalBlocks` (`src/organisms/chat/chat.styles.ts:75`, `src/organisms/chat/chat.styles.ts:128`, `src/organisms/chat/chat.styles.ts:163`).
   - `src/organisms/chat/chat.shared.tsx`: add three parts to `ChatParts`, `MessageScroller`, `AssistantScroller` and `TerminalScroller`, each typed as the scroller component phase 03's shared module exports. Their defaults in `createChat` are the web `MessageScroller` and the two scrollers built with `createMessageScroller(assistantScrollerSkin)` and `createMessageScroller(terminalScrollerSkin)` (its `Button` part defaults to the web build). Import `MessageScrollerItem` directly from the shared module phase 03 creates.
   - The three entries: import `MessageScroller` from the matching entry phase 03 creates in `src/organisms/message-scroller/` (`message-scroller.ios.js`, `message-scroller.android.js`, `message-scroller.js`) by literal path, import `createMessageScroller` from its shared module, build `AssistantScroller` and `TerminalScroller` with the two Chat skins and the platform `Button` the entry already imports, and pass all three in the `createChat` call (phase 03, section 9, step 3). The platform skin of each scroller is its web skin (phase 03, section 8), so the Chat skins need no platform copies.
   - `Thread` (`src/organisms/chat/chat.shared.tsx:507-573`): delete the tail hook, the follow effect, `useScrollFocus`, `useFocusFrame`, the `ScrollView` block and `frame.innerRing()`. Put `width.onLayout` on the `Frame`. Render the layout's scroller with `follows list label={label} streaming={streaming}` and no other prop; the two scroll props Chat sets today (`src/organisms/chat/chat.shared.tsx:536-537`) are the scroller's own after phase 03. Its children: the empty state; one `MessageScrollerItem key={message.id} id={String(message.id)}` per `chatThreadRows` entry, passed directly from the map; the pending line. In `assistant` each item's `style` carries the gutter (wide or narrow) and, after the first row, the turn margin (`src/organisms/chat/chat.shared.tsx:562-565`); the empty state and the pending line carry the same gutter. Rows inside the thread no longer take `LIST_ITEM`; `ChatMessage` passes `alone`.
   - Delete `src/organisms/chat/chat-scroll.ts` and the `chatAtBottom` export (`src/organisms/chat/chat.logic.ts:21-24`). Move the six hook tests and their `setup` (`test/chat-scroll.test.tsx:27-143`) into `test/tail-follow.test.tsx`, which phase 02 creates, importing `useTailFollow` from `src/style/tail-follow.ts` (phase 03, section 9, step 1); delete the two assertions at `test/chat.test.tsx:56-57` and `chatAtBottom` from the import at `test/chat.test.tsx:4`.
   - Tests that reach into structure: `test/chat-scroll.test.tsx:151` takes one more `firstElementChild`, with `test/chat-scroll.test.tsx:165-174` unchanged; `test/chat-activity-grouping.test.tsx:49`, `test/chat-activity-grouping.test.tsx:51` and `test/chat-activity-grouping.test.tsx:53` read the margin from the list item; `test/chat-look.test.ts:31` and `test/chat-look.test.ts:143` read `metrics.gap` from the scroller's web skin and from `assistantScrollerSkin`; `test/chat-look.test.ts:130` drops the horizontal padding and a new line pins `assistantRowGutter`.
   - `e2e/support/state-recipes.ts:2433-2440`: the recipe stands (the label is still inside the Thread part); reword its comment, which names `useScrollFocus`.
   - Captures to compare with step 1: the terminal pending line (2 lower); the empty state (its content 7 lower by default, 5 in the terminal layout); a thread with `pending` and no messages (the line at the top padding, where it sat one gap lower: 14 by default, 10 in the terminal layout), which is where the hand-off draws it (`tools/v4/handoff/cv-kit-code3.js:132`, `tools/v4/handoff/cv-kit-code3.js:136`).

8. **Motion.** After the card is recorded (section 7).
   - Dots: create `src/molecules/message/message.motion.ts`, a new file holding `TYPING` and its two tracks; remove `TYPING` from the message style module; change `TypingLine` to read the tracks, the negative offset and the Reduce Motion rule. Phase 05's `test/message.test.tsx` reads no number of the table (its Reduce Motion case checks only that the channel parks), so it passes untouched; the new numbers are pinned by `test/chat-motion.test.tsx`.
   - Caret and entrance: create `src/organisms/chat/chat.motion.ts`, a new file holding `CHAT_CARET` and `CHAT_RISE`. In `src/organisms/chat/chat.styles.ts` add `caretLine(lineHeight)` and `caret(tokens)` (section 5). In the shell add the module-level channel with its counter, a `Caret` component, and `RowEntrance`. Add `chatEnteringRows` to `src/organisms/chat/chat.logic.ts` and wire it into `Thread`.
   - Harness: create `smoke/src/testing/chat-motion.tsx` (`ChatMotionBody`), `smoke/src/app/testing/chat-motion.tsx` and `docs/src/app/(home)/testing/chat-motion.tsx`, three new files in the form of the FlowEditor trio (`docs/src/app/(home)/testing/flow-editor.tsx:1-11`), and add a row to `smoke/src/catalog/journeys.ts` (`smoke/src/catalog/journeys.ts:15` is the model). Update `.tuning-harness.json`, write the card and the evidence rows.
   - New file `test/chat-motion.test.tsx`, created here (section 10).

9. **Composer.** No edit. Confirm `Chat` still passes phase 07's derived `streaming` to `Composer` and that the thread destructures only its own props, so nothing of the composer reaches the scroller.

10. **Import rule test.** Create `test/chat-imports.test.ts`, a new file (section 10).

11. **Docs page**, `src/organisms/chat/chat.md`. Keep the first two words of every existing paragraph: the hand-off presentation matches notes by them (`docs/src/ui/detail/presentation.ts:64-76`).
    - "Messages remain…" (`src/organisms/chat/chat.md:5`): say that a streaming reply draws a blinking caret under its text beside its Responding indicator, and that all three animations hold still under Reduce Motion.
    - "Set `activity`…" (`src/organisms/chat/chat.md:11`): a line with no content is plain text; an activity's `body` sits in its panel.
    - After it, a new paragraph beginning "Pass `body`": what the field is, where it sits, that a row may carry it alone with `content: ""`, that order inside a turn is the order of messages, that the part names itself, and that other kit parts reach a thread this way.
    - "`ChatThread` follows…" (`src/organisms/chat/chat.md:17`): add that a message added after the thread opens rises into place, and that messages already there, and every message under Reduce Motion, appear in place.
    - "Set `onAttach`…" (`src/organisms/chat/chat.md:25`): after the sentence phase 07 adds on staged files (its section 8, step 7), add that a message's saved files are drawn by `Attachment` too. The paragraph describes no chip today, so nothing else in it changes, and "Saved message attachments use the same metadata" stays true.
    - A new variant, the last one, after phase 07's three and before `## Do & Don't` (`src/organisms/chat/chat.md:195`; the `## Acceptance criteria` at `src/organisms/chat/chat.md:186` is inside a fence and is not the anchor):

      ````md
      ### In a thread

      `body` puts a kit part in a turn. Each row is a message, so a paragraph, a step list and the answer are three rows of one turn.

      ```tsx
      <Chat
        style={{ height: 420 }}
        messages={[
          { id: "ask", role: "user", content: "Why does the release build fail?" },
          { id: "plan", role: "assistant", author: "Planner", content: "I will run the build and read the log." },
          { id: "steps", role: "assistant", content: "", body: (
            <Trace label="Build steps">
              <TraceLine icon="terminal" title="Ran pnpm build" detail="41s"><CodeBlock terminal compact>{"error TS2322: Type 'string' is not assignable to type 'number'."}</CodeBlock></TraceLine>
              <TraceLine icon="fileText" title="Read config.ts" />
            </Trace>
          ) },
          { id: "answer", role: "assistant", content: "The port is read as a **string**. Parse it before the server starts." }
        ]}
        value=""
        onChangeText={() => {}}
        onSend={() => {}}
      />
      ```
      ````

      It will be generated as `docs/src/core/examples/organisms/chat/example-17.tsx` and, not being a hand-off variant label, shown at `components/chat/inathread` (`docs/src/lib/variant.ts:9-11`, `docs/src/ui/detail/presentation.ts:52-61`). No later phase edits this page or this example: each shows its row in its own section 9 and on its own docs page. The example keeps these rows and stays last, so no generated file is renumbered.
    - The Do and Don't section is unchanged.

12. **Other docs surfaces.** No source edit: the showcase card (`docs/src/sections/data.tsx:712-731`), the template (`docs/src/core/data/templates/chat.tsx:26-92`) and the detail specimen (`docs/src/ui/detail/reference-specimens.tsx:111-141`) pass the same props and take the new drawing. Each is in the matrix of section 10; the template is compared with the Templates page of the hand-off. The template gains no `body` row, because the Templates page draws text bubbles only (`tools/v4/handoff/Canvas v4.0.0 Templates.dc.html:176`).
    - One source edit, on another page: `src/organisms/message-scroller/message-scroller.md`. Rewrite the example rows phase 03 drew as `Card` and `Typography` as `Message` rows holding a `Bubble` (`end` for the person's turns), keeping every example's name and order so the variant routes and the state recipes hold. Phases 04 and 05 edit the `c-conversation` card and not this page, so the rewrite is this phase's; `Message` and `Bubble` are in the docs live scope since those phases. `bun run docs:gen` in step 14 regenerates the examples.

13. **Registries.**
    - `test/native-roles.test.ts:71`: add `"chat/example-17"`, because the example writes messages, and add `"smoke/src/testing/chat-motion.tsx": MESSAGE_AUTHOR` to `DATA_ROLES` (`test/native-roles.test.ts:55-67`), because the fixture writes messages and `smoke/src` is scanned (`test/native-roles.test.ts:25`).
    - `tools/audit/plan-specifics.ts:261`: drop `Chip` from the list of platform parts, add `Attachment` (phase 07 edits only `:268` and leaves this line unchanged), and add `Message` and `MessageScroller` (the platform `Button` inside them stays). `tools/audit/plan-specifics.ts:267` becomes two lines: the existing one, and "a streaming reply draws a caret that holds solid under Reduce Motion; a message added to an open thread rises once and lands at once under Reduce Motion". Add "`body` renders the app's part under the text, in a column of definite width".
    - No edit: `tools/api/manifest.ts:29-40` (no new name), `tools/materials/manifest.ts:7-11`, `tools/tokens/type-roles.ts:100` (`label` and `muted` are still read), `tools/interactions/registry.ts:19` (the registered title does not change), `PLATFORM-REFERENCES.md`, `tools/v4/repository-components.ts`.
    - If `bun test ./tools/audit/state-recipes.test.ts` names a state of the activity line as unanswered, add the recipe or the exemption it names to the `chat` entry.

14. **Generators**, in this order: `bun run v4:specs`, `bun tools/v4/derive-showcase.ts`, `bun run docs:gen`, `bun run agent-docs:gen`. The first two are expected to change nothing. Then `bun run designmd:gen`: step 5 removes `bubble` and `bubbleTail` from `organisms/chat` in `tools/tokens/shape-roles.ts`, and `DESIGN.md` lists the roles per directory (`DESIGN.md:1103-1104`).

15. **Changeset.** Create `.changeset/chat-thread-body.md`, a new file, naming only `@nannier/canvas`, `minor`: "Chat: `ChatMessageData.body` places a kit part in a turn. The thread, rows, files and activity lines are rebuilt on MessageScroller, Message, Bubble, Attachment and Trace, and the hand-off's streaming caret, typing rhythm and row entrance are drawn." A minor because `body` is a new user-visible option (DECISIONS section 10).

16. **Size.** `bun run build` and `bun run check-size`; report the three deltas against step 1. Raise `JS_MAX_GZIP` (`scripts/check-size.ts:153`) in the same commit, with the measured figures in the file's comment form, only if the kit crosses it. `NAMED_IMPORT_BUDGETS` (`scripts/check-size.ts:381`) does not move.

## 9. Chat integration

This phase is the integration; what it fixes for every later phase and every existing consumer:

**How a later part appears in a thread.** As a row: a message whose `body` is the part, with `content: ""` unless text belongs above it in the same row. Every phase from 09 on writes that row in its own section 9. No phase adds a field to `ChatMessageData`, a prop to `Chat`, or an import to `src/organisms/chat/`.

**The import cost rule.** `Chat` imports only the parts it is rebuilt on, with their own modules (DECISIONS section 10): `MessageScroller` and `Message` as parts from the entries, with the scroller's factory, item and skin and `Message`'s skin, typing line and motion table; `Bubble`'s factory and skin; `Attachment` (a part from the entries, since phase 07) and `AttachmentGroup`; `Trace` and `TraceLine`. Nothing else from the family enters `src/organisms/chat/`, now or in a later phase: not `CodeBlock` (a fence stays mono text), not `Reasoning`, `ToolCall` or `Sources`. An app that imports `Chat` pays for those five parts and for no other AI component. Step 10's test holds the rule.

**The composer.** Left exactly as phase 07 leaves it, including `streaming`, `onStop`, `tools` and `sendsOnEnter`, and the derivation of the composer's `streaming` from the messages when `onStop` is passed.

**Argus, use by use** (`briefs/chat-today.md` section 13.2). Argus passes no new prop, so each call compiles and behaves as before. What it will see differently is listed with the use.

- The ticket drawer, `<Chat assistant flush ...>` with activity rows from its feed (`LiveWorkPanel.tsx:150-156`): same props, same list structure, same names on the activity lines, the same follow behaviour, and its `footer` stop button untouched. Seen: activity lines at 14/20 where they were 14/21, and 44 or 48 tall on phones when they expand; new rows rise; the dots' rhythm.
- The channel conversation, `<Chat assistant ...>` with `providerIcon`, questions, `notice`, `actions`, `pendingIcon`, `emptyState`, `footer` (`ChannelConversation.tsx:81`): the question form and action rules are not touched; the icon and author line are drawn by `Message` with the same numbers. Seen: the caret under its manually appended streaming message, beside the Responding line it has today.
- The planning wizard, `<Chat assistant flush meta ... onAttach attachments ...>` inside the Wizard's `assistant` body (`PlanningWizard.tsx:529-535`; the brief's `:521-523` has drifted): `ASSISTANT_COLUMN_MAX` and `ASSISTANT_GUTTER` keep their values and exports (`src/organisms/wizard/wizard.styles.ts:2`); the column is the same 816 with the same gutters, which only move from the content to the rows. Seen on a message with files: the `fileText` glyph, the spinner in its place while uploading, 6 between files. Heard by a screen-reader user: files in a message now read as a list, a `list` of `listitem` cells inside the row's list item (phase 06, section 6), where today's chips carry no list role.
- The clarification dialog, `<ChatMessage assistant plain pending disabled message={...} ...>` (`ProjectClarificationDialog.tsx:146-153`), and the plan viewer, `<ChatMessage assistant message={...} />` (`ProjectPlanView.tsx:81`): a standalone message is still one list item, takes no entrance wrapper, and draws the same question card and the same Markdown.
- The hidden fixture (`app/testing/chat.tsx:26` under the Argus app's `src` directory) and the data builders: unchanged types; `body` is optional.
- Its tests that pin `activity: true` on feed rows and the `ChatProps` and `ChatMessageData` types: unchanged.

Argus is pinned to 4.7.0, so it takes none of this until it moves its pin.

## 10. Tests and verification

**New files.**

- `test/chat-body.test.tsx`, which this phase creates: a body-only row draws the part and no bubble, no reply text and no identity line; a row with `content` and `body` draws the text first; on the person's turn the part is outside the bubble; the content column stretches when `body` is set and hugs when it is not (computed style, default and `assistant`); `body` comes before questions, the notice, files and actions in document order; a body row whose part is not itself a list keeps the list item count at one per message, and a row with files adds only the items of `AttachmentGroup`'s nested list; `chatThreadRows` splits an activity run at a body row and folds activity on both sides of it; an `activity` message with `body` and no `content` is expandable and shows the part in its panel; the terminal layout draws no label on an unnamed body-only row and keeps "● Assistant" on a row with text; `ChatMessage` alone renders `body`; the same element keeps its DOM node while the message's `content` changes.
- `test/chat-motion.test.tsx`, which this phase creates: `chatEnteringRows` for the first commit, an empty then filled thread, an append, a prepend, an insert mid-thread, a replaced thread and a growing activity run; a row present at mount has no animated wrapper and a row appended later has one; under Reduce Motion an appended row is at full opacity with no transform on its first frame; a streaming reply has exactly one caret, hidden from the accessibility tree, and none in the terminal layout, on a row with `body`, or after `streaming` clears; the shared channel plays with the first caret and stops with the last; `TYPING`'s tracks start and end at the floor, peak at 0.4 and are at the floor from 0.8; dot 0 reads the channel unshifted and dots 1 and 2 read 0.125 and 0.25 behind.
- `test/chat-imports.test.ts`, which this phase creates, titled "Chat imports only the parts it is rebuilt on": reads every module under `src/organisms/chat/`, resolves each relative import to its component directory, and fails on any directory outside an explicit list (the directories Chat imports before this phase, plus `message-scroller`, `message`, `bubble`, `attachment` and `trace`), with a message that points to DECISIONS section 10.

**Edited and moved**, as the steps of section 8 state: `test/tail-follow.test.tsx` (gains the six hook tests and their `setup`), `test/chat-look.test.ts` (lines 30, 31, 36-37, 86-90, 103-110, 130, 143, 172-179, 182, 184), `test/chat-activity-grouping.test.tsx` (lines 49, 51, 53, 57), `test/chat-scroll.test.tsx` (the hook tests leave; line 151), `test/chat.test.tsx` (lines 4, 56-57), `test/native-roles.test.ts` (line 71, and one `DATA_ROLES` row for the harness fixture).

**Must pass untouched.** `test/chat.test.tsx:29`, `test/chat.test.tsx:96`, `test/chat.test.tsx:592`, `test/chat-terminal.test.tsx:59-68`, `test/anatomy-parts-data.test.tsx:52-58`, `test/chat-scroll.test.tsx:145-179` apart from line 151, every name query of `test/chat-activity-grouping.test.tsx:43-89`, and phase 07's composer tests.

**Focused commands.**

```sh
bun run typecheck
bun run --cwd docs typecheck
bun test ./test/tail-follow.test.tsx ./test/chat.test.tsx ./test/chat-look.test.ts ./test/chat-scroll.test.tsx ./test/chat-activity-grouping.test.tsx ./test/chat-terminal.test.tsx
bun test ./test/chat-body.test.tsx ./test/chat-motion.test.tsx ./test/chat-imports.test.ts
bun test ./test/skins-smoke.test.tsx ./test/anatomy-parts-data.test.tsx ./test/native-roles.test.ts ./test/design-rules-shells.test.ts ./test/design-rules-source.test.ts ./test/design-rules-shape.test.ts ./test/touch-target-coverage.test.ts ./test/axes.test.ts
bun test ./test/docs-platform-content.test.ts ./test/detail-presentation.test.ts ./test/detail-reference-specimens.test.tsx ./tools/docgen/doc-structure.test.ts ./tools/audit/state-recipes.test.ts
bun run check:api
bun run check:materials
bun run check:interactions
bun run --cwd docs check:skins
bun run check:docs-components
bun run v4:specs:check
bun run docs:gen:check
bun run agent-docs:gen:check
bun run designmd:gen:check
```

Also run the tests of the five parts (phases 01, 03, 04, 05, 06 list them) after step 8, because `TYPING` is shared with `Message`. No CI run and no push (DECISIONS section 11).

**By eye.** Web, iOS and Android; light and dark; solid and glass; a phone width, a width under 480 inside a panel, and a desktop width. On each:

- `components/chat`: every variant, with the before captures of step 1 beside them. Look for: the thread's padding and gaps; the person's bubble and what sits under it; a named reply whose author line is wider than its text (phase 05, section 12, item 13); the action row under a reply (phase 05, section 12, item 14); a failed and an uploading file; a folded and an open activity run in the default and `assistant` layouts; the terminal transcript; the empty state; the pending line with and without messages.
- `components/chat/inathread`: the step list spans the row, opens, and the rows of the turn sit 14 apart.
- The `streaming` knob on the detail page and the Streaming variant: the caret's size, colour, place and blink against the card.
- The Data page's `c-chat` card and `templates/chat`: send a message; the row rises once, the typing line runs first dot first, the reply rises; scroll up during a reply and back.
- `/testing/chat-motion`: append, prepend, replace, Reduce Motion on and off mid-run, the render counter still while the loops run.
- `components/message-scroller`: every example with its rows redrawn as `Message` rows and `Bubble`s (section 8, step 12); anchoring, following and the jump button behave as before the rewrite.
- iOS in glass: a rising row that holds a bubble, a file card and action buttons shows its material at the end of the entrance (section 12, item 6).

Report with a Preview block for `components/chat/inathread`, a second for `templates/chat` and a third for `components/message-scroller`.

## 11. Acceptance criteria

- [ ] `ChatMessageData.body` exists with the JSDoc of section 4; no other public name, prop or default changed; `bun run check:api` passes with no manifest edit.
- [ ] A row with `body` draws the part under its text, outside the bubble, in a column of definite width, in the default, `assistant` and terminal layouts and in a standalone `ChatMessage`; a body-only row draws nothing but the part and, when named, its identity line.
- [ ] `chatThreadRows` is unchanged; a body row splits an activity run; an activity's `body` sits in its panel.
- [ ] The thread is a scroller with `follows list`, no anchor and no jump button; it opens at the end, follows within 48, never animates a follow move, and is busy while a message streams. The label is on one node and a closed thread has today's row list items in today's order; files add phase 06's nested list.
- [ ] `src/organisms/chat/chat-scroll.ts` and `chatAtBottom` are gone; the hook tests run beside the tail-follow module.
- [ ] Rows in the default and `assistant` layouts are `Message compact` with a private bubble; the terminal layout keeps its own row and its own activity line.
- [ ] Files on a message are `Attachment`s in `AttachmentGroup tiny wraps`; `Chip` and `Spinner` are no longer parts of `createChat`.
- [ ] Activity lines are `TraceLine`s with today's names, state kept while a run grows, and a static line where there is nothing to show.
- [ ] Both typing lines are `TypingLine`, still busy progressbars with today's names.
- [ ] The composer is byte for byte phase 07's.
- [ ] The caret, the dots and the entrance match the `v4-chat-motion` card or are listed as open differences; each holds still or lands at once under Reduce Motion; no loop commits React state.
- [ ] `src/molecules/message/message.motion.ts` and `src/organisms/chat/chat.motion.ts` hold the three tables and are the only new entries in `.tuning-harness.json` `sources`; a shipped-surface evidence row exists for each surface and platform.
- [ ] No platform file is imported by the shell; `MessageScroller`, `AssistantScroller`, `TerminalScroller` and `Message` are `ChatParts` fields passed by the three entries with the web builds as defaults; `test/design-rules-shells.test.ts` passes; no `Platform.OS` read was added.
- [ ] The two new modules are kit-internal: `src/molecules/message/message.motion.ts` and `src/organisms/chat/chat.motion.ts` are imported by path, exported from no entry, not from `src/style/index.ts`, not from `src/style/public.ts` and not from the package root.
- [ ] Solid mode mounts no material node; glass mode shows the bubble and file panes as before; `bun run check:materials` passes.
- [ ] `Chat` imports nothing from the family beyond the five parts and their modules; `test/chat-imports.test.ts` passes.
- [ ] `chat.md` has the `body` paragraph and the "In a thread" variant as its last example; every existing paragraph keeps its first two words; the generated example and the harness fixture are listed in `test/native-roles.test.ts`.
- [ ] The showcase card, the template and the detail specimen were looked at on three platforms with no source edit.
- [ ] The examples of `src/organisms/message-scroller/message-scroller.md` draw their rows as `Message` rows holding a `Bubble`, under the same example names and in the same order.
- [ ] Every Argus use in section 9 was checked against a local Argus build with this checkout's Canvas synced in, or the report says it was not.
- [ ] The changeset is a `minor` naming only `@nannier/canvas`; the three size deltas are reported.
- [ ] The visible differences of section 12, item 1, were each compared by capture and are in the report.

## 12. Risks and open questions

1. **Visible changes in a recomposition that promises the same look.** Decided: accept these and list them in the report, because each follows from a part the foundation settled. (a) Activity type: 13/18 subtle to 14/20 muted in the default layout; 21 to 20 line height in `assistant`. The `claude-desktop-chat` card asks for "about 14 px" in the muted ink (`tools/native/liquid-motion.md:1248`), which 14/20 meets. (b) Interactive activity lines are 44 tall on iOS and 48 on Android. (c) A message with no content is static text, not a disabled button. (d) Files: the glyph, the spinner in its place, the neutral failed chip, 6 between files in `assistant` and terminal. (e) Terminal pending line 2 lower; empty state 7 lower (5 in terminal); a pending line in an empty thread at the top padding. (f) The new motion. The alternative to (a) and (b), a `small` size on `Trace`, doubles every later phase's matrix (phase 01, section 12, item 15).

2. **The touch floor on activity lines (DECISIONS section 12.10).** Decided: accept 44 and 48. Today's link keeps its text height and extends only its touch area (`src/atoms/button/button.shared.tsx:283`, `src/atoms/button/button.shared.tsx:327`), and stacked lines 4 apart then have overlapping slop, where the later sibling takes the tap (`src/style/touch-seam.ts:5-11`). A private line built from `createTraceLine` with the floor off would bring that back. This is the largest visible change for Argus on a phone and needs the owner's yes before the phase ships.

3. **The caret's place.** The obligations brief asks for the caret after the last text run of a Markdown reply. Decided against it: the code-driven renderer, which the kit follows, appends the caret after the Markdown block, where it starts its own line; only the static preview and a person's turn trail the last word. Trailing it would need a hook in the public `Markdown` to append a node to the last run of the last block, and an animated inline view inside `Text` on three platforms, which no kit code does today. The owner should look at the card: if the trailing caret is wanted, it is a follow-up in `Markdown`, not a change to this design. A streaming person's turn, which no hand-off page or consumer shows, draws the caret under its bubble.

4. **The Responding line beside the caret.** The hand-off draws no such line. Decided: keep it. It is the only non-visual sign that a message is streaming (the caret is decorative), a test and the docs pin it (`test/chat.test.tsx:40`, `test/chat.test.tsx:103`, `src/organisms/chat/chat.md:5`), and under Reduce Motion a still block says nothing. It is an open difference against the hand-off: two indicators on one message. If the owner wants the hand-off's single caret, the line can be hidden visually only once the kit has a way to keep a busy node for assistive technology without drawing it.

5. **Which entrance.** The hand-off has two (400 ms on a curve from 16 px on the Data page; 350 ms on the default curve from 12 px on the Templates page) and the Component page's renderer has none. One component cannot carry two timings without a prop. Decided: the Data page's, the surface the showcase card is compared with, and the keyframe the Component page also defines. The template then differs from its page by 50 ms, 4 px and the curve. Rows present at mount do not rise, where the hand-off's rise at page load: a thread opened with history is settled content, the scroller places it before showing it, and a row scrolled into view must never play. A history that arrives after an empty mount does rise, all rows at once. All three points are on the card as open differences for the owner.

6. **The entrance over glass on iOS.** Liquid Glass does not install under an ancestor at opacity 0 and may not be realized later (`src/style/entrance.tsx:52-61`). A rising row can hold a bubble pane, a file card and action buttons. `Reveal` already fades content in from 0, but that is not evidence for this case. Decided: check it in the harness on an iOS 26 device before shipping. If a pane or a control fails to show its material, the entrance keeps its travel and drops its opacity track where the theme's resolved surface is glass (`src/style/theme.tsx:64`) on the platform that needs it, through a field of the iOS skin and not a platform check in the shell; the report says so.

7. **Scrollers and `Message` arrive as parts.** `MessageScroller` and `Message` inject the platform `Button`, so they are divergent builds, and a shell that composes a divergent build takes it as a part from its three entries (`briefs/authoring-rules.md` section 3; phase 03, section 9, step 3; phase 05, section 9, step 2; `briefs/phase-08-obligations.md`). Decided: follow that. `ChatParts` gains four fields (`MessageScroller`, `AssistantScroller`, `TerminalScroller`, `Message`); the entries pass the platform builds and build the two Chat-owned scrollers from `createMessageScroller` with the Chat skins and their platform `Button`. Building them in the shell from their factories would pass the divergence reader, since a factory imported from a shared module has no platform build to follow (`tools/skins/divergence.ts:414-417`, `tools/skins/divergence.ts:1102-1105`), but it would hard-code the web skin in the shell: the day a platform skin of `Message` or `MessageScroller` stops aliasing the web skin, the shell would draw the web look on that platform without any test failing. The cost is that the default thread's 16 and 14 live in the scroller's web skin, so `content` leaves `chat.styles.ts` and `test/chat-look.test.ts:30` reads the scroller's skin.

8. **`Depends on` includes 02.** This phase deletes Chat's two re-exports of phase 02's tail-follow module and moves the hook tests beside it. Settled: DECISIONS section 2 lists 02 for this phase and phase 02's `Unblocks` names 08.

9. **The `assistant` gutter on things that are not items.** The gutter leaves the content so that crossing 480 never swaps the scroller (phase 03, section 9, step 3); the empty state and the pending line are not items, so they carry the same gutter style. `assistantContent` loses its horizontal padding and one test line changes. Decided as written in step 7.

10. **`content` stays required.** Section 3. The cost is `content: ""` on every body-only row. If the owner prefers an optional `content`, that is a type change to plan with Argus, not part of this phase.

11. **An activity's `body` sits in its panel.** The alternative, ignoring `body` on an activity message, silently drops app content. Decided: draw it, under the markdown.

12. **No status on an activity line.** `TraceLine` has `running` and `error`, and an activity message may carry `streaming` and `error`, which draw nothing on an activity row today. Decided: map neither now, so Argus's panel gains no running treatment it has not seen. Recommended follow-up, once the owner has seen `Trace` in Argus: `streaming` to `running`, `error` to `error`, one line each.

13. **Nothing is announced when a row arrives.** `list` keeps the structure tests and Argus rely on, and a list is not a live log. Decided: keep today's silence. A follow-up could pass the item's `announcement` for a finished reply on iOS and Android and needs words Chat does not have today.

14. **The thread ignores the root `streaming`.** Phase 07 left this here (its section 12, item 11). Decided: the thread keeps deriving from its messages; adding a `streaming` prop to `ChatThreadProps` is outside the one new slot this phase may add.

15. **The width of a painted child under a short named reply.** The identity line no longer widens Chat's column (phase 05, section 12, item 13). If a capture shows a narrower notice or table, keep the identity line in Chat's column for that layout and pass `Message` no `author`.

16. **Action buttons read `Message`'s layout axis** (phase 05, section 12, item 14). Check that no HUG button moves; the content column is a plain `View`, so the nearest published axis is `Message`'s.

17. **Phase 07's insertion anchor.** Phase 07 placed its three variants after the Document Markdown fence closes (`src/organisms/chat/chat.md:193`) and before `## Do & Don't` (`src/organisms/chat/chat.md:195`); the `## Acceptance criteria` at `src/organisms/chat/chat.md:186` is inside that fence and is not an anchor. Settled: phase 07, section 8, step 7 now names `## Do & Don't`, so its three are `example-14` to `example-16` and this phase's is `example-17`.

18. **A stale caption.** The showcase card's caption describes corners the code no longer has (`briefs/chat-today.md`, open question 8). Not this phase's; noted so the reviewer does not read it as a regression.

19. **Size.** Five parts enter every app that imports `Chat`, against about 15 KB of headroom for the whole plan (DECISIONS section 10). Chat's deleted code (the scroll hook wiring, `Thinking`, `Attachments`, the activity rows) offsets some of it. Measure, report, raise the ceiling with figures if crossed.

20. **The terminal layout keeps Chat-owned rows.** `TraceLine` has no mono face and `Message` has no transcript form, so the terminal layout keeps today's row and its mono activity line (`src/organisms/chat/chat.styles.ts:167`), with `body` added under `content`. Decided: no mono option is added to `TraceLine` or `Message` for one layout of one component (DECISIONS section 4.7 leaves this to this phase; phase 01, section 12, item 15 recommends the same). The cost is two activity drawings inside Chat; the terminal one is the smaller and is covered by `test/chat-terminal.test.tsx` and `test/chat-activity-grouping.test.tsx:84-89`.

21. **Always on, with no way off** (`briefs/authoring-rules.md` section 1, item 15). Following the end (as today), the row entrance on appended rows, and the caret on a streaming reply have no prop to switch them off; only Reduce Motion stills the motion. Decided: keep it so, because `ChatThreadProps` may gain no prop in this phase (DECISIONS section 4.7) and each matches the hand-off. An app that needs a thread without them composes `MessageScroller` itself.

**Not verified.**

- The caret's own line under a Markdown reply is read from the hand-off's markup and CSS layout rules, not from a live capture. The reference card settles it.
- The direction of today's dots (last dot leading) is read from `src/style/loop.tsx:185`, not sampled at run time.
- CSS shows a delayed dot at full opacity until its delay ends; that first-cycle start is not reproduced and was not measured.
- Whether an `Animated.View` wrapper inside a `MessageScrollerItem` disturbs the engine's measurements on Android; the item is measured, not the wrapper, and a transform does not change layout.
- Whether `tools/audit/state-recipes.test.ts` asks for a recipe for the activity line once it is a `TraceLine`.
- The exact skin field names of phases 03, 04 and 05 (`metrics`, `row`, `box`, `body`, `tint`, `typing`) are taken from those phase files, which win over this one.
- The Argus uses were read from `briefs/chat-today.md` and their lines rechecked in the Argus checkout on 2026-12-05 (the Wizard's `Chat` has moved to `PlanningWizard.tsx:529-535`); which Canvas build Argus runs against locally was not determined.
- The docs live scope by the time the example is generated: `CodeBlock` is in it today (`docs/src/core/live-scope.ts:36`, `docs/src/core/live-scope.ts:208`) and phase 01, section 8, step 9 adds `Trace` and `TraceLine`; the example's `CodeBlock` children form is phase 02's (`children?: string`).
