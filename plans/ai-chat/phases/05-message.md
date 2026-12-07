# Phase 05: Message → Message, MessageGroup

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/message |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/message.md` |
| Kind | New kit component |
| Canvas exports | `Message`, `MessageGroup`, `MessageProps`, `MessageGroupProps` |
| Tier and directory | molecule, `src/molecules/message/` (it composes the kit `Button` for its Copy action and arranges an Avatar and Bubbles the app passes, the job `MediaObject` has) |
| Docs page | `components/message`, new |
| Depends on | 02 (the Copy action calls `useCopy` from the clipboard module that phase creates); 04 (this phase adds the side read to `Bubble`'s shell, and its tests and docs put a `Bubble` in a row) |
| Unblocks | 06 and 17 (their docs examples lay out turns with `Message`), 08 (ChatMessage rows, the shared typing line), 23 (MessageBranch reads the side and its docs use `Message` rows) |
| Size | M. One layout row with text props, three slots, two status booleans, a Copy action on a shared hook, a moved loop and a layout-only group; no overlay |
| New capability needed | none |

## 1. What the shadcn component does

Message lays out one conversation turn on the sender's side: a picture, the body, and lines
for the name, the time and actions. It colours and formats nothing. A person's words go in a
Bubble inside it; an agent's markdown reply renders straight into the row.

Parts:

- Message: the root row. It carries the side.
- MessageAvatar: a slot for a picture. It can be left empty to keep a run aligned.
- MessageContent: the column holding the header, the body and the footer.
- MessageHeader: the line above the body, for the sender's name.
- MessageFooter: the line below the body, for the time, a read receipt, a delivery state or
  ghost icon buttons.
- MessageGroup: stacks consecutive rows from one sender with a small gap. It merges nothing
  and hides nothing.

States:

- Side: start or end.
- In the page's demos only: a failed send with Retry; Read or Delivered in the footer; a Copy
  button that shows a check for two seconds; Good and Bad toggles sharing one rating; a
  "Thinking..." line after Retry; a typing indicator under the last row.

Behaviour rules:

- Side. `align` end reverses the row: the avatar moves to the end side and the bubble, the
  header and the footer line up there. It follows the writing direction. A Bubble inside
  needs no side of its own. Owner: the app sets the side.
- Grouping. The app wraps a run in MessageGroup, decides which row shows the avatar
  (typically the last), and leaves an empty MessageAvatar on the others so the bubbles stay
  lined up. A new group starts when the sender changes. Owner: the app.
- The name goes in the header; the time, receipt and delivery state go in the footer.
- Attachments sit in the content column beside the bubble, not inside it. Owner: the app.
- A markdown reply goes straight into the content column, or into a ghost Bubble.
- Footer actions (demo). Copy writes to the clipboard and shows a check for two seconds;
  Good and Bad set a pressed state and selecting one clears the other; Retry is faked with a
  timer, or calls the AI SDK's `regenerate`. Each icon button's label is also its tooltip.
  Owner: the app holds all of it.
- Typing indicator. A line under the last row with a polite status role and short text
  ("Oliver is typing...") in a shimmer. The app removes it when the message arrives. Owner:
  the app decides when; the page's Marker component draws it.

Keyboard and accessibility:

- The row is layout only and has no role. The side is visual, so each turn needs an audible
  sender: the header name, or visually hidden text such as "You said".
- The avatar image needs its own alt, or an empty one when the name is in text.
- Every icon-only footer button needs a name. Rating buttons expose a pressed state.
- The typing indicator is a polite status so it never moves focus; its text stays short
  because a status is re-read on each change.
- The row adds no keys of its own.

Data it consumes: a message turn (avatar source, alt and initials, name, text, time, status)
shaped by the app; the AI SDK's `UIMessage` in one example.

Unverified:

- The avatar size and the gaps (not needed: the Canvas metrics come from the hand-off).
- Whether the row fills its container's width. The facts infer that it does.

## 2. What Canvas has today

- Chat draws a turn privately in `SpokenRow` (`src/organisms/chat/chat.shared.tsx:455-499`):
  a FILL row that is a list item (`src/organisms/chat/chat.shared.tsx:476`), a content
  column (`src/organisms/chat/chat.shared.tsx:477`), an identity line of the provider icon,
  the author and the provider (`src/organisms/chat/chat.shared.tsx:478-482`) shown under the
  rule at `src/organisms/chat/chat.shared.tsx:468-474`, the body, then the notice, the
  attachments, the actions, the typing line, the "Reply failed" line and the notice text
  (`src/organisms/chat/chat.shared.tsx:483-495`).
- Its metrics: the row is `flexDirection: "row"` (`src/organisms/chat/chat.styles.ts:58`);
  the user's row ends and reserves 14 percent, a reply's row reserves 14 percent at the end
  (`src/organisms/chat/chat.styles.ts:59-60`); the content column can shrink and sets its
  parts 6 apart (`src/organisms/chat/chat.styles.ts:61`), aligned to the end for the user
  (`src/organisms/chat/chat.styles.ts:62`); the identity line is a wrapping row with a 6 gap
  (`src/organisms/chat/chat.styles.ts:64`); the author is 11 / 14 at weight 500 and the
  provider 11 / 14, both in `subtle-foreground`, the muted line turning destructive on error
  (`src/organisms/chat/chat.styles.ts:150-151`); the actions row has a 6 gap
  (`src/organisms/chat/chat.styles.ts:68`). `test/chat-look.test.ts:32` pins the content
  column's 6.
- The typing indicator is Chat's private `Thinking`
  (`src/organisms/chat/chat.shared.tsx:228-246`): three 5 px dots 3 apart beside a 13 / 18
  label (`src/organisms/chat/chat.styles.ts:94-98`), pulsing in opacity on one
  `createLoopChannel({ period: 1200 })`, each dot offset by a sixth of the period, parked at
  0.4 under Reduce Motion. Its root is a busy `progressbar` named by the label
  (`src/organisms/chat/chat.shared.tsx:239`), which `test/chat.test.tsx:99-105` pins. A
  streaming row shows it as "Responding…" (`src/organisms/chat/chat.shared.tsx:493`) and
  the thread shows it as the pending row (`src/organisms/chat/chat.shared.tsx:568`).
- A failed reply is announced by a polite live region
  (`src/organisms/chat/chat.shared.tsx:494`).
- The hand-off draws the turn twice. Its detail renderer: a column with a 6 gap aligned to
  the sender's side, the author at weight 500, 11 px in `--tx3`
  (`tools/v4/handoff/cv-kit-code3.js:131`), and the pending line of three 5 px dots
  (`tools/v4/handoff/cv-kit-code3.js:134`). Its preview: a row with a 10 gap, reversed for
  the user, with a 28 by 28 avatar tile at the top of a reply
  (`tools/v4/handoff/cv-kit-data.js:61`).
- `MediaObject` is the nearest molecule: an avatar beside a title, a description, a `meta`
  text, a `body` paragraph under the description and an `action` slot, with `reversed` and
  `compact` (`src/molecules/media-objects/media-objects.shared.tsx:107-152`). It is an
  identity row: its avatar takes initials or a photo, not a slot, it has no footer line, no
  status and no side a child can read.
- `Avatar` takes `name` for its initials and its accessible name
  (`src/atoms/avatar/avatar.shared.tsx:107`) and is 28 with `small`
  (`src/atoms/avatar/avatar.shared.tsx:118-121`).
- A container is named for a screen reader with `role="group"` plus the label on both
  `accessibilityLabel` and `aria-label` (`src/atoms/badge/badge.shared.tsx:566-573`,
  `src/molecules/form/form.shared.tsx:174`, `src/atoms/dropdown/dropdown.shared.tsx:360`).
  The kit has no visually hidden text helper (a search of `src/` finds none).
- Kit containers publish a layout axis so a HUG child resolves
  (`src/style/sizing.ts:79-103`, read by `useHugStyle` at `src/style/sizing.ts:150`).
- Start and end resolve through logical style keys and flex direction
  (`src/organisms/chat/chat.styles.ts:59-60`); `isRTL()` (`src/style/rtl.ts:18`) is read
  only for physical math.

Missing: a public row; an avatar gutter (Chat only has the inline icon); a footer slot; a
way for a `Bubble` to learn its row's side; a typing line outside Chat; a run container.

## 3. Conversion decisions

| shadcn.io | Canvas | Note |
|---|---|---|
| Message (part) | `Message` | one component with props and slots (DECISIONS.md section 3.1) |
| MessageAvatar (part) | `avatar` slot | a `ReactNode`, normally an `Avatar small` |
| empty MessageAvatar "to keep alignment" | `indent` | keeps the gutter with no avatar |
| MessageContent (part) | the column `Message` draws; the body is `children` | no part |
| MessageHeader (part) | `author` and `meta` text props | the component owns the typography (DECISIONS.md section 3.5) |
| MessageFooter (part), time, receipt, delivery state | `description` | the muted line under the body |
| MessageFooter, ghost icon buttons | `footer` slot | kit Buttons the app passes |
| MessageGroup (part) | `MessageGroup` | a real container of several rows |
| `align="end"` | `end` | start is the default |
| `className` (all six parts) | dropped | `style` is `LayoutStyle` only |
| `data-align` | dropped | a DOM attribute |
| "a Bubble inside needs no align" | the side context `Message` provides and `Bubble` reads | section 6 |
| end follows the writing direction | `row-reverse`, logical keys and flex alignment | no `isRTL()` read |
| the app picks which row shows the avatar | same | `avatar` on that row, `indent` on the others |
| new group when the sender changes | same; the docs page says so | the app's decision |
| name in the header | `author` | |
| attachments beside the bubble | children after the `Bubble` | phase 06's `Attachment` is a sibling, never a child of the bubble |
| markdown reply directly, or in a ghost Bubble | `Markdown` as a child, or `<Bubble ghost>` | both fill the column |
| failed send with Retry (demo) | `error` with `description`, a Button in `footer` | the app owns retry |
| Read, Delivered (demo) | `description` | text, DECISIONS.md section 3.10 |
| Copy with a two second check (demo) | `copyValue` and `onCopy`: the row draws a Copy Button on phase 02's `useCopy` | the kit exports no public copy control (phase 02 section 3), so the row owns this one action |
| Good and Bad toggles with a pressed state (demo) | docs example: two selectable `Chip`s, which already set `aria-pressed` (`src/atoms/chip/chip.shared.tsx:548-557`) | app state |
| Retry, `regenerate` (demo, AI SDK) | dropped from the kit | the app's handler on its own Button |
| typing indicator with a status role | `streaming`, with `description` as its text | the kit's dots; section 6 |
| shimmer text (the Marker component) | the three dots Chat already draws | `LoopView` animates opacity and transforms only (DECISIONS.md section 7) |
| "Thinking..." after Retry | `streaming` | |
| no role on the row | same | the list item role is the list owner's |
| audible sender, visually hidden "You said" | visible `author`, or `accessibilityLabel` on the row or the group | the kit's named group practice |
| avatar alt | `Avatar`'s `name` or `accessibilityLabel` | the atom's own contract |
| icon-only footer buttons need names | the kit `Button`'s own label rule | |
| Tooltip on hover and focus | the kit `Tooltip` | already cross-platform |
| Clipboard API | phase 02's internal clipboard module, `src/style/clipboard.ts`, to be created by that phase | the optional `expo-clipboard` peer natively, the browser's clipboard on the web |
| a markdown renderer | the kit `Markdown` | |
| lucide icon | a kit glyph (`refreshCcw` exists, `briefs/kit-parts.md` section 3.3) | |
| plain div flex layout | `View` rows and columns | |
| `UIMessage`, message turn (data shapes) | none | the app maps its data to props; Chat's `ChatMessageData` is the typed thread shape |
| AI Elements migration | not applicable | phase 08 moves `ChatMessage` |
| the row fills the container (inferred) | FILL | |
| footer without side inset in agent rows (`px-0`, AI SDK example) | the footer row has no inset of its own | nothing to set |

Names. `Message` and `MessageGroup` are fixed by DECISIONS.md section 2. The five inner parts
become props and slots on one component.

Text props and slots. The header and the status line are text the component owns:
`author`, `meta` (the name `MediaObject` already uses for trailing metadata) and
`description`. The avatar and the actions are free content, so they are slots.

The avatar and a run. In the default density the avatar sits in a 32 wide gutter beside the
content. A row that shows no avatar closes the gutter; `indent` keeps it, so the rows of a
run line up when only one shows the picture. This is a per-row boolean, as the empty
MessageAvatar is per row: the group cannot know which rows the app left bare without
inspecting children, and a context registration would be wrong on the first frame. `compact`
is the density Chat draws today: no gutter, and the avatar rides the author line.

State. The side, the status, the text and the rating are the app's. The row owns one piece
of state: the two second copied or failed feedback of its Copy action, which lives in
phase 02's `useCopy` hook.

Copy. A reply's Copy action is the one footer action the kit can do itself, and phase 02
exports no public copy control: a component that shows text copies it itself and reports
through `onCopy`. The row cannot read text out of arbitrary children, so the app passes the
text as `copyValue`, the name `CodeBlock` (phase 02) and `DescriptionList`
(`src/molecules/description-lists/description-lists.shared.tsx:115`) use for the text a Copy
control writes. Retry and rating stay Buttons and Chips the app puts in `footer`.

The typing indicator. `Message` exposes it as `streaming`: a reply whose content is still
arriving is the family's `streaming`, not `running`, which is a unit of work (DECISIONS.md
section 3.3), and it is the flag Chat draws these dots for today
(`src/organisms/chat/chat.shared.tsx:493`). The existing dots are the
precedent and move to one internal piece in this directory that Chat reuses in phase 08, so
there is one typing line in the kit, not two.

Width. The row caps nothing. The content column takes the row's remaining width, so a FILL
child (a `Bubble`, `Markdown`, a `CodeBlock`) always has a definite parent. A `Bubble` caps
itself (phase 04); a reply fills the turn. Section 12 of phase 04 records the alternative.

## 4. Canvas API

```tsx
import type { ReactNode } from "react";
import type { GestureResponderEvent } from "react-native";
import type { LayoutStyle } from "../../style/index.js";

export interface MessageProps {
  /**
   * The turn's body: a Bubble, a Markdown reply, attachments, any content, stacked in
   * order. A string or number renders in the row's own body text.
   */
  children?: ReactNode;

  // Side.
  /**
   * The reader's own side: the row reverses, so the avatar, the author line, the body and
   * the footer line up at the end. A Bubble inside follows it and needs no `end`.
   */
  end?: boolean;

  /** The sender's picture, normally `<Avatar small />`. It sits beside the body on the sender's side. */
  avatar?: ReactNode;
  /**
   * Keeps the avatar's gutter on a row that shows no avatar, so the rows of a run line up
   * when only one of them shows the picture. Ignored with `compact`.
   */
  indent?: boolean;

  // Density.
  /** No gutter: the avatar rides the author line. The density a narrow thread uses. */
  compact?: boolean;

  /** The sender's name, on the line above the body. It is also how a screen reader learns who spoke. */
  author?: string;
  /** Muted text after the author: a provider, a model, a time. */
  meta?: string;
  /**
   * The muted line under the body: a time, a read receipt, a delivery state. With `error`
   * it says what failed; with `streaming` it is the typing text ("Oliver is typing…").
   */
  description?: string;
  /** Content under the body on the sender's side: retry and rating controls. It follows the Copy action when there is one. */
  footer?: ReactNode;
  /**
   * The text a Copy action writes. Passing it adds a Copy button at the start of the footer
   * line; it reads "Copied" or "Copy failed" for two seconds after a press and is disabled
   * while the row is `streaming`.
   */
  copyValue?: string;
  /**
   * Called with the text when Copy is pressed, before the kit writes it to the clipboard.
   * An app with its own clipboard writes it here.
   */
  onCopy?: (text: string, event: GestureResponderEvent) => void;

  // Status (pick one). Precedence: error > streaming.
  /** The turn failed: `description` takes the destructive ink and is announced politely. */
  error?: boolean;
  /**
   * The turn's content is still arriving: the row shows the typing dots beside
   * `description`, or beside "Responding…" when there is none, and reports itself busy.
   * Clear it when the reply is complete. A row may be `streaming` with no body yet.
   */
  streaming?: boolean;

  /**
   * Names the turn for a screen reader when it shows no `author`, for example "You said".
   * The row then takes the group role with this name.
   */
  accessibilityLabel?: string;
  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width: the parent layout container provides the bounds. */
  style?: LayoutStyle;
}

export interface MessageGroupProps {
  /** Consecutive Message rows from one sender. Start a new group when the sender changes. */
  children?: ReactNode;
  /** Names the run once for a screen reader (for example "Oliver"); the group then takes the group role. */
  accessibilityLabel?: string;
  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width. */
  style?: LayoutStyle;
}

/** One conversation turn laid out on its sender's side: a picture, a name, the body, and a line for time and actions. */
export declare function Message(props: MessageProps): ReactNode;
/** A run of turns from one sender, set closer together. */
export declare function MessageGroup(props: MessageGroupProps): ReactNode;
```

- Axes. Side: `end`. Density: `compact`. Status: `error`, `streaming`, one resolver, first
  match wins in that order. `indent` is an independent layout boolean. `streaming` sets the
  busy accessibility state on the typing line; `error` has none and rests on its words
  (DECISIONS.md section 3.10).
- Controlled and uncontrolled: nothing to control. The copy feedback is internal and resets
  itself.
- Callbacks: `onCopy(text, event)`. Every other action is a control the app puts in
  `footer`.
- Sizing: `Message` and `MessageGroup` are FILL. No measure axis: a thread's reading width is
  its layout parent's (a `Container` step, or the list that owns the rows).
- Not offered: `running` (a turn is not a unit of work; a tool call inside it is a
  `TraceLine`), `pending` (a queued send is text in `description`), a size axis, a colour.
- Text types: `author`, `meta` and `description` are strings, not nodes, as `MediaObject`'s
  text props are (`src/molecules/media-objects/media-objects.shared.tsx:111`): the row truncates them,
  names the typing line with `description` and announces it with `error`.
- Names: `accessibilityLabel` names the row or the group as a `role="group"`, the
  `BadgeGroup` practice (`src/atoms/badge/badge.shared.tsx:542-543`). `label` is the kit's
  word for a list or a transcript (`Feed`, `src/molecules/feeds/feeds.shared.tsx:119`), which
  a row and a run are not.

```tsx
// A run from one person, then the reader's reply.
<Column cozy>
  <MessageGroup accessibilityLabel="Oliver">
    <Message indent author="Oliver" meta="10:41">
      <Bubble>I pushed the fix.</Bubble>
    </Message>
    <Message avatar={<Avatar small name="Oliver Grant" />} description="Read">
      <Bubble>Can you review it today?</Bubble>
    </Message>
  </MessageGroup>
  <Message end accessibilityLabel="You said" description="Delivered">
    <Bubble>Yes, after lunch.</Bubble>
  </Message>
</Column>

// An assistant reply with actions, and the next reply on its way.
<Column cozy>
  <Message avatar={<Avatar small name="Assistant" />} author="Assistant" meta="Claude" copyValue={reply} footer={rating}>
    <Markdown>{reply}</Markdown>
  </Message>
  <Message avatar={<Avatar small name="Assistant" />} streaming description="Assistant is thinking…" />
</Column>

// A failed send.
<Message end error description="Not delivered" footer={<Button small ghost onPress={retry}>Retry</Button>}>
  <Bubble destructive>Deploy the preview</Bubble>
</Message>
```

## 5. Anatomy and look

Anatomy parts, in the order the docs spec lists them: `Row` (the root), `Avatar` (the
gutter or the inline slot), `Header` (the author and meta line), `Body` (the children),
`Description` (the status line, with the typing dots when `streaming`), `Footer` (the slot).

The hand-off has no `message` component. It draws turns inside `chat`
(`tools/v4/handoff/cv-kit-data.js:60`), so this row is drawn from the hand-off's chat
vocabulary and declared as a repository component (section 8), with no reference
presentation, as FlowEditor is.

Structure: the root row holds the gutter (when there is an avatar or `indent`, and not
`compact`) and the content column. The column holds, in order, the header, the children,
the status line and the footer. The status line is the typing line while `streaming` (with
`description`, or "Responding…", as its label, so the description is not drawn twice), the
destructive description with `error` (which wins), and the plain description otherwise.

The December 5 visual hand-off supersedes the original Chat-derived geometry. The measured reference is `briefs/shadcn/measured/message.md`. A live Chromium check of the first four rows also identified the avatar's footer offset.

| Piece | Implemented geometry | Reference |
|---|---|---|
| Row | FILL, logical row or row-reverse, 8 px gap | Explore UI preview |
| Avatar gutter | 32 px wide, bottom-aligned. A footer reserves another 32 px below the picture. The docs use the kit's existing 32 px account avatar. | 32 × 32 message-avatar, aligned to the end, translated up 32 px in the receipt row |
| Content | Fills remaining width, parts 10 px apart. Children stretch at start or align at end. | 344 px content in the 384 px avatar row |
| Header and receipt | 12/16 medium, 12 px horizontal insets | Header and footer preview |
| Body string | Selectable 14/20 foreground text | Message root text. Bubbles keep their own 14/22.75 body |
| Footer | Wrapping actions, 8 px gap | Actions preview |
| Typing line | 14/20 muted caption, 8 px gap. The existing three dots and their motion are preserved. | Marker 14/20 plus the existing Chat typing signal |
| Run | Rows 8 px apart | Group preview |

The plain layout paints no surface and declares no corner role. Every text style clears the body floor. The space and text metrics of the public row differ from Chat's private row. Phase 08 must keep Chat's own layout metrics where it adopts this component.

Skins. Neither platform ships a conversation row control, so the iOS and Android skins alias
the web skin (design-language rule 4), and its `PLATFORM-REFERENCES.md` row is `Shared`. The
row composes one kit control, the Copy `Button`, taken as a part: `createMessage(skin, parts)`
with `parts.Button`, each platform entry injecting its own Button build (DECISIONS.md section
6), as Chat takes its Button (`src/organisms/chat/chat.shared.tsx:209-220`). An entry that
injects a platform part is a divergent build, so `Message` is registered in
`docs/src/core/platform-skins.ts` (imports at `docs/src/core/platform-skins.ts:112-113` show
the form). The controls in its slots (an `Avatar`, a `Button`, a `Popover`) keep their own
platform builds because the app imports them.

Solid and glass. The row paints nothing in either mode: it is a layout wrapper and inherits
its surroundings (DECISIONS.md section 8). Its materials role is `inherited`. A `Bubble`
inside owns its own pane.

## 6. Behaviour

State machine. Status is resolved by `statusOf(props)`: `error`, then `streaming`, then none.
The only machine is the Copy action's, and it is phase 02's `useCopy(owner)`, which returns
`{ state, copy(text, handled) }` with `state` one of `"idle"`, `"copied"` and `"failed"` (its
sections 3 and 6, "Copy feedback"): idle, then copied at once on a press when a clipboard
backend exists or `onCopy` is given, then idle after `COPY_FEEDBACK_MS` (2000 ms); failed for
the same 2000 ms when the backend refuses and no `onCopy` took the text, or when there is
neither; a press during feedback writes again and
restarts the window; unmount clears the timer. The row calls `onCopy(copyValue, event)` first
and then the hook's `copy(copyValue, handled)` with `handled` true when `onCopy` was given.
While the row is `streaming` the button is disabled. The hook announces "Copied" and "Copy
failed" (`COPY_WORDS`), which iOS and Android speak; on the web the announcement call is empty
and the result is carried by the button's name (phase 02, section 6 and section 12 item 14).
The button's visible label changes with them on every platform, so the state is in the words.

Side.

- `Message` provides its side through a context kept in the style layer, in a new file
  `src/style/message-side.tsx` this phase will add: a provider and `useMessageSide()`, which
  returns `true`, `false`, or `undefined` outside a row. It lives there because an atom
  (`Bubble`) cannot import a molecule, and later molecules (phase 23) read it too. It is not
  exported from the package.
- This phase changes the one line in `Bubble`'s shell that resolves the side to
  `useMessageSide() ?? !!props.end`. Inside a row the row wins, as on shadcn.io; outside one
  the bubble's own `end` decides.
- Right to left. `row-reverse`, `justifyContent`, `alignItems` and the logical keys all
  follow the writing direction on the three platforms, so the reader's side is the left in a
  right-to-left layout with no `isRTL()` read.

Layout for children. The content column publishes its layout axis (`LayoutAxisProvider` with
`columnAxis`, stretching on the start side and not stretching with `end`,
`src/style/sizing.ts:79-103`), so a HUG child keeps its width and sits on the sender's side.
The footer publishes `ROW_AXIS` (`src/style/sizing.ts:103`).

Streaming.

- `streaming` draws the typing line. The app sets it while the sender writes and clears it
  when the reply is complete; a row may carry `streaming` with no children, which is the "is
  typing" row under a thread.
- Children that grow re-flow the row. Nothing animates and the row announces no text: the
  list that owns the rows (phase 03, or Chat) decides how new content is announced.
- `error` wins over `streaming`: the dots stop and the description is the failure.

Keyboard map. The row and the group are not stops and add no keys:

| Key | On | Effect |
|---|---|---|
| Tab, Shift+Tab | the row | passes through to the controls in `avatar`, the children, the Copy action and `footer`, in that order |
| Enter, Space | the Copy action | copies; the kit Button's own keys (`tools/v4/handoff/cv-kit.js:101`) |
| any other key | the row | none; each control keeps its own keys |

Focus. The row never takes or moves focus, and focus stays on the Copy button through its
feedback. With `end` the visual order of the avatar and the content reverses but the tab
order stays avatar, body, footer.

Roles, labels and live regions, the same on web, iOS and Android:

| Node | Role and name |
|---|---|
| Row, no `accessibilityLabel` | none. The visible `author` text is how the sender is heard |
| Row with `accessibilityLabel` | `role="group"` with the label on `accessibilityLabel` and `aria-label` (the practice at `src/atoms/badge/badge.shared.tsx:566-573`) |
| `MessageGroup` with `accessibilityLabel` | the same group role and name; unnamed, a plain column |
| Author, meta, description | text |
| Description with `error` | a polite live region (`accessibilityLiveRegion="polite"`), as Chat's failure line is (`src/organisms/chat/chat.shared.tsx:494`) |
| Typing line (`streaming`) | a busy `progressbar` named by the label, its dots hidden from assistive technology, exactly Chat's `Thinking` (`src/organisms/chat/chat.shared.tsx:239-241`) |
| Copy action | the kit `Button`: a button named by its visible word (Copy, Copied, Copy failed), disabled while `streaming`; the announcement is the hook's |
| Avatar slot | whatever the `Avatar` says. Pass it a `name`; when the row has no `author` and no label, that name is the only place the sender is heard |

The docs page gives the rule in one sentence: show `author`, or pass `accessibilityLabel`
on the row or once on the group. The row is not a list item; the list owner
(`MessageScrollerItem`, or Chat's row wrapper) carries that role.

Pointer and touch: the row has no pointer behaviour. No overlay is involved, so there is no
phone presentation; at phone widths the row is unchanged and `compact` is the app's choice.

## 7. Motion

One loop: the typing dots.

- Machinery: one `createLoopChannel` per typing line (`src/style/loop.tsx:98`) and three
  `LoopView`s (`src/style/loop.tsx:432`) with an opacity track. The channel plays from an
  effect and stops on unmount. No React state changes per frame.
- Numbers, moved unchanged from `src/organisms/chat/chat.shared.tsx:232-242` into one table
  `TYPING` in the message style module: period 1200 ms; opacity 0.35, 1, 0.35, 0.35 at
  phases 0, 0.25, 0.5, 1; each dot offset by a sixth of the period; parked at phase 0.4
  under Reduce Motion.
- Reduce Motion (`useReducedMotion`, `src/style/motion.ts:183`): the channel parks, the dots
  hold still, and the busy state and the label stay.
- Known difference from the hand-off, carried from Chat and not changed here: the hand-off
  staggers the dots by 150 ms and lifts them 2 px (`tools/v4/handoff/cv-kit-code3.js:134`;
  `briefs/kit-parts.md` section 5.3), the kit staggers by 200 ms with no lift. DECISIONS.md
  section 4.7 gives that to phase 08, which now changes one table.

Tuning harness. The loop is moved, not tuned: no number changes. Under DECISIONS.md section 7
a loop moved unchanged keeps its table beside its skin (`TYPING` in `message.styles.ts`) and
does not enter the harness: this phase writes no reference card, no harness route, no
`.tuning-harness.json` entry and no evidence row. The open difference above against the
hand-off's `dots` keyframe leads this phase's report instead, and no match is claimed. The
obligation starts in the phase that changes a number. Phase 08 changes them (DECISIONS.md
section 12, item 6; its section 7), so it moves `TYPING` into a file of its own in this directory
(`message.motion.ts`, the form of `src/molecules/trace/trace.motion.ts`) and lists that file
in `sources` (its section 8, step 8); the style module is never listed.

## 8. Work breakdown

1. Side context. Create `src/style/message-side.tsx`: `MessageSideProvider({ end, children })`
   and `useMessageSide(): boolean | undefined`. Import it by path, as
   `src/style/anatomy.tsx` and `src/style/hover.tsx` are; do not add it to
   `src/style/index.ts` or the public entry.
2. Styles. Create `src/molecules/message/message.styles.ts` with:
   - `MessageSkin`: `row(end)`, `gutter`, `content(end)`, `header(end)`, `author(tokens)`,
     `meta(tokens)`, `body(tokens)`, `description(tokens, error)`, `footer(end)`,
     `typing` (`row`, `label(tokens)`, `dots`, `dot(tokens)`), every value from the table
     in section 5.
   - `TYPING = { period: 1200, inputRange: [0, 0.25, 0.5, 1], outputRange: [0.35, 1, 0.35, 0.35], offset: 1 / 6, parked: 0.4 }`.
   - `GROUP_GAP = 6`.
   - `webSkin`, then `iosSkin` and `androidSkin` as aliases of it.
3. Typing line. Create `src/molecules/message/typing-line.tsx`, internal:
   `TypingLine({ skin, label, icon, labelStyle })`, the body of Chat's `Thinking` reading
   `TYPING`. `icon` and `labelStyle` exist for phase 08 (the thread's `pendingIcon` and the
   terminal layout's text style).
4. Shell. Create `src/molecules/message/message.shared.tsx` with `MessageProps`,
   `MessageGroupProps`, `MessageParts` (`{ Button }`), the exported resolver
   `statusOf(p: MessageProps)`, `createMessage(skin, parts)` and `MessageGroup` (declared and
   documented here, as `BadgeGroup` is). The root uses `useFillStyle("Message")`; the tree
   follows section 5 inside `MessageSideProvider`; string children render in the kit `Text`
   with `skin.body`; anatomy parts are taken with `useAnatomyPart` before an `AnatomyScope`.
   The Copy action is a small inner component that calls `useCopy("Message")` from the
   clipboard module phase 02 will have created (`src/style/clipboard.ts`), so the hook only
   mounts when `copyValue` is given.
5. Entries. Create `src/molecules/message/message.tsx` (`export const Message = createMessage(webSkin, { Button })`
   with the web Button, the JSDoc summary, `export { MessageGroup }`, the two prop types).
   Then add `src/molecules/message/message.ios.tsx` with `iosSkin` and the Button imported
   by its literal `button.ios.js` path,
   and add `src/molecules/message/message.android.tsx` with `androidSkin` and `button.android.js`.
6. Barrel. In `src/molecules/index.ts` add `export * from "./message/message.js";`.
7. Bubble. In the shell phase 04 will have created, `src/atoms/bubble/bubble.shared.tsx`,
   change the side line to `const onEnd = useMessageSide() ?? !!props.end;` and say so in
   `BubbleProps.end`'s JSDoc (it already does). Add the matching sentence to the Bubble
   docs page.
8. Docs page. Write `src/molecules/message/message.md` (outline below).
9. Docs registration.
   - `docs/src/core/data/components.ts`: add `{ slug: "message", name: "Message", category: "Molecules" }`
     directly after phase 04's `bubble` row and before the `flow-editor` row
     (`docs/src/core/data/components.ts:11`), the order DECISIONS.md section 9 requires.
   - `docs/src/data/nav.config.json`: add `{ "slug": "message", "label": "Message", "icon": "message-circle" }`
     after the `bubble` entry.
   - `docs/src/core/live-scope.ts`: add the import and the scope entries for `Message` and
     `MessageGroup`.
   - `docs/src/core/platform-skins.ts`: `Message` injects the platform `Button`, so it is a
     divergent build; add the literal `message.ios.js` and `message.android.js` imports of
     `Message` beside the others (`:1-6`) and `Message: MessageIOS` and
     `Message: MessageAndroid` to the `ios` (`:132`) and `android` (`:152`) tables. Do not
     register `MessageGroup`, which the entries re-export from the shared module. Then run
     `bun run --cwd docs check:skins`.
10. Repository declaration, in `tools/v4/repository-components.ts`:
    - In `REPOSITORY_COMPONENTS`, directly after phase 04's `bubble` entry and before the
      `"flow-editor"` entry, declare
      `message: { section: "Surfaces & data", after: "bubble", props: "MessageProps", tier: "molecule", spec: { k: "author=Assistant;meta=Claude;children=Yes. Set one hue and every token follows.;description=10:42;avatar^=sparkles;footer^=copy;end?;compact?;indent?;streaming?;error?", an: ["Row", "Avatar", "Header", "Body", "Description", "Footer"], kb: "none", w: "fill" } },`.
      `kb: "none"` is the hand-off's empty pattern (`tools/v4/handoff/cv-kit.js:119`), so no
      `REPOSITORY_KEYBOARD` row is added.
    - In the `c-conversation` entry of `REPOSITORY_CARDS`, append `"message"` to `links` and
      `"Message"` to `groupNames`.
    - In `ConversationCard` in `docs/src/sections/data.tsx`, add `Message` to the kit import
      and wrap each row's phase 04 `Bubble` in a `Message`: `end` on the anchored rows (the
      bubble then needs no `end` of its own), and an `author` with an `Avatar small` on the
      reply rows.
11. Platform reference. Add the row
    `| message | Shared | Built | (none: iOS has no conversation row control; the Messages thread is an app composition) | (none: Material 3 has no message row component) | [message (Web)](https://www.shadcn.io/ui/message) (shadcn.io Message: one conversation turn on its sender's side, with an avatar, an author line, the body and a footer for actions) |`
    to `PLATFORM-REFERENCES.md`, beside the chat row. `Shared`: the platform `Button` it injects
    is a part, whose look its own row records.
12. Public API. In `tools/api/manifest.ts` add `Message` and `MessageGroup` as
    `{ kind: "component", docs: "components/message" }` and `MessageProps` and
    `MessageGroupProps` as `{ kind: "type", docs: "components/message" }`.
13. Materials. In `tools/materials/manifest.ts` add `Message` and `MessageGroup` in the
    BadgeGroup form (`tools/materials/manifest.ts:17`), for example
    `{"name": "Message", "tier": "molecules", "family": "message", "docsRoute": "components/message", "roles": ["inherited"], "target": "I conversation row layout; a Bubble inside owns its static pane", "unpaintedVariants": "No independent pane; text, the avatar slot and the typing dots stay ink", "verification": ["inherited-composition", "semantic-state"]}`,
    and the same for `MessageGroup` with its own name.
14. Interactions. In `tools/interactions/registry.ts` add `"message"` to `inventory` and the
    evidence row to add: `{ id: "message-status", components: ["message"], layer: "unit-web", file: "test/message.test.tsx", test: "a streaming row is a busy progressbar named by its text and an error row announces its description" }`,
    and a second row to add, `message-copy`, on the same file for the test "a Copy action writes its text once, reads Copied, and returns to Copy".
    In `e2e/support/state-recipes.ts` add
    `message: { disabled: disabled("typing", byRole("button", "Copy"), { how: "the Typing example's streaming row, whose Copy action is disabled until the reply is complete" }) }`.
    A `static` entry (the `view` form, `e2e/support/state-recipes.ts:2040`) would fail: a press
    handed to the kit Button is the Button's own signal, but `disabled` handed to another kit
    component is a disabled state of the component that hands it
    (`tools/audit/interaction-signals.ts:36-46`, AlertDialog's confirm Button is the
    precedent, `e2e/support/state-recipes.ts:2302`). The Typing example therefore carries
    `copyValue` on its streaming row (docs outline below).
15. Audit plan. In `tools/audit/plan-specifics.ts` add
    `{ slug: "message", families: ["data-display"], native: "DF / DF (neither platform ships a conversation row control; the platform Button part stays)", specifics: ["the side reaches a Bubble through context", "a sender is heard through `author` or a named group", "`indent` keeps a run aligned", "the typing line holds still under Reduce Motion", "RTL mirrors the row"] }`.
16. Axes. In `tools/axes/registry.ts` import `statusOf as messageStatus` and add
    `subject({ id: "Message.status", components: ["Message"], pages: ["message"], resolver: "src/molecules/message/message.shared.tsx#statusOf", members: ["error", "streaming"], resolve: messageStatus })`.
17. Type roles. In `tools/tokens/type-roles.ts` add
    `"src/molecules/message/message.styles.ts": { "webSkin.author": "small", "webSkin.meta": "small", "webSkin.description": "small" }`.
    No entry in `tools/tokens/shape-roles.ts`.
18. Tests. Write `test/message.test.tsx` (section 10); add the side case to
    `test/bubble.test.tsx`; add `Message` and `MessageGroup` rows to `CASES` in
    `test/skins-smoke.test.tsx` (`{ name: "Message", dir: "molecules/message", file: "message", props: { author: "Oliver", description: "Read", copyValue: "Hello" }, children: "Hello" }`, so the injected Button mounts);
    add a `Message` case to `test/anatomy-parts-data.test.tsx`.
19. Generators, in this order: `bun run v4:specs`, `bun tools/v4/derive-showcase.ts`,
    `bun run docs:gen`, `bun run agent-docs:gen`, `bun run axes:record`,
    `bun run check:api --write-snapshot`. `bun run designmd:gen` is not needed: no shape
    role changes.
20. Size. Build and read the three gzip totals before and after; raise `JS_MAX_GZIP`
    (`scripts/check-size.ts:153`) in the same commit only if the ceiling is crossed.
21. Changeset. Add `.changeset/message.md`:

```md
---
"@nannier/canvas": minor
---

Add Message and MessageGroup, a new public molecule: one conversation turn laid out on its sender's side, with an avatar slot, an author line, a status line, a Copy action, a footer for other actions and a typing indicator. A Bubble inside a Message follows the row's side. Minor justification: two new public components (Message, MessageGroup) with their types (MessageProps, MessageGroupProps), which Chat is rebuilt on.
```

The docs page, `message.md`:

- Title `# Message`; lead: "One conversation turn laid out on its sender's side: a picture,
  a name, the body, and a line for time and actions."
- Usage: a reply row with an `Avatar small` and an author, and an `end` row, each holding a
  `Bubble`, in a `Column cozy`.
- Variants, one fence each: Sides; Markdown reply (a `Markdown` child with `footer`
  Buttons); Group (`MessageGroup` with `indent` and one avatar); Compact; Status line
  (`description` with Read and Delivered); Failed send (`error`, a `destructive` Bubble and
  a Retry Button); Typing (`streaming` with and without `description`, the first also with
  `copyValue`, so its Copy action shows disabled); Actions (`copyValue`,
  a Good and Bad pair of selectable `Chip`s held by `Stateful`, Retry). No Attachments
  variant here: `Attachment` is phase 06's, which lands after this one and adds it.
- Do and Don't: set `end` on the row, not on each bubble; pass `author` or
  `accessibilityLabel` so the sender is heard; use `indent`, not an empty avatar or a
  margin; pass the name as `author`, not a `Typography` beside the row.
- The page names no mobile platform, so it needs no `only` blocks.

## 9. Chat integration

`ChatMessage` rows are drawn with `Message` from phase 08 on, and both of Chat's typing
lines become the shared `TypingLine`. Nothing in Chat changes in this phase. What phase 08
must do for the row, with no visible change, in the default and `assistant` layouts (the
terminal layout keeps its own row and uses neither part):

1. Keep the outer row. `SpokenRow` keeps its `View` with `testID`, the FILL style and
   today's side style (`userRow`, `assistantRow`, `assistantUserRow` or
   `assistantAssistantRow`, `src/organisms/chat/chat.shared.tsx:476`). That node keeps Chat's
   caps and insets for the whole turn. It takes `LIST_ITEM` only when `ChatMessage` renders
   alone, as Argus renders it (`ProjectClarificationDialog.tsx:146` and
   `ProjectPlanView.tsx:81` in the Argus app): inside the thread the `MessageScrollerItem`
   around it is the list item (phase 03, section 9, step 4).
2. Inside it render `<Message compact end={user}>` with `author={author}` and
   `meta={message.provider}` only when `identified` is true
   (`src/organisms/chat/chat.shared.tsx:473-474`), and `avatar` as the existing
   `AnatomyPart` around `message.providerIcon`
   (`src/organisms/chat/chat.shared.tsx:479`). `compact` reproduces the identity line: the
   icon, the author and the provider in one wrapping row 6 apart, in the same two text
   styles. `Message` is a divergent build (it injects the platform `Button`, section 5), so
   Chat takes it as a part: add `Message` to `ChatParts`
   (`src/organisms/chat/chat.shared.tsx:209-220`) with the web build as the default (`:222`),
   and pass each platform's build from the three entries by its literal path, as they pass
   `Button` (`src/organisms/chat/chat.ios.tsx:5`, `:18`).
3. Pass one child: Chat's own content column. It is today's `View` at
   `src/organisms/chat/chat.shared.tsx:477` without the identity line, holding lines 483 to
   495 in today's order, with `messageContent` and `userContent` unchanged. On a reply row
   give it `alignSelf: "flex-start"`, or `alignSelf: "stretch"` where `questionContent`
   applies today. It must stay content-sized because painted children (the notice callout, a
   Markdown code block or table) are as wide as the widest sibling today; placed directly in
   the row's definite column they would stretch.
4. The bubble inside is phase 04's private bubble with no percentage padding (phase 04
   section 9). It reads `end` from the side context.
5. Replace `Thinking` at `src/organisms/chat/chat.shared.tsx:493` and
   `src/organisms/chat/chat.shared.tsx:568` with `TypingLine`, passing `Message`'s web skin
   (the platform skins alias it, section 5), the label, the `pendingIcon`, and the terminal
   text style where `terminal` is set. Delete `Thinking` and the `thinking`,
   `thinkingLabel`, `dots` and `dot` styles (`src/organisms/chat/chat.styles.ts:94-98`),
   whose only reader it is, and point `test/chat-look.test.ts:86-90` at the typing skin (the
   same numbers). The role, the name and the busy state do not change, so
   `test/chat.test.tsx:99-105` passes untouched.
6. Do not use `Message`'s own `streaming`, `error`, `description`, `footer` or `copyValue` in
   Chat (Chat has no copy action today, and adding one is a visible change). Chat's
   lines after the body differ per layout (two muted lines in the `assistant` layout, a
   callout in the default one), so they stay Chat's children in today's order.
7. `Message` sits inside Chat's `AnatomyScope` (`src/organisms/chat/chat.shared.tsx:640`),
   so its parts register nothing and `test/anatomy-parts-data.test.tsx:52-58` keeps its
   list.
8. Nothing public moves: `ChatMessageData`, `ChatMessageProps`, `ASSISTANT_COLUMN_MAX` and
   `ASSISTANT_GUTTER` stay, and the count and order of list items stay.
9. Check by capture, before and after, on the three platforms in solid and glass: a user
   turn with attachments; a reply with a notice; a named reply whose author line is wider
   than its body (the identity line no longer widens Chat's content column, so a painted
   child under a very short reply is the one place a width could differ); a streaming reply;
   a failed reply; a turn with actions; a turn with questions.

A row from a later phase reaches a thread through `body` (DECISIONS.md section 4.7). It
renders inside Chat's content column of step 3, directly under `content` and outside the
bubble, never as a slot of `Message`. A content-sized column collapses a FILL child to its
own content (the layout `src/style/sizing.ts:236-241` names), and most later parts are FILL,
so phase 08 gives a row that carries `body` the stretching column of step 3
(`alignSelf: "stretch"`, as a question row has).

## 10. Tests and verification

`test/message.test.tsx` (import from `src/molecules/message/message.tsx`, render inside
`ThemeProvider`):

- side: the row is `row` by default and `row-reverse` with `end`; the header, the
  description and the footer are justified to the same side; the content column stretches on
  the start side and aligns to the end with `end`.
- side context: a `Bubble` in `<Message end>` aligns to the end with no `end` of its own; a
  `Bubble end` in a start row follows the row; a `Bubble` outside any row keeps its own prop.
- avatar: with `avatar` the gutter is 28 wide and 10 from the content; without it there is
  no gutter; `indent` keeps the gutter empty; with `compact` the avatar is in the header and
  `indent` does nothing.
- text: `author` and `meta` render in the header in their styles; string children render in
  one selectable body text; `description` renders under the body.
- status: `statusOf` returns `error` when both are passed; `error` gives the description the
  destructive ink and a polite live region; `streaming` renders a `progressbar` with
  `aria-busy`, named by `description`, or by "Responding…" without one, with three dots
  hidden from assistive technology; a `streaming` row with no children renders only the
  typing line.
- reduced motion: with Reduce Motion on, the channel is parked and never played.
- naming: with no label the row has no role; `accessibilityLabel` makes it a `group` with
  that name; the same for `MessageGroup`; the row is never a list item.
- copy: with no `copyValue` there is no Copy button and the hook is not mounted; with it a
  button named "Copy" leads the footer; a press calls `onCopy` once with the text and the
  event, then the label reads "Copied" and returns to "Copy" after 2000 ms on fake timers;
  with no backend and no `onCopy` it reads "Copy failed"; while `streaming` it is disabled; it
  is rendered through the injected `Button` part.
- layout axis: a `Button` child of a start row does not stretch to the row's width; a
  `Button` in `footer` keeps its width.
- group: rows are 6 apart; the group changes no row's side.
- material: neither solid nor glass mounts a pane for the row, glass checked under
  `frostInPageSurfaces()` (`test/fixtures/material-platform.ts:36`) so the in-page web
  fallback does not hide one.
- evidence titles: the status and copy cases are `it`s titled exactly as the two interaction
  rows of section 8 step 14 name them ("a streaming row is a busy progressbar named by its
  text and an error row announces its description"; "a Copy action writes its text once,
  reads Copied, and returns to Copy"), which `tools/interactions/check.ts:54` looks up.
- skins: `iosSkin` and `androidSkin` are the web skin.

Focused commands (`briefs/kit-conventions.md` section 16.1):

```bash
bun test ./test/message.test.tsx ./test/bubble.test.tsx ./test/chat.test.tsx
bun test ./test/skins-smoke.test.tsx ./test/anatomy-parts-data.test.tsx ./test/axes.test.ts
bun test ./test/design-rules-shells.test.ts ./test/design-rules-source.test.ts ./test/design-rules-type-floors.test.ts
bun test ./test/platform-references.test.ts ./test/native-roles.test.ts ./test/touch-target-coverage.test.ts
bun test ./tools/audit/state-recipes.test.ts ./tools/audit/checklists.test.ts ./tools/docgen/doc-structure.test.ts
bun test ./test/docs-showcase.test.ts ./test/detail-specs.test.ts ./test/detail-presentation.test.ts ./test/docs-library.test.ts ./test/docs-rooms.test.ts ./test/docs-navigation.test.ts
bun run check:api && bun run check:materials && bun run check:interactions && bun run v4:specs:check
bun run check:docs-components
bun run --cwd docs check:skins && bun run --cwd docs check:nav
bun run typecheck
```

Once per phase: `bun run docs:gen:check`, `bun run agent-docs:gen:check`, and
`bun run --cwd docs typecheck` (`bun run typecheck` covers the kit, `tools/axes` and
`tools/tokens`, not `docs/src/sections/data.tsx`, the live scope or the three-up registry).

Visual matrix, at `components/message` and on the `c-conversation` card of the Data page:

- web, iOS and Android; light and dark; solid and glass.
- widths: 1440, 768, 390, and a 320 wide container.
- both sides; default and `compact`; a run with `indent` (the bodies line up to the pixel);
  a long Markdown reply with a table and a code block filling the turn; `streaming` with and
  without text, watched for a full cycle and with Reduce Motion on; `error`.
- a right-to-left layout on the web and on one native platform.
- VoiceOver and TalkBack: a row with `author` reads the name then the body; a row with only
  `accessibilityLabel` and a group with one are announced with their name (section 12, item
  1); the typing line reads its label once.

The report ends with the Preview block for `components/message`, and leads with the open
motion difference of section 7.

## 11. Acceptance criteria

- [x] `Message` and `MessageGroup` are exported with their prop types; the side context and
      the typing line are not public.
- [x] No string enum, no `style` restyling, no width prop. Side is `end`, density is
      `compact`, status is `error` then `streaming`, registered in the axes registry.
- [x] The author, the meta text and the description are text props the row draws; no
      `Typography` is composed beside it in any example.
- [x] A `Bubble` inside a row takes the row's side from context; the change in `Bubble` is
      one line.
- [x] `indent` lines up the bodies of a run with the row that shows the avatar.
- [ ] A FILL child (a `Bubble`, `Markdown`, a `CodeBlock`) resolves inside the row on the
      three platforms; the row sets no width and no cap.
- [x] `streaming` is the same busy `progressbar` Chat renders today and holds still under
      Reduce Motion; `error` announces its description politely.
- [ ] A sender is heard through `author`, or through a named row or group.
- [x] `copyValue` adds a Copy action on phase 02's `useCopy`, with the two second feedback in
      its visible word, `onCopy` first, and the platform's own Button on iOS and Android.
- [ ] iOS and Android render the web skin; the three entries exist and inject their Button;
      `Message` is in the platform-skins registry; the `PLATFORM-REFERENCES.md` row is
      `Shared`; neither mode mounts a material node for the row.
- [x] A right-to-left layout mirrors the row with no `isRTL()` read in the component.
- [x] The docs page, the detail spec, the showcase card link and demo, and every registry in
      section 8 are in place; the generators were run in order.
- [ ] The focused commands pass, `test/chat.test.tsx` included. The visual matrix was looked
      at. The report leads with the open motion difference, and no tuning evidence row is
      written because no number changed. The changeset is a minor naming
      only `@nannier/canvas`.

## 12. Risks and open questions

1. Whether a named group is announced on native. The kit names containers with
   `role="group"` and a label, and this plan uses that for a turn with no visible author.
   What VoiceOver and TalkBack do with a labelled container that is not itself an
   accessibility element was not verified. Recommended: ship the group, test it on both
   devices in this phase, and if one platform stays silent add a small internal text node
   that is clipped from sight and kept in the accessibility tree, for that case only. The
   kit has no such helper today, so that would be a new internal piece, not a public one.
2. The typing line's role. shadcn.io uses a polite status; Chat uses a busy `progressbar`
   and tests pin it. Recommended: keep `progressbar`, so phase 08 changes no announcement.
   Moving every "is working" line to a status role would be one decision for the whole
   family, owned by phase 01's running treatment.
3. The DECISIONS.md section 4.4 sketch puts the reader's row and the assistant's row in one
   `MessageGroup`. The facts and this plan make a group one sender's run. Recommended:
   correct the sketch to two siblings in a column, as the first example in section 4 does.
4. `description` and `footer` split shadcn.io's one footer in two. Text (time, receipt,
   failure) is a prop the row owns; controls are a slot. Recommended: keep the split; it is
   the kit's label-anatomy rule.
5. `indent` as the word for "keep the gutter". `Row` and `Column` already use `indent` for
   a leading inset (`src/atoms/layout/layout.shared.tsx:203`). Recommended: keep it; the
   alternative `inset` already means three other things in the kit.
6. `compact` moves the avatar onto the author line. That is more than tighter spacing, but
   it is exactly the density Chat draws and phase 08 needs. Recommended: keep it on the
   density axis and say so in the JSDoc.
7. The fallback label "Responding…" is English in the kit, as Chat's is today
   (`src/organisms/chat/chat.shared.tsx:493`). Recommended: keep it and tell apps to pass
   `description` for their own language.
8. The typing dots differ from the hand-off (200 ms stagger, no lift). Recommended: carry
   them unchanged here and let phase 08 match the hand-off in the one table, as
   DECISIONS.md section 12 item 6 recommends. Until a number changes the table stays in the
   style module and outside the tuning harness (section 7; DECISIONS.md section 7).
9. The row owns a Copy action, which shadcn.io's Message does not: there it is a demo. The
   reason is phase 02's decision to export no public copy control, so without `copyValue` no
   example and no app could show Copy with the kit's feedback. It adds a build dependency on
   phase 02, which DECISIONS.md section 2 now lists (`02, 04`). Recommended: keep `copyValue`
   and `onCopy`; `copyValue` is the name `CodeBlock` and `DescriptionList` use (section 3),
   and DECISIONS.md sections 3.5 and 4.4 record it. If the owner would
   rather keep the row free of actions, the alternative is a public copy Button in phase 02,
   which that phase argues against.
9a. The Copy button shows its word (Copy, Copied, Copy failed) beside the glyph, not an
   icon alone with a tooltip as the shadcn.io demo does. Recommended: keep the word. It puts
   the state in text (DECISIONS.md section 3.10) and needs no tooltip on touch.
9b. `useCopy`'s exact signature is phase 02's: `useCopy(owner)` returning
   `{ state, copy(text, handled) }`, with `state` one of `"idle"`, `"copied"` and `"failed"`,
   beside `COPY_FEEDBACK_MS` and `COPY_WORDS` in `src/style/clipboard.ts` (its section 3). This
   phase adds nothing to that module and keeps no timer, word or announcement of its own.
   Phase 02 lands first, so the signature is the one its section 3 states (its line that
   declares `useCopy(owner)`); nothing public here depends on it.
10. The detail spec fills `avatar` and `footer` through icon knobs (`avatar^=sparkles`,
    `footer^=copy`). The hand-off uses an icon knob on a non-`icon` slot (Chip's `trailing^=`,
    `tools/v4/handoff/cv-kit-controls.js`), but these knobs were not run. Recommended: confirm
    with `bun run v4:specs` and the detail page; if they do not render, list only `Row`,
    `Header`, `Body` and `Description` in `an`.
11. Tier. Confirmed a molecule, as DECISIONS.md section 2 has it: it composes the kit
    `Button` and arranges atoms the app passes, like `MediaObject`.
12. Where the side context lives. `src/style/` keeps it reachable from an atom and from
    later molecules without an import cycle or a cross-tier import. The alternative, the
    bubble directory, would make phase 23 import from an atom's internals. Recommended:
    the style layer.
13. Phase 08's exactness. The identity line moves out of Chat's content-sized column, so it
    no longer widens that column. Only a painted child under a reply shorter than its own
    author line could change width. Recommended: accept it, check the capture named in
    section 9, and if it shows, let phase 08 keep the identity line inside Chat's column for
    that layout.
14. HUG children under Chat. Chat's action Buttons will read this row's layout axis instead
    of the app's ancestor. They share one height in a centered row, so nothing should move.
    Recommended: confirm in the phase 08 captures.
15. The state recipe's example key (`typing`) is inferred from the heading "Typing", as
    phase 04's `suggestedreplies` is. Recommended: read the key the generated example gets
    after `bun run docs:gen` and correct the recipe before running
    `tools/audit/state-recipes.test.ts`.
