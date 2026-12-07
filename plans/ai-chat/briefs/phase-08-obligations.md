# What phases 01 to 07 require of phase 08

Written 2026-12-05 for the author of `phases/08-chat.md`. It collects, without duplicates,
everything the seven foundation phases hand to phase 08: the recomposition of `Chat`,
`ChatThread` and `ChatMessage` on `MessageScroller`, `Message`, `Bubble`, `Attachment` and
`TraceLine`. Each item names its source as "phase NN, section N"; the phase file is the
authority and this brief only points to it. Code citations are `path:line` against the
repository as of this date (`src/organisms/chat/chat.shared.tsx` is 648 lines,
`chat.styles.ts` 172). Where two phases disagreed, the phase files were reconciled first; what
could not be settled is listed at the end.

## 1. The frame phase 08 works in

- `Chat` is rebuilt inside and keeps its public API. The only new public slot is
  `body?: ReactNode` on `ChatMessageData`, rendered inside the row under `content` (DECISIONS
  4.7). No other prop is added to `ChatThreadProps`, `ChatMessageProps` or `ChatProps` by
  phase 08; phase 07 has already added its composer props (phase 07, section 4).
- `Chat` imports only the five parts it is rebuilt on, with their companions (DECISIONS 10;
  section 14 below records the companion list). Every other AI part reaches a thread as a
  `body` row.
- The hand-off look of `chat` is kept, and three parity points are settled here (DECISIONS
  12.6, section 12 below).
- The terminal layout keeps its own rows: it uses neither `Message` nor `Bubble` (phase 05,
  section 9), and its activity line stays Chat-owned (phase 01, section 12, item 15).

## 2. The thread scroller

Source: phase 03, section 9, unless noted. Phase 02 has already moved the tail-follow hook
(phase 02, section 8, step 2): by phase 08 `src/organisms/chat/chat-scroll.ts` is a one-line
re-export of `useTailFollow` and `chatAtBottom` a re-export of `atTail`.

| Obligation | Where today |
|---|---|
| Delete the `useChatTailFollow` wiring and the `ScrollView` block; render `<MessageScroller follows list label={label}>` as the first child of the same `Frame` | `src/organisms/chat/chat.shared.tsx:510-516`, `:530-554` |
| The focus ring is the scroller's; drop `frame.innerRing()` | `src/organisms/chat/chat.shared.tsx:570` |
| Measure the `assistant` gutter width (`useContainerWidth`) on the `Frame`, whose `onLayout` `GlassSurface` forwards; the scroller takes no `onLayout` | `src/organisms/chat/chat.shared.tsx:519-520`, `:543`; `src/style/glass-surface/glass-surface.shared.tsx:515`, `:526` |
| Delete `chat-scroll.ts` and the `chatAtBottom` re-export; keep `src/style/tail-follow.ts` and all four exports | `src/organisms/chat/chat-scroll.ts`, `src/organisms/chat/chat.logic.ts:22-24` |
| Pass no `anchor`: open at the end, follow within 48 px, never animate a follow move | phase 03, section 9, step 2 |
| `MessageScroller` is a divergent build (it injects the platform `Button`), so Chat takes it as a part from its three entries; `MessageScrollerItem` is imported directly | `src/organisms/chat/chat.shared.tsx:209-222`, `src/organisms/chat/chat.ios.tsx:1-32` |
| The default thread uses the public scroller (padding 16, gap 14). The `assistant` and terminal layouts get two more scrollers from `createMessageScroller(skin, { Button })` with Chat-owned skins whose `content` and `metrics` carry their padding and gap | `src/organisms/chat/chat.styles.ts:53`, `:120-121`, `:161-163` |
| The narrow gutter moves from the content container to each item's `style`, so crossing 480 px never swaps the scroller | `src/organisms/chat/chat.styles.ts:122-124` |
| Each `chatThreadRows` entry becomes `<MessageScrollerItem id={String(message.id)}>`; the item is the list item, so rows inside the thread drop their own `LIST_ITEM`; the turn margin moves to the item's `style` | `src/organisms/chat/chat.shared.tsx:557-566`, `:74`, `:422`, `:440`, `:476`, `:565` |
| The empty state and the pending line stay as non-item children in place; the content keeps `flexGrow: 1` | `src/organisms/chat/chat.shared.tsx:555`, `:568`; `src/organisms/chat/chat.styles.ts:93` |
| The list container goes; the viewport is the list and carries the one label. `blocks`, `assistantBlocks`, `terminalBlocks` lose their reader and are deleted; the terminal skin's gap is 12 (its rows' gap today), so the terminal pending line sits 12 under the last row instead of 10 | `src/organisms/chat/chat.shared.tsx:556`; `src/organisms/chat/chat.styles.ts:75`, `:128`, `:161`, `:163` |
| The scroll throttle becomes the scroller's 16 ms | `src/organisms/chat/chat.shared.tsx:553`; `src/style/scroll-ancestry.tsx:103` |
| `showJump`, anchoring user turns and the scroller's `streaming` (its busy state) are phase 08's own decisions, made inside `Chat` with no new prop | phase 03, section 9, step 2 |

Visible differences to check by capture (phase 03, section 9, step 6): the terminal pending
line 2 px lower, and the empty state's content half a gap lower because no empty list sits
under it.

## 3. Rows, bubbles and the side context

Sources: phase 04, section 9; phase 05, section 9. Applies to the default and `assistant`
layouts; the terminal layout keeps its row.

1. **Outer row.** `SpokenRow` keeps its `View` with `testID`, the FILL style and the side
   style (`userRow`, `assistantRow`, `assistantUserRow`, `assistantAssistantRow`,
   `src/organisms/chat/chat.styles.ts:59-60`, `:125-126`). Those paddings cap the whole turn,
   so no bubble reserves width itself. The row takes `LIST_ITEM` only when `ChatMessage`
   renders alone, which Argus does (`ProjectClarificationDialog.tsx:146` and
   `ProjectPlanView.tsx:81` in the Argus app); in the thread the item is the list item
   (phase 05, section 9, step 1; phase 03, section 9, step 4).
2. **Message.** Inside the row, `<Message compact end={user}>` with `author` and
   `meta={message.provider}` only when `identified` (`src/organisms/chat/chat.shared.tsx:473-474`),
   and `avatar` as the existing `AnatomyPart` around `providerIcon` (`:479`). `Message`
   injects the platform `Button`, so Chat takes it as a part in `ChatParts` and its three
   entries (phase 05, section 9, step 2).
3. **Content column.** One child: today's column (`src/organisms/chat/chat.shared.tsx:477`)
   without the identity line, holding `:483-495` in today's order. On a reply row it takes
   `alignSelf: "flex-start"`, or `"stretch"` where `questionContent` applies, so painted
   children stay as wide as their widest sibling (phase 05, section 9, step 3).
4. **The `body` row.** `body` renders in that column directly under `content`, outside the
   bubble, never as a `Message` slot. A row with `body` takes the stretching column, because
   a content-sized column collapses a FILL part (phase 05, section 9, closing paragraph;
   `src/style/sizing.ts:236-241`).
5. **Bubbles.** Chat builds two private bubbles with `createBubble` from a modified skin, as it
   builds `AssistantMarkdown` (`src/organisms/chat/chat.shared.tsx:223-226`): the thread bubble
   (default intent on the end side: `primary-soft`, 16 with a 4 tail, 13 by 9, 14 / 21.7) and
   the desk bubble (`secondary`, with `box` and `body` returning today's `assistantMessage` and
   `assistantBody`, `src/organisms/chat/chat.styles.ts:153-154`, tint `tokens.muted`). Both
   replace the `GlassSurface` at `src/organisms/chat/chat.shared.tsx:465-467`, take
   `message.content` as a string child, carry no percentage padding and are given no `end`:
   they read the side from `Message` (phase 04, section 9, steps 1 and 2; phase 05, section 9,
   step 4). Replies and the terminal layout stay unframed.
6. **Not used in Chat:** `Message`'s `streaming`, `error`, `description`, `footer` and
   `copyValue`. The lines after the body stay Chat's children in today's order (phase 05,
   section 9, step 6).
7. **Anatomy.** `Message` and the bubbles sit inside Chat's `AnatomyScope`
   (`src/organisms/chat/chat.shared.tsx:640`) and register nothing; the body target keeps
   wrapping the bubble (`:483`) (phase 04, section 9, step 4; phase 05, section 9, step 7).

## 4. The typing line and its timing table

Sources: phase 05, sections 7, 8 (step 3), 9 (step 5) and 12 (items 2 and 8).

- Replace `Thinking` (`src/organisms/chat/chat.shared.tsx:228-246`) at both call sites,
  `:493` ("Responding…" on a streaming row) and `:568` (the pending line), with the internal
  `TypingLine({ skin, label, icon, labelStyle })` from `src/molecules/message/typing-line.tsx`,
  passing `Message`'s web skin, the label, `pendingIcon`, and the terminal text style
  (`terminalMuted`, `src/organisms/chat/chat.styles.ts:167`) where `terminal` is set.
- The role stays a busy `progressbar` named by the label (`:239`), so
  `test/chat.test.tsx:99-105` passes untouched.
- The timing table is `TYPING` in `src/molecules/message/message.styles.ts`: period 1200,
  opacity 0.35, 1, 0.35, 0.35 at 0, 0.25, 0.5, 1, offset a sixth of the period, parked at 0.4
  under Reduce Motion, moved unchanged from `src/organisms/chat/chat.shared.tsx:232-242`.
- If phase 08 changes it to the hand-off's stagger (section 12 below), DECISIONS 7 applies: a
  table that goes through the tuning harness moves into a file of its own in the component's
  directory, that file is listed in `.tuning-harness.json` `sources`, and a shipped-surface
  evidence row lands in `tools/native/liquid-motion.md`. Phase 05 left that decision to
  phase 08 (phase 05, section 7).

## 5. Attachments on a message

Sources: phase 06, section 9; phase 07, section 9.

- Phase 07 has already injected `Attachment` as a part of `createChat` and the three entries,
  imported `AttachmentGroup` directly, and drawn the staged files with it (phase 07, section 8,
  steps 5 and 6).
- Replace the two message uses (`src/organisms/chat/chat.shared.tsx:486`, `:492`) with
  `<AttachmentGroup tiny wraps>`, `end` on the user's side, one `<Attachment {...file} />` per
  file from `const { id, ...file } = attachment`, with `onPress` only when the file is neither
  uploading nor failed (today's rule, `:256`).
- Names that stay: `Open <name>`, `Remove <name>`, and the visible "Upload failed" under a
  failed chip (`test/chat.test.tsx:67`, `:79`, `:90`).
- Visible changes to accept and list against the hand-off: the `fileText` glyph in place of
  the paperclip; the spinner in the glyph's place named "Uploading <name>", with no
  "Uploading <name>…" line (`:261`); a neutral failed chip with a destructive glyph (`:255`);
  and, on a message in the `assistant` and terminal layouts, files 6 apart where today they
  are 8 (`src/organisms/chat/chat.styles.ts:65`, `:69`) (phase 06, section 9).

## 6. Activity rows on TraceLine

Sources: phase 01, sections 9 and 12 (item 15).

- In the default and `assistant` layouts, replace `ActivityRow` and `ActivityGroup`
  (`src/organisms/chat/chat.shared.tsx:415-448`) with `TraceLine`, imported directly (one
  build everywhere, no part). A single activity maps to `title` (the joined `author` and
  `notice`, `:419`) and `children` (its markdown `content`, `Markdown compact` or
  `AssistantMarkdown`); a folded run is a `TraceLine` titled with the joined authors (`:437`)
  whose content is a `Trace` of the run's lines. A message with no `content` becomes a static
  line instead of a disabled button (`:423`).
- Open state must survive a run that grows while streaming, keyed by the first message's id
  as today (`:560`; `test/chat-activity-grouping.test.tsx:64-82`).
- Names: today's "<summary>, show details", "<n> steps: <summary>, hide details"
  (`:423`, `:441`) are queried by `test/chat-activity-grouping.test.tsx:47-87`. Recommended:
  keep them through `accessibilityLabel`, holding each line's `open` in Chat.
- The `assistant` layout's 4 px start inset (`assistantActivity`,
  `src/organisms/chat/chat.styles.ts:132`, pinned by `test/chat-look.test.ts:133`) stays on
  Chat's row.
- The terminal layout keeps a Chat-owned mono line (13/20, `terminalMuted`, used at
  `src/organisms/chat/chat.shared.tsx:425`), unfolded as today (`chat.logic.ts:10`), so
  `test/chat-activity-grouping.test.tsx:84-89` stays.
- **The look question.** A trace line is 14/20 in `muted-foreground`. Today the default
  layout draws 13/18 in `subtle-foreground` (`src/organisms/chat/chat.styles.ts:88`, pinned by
  `test/chat-look.test.ts:103-110`) and the `assistant` layout 14/21 in `muted-foreground`
  (`:134`), the layout Argus's live work panel uses. On iOS and Android an expandable trace
  line is at least 44 or 48 tall, where today's `Button plainLink` keeps its text height and
  extends only its touch area (`src/atoms/button/button.shared.tsx:288`, `:327`).
  Recommended by phase 01: take 14/20 in both layouts and accept the three changes, editing
  `test/chat-look.test.ts:103-110`. The alternative, a `small` size on `Trace`, doubles the
  visual matrix of every later phase.

## 7. The composer as phase 07 leaves it

Sources: phase 07, sections 6, 8 and 9.

- Keep `Composer` (`src/organisms/chat/chat.shared.tsx:579-625` today) exactly as phase 07
  leaves it: `streaming`, `onStop`, `stopLabel`, `tools`, `sendsOnEnter`, the staged row above
  the well in the default layout, and `chatComposerControl` in `chat.logic.ts`.
- Keep the derivation in `Chat`:
  `streaming={props.streaming ?? (!!props.onStop && props.messages.some((message) => message.streaming))}`
  passed to `Composer` (phase 07, section 8, step 5). Without `onStop` a streaming message does
  not block Send, as today.
- `Chat` still passes every prop to both the thread and the composer through its spread
  (`:642-643`); the thread ignores the composer's props. Do not spread them into
  `MessageScroller`.
- Argus passes no `onStop`, `streaming` or `tools`; its `footer` stop button keeps working.

## 8. Copy: the action and the words

- No Copy action in the thread: Chat passes no `copyValue` (phase 05, section 9, step 6;
  phase 02, section 9).
- No fenced block becomes a `CodeBlock`: Markdown fences stay mono text
  (`src/organisms/chat/markdown.shared.tsx:59`), because `createChat` builds replies from the
  shared `createMarkdown` (`src/organisms/chat/chat.shared.tsx:223`, `:226`) and a
  `CodeBlock` there would enter Chat's imports (phase 02, section 9).
- Words that stay as they are, each pinned or relied on: "Conversation" and
  "Assistant is thinking…" (defaults, `:507`), "Responding…" (`:493`), "Reply failed"
  (`:494`), "Upload failed" (now `Attachment`'s default), `Open <name>`, `Remove <name>`, the
  activity names above, "Answers sent" (`:344`), and the composer's words as phase 07 leaves
  them ("Stop response" is new there).

## 9. Styles, internal renderers and helpers to delete

| What | Where today | Deleted by | Condition |
|---|---|---|---|
| `editorHeight`, `composerAttachments` | `src/organisms/chat/chat.styles.ts:82`, `:80` | phase 07 (section 8, step 4) | already gone |
| `useChatTailFollow` re-export file, `chatAtBottom` re-export | `src/organisms/chat/chat-scroll.ts`, `src/organisms/chat/chat.logic.ts:22-24` | phase 08 (phase 03, section 9, step 1) | the thread is on the scroller |
| `blocks`, `assistantBlocks`, `terminalBlocks` | `src/organisms/chat/chat.styles.ts:75`, `:128`, `:163` | phase 08 (phase 03, section 9, step 6) | the list container is gone |
| `Thinking` and `thinking`, `thinkingLabel`, `dots`, `dot` | `src/organisms/chat/chat.shared.tsx:228-246`; `src/organisms/chat/chat.styles.ts:94-98` | phase 08 (phase 05, section 9, step 5) | both call sites use `TypingLine` |
| `ChatSkin.message` (and `webSkin.message`) | `src/organisms/chat/chat.styles.ts:39`, `:146-148` | phase 08 (phase 04, section 9, step 5) | the thread bubble is `Bubble` |
| `bubble`, `bubbleTail` in `COMPONENT_ROLES["organisms/chat"]` | `tools/tokens/shape-roles.ts:425` | phase 08 (phase 04, section 9, step 5) | same; keep `assistantBubble` |
| internal `Attachments`; `attachments`, `attachment`, `messageAttachments` | `src/organisms/chat/chat.shared.tsx:248-266`; `src/organisms/chat/chat.styles.ts:65`, `:66`, `:69` | phase 08 (phase 06 and phase 07, section 9) | both message call sites use `AttachmentGroup` |
| `Chip` and `Spinner` in `ChatParts`, the `createChat` defaults and the three entries | `src/organisms/chat/chat.shared.tsx:12-13`, `:212-213`, `:222`; `src/organisms/chat/chat.ios.tsx:7-8`, `:18` | phase 08 (phase 06, section 9) | their only readers are inside `Attachments` (`:253`, `:261`) |
| `ActivityRow`, `ActivityGroup`; `activityBody`, `activity`, `activityLabel`, `activityNested`, `activityGroupBody` | `src/organisms/chat/chat.shared.tsx:415-448`; `src/organisms/chat/chat.styles.ts:86-91` | phase 08 (phase 01, section 9) | only once the terminal line no longer reads them; keep what the Chat-owned terminal line and the `assistant` inset (`:132`) still use |

Stays: `ASSISTANT_COLUMN_MAX`, `ASSISTANT_GUTTER` (`src/organisms/chat/chat.styles.ts:104-105`,
imported by `src/organisms/wizard/wizard.styles.ts:2`), `assistantMessage`, `assistantBody`,
`ChatSkin.body` and `label` (still read at `src/organisms/chat/chat.shared.tsx:339`, `:341`,
`:462`), `chatThreadRows`, `chatSubmitsOnEnter`.

## 10. Tests to move, edit or delete

| Test | Change | Source |
|---|---|---|
| `test/chat-scroll.test.tsx:27-143` (six hook tests and `setup`) and the import at `:4` | move to `test/tail-follow.test.tsx`, importing `useTailFollow` | phase 03, section 9, step 1 |
| `test/chat-scroll.test.tsx:151` | one more `firstElementChild` to reach the scroll host; `:165-174` unchanged | phase 03, section 9, step 7 |
| `test/chat.test.tsx:56-57` and `chatAtBottom` in the import at `:4` | delete | phase 03, section 9, step 1 |
| `test/chat-activity-grouping.test.tsx:49`, `:51`, `:53` | read the turn margin from the list item, not its parent; `:54` keeps five | phase 03, section 9, step 7 |
| `test/chat-activity-grouping.test.tsx:57` | five list items become seven: an open group's lines are items of its `Trace` | phase 01, section 9 |
| `test/chat-activity-grouping.test.tsx:47-87` | unchanged if names are kept through `accessibilityLabel`; otherwise rename the queries | phase 01, section 9 |
| `test/chat-look.test.ts:31`, `:143` | point at the scroller skins' `metrics` | phase 03, section 9, step 6 |
| `test/chat-look.test.ts:36-37` | point at the Bubble skin's box; `:38-39` stay on `ChatSkin` | phase 04, section 9, step 5 |
| `test/chat-look.test.ts:86-90` | point at `Message`'s typing skin (same numbers) | phase 05, section 9, step 5 |
| `test/chat-look.test.ts:103-110` | 14/20 if phase 08 takes the trace line's type | phase 01, section 12, item 15 |
| `test/chat.test.tsx:99-105`, `test/anatomy-parts-data.test.tsx:52-58`, `test/chat.test.tsx:67`, `:79`, `:90` | must pass untouched | phases 04, 05, 06, section 9 |

## 11. Public API and behaviour that must not change

- Argus (pinned to 4.7.0) uses `assistant`, `flush`, `meta`, `activity`, the question props,
  `actions`, attachments, `providerIcon`, `footer` and `emptyState` (DECISIONS 10). It renders
  `Chat assistant flush` with activity rows (`LiveWorkPanel.tsx:150` in the Argus app) and
  `ChatMessage` standalone (`ProjectClarificationDialog.tsx:146`, `ProjectPlanView.tsx:81`).
- The Wizard imports `ASSISTANT_COLUMN_MAX` and `ASSISTANT_GUTTER`
  (`src/organisms/wizard/wizard.styles.ts:2`, used at `:48`).
- `ChatThreadProps` (`src/organisms/chat/chat.shared.tsx:124-149`), `ChatMessageData`,
  `ChatMessageProps` and the exported types of `src/organisms/chat/chat.ios.tsx:28` keep every
  name and meaning; the only addition is `body`.
- Behaviour: the follow rules and the one instant move per frame; the count and order of list
  items in a closed thread; the progressbar role and names of both typing lines; the question
  wizard; action blocking while `disabled`, `pending` or a message streams (`:458`); the five
  Chat anatomy parts.

## 12. Hand-off parity left to phase 08 (DECISIONS 12.6)

| Point | Hand-off | Canvas today | Notes from the foundation |
|---|---|---|---|
| Streaming caret | 7 by 14 in `--ion`, `blink 1s step-end`, 2 px after the text (`tools/v4/handoff/cv-kit-code3.js:131`) | none; a "Responding…" typing line below the content (`src/organisms/chat/chat.shared.tsx:493`) | Phase 07 brings back the Chat spec's `streaming` knob and the detail specimen sets it (phase 07, section 8, step 8, and section 9). The caret must follow the last text run of a Markdown reply. |
| Dots stagger | delay `i x 0.15 s`, floor 0.25, peak at 40 percent (`tools/v4/handoff/cv-kit-code3.js:134`; keyframe `Canvas v4.0.0 Component.dc.html:92`) | offset a sixth of 1200 ms, floor 0.35, peak at 25 percent, no lift | One table, `TYPING` (phase 05, sections 7 and 12, item 8). The brief reads today's wave as running right to left (`briefs/chat-today.md` section 12.4, unverified at runtime). The 2 px lift is on the other pages' keyframe only. |
| `rise` entrance | `rise .35s both` on each chat row of the Templates page (`tools/v4/handoff/Canvas v4.0.0 Templates.dc.html:176`); the Component page defines the keyframe (`:88`) but its chat renderer does not use it | none | The scroller adds no entrance; it belongs to the row content and may animate opacity and transform only (phase 03, section 3). Reduce Motion lands rows at once (DECISIONS 7). |
| Row gap | 12 in the hand-off renderer | 14 (`src/organisms/chat/chat.styles.ts:53`) | Phase 03 kept 14 and left parity to phase 08 (phase 03, section 12, item 11). |

Every effect judged by eye goes through the tuning harness (DECISIONS 7).

## 13. Open questions addressed to phase 08

1. **The scroller's `streaming` (busy) state.** Today the thread sets no busy state. Phase 03
   recommends marking a transcript busy while a turn streams (phase 03, section 12, item 6).
   Recommended: pass the thread's existing derivation (`src/organisms/chat/chat.shared.tsx:517`).
2. **`showJump` and anchoring user turns.** New behaviour (phase 03, section 9, step 2).
   Recommended: leave both off, so the thread keeps today's behaviour; the hand-off draws no
   jump button.
3. **Does the thread read the root `streaming`?** Message choices lock on a streaming message
   only (phase 07, section 12, item 11).
4. **Activity type, height and names** (section 6 above; phase 01, section 12, item 15).
5. **The identity line's width.** It leaves Chat's content-sized column; only a painted child
   under a reply shorter than its author line could change width. If a capture shows it, keep
   the identity line in Chat's column for that layout (phase 05, section 12, item 13).
6. **HUG children under Chat.** Chat's action Buttons read `Message`'s layout axis; confirm
   nothing moves (phase 05, section 12, item 14).
7. **The `assistant` gutter on non-items.** Moving the narrow gutter to each item's `style`
   (phase 03, section 9, step 3) needs the same gutter on the empty state and the pending line,
   which are not items; the content's horizontal padding then moves off the scroller skin.
8. **Anatomy edge case.** The "Assistant message" target goes to the first non-user message
   with `content`, which can be an activity row that draws no body
   (`src/organisms/chat/chat.shared.tsx:525`; `briefs/chat-today.md` section 9). Decide whether
   activity rows are skipped.
9. **Where `body` sits among the trailing lines.** DECISIONS 4.7 says "under `content`"; the
   order against questions, notice, attachments and actions is phase 08's to state.

## 14. Conflicts not settled here

- **DECISIONS 10's import list.** It names five parts; the foundation also has `Chat` import
  `MessageScrollerItem`, `createMessageScroller` and the scroller `Skin` type (phase 03),
  `createBubble` and the Bubble skin (phase 04), `TypingLine` and `Message`'s skin
  (phase 05), `AttachmentGroup` (phases 06 and 07) and `Trace` (phase 01). All live in the
  five parts' modules. Recommended: DECISIONS 10 reads "the five parts and their modules".
- **A Markdown fence as `CodeBlock`.** No phase owns it, and it would add `CodeBlock` to
  Chat's imports through the shared Markdown (phase 02, section 9).
- **Terminal activity.** DECISIONS 4.7 puts activity rows on `TraceLine`; phase 01 now
  recommends a Chat-owned mono line for the terminal layout because a trace line has no mono
  face. DECISIONS 4.7 should say so, or phase 08 records the exception.
- **Native touch floor.** Interactive trace lines grow to 44 or 48 on iOS and Android, a
  visible change in Argus's live work panel on devices; no phase has accepted it yet.
