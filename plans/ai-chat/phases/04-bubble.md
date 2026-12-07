# Phase 04: Bubble → Bubble, BubbleGroup

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/bubble |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/bubble.md` |
| Kind | New kit component |
| Canvas exports | `Bubble`, `BubbleGroup`, `BubbleProps`, `BubbleGroupProps` |
| Tier and directory | atom, `src/atoms/bubble/` (it composes only style-layer primitives) |
| Docs page | `components/bubble`, new |
| Depends on | none. It lands after the Message Scroller phase only because that phase creates the `c-conversation` showcase card and the `message-scroller` docs entry this page is filed after (DECISIONS.md section 9), which is ordering and not a dependency |
| Unblocks | 05 (Message publishes the side a Bubble reads), 06, 17 and 23 (their docs examples put a `Bubble` in a `Message` row), 08 (ChatMessage draws its user bubble with it) |
| Size | M. One painted box with five intents, a pressable form, a reactions slot and a layout-only group; no overlay, no state of its own |
| New capability needed | none |

## 1. What the shadcn component does

Bubble is the coloured box around one piece of chat text. It sits on the side of whoever
said it and leaves room for reactions that hang over its edge. Alone it makes a compact
thread without names or pictures; inside a Message it follows the row's side. Its frameless
form lets a long markdown reply fill the row.

Parts:

- Bubble: the root. It carries the side and the colour.
- BubbleContent: the text box inside. It breaks long words and clips what overflows. It can
  be rendered as a button or an anchor.
- BubbleGroup: packs consecutive bubbles from one sender closer together. It sets no side.
- BubbleReactions: an overlay for emoji, counts and icon buttons that overlaps the bubble's
  edge.

States:

- Seven colour values: default, secondary, muted, tinted, outline, destructive, ghost.
- Side: start or end.
- Reactions position: bottom or top edge, end or start corner.
- Content as static text, as a button, or as a link.
- In the page's demos only: collapsed text (first 180 characters) versus expanded.

Behaviour rules:

- Side. `align` is start (theirs) or end (yours), default start, and follows the writing
  direction. Inside a Message the Message's side governs. Owner: the app.
- Colour. `variant` picks one of seven looks. The app is told to pick one colour per side
  and keep it, to keep destructive for a failed send or an error, and to use ghost for long
  replies. Owner: the app.
- Ghost removes the background, the padding, the rounded corners and the width cap.
- Width cap. A bubble is at most 80 percent of the width it sits in, except ghost. Owner:
  the component.
- Long words (URLs, hashes) break onto the next line. Owner: the component.
- Content that cannot wrap (wide code, a table) is clipped by the bubble; the app gives it
  its own horizontal scroll wrapper inside the bubble. Owner: the app.
- Clickable bubble. The app swaps the content's host element for a button or an anchor and
  puts the click handler or the `href` on it. The text becomes the control's name; focus and
  Enter come from the element. Two to four short choices are recommended. Owner: the app.
- Reactions overlap the bottom edge at the end corner and take no layout space, so the app
  leaves a wider gap after a bubble that has them. `side` moves them to the top edge, `align`
  to the other corner. Owner: the component draws the overlap, the app leaves the gap.
- Group. A group tightens the gap between consecutive bubbles; each bubble keeps its own
  side. Owner: the app decides what is a run.
- Show more (demo). The app shows the first 180 characters with a trigger inside the bubble
  that swaps in the full text. Owner: the app holds the open state.
- Read receipt (demo). An icon button in the reactions slot with a tooltip giving the time.
- Error details (demo). A button in the reactions slot named "Show error details" opens a
  popover with selectable text. Owner: the app.

Keyboard and accessibility:

- The bubble has no role. Colour and side are visual only, so the sender is named in text.
- A set of reaction emoji is one image with one label naming them once.
- A clickable bubble is named by its text and activated as its element is (Enter, and Space
  for a button).
- Every icon-only button in the reactions slot needs its own label.

Data it consumes: text or any content as children; a reaction set (emoji with an optional
count); a suggested reply (a short label with a handler or an `href`).

Unverified:

- The exact padding, radius and colour values (not needed: the Canvas look comes from the
  hand-off).
- Whether tinted and default differ in anything but colour.
- Whether there are seven values or "six colours plus ghost" (the page says both; they are
  the same seven).

## 2. What Canvas has today

- The only bubble is private to Chat. `SpokenRow` wraps the user's text in a
  `GlassSurface layer="content"` tinted with `primary-soft`, or with `muted` in the
  `assistant` layout (`src/organisms/chat/chat.shared.tsx:465-467`). Replies are unframed.
- Its look is `ChatSkin.message`: the `primary-soft` fill, the `bubble` corner with the
  bottom end corner tucked to `bubbleTail`, 13 by 9 padding
  (`src/organisms/chat/chat.styles.ts:146-148`), body text 14 / 21.7 in `foreground`
  (`src/organisms/chat/chat.styles.ts:149`). The `assistant` layout's bubble is the `muted`
  fill at the `assistantBubble` corner with 16 by 12 padding and 15 / 21 text
  (`src/organisms/chat/chat.styles.ts:153-154`). `test/chat-look.test.ts:35-40` and
  `test/chat-look.test.ts:147-150` pin both.
- The corner roles exist: `bubble: 16`, `bubbleTail: 4`, `assistantBubble: 10`
  (`src/style/platform-shape.ts:92`), declared for Chat only
  (`tools/tokens/shape-roles.ts:425`).
- The cap is not on the bubble. The row reserves the far side with a percentage padding
  (`paddingStart: "14%"` for the user, `paddingEnd: "14%"` for a reply,
  `src/organisms/chat/chat.styles.ts:59-60`; 20 percent in the `assistant` layout,
  `src/organisms/chat/chat.styles.ts:125`), so the bubble hugs its text inside 86 percent.
- The hand-off draws two bubbles. Its detail renderer draws the user bubble as a
  `--ion-soft` box, radius `16px 16px 4px 16px`, padding 9 by 13, at most 86 percent wide,
  and replies unframed (`tools/v4/handoff/cv-kit-code3.js:131`). Its preview draws the user
  bubble solid `--ion` with `--ion-fg` ink and the reply as `--sf2` on a 1 px `--ln` hairline
  with the tucked corner on the start side (`tools/v4/handoff/cv-kit-data.js:61`). The preview
  has its own metrics (a 6 px tail, 10 by 14 padding, 72 percent); this phase takes the detail
  renderer's, which Chat already draws.
- A pressable content pane exists in Card: a `RippleClip` around a kit `Pressable` whose
  first child is a `GlassPane static`, with `paneStyle`, `paneRipple`, `surfaceRipple` and
  `pressDim` (`src/molecules/card/card.shared.tsx:567-585`).
- The link contract exists on Chip and Button: `href` renders an anchor on the web through
  the kit `Pressable`, native ignores it so it is paired with `onPress`, the role is `link`
  (`src/atoms/chip/chip.shared.tsx:143-157`, `src/atoms/chip/chip.shared.tsx:523-526`,
  `src/atoms/chip/chip.shared.tsx:548-557`). A link with an `href` keeps the browser's own
  Enter activation of its anchor; the kit `Pressable` presses a link without one on Enter
  itself (`src/style/pressable.tsx:104-116`).
- A hovered chip brightens by 1.12 (`src/atoms/chip/chip.styles.ts:123`): the hover state
  comes from `useHover` (`src/atoms/chip/chip.shared.tsx:451`) and is applied as a `filter`
  at `src/atoms/chip/chip.shared.tsx:587` (not on a link chip or a puck). A disabled chip is
  drawn at 0.4 (`src/atoms/chip/chip.styles.ts:124`).
- A component that owns an overlap exists: `AvatarGroup` holds the negative margin so no
  call site writes one (`src/atoms/avatar/avatar.shared.tsx:393-397`).
- A layout-only group declared beside its component exists: `BadgeGroup`, with no skin, a
  `group` role only when it is named (`src/atoms/badge/badge.shared.tsx:517-577`), and the
  materials role `inherited` (`tools/materials/manifest.ts:17`).
- Start and end already resolve without a direction check. Layouts use logical style keys
  (`paddingStart`, `paddingEnd`, `borderBottomEndRadius` at
  `src/organisms/chat/chat.styles.ts:59-60` and `src/organisms/chat/chat.styles.ts:147`)
  and flex alignment, which follow the writing direction on every platform. `isRTL()`
  (`src/style/rtl.ts:18`) is read only where a physical quantity must be computed.

Missing: a public bubble; a colour axis on it; a start-side bubble; a pressable bubble; a
reactions slot; a group; a docs page.

## 3. Conversion decisions

| shadcn.io | Canvas | Note |
|---|---|---|
| Bubble (part) | `Bubble` | one component |
| BubbleContent (part) | the box `Bubble` draws around `children` | no second part |
| BubbleGroup (part) | `BubbleGroup` | layout only, sets no side |
| BubbleReactions (part) | `reactions` slot on `Bubble` | the component owns the overlap |
| `align="end"` | `end` | start is the default; DECISIONS.md section 3.4 |
| "Inside a Message the Message's align governs" | the side context phase 05 adds; it wins over the bubble's own `end` | section 6 |
| `variant="default"` (solid accent) | `primary` | the hand-off preview's user bubble |
| `variant="tinted"` | no intent prop, on the `end` side | the hand-off's user bubble; DECISIONS.md section 4.4 makes it the default |
| `variant="muted"` | no intent prop, on the start side | "muted for the other side": the hand-off preview's reply bubble |
| `variant="secondary"` | `secondary` | the neutral fill |
| `variant="outline"` | `outline` | a hairline, no fill |
| `variant="destructive"` | `destructive` | a failed send or an error |
| `variant="ghost"` | `ghost` | no frame, no padding, no cap |
| an eighth custom colour | dropped | there is no styling escape hatch; a new look is a new boolean added to the kit |
| `className` (all four parts) | dropped | `style` is `LayoutStyle` only |
| `data-align`, `data-variant`, `data-side` | dropped | DOM attributes; tests read roles and `testID` |
| BubbleContent `render` (button or anchor) | `onPress`, `href`, `external`, `disabled` | the kit `Pressable`; an anchor on the web; the family's link rule (DECISIONS.md section 3.11) |
| reactions `align="start"` | `reactionsStart` | default is the bubble's end corner |
| reactions `side="top"` | `reactionsTop` | default is the bottom edge |
| reactions `role="img"` with one label | `reactionsLabel` | omit it when the slot holds buttons |
| 80 percent cap, except ghost | the bubble's own row reserves 14 percent on the far side | the hand-off's 86 percent; section 5 |
| long words break | the kit `Text` inside a box that can shrink | section 6 |
| wide content clipped, own scroll wrapper | the box clips; `CodeBlock` and a Markdown table scroll inside themselves | no wrapper for the app to write |
| reactions take no layout space, "leave a wider gap" | the hanging part stays in flow, so nothing has to leave a gap | the component owns the room too |
| group keeps each bubble's own side | same | `BubbleGroup` only sets the gap |
| "one colour per side" | the default look is already one look per side | guidance in the docs page |
| Show more demo (Collapsible) | docs example: text and a kit `Button link` as children, app state | no prop |
| Read receipt demo (Tooltip) | docs example: a kit `Tooltip` in `reactions` | no prop |
| Error details demo (Popover) | docs example: a kit `Popover` in `reactions` | a sheet on a phone, as every anchored overlay is |
| suggested replies toast | dropped | the example calls its own handler |
| Base UI render prop | dropped | replaced by `onPress` and `href` |
| CSS `overflow-wrap`, `overflow: hidden` | text engine word breaking, `overflow: "hidden"` on the box | |
| absolutely positioned reactions with a negative offset | an in-flow slot with a negative margin the component owns | the `AvatarGroup` practice |
| Tooltip hover, Popover portal | the kit `Tooltip` and `Popover` | already cross-platform |
| CSS logical start and end | logical style keys and flex alignment | no `isRTL()` read |
| reaction set, suggested reply, error detail (data shapes) | `ReactNode` slot, `children` plus `onPress` or `href`, `ReactNode` | free content, DECISIONS.md section 3.2 |
| the bubble has no role; colour and side are visual only | a static bubble has no role on any platform; the docs say to name the sender in text, on `BubbleGroup` or on phase 05's `Message` | section 6 |
| icon-only buttons in the reactions slot need a label | the kit `Button`'s own `accessibilityLabel` | the docs examples pass one |
| "two to four short choices" for suggested replies | docs guidance on the Suggested replies example | no prop |

Names. `Bubble` and `BubbleGroup` are fixed by DECISIONS.md section 2. The four shadcn parts
become one component with a slot (DECISIONS.md section 3.1); `BubbleGroup` stays a second
export because it is a real container of several bubbles.

One intent axis. shadcn.io's seven values collapse to five booleans and a default. `tinted`
and `muted` are not props: they are what a bubble with no intent looks like on the `end` and
on the start side, which is the pairing shadcn.io recommends and the one the hand-off draws.
`muted` cannot be a prop of its own beside `secondary` because v4's `secondary` and `muted`
are one colour in both schemes (`src/style/tokens.ts:314`, `src/style/tokens.ts:316`,
`src/style/tokens.ts:354`, `src/style/tokens.ts:356`). Precedence follows Button's order
(`src/atoms/button/button.shared.tsx:208-216`): `primary`, `destructive`, `secondary`,
`outline`, `ghost`.

State. The bubble holds none. Side, intent, text, press handling, the open state of a "show
more" and the content of the reactions slot are the app's.

The cap. A component never sets its own width, so the bubble's root is FILL
(`src/style/sizing.ts:46`): a full-width row that aligns the box to its side and reserves 14
percent of itself on the far side with a percentage padding, the mechanism Chat's rows use
today (`src/organisms/chat/chat.styles.ts:59-60`). The box inside hugs its content and can
shrink. No node carries a `width` or a `maxWidth`, so the source rules at
`test/design-rules-source.test.ts:281` and `test/design-rules-source.test.ts:292` have
nothing to match. `ghost` drops the reserve and the box takes the whole row. This reads
DECISIONS.md section 4.4 ("the cap is the row's") as: the cap is the padding of the bubble's
own row node, never a size on the box. Section 12 records the alternative.

## 4. Canvas API

```tsx
import type { ReactNode } from "react";
import type { GestureResponderEvent } from "react-native";
import type { LayoutStyle } from "../../style/index.js";

export interface BubbleProps {
  /**
   * What was said. A string or number renders in the bubble's own body text, which the
   * reader can select; elements render as given, so text, a Button, a CodeBlock or a
   * Markdown reply compose inside one bubble.
   */
  children?: ReactNode;

  // Side.
  /**
   * The reader's own side: the box sits at the end of its row and tucks its bottom end
   * corner. Without it the bubble is on the start side. Inside a Message the row's side
   * wins and this is ignored.
   */
  end?: boolean;

  // Intent (pick one). Precedence: primary > destructive > secondary > outline > ghost.
  // With none, the bubble takes its side's default look: the accent's soft wash on the
  // end side, a raised neutral fill on a hairline on the start side.
  /** The solid accent fill with its contrast ink. */
  primary?: boolean;
  /** The destructive wash and ink: a message that failed to send, or an error. */
  destructive?: boolean;
  /** The neutral fill. */
  secondary?: boolean;
  /** A hairline and no fill. */
  outline?: boolean;
  /**
   * No frame: no fill, no padding, no corners and no cap, so the content takes the whole
   * row. For a long Markdown reply.
   */
  ghost?: boolean;

  // Reactions.
  /**
   * Content that hangs over the bubble's edge: emoji, a count, a read receipt, an icon
   * Button, a Popover. It sits over the bottom edge at the bubble's end corner. The bubble
   * owns the overlap and the room it needs; never add a margin after it.
   */
  reactions?: ReactNode;
  /**
   * Names a set of emoji once (for example "Reactions: thumbs up, fire"). The slot becomes
   * one image with this name and its content is hidden from assistive technology. Leave it
   * out when the slot holds a Button or a Popover, which name themselves.
   */
  reactionsLabel?: string;
  /** Hang the reactions over the top edge. */
  reactionsTop?: boolean;
  /** Put the reactions at the bubble's start corner. */
  reactionsStart?: boolean;

  // Press.
  /**
   * Press handler. Alone it makes the whole bubble a button, for a suggested reply; with
   * `href` it receives the link's press first and may call `event.preventDefault()` to route
   * in the app. Its text is its name. Do not put another control inside a pressable bubble.
   */
  onPress?: (event: GestureResponderEvent) => void;
  /**
   * Makes the bubble a link: a real anchor on the web. Native platforms have no anchors, so
   * pair it with an `onPress` that navigates, or pass `external`.
   */
  href?: string;
  /** With `href`: open in the system browser on every platform, and say so in the accessible name. */
  external?: boolean;
  /** A pressable bubble that cannot be pressed: dimmed, announced as disabled. */
  disabled?: boolean;
  /**
   * Replaces a pressable bubble's composed accessible name (its text, then the external
   * note). A static bubble ignores it.
   */
  accessibilityLabel?: string;

  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width: the parent layout container provides the bounds. */
  style?: LayoutStyle;
}

export interface BubbleGroupProps {
  /** Consecutive bubbles from one sender. Each keeps its own side. */
  children?: ReactNode;
  /** Names the run for a screen reader (for example "You said"); the group then takes the group role. */
  accessibilityLabel?: string;
  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width. */
  style?: LayoutStyle;
}

/** The coloured box around one piece of chat text, on the side of whoever said it. */
export declare function Bubble(props: BubbleProps): ReactNode;
/** A run of bubbles from one sender, set closer together. */
export declare function BubbleGroup(props: BubbleGroupProps): ReactNode;
```

- Axes. Side: `end`. Intent: `primary`, `destructive`, `secondary`, `outline`, `ghost`, one
  resolver, first match wins in that order. Reactions position: `reactionsTop` and
  `reactionsStart` are independent booleans. State: `disabled`.
- Controlled and uncontrolled: nothing to control. The bubble has no state.
- Callbacks: `onPress(event)` only.
- Links and press: `href`, `external` and `onPress` are the three props of DECISIONS.md
  section 3.11, with phase 01's rule for `TraceLine`: `href` is a link, `onPress` alone a
  button, both a link whose press the app handles first. `external` without `href` is ignored
  with a development warning. There is no `hrefAttrs`: `external` is the one cross-platform
  way to open a link outside the app.
- Names: `accessibilityLabel` is the kit's word for the name of one element or of a
  `role="group"` wrapper (`BadgeGroup`, `src/atoms/badge/badge.shared.tsx:542-543`), so
  `Bubble` and `BubbleGroup` take it. `label` is kept for a list or a transcript
  (`Feed`, `src/molecules/feeds/feeds.shared.tsx:119`).
- Sizing: `Bubble` and `BubbleGroup` are FILL. Neither adopts the measure axis: a bubble's
  width is its content's, inside the row it is given.
- Not offered: a size axis, a status prop, a `tone`. A failed send is `destructive`.

```tsx
// A compact thread without names or pictures.
<Column snug>
  <Bubble>Did the build pass?</Bubble>
  <Bubble end>Yes, in 42 seconds.</Bubble>
  <Bubble end destructive>The deploy did not start.</Bubble>
</Column>

// A run from one sender, with reactions on the last bubble.
<BubbleGroup accessibilityLabel="Oliver said">
  <Bubble>I pushed the fix.</Bubble>
  <Bubble reactions={thumbs} reactionsLabel="Reactions: thumbs up, twice">Can you review it today?</Bubble>
</BubbleGroup>

// Suggested replies: each bubble is a button.
<Column snug>
  <Bubble end outline onPress={() => send("Yes, rename it")}>Yes, rename it</Bubble>
  <Bubble end outline onPress={() => send("Keep the old name")}>Keep the old name</Bubble>
</Column>
```

## 5. Anatomy and look

Anatomy parts, in the order the docs spec lists them: `Bubble` (the box), `Content` (the
body text or the children), `Reactions` (the slot). The root row is layout and is not a part.

The hand-off has no `bubble` component. It draws bubbles inside `chat`
(`tools/v4/handoff/cv-kit-data.js:60`), so this component is drawn from the hand-off's chat
vocabulary and is declared as a repository component in `tools/v4/repository-components.ts`
(section 8). There is no reference presentation for it; the parity tooling treats it as
FlowEditor is treated.

**Implemented geometry (2026-12-06).** The owner’s subsequent geometry decision in
`DECISIONS.md` section 0 supersedes the original hand-off estimates elsewhere in this
plan. The rendered Bubble reference at 1280 and 390 is recorded in
`briefs/shadcn/measured/bubble.md`. The independent skin functions allow phase 08 to keep
Chat's existing metrics intact when it adopts this component.

| Part | Reference measurement | Canvas |
|---|---|---|
| Framed row | Hugs within 80% of its parent | Full-width row with a logical 20% reserve on the opposite side |
| Content | 12 horizontal and 8 vertical padding, 1 px border, 14 px radius on all corners | Same geometry, including the transparent border on filled intents |
| Body | 14 px, weight 400, line height 22.75 | Same metrics through kit Text |
| Ghost | Full width, zero padding and radius, transparent 1 px edge | Same, with clipping on the inner box |
| Group | 8 px between framed messages | 8 px |
| Reaction | 6 px edge overlap, 12 px corner inset, 24 px emoji pill, 2 × 6 padding | Same for text reactions. Element slots keep their own metrics. The exposed portion takes layout space to keep consecutive messages clear |
| Pointer state | Clickable content | Canvas hover, focus, ripple and press feedback, 0.4 disabled opacity |

Fill and ink per intent. The hand-off variable to token mapping is `briefs/kit-parts.md`
section 5.1:

| Intent | Fill | Edge | Ink | Hand-off source |
|---|---|---|---|---|
| none, `end` | `primary-soft` | none | `foreground` | user bubble, `tools/v4/handoff/cv-kit-code3.js:131` |
| none, start | `popover` | 1 px `border` | `foreground` | reply bubble, `tools/v4/handoff/cv-kit-data.js:61` |
| `primary` | `primary` | none | `primary-foreground` | preview user bubble, `tools/v4/handoff/cv-kit-data.js:61` |
| `destructive` | `statusColors(tokens, "error").wash` | none | `statusColors(tokens, "error").ink` | the `bad` tone, `tools/v4/handoff/cv-kit.js:17`; `src/style/status.ts:38` |
| `secondary` | `secondary` | none | `foreground` | the fill of the hand-off's `mute` tone (`--sf3`, whose own ink is `--tx2`), `tools/v4/handoff/cv-kit.js:17`; fill and `foreground` ink as Chat's `assistant` bubble, `src/organisms/chat/chat.styles.ts:153-154` |
| `outline` | none | 1 px `border` | `foreground` | the reply bubble's hairline alone |
| `ghost` | none | none | `foreground` | the unframed reply, `tools/v4/handoff/cv-kit-code3.js:131` |

The intent's ink reaches glyphs inside the bubble through `InkProvider`
(`src/style/ink.tsx:31`), so an `Icon` in a `primary` bubble takes the contrast ink.

Skins. Neither platform ships a chat bubble control, so under design-language rule 4 the iOS
and Android skins are the web skin: `iosSkin` and `androidSkin` alias `webSkin`, as Chat's do
(`src/organisms/chat/chat.styles.ts:157-158`). The bubble composes no platform control, so
its three entries inject no parts and the component is not divergent: it needs no entry in
`docs/src/core/platform-skins.ts` and its `PLATFORM-REFERENCES.md` row is `Shared`. Text
uses the platform's own face through the kit `Text`.

Solid and glass. A bubble is a content pane (DECISIONS.md section 8). The box is the node
that paints, and when pressable it also owns the tap, so it keeps its node and renders a
`GlassPane` behind its content (`src/style/glass-surface/glass-pane.tsx:99`) with
`paneStyle` (`src/style/glass-surface/glass-pane.tsx:174`):

- `layer="content"`, `static` unless the bubble is pressable, `shape` the box style.
- `tint`: `primary-soft` for the default on `end` (as Chat passes today,
  `src/organisms/chat/chat.shared.tsx:466`), the `secondary` fill for `secondary`, the error
  wash for `destructive`. The default on the start side passes no tint and takes the layer's.
- `brand`: `tokens.primary` for `primary`, the way Badge's brand fill is passed
  (`src/atoms/badge/badge.shared.tsx:497`).
- Under glass the start-side hairline drops (the material's rim is the edge), which
  `paneStyle` already does.
- `outline` and `ghost` render no pane: they are unfilled variants and inherit their
  surroundings.
- In solid mode `GlassPane` renders nothing and `paneStyle` returns the skin's style, so the
  tree holds no material node. On the web an in-page surface keeps its solid skin in glass
  mode, so the web bubble is the solid look in both modes.

## 6. Behaviour

State machine. A static bubble has no states. A pressable bubble has rest, hovered (pointer
that can hover), focused (keyboard), pressed and disabled, all owned by the kit `Pressable`
and the skin.

Side. `end` is resolved in exactly one place in the shell (`const onEnd = !!props.end`).
Phase 05 changes that one line to `const onEnd = useMessageSide() ?? !!props.end;`, reading
the Message side context it creates in `src/style/message-side.tsx` (`MessageSideProvider`
and `useMessageSide()`, kit-internal and imported by path). This phase creates no context and
imports none: the edit to `src/atoms/bubble/bubble.shared.tsx`, its case in
`test/bubble.test.tsx` and the sentence on the Bubble docs page are all phase 05's (its
section 8, steps 1, 7 and 18). Nothing else about
the side moves. The side decides the row's alignment, which edge carries the cap and which
bottom corner is tucked. All three use logical keys and flex alignment, so a right-to-left
layout mirrors them with no `isRTL()` read.

Text.

- Each string or number child renders in the kit `Text` with the body style and
  `selectable`, as Chat renders the user's text today
  (`src/organisms/chat/chat.shared.tsx:464`). A pressable bubble's text is not selectable.
- Long words break. The box and the row both carry `minWidth: 0` and can shrink, so the text
  is measured against the row. React Native's text engines break a word longer than the line
  at a character, and React Native Web's `Text` sets `wordWrap: "break-word"`
  (`node_modules/react-native-web/dist/exports/Text/index.js:158`).
- Wide content. The box clips. `CodeBlock` and a Markdown table scroll horizontally inside
  themselves, so the app writes no wrapper. Content that cannot scroll is clipped at the
  bubble's edge; the docs page says so.
- Streaming. Text that grows re-wraps the box; nothing animates. A bubble has no caret and
  no running state (the row's typing line is phase 05's).

Children. The box is a column with a 6 gap that publishes its layout axis
(`LayoutAxisProvider` with `columnAxis`, `src/style/sizing.ts:79` and
`src/style/sizing.ts:98`), so a HUG child such as a `Button` keeps its own width.

Press.

- `onPress` without `href`: role `button`. With `href`: role `link`, a real anchor on the
  web, and `onPress` receives the press first and may call `event.preventDefault()` to route
  in the app (the Chip contract, `src/atoms/chip/chip.shared.tsx:137-142`).
- `external` with `href`: the web anchor carries a new-tab target and `noopener noreferrer`. Modifier clicks and normal browser navigation follow TraceLine’s shared link helper. On native the handler runs before the system browser opens.
- An internal `href` without `onPress` is disabled on native through the shared TraceLine link helper. A development warning says to pair
  it with `onPress` or pass `external`.
- `disabled` suppresses the press and the anchor and sets the disabled state.
- The reactions slot sits outside the `Pressable`, so a Button in it is never nested inside
  the bubble's own control.
- The box is at least the platform's touch target tall through hit slop, not through a
  bigger box: the skin declares `minTarget: platformMinTarget()`
  (`src/style/touch-target.ts:64`) and the shell derives the slop as Badge's link does
  (`src/atoms/badge/badge.shared.tsx:504-506`). On the web the value is null and nothing is
  added, which `test/touch-target-coverage.test.ts:168-207` accepts for an aliased skin.

Keyboard map (a static bubble is not a stop):

| Key | On | Effect |
|---|---|---|
| Tab, Shift+Tab | a pressable bubble | moves focus onto and off it |
| Enter | a button bubble | activates |
| Space | a button bubble | activates |
| Enter | a link bubble | follows the link: the browser's own anchor activation, since the bubble always carries its `href` (`src/style/pressable.tsx:104-116`) |

Focus. On the web the browser draws the keyboard focus ring around the box and the kit
`Pressable` themes it in the palette's `ring` colour, 2 px off the control
(`src/style/pressable.tsx:7-11`, `src/style/pressable.tsx:138-140`); iOS and Android own focus
on their side. The bubble moves focus nowhere.

Roles and labels.

- Static bubble: no role on any platform. Its text is read as text.
- Pressable bubble: `button` or `link`, named by its text, or by `accessibilityLabel` when
  given. An external link says so: string children give the name "<text>, opens in the
  browser", the words phase 01 uses; with element children the kit cannot compose a name, so
  a development warning asks for an `accessibilityLabel` that says it. `aria-disabled` and
  the disabled accessibility state when `disabled`.
- Reactions with `reactionsLabel`: the slot is `role="img"` with the label as
  `aria-label` and `accessibilityLabel`, `accessible` on native, and its children are hidden
  (`aria-hidden`, `accessibilityElementsHidden`, `importantForAccessibility` as Chat hides
  its dots, `src/organisms/chat/chat.shared.tsx:241`). Without the label the slot has no
  role and its controls speak for themselves.
- `BubbleGroup` with `accessibilityLabel`: `role="group"` carrying the name, the BadgeGroup
  practice (`src/atoms/badge/badge.shared.tsx:566-573`). Unnamed, it is a plain column.
- No live region. A new bubble is announced by the list that owns it (phase 03).

Pointer and touch. The hover state comes from `useHover` (`src/style/hover.tsx:82`), as
Chip's does, and the brightening is declared through `webHover` (`src/style/hover.tsx:68`),
so the aliased native skins carry none. Android draws the ripple through
`RippleClip` and `paneRipple`, as Card does. No overlay is involved, so there is no phone
presentation; a Popover or Tooltip placed in `reactions` brings its own.

## 7. Motion

Nothing in the bubble animates on a timer. Hover is a state change of one `filter` value and
press is `pressDim`; neither has a duration of its own, and there is no table to add. Reduce
Motion has nothing to remove.

Tuning harness. The bubble adds no tunable. Its glass look reuses the content layer exactly
as Chat's bubble does, and its hover value is Chip's. The phase still records one version 2
row in `tools/native/liquid-motion.md` for the shipped docs page (`components/bubble`, glass,
iOS), with "not traced (static)" for frames and "no reference" in the reference column, the
form FlowEditor's rows use, because the glass material is judged by eye.

## 8. Work breakdown

1. Styles. Create `src/atoms/bubble/bubble.styles.ts` with:
   - `BubbleIntent`: `"default" | "primary" | "destructive" | "secondary" | "outline" | "ghost"`.
   - `BubbleSkin`: `row(end, ghost)` (the alignment and the cap), `box(tokens, intent, end)`
     (fill, edge, corners read as `platformShape.web.bubble` and
     `platformShape.web.bubbleTail`, padding, clip), `tint(tokens, intent, end)` and
     `brand(tokens, intent)` for the pane, `body(tokens, intent)` (the text style),
     `ink(tokens, intent)`, `hoverBrightness` (through `webHover`), `disabledOpacity`,
     `minTarget: platformMinTarget()`, and `reactions` (`overlap`, `inset`).
   - `GROUP_GAP = 6`, exported for `BubbleGroup`.
   - `webSkin`, then `export const iosSkin = webSkin; export const androidSkin = webSkin;`.
   The skin is functions, not numbers, so phase 08 can build a private bubble from a
   modified skin (section 9).
2. Shell. Create `src/atoms/bubble/bubble.shared.tsx` with `BubbleProps`,
   `BubbleGroupProps`, the exported resolver `intentOf(p: BubbleProps): BubbleIntent`,
   `createBubble(skin)` and `BubbleGroup` (declared and documented here, as `BadgeGroup` is).
   The tree: root `View` (`useFillStyle("Bubble")`, `skin.row`, `style`, `testID`) holding a
   hugging column, which holds the box and the reactions slot. The box is a `View`, or a
   `RippleClip` around the kit `Pressable` when `onPress` or `href` is given, with
   `GlassPane` first, then the children inside `MaterialBehind rendered={isGlass(theme)}`
   (`src/style/glass-surface/material-behind.tsx:32`, `src/style/glass-fill.ts:46`; Card wraps
   its arbitrary content the same way, `src/molecules/card/card.shared.tsx:581-583`, so a
   control placed inside keeps its Android ripple over the pane), `InkProvider` and
   `LayoutAxisProvider`. On the pressable form the hover state comes from
   `useHover(skin.hoverBrightness != null)` with its `target` spread on the `RippleClip`, as
   Card and Chip do (`src/atoms/chip/chip.shared.tsx:451`). The
   reactions `View` follows the box (or precedes it for `reactionsTop`, with `zIndex: 1`),
   aligned to the corner with the negative margin. Anatomy parts through `useAnatomyPart`
   taken before an `AnatomyScope`. The theme comes from
   `useMaterialTheme({ static: !pressable, layer: "content" })`
   (`src/style/glass-surface/use-material-theme.ts:35`).
3. Entries. Create `src/atoms/bubble/bubble.tsx` (`export const Bubble = createBubble(webSkin)`
   with the JSDoc summary, `export { BubbleGroup }`, the two prop types). Then
   add `src/atoms/bubble/bubble.ios.tsx` and `src/atoms/bubble/bubble.android.tsx` the same way
   with `iosSkin` and `androidSkin`.
4. Barrel. In `src/atoms/index.ts` add `export * from "./bubble/bubble.js";`.
5. Docs page. Write `src/atoms/bubble/bubble.md` (outline below).
6. Docs registration.
   - `docs/src/core/data/components.ts`: add `{ slug: "bubble", name: "Bubble", category: "Atoms" }`
     directly after phase 03's `message-scroller` row and before the `flow-editor` row
     (`docs/src/core/data/components.ts:11`), the order DECISIONS.md section 9 requires.
   - `docs/src/data/nav.config.json`: add `{ "slug": "bubble", "label": "Bubble", "icon": "message-circle" }`
     after the `message-scroller` entry phase 03 adds, in the group that holds `chat`
     (`docs/src/data/nav.config.json:494`).
   - `docs/src/core/live-scope.ts`: add the import and the scope entries for `Bubble` and
     `BubbleGroup`.
7. Repository declaration, in `tools/v4/repository-components.ts`:
   - In `REPOSITORY_COMPONENTS`, directly after phase 03's `"message-scroller"` entry and
     before the `"flow-editor"` entry, declare
     `bubble: { section: "Surfaces & data", after: "message-scroller", props: "BubbleProps", tier: "atom", spec: { k: "children=Can you rename the button?;@Intent:-|primary|secondary|outline|destructive|ghost;end?1;reactions^=thumbsUp", an: ["Bubble", "Content", "Reactions"], kb: "button", w: "fill" } },`.
     `kb: "button"` is the hand-off's own pattern (`tools/v4/handoff/cv-kit.js:101`), so no
     `REPOSITORY_KEYBOARD` row is added (a row under a hand-off key throws,
     `tools/v4/derive-detail-specs.ts:304-305`).
   - In the `c-conversation` entry of `REPOSITORY_CARDS` that phase 03 declares, append
     `"bubble"` to `links` and `"Bubble"` to `groupNames`.
   - In `ConversationCard` in `docs/src/sections/data.tsx` (phase 03), add `Bubble` to the kit
     import and render each row's text as a `Bubble`, `end` on the anchored rows, in place of
     the `Card` and the `Typography`; then add one `end outline` suggested reply after the
     last row.
8. Platform reference. Add the row
   `| bubble | Shared | Built | (none: iOS has no message bubble control; the Messages thread is an app composition) | (none: Material 3 has no message bubble component) | [bubble (Web)](https://www.shadcn.io/ui/bubble) (shadcn.io Bubble: the box around one piece of chat text, on its sender's side, with reactions and a pressable suggested-reply form) |`
   to `PLATFORM-REFERENCES.md`, beside the chat row. No three-up registration: `Bubble` and
   `BubbleGroup` inject no platform part and alias the web skin, so
   `docs/src/core/platform-skins.ts` is unchanged (`bun run --cwd docs check:skins` confirms).
9. Public API. In `tools/api/manifest.ts` add
   `Bubble: { kind: "component", docs: "components/bubble" }`, the same for `BubbleGroup`, and
   `BubbleProps` and `BubbleGroupProps` as `{ kind: "type", docs: "components/bubble" }`.
10. Materials. In `tools/materials/manifest.ts` add two rows in the form of the Badge rows
    (`tools/materials/manifest.ts:16-17`):
    - `{"name": "Bubble", "tier": "atoms", "family": "bubble", "docsRoute": "components/bubble", "roles": ["static", "liquid", "inherited"], "target": "G content pane for a filled bubble; L only for a pressable bubble; I for outline and ghost", "unpaintedVariants": "outline and ghost stay unfilled; text and reactions are never materialized", "verification": ["solid-appearance", "glass-appearance", "mode-switch", "accessibility-fallback", "runtime-capability", "semantic-state"]}`.
    - `{"name": "BubbleGroup", "tier": "atoms", "family": "bubble", "docsRoute": "components/bubble", "roles": ["inherited"], "target": "I bubble run layout; each Bubble owns its pane.", "unpaintedVariants": "No independent pane; preserve structural, text, media and data anatomy.", "verification": ["inherited-composition", "semantic-state"]}`.
11. Interactions. In `tools/interactions/registry.ts` add `"bubble"` to `inventory` and the
    evidence row to add: `{ id: "bubble-press", components: ["bubble"], layer: "unit-web", file: "test/bubble.test.tsx", test: "a pressable bubble is a button named by its text and reports the press" }`.
    In `e2e/support/state-recipes.ts` add
    `bubble: { hover: hover("suggestedreplies", byRole("button", "Yes, rename it")), focus: focus("suggestedreplies", byRole("button", "Yes, rename it")), pressed: pressed("suggestedreplies", byRole("button", "Yes, rename it")), disabled: disabled("suggestedreplies", byRole("button", "Rename all of them")) }`,
    the example key formed as Chat's is (`e2e/support/state-recipes.ts:2433-2440`) and the
    form of Chip's entry (`e2e/support/state-recipes.ts:2057-2061`). The shell's source gives
    a hover (`useHover`), a tab stop and a press (the `Pressable`) and a disabled state
    (`disabled` on it), so `tools/audit/state-recipes.test.ts` requires all four
    (`tools/audit/state-recipes.test.ts:140-153`). That test also pins the list of
    `useHover` readers: add `"bubble"` between `"badge"` and `"button"` in the array at
    `tools/audit/state-recipes.test.ts:152`.
12. Audit plan. In `tools/audit/plan-specifics.ts` add
    `{ slug: "bubble", families: ["data-display", "actions"], native: "shared", specifics: ["one look per side with no intent", "the cap is the row's padding, never a width", "reactions overlap owned by the component", "a pressable bubble's target reaches 44 / 48 through slop", "RTL mirrors side, cap and tucked corner"] }`.
13. Axes. In `tools/axes/registry.ts` import `intentOf as bubbleIntent` and add
    `subject({ id: "Bubble.intent", components: ["Bubble"], pages: ["bubble"], resolver: "src/atoms/bubble/bubble.shared.tsx#intentOf", members: ["primary", "destructive", "secondary", "outline", "ghost"], resolve: bubbleIntent })`.
14. Shape roles. In `tools/tokens/shape-roles.ts` add `"atoms/bubble": ["bubble", "bubbleTail"]`
    to `COMPONENT_ROLES` (`tools/tokens/shape-roles.ts:360`). No radius is added. No entry in
    `tools/tokens/type-roles.ts`: the only text is 14 px.
15. Tests. Write `test/bubble.test.tsx` (section 10); add `Bubble` and `BubbleGroup` rows to
    `CASES` in `test/skins-smoke.test.tsx` (`{ name: "Bubble", dir: "atoms/bubble", file: "bubble", children: "Hello" }`
    and a `BubbleGroup` row whose children function builds two bubbles); add a `Bubble` case
    to `test/anatomy-parts-data.test.tsx`.
16. Generators, in this order: `bun run v4:specs`, `bun tools/v4/derive-showcase.ts`,
    `bun run docs:gen`, `bun run agent-docs:gen`, `bun run designmd:gen`, `bun run axes:record`,
    `bun run check:api --write-snapshot`.
17. Size. Build and read the three gzip totals before and after; raise `JS_MAX_GZIP`
    (`scripts/check-size.ts:153`) in the same commit only if the ceiling is crossed, with a
    comment in the file's existing form.
18. Changeset. Add `.changeset/bubble.md`:

```md
---
"@nannier/canvas": minor
---

Add Bubble and BubbleGroup, a new public atom: the coloured box around one piece of chat text, on the reader's side with `end`, in five intents or its side's default look, with a reactions slot that hangs over its edge and a pressable form for suggested replies. Minor justification: two new public components (Bubble, BubbleGroup) with their types (BubbleProps, BubbleGroupProps), which Message and Chat build on.
```

The docs page, `bubble.md`:

- Title `# Bubble`; lead: "The coloured box around one piece of chat text, on the side of
  whoever said it."
- Usage: a start bubble and an `end` bubble in a `Column snug`.
- Variants, one fence each: Intents (the five booleans and the two defaults); Ghost with a
  `Markdown` reply; Group (`BubbleGroup`); Reactions (a `Badge` holding the emoji and the
  count in `reactions`, with `reactionsLabel`; then `reactionsTop` and `reactionsStart`);
  Suggested replies (three `end outline` bubbles with `onPress`, "Yes, rename it", "Keep the
  old name" and a `disabled` "Rename all of them", which the state recipes of step 11 name;
  the prose says to offer two to four short choices); Link (`href` with `onPress`, and an
  `external` link); Show
  more (`Stateful` holding a boolean, the cut text and a `Button link small` as children);
  Read receipt (a `Tooltip` in `reactions`); Error details (a `destructive` bubble with a
  `Popover` in `reactions`); Wide content (a `CodeBlock` inside a bubble).
- Do and Don't: pass `reactions` instead of positioning a Badge with a negative margin; use
  `end` once per side and keep one look per side; do not put a Button inside a pressable
  bubble; name the sender in text or on the group, never by colour.
- Every tag used is already in the live scope (`docs/src/core/live-scope.ts:19`,
  `docs/src/core/live-scope.ts:22`, `docs/src/core/live-scope.ts:36`,
  `docs/src/core/live-scope.ts:42`, `docs/src/core/live-scope.ts:76`,
  `docs/src/core/live-scope.ts:101`, `docs/src/core/live-scope.ts:104`,
  `docs/src/core/live-scope.ts:151`) except the two this phase adds.
- The page names no mobile platform, so it needs no `only` blocks.

## 9. Chat integration

`ChatMessage` draws its user bubble with `Bubble` from phase 08 on. Nothing in Chat changes
in this phase. What phase 08 must do for the bubble, with no visible change:

1. Chat keeps its row paddings (`userRow`, `assistantRow`, `assistantUserRow`,
   `assistantAssistantRow`, `src/organisms/chat/chat.styles.ts:59-60` and
   `src/organisms/chat/chat.styles.ts:125-126`), because they cap the whole turn (the
   attachments, the notice and the actions too), not only the bubble. So Chat's bubbles must
   reserve nothing themselves. Chat builds two private bubbles with `createBubble` from a
   modified skin, the way it builds `AssistantMarkdown`
   (`src/organisms/chat/chat.shared.tsx:223-226`):
   - thread bubble: provide Chat’s existing 16 and 4 logical corner radii, 13 × 9 padding, 14 / 21.7 text, and row alignment with no percentage padding. The public Bubble uses the measured geometry above;
   - desk bubble (the `assistant` layout): the same `row`, and `box` and `body` returning
     today's `assistantMessage` and `assistantBody` values
     (`src/organisms/chat/chat.styles.ts:153-154`): the `muted` fill, the `assistantBubble`
     corner on all four corners, 16 by 12, 15 / 21. Its `tint` is `tokens.muted`.
2. In `SpokenRow` replace the `GlassSurface` at
   `src/organisms/chat/chat.shared.tsx:465-467` with the private bubble holding
   `message.content` as a string child. Pass no `end`: phase 05 lands before phase 08, and
   the bubble reads the side from the `Message` around it (phase 05, section 9, step 4). Use no intent for the thread bubble (the private thread skin restores Chat’s look:
   `primary-soft`, 16 with a 4 tail, 13 by 9, 14 / 21.7) and `secondary` for the desk bubble.
3. Replies and the terminal layout stay unframed: no bubble, as today.
4. The body anatomy target keeps wrapping the bubble
   (`src/organisms/chat/chat.shared.tsx:483`); the bubble sits inside Chat's `AnatomyScope`
   (`src/organisms/chat/chat.shared.tsx:640`), so its own parts register nothing and
   `test/anatomy-parts-data.test.tsx:52-58` keeps passing.
5. Styles and tests. `ChatSkin.message` is no longer read once the thread bubble comes from
   the Bubble skin: delete it, point `test/chat-look.test.ts:36-37` at the Bubble skin's box
   (the same numbers), and drop `bubble` and `bubbleTail` from
   `COMPONENT_ROLES["organisms/chat"]` (`tools/tokens/shape-roles.ts:425`). Keep
   `assistantMessage`, `assistantBody` and the `assistantBubble` role, which the desk skin
   reads, and `ChatSkin.body` and `label` (`test/chat-look.test.ts:38-39`), which plain
   replies and the questions still read (`src/organisms/chat/chat.shared.tsx:339`, `:341`,
   `:462`).
6. Check by capture, before and after, the default and `assistant` layouts in solid and
   glass on the three platforms: the user bubble's box, its text and the things under it
   must not move.

A consequence for this phase: the skin interface must let `row`, `box`, `body` and `tint` be
replaced independently. That is why step 1 of section 8 makes them functions.

## 10. Tests and verification

`test/bubble.test.tsx` (import from `src/atoms/bubble/bubble.tsx`, render inside
`ThemeProvider`):

- side: the row aligns to the start by default and to the end with `end`; the cap is
  `paddingEnd: "14%"` or `paddingStart: "14%"`; the tucked corner is unmodified on all sides; no node carries a `width` or `maxWidth` other than FILL's.
- intent: `intentOf` returns the first match in the documented order for every pair; with no
  intent the box is `primary-soft` on `end` and `popover` on a `border` hairline on start;
  `ghost` has no fill, padding, corner or cap.
- text: a string child renders in one selectable body text at 14 / 21.7; an element child
  renders as given; the box carries `minWidth: 0` and `overflow: "hidden"`.
- press: `onPress` gives a `button` named by its text and reports the press once (the `it`
  carries the exact title the interaction evidence of section 8 step 11 names, "a pressable
  bubble is a button named by its text and reports the press", which
  `tools/interactions/check.ts:54` looks up); `href`
  gives a `link` whose element is an anchor; with `onPress` the handler receives the event
  first and a prevented default stops the anchor; `external` adds the new-tab attributes,
  calls `Linking.openURL` after the handler and ends the name of a text bubble in "opens in
  the browser"; `disabled` blocks the
  press, sets `aria-disabled` and drops the anchor; a static bubble has no role and is not a
  tab stop.
- reactions: the slot renders after the box, or before it with `reactionsTop`; it aligns to
  the end corner, or the start with `reactionsStart`; with `reactionsLabel` it is an `img`
  with that name and its children are hidden; it is not inside the pressable.
- group: `BubbleGroup` renders its children 6 apart, has no role unnamed and is a `group`
  with the name when `accessibilityLabel` is given; it changes no bubble's side.
- material: in solid mode the tree holds no pane node; on the web harness `ThemeProvider
  glass` keeps the solid skin (the in-page "design" fallback,
  `src/style/glass-surface/material-resolution.ts:57`) and mounts none; under
  `frostInPageSurfaces()` (`test/fixtures/material-platform.ts:36`, the fixture
  `test/atom-material-roles.test.tsx` uses) a filled bubble mounts one content pane and
  `outline` and `ghost` mount none.
- skins: `iosSkin` and `androidSkin` are the web skin.

Focused commands (`briefs/kit-conventions.md` section 16.1):

```bash
bun test ./test/bubble.test.tsx
bun test ./test/skins-smoke.test.tsx ./test/anatomy-parts-data.test.tsx ./test/axes.test.ts
bun test ./test/design-rules-shells.test.ts ./test/design-rules-source.test.ts ./test/design-rules-shape.test.ts ./test/design-rules-type-floors.test.ts
bun test ./test/touch-target-coverage.test.ts ./test/platform-references.test.ts ./test/native-roles.test.ts
bun test ./tools/audit/state-recipes.test.ts ./tools/audit/checklists.test.ts ./tools/docgen/doc-structure.test.ts
bun test ./test/docs-showcase.test.ts ./test/detail-specs.test.ts ./test/detail-presentation.test.ts ./test/docs-library.test.ts ./test/docs-rooms.test.ts ./test/docs-navigation.test.ts
bun run check:api && bun run check:materials && bun run check:interactions && bun run v4:specs:check
bun run check:docs-components
bun run --cwd docs check:skins && bun run --cwd docs check:nav
bun run typecheck
```

Once per phase: `bun run docs:gen:check`, `bun run agent-docs:gen:check`, `bun run designmd:gen:check`,
and `bun run --cwd docs typecheck` (`bun run typecheck` covers the kit, `tools/axes` and
`tools/tokens`, not `docs/src/sections/data.tsx` or the live scope).

Visual matrix, at `components/bubble` and on the `c-conversation` card of the Data page:

- web, iOS and Android; light and dark; solid and glass; violet and one other palette.
- widths: 1440, 768, 390, and a 320 wide container (the cap is a share of the row, so the
  bubble must stay readable there).
- each intent on both sides; a 200 character unbroken string; a `CodeBlock` wider than the
  bubble; reactions on each edge and corner; a pressable bubble at rest, hovered, focused,
  pressed and disabled.
- a right-to-left layout on one native platform and on the web: side, cap and tucked corner
  mirror.
- VoiceOver and TalkBack: a static bubble reads its text; a pressable one is a button or a
  link; a labelled reaction set is one stop.

The report ends with the Preview block for `components/bubble`.

## 11. Acceptance criteria

- [x] `Bubble` and `BubbleGroup` are exported from `@nannier/canvas` with their prop types,
      and nothing else from the directory is public.
- [x] No string enum, no `style` restyling, no width prop. Intent is five booleans with the
      precedence `primary`, `destructive`, `secondary`, `outline`, `ghost`, registered in
      the axes registry.
- [x] With no intent the bubble uses the side’s Canvas fill and the measured shared geometry.
- [x] The cap is the row's 20 percent padding. No `width` or `maxWidth` is written. `ghost`
      has no cap.
- [ ] A long unbroken word wraps inside the bubble on the three platforms. A `CodeBlock`
      scrolls inside it.
- [x] `reactions` hangs over the edge with no margin written by the caller, and the content
      after the bubble never collides with it.
- [x] `onPress` and `href` give a button and a link with the kit's press, hover, focus ring,
      ripple and touch target. `href`, `external` and `onPress` follow DECISIONS.md section
      3.11: the handler runs first and may prevent the default, and an external link opens
      outside the app on every platform and says so in its name. The side resolves in one
      place in the shell.
- [x] iOS and Android render the web skin; the three entries exist; the row in
      `PLATFORM-REFERENCES.md` is `Shared`.
- [x] Solid mode mounts no material node. Glass mounts one content pane for a filled bubble
      and none for `outline` and `ghost`.
- [x] A right-to-left layout mirrors the alignment and width reserve with no `isRTL()` read in the component.
- [ ] The docs page, the detail spec, the showcase card link and demo, and every registry in
      section 8 are in place; the generators were run in order.
- [ ] The focused commands pass. The visual matrix was looked at. The changeset is a minor
      naming only `@nannier/canvas`.

See [the implementation and verification report](../reports/04-bubble.md) for observed browser measurements and outstanding native checks.

## 12. Risks and open questions

1. Where the cap lives. DECISIONS.md section 4.4 says the cap is the row's. This plan puts
   it on the bubble's own row node, so a standalone bubble is capped and a Markdown reply in
   a Message is not. The alternative is a cap on `Message` for the whole turn. Recommended:
   keep it on the bubble. A turn-wide cap would cap code blocks, tables and every later
   `body` part, and the `assistant` layout already leaves replies uncapped
   (`src/organisms/chat/chat.styles.ts:126`). Chat keeps its own turn-wide padding in phase
   08, so Chat does not change either way.
2. 86 percent, not 80. shadcn.io caps at 80 percent; the hand-off caps at 86. Recommended:
   86, because the hand-off is the look authority and Chat already draws it.
3. A percentage padding needs a definite parent. In a content-sized parent the reserve
   cannot resolve and the text would wrap early. `useFillStyle` already warns for a FILL
   child in a hugging cell (`src/style/sizing.ts:244`). Recommended: accept it and say in the
   docs page that a bubble goes in a Column, a `BubbleGroup` or a `Message`. Phase 08's
   private bubbles carry no percentage padding for the same reason.
4. No public way to drop the cap on a framed bubble. Chat does it with a private skin.
   Recommended: do not add a `block` prop until a second consumer needs one.
5. Numbers that are not hand-off measurements of a bubble: the reactions overlap (10, the
   avatar stack's) and corner inset (8), and the group gap (6, the gap between the parts of
   one turn). The hand-off draws no reactions and no run. Recommended: ship these and judge
   them on the docs page; they live in the skin, so a change is one line.
6. Reactions take layout room. shadcn.io's take none. Recommended: keep them in flow. An
   absolutely placed slot would overlap the next row on native, where nothing can leave "a
   wider gap" for it automatically.
7. The start-side default uses the `popover` token as a fill, because that is the token the
   hand-off's `--sf2` maps to (`briefs/kit-parts.md` section 5.1). In the light scheme it
   equals the card fill (`src/style/tokens.ts:350`, `src/style/tokens.ts:352`), so on a card
   the bubble is told apart by its hairline only. Recommended: keep the hand-off's value and
   look at it on the light Data page; if it reads too flat, the owner picks between
   `secondary` and the hairline.
8. `muted` is not a prop. It is the start-side default, and `secondary` covers the neutral
   fill. If the owner wants `muted` as a word, it would be an alias of `secondary`, which the
   kit avoids. Recommended: no alias.
9. The anatomy figure fills `reactions` through the knob `reactions^=thumbsUp`. The hand-off
   already uses an icon knob on a slot not named `icon` (Chip's `trailing^=`,
   `tools/v4/handoff/cv-kit-controls.js`), and the detail page reads an icon knob's value
   from any prop (`docs/src/ui/detail/example-knobs.ts:64-68`), but this knob was not run.
   Recommended: confirm with `bun run v4:specs` and the detail page; if it does not render,
   drop `Reactions` from `an` and from the anatomy test.
10. The state recipe's example key (`suggestedreplies`) follows Chat's `longconversation`
    by analogy. Recommended: read the key the generated example gets after `bun run docs:gen`
    and correct the recipe before running `tools/audit/state-recipes.test.ts`.
11. Nested controls. A Button inside a pressable bubble is invalid. The kit has Card's
    `interactiveContents` for that case (`src/molecules/card/card.shared.tsx:571`).
    Recommended: do not add it here; the docs Don't covers it and a suggested reply is text.
12. Size. A new atom adds to every build. Recommended: measure and raise the ceiling in the
    same commit only if needed (DECISIONS.md section 10).
13. No `hrefAttrs`. `Button` and `Chip` forward the web anchor attributes
    (`src/atoms/button/button.shared.tsx:57`, `src/atoms/chip/chip.shared.tsx:157`); the
    family's links take `external` instead (DECISIONS.md section 3.11), which works on the
    three platforms. A link bubble therefore cannot set `download` or a custom `rel`.
    Recommended: keep the one rule; a suggested reply is not a download.
