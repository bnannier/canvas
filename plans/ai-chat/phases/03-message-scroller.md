# Phase 03: Message Scroller → MessageScroller, MessageScrollerItem

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/message-scroller |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/message-scroller.md` |
| Kind | New kit component |
| Canvas exports | `MessageScroller`, `MessageScrollerItem`; types `MessageScrollerProps`, `MessageScrollerItemProps`, `MessageScrollerHandle`, `MessageScrollerScrollOptions`, `MessageScrollerScrollable`, `MessageScrollerVisibility` |
| Tier and directory | `src/organisms/message-scroller/` |
| Docs page | `components/message-scroller`, new |
| Depends on | 02 (the engine imports `atTail`, `followsAfterScroll` and `TAIL_TOLERANCE` from `src/style/tail-follow.ts`, the module that phase creates, so the follow rules and the 48 px tolerance are written once). Its docs entry and its showcase card also chain behind the `trace` entry and the `c-agent-trace` card, which is ordering and not a dependency |
| Unblocks | 08 (`ChatThread` moves onto it). The conversation phases file their docs entries behind `message-scroller` and extend the `c-conversation` card this phase creates, which is ordering and not a dependency |
| Size | L: anchoring, following and prepending on three platforms with every piece of scroll state outside React, a ref handle (the kit's first), and a new showcase card |
| New capability needed | none |

## 1. What the shadcn component does

The scrolling part of a chat transcript. A row flagged as the start of a turn, usually the
question just sent, comes to rest near the top of the view with the end of the previous answer
still showing above it, and the reply grows into empty room held below it. Older rows loaded
above never move what the reader is looking at, and a reply can be followed to its end until
the reader scrolls away.

Parts:

- Provider. Holds the configuration (follow on or off, the opening position, an 8 px edge
  threshold, a scroll margin of 0, a 64 px previous-row peek) and the scroll state, so the hooks
  work anywhere under it, also outside the scroller's frame.
- Root. Fills its parent and mirrors three state attributes: a programmatic scroll is in flight,
  the opening scroll is still pending, and which edges can be scrolled toward.
- Viewport. The scrolling element: a focusable region named "Messages". It owns the switch that
  preserves the reader's place when rows are prepended, on by default.
- Content. The column of rows: a `log` live region that announces added rows only, with a busy
  flag, and an internal spacer after the last row.
- Item. One row, with a stable id and an optional anchor flag. Off-screen rows skip layout and
  paint and stay in the document.
- Button. Jumps to the end (default) or the start. Built on Button, small icon size, secondary
  look, replaceable content and render target.
- Three hooks: scroll commands, edge state, and reading position.

States:

- Opening scroll pending: the content is hidden until the opening position is applied.
- Autoscrolling: a programmatic scroll toward the latest row is in flight.
- Scrollable edges: start, end, both, or neither (the content fits).
- Following (the end is kept in view, and "more below" reads false) or released.
- Jump button active or inert.
- Anchored turn with spacer room below it, or reply grown past the bottom edge.

Rules, with the owner of each piece of state:

- An appended anchor row is brought to scroll margin plus 64 px under the top of the view; top
  padding on the content adds to that. A spacer under the last row lets it get there before the
  reply exists, and the reply fills the spacer. Component; the anchor flag comes from the app.
- A row without the flag is never brought to the top. Anchoring follows the flag, not the
  sender, so a join marker can anchor. App.
- Follow is off by default. When on, new content keeps the end in view while the reader is at
  the live edge. Component; the app switches it on.
- A wheel turn, a touch drag or a scroll key releases following. Component.
- Dragging the scrollbar does not release it while a reply is still filling the room under an
  anchored question: the scroller puts the question back. Component.
- Following resumes when the reader reaches the bottom, presses the jump button, or the app
  calls the scroll-to-end command. Component.
- With an anchored question the view holds near the top first; following takes over once the
  reply reaches the bottom edge. Component.
- The opening position is applied once, on the first non-empty render: the end (default), the
  start, or the last anchor row with the previous turn peeking above it. The last-anchor
  opening falls back to the end when there is no anchor or the last turn fits. Component; the
  choice is the app's.
- When rows are prepended, the first visible row that has an id keeps its place. A row without
  an id cannot be that reference. Component. Loading history is the app's: it watches the
  "more above" edge turn false.
- The three commands jump instantly by default; the jump button scrolls smoothly. Component.
- Scroll to a message returns false when rows are mounted and none has the id. Called before
  any row has mounted, it remembers the id and goes there when the row arrives (a permalink).
  Component.
- The 8 px edge threshold decides at-start, at-end and whether the jump button is active.
  Component.
- The jump button is named "Scroll to end" or "Scroll to start". With nothing in its direction
  it is inert and leaves the tab order. Component.
- Scrolling never re-renders rows. Position, anchoring and follow state live outside React; only
  a component that calls a hook re-renders. Component.
- The reading-position hook reports the last anchor at or above the reading line, which stays
  current while its long answer fills the view, and the ids of the rows in view in document
  order. Its observer runs only while something calls the hook. Component.
- Virtualization is outside the component. With an external virtualizer the jump button and edge
  state keep working; anchoring, prepend preservation and reading position do not, because they
  need item rows directly in the content. App.
- The entrance of a sent row animates transform, opacity and blur only, never height or margin,
  which would disturb measured layout. Under reduced motion the row appears in place. App
  content.
- It fills its parent, which must have a height. App layout.

Keyboard and accessibility:

- Tab reaches the viewport, then anything focusable inside it, then the jump button while it is
  active.
- Arrow Up and Down scroll a short step, Page Up, Page Down, Space and Shift+Space about one view,
  Home to the oldest loaded row and End to the newest. Any of them counts as the reader taking
  over.
- The log announces added rows, not text growing inside a row; the app marks it busy while a turn
  streams.
- The jump button is a real button: Space and Enter press it.

Data: a row is an id plus an optional anchor flag. Scroll options are an alignment (start,
center, end, nearest), a behaviour (instant or smooth) and a margin. Edge state is two
booleans. Reading position is an anchor id or null and a list of ids.

Unverified:

- How the reading-position observer is implemented (the facts file assumes an
  intersection-style observer).
- The class strings of the installed styles.
- Whether the settle of a newly appended anchor row is animated or instant.
- Where the "reading line" sits in the view.
- The bodies of the eleven examples on the page: the facts file lists them as placeholders
  (`plans/ai-chat/briefs/shadcn/message-scroller.md:190-200`).

## 2. What Canvas has today

A tail follow, and nothing else of this component.

- `useChatTailFollow` (`src/organisms/chat/chat-scroll.ts:6-58`) keeps position in a ref
  (`:7`), coalesces every request into one `scrollToEnd({ animated: false })` per frame
  (`:10-18`), and requests on mount (`:19-27`), on viewport layout (`:29-34`), on content size
  (`:35-40`) and on scroll (`:41-55`). Following pauses only when the offset actually moves up
  by more than 1 px while away from the end (`:49-50`). "At the end" is within 48 px
  (`chatAtBottom`, `src/organisms/chat/chat.logic.ts:22-24`). Phase 02 lands before this phase
  and moves all of it to `src/style/tail-follow.ts`: the hook as `useTailFollow`, `chatAtBottom`
  as `atTail`, the 48 as `TAIL_TOLERANCE` and the scroll decision of `:45-50` as the pure
  `followsAfterScroll`. The two Chat names stay as re-exports (phase 02, section 3), so the
  citations in this section read the same code through one more file.
- `ChatThread` wires it (`src/organisms/chat/chat.shared.tsx:507-573`): a follow request after
  each commit that changes the messages or the pending state (`:513`), the kit `ScrollView` with
  `keyboardShouldPersistTaps="handled"`, `nestedScrollEnabled` and a 32 ms throttle (`:531-554`),
  the label in both spellings (`:538-539`), a tab stop only while the messages overflow (`:514`,
  `:540`), a focus frame whose inner ring is the last child (`:515-516`, `:570`), the empty
  state (`:555`), a `list` container (`:556`) and the pending indicator (`:568`). The two hooks
  behind the tab stop and the ring are `useScrollFocus` (`src/style/use-scroll-focus.ts:9-25`)
  and `useFocusFrame` (`src/style/focus-frame.tsx:80`, its `FocusFrame` interface `:58-74`).
- Its metrics: the thread flex style and the content `{ flexGrow: 1, padding: 16, gap: 14 }`
  (`src/organisms/chat/chat.styles.ts:51-53`); the iOS and Android skins are the web skin
  (`:157-158`).
- Tests that pin it: six hook tests (`test/chat-scroll.test.tsx:34-143`), one test per platform
  that drives the real `ChatThread` and expects exactly one instant scroll per frame
  (`:145-179`), the content metrics (`test/chat-look.test.ts:28-31`), and the turn spacing read
  from each list item's parent (`test/chat-activity-grouping.test.tsx:48-54`).
- Docs: one sentence on tail following (`src/organisms/chat/chat.md:17`) and a "Long
  conversation" example (`:89-92`).

Pieces this phase reuses, all internal to the kit:

- The kit `ScrollView` registers the `Viewport` anatomy part and passes its children to the
  content container one for one, through providers that render no node
  (`src/style/scroll-view.tsx:31-42`, `src/style/scroll-ancestry.tsx:62-66`, `:94-98`).
- Measured scrolling with a sequence guard against stale callbacks
  (`src/style/use-active-option-scroll.ts:13-34`), and the content view reached through
  `getInnerViewRef` (`src/style/overlay-scroll.tsx:87-99`).
- `useComposedRefs` (`src/style/use-composed-refs.ts:4-27`), `useIsomorphicLayoutEffect`
  (`src/style/use-isomorphic-layout-effect.ts:6-8`), `useHydrated`
  (`src/style/use-hydrated.ts:26-32`), `useReducedMotion` (`src/style/motion.ts:183`), `focusInto`
  (`src/style/accessibility-focus.ts:87`), `FOCUS_RESET` (`src/style/focus-reset.ts:28`),
  `listProps` and `LIST_ITEM` (`src/style/list-semantics.tsx:35-45`).
- The utility icon `Button` (`compactIcon`, `mediumIcon`, `largeIcon`, `circle`:
  `src/atoms/button/button.shared.tsx:133-143`, `:226-231`; boxes 28, 32, 34:
  `src/atoms/button/button.styles.ts:300`), as the composer's send control already uses it
  (`src/organisms/chat/chat.shared.tsx:616-617`), and the `arrowDown` glyph
  (`src/atoms/icon/icon.glyphs.ts:63`).
- FILL sizing and `LayoutStyle` (`src/style/sizing.ts:244`, `:264`).

Platform facts read from the installed React Native 0.86.0 and React Native Web 0.21.2:

- `maintainVisibleContentPosition` is typed for `ScrollView`
  (`node_modules/react-native/Libraries/Components/ScrollView/ScrollView.d.ts:457-463`). iOS
  (`node_modules/react-native/React/Fabric/Mounting/ComponentViews/ScrollView/RCTScrollViewComponentView.mm:1052-1077`)
  and Android
  (`node_modules/react-native/ReactAndroid/src/main/java/com/facebook/react/views/scroll/MaintainVisibleScrollPositionHelper.kt:41-42`,
  `:121-131`) both track the first visible direct subview of the content view. React Native
  Web's `View` forwards only its listed props (`node_modules/react-native-web/dist/exports/View/index.js:26-30`),
  so the prop does nothing there.
- React Native Web defers every `measureLayout` callback by a timer
  (`node_modules/react-native-web/dist/exports/UIManager/index.js:32-35`) and derives `onLayout`
  from a resize observer followed by a measure
  (`node_modules/react-native-web/dist/modules/useElementLayout/index.js:19-48`), so it fires on
  a size change only.
- React Native Web's scroller forwards `onWheel` and `onTouchMove`
  (`node_modules/react-native-web/dist/exports/ScrollView/ScrollViewBase.js:122-127`) and key
  events (`node_modules/react-native-web/dist/modules/forwardedProps/index.js:138-140`), but
  `onScrollBeginDrag` and `onMomentumScrollEnd` are handed down as props `View` drops
  (`node_modules/react-native-web/dist/exports/ScrollView/index.js:581-584`), so they never fire.
- `AccessibilityInfo.announceForAccessibility` is an empty function on React Native Web
  (`node_modules/react-native-web/dist/exports/AccessibilityInfo/index.js:79`).
- React Native's role parser accepts `log` and `region`
  (`node_modules/react-native/ReactCommon/react/renderer/components/view/accessibilityPropsConversions.h:677`,
  `:709`).

Missing: anchoring and its spacer, an opening position other than the end, prepend
preservation, a jump button, scroll commands, edge and reading-position reporting. No component
in `src`, `docs/src` or `smoke/src` uses `useImperativeHandle` (grep finds none), so a ref that
is a command handle is new to the kit. The hand-off draws no message scroller: its chat renderer
is one static column (`tools/v4/handoff/cv-kit-data.js:60-62`).

## 3. Conversion decisions

### Parts and props

| shadcn | Canvas form |
|---|---|
| `MessageScrollerProvider` | dropped as a part. `MessageScroller` is the one root (DECISIONS.md section 3.1) and holds one internal store. The hooks that needed a provider become a ref handle and callbacks |
| `autoScroll` | `follows` |
| `defaultScrollPosition` (`end`, `start`, `last-anchor`) | the opening axis: `opensAtAnchor`, then `opensAtStart`; none opens at the end. Applied once per transcript. shadcn.io re-applies it when the prop changes; in Canvas a later change does nothing, and a keyed remount is how an app opens again |
| `scrollEdgeThreshold` | dropped as a prop: the constant `EDGE_THRESHOLD = 8`. Numbers of this kind live in the logic module, not in props |
| `scrollMargin` | dropped as a prop: the aligned edge takes the content padding (16, or 0 when `flush`), so a target never sits under the padding |
| `scrollPreviousItemPeek` | dropped as a prop: the constant `PEEK = 64` |
| `MessageScroller` (root) | the root `View` of `MessageScroller`, FILL |
| every `className`, `spacerClassName` | dropped: no restyling. `style?: LayoutStyle` for parent composition only |
| `data-autoscrolling` | internal flag of the store (`auto`); nothing reads it from outside |
| `data-pending-scroll` | internal: the hydration hold in section 6 |
| `data-scrollable` | `onScrollableChange({ start, end })` |
| `MessageScrollerViewport` | the kit `ScrollView` inside the root; the `Viewport` anatomy part |
| viewport `aria-label` | `label`, default "Messages" |
| `preserveScrollOnPrepend` | always on, no prop. Nothing in a transcript wants the reader moved by history loading |
| viewport `role="region"` | dropped: merged into the log. React Native exposes one node per scroller, and a wrapper between the scroller and its rows would break the native prepend mechanism (section 6) |
| viewport `tabIndex` 0 | a tab stop only while the rows overflow (`useScrollFocus`), the kit's rule for every scroller |
| `MessageScrollerContent` | the scroller's content container; not a separate part |
| content `role="log"` | the default role of the viewport node. `list` switches it to a list of list items |
| `aria-busy` | `streaming`, the family's word for content still arriving (DECISIONS.md section 3.3); it sets the busy state |
| `aria-relevant="additions"` | dropped: neither React Native's typings nor React Native Web's forwarded props carry it. `streaming` is the control that keeps a streaming row quiet |
| internal spacer | an internal `View` after the last row; no prop |
| `MessageScrollerItem` | `MessageScrollerItem` |
| `messageId` | `id` (required) |
| `scrollAnchor` | `anchor` |
| item `content-visibility` | dropped: see the mechanisms table |
| `data-message-id`, `data-scroll-anchor` | dropped: the item registers itself with the store |
| `MessageScrollerButton` | the built-in jump `Button`, shown with `showJump` |
| button `behavior` | fixed: animated, instant under Reduce Motion |
| button `children` | fixed glyph (`arrowDown`); the name is `jumpLabel` |
| button `direction` | end only. A start control is the app's own `Button` calling `scrollToStart()` |
| button `size`, `variant` | fixed: `secondary mediumIcon circle` |
| button `render` | dropped: no render props for a kit control |
| `data-active` and the other button attributes | the Button is mounted only while active |
| `useMessageScroller()` | the ref handle `MessageScrollerHandle` |
| `scrollToMessage`, `scrollToEnd`, `scrollToStart` | the same three methods, each returning a boolean |
| `options.align` | booleans `center`, `end`, `nearest`; none is the start |
| `options.behavior` | `animated` (off by default) |
| `options.scrollMargin` | dropped with `scrollMargin` |
| `useMessageScrollerScrollable()` | `onScrollableChange` and `onReachStart` |
| `useMessageScrollerVisibility()` | `onVisibleChange({ anchorId, ids })`, sampled only while the prop is passed |
| Composed from Message, Bubble, Marker, Attachment (and Command, listed as related) | row content, supplied by the app as `children` of an item. The scroller imports none of them; Command is unrelated to scrolling and is not used |
| Base UI, the virtualizer and AI SDK dependencies | dropped: none is used |

### States

| shadcn state | Canvas form |
|---|---|
| pending opening scroll | internal. On the web the content is transparent until hydration when the opening is not the start |
| autoscrolling | internal `auto` flag while an animated command is in flight |
| scrollable edges | `onScrollableChange`; the jump Button reads the same value from the store |
| following or released | internal `mode`; `end` reads false while following |
| jump button active or inert | mounted or not |
| anchored with spacer, or reply past the bottom | internal `mode` and `spacer` height |

### Behaviour rules

| shadcn rule | React Native mechanism |
|---|---|
| appended anchor settles under the top | the ids are compared at commit; the row and the spacer are measured against the content view with `measureLayout`; the spacer takes the missing height; `scrollTo` moves the view |
| spacer under an anchored row | an internal last child with a computed `height` and a negative top margin equal to the row gap |
| follow, release, resume | `onScroll`, `onContentSizeChange`, `onLayout`, one `scrollToEnd({ animated: false })` per frame. The decisions are phase 02's shared functions, `atTail` and `followsAfterScroll` with `TAIL_TOLERANCE`, imported from `src/style/tail-follow.ts`; the engine adds its three modes around them and does not call `useTailFollow` ("Following and phase 02's module" below) |
| reader takes over | `onScrollBeginDrag` natively; `onWheel`, `onTouchMove` and scroll keys in `onKeyDown` on the web |
| scrollbar drag is put back | a scroll with no reader signal while the spacer is open is restored at the next content growth |
| opening position | a layout effect on the first non-empty commit; the end through the coalesced follow request, the anchor through a measurement |
| prepend keeps the reader's row | `maintainVisibleContentPosition` on iOS and Android; a measured `scrollTo` on the web |
| instant commands, smooth jump | `scrollTo({ animated })`; `animated && !reduced` |
| permalink memory | a pending id in the store, consumed by the opening |
| 8 px edge threshold | `EDGE_THRESHOLD` in the logic module |
| inert button leaves the tab order | conditional mount |
| no row re-render | a store in a ref; only the spacer and the jump Button subscribe |
| reading position | throttled `measureLayout` sampling, only while `onVisibleChange` is passed |
| virtualization outside | out of scope; the limit is recorded in section 12 |
| entrance animation | dropped from the scroller: it belongs to the row content (in this plan only phase 08's row entrance inside `Chat`; phases 04 and 05 add none), which may animate transform and opacity only |
| fills its parent | FILL root with the thread's flex style |

### Browser-only mechanisms

| Mechanism | Replacement |
|---|---|
| `scrollTop`, `scrollHeight` and scroll keys | `ScrollView` events and methods. The browser still scrolls a focused React Native Web scroller with the keys; the kit adds nothing but the signal |
| wheel and touch detection | `onWheel` and `onTouchMove` on the web, `onScrollBeginDrag` natively, all passed to the one `ScrollView` without a platform branch (a platform ignores the handlers it never calls) |
| `data-*` state with CSS selectors | the store, the callbacks, and conditional rendering |
| `content-visibility: auto` | dropped. React Native has no equivalent that keeps a row mounted and measurable while skipping its layout. Every row is laid out; section 12 records the limit |
| inline script and `data-pending-scroll` hiding | `useHydrated()`: the content is transparent on the server and hydration renders when the opening is not the start. Natively nothing is hidden |
| CSS `animate-in` entrances | not the scroller's (see the rules table) |
| find in page and selection of off-screen rows | free on the web, because every row stays mounted; not applicable natively |
| scrollbar drag detection | the absence of a reader signal: an unsignalled scroll in the anchored hold is put back |
| `min-h-0` flex layout | the thread's flex style, `{ flexGrow: 1, flexShrink: 1, flexBasis: "auto", minHeight: 0 }`, as `ChatThread` uses (`src/organisms/chat/chat.styles.ts:52`) |

### Names, parts and state

Names follow DECISIONS.md section 2. A parent and item pair is right here because the rows are a
real list the app maps (section 3.1), and the item is the only place an id and an anchor flag
can sit without the scroller reading the app's data.

Everything else is one component. The provider, viewport, content and button parts exist in
shadcn.io because each is a DOM element with its own classes; none has a prop left once the
styling is removed.

**The three hooks.** Imperative scrolling becomes a ref handle because DECISIONS.md section 4.3
fixes it, and because a hook would need a provider above the scroller, which is a second root.
The handle is created with `forwardRef` and `useImperativeHandle`; the ref is the command
object, not the host node, and the docs table says so through the factory's `@ref` tag
(`tools/docgen/extract-props.ts:402-427`). Edge state and reading position become callbacks
because a hook that re-renders its caller on scroll is exactly what the kit avoids: a callback
lets the app decide whether to hold state at all. `onReachStart` is separate from
`onScrollableChange` because paging history is the one use that needs "arrived at the start"
rather than a value, and it must also fire when the view is already there.

**State.** The app owns the rows, their ids, which row is an anchor, whether a turn is
streaming, and history loading. The component owns the offset, the mode, the spacer and the
jump button. Nothing about position is controllable through props.

**The jump button** is opt-in (`showJump`). The kit names an optional built-in control with a
`show` boolean (`showArrows`, `showDots`: `src/organisms/carousel/carousel.shared.tsx:167`,
`:180`), and a control that is on by default could not be switched off with flat booleans.

**Following and phase 02's module.** Phase 02 owns the tail-follow rules in
`src/style/tail-follow.ts`: `TAIL_TOLERANCE` (48), `atTail`, `followsAfterScroll` and the hook
`useTailFollow` (phase 02, section 3). The engine imports the first three by path and keeps no
threshold and no at-the-end function of its own. It is not built on `useTailFollow` itself,
for four reasons:

- The hook keeps one private boolean and sets it by itself whenever the offset is at the tail.
  The engine has three exclusive modes, and while a spacer is open the anchored position is the
  tail, where following must not engage (section 6, "Anchoring").
- The engine cancels a queued follow frame when an anchor is appended and issues no follow move
  while an animated command is in flight. The hook has no cancel and no gate.
- Following is optional here (`follows`), yet the end opening needs the same coalesced move
  without it. The hook always follows.
- The `end` edge and the jump button read the follow state from the store. The hook publishes
  none, and a second copy of the offset and the sizes inside the hook would be a second source
  of truth beside the store.

Giving the hook a gate, a cancel, a getter and a setter would put more outlets on it than
`CodeBlock` or Chat use and turn phase 02's pure move into a redesign. So the decisions are
shared and the state is not: what counts as the tail and when a scroll releases or resumes
come from the module, and the one animation frame and the `mode` stay in the engine's store.

## 4. Canvas API

```ts
import type { ReactNode, Ref } from "react";
import type { LayoutStyle } from "../../style/sizing.js";

/**
 * How a scroll command moves. Alignment is read by `scrollToMessage` only and is one axis:
 * `center`, then `end`, then `nearest`; none rests the row's start at the start of the view.
 */
export interface MessageScrollerScrollOptions {
  /** Glide to the target instead of jumping. Reduce Motion always jumps. */
  animated?: boolean;
  /** Rest the row in the middle of the view. */
  center?: boolean;
  /** Rest the row's end at the end of the view. */
  end?: boolean;
  /** Move only as far as it takes to bring the row into view; no move when it already is. */
  nearest?: boolean;
}

/** Which edges have rows beyond them. */
export interface MessageScrollerScrollable {
  /** There are rows above the view. */
  start: boolean;
  /** There are rows below the view. False while `follows` is keeping the end in view. */
  end: boolean;
}

/** What the reader is looking at. */
export interface MessageScrollerVisibility {
  /** The last `anchor` row at or above the reading line, or null. */
  anchorId: string | null;
  /** The ids of the rows in view, in transcript order. */
  ids: readonly string[];
}

/** The commands a `ref` on MessageScroller exposes. */
export interface MessageScrollerHandle {
  /**
   * Scroll to the newest row and, with `follows`, resume following. While an appended anchor's
   * spacer is open the end is the anchored position, so the view returns to the anchor. False
   * when there are no rows.
   */
  scrollToEnd(options?: MessageScrollerScrollOptions): boolean;
  /** Scroll to the oldest loaded row. False when there are no rows. */
  scrollToStart(options?: MessageScrollerScrollOptions): boolean;
  /**
   * Scroll to the row with this id. False when rows are mounted and none has it. Called before
   * any row has mounted, it is remembered and replaces the opening position.
   */
  scrollToMessage(id: string, options?: MessageScrollerScrollOptions): boolean;
}

export interface MessageScrollerProps {
  /**
   * The rows: `MessageScrollerItem` elements in transcript order, passed directly or through
   * arrays and fragments. Any other node (an empty state, a typing line) renders in place.
   */
  children?: ReactNode;
  /** The transcript's accessible name. @default "Messages" */
  label?: string;
  /**
   * Keep the end in view while content grows. Scrolling up by more than a rounding step away
   * from the end pauses it; reaching the end, the jump button or `scrollToEnd()` resumes it.
   */
  follows?: boolean;
  /** A turn's content is still arriving: marks the transcript busy so a screen reader waits for the finished row. */
  streaming?: boolean;
  /** Show the jump button while there are rows below the view. */
  showJump?: boolean;
  /** The jump button's accessible name. @default "Scroll to end" */
  jumpLabel?: string;
  /**
   * Open at the last `anchor` row, with the end of the turn before it showing above. Falls back
   * to the end when no row is an anchor or the last turn fits. Opening axis: `opensAtAnchor`,
   * then `opensAtStart`; with neither the transcript opens at the end.
   */
  opensAtAnchor?: boolean;
  /** Open at the oldest loaded row. */
  opensAtStart?: boolean;
  /** No padding around the rows and no gap between them: the rows bring their own rhythm. */
  flush?: boolean;
  /** A list whose rows are list items, instead of a live log. A list announces nothing by itself. */
  list?: boolean;
  /**
   * The view is at the oldest loaded row: on arrival, once after opening when it opens there or
   * the rows fit, and after a prepend that leaves it there. Guard re-entry while a load runs.
   */
  onReachStart?: () => void;
  /** An edge gained or lost rows beyond it. */
  onScrollableChange?: (scrollable: MessageScrollerScrollable) => void;
  /** The rows in view or the current anchor changed. Position is sampled only while this is passed. */
  onVisibleChange?: (visible: MessageScrollerVisibility) => void;
  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Parent composition only: a bounded height, or a place in a bounded flex parent. */
  style?: LayoutStyle;
}

export interface MessageScrollerItemProps {
  /** The row's stable id, unique in its scroller: what `scrollToMessage`, prepending and `onVisibleChange` name it by. */
  id: string;
  /**
   * The row starts a turn. Appended, it settles near the top of the view with the end of the
   * previous turn showing above it, and the reply grows into the room below. Flag the reader's
   * own message; a row that should not move the view carries no flag.
   */
  anchor?: boolean;
  /**
   * What a screen reader says when this row arrives, where the platform has no live log (iOS and
   * Android). Spoken once per value, never for rows present at opening or prepended above.
   */
  announcement?: string;
  /** The row's content. */
  children?: ReactNode;
  /** E2E hook forwarded to the row's root element. */
  testID?: string;
  /** Parent composition only. */
  style?: LayoutStyle;
}

/** The scrolling transcript of a conversation. */
export declare const MessageScroller: (props: MessageScrollerProps & { ref?: Ref<MessageScrollerHandle> }) => ReactNode;
/** One row of a MessageScroller. */
export declare function MessageScrollerItem(props: MessageScrollerItemProps): ReactNode;
```

**Axes.** Opening: `opensAtAnchor`, then `opensAtStart`; none is the end. Scroll alignment
(options, not props): `center`, then `end`, then `nearest`; none is the start. `follows`,
`streaming`, `showJump`, `flush` and `list` are independent booleans that stack. There is no intent,
size or density axis: the scroller paints nothing. `streaming` is not a status axis here: it sets
the busy accessibility state (DECISIONS.md section 3.10) and nothing else, and the scroller takes
no `running`, `error` or `pending`.

**State.** Scroll position is uncontrolled and has no prop. It is commanded through the handle
and observed through the three callbacks. The component holds no copy of the rows.

**Sizing.** `MessageScroller` is FILL (`useFillStyle("MessageScroller")`) and its height comes
from the parent, as `ChatThread`'s does. `MessageScrollerItem` is a plain row of the content
column: it stretches to the content width and takes its children's height. Neither takes the
measure axis; a reading column is a `Container` step around the scroller or inside a row.

```tsx
// A chat transcript. The parent supplies the height: a bounded Column, a Card body, a shell region.
<MessageScroller follows showJump streaming={replying} label="Release planning">
  {messages.map((m) => (
    <MessageScrollerItem key={m.id} id={m.id} anchor={m.role === "user"}>
      <Bubble end={m.role === "user"}>{m.text}</Bubble>
    </MessageScrollerItem>
  ))}
</MessageScroller>
```

```tsx
// History and a permalink. The typing line is not an item, so it is never a scroll target.
const scroller = useRef<MessageScrollerHandle>(null);

<MessageScroller ref={scroller} opensAtAnchor onReachStart={loading ? undefined : loadOlder}>
  {loading ? <Spinner small>Loading earlier messages</Spinner> : null}
  {rows}
</MessageScroller>

scroller.current?.scrollToMessage("m-204", { center: true, animated: true });
```

```tsx
// The app's own control for the other edge, driven by the edge callback.
<Button ghost small disabled={!edges.start} onPress={() => scroller.current?.scrollToStart({ animated: true })}>
  Oldest
</Button>
<MessageScroller ref={scroller} onScrollableChange={setEdges}>{rows}</MessageScroller>
```

`Bubble` is phase 04's export; until phase 08 rewrites them, the rows in this phase's docs are `Card` and
`Typography` (section 8, step 3; phase 08, section 8, step 12).

## 5. Anatomy and look

Anatomy parts, in the order the docs number them: `Viewport`, `Row`, `Jump button`.

- `Viewport` is registered by the kit `ScrollView` itself (`src/style/scroll-view.tsx:33`).
- `Row` goes to the first item, as Chat gives a part drawn by many messages to the first of them
  (`src/organisms/chat/chat.shared.tsx:523-528`). The first id is published to the items only
  inside an `AnatomyProvider` (`src/style/anatomy.tsx:90-92`), so outside the docs it costs no
  render. Caller content and the Button sit inside an `AnatomyScope` (`:99-102`) and register
  nothing of their own. The scope wraps the children inside the kit `ScrollView`, not the
  `ScrollView` itself, so the scroller still registers `Viewport`.
- `Jump button` is the built-in Button, registered while it is mounted. Its handlers are taken
  with `useAnatomyPart("Jump button")` above the scope and applied with `AnatomyPart` around the
  Button, as Chat does for its parts (`src/organisms/chat/chat.shared.tsx:633-645`); the `Row`
  handlers are taken the same way and handed to the first item through the context.

The scroller draws nothing of its own. No fill, no border, no radius, no text: so no
`COMPONENT_ROLES` entry (`tools/tokens/shape-roles.ts:360`) and no text role
(`tools/tokens/type-roles.ts:40`).

| Metric | Value | Source |
|---|---|---|
| Root | `{ flexGrow: 1, flexShrink: 1, flexBasis: "auto", minHeight: 0 }` plus the FILL style | the thread's flex style, `src/organisms/chat/chat.styles.ts:52` |
| Content padding | 16 | the shipped thread, `src/organisms/chat/chat.styles.ts:53`, pinned by `test/chat-look.test.ts:30`; the hand-off's thread padding, `tools/v4/handoff/cv-kit-data.js:62` |
| Row gap | 14 | the shipped thread, same lines. The hand-off renderer draws 12 (section 12) |
| `flush` | padding 0, gap 0, `flexGrow: 1` kept | the kit's word for both: `flush` strips Card's content inset (`src/molecules/card/card.shared.tsx:165-167`) and is the zero step of the layout gap scale (`src/atoms/layout/layout.shared.tsx:115-116`) |
| Jump button | kit `Button secondary mediumIcon circle`, a 32 px box | `src/atoms/button/button.styles.ts:300` |
| Jump glyph | `Icon arrowDown size={15}` | `src/atoms/icon/icon.glyphs.ts:63`, `src/atoms/icon/icon.shared.tsx:94-95`; the size the composer's send glyph uses (`src/organisms/chat/chat.shared.tsx:616-617`) |
| Jump position | centred on the bottom edge, 16 in | the content padding |
| Peek above an anchored row | 64 | the shadcn.io default; a behaviour constant, not a look |

The jump Button sits in an absolutely positioned overlay that is a sibling of the scroller, after
it, so it paints above the rows without a `zIndex`. The overlay passes touches through with
`pointerEvents: "box-none"` from `StyleSheet.create`, as the drag overlay does
(`src/organisms/drag-drop/drag-drop.shared.tsx:222`). Because the Button is outside the
scroller's clipping viewport and 16 px inside the root, the touch slop its skin adds on iOS and
Android (`minTarget` 44 and 48, `src/atoms/button/button.styles.ts:547`, `:581`) is cut by no
ancestor (`src/style/touch-target.ts:24-36`). The Button is drawn over the last 48 px of the
transcript; the content keeps its own 16 px padding and gains none for the button, because the
button only shows when the reader is away from the end.

**Skins.** One skin. `iosSkin` and `androidSkin` are `webSkin`, as Chat's are: neither platform
ships a transcript scroller, so under design-language rule 4 the native skin is the web look.
The three entries still differ: each passes its platform's `Button` as a part, so the jump
button keeps its native shape, ripple and touch target. The shell imports no platform file
(`test/design-rules-shells.test.ts:74-80`) and takes the divergent Button only as a part whose
web build is the default (`:82-96`).

**Solid and glass.** The scroller is an unfilled layout wrapper: it mounts no `GlassSurface` and
no `GlassPane` in either mode and inherits what is behind it. The jump Button is a kit control
and takes its own control treatment (DECISIONS.md section 8). The spacer is an empty `View`. The
solid tree and the glass tree of the scroller itself are identical.

**Hand-off.** Not drawn there. It is declared in `tools/v4/repository-components.ts` (section 8,
step 5), and the parity tooling iterates hand-off components only
(`plans/ai-chat/briefs/kit-conventions.md` section 10.6), so no parity record is added.

## 6. Behaviour

### Structure

```
root View (FILL, testID, style)
├─ ScrollView (kit primitive; role, label, tab stop, focus target, all handlers)
│   └─ content container (padding 16, gap 14; or flush)
│       ├─ children: each MessageScrollerItem is one host View, a direct child
│       └─ Spacer (internal, last)
├─ jump overlay (only while showJump and rows are below the view) > Button
└─ focus frame inner ring (only while the scroller has keyboard focus)
```

The scroller is the root's first child and the rows are direct children of the content
container. Both are load-bearing: the native prepend mechanism tracks direct subviews of the
content view, and section 9 relies on the first-child position.

The scroller keeps `keyboardShouldPersistTaps="handled"` and `nestedScrollEnabled`, as the
thread has them today (`src/organisms/chat/chat.shared.tsx:536-537`), sets
`scrollEventThrottle={16}`, the value the kit scroller asks for while a card listens (it sets
none otherwise, `src/style/scroll-ancestry.tsx:103`), and always passes
`maintainVisibleContentPosition`.

`MessageScrollerItem` renders one `View` with `collapsable={false}`, so the row always has a
native view to track and to measure: Fabric removes a `View` that neither paints nor is marked
(`src/style/list-semantics.tsx:27-30`). In a layout effect it registers its id, its `anchor`
flag and its node with the store it reads from context. Outside a `MessageScroller` it renders
the same `View` and registers nowhere.

### Where state lives

One store per scroller, held in a ref and created once: viewport height, content height, offset,
`mode`, `hold`, `auto`, the spacer height and its anchor id, the ordered ids with their anchor
flags, the registered nodes, the pending permalink, and the last edges and visibility it
reported. A scroll event writes to the store and to nothing else.

- The context value is stable: it holds the store and `list`, and changes only when `list`
  changes (and, inside an `AnatomyProvider`, when the first id does). A scroll re-renders no
  item.
- Two internal components subscribe with `useSyncExternalStore`: the Spacer (its height) and the
  jump Button (the `end` boolean). They are the only things a scroll can re-render.
- The scroller itself re-renders for its own reasons (keyboard focus, overflow starting or
  stopping, hydration). It passes the caller's `children` through untouched, so React reuses
  every row element.
- Row order comes from walking `children` during render (`orderOf` in `message-scroller.logic.ts`):
  arrays and fragments are entered, and every element whose type is `MessageScrollerItem`
  contributes `{ id, anchor }`. An item rendered by a wrapper component is drawn but is not in
  the order: it cannot anchor, be restored after a prepend or be scrolled to, and the engine
  warns in development (the kit's `devWarn`, used at `src/style/sizing.ts:246`). Duplicate ids
  warn the same way.

### Modes

`mode` is `following`, `anchored` or `free`. `following` exists only with `follows`. `anchored`
lasts exactly as long as the spacer is open; `hold` says whether the engine still keeps the view
at the anchor.

| Event | Effect |
|---|---|
| First commit with rows, or a commit in which no previous id survives | Apply the opening (below). Every id present is marked historical |
| Commit that puts rows before the previous first id | Prepend: restore the reader's row (below). The new ids are historical |
| Commit that appends rows after the previous last id, the last appended anchor being X | `mode = anchored`, `hold = true`, target X. Cancel a pending follow frame. Measure and settle (below). Appended ids are live |
| Commit that appends rows, none an anchor | No mode change. A follow is requested (it moves only in `following`) |
| The anchor's row unmounts, or the rows become empty | Spacer to 0, `mode = free`. After the rows become empty, the next rows are a new opening |
| `onLayout` of the viewport, `onContentSizeChange` | Store the size. In `free` with `follows`, within 48 px of the end sets `mode = following`. Request a follow (it moves only in `following`). In `anchored`, re-measure and recompute the spacer. Recompute the edges |
| `onScroll` | Store the offset. In `following`: an offset more than 1 px above the last one while not within 48 px of the end sets `mode = free`. In `free` with `follows`: within 48 px of the end sets `mode = following`. Recompute the edges. Check arrival of an `auto` scroll |
| Reader signal (the table below) | Clear `auto`. In `anchored`, `hold = false`: the view stays wherever the reader takes it, and the spacer keeps closing as the reply grows |
| The spacer reaches 0 | With `follows` and `hold`, `mode = following`. Otherwise `mode = free` |
| `scrollToEnd()` or the jump Button | In `anchored`: back to the anchor, `hold = true` (the end of the content is the anchored position while the spacer is open). Otherwise scroll to the end and, with `follows`, `mode = following` |
| `scrollToStart()`, `scrollToMessage()` | `hold = false`; outside `anchored`, `mode = free`. Then scroll. The offset rule re-engages following if the target is at the end |

Following never animates and moves at most once per frame: one `requestAnimationFrame` holds one
`scrollToEnd({ animated: false })`, requested after each commit that passes new `children`, on
every content size change and on every viewport layout. These are the shipped thread's rules
and triggers unchanged, and none of them is written a second time: "within 48 px of the end"
is `atTail` with `TAIL_TOLERANCE`, and the release and resume of the `onScroll` row is
`followsAfterScroll`, all three imported from `src/style/tail-follow.ts` (phase 02). The
frame is the engine's own, because it is cancelled and gated by the store (section 3).
In `following` a reader signal alone does not release: a touch or a wheel turn that stays within
48 px of the end is not a decision to leave. `end` is reported false while following.

### Anchoring

With content padding `P`, row gap `G`, viewport height `V`, the anchor row's top at `A` and the
spacer's top at `E` (both measured against the content view):

- The Spacer is the last child, `{ height: s, marginTop: -G }`, hidden from assistive technology,
  without pointer events, and `collapsable={false}`. The negative margin cancels the gap before
  it, so a zero spacer adds nothing and `E` is the natural end of the rows.
- Target offset `T = max(0, A - PEEK)`: the row's top rests 64 px under the top edge of the view,
  so the end of the previous turn and the gap show above it. shadcn.io adds the content's top
  padding to that distance; Canvas measures from the edge of the view so the number is the same
  with and without `flush`.
- Spacer `s = max(0, T + V - E - P)`: exactly the height the content lacks for `T` to be
  reachable.

Settle: measure `A` and `E`, write `s` to the store (the Spacer re-renders alone), and when the
content size reports the new height, `scrollTo({ y: T, animated: !reduced })`. An appended
anchor always settles, also when the reader had scrolled away: flagging the row is the app
saying a new turn starts here.

While `anchored`, every content size or viewport change re-measures `A` and `E` and recomputes
`s`. As the reply grows `E` grows and `s` shrinks; the offset does not move. Both values are
measured, never derived from the content height minus the spacer, because a size report cannot
be paired with the spacer height that produced it. A spacer that is a frame too tall is
harmless; one that is too short would clamp the offset, so `s` is only lowered from a fresh
measurement.

While `hold` is true, an offset that left `T` with no reader signal (a scrollbar drag) is put
back with `scrollTo({ y: T, animated: false })` at the next content growth. A reader signal ends
the hold; the spacer stays, so the reader's position is not clamped.

When `s` reaches 0 the reply has reached the bottom edge. With `follows` and `hold` still true,
`mode = following` and the end is followed from there. Otherwise `mode = free`: the view stays,
the reply continues below the fold, `end` turns true and the jump button appears. A turn that
never fills the view keeps its spacer until the next anchor replaces it. The 48 px rule never
engages following while the spacer is open: the anchored position is the end of the content
then, and following from it would scroll the question away over an unfilled spacer.

### Opening

Applied in a layout effect, once per transcript.

- End (default): through the same coalesced follow request, re-requested until the first
  viewport and content sizes are known, and from then on only in `following`. With `follows`
  the scroller opens in `following`.
- Start: nothing moves.
- Anchor: the last anchor in the order is measured. When its turn does not fit under it
  (`spacerFor` gives 0), the view opens at its target `T` without animation, in `free`. With no
  anchor, or when the turn fits, it opens at the end: an opening never creates a spacer.
- A `scrollToMessage(id)` remembered from before the first row replaces all three when that id
  is among the first rows; otherwise it is dropped with a development warning.

On the web, the server and hydration renders give the content `opacity: 0` when the opening is
not the start (`useHydrated()` is false there, `src/style/use-hydrated.ts:26-32`), so the server
HTML never shows the top of a transcript that is about to jump. Natively `useHydrated()` is
always true and nothing is ever hidden: Liquid Glass does not install under a transparent
ancestor (`src/style/entrance.tsx:52-56`).

### Prepending

- iOS and Android: `maintainVisibleContentPosition={{ minIndexForVisible: 0 }}` on the scroller.
  The platform shifts the offset in the same transaction that mounts the rows.
- Web: the engine knows the content position of the previous first row (the top padding when it
  is the first child, measured otherwise and re-measured when the content size changes). After
  a prepend commit it measures that row again, and scrolls to `offset + (new y - old y)` with
  `animated: false`. The target is absolute, so where the browser already kept the row in place
  the scroll is a no-op. This is the one platform check in the component (section 8, step 14).
- A row above the reader that changes height without a prepend (an image loading) is handled by
  the same native prop on iOS and Android. On the web it is left to the browser's own scroll
  anchoring where it has one; the engine restores prepends only.

### Reader takes over

| Reader action | Web | iOS | Android |
|---|---|---|---|
| Touch drag | `onTouchMove` | `onScrollBeginDrag` | `onScrollBeginDrag` |
| Wheel or trackpad | `onWheel` | `onScrollBeginDrag` where the platform reports one (section 12) | same |
| Scroll keys on the focused scroller | `onKeyDown`: arrows, Page Up, Page Down, Space, Home, End | none reported; the offset rule applies | same |
| Scrollbar drag | no signal: the offset rule in `following`, put back in the anchored hold | not applicable | not applicable |

All handlers are passed to the one `ScrollView` on every platform. `onKeyDown` is typed in with
the cast the Carousel uses (`src/organisms/carousel/carousel.shared.tsx:416-431`). The handler
only records the signal; it never prevents the default.

### Edges, the jump button and callbacks

- `start = offset > EDGE_THRESHOLD`. `end = content - viewport - offset > EDGE_THRESHOLD` and
  not `following`. Both are false until the sizes are known.
- `onScrollableChange` fires when either boolean changes, never per scroll event.
- `onReachStart` fires when `start` turns false, once after the opening is applied if the view is
  already at the start, and after a prepend that leaves it there.
- The jump Button is mounted while `showJump && end`. Pressing it calls
  `scrollToEnd({ animated: true })` and `focusInto` on the scroller
  (`src/style/accessibility-focus.ts:87`), so focus is never left on a control that is about to
  unmount.
- `onVisibleChange` is sampled at most every 100 ms (the interval `src/style/in-view.ts:59`
  uses) on scroll and size changes, only while the prop is passed. A binary search over the
  ordered rows finds the first row whose end is below the offset, then rows are measured forward
  until one starts below the view; each `measureLayout` is sequence-guarded. `anchorId` is the
  last anchor row whose top is at or above `offset + PEEK` (the line an anchored row rests on,
  with 1 px of tolerance), found by walking the anchor flags back from the last such row. It
  fires only when the ids or the anchor change.

### The handle

`scrollToEnd` and `scrollToStart` return false when there are no rows. `scrollToMessage` returns
true for a registered id (the scroll follows its measurement), true before any row has mounted
(remembered), false otherwise. Alignment, with `m` the content padding, row top `A`, row height
`h`: start `A - m`; `center` `A + h / 2 - V / 2`; `end` `A + h - V + m`; `nearest` is no move
when the row is fully in view, else the nearer of start and end. Every target is clamped to the
scroll range. An `animated` command sets `auto` until the offset is within 1 px of the target,
`onMomentumScrollEnd` fires, a reader signal arrives, or `AUTO_SCROLL_TIMEOUT_MS` passes,
whichever is first; while `auto` is set no follow move and no put-back is issued.

### Streaming

- A reply that grows inside its row changes the content size; that is the only signal the
  scroller needs. It does not read the rows' text or know which row is streaming.
- `streaming` sets `aria-busy` and `accessibilityState={{ busy: streaming }}` on the viewport, as Chat's pending
  indicator spells it (`src/organisms/chat/chat.shared.tsx:239`). The app passes it for the
  length of the turn.
- A streaming reply never causes an animated scroll.

### Keyboard

| Key | Where | Effect |
|---|---|---|
| Tab · Shift+Tab | page | Reaches the transcript while its rows overflow, then each focusable control inside the rows, then the jump button while it shows |
| Arrow Up · Arrow Down | transcript (web) | Scrolls a short step (the browser's own scrolling) |
| Page Up · Page Down · Space · Shift+Space | transcript (web) | Scrolls about one view |
| Home · End | transcript (web) | Scrolls to the oldest loaded row or the newest |
| Enter · Space | jump button | Scrolls to the end, resumes following, moves focus to the transcript |

The focus ring is the kit focus frame's inner ring, drawn as the root's last child while the
scroller has keyboard focus (`src/style/focus-frame.tsx:58-74`), with the scroller's own outline
reset (`FOCUS_RESET`), exactly as `ChatThread` does today.

### Roles, labels and announcements

| | Web | iOS | Android |
|---|---|---|---|
| Viewport role | `log` (an implicit polite live region); `list` with `list` | `log` is accepted and carries no trait; `list` with `list` | same as iOS |
| Name | `aria-label` | `accessibilityLabel` | `accessibilityLabel` |
| Busy | `aria-busy` | `accessibilityState.busy` | `accessibilityState.busy` |
| Item role | none; `listitem` with `list` | same | same |
| A new row is announced by | the log, when `streaming` clears; nothing in `list` mode | the row's `announcement`, spoken once | the row's `announcement`, spoken once |
| Spacer | hidden | hidden | hidden |

The label is written in both spellings because React Native's `ScrollView` does not turn
`aria-label` into the native label (`src/style/list-semantics.tsx:20-26`). `aria-live` is not
set: `log` implies it on the web.

A live row's `announcement` is passed to `AccessibilityInfo.announceForAccessibility` when the
row mounts with one, or when the value later becomes a different non-empty string. The call is
unconditional: on the web it is an empty function, so the log is the only voice there. Rows
marked historical (present at opening, or prepended) are never spoken. The intended use is to
set it when a reply is complete, in the tense rule of DECISIONS.md section 3.10.

With `list`, the viewport takes `listProps({ label })` and each item `LIST_ITEM`
(`src/style/list-semantics.tsx:35-45`); the item reads `list` from the context.

### Pointer and touch

No hover state and no press state of its own. The jump Button's feedback is the Button's. No
overlay is involved, so there is no phone presentation: at phone widths the scroller is
unchanged.

## 7. Motion

- Two things move with animation, both through the platform's own `scrollTo({ animated: true })`:
  the settle of an appended anchor row, and an `animated` command (the jump button is one). The
  kit sets no duration and no curve for either, so there is no timing table and no entry in
  `.tuning-harness.json`.
- Follow moves, the opening, the put-back in the hold, and the prepend restore are never
  animated.
- Reduce Motion: every `animated` becomes `animated && !reduced` with `useReducedMotion()`
  (`src/style/motion.ts:183`; the Carousel does the same at
  `src/organisms/carousel/carousel.shared.tsx:332`). The spacer still appears; state is
  unchanged.
- The jump Button mounts and unmounts without a fade: it must leave the tab order at the moment
  it becomes inert, and a faded-out control is still in it.
- Nothing in the scroller runs a loop or a timer except the 100 ms visibility sampler and the
  `auto` safety timeout, both cleared on unmount with the pending animation frame.
- Judged by eye, on devices: that an anchored row lands in one move, that a prepend does not
  shift the reader's row, and that following does not flicker. These are behaviours, not tuned
  effects, so there is no reference card; the runs are logged in a section of their own in
  `tools/native/liquid-motion.md` that opens with a "No reference" paragraph, as FlowEditor's
  section does (`tools/native/liquid-motion.md:1733-1740`), from the harness route of section 8,
  step 16.

## 8. Work breakdown

Files this phase creates:

- Create `src/organisms/message-scroller/message-scroller.logic.ts`: constants and pure functions.
- Create `src/organisms/message-scroller/message-scroller-engine.ts`: the store and its hook.
- Create `src/organisms/message-scroller/message-scroller.styles.ts`: `webSkin`, `iosSkin`, `androidSkin`.
- Create `src/organisms/message-scroller/message-scroller.shared.tsx`: props, `openingOf`, the factory, the item.
- Create `src/organisms/message-scroller/message-scroller.tsx`, the web entry.
- Create `src/organisms/message-scroller/message-scroller.ios.tsx`, the iOS entry.
- Create `src/organisms/message-scroller/message-scroller.android.tsx`, the Android entry.
- Create `src/organisms/message-scroller/message-scroller.md`, the docs page.
- Create `test/message-scroller-logic.test.ts` (section 10).
- Create `test/message-scroller-engine.test.tsx` (section 10).
- Create `test/message-scroller.test.tsx` (section 10).
- Create `docs/src/app/(home)/testing/message-scroller.tsx`, the docs harness route.
- Create `smoke/src/testing/message-scroller.tsx`, the harness body.
- Create `smoke/src/app/testing/message-scroller.tsx`, its smoke route.
- Create `.changeset/message-scroller.md`.

Steps, in the order of `plans/ai-chat/briefs/kit-conventions.md` section 14.2:

1. **Source.** Build in this order, each part with its tests before the next.
   1. `message-scroller.logic.ts`: `EDGE_THRESHOLD = 8`, `PEEK = 64`,
      `VISIBLE_SAMPLE_MS = 100`, `AUTO_SCROLL_TIMEOUT_MS = 1000`; `edgesOf`,
      `anchorTarget`, `spacerFor`, `alignmentOf`, `alignedOffset`, `orderOf(children)`,
      `diffOrder(previous, next)` (prepended count, appended ids, last appended anchor, replaced),
      `currentAnchor`. No React import except the element helpers `orderOf` needs. There is no
      follow threshold and no at-the-end function here: `edgesOf` takes its `end` from phase 02's
      `atTail` called with `EDGE_THRESHOLD`.
   2. `message-scroller-engine.ts`: the store and `useMessageScrollerEngine`. Build following
      first, on `atTail`, `followsAfterScroll` and `TAIL_TOLERANCE` imported by path from
      `src/style/tail-follow.ts` (phase 02), with the engine's own frame and `mode` (section 3).
      Do not copy the hook's body from `src/organisms/chat/chat-scroll.ts` and do not port its
      six tests: they stay with the hook (section 9, step 1). Then add
      opening, anchoring, the hold, the web prepend restore, the handle, edges and visibility.
      The only `Platform.OS` read in the directory is here, for the web restore.
   3. `message-scroller.styles.ts`: a `Skin` with the styles `root`, `content`, `flushContent`
      and `jump`, and `metrics: { padding: number; gap: number }`, the top and bottom padding
      and the row gap of `content` that the engine's arithmetic reads (zeros under `flush`).
      `iosSkin = webSkin`, `androidSkin = webSkin`. The skin is the seam phase 08 uses for the
      thread layouts whose content metrics differ (section 9).
   4. `message-scroller.shared.tsx`: the six exported types, `openingOf(p)`,
      `createMessageScroller(skin, parts)` with `parts = { Button }` defaulting to the web
      Button, and `MessageScrollerItem` declared once. The factory returns the `forwardRef`
      component itself and carries the `@ref` tag ("A command handle, not the host node:
      `scrollToEnd`, `scrollToStart`, `scrollToMessage`"), which is what makes the docs table
      print the `ref` row (`tools/docgen/extract-props.ts:402-427`; the tag's form is at
      `src/atoms/button/button.shared.tsx:239`).
   5. The three entries: `createMessageScroller(skin, { Button })` with the platform Button
      imported by its literal path, `export { MessageScrollerItem } from "./message-scroller.shared.js"`,
      and the type re-exports, in the shape of `src/organisms/chat/chat.ios.tsx`. A JSDoc summary
      on every web-entry export.
2. **Barrel.** Append `export * from "./message-scroller/message-scroller.js";` to
   `src/organisms/index.ts` after the flow-editor line (`:22-25`).
3. **Docs page.** Write `message-scroller.md`:
   - `# MessageScroller`, then a lead paragraph that says what it is and that the parent supplies
     the height. Keep platform mechanics out of the prose: the page says "on every platform" and
     names no operating system, so no `only` block is needed.
   - `## Usage`: one fence. The height follows the precedent of the Chat page, an explicit
     composition height on a component that fills its parent (`src/organisms/chat/chat.md:54`).

     ```tsx
     <MessageScroller follows showJump style={{ height: 320 }}>
       <MessageScrollerItem id="q1" anchor>
         <Card><Typography medium>How does a component get its width?</Typography></Card>
       </MessageScrollerItem>
       <MessageScrollerItem id="a1">
         <Typography>Every component takes its width from its parent: a field fills, a button hugs, and only layout containers carry a width.</Typography>
       </MessageScrollerItem>
     </MessageScroller>
     ```
   - `## Variants`, one fence each: `### Anchored turn` (`Stateful` holding the rows, a `Button`
     that appends an anchored question and a reply), `### Following a reply` (`Ticker` growing
     the last row's text under `follows streaming`), `### Long transcript` (28 rows, `showJump`, the
     default label; the focus recipe of step 11 targets it), `### Opens at the start`,
     `### Opens at the last turn`, `### Load history` (`Stateful` and `onReachStart` prepending
     five rows), `### Flush`, `### As a list`. `Stateful` and `Ticker` are the docs helpers
     already in scope (`docs/src/core/live-scope.ts:151`).
   - `## Do & Don't`, three groups in the form of `src/organisms/chat/chat.md:200-203`: give the
     scroller a bounded height (not an unbounded column); flag the reader's own turn as the
     anchor (not every row); keep each `MessageScrollerItem` directly in the scroller (not inside
     a `Column` around the rows).
   - `## Scroll commands`: prose and a `-` list naming `MessageScrollerHandle`, its three methods,
     `MessageScrollerScrollOptions` and the alignment precedence. `## Accessibility`: `label`,
     `streaming`, `announcement`, `list`. `## Limits`: every row is mounted; items must be passed
     directly. The page names all eight exports in code spans, which `check:api` requires.
   - Rows are `Card` and `Typography` until phase 08 rewrites them as `Message` rows with
     `Bubble`s (its section 8, step 12).
4. **Docs registration.**
   - `docs/src/core/data/components.ts`: add
     `{ slug: "message-scroller", name: "MessageScroller", category: "Organisms", stageAlign: "start" }`
     after phase 01's `trace` row and before the `flow-editor` row (`:11`). The order is checked:
     `test/detail-presentation.test.ts:51` compares the components with no hand-off presentation,
     in the order `COMPONENTS` keeps from `ENTRIES` (`docs/src/core/data/components.ts:718`), with
     the key order of `REPOSITORY_COMPONENTS`.
   - `docs/src/data/nav.config.json`: add
     `{ "slug": "message-scroller", "label": "MessageScroller", "icon": "message-circle" }` after
     phase 01's `trace` entry, in the "Surfaces & data" group that holds `chat` (`:493-497`).
   - `docs/src/core/live-scope.ts`: add `MessageScroller` and `MessageScrollerItem` to the import
     (`:38-49`) and to the scope object (`:210-221`).
5. **Repository declaration**, in `tools/v4/repository-components.ts`. Entries are in rail order
   and the family sits before `flow-editor` (`test/docs-library.test.ts:84`; the Library index
   lists a room's components in room order, `docs/src/data/library.ts:99-104`). Declare this
   entry directly after `trace`:

   ```ts
   "message-scroller": {
     section: "Surfaces & data",
     after: "trace",
     props: "MessageScrollerProps",
     tier: "organism",
     spec: {
       k: "label=Messages;follows?1;showJump?1;streaming?;flush?;list?;@Opens:opensAtStart|-|opensAtAnchor",
       an: ["Viewport", "Row", "Jump button"],
       kb: "message-scroller",
       w: "fill",
     },
   },
   ```

   Declare it before the `flow-editor` entry; the splice needs the named slug in the list
   already (`tools/v4/derive-detail-specs.ts:229-235`). The axis knob starts on its first option
   (`docs/src/ui/detail/knobs.ts:72-76`), so the specimen opens at the start. The playground
   renders the first example that has a playground render for the component, normally the Usage
   fence (`docs/src/ui/detail/playground.tsx:184-190`), and its two rows do not overflow 320, so
   the jump button is mounted there only if that specimen overflows (section 12, item 12).

   `REPOSITORY_KEYBOARD["message-scroller"]`, declared directly after phase 01's `trace` row and
   before the `flow-editor` row, the five rows of section 6's keyboard table:

   ```ts
   "message-scroller": [
     ["Tab · Shift+Tab", "Reaches the transcript while its rows overflow, the controls inside its rows, then the jump button while it shows"],
     ["Arrow Up · Arrow Down", "Scroll a short step"],
     ["Page Up · Page Down · Space", "Scroll about one view"],
     ["Home · End", "Scroll to the oldest loaded row or the newest"],
     ["Enter · Space", "On the jump button: scrolls to the end and resumes following"],
   ],
   ```

   `REPOSITORY_CARDS`, declared directly after `c-agent-trace` and before `c-flow-editor` (the
   list is in page order, `:81`, and a card must sit directly after the card it names,
   `test/docs-showcase.test.ts:55-63`):

   ```ts
   {
     id: "c-conversation",
     page: "data",
     after: "c-agent-trace",
     links: ["message-scroller"],
     title: "Conversation",
     meta: "anchor · follow · prepend · jump",
     full: false,
     groupNames: ["MessageScroller"],
   },
   ```

   The card takes `c-agent-trace`'s tile, frame and subsection (440 in `g-workspace`, which that
   card takes from `c-chat`, `tools/v4/derive-showcase.ts:158-166`). Phases 04, 05 and 06 append
   their slug to `links` and their name to `groupNames` and change this card's demo (DECISIONS.md
   section 9).

   Render the card in `docs/src/sections/data.tsx`: add the two components to the kit import
   (ends at `:54`), define `ConversationCard` beside `ChatCard` (`:689`), and render
   `<ConversationCard />` after phase 01's card, which follows `<ChatCard />` (`:799`) in
   `g-workspace` (`:796-802`). The module must contain the literal `id="c-conversation"`
   (`test/docs-showcase.test.ts:84-93`).

   ```tsx
   /** Rest on the finished exchange, then replay it: how many rows of the new turn are shown. */
   const CONVERSATION_FRAMES = [3, 0, 1, 2, 3] as const;

   function ConversationCard() {
     const { value, active } = useShowcaseDemo("c-conversation", CONVERSATION_FRAMES, { interval: 1900 });
     const rows = [...CONVERSATION_HISTORY, ...CONVERSATION_TURN.slice(0, value)];
     return (
       <ShowcaseCard id="c-conversation" caption="<MessageScroller follows showJump> of <MessageScrollerItem anchor> · the question settles under the last answer · the reply grows below it">
         <MessageScroller follows showJump streaming={active && value < 3} label="Conversation demo" testID="section-demo-conversation" style={{ height: 320 }}>
           {rows.map((row) => (
             <MessageScrollerItem key={row.id} id={row.id} anchor={row.anchor}>
               {row.anchor ? <Card><Typography medium>{row.text}</Typography></Card> : <Typography>{row.text}</Typography>}
             </MessageScrollerItem>
           ))}
         </MessageScroller>
       </ShowcaseCard>
     );
   }
   ```

   `CONVERSATION_HISTORY` (six rows, enough to overflow 320 px) and `CONVERSATION_TURN` (an
   anchored question and two reply rows) are plain data in `docs/src/sections/data.data.ts`,
   where phase 01 puts `TRACE_STEPS`, each row `{ id: string; text: string; anchor?: boolean }`.
   `useShowcaseDemo` is at `docs/src/ui/showcase/demo.tsx:100`.

   The card's `style={{ height: 320 }}` is a style attribute in `docs/src`, which
   `bun run check:docs-components` reports as a violation unless a reviewed allowance names it
   (`tools/docs/component-usage.ts:196-207`, `:233-235`). Add, in the form of the `ResponsiveCard`
   entry (`tools/docs/component-usage-exceptions.ts:29-32`):

   ```ts
   {
     file: "docs/src/sections/data.tsx", owner: "ConversationCard", tag: "MessageScroller", attribute: "style", keys: ["height"], occurrences: 1,
     reason: "MessageScroller fills its parent and the showcase tile is not bounded, so a 320px composition height gives the transcript something to scroll; the rows are real kit components.",
   },
   ```

   Then run `bun run check:docs-components`, `bun run v4:specs` and
   `bun tools/v4/derive-showcase.ts`.
6. **Generate docs.** `bun run docs:gen`.
7. **Platform references.** Add to `PLATFORM-REFERENCES.md`, beside the chat row (`:119`):
   `| message-scroller | Shared | Built | (none: iOS has no transcript scroller control; a conversation view is an app composition over a scroll view) | (none: Material 3 has no transcript or message list component; a conversation is composed by the app from a scrolling column) | [message-scroller (Web)](https://www.shadcn.io/ui/message-scroller) (shadcn.io Message Scroller: anchored turns, following, prepend preservation, the jump button) |`
8. **Three-up registry.** `MessageScroller` injects the platform Button, a divergent part, so it
   diverges; `MessageScrollerItem` is re-exported from the shared module and does not
   (`tools/skins/divergence.ts:1-60`). In `docs/src/core/platform-skins.ts` add the two literal
   imports of `MessageScroller` (`:1-6`) and its name in the `ios` (`:132`) and `android`
   (`:152`) tables. Run `bun run --cwd docs check:skins` and register exactly what it reports.
9. **Public API.** In `tools/api/manifest.ts`, beside the Chat entries (`:29-42`):

   ```ts
   MessageScroller: { kind: "component", docs: "components/message-scroller" },
   MessageScrollerItem: { kind: "part", docs: "components/message-scroller" },
   MessageScrollerProps: { kind: "type", docs: "components/message-scroller" },
   MessageScrollerItemProps: { kind: "type", docs: "components/message-scroller" },
   MessageScrollerHandle: { kind: "type", docs: "components/message-scroller" },
   MessageScrollerScrollOptions: { kind: "type", docs: "components/message-scroller" },
   MessageScrollerScrollable: { kind: "type", docs: "components/message-scroller" },
   MessageScrollerVisibility: { kind: "type", docs: "components/message-scroller" },
   ```

   `part` with a docs route is `GridItem`'s form (`:81`). Then
   `bun run check:api --write-snapshot` and `bun run check:api`.
10. **Materials.** In `tools/materials/manifest.ts`, two entries in the form of `GridItem`'s
    (`:37`):

    ```ts
    {"name": "MessageScroller", "tier": "organisms", "family": "message-scroller", "docsRoute": "components/message-scroller", "roles": ["inherited"], "target": "I scrolling transcript bounds; the rows and the jump Button own their material.", "unpaintedVariants": "No independent pane: the viewport, the content, the spacer and the row wrappers paint nothing.", "verification": ["inherited-composition", "semantic-state"]},
    {"name": "MessageScrollerItem", "tier": "organisms", "family": "message-scroller", "docsRoute": "components/message-scroller", "roles": ["inherited"], "target": "I transcript row wrapper; the row's content owns its material.", "unpaintedVariants": "No independent pane.", "verification": ["inherited-composition", "semantic-state"]},
    ```

    Run `bun run check:materials`.
11. **Interactions.** In `tools/interactions/registry.ts` add `"message-scroller"` to `inventory`
    after `"flow-editor"` (`:3-5`) and two evidence rows (`:17-19` show the form):

    ```ts
    { id: "message-scroller-follow", components: ["message-scroller"], layer: "unit-web", file: "test/message-scroller.test.tsx", test: "message scroller follows the end until the reader scrolls up and resumes at the end" },
    { id: "message-scroller-jump", components: ["message-scroller"], layer: "unit-web", file: "test/message-scroller.test.tsx", test: "message scroller mounts the jump button only while rows are below the view and scrolls to the end on press" },
    ```

    In `e2e/support/state-recipes.ts`, beside the chat recipe (`:2433-2440`):

    ```ts
    "message-scroller": {
      // Its own control is the scroller, a keyboard stop with a focus frame where its rows
      // overflow (the Long transcript example). The jump button is a kit Button, whose own
      // recipe captures it.
      focus: focus("longtranscript", byLabel("Messages"), { how: "Tab onto the Long transcript example's scroller, a keyboard stop where its rows overflow its height" }),
    },
    ```

    Run `bun run check:interactions` and `bun test ./tools/audit/state-recipes.test.ts`.
12. **Audit plan row.** In `tools/audit/plan-specifics.ts`, in the form of the flow-editor row
    (`:280-291`):

    ```ts
    {
      slug: "message-scroller",
      families: ["layout", "data-display"],
      native: "DF / DF (neither platform ships a transcript scroller; the platform Button part stays)",
      specifics: [
        "the parent supplies the height and the rows scroll inside it",
        "an appended `anchor` row settles 64 pt under the top edge over a spacer the reply grows into",
        "`follows`: within 48 pt of the end the view follows new content, scrolling up pauses it, and no follow move is animated",
        "rows prepended above leave the reader's row where it was, on the web by a measured restore",
        "position, follow and anchor state live outside React: scrolling re-renders no row",
        "a `log` named by `label` and busy while a turn streams; `list` makes it a list of list items; a keyboard stop with a focus frame where its rows overflow",
        "the jump button is mounted only while rows are below the view and hands focus to the transcript on press",
      ],
    },
    ```
13. **Axes.** In `tools/axes/registry.ts`, in the form of the Button subjects (`:237-248`), with
    `openingOf` imported from the shared module:

    ```ts
    subject({ id: "MessageScroller.opening", components: ["MessageScroller"], pages: ["message-scroller"], resolver: "src/organisms/message-scroller/message-scroller.shared.tsx#openingOf", members: ["opensAtAnchor", "opensAtStart"], resolve: openingOf }),
    ```

    In `tools/axes/not-axes.ts` (`:6-16`):

    ```ts
    "src/organisms/message-scroller/message-scroller.logic.ts#alignmentOf": "The alignment of a scroll command's options object (center over end over nearest), not a choice between a component's props.",
    ```

    The detector flags a function with a statement `if (x.a) return <value>;` where `x` is a
    parameter, and a ternary chain of two or more links over properties of one identifier
    (`tools/axes/resolver-sites.ts:9-15`), so every other function in the logic module and the
    engine takes scalar arguments and branches on the store's `mode` with `switch` or a single
    conditional, never a chain such as `s.following ? a : s.anchored ? b : c`. Then run
    `bun run axes:record` to refresh the axes fixture (`test/axes.test.ts:98-135` reads it).
14. **Design-rule registries.** In `test/design-rules-shells.test.ts`, add to
    `PLATFORM_MECHANISMS` (`:100-113`):

    ```ts
    "src/organisms/message-scroller/message-scroller-engine.ts": "the web has no maintainVisibleContentPosition, so a prepend is restored there by a measured scroll; iOS and Android take the native prop and must not be moved a second time",
    ```

    No shape role, no text role. No touch-target entry: that test lists directories whose shell
    contains a `Pressable` (`test/touch-target-coverage.test.ts:134-143`), and this shell
    composes `Button`.
15. **Tests.** Section 10. Also a `CASES` pair in `test/skins-smoke.test.tsx` in the form of
    Grid and GridItem (`:129-141`); the guard fails without both (`:527-535`):

    ```ts
    {
      name: "MessageScroller",
      dir: "organisms/message-scroller",
      file: "message-scroller",
      props: { label: "Messages", follows: true, showJump: true },
      children: (mod) => [
        createElement(mod.MessageScrollerItem as never, { key: "q", id: "q", anchor: true }, txt("Question")),
        createElement(mod.MessageScrollerItem as never, { key: "a", id: "a" }, txt("Answer")),
      ],
    },
    { name: "MessageScrollerItem", dir: "organisms/message-scroller", file: "message-scroller", props: { id: "lone" }, children: txt("Lone row") },
    ``` And a case in
    `test/anatomy-parts-data.test.tsx` beside Chat's (`:52-58`) expecting `["Row", "Viewport"]`
    (the jump button is not mounted without layout).
16. **Harness route.** `smoke/src/testing/message-scroller.tsx` exports `MessageScrollerBody`:
    a bounded scroller with buttons that append an anchored turn, stream a reply on a timer,
    prepend ten rows, and call each command, and a readout of the edges and the visible ids. The
    docs route and the smoke route render it, in the shape of
    `docs/src/app/(home)/testing/flow-editor.tsx` and `smoke/src/app/testing/flow-editor.tsx`,
    with a `JOURNEYS` row in `smoke/src/catalog/journeys.ts` (`:2-16`), after the FlowEditor row:
    `{ route: "/testing/message-scroller", title: "MessageScroller", description: "Anchor, follow, prepend and jump" },`.
    The docs route is `MessageScrollerFixture` with a `PageHeader` titled "MessageScroller
    checks"; the smoke route wraps the body in `<Screen journey="/testing/message-scroller">`.
17. **Motion evidence.** Log the device runs of section 10 in `tools/native/liquid-motion.md`
    in a section of their own opening with a "No reference" paragraph (section 7), each row with
    `Surface` and `Versus reference` filled. No
    `.tuning-harness.json` change: the component has no tunable file.
18. **Generated references.** `bun run agent-docs:gen`. No `designmd:gen`: no role changed.
19. **Size and changeset.** Build and record the three gzip totals before and after
    (DECISIONS.md section 10). Raise `JS_MAX_GZIP` (`scripts/check-size.ts:153`) only if the
    total crosses it, in the same commit, with a comment in that file's form. Then the changeset:

    ```md
    ---
    "@nannier/canvas": minor
    ---

    Add MessageScroller and MessageScrollerItem, a new public organism: the scrolling transcript of a conversation. A row marked `anchor` settles near the top with the end of the previous turn showing above it while the reply grows below, `follows` keeps the end in view until the reader scrolls away, rows prepended above leave the reader's place alone, and `showJump` adds a button back to the end. A ref exposes `scrollToEnd`, `scrollToStart` and `scrollToMessage`. It reads Reduced Motion, is a labelled log for screen readers, and takes the platform's own Button. Minor justification: a new public component (MessageScroller, MessageScrollerItem) with its types (MessageScrollerProps, MessageScrollerItemProps, MessageScrollerHandle, MessageScrollerScrollOptions, MessageScrollerScrollable, MessageScrollerVisibility), which Chat is rebuilt on.
    ```
20. **Verify** with section 10, then commit with the repository's author identity and no AI
    trailer.

## 9. Chat integration

Phase 08 moves `ChatThread` onto `MessageScroller` as an internal replacement. Nothing in
`ChatThreadProps` (`src/organisms/chat/chat.shared.tsx:124-149`) changes. Exactly this:

1. Delete the `useChatTailFollow` wiring and the `ScrollView` block (`:510-516`, `:531-554`) and
   render, inside the same `Frame` (`:530`), `<MessageScroller follows list label={label}>`. The
   scroller is the Frame's first child and the focus ring is now the scroller's, so
   `frame.innerRing()` (`:570`) goes too. The width the `assistant` gutter reads
   (`useContainerWidth`, `:519-520`, fed by the scroller's `onLayout` at `:543`) is measured on
   the Frame instead, whose `onLayout` `GlassSurface` forwards
   (`src/style/glass-surface/glass-surface.shared.tsx:515`, `:526`): the scroller takes no
   `onLayout`. Then remove what the thread no longer reads, and only that:
   - Stays: `src/style/tail-follow.ts` with all four exports. `CodeBlock`'s capped output uses
     `useTailFollow` (phase 02), and this scroller's engine uses the other three.
   - Goes: `src/organisms/chat/chat-scroll.ts`, by then phase 02's one-line re-export of
     `useTailFollow` as `useChatTailFollow`, and the `chatAtBottom` re-export in
     `src/organisms/chat/chat.logic.ts` (`:22-24` today). Nothing in `src` reads either once
     the thread is on the scroller.
   - Moves, once: the six hook tests and their `setup` (`test/chat-scroll.test.tsx:27-143`) go
     to phase 02's `test/tail-follow.test.tsx`, with the import of `:4` changed to
     `useTailFollow` from `src/style/tail-follow.ts` and nothing else. They test the hook, which
     still ships, so they are neither deleted nor rewritten against the engine.
   - Stays in `test/chat-scroll.test.tsx`: the frame spies (`:6-26`) and the three per-platform
     `ChatThread` tests (`:145-179`), changed only as step 7 says.
   - Goes: the two `chatAtBottom` assertions (`test/chat.test.tsx:56-57`) and `chatAtBottom`
     from the import at `:4`, which keeps `chatBlocks`.
     `test/tail-follow.test.tsx` already pins the same two cases on `atTail` (phase 02,
     section 10).
2. Pass no `anchor`. A thread keeps today's behaviour: it opens at the end and follows within
   48 px, and every move is `scrollToEnd` without animation. `showJump`, anchoring user turns
   and `streaming` are new behaviour and phase 08 decides them as its own changes, inside
   `Chat` and with no new prop on `ChatThreadProps` (DECISIONS.md section 4.7 allows one new
   public slot, `body`).
3. Parts and layout. `MessageScroller` diverges per platform (it injects the platform Button),
   so Chat's shell takes it as a part from its three entries
   (`src/organisms/chat/chat.shared.tsx:209-220`, `src/organisms/chat/chat.ios.tsx:1-32`) and
   imports `MessageScrollerItem` directly. The default thread uses the public scroller and its
   own content (padding 16, gap 14, the values `test/chat-look.test.ts:30` pins on
   `chat.styles.ts` today; phase 08 deletes them there and pins them on this scroller's web skin instead (its section 8, step 7); step 6 covers `:31`). The `assistant` and `terminal` layouts have other content
   metrics (`src/organisms/chat/chat.styles.ts:120-121`, `:161-163`), so the Chat entries build
   two more scrollers (the parts `AssistantScroller` and `TerminalScroller`, phase 08's names) from the same factory, `createMessageScroller(skin, { Button })`, with
   Chat-owned skins whose `content` is today's content style and whose `metrics` state its
   padding and gap, and pass them as parts. The gutter that changes with the measured width
   (`:122-124`) moves from the content container to each item's `style`, so crossing the narrow
   width does not swap the scroller. No public prop is involved, and `flush` is not needed.
4. Rows. Each entry of `chatThreadRows` (`src/organisms/chat/chat.shared.tsx:557-566`) becomes a
   `MessageScrollerItem` with `id={String(message.id)}`: `ChatMessageData.id` is
   `string | number` (`:74`) and the item's `id` is a string. The item is the list item, so the rows inside drop
   their own `LIST_ITEM` (`:422`, `:440`, `:476`) when the thread renders them; the standalone
   `ChatMessage` export (`:411`) keeps its role. The turn margin (`:565`) moves to the item's
   `style`, which `LayoutStyle` allows.
5. The empty state (`:555`) and the pending indicator (`:568`) stay as children that are not
   items, in the same places. The scroller's content keeps `flexGrow: 1`, so the empty state's
   centring style, which grows (`src/organisms/chat/chat.styles.ts:93`), still fills the thread.
   The follow request no longer depends on `pending` by name: the indicator's mount changes the
   content size, which requests a follow.
6. The list container (`src/organisms/chat/chat.shared.tsx:556`) goes: the scroller's viewport is
   the list. The label is on one node instead of two. Its three styles, `blocks`,
   `assistantBlocks` and `terminalBlocks` (`src/organisms/chat/chat.styles.ts:75`, `:128`,
   `:163`), lose their reader and the rows take the scroller's content gap. That is the same
   14 in the default layout and none in `assistant`, but the terminal content's gap is 10
   (`:161`) where its rows are 12 apart today (`:163`), so the terminal skin's content and
   `metrics` take 12: the rows keep their rhythm and the pending line sits 12 under the last
   row instead of 10. Delete the three styles and point `test/chat-look.test.ts:31` and
   `:143` at the skins' metrics. With no empty list under it, the empty state also grows by
   one gap, so its content moves down by half a gap; both differences are checked by capture.
7. Besides the hook tests moved in step 1, tests that reach into structure, and nothing else,
   change:
   - `test/chat-scroll.test.tsx:151` takes one more `firstElementChild` to reach the scroll host.
     Its four call-count expectations (`:165-174`) hold unchanged, because the engine keeps the
     three follow triggers and the one-move-per-frame coalescing.
   - `test/chat-activity-grouping.test.tsx:49`, `:51` and `:53` read the turn margin from the
     list item itself instead of its parent. The count of five list items (`:54`) holds.
8. The scroll throttle goes from 32 ms (`src/organisms/chat/chat.shared.tsx:553`) to the
   scroller's 16, the value the kit scroller asks for while a card listens
   (`src/style/scroll-ancestry.tsx:103`). Not public.

From this phase `Chat` uses `MessageScroller`, `MessageScrollerItem` and, in its entries, the
factory and the `Skin` type. Nothing else of the family is imported for the thread's scrolling
(DECISIONS.md section 10).

## 10. Tests and verification

Unit tests run in the web test DOM, which has no layout: sizes are driven through the layout
handlers and measurements through stubs, as `test/chat-scroll.test.tsx:145-179` does.

`test/message-scroller-logic.test.ts`:

- `openingOf` and `alignmentOf` precedence, every pair.
- `edgesOf` at 8 and 9 px, with unknown sizes, and with `following`. The 48 px tail rule is not
  tested here: phase 02's `test/tail-follow.test.tsx` pins `atTail`, `followsAfterScroll` and
  `TAIL_TOLERANCE`.
- `anchorTarget` clamps at 0; `spacerFor` is 0 when the content already reaches the target and
  never negative.
- `alignedOffset` for the four alignments, clamped to the range, `nearest` a no-op when in view.
- `orderOf` enters arrays and fragments, skips other nodes, keeps `anchor`.
- `diffOrder`: opening, pure prepend, pure append, append with two anchors (the last wins), both
  at once, whole replacement, removal of the anchor.
- `currentAnchor` stays on a long answer's anchor.

`test/message-scroller-engine.test.tsx`:

- Following with `follows`, written for the engine's own frame and `mode` and not copied from
  the hook's tests, which stay with the hook (section 9, step 1): several size and commit
  events in one frame give one unanimated `scrollToEnd`; an event that reports the old offset
  under grown content does not release; an upward scroll releases and a queued move does not
  fire; returning within the tolerance resumes; a viewport resize follows. One source assertion
  reads `message-scroller-engine.ts` and `message-scroller.logic.ts` and expects the import
  from `../../style/tail-follow.js` and no literal 48, so a private copy of the tolerance fails
  the test.
- Without `follows`: the end opening moves once the sizes are known and never again.
- An appended anchor: the follow frame is cancelled, the spacer takes `spacerFor`, one `scrollTo`
  to the target; `animated` false under Reduce Motion.
- The spacer shrinks as the measured end grows and never rises on a stale measurement (sequence
  guard).
- The hold: an unsignalled offset change is put back at the next growth; after a wheel signal it
  is not.
- Spacer at 0 with `follows` enters `following`; without it, `end` turns true.
- Prepend on the web: one `scrollTo` to `offset + delta`, not animated; with `Platform.OS`
  stubbed to a native value, none.
- `onReachStart`: on arrival, once after opening at the start, after a prepend that leaves the
  view there, and not per scroll event. `onScrollableChange` only on a boolean change.
- The handle's return values, the permalink before the first row, and `auto` suppressing follow
  moves until arrival or timeout.
- `onVisibleChange` is not sampled without the prop, is throttled, and fires only on change.
- Timers and the animation frame are cleared on unmount.

`test/message-scroller.test.tsx`, per platform entry where it applies:

- "message scroller follows the end until the reader scrolls up and resumes at the end" (web).
- "message scroller mounts the jump button only while rows are below the view and scrolls to the
  end on press" (web): absent from the tree and the tab order when inert, named by `jumpLabel`,
  focus moves to the transcript.
- Role `log` and the label by default; `aria-busy` with `streaming`; role `list` and `listitem` items
  with `list`.
- The scroller is a tab stop only while its content overflows.
- A scroll event re-renders no row (a render counter in a row).
- The spacer is the last child of the content and is hidden from assistive technology.
- `announcement` is announced once for a live row and never for an opening or prepended row.
- The solid and glass trees of the scroller are identical.
- `flush` drops the padding and the gap.

Focused commands (no CI, no full suite):

```bash
bun test ./test/message-scroller-logic.test.ts ./test/message-scroller-engine.test.tsx ./test/message-scroller.test.tsx
bun test ./test/tail-follow.test.tsx ./test/chat-scroll.test.tsx ./test/chat.test.tsx
bun test ./test/skins-smoke.test.tsx ./test/anatomy-parts-data.test.tsx ./test/axes.test.ts
bun test ./test/design-rules-shells.test.ts ./test/design-rules-source.test.ts ./test/native-roles.test.ts
bun test ./test/touch-target-coverage.test.ts ./test/platform-references.test.ts
bun test ./tools/audit/state-recipes.test.ts ./tools/audit/checklists.test.ts ./tools/docgen/doc-structure.test.ts
bun test ./test/docs-showcase.test.ts ./test/detail-specs.test.ts ./test/detail-presentation.test.ts ./test/docs-library.test.ts ./test/docs-rooms.test.ts ./test/docs-navigation.test.ts
bun run check:api && bun run check:materials && bun run check:interactions && bun run v4:specs:check
bun run check:docs-components
bun run --cwd docs check:skins && bun run --cwd docs check:nav
bun run typecheck
```

`bun run typecheck` covers the kit, `tools/audit` with the registries it imports, `tools/api`,
`tools/tokens` and `tools/axes`; a bare `bunx tsc --noEmit` checks `src/` alone.

Once at the end: `bun run docs:gen:check`, `bun run agent-docs:gen:check`,
`bun run --cwd docs typecheck` (`docs/src/sections/data.tsx`, the live scope,
the three-up registry and the harness route), and the build with `check-size`.

By eye, at `/components/message-scroller`, the `c-conversation` card on the Data page, and
`/testing/message-scroller`, on the web, an iOS simulator and an Android emulator:

| Check | Web | iOS | Android |
|---|---|---|---|
| Opens at the end with no visible jump from the top | desktop and phone width | yes | yes |
| An appended anchor lands 64 under the top in one move; the reply fills the room; no jump when the spacer closes | yes | yes | yes |
| Following keeps the end in view while text streams, without flicker; scrolling up stops it; reaching the end resumes it | wheel, touch emulation, keys, scrollbar | touch | touch |
| Prepending ten rows leaves the reader's row still, at the start and mid-transcript | yes, also while scrolling | yes | yes |
| Jump button: appears away from the end, leaves when there, focus returns to the transcript | keyboard and pointer | touch | touch |
| Focus frame on Tab while rows overflow | yes | not applicable | not applicable |
| Screen reader: name, busy, a new row | a desktop reader | VoiceOver | TalkBack |
| Reduce Motion: every move is instant | yes | yes | yes |
| Light and dark, solid and glass: the scroller adds nothing; the Button follows the mode | yes | yes | yes |

The phase report ends with the Preview block for `components/message-scroller`.

## 11. Acceptance criteria

- [ ] `MessageScroller` and `MessageScrollerItem` are exported from the package with the six
      types, and the API of section 4 is exactly what ships: flat booleans, no string enum, no
      width prop, `LayoutStyle` only.
- [ ] An appended `anchor` row rests 64 px under the top edge with the previous turn showing
      above it, on the web, iOS and Android, and the reply grows into the spacer without the
      view moving.
- [ ] `follows` keeps the end in view within 48 px, pauses when the reader scrolls up, resumes at
      the end, on the jump button and on `scrollToEnd()`, and never animates a follow move.
- [ ] With an anchor and `follows`, the view holds at the anchor until the reply reaches the
      bottom edge and follows from there.
- [ ] Rows prepended above do not move the reader's row on any platform, including at offset 0.
- [ ] The three openings work, and the anchor opening falls back to the end.
- [ ] A scroll event re-renders no row; a test proves it.
- [ ] The ref is the command handle; the three methods return the booleans section 6 states; a
      permalink requested before the first row is honoured.
- [ ] `onReachStart`, `onScrollableChange` and `onVisibleChange` fire on change only, and
      position is not sampled without `onVisibleChange`.
- [ ] The jump button is a kit `Button`, is absent from the tree while inert, and hands focus to
      the transcript when pressed.
- [ ] The viewport is a labelled `log`, busy with `streaming`, a keyboard stop with the kit focus
      frame while its rows overflow; `list` makes it a list of list items.
- [ ] No `Platform.OS` in the shell; the one in the engine is listed in `PLATFORM_MECHANISMS`.
      No DOM access, no raw CSS, no `.web.tsx`.
- [ ] The scroller mounts no material node in either mode; the manifest entries say `inherited`.
- [ ] Reduce Motion makes every programmatic scroll instant.
- [ ] `components/message-scroller` renders with its playground, anatomy and keyboard table; the
      `c-conversation` card follows `c-agent-trace` on the Data page and links `message-scroller`;
      no example names an operating system.
- [ ] Every registry of section 8 has its entry and every focused command of section 10 passes.
- [ ] `test/chat-scroll.test.tsx` and the rest of the Chat tests pass untouched: this phase does
      not edit Chat.
- [ ] The engine holds no follow threshold and no at-the-end rule of its own: `atTail`,
      `followsAfterScroll` and `TAIL_TOLERANCE` come from `src/style/tail-follow.ts`, which this
      phase does not edit.
- [ ] The changeset is a minor naming `@nannier/canvas` only; the three gzip totals are recorded.

## 12. Risks and open questions

1. **A prepend on the web can paint one frame late.** React Native Web answers a measurement
   after a timer, so the corrected offset usually lands before the next paint but is not
   guaranteed to; at offset 0, where history loads, no browser keeps the row in place by itself.
   Closing the gap needs a synchronous layout read on the row's node in the layout effect, which
   is a DOM read. The kit has one reviewed DOM read behind a capability probe
   (`src/style/use-wheel.ts:63-74`), but `CLAUDE.md` requires the owner's authorization for a
   new one. Recommended: ship the measured restore, check the harness on the web, and ask for
   that narrow authorization only if a frame is visible. Reason: no escape hatch is taken on a
   guess.
2. **`showJump` is opt-in; DECISIONS.md section 4.3 says "the built-in jump button".**
   Recommended: keep it built in and opt-in. Reason: flat booleans cannot switch off a default,
   and `ChatThread` must not gain a button in phase 08 without deciding to.
3. **`list` makes each item the list item.** The alternative leaves the role to the row content,
   which saves phase 08 three test lines but makes `list` invalid with any content that is not
   itself a list item, and phase 05's `Message` is not one. Recommended: the item carries the
   role. Reason: the pair is the list (DECISIONS.md section 3.1).
4. **`announcement` is a new prop word.** Without it iOS and Android say nothing when a row
   arrives, because neither has a live log. Recommended: keep it on the item. Reason: the
   scroller cannot derive speakable text from arbitrary children, and a live region on a native
   scroll container would read the whole transcript. Verify with VoiceOver and TalkBack before
   the docs promise wording.
5. **Following releases by offset, not by intent.** shadcn.io releases on any wheel, touch or
   key. Recommended: keep the shipped rule (more than 1 px up while further than 48 px from the
   end), which is phase 02's `followsAfterScroll` and is not restated in the engine. Reason: phase 08 must not change `ChatThread`, and a touch that stays at the end is not
   a decision to leave. The signals still end the anchored hold.
6. **The log has no `aria-relevant`.** A streaming row would be read as it grows. Recommended:
   document `streaming` as required while a turn streams. Reason: it is the only control both
   platforms' typings and React Native Web forward.
7. **Native signals for a trackpad, a mouse wheel, a hardware keyboard and the iOS status-bar
   tap were not verified.** If one scrolls without `onScrollBeginDrag`, the anchored hold would
   put the view back once. Recommended: check on an iPad simulator and an Android emulator with
   a pointer; if a case exists, end the hold natively on any offset change the engine did not
   issue, since there is no scrollbar drag to protect against there. That check joins the one
   already listed for the engine file. Reason: a wrongly kept hold is worse than a wrongly
   released one.
8. **First frame of the opening.** The end opening lands one animation frame after mount, as
   `ChatThread`'s does today; natively the first frame may show the start. `opensAtAnchor` needs
   a measurement and can show one frame at the start on the web. Recommended: accept both and
   record what the devices show. Reason: hiding content natively breaks Liquid Glass, and
   today's thread already behaves this way.
9. **Items must be passed directly.** A wrapper component around `MessageScrollerItem` hides it
   from the order. Recommended: keep the rule, warn in development, and say it on the docs page.
   Reason: the order must be known at commit without measuring every row, and phase 08 maps rows
   inline.
10. **No virtualization.** Every row is mounted and laid out; anchoring, the prepend restore,
    `scrollToMessage` and reading position all assume mounted, measurable direct children.
    `removeClippedSubviews` is left unset and untested. A later phase would need a windowed list
    (the kit's precedent is `virtualized` on StackedList,
    `src/molecules/stacked-lists/stacked-lists.shared.tsx:157-166`), estimated heights for rows
    that are not mounted, index-based targets, and a reworked web restore. An inverted list was
    rejected: it reverses the accessibility order and cannot hold an anchored row at the top.
    Recommended: ship without, and state the limit on the page.
11. **Row gap 14 against the hand-off's 12.** Recommended: 14, the shipped thread's value.
    Reason: phase 08 must not move `ChatThread`'s rows, and hand-off parity for chat is phase
    08's to settle (DECISIONS.md section 12.6).
12. **The `Jump button` anatomy part needs a specimen that shows it.** The knob order makes the
    detail page open at the start, but the playground specimen is the Usage fence, whose two
    rows do not overflow, and whether the anatomy figure uses that specimen was not verified.
    Recommended: give the Usage fence enough rows to overflow its 320 height; if the part still
    does not register, remove it from `an`. Reason: a numbered part that is not drawn fails the
    reader.
13. **An explicit height in docs-side code.** The card and the page examples pass
    `style={{ height: 320 }}`, the Chat page's precedent. In `.md` fences that is accepted (the
    generated example modules are skipped by the usage scan, `tools/docs/component-usage.ts:260`),
    but in `docs/src/sections/data.tsx` every style attribute is a violation of
    `bun run check:docs-components` without a reviewed allowance. Decided: the allowance of
    section 8, step 5. Reason: a scroller that fills its parent cannot be shown without a
    bounded parent, and no kit layout bounds a height.
14. **`onVisibleChange` is the most intricate part and nothing in this plan consumes it.**
    Recommended: build it last; if the asynchronous search is unreliable on a platform, ship the
    phase without the prop and its type and record it for a follow-up. Reason: it is independent
    of everything else here.
15. **Size.** A store, three behaviours and a handle are several kilobytes against about 15 KB
    of headroom shared by 46 phases. Recommended: measure and, if needed, raise the ceiling as
    DECISIONS.md section 12.1 recommends.
16. **Phase 01 lands first.** Settled: phases land in number order (DECISIONS.md section 2), so
    `trace` and `c-agent-trace` exist when this phase lands; DECISIONS.md section 9 covers a phase
    that lands out of order.
17. **A build dependency on phase 02.** DECISIONS.md section 2 lists `02` for this phase, and
    its section 5 lists 03 as a user of the tail-follow piece. Decided: the engine imports
    `atTail`, `followsAfterScroll` and `TAIL_TOLERANCE` from `src/style/tail-follow.ts` and is
    not built on `useTailFollow` (section 3 gives the four reasons). Reason: one home for the
    rules and the 48 px figure, with no gate, cancel, getter or setter added to a hook two
    other callers use unchanged. If the engine later needs a follow rule the module lacks, the rule is added to the
    module in that phase, never written in the engine.
