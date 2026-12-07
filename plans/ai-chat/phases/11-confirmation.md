# Phase 11: Confirmation → Confirmation

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/confirmation |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/confirmation.md` |
| Kind | New kit component |
| Canvas exports | `Confirmation`; type `ConfirmationProps` |
| Tier and directory | `src/molecules/confirmation/` |
| Docs page | `components/confirmation`, new |
| Depends on | 10 (the answered question gives way to a `ToolCall` line: the page's "After the answer" example, the `c-agent-trace` scene and one test render the swap, and the two share a default glyph). The kit source of `Confirmation` imports neither `ToolCall` nor `TraceLine`. Filing only: its repository entry chains behind phase 10's `tool-call` entry |
| Unblocks | none |
| Size | M: a new shell with its own skin, a platform `Button` part, a content pane, focus on appearance and two sending states |
| New capability needed | none |

## 1. What the shadcn component does

Confirmation is the question an agent asks before a risky tool call runs: a bordered row with the call itself ("Run rm -rf dist?"), an optional description, and Deny and Approve buttons. It is for calls that delete, spend, send or cannot be undone; reads and searches run without asking. Once answered it gives way to the call's Tool line. shadcn.io ships it as a pattern: a composition of its Item and Button parts with no installable file and no props of its own.

Parts:

- `Item` (size `sm`, variant `outline`): the bordered row. A plain container with no role; the demo gives it the group role, named by its title through `aria-labelledby`.
- `ItemMedia` (variant `icon`): the leading icon slot (a terminal in the example), hidden from assistive technology.
- `ItemContent`: the text column holding the title and the description.
- `ItemTitle`: the call word for word ("Run {command}?"), taken from the tool's input.
- `ItemDescription`: one line on where it runs or what it touches ("The command runs in this project").
- `ItemActions`: the action area at the end of the row.
- `Button` Deny (size `sm`, variant `outline`): refuses the call. First in the tab order. Its click is the app's `onDeny`.
- `Button` Approve (size `sm`): approves the call. Its click is the app's `onApprove`.
- The demo's wrapper function `Confirmation`, with `command`, `onApprove` and `onDeny`.

States:

- Pending (approval requested): the row shows with Deny and Approve; nothing runs.
- Approved: the row is replaced by the Tool line, "Running" then "Ran".
- Denied: the row is replaced by the Tool line "Denied".
- Unanswered: the call stays approval requested. If the reader sends another message, the unanswered request from the earlier turn is dropped from the model's view.
- Stale (an earlier turn): the buttons should be hidden so a late click cannot answer a dropped call.

Behaviour rules:

- The row is rendered in the agent's message while the call waits, outside the Trace of steps, because it asks something of the reader and does not report work. Owner: the app (placement and the answer state).
- Approve and Deny call the app's handlers. With the AI SDK they call `addToolApprovalResponse({ id, approved, reason? })`, and the chat resends once every request is answered. Owner: the app.
- Which calls ask is configured on the server (`toolApproval`, per tool or as a function of the call's input; `needsApproval` on the tool is deprecated but works). Owner: the server.
- The part moves from approval requested to approval responded; on resend an approved call runs and ends in output or an error, and a denied call ends denied. Owner: the app and the server.
- An optional reason: a short text field that appears after Deny and whose text is sent with the denial. It stays optional so a quick Deny works. Owner: the app.
- Deny comes first on purpose, so a hurried Enter never runs a destructive call. The demo moves focus to Deny when the question appears.
- After an answer the question and the focused button are removed. The demo moves focus to Reset, where an app would focus its message input. Owner: the app.
- Never answered: nothing runs and the stream ends at the question.
- The title states exactly what will run, from the tool's input, not the model's paraphrase. Owner: the app.

Keyboard and accessibility:

- The demo gives the row the group role named by its title, so a screen reader reads "Run rm -rf dist?" before a button.
- Deny and Approve are native buttons. Tab goes to Deny, then Approve; Shift+Tab reverses or leaves the question.
- Enter or Space on a focused button gives that answer.
- Focus moves to Deny when the question appears, and to Reset or the message input after the answer, so focus is not lost.
- The icon is hidden.

Data it consumes: the tool part's `state`, `input` and `approval: { id, approved? }`; the argument of `addToolApprovalResponse`, `{ id, approved, reason? }`; the server's `toolApproval` map; the demo wrapper's `{ command, onApprove, onDeny }`.

Composed from: Item, Button, Trace (the resulting line), Tool, Message, Bubble. Dependencies: the Item and Button components, a lucide terminal glyph in the example, the AI SDK and zod in the examples only. Related components the page names: Alert Dialog, Questionnaire, Checkpoint, Alert, Action Bar, Suggestion.

AI Elements equivalent: `Confirmation`, an Alert with request, accepted and rejected slots, with `ConfirmationTitle`, `ConfirmationActions`, `ConfirmationAction`, `ConfirmationRequest`, `ConfirmationAccepted` and `ConfirmationRejected`, and `approval` and `state` props read through a context.

Unverified:

- The demo's exact focus-management code.
- How the reason text field is implemented.
- The install command, which sits behind sign-in.

## 2. What Canvas has today

Three kit components come close to this row. None is it.

**ActionPanel** (`tools/api/manifest.ts:224`): a title, a description and one action (`actionLabel`, `onAction`) with a `destructive` tone and an `inline` layout (`src/molecules/action-panels/action-panels.shared.tsx:54-83`). Its inline head is a wrapping row whose copy grows from a 220 basis so the action drops under it when the row is narrow (`src/molecules/action-panels/action-panels.shared.tsx:183`, `src/molecules/action-panels/action-panels.styles.ts:79-80`); hosted `children` join the panel under the copy and the action then closes it in a footer (`src/molecules/action-panels/action-panels.shared.tsx:196`). It is a content pane (`src/molecules/action-panels/action-panels.shared.tsx:202-204`) and takes the platform `Button` as a part (`src/molecules/action-panels/action-panels.shared.tsx:122-125`, `src/molecules/action-panels/action-panels.ios.tsx:3`). What it lacks: a second action, a leading icon, a group role and name on its root, and a way to reach a button to focus it.

**Alert** (`tools/api/manifest.ts:226`): a toned banner with an `action` object and an `actions` node (`src/molecules/alert/alert.shared.tsx:131`, `src/molecules/alert/alert.shared.tsx:151`). Its root is `role="alert"` with a live region (`src/molecules/alert/alert.shared.tsx:340-342`): it announces a status. A question that waits for an answer is not a status, the actions arrive as nodes the component cannot order, name or focus, and they sit under the body.

**MediaObject** with `bordered` (`tools/api/manifest.ts:267`): the closest look. An icon box, a title and a description beside a trailing `action` node, on a bordered content pane (`src/molecules/media-objects/media-objects.shared.tsx:109-151`; the pane at `src/molecules/media-objects/media-objects.shared.tsx:331`). Its metrics are the ones this row wants: the tile corner on a 1 px `border` hairline over the `card` fill, 12 by 14 in, a 12 gap, an icon box in the accent's soft wash (40 px at the emblem corner by default, 28 px at the small emblem corner with a 13 px glyph under `compact`), a 500 14/20 title and a 400 12/16 description in the subtle ink (`src/molecules/media-objects/media-objects.styles.ts:14-18`, `src/molecules/media-objects/media-objects.styles.ts:37-38`, `src/molecules/media-objects/media-objects.styles.ts:44-53`, `src/molecules/media-objects/media-objects.styles.ts:68-69`). What it lacks: the trailing action never wraps (`src/molecules/media-objects/media-objects.styles.ts:59`), so two buttons squeeze the title on a phone; its root takes no role or name; its `icon` is a node, not a glyph name (`src/molecules/media-objects/media-objects.shared.tsx:121`); and the actions are the app's nodes, so order, focus and the sending states would be rebuilt at every call site.

**Related pieces.**

- `AlertDialog` asks the same kind of question modally, with `confirmLabel` and `cancelLabel` as its built-in words (`src/molecules/alert-dialog/alert-dialog.shared.tsx:48-49`, defaults at `src/molecules/alert-dialog/alert-dialog.shared.tsx:133-134`). A question in a transcript must not block the thread: the reader may scroll, read on, or send another message instead of answering.
- Chat already puts app-owned choices under a message (`actions` on `ChatMessageData`, `src/organisms/chat/chat.shared.tsx:82-83`, reported through `onAction`, `src/organisms/chat/chat.shared.tsx:57`). They are buttons with no question, no description and no order rule, and they live inside Chat.
- `Button` gives every state the two actions need: `outline`, `destructive`, `small`, `loading`, `disabled` (`src/atoms/button/button.shared.tsx:124-129`, `src/atoms/button/button.shared.tsx:179-180`); the default intent is the primary action (`src/atoms/button/button.shared.tsx:75-76`); a loading button is disabled and busy (`src/atoms/button/button.shared.tsx:336`, `src/atoms/button/button.shared.tsx:342-343`); and it forwards its ref to the pressable node (`src/atoms/button/button.shared.tsx:242`). A small button is 32 high and reaches the 44 and 48 touch floors through hit slop (`src/atoms/button/button.styles.ts:262`, `src/atoms/button/button.styles.ts:547`, `src/atoms/button/button.styles.ts:581`).
- `focusInto(node)` moves DOM focus on the web without scrolling the page, and the screen reader's focus on iOS and Android a frame later (`src/style/accessibility-focus.ts:87-93`). Chat imports it by path (`src/organisms/chat/chat.shared.tsx:8`).
- A named group: `BadgeGroup` sets `role="group"` with the name as both `accessibilityLabel` and `aria-label` (`src/atoms/badge/badge.shared.tsx:571-573`). `GlassSurface` forwards exactly those two to its root (`src/style/glass-surface/glass-surface-props.ts:94`, `src/style/glass-surface/glass-surface-props.ts:101`).
- A glyph named by `IconName` is drawn by spreading the name onto `Icon` (`src/molecules/feeds/feeds.shared.tsx:288`); `wrench` exists (`src/atoms/icon/icon.glyphs.ts:2090`).
- `ChatComposer` can focus its input only at mount (`autoFocus`, `src/organisms/chat/chat.shared.tsx:155`); it exposes no handle to focus it later.

**Missing.** A non-modal question row that owns its two answers: their order, their names, their focus, their sending states and their wrap at phone widths.

## 3. Conversion decisions

| shadcn | Canvas |
|---|---|
| `Item` `size="sm"` `variant="outline"` | the `Confirmation` root: a bordered content pane with MediaObject's bordered metrics. One size; no size or variant prop |
| `Item` given `role="group"` with `aria-labelledby` | the root is `role="group"` named by `title`; `accessibilityLabel` overrides the name |
| `ItemMedia` `variant="icon"` | `icon?: IconName`, default `wrench`, in the 28 px icon box; `mark` for an app-owned logo. Hidden from assistive technology |
| `ItemContent` | the copy column, owned by the component |
| `ItemTitle` | `title: string`, required. It wraps and is never truncated |
| `ItemDescription` | `description?: string` |
| `ItemActions` | the actions cell, owned by the component: at the end of the row, under the copy when the row is narrow |
| `Button` Deny (`sm`, `outline`), `onClick` | the built-in first button, `Button outline small`, with `denyLabel` (default "Deny") and `onDeny()` |
| `Button` Approve (`sm`), `onClick` | the built-in second button, `Button primary small`, with `approveLabel` (default "Approve") and `onApprove()`; `destructive` gives it the destructive intent |
| Demo wrapper `command` | `title`: the app writes the sentence ("Run rm -rf dist?") |
| Demo wrapper `onApprove`, `onDeny` | `onApprove`, `onDeny` |
| State: pending | the mounted row |
| State: approved | the app sets `approving` while its answer is sent, then replaces the row with a `ToolCall running` line |
| State: denied | the app sets `denying`, then replaces the row with a `ToolCall denied` line |
| State: unanswered | app-owned: the row stays; the app drops it when the call leaves the model's view |
| State: stale | `disabled` makes both buttons inert; hiding them is the app replacing the row |
| Rule: in the agent's message, outside the Trace | app-owned placement: a row's `body` (section 9), not a `Trace` child |
| Rule: handlers call the app | `onApprove` and `onDeny`, no arguments. The component sends nothing |
| Rule: server-side approval config | not a UI concern |
| Rule: part state transitions | app-owned: the app decides which element to render for each state |
| Rule: optional reason field after Deny | app-owned content: the app puts its own `Input` in `children` and reads it in `onDeny` |
| Rule: Deny first so a hurried Enter is safe | fixed order: Deny is first in layout and in the tab order on every platform, and no prop reorders it |
| Rule: focus moves to Deny on appearance | `autoFocus`, off by default; with it, focus moves to Deny when the row mounts |
| Rule: after the answer the row is removed and focus moves to the message input | app-owned: the app swaps the row and moves focus. The component cannot outlive its own removal (section 12) |
| Rule: never answered, nothing runs | app-owned |
| Rule: the title states exactly what will run | `title` JSDoc and the page's Do and Don't; a long input goes in `children` as a `CodeBlock` |
| Keyboard: group named by its title | `role="group"` with the title as the name; each button's own accessible name also ends with the title, so the question is heard on platforms that do not speak a group |
| Keyboard: Tab to Deny then Approve; Shift+Tab reverses | source order |
| Keyboard: Enter or Space answers | the kit `Button` |
| Icon hidden | `Icon decorative` |
| Composed from Item | a new shell drawn from MediaObject's bordered metrics and ActionPanel's inline wrap |
| Composed from Button | the kit `Button`, injected as a platform part |
| Composed from Trace, Tool | the app's `ToolCall` (phase 10) after the answer; not imported |
| Composed from Message, Bubble | not imported: a row's `body` (section 9) |
| Dependency: lucide terminal glyph | the kit's `wrench` by default, `terminal` by `icon` |
| Dependency: AI SDK, zod | dropped: the app maps its data onto the props |
| Browser-only: DOM focus to Deny and Reset | `focusInto` on the Deny button's ref: DOM focus on the web, the screen reader's focus on iOS and Android. Focus after removal is the app's |
| Browser-only: tab order and native button keys | the kit `Button`'s `Pressable` |
| Browser-only: `role="group"` with `aria-labelledby` | React Native's `role` prop with `accessibilityLabel` and its `aria-label` alias, forwarded by `GlassSurface` |
| Browser-only: Tailwind Item styling | the component's skin, in tokens |
| Data: tool part `state`, `input`, `approval` | the app renders `Confirmation` while the state is approval requested and writes `title` from `input` |
| Data: `addToolApprovalResponse({ id, approved, reason? })` | called by the app inside `onApprove` and `onDeny` |
| Data: `toolApproval` config | not a UI concern |
| Data: `{ command, onApprove, onDeny }` | `title`, `onApprove`, `onDeny` |
| AI Elements `Confirmation` as an Alert | not an Alert: a question is not an announcement |
| AI Elements `ConfirmationTitle`, `ConfirmationActions`, `ConfirmationAction` | `title`, the built-in actions, the two label props |
| AI Elements `ConfirmationRequest`, `ConfirmationAccepted`, `ConfirmationRejected` | dropped: the component draws the request only. Accepted and rejected are `ToolCall` lines the app renders |
| AI Elements `approval` and `state` props, context | dropped: no SDK shape in the kit |
| Related: Alert Dialog | the kit's `AlertDialog`, for a question that must block. Not used here |
| Related: Alert | the kit's `Alert` announces a status (section 2); not used, because a question that waits for an answer is not a status |
| Related: Checkpoint, Suggestion | `Checkpoint` (phase 17) and `Suggestions` (phase 20) are their own components; not composed |
| Related: Questionnaire, Action Bar | dropped: no Canvas counterpart and no part of this pattern |

**Is one of the three already this row?** No, and extending one is worse than a new shell.

- Extending `ActionPanel` with a second action, an icon, a group role and focus would turn a settings panel into two components behind one name, and its card metrics (the card corner, the 16 gap) are larger than a row that sits among 14/20 trace lines.
- `Alert` has the wrong role and no control over its actions.
- `MediaObject bordered` has the right look but, as an identity row, has no business owning two buttons, their order and their focus. Making its `action` wrap would change every existing use.

So `Confirmation` is a new shell with its own skin, built from the same numbers as MediaObject's bordered row and the same wrap rule as ActionPanel's inline row. Nothing is copied by import; both are cited in the skin's comment.

**Name.** `Confirmation`, as DECISIONS section 2 lists it. One component; the two buttons are built in because their order, names and focus are the point of the pattern.

**Who owns what.**

- The app owns the answer: the handlers, the network call, the two sending flags, the decision to replace the row, the placement in the thread and the focus after the swap.
- The component owns the anatomy: the order of the buttons, their intents, their names, the group, the wrap, and the move of focus to Deny.
- The component keeps no state. Pressing a button calls the handler every time; the app sets `approving` or `denying` in the handler, which disables both buttons.

**The words.** "Deny" and "Approve" are built in with `denyLabel` and `approveLabel`, the kit's `<part>Label` form (section 2), so an app localises them or says "Skip" and "Run". The title and the description are the app's sentences.

**Sending states.** `approving` and `denying` are this component's own words: "the answer is on its way" is neither a run nor arriving content (DECISIONS section 3.3 keeps `running` and `streaming` for those). The chosen button shows the kit `Button`'s `loading`, the other is disabled. Precedence: `denying`, then `approving`, so a double flag resolves to the safe reading.

**Focus on appearance is opt in.** Moving focus when something appears in a transcript takes it away from whatever the reader is doing, most often typing. The kit's booleans default to off (DECISIONS section 3.4), and the app knows whether its composer is in use. With `autoFocus` the safe choice gets focus: Deny.

**Not modal.** On iOS and Android the platform's own way to confirm a destructive action is an alert or a sheet, which the kit has (`AlertDialog`, `ActionSheet`). This row is a different job: a question that sits in the transcript and may go unanswered. So it is the same inline row on every platform, with the platform's own `Button` inside it.

## 4. Canvas API

```ts
import type { ReactNode } from "react";
import type { IconName } from "../../atoms/icon/icon.glyphs.js";
import type { LayoutStyle } from "../../style/index.js";

/** The question an agent asks before a risky call runs, with Deny and Approve. FILL: it spans the parent it is given. */
export interface ConfirmationProps {
  /** The call, word for word from its input: "Run rm -rf dist?". It wraps and is never truncated. */
  title: string;
  /** One line on where the call runs or what it touches. */
  description?: string;
  /** The tool's glyph. @default "wrench" */
  icon?: IconName;
  /** A leading mark the app owns (a connector's logo). Wins over `icon`. */
  mark?: ReactNode;
  /**
   * Content under the question: the call's full input (a `CodeBlock`) or the app's own
   * reason field. With it, Deny and Approve close the row under the content.
   */
  children?: ReactNode;

  /** Called when the reader approves. The app sends the answer and replaces the row. */
  onApprove?: () => void;
  /** Called when the reader denies. The app sends the answer and replaces the row. */
  onDeny?: () => void;
  /** The approve button's words. @default "Approve" */
  approveLabel?: string;
  /** The deny button's words. @default "Deny" */
  denyLabel?: string;

  /** The call cannot be undone: Approve takes the destructive intent. */
  destructive?: boolean;
  /** The approval is being sent: Approve shows progress and both buttons ignore input. */
  approving?: boolean;
  /** The denial is being sent: Deny shows progress and both buttons ignore input. Wins over `approving`. */
  denying?: boolean;
  /** The question can no longer be answered (an earlier turn): both buttons ignore input. */
  disabled?: boolean;
  /** Move focus to Deny when the question appears. Leave off while the reader is typing. */
  autoFocus?: boolean;

  /** Replaces the group's accessible name, which is the title by default. */
  accessibilityLabel?: string;
  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width. */
  style?: LayoutStyle;
}
```

**Axes.**

- Sending: `denying`, then `approving`; none is ready. Resolved by `sendingOf(props)` and registered as `Confirmation.sending`.
- `destructive`, `disabled` and `autoFocus` are orthogonal booleans. `disabled` with a sending flag keeps both buttons inert and still shows the progress mark.
- No size, no density and no layout prop: the row has one look, and its wrap follows its own width.

**State.** None. The row is drawn from its props on every render.

**Callbacks.** `onApprove()` and `onDeny()` take no argument: each is a fixed action of the component, not a press the app interprets. A button with no handler still renders and does nothing, so the pair never changes shape.

**Sizing.** FILL (`useFillStyle("Confirmation")`). No measure axis; an app caps it with a `Container` step.

**Examples.**

```tsx
<Confirmation
  icon="terminal"
  destructive
  title="Run rm -rf dist?"
  description="The command runs in this project."
  approving={sending === "approve"}
  denying={sending === "deny"}
  onApprove={() => answer(call.id, true)}
  onDeny={() => answer(call.id, false)}
/>
```

```tsx
<Confirmation icon="send" title="Send this email to 240 people?" approveLabel="Send" denyLabel="Don't send"
  autoFocus={!composing} onApprove={send} onDeny={skip}>
  <CodeBlock compact wrap code={draft} />
</Confirmation>
```

```tsx
<Confirmation title="Delete the staging database?" destructive onApprove={approve} onDeny={() => deny(reason)}>
  <Input small placeholder="Reason, optional" value={reason} onChangeText={setReason} accessibilityLabel="Reason for denying" />
</Confirmation>
```

## 5. Anatomy and look

**Anatomy parts** (taken before the tree's `AnatomyScope`, so the kit `Button`s and the caller's children register nothing, as ActionPanel does at `src/molecules/action-panels/action-panels.shared.tsx:128-134`): `Frame`, `Leading`, `Title`, `Description`, `Actions`.

**Metrics.** The hand-off draws no approval row, so the look is drawn from its vocabulary through MediaObject's bordered row and ActionPanel's inline row.

| Part | Metric | Source |
|---|---|---|
| Frame | the tile corner (`shape.web.tile`, 12), a 1 px `border` hairline over the `card` fill, 12 above and below, 14 at the sides, no shadow; a column whose blocks (head, content, closing actions) sit 12 apart | `src/molecules/media-objects/media-objects.styles.ts:46`; `src/style/tokens.ts:873`; ActionPanel's content rhythm, `src/molecules/action-panels/action-panels.styles.ts:81` |
| Head | a wrapping row, centred, 12 apart: the copy, then the actions | the wrap and centring of ActionPanel's inline head (`src/molecules/action-panels/action-panels.shared.tsx:183`, `src/molecules/action-panels/action-panels.styles.ts:83`); the 12 gap of MediaObject's row (`src/molecules/media-objects/media-objects.styles.ts:44`), not ActionPanel's 16 (`src/molecules/action-panels/action-panels.styles.ts:79`) |
| Copy | a row 12 apart (the leading, then the text column) that grows and shrinks from a 220 basis with `minWidth: 0`, so the actions drop under it when the row cannot hold both | `src/molecules/action-panels/action-panels.styles.ts:80`; `src/molecules/media-objects/media-objects.styles.ts:44` |
| Leading | MediaObject's compact icon box: 28 px at the small emblem corner (`platformShape.web.emblemSmall`) filled `primary-soft`, holding a 13 px glyph in `primaryText(tokens)`; `mark` is centred in the same box with no fill and no tint | `src/molecules/media-objects/media-objects.styles.ts:38`; glyph `src/molecules/media-objects/media-objects.styles.ts:69`; `src/molecules/media-objects/media-objects.shared.tsx:250-251`; `src/style/primary-text.ts:5` |
| Title | 500 14/20 in `foreground`; wraps onto as many lines as it needs | `src/molecules/media-objects/media-objects.styles.ts:52` |
| Description | 400 12/16 in `subtle-foreground`, directly under the title | `src/molecules/media-objects/media-objects.styles.ts:53`; `src/molecules/media-objects/media-objects.shared.tsx:240` |
| Actions | a row 8 apart that never shrinks, pushed to the end of its line with `marginStart: "auto"`: Deny (`Button outline small`), then Approve (`Button primary small`, or `destructive small`) | the 8 gap of Alert's action row, `src/molecules/alert/alert.styles.ts:46`; `src/atoms/button/button.shared.tsx:124-129`; small is 32 high, `src/atoms/button/button.styles.ts:262` |
| Content | `children` in a column 12 apart, under the head. With content the actions leave the head and close the frame in their own row at the end | ActionPanel's hosted children and their gap, `src/molecules/action-panels/action-panels.shared.tsx:196`, `src/molecules/action-panels/action-panels.styles.ts:81` |

No text is under 12 px, so `tools/tokens/type-roles.ts` needs no entry. The two corners are roles, declared in `tools/tokens/shape-roles.ts` (section 8).

**Skins.** One look on the three platforms (DECISIONS section 6): `iosSkin` and `androidSkin` are the `webSkin` object. The buttons are the platform's own: the shell takes `Button` as a part, and each platform entry injects its build by a literal platform import, as ActionPanel's entries do (`src/molecules/action-panels/action-panels.ios.tsx:3`). That makes the iOS and Android exports differ from the web one, so both are registered for the docs three-up (`docs/src/core/platform-skins.ts:132`, `docs/src/core/platform-skins.ts:152`). The shell declares no `Pressable` of its own, so it owes no touch-target entry; the buttons bring their own floors.

**Materials.** A content pane (DECISIONS section 8): the root is `GlassSurface layer="content"`, the plain box in solid mode and the static content material in glass, where the material's rim replaces the resting hairline. The icon box keeps its soft accent wash in both modes, as MediaObject's does. The buttons own their treatment. Manifest roles: `static` and `liquid`, the pair ActionPanel records for a card that holds a `Button` (`tools/materials/manifest.ts:59`).

**Parity.** No `K.def` exists for this component. It is declared in `tools/v4/repository-components.ts` and its detail spec is derived from that declaration (section 8).

## 6. Behaviour

**State machine.** The component has one state, the question; the rest is the app replacing it.

| The app has | It renders |
|---|---|
| a call waiting for approval | `<Confirmation ... />` |
| sent an approval that has not come back | the same element with `approving` |
| sent a denial that has not come back | the same element with `denying` |
| the call running, done or failed | `<ToolCall ... />` in the same place (phase 10) |
| the call denied | `<ToolCall denied ... />` |
| a question from a turn that has passed | the same element with `disabled`, or nothing |

**Buttons.**

| | Deny | Approve |
|---|---|---|
| ready | enabled | enabled |
| `approving` | disabled | `loading` (busy, inert) |
| `denying` | `loading` | disabled |
| `disabled` | disabled | disabled |

- A press calls the handler and nothing else. The component does not hide itself, latch or debounce; the sending flags are how a second press is prevented.
- Deny is always first, in layout and in the tab order, including when the pair wraps under the copy and when it closes the frame under `children`. Under a right-to-left layout the row mirrors and Deny is still first in reading order.

**Focus on appearance.** With `autoFocus`, an effect that runs once at mount calls `focusInto(denyRef.current)` (`src/style/accessibility-focus.ts:87-93`): DOM focus on Deny on the web, without scrolling the page, and the screen reader's focus on Deny on iOS and Android. It does not run again when props change, and it does not run at all when the row mounts `disabled`. Without `autoFocus` focus does not move.

**Focus after the answer.** The component cannot handle it: the app removes the row, and the focused button goes with it. The app moves focus to where the reader continues, usually its message input. The docs page states this beside the swap example. Section 12 records that `ChatComposer` has no handle for it today.

**Keyboard.**

| Key | Effect |
|---|---|
| Tab | Enters the question at Deny (or at the first focusable in `children`, when there is content, since content comes before the buttons), then Approve, then leaves |
| Shift+Tab | The reverse |
| Enter, Space | Gives the focused button's answer |

There is no Escape and no default button: nothing is modal, and an Enter typed elsewhere answers nothing.

**Roles and names.**

- The root is `role="group"` with the name `accessibilityLabel ?? title`, set as `accessibilityLabel` and `aria-label` through `GlassSurface`.
- Each button's accessible name is its label, then the title: "Deny: Run rm -rf dist?" and "Approve: Run rm -rf dist?". The visible label starts the name, so voice control still matches "Deny". A screen reader that lands on a button directly (focus moved there, or a platform that does not speak a group's name) hears what it would be approving, and two questions in one thread are told apart.
- The title is a polite live region (`accessibilityLiveRegion="polite"` with `aria-live="polite"`, the pair the kit uses for a late status line, `src/molecules/alert/alert.shared.tsx:340-342`), so a question that appears is spoken where the platform honours an inserted region. With `autoFocus` the region is not set, because the focus move already reads the question and two announcements would collide.
- A loading button is busy and disabled through `Button`. `disabled` buttons report it both ways through `Button`.
- The leading glyph and mark are hidden from assistive technology.

**Narrow widths.** The head wraps on the row's own width, not the window's: when the copy's 220 basis and the button pair do not fit, the pair drops to a second line and sits at its end. With a long title the copy takes the full first line and wraps its text. No viewport hook is involved.

**Pointer and touch.** The buttons' own hover, press and touch floors. The frame itself is not pressable and has no hover look.

## 7. Motion

None of its own. The progress mark of a loading button is the kit `Button`'s. The row appears and is replaced without a transition: a question that slides or fades in while the reader is about to press something else is a hazard, and the swap to the `ToolCall` line is a change of content the thread's scroll owner handles (phase 03).

This phase adds no tunable file and no tuning-harness evidence row. The pane is the existing content material and is checked by eye on its shipped surface (section 10).

## 8. Work breakdown

Follow `briefs/kit-conventions.md` section 14.2; the steps below name what is specific to this phase.

1. **Size baseline** (DECISIONS section 10). Run `bun run build` and `bun run check-size` before any change and note the three whole-kit gzip figures against `JS_MAX_GZIP` (`scripts/check-size.ts:153`).
2. **Skin.** Create `src/molecules/confirmation/confirmation.styles.ts`: `ConfirmationSkin` (`frame`, `frameGap`, `head`, `copy`, `copyBasis`, `leading`, `glyphSize`, `text`, `title`, `description`, `actions`, `content`), `webSkin` with the metrics of section 5 read from `shape.web.tile` and `platformShape.web.emblemSmall`, and `export const iosSkin = webSkin; export const androidSkin = webSkin;`. A comment names MediaObject's bordered row and compact icon box, ActionPanel's inline row and content gap, and Alert's action row as the sources. No colour in the skin except through token-taking functions.
3. **Shell.** Create `src/molecules/confirmation/confirmation.shared.tsx`: `ConfirmationProps` with the JSDoc of section 4; `ConfirmationParts { Button }`; `sendingOf(p)` as an exported first-match chain (`denying`, `approving`); `createConfirmation(skin, parts)` with the web `Button` as the part's default, the form of `createActionPanel` (`src/molecules/action-panels/action-panels.shared.tsx:122-125`).
   - Root: `GlassSurface layer="content"` with `role="group"`, `accessibilityLabel`, `testID` and `[frame, fill, style]`, where `fill` is `useFillStyle("Confirmation")`. `GlassSurface` takes no ref, so the `Frame` anatomy part measures through a pass-through box, as MediaObject does (`src/molecules/media-objects/media-objects.shared.tsx:331-333`).
   - Theme from `useMaterialTheme({ static: true })`, as ActionPanel reads it (`src/molecules/action-panels/action-panels.shared.tsx:136`).
   - Leading: `Icon` imported from `../../atoms/icon/icon.js` (one build everywhere, as `src/molecules/alert/alert.shared.tsx:7` imports it), drawn `decorative` with the glyph name spread on (`src/molecules/feeds/feeds.shared.tsx:288`).
   - Title and description: the kit `Text`. The title takes the live pair unless `autoFocus`.
   - Buttons: `<parts.Button ref={denyRef} outline small ...>` then `<parts.Button primary small ...>` (or `destructive small`), each with `loading`, `disabled`, `onPress` and the composed `accessibilityLabel` of section 6.
   - Focus: `useEffect` with an empty dependency list that calls `focusInto(denyRef.current)` when `autoFocus && !disabled`, with `focusInto` imported by path from `../../style/accessibility-focus.js`.
   - The shell imports no platform file and checks no platform (`test/design-rules-shells.test.ts:74`).
4. **Entries.** Create `confirmation.tsx`, `confirmation.ios.tsx` and `confirmation.android.tsx` in the same directory: `export const Confirmation = createConfirmation(webSkin, { Button });` with the web `Button` in the web entry, and the platform `Button` imported by a literal `.ios.js` or `.android.js` path in the other two, as `src/molecules/action-panels/action-panels.ios.tsx:3` does. A JSDoc summary sits on the export in the web entry (`tools/api/README.md:58-62`); every entry re-exports `ConfirmationProps`.
5. **Barrel.** Add `export * from "./confirmation/confirmation.js";` to `src/molecules/index.ts`, in alphabetical place after the `collapsible` line (`src/molecules/index.ts:8`).
6. **Page.** Create `src/molecules/confirmation/confirmation.md` (`briefs/kit-conventions.md` section 10.1, examples per `.agents/skills/canvas-example-style`, no style passed anywhere).
   - Intro: the question an agent asks before a risky call, inline and not modal.
   - `## Usage`: the first example of section 4, without the sending flags.
   - `## Variants`, one fence each: `### Destructive`; `### With the full input` (a `CodeBlock` child); `### Sending` (a `Stateful` value, the helper at `docs/src/core/live-state.tsx:43`, that sets `approving` or `denying` on press); `### After the answer` (a `Stateful` that swaps the row for `<ToolCall running ... />` on Approve and `<ToolCall denied ... />` on Deny, with a `Button` to ask again); `### With a reason` (an `Input` child); `### Your own words` (`approveLabel`, `denyLabel`); `### Focus on appearance` (prose and one fence with `autoFocus`, mounted by a `Button` so the page itself does not steal focus on load); `### Disabled` (a stale question with `disabled`, which step 13's state recipe names).
   - `## Do & Don't`: the exact command against the model's paraphrase; `Confirmation` for calls that delete, spend or send against one for every read; `Confirmation` in the transcript against `AlertDialog` for a question that must block; one question per call against one row for a batch.
   - A prose section, "After the answer": the app replaces the row and moves focus to where the reader continues.
   - No example names a mobile platform (design-language rule 9).
7. **Docs registration.** `docs/src/core/data/components.ts`: add `{ slug: "confirmation", name: "Confirmation", category: "Molecules", stageAlign: "start" }` directly after phase 10's `tool-call` row and before the `flow-editor` row (`docs/src/core/data/components.ts:11`). `docs/src/data/nav.config.json`: add `{ "slug": "confirmation", "label": "Confirmation", "icon": "shield-alert" }` to the "Surfaces & data" group (`docs/src/data/nav.config.json:402`) after the `tool-call` entry; `shieldAlert` is a kit glyph (`src/atoms/icon/icon.glyphs.ts:1610`) and the nav maps the kebab name to it (`docs/src/data/nav.ts:9-11`). `docs/src/core/live-scope.ts`: add `Confirmation` to the import and to the scope object (the form of `docs/src/core/live-scope.ts:37` and `docs/src/core/live-scope.ts:209`).
8. **Repository filing.** In `tools/v4/repository-components.ts`:
   - Inside `REPOSITORY_COMPONENTS` (`tools/v4/repository-components.ts:42`), directly after phase 10's `"tool-call"` entry and before the `"flow-editor"` entry, add:

     ```ts
     confirmation: {
       section: "Surfaces & data",
       after: "tool-call",
       props: "ConfirmationProps",
       tier: "molecule",
       spec: {
         k: "title=Run rm -rf dist?;description=The command runs in this project.;icon:wrench|terminal|trash2|send|globe=terminal;destructive?;@Sending:-|denying|approving;disabled?",
         st: "-|disabled",
         an: ["Frame", "Leading", "Title", "Description", "Actions"],
         kb: "confirmation",
         w: "fill",
       },
     },
     ```

     The title's closing question mark is safe: a token with `=` is read as text, and the boolean form needs the mark directly after the prop name (`tools/v4/derive-detail-specs.ts:173-178`). `icon` is an enum knob because the prop takes a glyph name (`tools/v4/derive-detail-specs.ts:177`). `autoFocus` is not a knob: a playground that moves focus on every knob change is hostile.
   - Inside `REPOSITORY_KEYBOARD` (`tools/v4/repository-components.ts:53`), after the rows of the earlier phases and before the `"flow-editor"` row, add the table the new `kb` key needs (a key with no table fails the derivation, `tools/v4/derive-detail-specs.ts:308`):

     ```ts
     confirmation: [
       ["Tab · Shift+Tab", "Moves to Deny, then Approve, and out of the question"],
       ["Enter · Space", "Gives the focused button's answer"],
     ],
     ```
9. **The card.** In the `c-agent-trace` entry of `REPOSITORY_CARDS`, append `"confirmation"` to `links` and `"Confirmation"` to `groupNames`. In `AgentTraceCard` in `docs/src/sections/data.tsx`, add `Confirmation` to the kit import (`docs/src/sections/data.tsx:54`) and render one question directly under the `Trace`, inside the same card: `<Confirmation icon="terminal" destructive title="Run rm -rf dist?" description="The command runs in this project." />`. It is outside the `Trace` on purpose (the question is not a step) and passes no handlers, so the showcase does not pretend to run anything. Change nothing else in the scene.
10. **Generators.** `bun run v4:specs`, then `bun tools/v4/derive-showcase.ts`, then `bun run docs:gen`.
11. **Platform references and three-up.** Add to `PLATFORM-REFERENCES.md`, beside the `tool-call` row: `| confirmation | Shared | Built | (none: iOS asks before a destructive action with an alert or an action sheet, both modal; it has no inline approval row) | (none: Material 3 asks with a dialog; it has no inline approval row) | [confirmation (Web)](https://www.shadcn.io/ui/confirmation) (shadcn.io Confirmation: a bordered row with the call, a description, and Deny before Approve, replaced by the call's line once answered) |`. `Shared`: the platform `Button` it injects is a part, whose look its own row records. In `docs/src/core/platform-skins.ts` import `Confirmation` from the two platform entries (the form of `docs/src/core/platform-skins.ts:76-77`) and add `Confirmation: ConfirmationIOS` and `Confirmation: ConfirmationAndroid` to the tables (`docs/src/core/platform-skins.ts:132`, `docs/src/core/platform-skins.ts:152`). Run `bun run --cwd docs check:skins`.
12. **Public API.** `tools/api/manifest.ts`, in the `// src/molecules` block in alphabetical place, after `CollapsibleProps` (`tools/api/manifest.ts:247`): `Confirmation: { kind: "component", docs: "components/confirmation" }` and `ConfirmationProps: { kind: "type", docs: "components/confirmation" }`. `ConfirmationParts` is not public. `bun run check:api --write-snapshot`, then `bun run check:api`.
13. **Materials, interactions, audit, axes.**
    - `tools/materials/manifest.ts`, in the form of the ActionPanel entry (`tools/materials/manifest.ts:59`): `{"name": "Confirmation", "tier": "molecules", "family": "confirmation", "docsRoute": "components/confirmation", "roles": ["static", "liquid"], "target": "Mixed: G question row, L the Deny and Approve Buttons; I icon box, title and description ink", "unpaintedVariants": "No unfilled variant; hosted children own their material.", "verification": ["solid-appearance", "glass-appearance", "mode-switch", "accessibility-fallback", "runtime-capability", "semantic-state"]}`. `bun run check:materials`.
    - `tools/interactions/registry.ts`: add `"confirmation"` to `inventory` (`tools/interactions/registry.ts:3`) and two `evidence` rows in the form of `tools/interactions/registry.ts:17`, both `components: ["confirmation"]`, `layer: "unit-web"`, `file: "test/confirmation.test.tsx"`, whose `test` strings are the literal titles of active tests (`tools/interactions/check.ts:13-17`): `{ id: "confirmation-answers", test: "Deny comes before Approve in the tab order and each button reports its own answer" }` and `{ id: "confirmation-autofocus", test: "autoFocus moves focus to Deny when the question appears" }`. `bun run check:interactions`.
    - `e2e/support/state-recipes.ts`: `confirmation: { disabled: disabled("disabled", byRole("button", /^Deny/)) }`, in the form of AlertDialog's recipe for a kit `Button` it disables (`e2e/support/state-recipes.ts:2302`). The shell hands `disabled` to another kit component, which the audit reads as a disabled state of its own (`tools/audit/interaction-signals.ts:36-46`), so a `static` entry is not allowed. The value is true with `disabled`, `approving` or `denying`; if `bun test ./tools/audit/state-recipes.test.ts` asks for a recipe per cause, add one on the Sending variant as its message names. Focus and press are the `Button`'s own recipes. The shell reads no `useHover`.
    - `tools/audit/plan-specifics.ts`, in the form of the `action-panels` row (`tools/audit/plan-specifics.ts:236`): `{ slug: "confirmation", families: ["data-display"], native: "DF / DF (neither platform ships an inline approval row; the platform Button part stays)", specifics: ["Deny is first in layout and tab order in every layout", "the group is named by the title and each button's name ends with it", "`autoFocus` moves focus to Deny once at mount; focus after the answer is the app's", "`approving` and `denying` load one button and disable the other", "the pair wraps under the copy on the row's own width"] }`.
    - `tools/axes/registry.ts`: add `import { sendingOf } from "../../src/molecules/confirmation/confirmation.shared.tsx";` beside the `leadOf` import (`tools/axes/registry.ts:76`) and `subject({ id: "Confirmation.sending", components: ["Confirmation"], pages: ["confirmation"], resolver: "src/molecules/confirmation/confirmation.shared.tsx#sendingOf", members: ["denying", "approving"], resolve: sendingOf })`, in the form of `ActionPanel.tone` (`tools/axes/registry.ts:440`). `bun run axes:record`.
14. **Design-rule registries.** Add `"molecules/confirmation": ["tile", "emblemSmall"]` to `COMPONENT_ROLES` in `tools/tokens/shape-roles.ts` (`tools/tokens/shape-roles.ts:360`; MediaObject's row at `tools/tokens/shape-roles.ts:417` is the model). Run `bun run designmd:gen`.
15. **Tests.** Section 10.
16. **Generated references.** `bun run agent-docs:gen`.
17. **Size.** Build and measure again; report the delta of the three whole-kit figures. Raise `JS_MAX_GZIP` in the same commit, in the file's before-and-after comment form, only if the kit crosses it.
18. **Changeset.** Create `.changeset/confirmation.md`, `"@nannier/canvas": minor`: "Add `Confirmation`: the question an agent asks before a risky tool call, as an inline bordered row with the call, an optional description and Deny before Approve. `destructive` marks a call that cannot be undone, `approving` and `denying` show the answer being sent, `disabled` makes a stale question inert, and `autoFocus` moves focus to Deny when the question appears. Minor justification: one new public component (`Confirmation`) with its type (`ConfirmationProps`). Chat is unchanged."
19. **Verify** (section 10) and end the report with the Preview block for `components/confirmation`.

No harness route and no tuning source.

## 9. Chat integration

The question is a row's `body` (phase 08's slot on `ChatMessageData`, rendered under `content`, outside any bubble, in a stretching column), in the place the call's line will take:

```tsx
const rows: ChatMessageData[] = [
  { id: "t1-intro", role: "assistant", content: "I need to clear the build output first." },
  { id: call.id, role: "assistant", content: "",
    body: call.waiting
      ? <Confirmation icon="terminal" destructive title={`Run ${call.command}?`}
          description="The command runs in this project."
          approving={call.sending === "approve"} denying={call.sending === "deny"}
          onApprove={() => answer(call.id, true)} onDeny={() => answer(call.id, false)} />
      : <ToolCall icon="terminal" running={call.running} denied={call.denied}
          title={call.title} output={call.output} /> },
];
```

- The row keeps its `id` through the swap, so the thread does not reorder and the scroll position holds.
- The question is not put inside a `Trace` with the steps: it is not a list item of work done.
- A question from an earlier turn that the model no longer sees is passed `disabled`, or the row is dropped.
- When the reader sends a new message instead of answering, the app decides what the old row becomes; Chat does not know a question was open.
- `ChatMessageData.actions` (`src/organisms/chat/chat.shared.tsx:82-83`) stays as it is for plain choices under a message; `Confirmation` is for a call that waits on approval.

Nothing in Chat changes in this phase.

## 10. Tests and verification

**`test/confirmation.test.tsx`** (a new file this phase creates; web entry, inside `ThemeProvider`, state read through `aria-*`):

- Order and answers, titled exactly "Deny comes before Approve in the tab order and each button reports its own answer": the two buttons in document order are Deny then Approve; clicking, Enter and Space on each calls its own handler once and never the other's.
- Focus, titled exactly "autoFocus moves focus to Deny when the question appears": with `autoFocus` the Deny button is the active element after mount; without it the active element is unchanged; with `autoFocus disabled` it is unchanged; a rerender with new props does not move focus again.
- Names: the root is a group named by the title, or by `accessibilityLabel`; the buttons are named "Deny: Run rm -rf dist?" and "Approve: Run rm -rf dist?"; `denyLabel` and `approveLabel` replace the first words.
- Live: the title carries `aria-live="polite"` without `autoFocus` and not with it.
- Sending: `approving` makes Approve busy and both buttons `aria-disabled`; `denying` the mirror; both flags resolve to denying; a press on either calls nothing.
- `disabled` makes both inert; `destructive` gives Approve the destructive intent and leaves Deny alone.
- Layout: without `children` the actions are in the head; with `children` they follow the content and Deny is still before Approve.
- Glyph: `wrench` by default, the passed `icon` otherwise, `mark` over both, all hidden from assistive technology.
- The swap: a parent that renders `Confirmation` and then `ToolCall running` under the same key shows the line and no button.
- Materials: the tree under `<ThemeProvider solid>` holds no material node; under `<ThemeProvider glass>` the root is the content layer.

**Existing suites to extend.** `test/skins-smoke.test.tsx`: one row in the form of ActionPanel's (`test/skins-smoke.test.tsx:181`): `{ name: "Confirmation", dir: "molecules/confirmation", file: "confirmation", props: { title: "Run rm -rf dist?", description: "The command runs in this project.", destructive: true } }`. `test/anatomy-parts-data.test.tsx`: the row registers `Actions`, `Description`, `Frame`, `Leading`, `Title` and none of the `Button`'s parts (the Collapsible case at `test/anatomy-parts-data.test.tsx:24-25` is the model).

**Focused commands.**

```bash
bun test ./test/confirmation.test.tsx
bun test ./test/skins-smoke.test.tsx ./test/anatomy-parts-data.test.tsx ./test/axes.test.ts
bun test ./test/design-rules-shells.test.ts ./test/design-rules-source.test.ts ./test/design-rules-shape.test.ts ./test/design-rules-type-floors.test.ts
bun test ./test/touch-target-coverage.test.ts ./test/platform-references.test.ts ./test/native-roles.test.ts
bun test ./test/glass-tint.test.tsx
bun test ./test/docs-showcase.test.ts ./test/docs-library.test.ts ./test/detail-presentation.test.ts ./test/detail-specs.test.ts ./test/docs-rooms.test.ts ./test/docs-navigation.test.ts ./test/docs-platform-content.test.ts
bun test ./tools/audit/state-recipes.test.ts ./tools/audit/checklists.test.ts ./tools/docgen/doc-structure.test.ts
bun run check:api && bun run check:materials && bun run check:interactions && bun run v4:specs:check
bun run check:docs-components
bun run --cwd docs check:skins && bun run --cwd docs check:nav
bun run typecheck && bun run --cwd docs typecheck
```

Once: `bun run docs:gen:check`, `bun run agent-docs:gen:check`, the build and `bun run check-size`.

**By eye.** `/components/confirmation` and the `c-agent-trace` card on the Data section page:

- Web, iOS, Android (each with its own `Button`); light and dark; solid and glass; 390 and 1440 wide.
- The wrap: at 1440 the pair sits at the end of the row; at 390 it drops under the copy and sits at the end of its line; a long title wraps without pushing the buttons off the row.
- The row with `children`: the content between the question and the closing buttons, each 12 apart, the two buttons 8 apart.
- `destructive` beside the default, and `approving` and `denying` with the progress mark.
- The swap example: the question replaced by the running line with no jump of the thread.
- Glass: the content material behind the row, the icon box's wash over it, the buttons' own treatment.
- Keyboard on the web: Tab order, the focus ring on each button, `autoFocus` landing on Deny without the page scrolling.
- VoiceOver and TalkBack: the question read when it appears, each button's name, and `autoFocus` moving the reader to Deny.
- A right-to-left run for the order of the pair, and the largest system font size on iOS and Android.

## 11. Acceptance criteria

- [ ] `Confirmation` and `ConfirmationProps` are exported from `@nannier/canvas`; `ConfirmationParts` is not.
- [ ] The API has no string enum, no `style` restyle and no class hook; `Confirmation.sending` is in the axes registry with `denying` over `approving`.
- [ ] Deny is first in layout and tab order in the head, under the copy and under `children`, in both directions.
- [ ] `onApprove` and `onDeny` each fire once per press and take no argument; the component keeps no state and never hides itself.
- [ ] `approving` and `denying` load one button and disable the other; `disabled` disables both; `destructive` changes Approve only.
- [ ] With `autoFocus` focus is on Deny after mount on the web and the screen reader's focus is on Deny on iOS and Android; without it focus does not move.
- [ ] The root is a group named by the title; each button's name starts with its label and ends with the title; the title is a polite live region only without `autoFocus`.
- [ ] The pair wraps under the copy on the row's own width, with no viewport read.
- [ ] One look on every platform with the platform's own `Button`; the iOS and Android builds are registered for the three-up; `PLATFORM-REFERENCES.md` has the `Shared` row.
- [ ] Solid mode mounts no material node; glass mode puts the row on the content layer; the corners are declared shape roles.
- [ ] `components/confirmation` renders with its playground, anatomy, states and keyboard table; the `confirmation` entry sits after `tool-call` and before `flow-editor` in `REPOSITORY_COMPONENTS` and in `ENTRIES`; `c-agent-trace` links it.
- [ ] API, materials, interactions, state recipe, audit plan, axes and shape-role entries exist and their checks pass.
- [ ] The focused commands of section 10 pass; the changeset is a minor naming only `@nannier/canvas`.

## 12. Risks and open questions

1. **Focus after the answer has nowhere to go inside Chat.** The row is removed with the focused button, and on the web focus falls to the document. An app with its own input calls its `focus()`. An app that uses `ChatComposer` cannot: it has `autoFocus` at mount only (`src/organisms/chat/chat.shared.tsx:155`) and phase 07 adds no handle. **Decision for this phase:** change nothing in Chat, and say so on the page. **Recommended follow-up for the owner:** a focus handle on `ChatComposer` (a `ChatComposerHandle` with `focus()`, the suffix DECISIONS section 3.12 reserves), an owner decision (DECISIONS section 12, new item "Focus handle on ChatComposer"). Phases 07 and 08 add no handle today. If accepted, phase 07 adds it, because 07 owns `ChatComposer` and lands before phases 11, 17 and 20. Without it a keyboard user of a `Chat` thread tabs back in from the top after every answer.
2. **`Depends on` 10.** DECISIONS section 2 lists 10 as this phase's dependency, and the kit source of `Confirmation` imports nothing from it. **Decision:** keep 10 in the header for the docs example, the showcase scene, the swap test and the shared default glyph, and state plainly that the component itself could ship first with those three pieces held back.
3. **`autoFocus` is opt in; shadcn's demo always moves focus.** **Decision:** opt in. The demo also skips the move when the reader has focused something else, a check that would need a read of the document's focus on the web; the app already knows whether its composer is in use and passes `autoFocus={!composing}`. A default-on move would also pull the page's focus on a thread that loads with an open question.
4. **Announcing a question that appears without `autoFocus`.** The title is a polite live region, but an inserted region is announced reliably on Android and unevenly by web screen readers. **Decision:** keep the region (it costs nothing and helps where it works) and recommend `autoFocus` on the page for a question that blocks the run. An assertive `alert` role is rejected: it would interrupt the reply being read.
5. **Button names include the title.** It makes the names long ("Approve: Run rm -rf dist?"). **Decision:** keep it. A screen reader user who lands on Approve by focus or by touch must hear what they approve, and iOS does not speak a group's name. The visible label starts the name, so label-in-name holds.
6. **No built-in reason field.** **Decision:** the app's `Input` in `children`. A built-in field would need a label, a value, a change handler, a limit and a second layout, for an option the facts call optional and do not show.
7. **No accepted or rejected state in the component.** AI Elements keeps those as slots. **Decision:** the app renders a `ToolCall` line (DECISIONS section 3.9: the app owns the work). One component that is sometimes a question and sometimes a status line would also need both sets of props.
8. **The pair's end alignment uses an auto start margin.** Yoga supports it, and it is the one layout value here not already in MediaObject or ActionPanel. **Decision:** use it and check the wrapped line by eye on iOS and Android at 390; if a platform lays it out differently, wrap the pair in a growing cell with `alignItems: "flex-end"` instead.
9. **Small buttons side by side on a phone.** They are 32 high with hit slop to the touch floor and sit 8 apart, so the two slops meet between them. **Decision:** keep `small`, the size the pattern uses, and check the press targets by hand on a device; if Deny and Approve are easy to confuse by touch, widen the gap in the skin to 12, never the default order.
10. **Always-on behaviour to name** (DECISIONS section 3.4): Deny before Approve, the group role, and the title in each button's name have no prop.
11. **State recipes per disabling cause.** The audit reads which props make a handed `disabled` true; whether it asks for a recipe for `approving` and `denying` as well as `disabled` was not run. **Decision:** land the `disabled` recipe, run the recipe test, add what its message names on the Sending variant.
12. **The materials roles.** `static` and `liquid` follow ActionPanel, the nearest card that holds a `Button`. Phase 06 records `static` and `inherited` for a card with injected buttons. Either passes the coverage check; **decision:** follow ActionPanel, the entry already in the manifest, and let the owner's materials review settle the family's wording once.
