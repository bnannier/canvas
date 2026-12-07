# Phase 23: Message Branch → `MessageBranch`

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/message-branch |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/message-branch.md` |
| Kind | New kit component |
| Canvas exports | `MessageBranch`, type `MessageBranchProps` |
| Tier and directory | molecule, `src/molecules/message-branch/` (it composes the atoms `Button`, `Icon` and `Text`, and reads phase 05's side context) |
| Docs page | `components/message-branch`, new |
| Depends on | 04 (the docs examples put a `Bubble` in each row); 05 (`useMessageSide()` in `src/style/message-side.tsx`, which phase 05 creates, and the `Message` rows of the docs examples) |
| Unblocks | none |
| Size | M: version counting, controlled and uncontrolled index with optional wrap, a selector of two injected Buttons and a live count, kept-mounted hidden versions, two focus rules and one iOS announcement mechanism |
| New capability needed | none |

## 1. What the shadcn component does

Message Branch keeps every version of one message (a regenerated reply, an edited prompt) and
shows one at a time, with Previous and Next arrows and a "2 of 3" count. Each version wraps a
whole message, so it keeps its own layout and actions. To roll the thread back and drop later
turns, the page points to Checkpoint instead.

**Parts.**

- `MessageBranch`: the root, holding the current index and the registered versions.
- `MessageBranchContent`: the container of the versions.
- `MessageBranchItem`: one version. It registers itself on mount and is counted in document
  order; it may come from a list, a fragment or a custom component.
- `MessageBranchSelector`: a group named "Versions" holding the controls. It may sit anywhere
  inside the branch (for example in a message footer). `from` places it at the end for the
  user's messages.
- `MessageBranchPrevious` and `MessageBranchNext`: ghost buttons named "Previous version" and
  "Next version".
- `MessageBranchPage`: a polite live region reading "N of M", with a `label` function to
  translate it.

**States.**

- Index controlled (`branch`) or uncontrolled (`defaultBranch`, default 0).
- A version is active or inactive; inactive versions carry the hidden attribute.
- A version may be marked pending (`data-pending`); the meaning of pending is not documented.
- The selector renders only with two or more versions; one version looks like a plain message
  with no "1 of 1".
- Previous and Next wrap by default; an app can disable them at the ends.

**Behaviour rules.**

- Only the current version shows; the others stay mounted and hidden, so switching is instant
  and each keeps its own state. The component owns this.
- Versions are counted in document order as they register. Content inside the container that
  is not wrapped in a version is not counted and shows under every version.
- The selector renders only with two or more versions; a selector outside a branch throws.
- Next from the last goes to the first and Previous from the first to the last; both stay
  enabled with two or more versions. The component owns the wrap.
- To stop at the ends, the app controls the index and disables Previous on the first and Next
  on the last; its value wins. The app owns this.
- `onBranchChange` reports the new index, from 0, when the reader moves. The app owns the
  index in controlled mode.
- When the app adds a version in controlled mode it sets the index to the new version (the
  list length before adding). Uncontrolled, the branch stays on the version being viewed.
- With the AI SDK, regenerate drops the old reply, so the app saves it under the prompt's id
  before regenerating; the versions are the saved ones plus the current one; the app keys the
  branch on the newest reply's id with `defaultBranch` at the last index. The app owns this.
- For an edited prompt, each version holds the prompt and its reply as a pair, the selector
  sits in the prompt's footer on the end side, and the branch opens on the last index.
- Server rendering shows the first version with no selector until hydration; then
  `defaultBranch` applies. In a client-only app the chosen version shows from the first frame.

**Keyboard and accessibility.**

- The selector is a group named "Versions"; the buttons are named "Previous version" and
  "Next version"; the names are English and overridable.
- The count is a polite live region, read after each press, and translatable through `label`.
- Hidden versions carry the hidden attribute, so assistive technology skips them.
- Tab moves between Previous and Next, Shift+Tab reverses, Enter or Space activates and the
  count updates.

**Data.** Versions as `Array<{ id, text }>` in the demo; saved replies as a record keyed by
prompt id; a 0-based index; the page label takes a 1-based page and the count.

**Unverified**

- The arrow glyphs and the exact layout of the selector.
- The meaning of `pending` behind `data-pending`.
- The three examples on the page were not readable in the facts file.

## 2. What Canvas has today

**Stepping through items.** `Carousel` takes `index`, `defaultIndex`, `onIndexChange` and
`loop` (`src/organisms/carousel/carousel.shared.tsx:149-156`) and steps with one function that
clamps or wraps (`src/organisms/carousel/carousel.shared.tsx:193-198`). Its arrows are named
"Previous slide" and "Next slide" (`src/organisms/carousel/carousel.shared.tsx:234`), its dots
are a group named "Choose a slide" (`src/organisms/carousel/carousel.shared.tsx:492-499`), and a
slide that waits behind the current one is mounted with `display: "none"`
(`src/organisms/carousel/carousel.shared.tsx:553`). It is a swipe scroller of equal slides with
dots, not a single message with a count.

**A compact previous, count, next row.** `Pagination`'s compact form brackets a
"Page X of N" label with two arrows (`src/atoms/pagination/pagination.shared.tsx:388-395`), in
a row 10 apart (`src/atoms/pagination/pagination.styles.ts:109`), the label at 13/18
(`src/atoms/pagination/pagination.styles.ts:92`) in weight 400 and `muted-foreground`
(`src/atoms/pagination/pagination.styles.ts:154`), the chevrons at 14
(`src/atoms/pagination/pagination.styles.ts:96`). The hand-off draws the same row: gap 10,
14 px chevrons, `400 13px` text (`tools/v4/handoff/cv-kit-inputs.js:76`). It exports
`arrowIcon(direction, rtl)`, which turns the chevrons under right to left
(`src/atoms/pagination/pagination.shared.tsx:145-147`). Its words are fixed English ("Previous
page", "Next page", `src/atoms/pagination/pagination.shared.tsx:203`), it clamps and never
wraps, it has no live region, and its arrows are its own bordered cells.

**The button.** `Button` takes `ghost`, the 28 px `compactIcon` box, `disabled`,
`accessibilityLabel`, `onFocus` and `onBlur` (`src/atoms/button/button.shared.tsx:41`, `:72-74`,
`:126`, `:133`, `:180`; `src/atoms/button/button.styles.ts:300`) and forwards its ref
(`src/atoms/button/button.shared.tsx:242`). Its platform builds differ, so a shell takes it as
a part (`src/molecules/empty-state/empty-state.tsx:8`,
`src/molecules/empty-state/empty-state.ios.tsx:9`).

**The side of a message.** Phase 05 adds `src/style/message-side.tsx` with
`MessageSideProvider` and `useMessageSide()`, which returns `true`, `false` or `undefined`
outside a row, and states that phase 23 reads it (`plans/ai-chat/phases/05-message.md:424-431`).
Its `Message` takes `end`, `footer` and `copyValue` (`plans/ai-chat/phases/05-message.md:220-260`).

**State, layout and text helpers.** `useControllableState(controlled, default, onChange)`
fires the callback in both modes (`src/style/use-controllable-state.ts:31-38`). `FILL`,
`LayoutAxisProvider`, `useLayoutAxis`, `columnAxis` and `useFillStyle` are in
`src/style/sizing.ts` (`:46`, `:79`, `:84`, `:98`, `:244`). `tabularNums()` sets tabular figures (`src/style/numerals.ts:24`),
`isRTL()` reads the writing direction (`src/style/rtl.ts:18`). The body text of a turn is
14/21.7 in `foreground` (`src/organisms/chat/chat.styles.ts:149`) and a turn's content stacks
6 apart (`src/organisms/chat/chat.styles.ts:61`; hand-off `tools/v4/handoff/cv-kit-code3.js:131`).

**Announcing.** The kit's live pair is `accessibilityLiveRegion="polite"` with
`aria-live="polite"` (`src/molecules/alert/alert.shared.tsx:299-300`). React Native maps
`aria-live` to `accessibilityLiveRegion` (`node_modules/react-native/Libraries/Components/View/View.js:66-68`),
which is Android only (`node_modules/react-native/Libraries/Components/View/ViewAccessibility.d.ts:236-245`).
`AccessibilityInfo.announceForAccessibility` is an empty function in React Native Web
(`node_modules/react-native-web/dist/exports/AccessibilityInfo/index.js:79`). A platform check
inside a shell is allowed only for a listed mechanism, as `stepper.accessibility.ts` does
(`test/design-rules-shells.test.ts:100-113`; `src/atoms/stepper/stepper.accessibility.ts:31`).

**Hiding and focus.** The hidden set the kit uses is `aria-hidden`,
`accessibilityElementsHidden` and `importantForAccessibility="no-hide-descendants"`
(`src/organisms/chat/chat.shared.tsx:240`). `focusInto` moves focus without scrolling
(`src/style/accessibility-focus.ts:87-93`). A view takes bubbling `onFocus` and `onBlur`
through the cast in `frameHandlers` (`src/style/focus-frame.tsx:137-150`). A plain view becomes
a named group with `role="group"` and `accessibilityLabel` (`src/atoms/badge/badge.shared.tsx:567-573`).

**Missing.** No kit component keeps several versions of one message and switches between them
with a count. `briefs/kit-parts.md` section 1 lists no candidate for Message Branch.

## 3. Conversion decisions

**Parts and props**

| shadcn.io | Canvas |
|---|---|
| `MessageBranch` (root) | `MessageBranch`, one component |
| `MessageBranchContent` | the versions column inside `MessageBranch`; no part of its own |
| `MessageBranchItem` | each top-level child of `MessageBranch` is one version |
| `MessageBranchSelector` | drawn by `MessageBranch` under the shown version, a group named `selectorLabel` |
| `MessageBranchPrevious` | the kit `Button ghost compactIcon` with a chevron, named `previousLabel` |
| `MessageBranchNext` | the same, named `nextLabel` |
| `MessageBranchPage` | the count text inside the selector |
| `branch` | `value` (DECISIONS 3.6) |
| `defaultBranch` | `defaultValue` |
| `onBranchChange(branch)` | `onValueChange(value)` |
| `label(page, count)` | `formatCount(position, count)`, a string |
| `from` | `end`; inside a `Message` the row's side wins |
| Previous and Next `disabled` | `disabled` on the branch, for both arrows |
| `clickEffect`, `focusableWhenDisabled`, `isLoading`, `nativeButton`, `render` | dropped: Base UI host options with no meaning in React Native |
| `className` | dropped: no styling escape hatch |
| `data-state`, `data-pending`, `data-from` | not exposed: the state is the shown version; `pending` is undocumented; the side is `end` |
| `from="assistant"` or `"system"` | the default start side: no prop |
| An item from a list, a fragment or a custom component | an array child is flattened, one version per element; a fragment or a custom component is one version (section 6) |
| AI Elements `Branch`, `BranchMessages`, `BranchSelector`, `BranchPrevious`, `BranchNext`, `BranchPage` | the same one component; no alias is exported (DECISIONS section 2) |

**States**

| shadcn.io | Canvas |
|---|---|
| Controlled or uncontrolled index | `value` or `defaultValue`, `useControllableState` |
| Active or inactive version | the shown version; the others hidden and kept mounted |
| Pending version | dropped: a version that is still arriving is a `Message streaming` (phase 05) |
| Selector only with two or more versions | the same |
| One version looks like a plain message | the same: no selector, no wrapper chrome |
| Wrap by default; the app disables the ends | stop by default, with the ends disabled; `loop` wraps |

**Behaviour, keyboard and accessibility**

| shadcn.io rule | Canvas |
|---|---|
| Only the current version shows; others stay mounted | the same once a version has been shown; a version mounts when first shown (section 6) |
| Counted in document order on registration | counted at render from the children, in order; no registration |
| Unwrapped content shows under every version | dropped: the app places shared content outside the branch |
| Selector only with two or more | the same |
| Selector outside a branch throws | not applicable: the selector is not a separate part |
| Next and Previous wrap | `loop` |
| The app disables the ends | built in without `loop` |
| `onBranchChange` reports the new index | `onValueChange`, in both modes, not on a clamp |
| Controlled: the app moves to a new version it adds | the same; documented |
| Uncontrolled: stays on the viewed version | the same: a new child at the end does not move the index |
| AI SDK: save the old reply, key on the newest id | app-owned; a docs example shows the keyed form |
| Edited prompt: prompt and reply per version, selector at the end; a hidden version hides its own selector | `end` inside the user's `Message`, or an edited pair per version (section 8); the branch draws one selector, so none is hidden with a version |
| Server rendering shows the first version until hydration | improved: counting happens at render, so the server shows `defaultValue` with its selector |
| Group named "Versions" | `role="group"` named `selectorLabel` |
| Buttons named "Previous version" and "Next version" | the same defaults; `previousLabel`, `nextLabel` translate them |
| Count is a polite live region | the live pair on the web and Android, an announcement on iOS (section 6) |
| Translate the count with `label` | `formatCount` |
| Hidden versions skipped by assistive technology | `display: "none"` and the kit's hidden set |
| Tab between the buttons, Enter or Space activates | the kit `Button`'s keys |

**Composed from, dependencies and browser-only mechanisms**

| shadcn.io | Canvas |
|---|---|
| Message | not composed: the app puts `Message` rows in the versions, or the branch in a `Message` |
| Bubble | not composed: a version may be a `Bubble` |
| Button (ghost) | the kit `Button`, injected per platform |
| Checkpoint | not composed: the related component (phase 17), named on the page |
| Base UI Button | the kit `Button` |
| React context for registration | not needed: versions are the children |
| `@ai-sdk/react` regenerate | app-owned |
| Clipboard (demo Copy) | `Message`'s `copyValue` (phase 05) in the example |
| `hidden` attribute and CSS | `display: "none"` with the hidden set, the same on all three platforms |
| Registration before paint | not needed: counted at render |
| `aria-live` on the count | the live pair plus an iOS announcement |
| Base UI `render` and `nativeButton` | dropped |
| Document-order item counting | `Children.toArray` order |
| Versions `{ id, text }` | not consumed: versions are elements; the app keys them by id |
| Saved replies by prompt id | app-owned |
| 0-based index, 1-based page | `value` is 0-based; `formatCount` receives the 1-based position |

**One component.** The root, content, item, selector, buttons and page become one component
with props (DECISIONS 3.1). The selector's place is fixed (under the shown version, on its
side), which covers shadcn.io's two placements: under an assistant reply, and at the end under
a user prompt. An app that wants the selector inside a `Message` footer puts the branch in the
`Message` body instead (section 8).

**Why not Pagination or Carousel.** Pagination has fixed "Page" words, no wrap, no live
region, and draws bordered cells where shadcn.io draws ghost buttons; extending it with a
version mode would change a navigation control into a message control. Carousel is a swipe
scroller with dots and slide geometry. MessageBranch reuses their pieces instead: Carousel's
clamp-or-wrap rule and its hidden waiting slide, Pagination's compact row metrics and its
`arrowIcon`.

**State.** The component owns the shown index (when uncontrolled) and which versions have been
mounted. The app owns the versions, their order, the controlled index, regeneration and saving
earlier replies.

## 4. Canvas API

```tsx
import type { ReactNode } from "react";
import type { LayoutStyle } from "../../style/index.js";

/**
 * Several versions of one message, one shown at a time, with Previous and Next and an
 * "N of M" count. FILL: the versions span the column they are given.
 */
export interface MessageBranchProps {
  /**
   * The versions, oldest first. Each top-level child is one version: a `Message`, a
   * `Bubble`, or any content. A string or number renders in the turn's body text. A
   * fragment is one version. Key each version by its id so its state follows it.
   */
  children?: ReactNode;

  // Selection.
  /** The shown version, from 0. Pair with `onValueChange`. Omit for uncontrolled. */
  value?: number;
  /** The version shown first when uncontrolled, from 0. @default 0 */
  defaultValue?: number;
  /** Called with the new index, from 0, when the reader moves to another version. */
  onValueChange?: (value: number) => void;

  // Stepping.
  /** Next from the last version goes to the first, and Previous from the first to the last. Without it the arrows stop and disable at the ends. */
  loop?: boolean;
  /** Both arrows show but ignore presses and are announced as disabled. */
  disabled?: boolean;

  // Side.
  /**
   * Lines the selector up at the end, for the reader's own messages. Inside a `Message`
   * the row's side decides and this is ignored.
   */
  end?: boolean;

  // Words.
  /** Names the selector group. @default "Versions" */
  selectorLabel?: string;
  /** Names the Previous button. @default "Previous version" */
  previousLabel?: string;
  /** Names the Next button. @default "Next version" */
  nextLabel?: string;
  /**
   * The count's text, from the 1-based position and the number of versions. Pass it to
   * translate the count ("2 de 3").
   * @default (position, count) => `${position} of ${count}`
   */
  formatCount?: (position: number, count: number) => string;

  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width: the parent layout container provides the bounds. */
  style?: LayoutStyle;
}

/** Several versions of one message, one shown at a time, with Previous, Next and a count. */
export declare function MessageBranch(props: MessageBranchProps): ReactNode;
```

**Axes.** None of intent, size, density or status. `loop`, `disabled` and `end` are
orthogonal booleans. With fewer than two versions `loop` and `disabled` are ignored, because no
selector is drawn; `end` still keeps the versions column from stretching (section 6, "Side").

**State.** `value`, `defaultValue`, `onValueChange` through `useControllableState`
(`src/style/use-controllable-state.ts:31-38`), the selection names of DECISIONS 3.6. The value
rendered is clamped into `[0, count - 1]`; a clamp does not call `onValueChange`. A controlled
value cleared to `undefined` keeps the last one, as the hook does.

**Callbacks.** `onValueChange(value)` reports a reader's move, the shape of
`onIndexChange` (`src/organisms/carousel/carousel.shared.tsx:153-154`) under the family's
selection name. `formatCount` is a formatter that returns a string, the form of
`formatValue` (`src/charts/chart/chart.shared.tsx:118`), because the count is also announced.

**Names.** `selectorLabel`, `previousLabel` and `nextLabel` follow the `<part>Label` form for
controls inside a component (DECISIONS 3.5). The root has no `accessibilityLabel`: it is a
column of content, and the group that needs a name is the selector.

**Sizing.** FILL through `useFillStyle("MessageBranch")` (`src/style/sizing.ts:244`). The
selector hugs its content inside the root and sits on the start or end side.

**Examples.**

```tsx
// Three generated replies, newest shown.
<MessageBranch defaultValue={2}>
  <Message key="r1" author="Assistant"><Bubble>Try a cache.</Bubble></Message>
  <Message key="r2" author="Assistant"><Bubble>Memoise the selector.</Bubble></Message>
  <Message key="r3" author="Assistant"><Bubble>Move the query to the server.</Bubble></Message>
</MessageBranch>

// Controlled, wrapping, translated.
<MessageBranch value={shown} onValueChange={setShown} loop selectorLabel="Versiones"
  previousLabel="Versión anterior" nextLabel="Versión siguiente"
  formatCount={(n, total) => `${n} de ${total}`}>
  {replies.map((reply) => <Message key={reply.id} author="Assistant"><Bubble>{reply.text}</Bubble></Message>)}
</MessageBranch>
```

## 5. Anatomy and look

**Anatomy parts**, in this order: `Version` (the shown version's wrapper), `Selector` (the
group), `Previous`, `Count`, `Next`. They are registered with `useAnatomyPart` and the tree
renders inside `AnatomyScope` (`src/style/anatomy.tsx:90-118`), so the composed `Button`s
register none of theirs (`test/anatomy-parts-data.test.tsx:19`).

**Structure.** A FILL column: the versions column, then the selector row (only with two or more
versions) holding Previous, the count and Next.

The measured shadcn.io Message Branch previews at 1280 and 390 px supersede the original Pagination estimates. See `briefs/shadcn/measured/message-branch.md`.

| Part | Measured geometry | Canvas treatment |
|---|---|---|
| Root | Column, 8 px gap | Fills the parent’s bounds. |
| Versions | One visible version, 14/20 body | The message side aligns the visible child. |
| Selector | 92 × 24 px for a single-digit English count, 2 px gap | Start for replies, end for edited prompts. |
| Arrows | 24 × 24 px ghost buttons, 8 px corner, 12 px glyph | The platform Button’s `tinyIcon` size retains its native hit target. |
| Count | 40 × 16 px, 4 px horizontal padding, 12/16 medium | A 40 px minimum allows longer translated counts and font scaling. |

**Skins.** No platform ships a message version switcher, so the iOS and Android skins alias the
web skin (design-language rule 4; DECISIONS section 6). The shell is
`createMessageBranch(skin, parts)` with `parts.Button`; each entry injects its platform's
`Button`, as `EmptyState` does (`src/molecules/empty-state/empty-state.ios.tsx:9`). `Icon` and
`Text` are imported directly. Because an entry injects a divergent part, `MessageBranch` is
registered for the docs three-up (section 8, step 9); its `PLATFORM-REFERENCES.md` treatment is
`Shared`.

**Solid and glass.** The branch paints nothing of its own: the versions are the app's content
and keep their own treatment (a `Bubble` its pane, phase 04), the count is ink, and a ghost
`Button` stays unfilled in both modes (`tools/materials/manifest.ts:20`). Materials role:
`inherited`. The tree is the same in solid and glass apart from what the children and the
Button draw.

**Parity.** The hand-off has no message branch. The selector is drawn from the hand-off's
compact pagination row and its ghost Button, and the component is declared in
`tools/v4/repository-components.ts` (section 8, step 7).

## 6. Behaviour

**Versions.** `versionsOf(children)` is `Children.toArray(children)` with `null`, `undefined`
and booleans dropped, so a list, a conditional and an array all count, and a fragment counts as
one. `count` is its length. Each version keeps the key `Children.toArray` gives it, so a
version keyed by id keeps its state when versions are added after it.

**Index.**

| Case | Rendered index |
|---|---|
| `count` is 0 | no version and no selector; the root is an empty FILL column |
| `count` is 1 | 0; no selector |
| uncontrolled | `defaultValue` (clamped), then the reader's moves |
| controlled | `value`, clamped into `[0, count - 1]` |
| a version is added at the end, uncontrolled | unchanged: the reader stays on the version being viewed |
| the shown version is removed | the clamp moves to the new last version; `onValueChange` is not called |

**Stepping.** `stepVersion(current, delta, count, loop)` returns the next index: with `loop`,
`((current + delta) % count + count) % count`; without, the clamp. It is Carousel's rule
(`src/organisms/carousel/carousel.shared.tsx:193-198`) written in the component's own
`message-branch.logic.ts`, not imported from the organism. A press that yields the same index
does nothing; any other calls the setter, which fires `onValueChange` in both modes.

**Arrows.**

| Condition | Previous | Next |
|---|---|---|
| `disabled` | disabled | disabled |
| no `loop`, first version | disabled | enabled |
| no `loop`, last version | enabled | disabled |
| `loop` | enabled | enabled |

**Hidden versions.** A version mounts the first time it is shown and stays mounted after:
`mounted` is a set of keys in a ref, seeded with the first shown key. Every mounted version
that is not shown renders in a wrapper with `display: "none"` (Carousel's waiting slide,
`src/organisms/carousel/carousel.shared.tsx:553`) and the hidden set
(`src/organisms/chat/chat.shared.tsx:240`). So switching back is instant and keeps a version's
state (an expanded reasoning block, a scroll offset inside a code block), while a branch of
twenty saved replies does not mount twenty on first render. The shown version's wrapper is a
plain view with no role.

**The count.** The count's `Text` sits in a view that carries the live pair,
`aria-live="polite"` and `accessibilityLiveRegion="polite"`
(`src/molecules/alert/alert.shared.tsx:299-300`), so the web and Android read the new count
after a press. iOS has no live region
(`node_modules/react-native/Libraries/Components/View/ViewAccessibility.d.ts:236-245`), so a
new file `message-branch.accessibility.ts` exports `announceCount(text)`, which calls
`AccessibilityInfo.announceForAccessibility(text)` only when `Platform.OS === "ios"`; it is
listed in `PLATFORM_MECHANISMS` (`test/design-rules-shells.test.ts:100-113`) as "iOS has no
live region, so the version count is announced; the web and Android read the live pair". The
shell calls it from an effect when the count text changes after mount, never on the first
render. The count text is `formatCount(index + 1, count)`.

**Focus.** The arrows are the only stops, and Tab and Shift+Tab move between them.

1. Arrow at an end. When the reader presses Next onto the last version without `loop`, the
   Next button becomes disabled while it holds focus, and a disabled button drops keyboard
   focus to the page body on the web. The shell tracks which arrow holds focus from the
   Buttons' `onFocus` and `onBlur` (`src/atoms/button/button.shared.tsx:72-74`); in a layout
   effect, when the focused arrow has just become disabled and the other is enabled, it calls
   `focusInto` on the other arrow's ref (`src/style/accessibility-focus.ts:87-93`). With both
   disabled (`disabled` turned on while focused) focus stays where the browser puts it. On iOS
   and Android a view takes no key focus by default, so the flag never sets and the screen
   reader keeps its own focus on the disabled button, which it announces as dimmed.
2. Focus inside a version that becomes hidden. A version can hold focus (a Copy button in a
   `Message` footer) when the app changes `value`. Each version wrapper takes bubbling
   `onFocus` and `onBlur` through the cast `frameHandlers` uses
   (`src/style/focus-frame.tsx:137-150`) to record that focus is inside it. When that version
   becomes hidden, a layout effect moves focus to an enabled arrow (Next first, then
   Previous); with no enabled arrow, to the selector group's view, which carries
   `tabIndex={-1}` (the form of `src/molecules/alert-dialog/alert-dialog.shared.tsx:326`).
3. Pressing an arrow keeps focus on it; the new version is not focused, so the reader keeps
   stepping.

**Keyboard.**

| Key | On | Effect |
|---|---|---|
| Tab, Shift+Tab | the selector | moves between Previous and Next; disabled arrows are skipped |
| Enter, Space | an arrow | steps one version; the count updates and is read |

There are no arrow keys, as on shadcn.io: the selector is two buttons, not a slider.

**Roles, names and states,** the same on the web, iOS and Android:

| Node | Role and name |
|---|---|
| Root | none |
| Shown version | none: its content keeps its own roles (a `Message` row's group) |
| Hidden versions | hidden from assistive technology |
| Selector | `role="group"` named `selectorLabel` (`src/atoms/badge/badge.shared.tsx:567-573`) |
| Previous, Next | buttons named `previousLabel`, `nextLabel`; disabled through the kit `Button` |
| Count | text, in a polite live region (web, Android) or announced (iOS) |
| Chevrons | decorative, through the `Button` icon slot |

**Side.** `const onEnd = useMessageSide() ?? !!end;` (phase 05's rule,
`plans/ai-chat/phases/05-message.md:430-431`). Inside a `Message` the row's side decides;
outside, `end`. With `onEnd` the selector sits at the end and the versions column does not
stretch, so a hugging `Bubble` stays on the reader's side.

**Right to left.** The row and the alignment follow the writing direction. The chevrons come
from `arrowIcon(direction, isRTL())` (`src/atoms/pagination/pagination.shared.tsx:145-147`,
`src/style/rtl.ts:18`), imported from `../../atoms/pagination/pagination.shared.js`, so
Previous points to the reading start. Previous stays first in reading order.

**Server rendering.** The versions are counted at render, so the server HTML already shows the
`defaultValue` version with its selector; there is no hydration gap and no layout effect
before paint.

**Pointer and touch.** Hover, press feedback and the touch target are the kit `Button`'s;
`compactIcon` brings its own target (`plans/ai-chat/phases/06-attachment.md:428` records the
same reliance). The shell has no `Pressable` of its own.

## 7. Motion

None. Switching versions is an instant swap, as on shadcn.io (no timings are stated in the
facts file). The arrows' press feedback is the kit `Button`'s. Nothing to hold under Reduce
Motion, no timing table and no tuning-harness obligation. A hidden version's own loops (a
streaming `Message`'s dots) stop while it is `display: "none"` only if their owner pauses them;
the docs advise showing a streaming reply as the current version, never a hidden one.

## 8. Work breakdown

Follow `briefs/kit-conventions.md` section 14.2; the steps below name what is specific to this
phase. Phase 05 must have landed: `src/style/message-side.tsx` exists.

1. **Logic.** Create `src/molecules/message-branch/message-branch.logic.ts`:
   - `versionsOf(children: ReactNode): ReturnType<typeof Children.toArray>` as section 6.
   - `clampVersion(value: number, count: number): number`.
   - `stepVersion(current: number, delta: 1 | -1, count: number, loop: boolean): number`.
   - `defaultCount(position: number, count: number): string` returning `${position} of ${count}`.
2. **Skin.** Create `message-branch.styles.ts`: `MessageBranchSkin` with `gap`, `selectorGap`,
   `iconSize`, `countType: TextStyle` and `bodyType: TextStyle` (section 5); `webSkin`;
   `export const iosSkin = webSkin; export const androidSkin = webSkin;`.
3. **Accessibility mechanism.** Create `message-branch.accessibility.ts` with
   `announceCount(text: string): void` as section 6, and add its line to
   `PLATFORM_MECHANISMS` in `test/design-rules-shells.test.ts` (`:100-113`), beside the stepper
   entry: `"src/molecules/message-branch/message-branch.accessibility.ts": "iOS has no live
   region, so the version count is announced; the web and Android read the live pair",`.
4. **Shell.** Create `message-branch.shared.tsx`:
   - `MessageBranchProps` with the JSDoc of section 4;
     `MessageBranchParts = { Button: typeof Button }`.
   - `createMessageBranch(skin, parts)`: anatomy parts first; `useControllableState(value,
     defaultValue, onValueChange)`; `versionsOf`; the clamp; the mounted-key ref; the side
     from `useMessageSide() ?? !!end` (imported from `../../style/message-side.js`); the root
     `View` with `[useFillStyle("MessageBranch"), { gap: skin.gap }, style]` inside
     `AnatomyScope`; the versions column inside
     `LayoutAxisProvider value={columnAxis(!onEnd, parent, true)}` (`useLayoutAxis`,
     `src/style/sizing.ts:84`); each mounted version in a wrapper (string or number children in
     `Text` with `bodyType` and `foreground`); the selector when `count >= 2`.
   - The selector: a `View` with `role="group"`, `accessibilityLabel` and `aria-label` set to
     `selectorLabel`, `tabIndex={-1}`, a row with `gap: skin.selectorGap`, `alignSelf` start or
     end. The two arrows are `<parts.Button ghost compactIcon accessibilityLabel={...}
     disabled={...} iconLeft={<Icon {...{ [arrowIcon("previous", isRTL())]: true }}
     decorative size={skin.iconSize} />} onPress={...} onFocus={...} onBlur={...} />` (the
     glyph and `decorative` as Pagination's chevron has them, `src/atoms/pagination/pagination.shared.tsx:182`,
     but no `color`, so it takes the Button's label ink, `src/atoms/button/button.shared.tsx:32-36`), each wrapped in its
     `AnatomyPart`; the count is `Text` with `[skin.countType, { color:
     tokens["muted-foreground"] }, tabularNums()]` and `numberOfLines={1}` inside the live
     view.
   - The focus rules of section 6, with `focusInto` imported by path from
     `../../style/accessibility-focus.js`.
   - `devWarn` (`src/style/dev-warn.ts:37`) when `value` or `defaultValue` is negative or not
     an integer, and when `formatCount` returns an empty string.
   - Import `Icon` from `../../atoms/icon/icon.js`, `arrowIcon` from
     `../../atoms/pagination/pagination.shared.js`; never a platform file.
5. **Entries.** Create `message-branch.tsx`, `message-branch.ios.tsx` and
   `message-branch.android.tsx` in the form of `src/molecules/empty-state/empty-state.tsx:1-9`
   and `src/molecules/empty-state/empty-state.ios.tsx:1-10`, injecting the web, iOS and
   Android `Button`. JSDoc on the web export: "Several versions of one message, one shown at a
   time, with Previous, Next and an N of M count." Export the type from all three. Add
   `export * from "./message-branch/message-branch.js";` to `src/molecules/index.ts` in
   alphabetical order, after the `media-objects` line (`src/molecules/index.ts:15`) and before
   `phone-input`.
6. **Page.** Create `src/molecules/message-branch/message-branch.md`
   (`briefs/kit-conventions.md` section 10.1). Intro: "Several versions of one message, one
   shown at a time, with Previous and Next and a count." One paragraph: the app keeps the
   versions and saves an earlier reply before regenerating; to drop later turns use
   Checkpoint.
   - **Usage**, the first fence (the playground and specimens start from it,
     `docs/src/ui/detail/frame.tsx:111-118`):

     ```tsx
     <MessageBranch defaultValue={2}>
       <Message key="r1" author="Assistant"><Bubble>Cache the response for five minutes.</Bubble></Message>
       <Message key="r2" author="Assistant"><Bubble>Memoise the selector so it runs once per change.</Bubble></Message>
       <Message key="r3" author="Assistant"><Bubble>Move the query to the server and stream the rows.</Bubble></Message>
     </MessageBranch>
     ```

   - **Variants**, one fence each:
     - "Loop": the same with `loop`.
     - "Edited prompt": the user's turn holds the branch, `<Message end accessibilityLabel="You
       said"><MessageBranch defaultValue={1}><Bubble>Make it shorter.</Bubble><Bubble>Make it
       shorter and friendlier.</Bubble></MessageBranch></Message>`, so the selector sits at
       the end under the prompt.
     - "Controlled with copy": a `Stateful` holding the index; a `Message` whose body is the
       branch over strings and whose `copyValue` is the shown string, so Copy follows the
       version.
     - "Regenerate": a `Stateful` holding a list of replies and a `Button small outline`
       "Regenerate" that appends one and sets the index to the new last; the branch keyed by
       the newest id.
     - "Translated": the Spanish words and `formatCount`.
     - "Disabled": `disabled` with three versions.
   - **Do and Don't**: a branch of whole versions against one `Message` with a hand-placed
     `Pagination compact` under it (the words say "Page", nothing is announced); a branch for
     versions of one turn against a branch used to undo later turns (use Checkpoint).
   - Examples follow `.agents/skills/canvas-example-style`, pass no style and name no mobile
     platform.
7. **Repository filing.** In `tools/v4/repository-components.ts`:
   - In `REPOSITORY_COMPONENTS`, directly after the `context-meter` entry and before the
     `"flow-editor"` entry (`tools/v4/repository-components.ts:43`), inside the object literal:

     ```ts
     "message-branch": {
       section: "Surfaces & data",
       after: "context-meter",
       props: "MessageBranchProps",
       tier: "molecule",
       spec: { k: "loop?;end?;disabled?", an: ["Version", "Selector", "Previous", "Count", "Next"], kb: "button", w: "fill" },
     },
     ```

     `kb: "button"` is a hand-off pattern (`tools/v4/handoff/cv-kit.js:101`), so no
     `REPOSITORY_KEYBOARD` row is added (`tools/v4/derive-detail-specs.ts:304-305`).
   - In the `c-conversation` entry of `REPOSITORY_CARDS` (created by phase 03), append
     `"message-branch"` to `links` after `"context-meter"` and `"MessageBranch"` to
     `groupNames` after `"ContextMeter"`. The card's scene
     replays one exchange with a reply that grows frame by frame
     (`plans/ai-chat/phases/03-message-scroller.md:1027-1031`); a version selector under a
     reply that is still arriving would show a state the docs advise against, so the scene is
     not changed (DECISIONS section 9).
   - Then `bun run v4:specs` and `bun tools/v4/derive-showcase.ts`.
8. **Docs registration.** In `docs/src/core/data/components.ts` add
   `{ slug: "message-branch", name: "MessageBranch", category: "Molecules" },` directly after
   the `context-meter` row and before the `flow-editor` row
   (`docs/src/core/data/components.ts:11`). In `docs/src/data/nav.config.json`, in "Surfaces &
   data" (`docs/src/data/nav.config.json:402`), add `{ "slug": "message-branch", "label":
   "MessageBranch", "icon": "git-branch" }` after the `context-meter` entry; `gitBranch` is a
   kit glyph (`src/atoms/icon/icon.glyphs.ts:860`) and `nav.ts` maps the kebab name
   (`docs/src/data/nav.ts:9`). In `docs/src/core/live-scope.ts` add `MessageBranch` to the kit
   import and the scope (the form of `docs/src/core/live-scope.ts:49` and `:221`). `Stateful`
   is already in scope (`docs/src/core/live-scope.ts:151`, `:168`). Then `bun run docs:gen`.
9. **Three-up.** In `docs/src/core/platform-skins.ts`, import `MessageBranch as
   MessageBranchIOS` and `MessageBranch as MessageBranchAndroid` from the platform entries
   beside the EmptyState pair (`docs/src/core/platform-skins.ts:84-85`) and add them to the
   `ios` (`:132`) and `android` (`:152`) tables. `bun run --cwd docs check:skins`.
10. **Platform reference.** Beside the chat row (`PLATFORM-REFERENCES.md:119`):
    `| message-branch | Shared | Built | (none: iOS has no control for switching between versions of a message; a page control or stepper does a different job) | (none: Material 3 has no message version switcher) | [message-branch (Web)](https://www.shadcn.io/ui/message-branch) (shadcn.io Message Branch: versions of one message with previous, next and an N of M count) |`.
11. **Registries.**
    - `tools/api/manifest.ts`: `MessageBranch: { kind: "component", docs: "components/message-branch" }`
      and `MessageBranchProps: { kind: "type", docs: "components/message-branch" }`
      (`tools/api/manifest.ts:73-74` form). `bun run check:api --write-snapshot`, then
      `bun run check:api`.
    - `tools/materials/manifest.ts` (`:25` form):
      `{"name": "MessageBranch", "tier": "molecules", "family": "message-branch", "docsRoute": "components/message-branch", "roles": ["inherited"], "target": "I versions keep their own treatment; the selector is ink with ghost Buttons.", "unpaintedVariants": "No pane, wash or rim of its own in any state; ghost arrows stay unfilled.", "verification": ["inherited-composition", "semantic-state"]}`.
      `bun run check:materials`.
    - `tools/interactions/registry.ts`: add `"message-branch"` to `inventory`
      (`tools/interactions/registry.ts:3-5`) and
      `{ id: "message-branch-step", components: ["message-branch"], layer: "unit-web", file: "test/message-branch.test.tsx", test: "previous and next move one version, stop at the ends unless loop, and report the index" }`
      (`tools/interactions/registry.ts:17` form). `bun run check:interactions`.
    - `e2e/support/state-recipes.ts`: `"message-branch": { disabled: disabled("default", byRole("button", "Next version")) }`;
      the Usage example opens on its last version, so Next is disabled there, the form of
      Pagination's end-arrow recipe (`e2e/support/state-recipes.ts:2183`). The shell imports no
      `useHover`, so `tools/audit/state-recipes.test.ts:152` does not change.
      `bun test ./tools/audit/state-recipes.test.ts`.
    - `tools/audit/plan-specifics.ts` (`:211` form):
      `{ slug: "message-branch", families: ["navigation"], native: "DF / DF (neither platform ships a version switcher; the platform Button part stays)", specifics: ["selector only from two versions", "stop at the ends unless loop", "count announced: live pair on web and Android, announcement on iOS", "hidden versions kept mounted and hidden from assistive tech", "focus kept on an arrow and pulled out of a hidden version", "side from the Message row"] }`.
    - No `tools/axes/registry.ts` entry: no first-match chain. `bun test ./test/axes.test.ts`.
12. **Tests.** Section 10. Add the `MessageBranch` row to `test/skins-smoke.test.tsx` (the
    `SkinCase` form, `test/skins-smoke.test.tsx:42-55`, with two string children so the
    selector and the injected Button mount), and a case to `test/anatomy-parts-data.test.tsx`
    (`:24-25` form) expecting `["Count", "Next", "Previous", "Selector", "Version"]`.
13. **Generated references.** `bun run agent-docs:gen`.
14. **Size.** Build and compare the three bundles against `JS_MAX_GZIP`
    (`scripts/check-size.ts:153`); raise it in the same commit with measured figures only if
    crossed.
15. **Changeset.** Create `.changeset/message-branch.md`:

    ```md
    ---
    "@nannier/canvas": minor
    ---

    Add MessageBranch, a new public molecule: several versions of one message (regenerated replies, edited prompts), one shown at a time, with Previous and Next buttons and an announced "N of M" count. The index is controlled or uncontrolled, the arrows stop at the ends unless `loop` is set, hidden versions stay mounted and keep their state, and inside a Message the selector follows the row's side. Minor justification: a new public component (MessageBranch) with its type (MessageBranchProps).
    ```

16. **Verify** (section 10) and commit with the repository's author identity.

## 9. Chat integration

Versions of a reply are one `body` row in place of the reply's `content` (DECISIONS 4.7):

```tsx
const messages: ChatMessageData[] = [
  { id: "u1", role: "user", content: "How do I speed up this list?" },
  { id: "a1", role: "assistant", content: "", body: (
    <MessageBranch key={replies.at(-1)!.id} defaultValue={replies.length - 1}>
      {replies.map((reply) => <Markdown compact key={reply.id}>{reply.text}</Markdown>)}
    </MessageBranch>
  ) },
];
```

The app saves each reply under the prompt's id before it regenerates, so `replies` holds the
saved ones plus the newest; keying the branch on the newest id remounts it on the newest
version, as shadcn.io's AI SDK rule describes. `body` renders under `content`, outside any
bubble, in the row's content column (86 percent of the thread in the
default layout, the reading column less 4 px in `assistant`, the full width in `terminal`;
phase 08, section 5). An assistant row
is on the start side, so `useMessageSide()` gives `false` or `undefined` there and the selector
sits at the start, under the reply; nothing here assumes how phase 08 wraps the row. A row whose versions are still streaming keeps `streaming` on the row,
not on a hidden version.

Two accepted differences from a plain reply (phase 08, section 5 and section 6): a row with
`body` draws no streaming caret, only the Responding line; and in the `assistant` layout Chat's
own reply type is 15/21 and private to Chat, so versions read at `Markdown compact`'s 14/21.7.
Neither is changed here.

Nothing in Chat changes in this phase.

## 10. Tests and verification

**`test/message-branch.logic.test.ts`**:

- `versionsOf` drops `null`, `false` and `undefined`, flattens arrays, and counts a fragment as
  one.
- `clampVersion` for negative, in range and past the end; `count` 0 gives 0.
- `stepVersion` with and without `loop` at both ends; a one-version branch never moves.
- `defaultCount(2, 3)` is "2 of 3".

**`test/message-branch.test.tsx`** (web entry, inside `ThemeProvider`, state read through
`aria-*`):

- One version: no group, no buttons; the version renders. Zero versions: an empty root with no
  group and no buttons.
- Three versions with `defaultValue={1}`: the group is named "Versions"; the count reads "2 of
  3"; one version is visible and the other mounted ones are hidden from assistive technology.
- The interaction case, titled exactly "previous and next move one version, stop at the ends
  unless loop, and report the index": Next moves to the last version and calls
  `onValueChange(2)`; Next is then disabled; Previous moves back; with `loop`, Next on the last
  goes to the first and calls `onValueChange(0)`.
- Controlled: `value` drives the shown version; a press calls `onValueChange` and nothing
  moves until the parent passes the new value; a `value` past the end clamps without a call.
- Uncontrolled: appending a version keeps the shown one and changes the count to "N of 4".
- State is kept: a version with an uncontrolled `Collapsible` opened, then hidden and shown
  again, is still open; a version never shown is not mounted.
- `disabled` gives both arrows `aria-disabled="true"`.
- The count's view carries `aria-live="polite"`.
- Focus: focus Next, press it onto the last version, and expect Previous to be the active
  element; focus a button inside the shown version, change `value`, and expect Next or
  Previous to be active.
- Side: inside `<MessageSideProvider end>` the selector aligns to the end even without `end`;
  with `end` outside a provider, the same.
- `formatCount` and the three label props replace the words.
- Right to left: under `I18nManager` right to left, Previous draws `chevronRight`.
- Materials: no material node of the branch's own under `<ThemeProvider glass>`.
- iOS: with `Platform.OS` mocked to `"ios"`, a press calls `announceForAccessibility` with the
  new count once, and the first render calls it never; with `"android"` it is not called.
- iOS and Android entries render their platform Button (import the entries explicitly,
  `briefs/kit-conventions.md` section 13.1).

**Existing suites extended.** `test/skins-smoke.test.tsx`, `test/anatomy-parts-data.test.tsx`,
`test/design-rules-shells.test.ts` (section 8).

**Focused commands.**

```bash
bun test ./test/message-branch.test.tsx ./test/message-branch.logic.test.ts ./test/skins-smoke.test.tsx ./test/anatomy-parts-data.test.tsx ./test/axes.test.ts
bun test ./test/design-rules-shells.test.ts ./test/design-rules-source.test.ts ./test/design-rules-shape.test.ts ./test/design-rules-type-floors.test.ts
bun test ./test/touch-target-coverage.test.ts ./test/platform-references.test.ts ./test/native-roles.test.ts
bun test ./test/docs-showcase.test.ts ./test/docs-library.test.ts ./test/detail-presentation.test.ts ./test/detail-specs.test.ts ./test/docs-rooms.test.ts ./test/docs-platform-content.test.ts
bun test ./tools/audit/state-recipes.test.ts ./tools/audit/checklists.test.ts ./tools/docgen/doc-structure.test.ts
bun run check:api && bun run check:materials && bun run check:interactions && bun run v4:specs:check
bun run check:docs-components
bun run --cwd docs check:skins && bun run --cwd docs check:nav
bun run typecheck
```

Once per phase: `bun run docs:gen:check`, `bun run agent-docs:gen:check`,
`bun run --cwd docs typecheck`, the build and `check-size`.

**By eye.** `/components/message-branch` and the `c-conversation` card's chip on the Data page:

- Web, iOS, Android; light and dark; solid and glass; 390 and 1440 wide.
- Usage: step back twice and forward twice; the arrows dim at the ends; the selector does not
  shift width between "1 of 3" and "3 of 3" (tabular figures).
- Edited prompt: the selector at the end under the user's bubble.
- Keyboard on the web: after Next reaches the last version, focus is on Previous with its ring.
- VoiceOver: the count is read after each press. TalkBack: the same through the live region.
  Neither reads a hidden version.
- Right to left: the chevrons point to the reading start and end.
- The largest system font size: the count stays on one line.

The report ends with the Preview block for `components/message-branch`.

## 11. Acceptance criteria

- [ ] `MessageBranch` and `MessageBranchProps` are exported from `@nannier/canvas`; the shell
      takes `Button` as a part and reads `useMessageSide()` from phase 05.
- [ ] Each top-level child is one version; the selector shows only from two versions.
- [ ] `value`, `defaultValue`, `onValueChange` work controlled and uncontrolled; a clamp does
      not report; adding a version does not move an uncontrolled branch.
- [ ] Without `loop` the arrows stop and disable at the ends; with `loop` they wrap.
- [ ] Hidden versions stay mounted once shown, keep their state, and are hidden from assistive
      technology on all three platforms.
- [ ] The selector is a group named `selectorLabel`; the arrows are named `previousLabel` and
      `nextLabel`; the count is `formatCount`'s text, read after each press on the web,
      Android and iOS.
- [ ] Keyboard focus never falls to the page body when an arrow disables or a focused version
      hides.
- [ ] Inside a `Message` the row's side decides; outside, `end`.
- [ ] One look on the web, iOS and Android, each with its own Button; registered for the
      three-up; a `Shared` row in `PLATFORM-REFERENCES.md`; no material node of its own.
- [ ] The `PLATFORM_MECHANISMS` entry for `message-branch.accessibility.ts` exists and the
      shells test passes.
- [ ] `components/message-branch` renders with its playground, anatomy and keyboard table;
      `message-branch` is declared after `context-meter` and before `flow-editor` in
      `REPOSITORY_COMPONENTS` and in `ENTRIES`; `c-conversation` links it.
- [ ] API, materials, interactions, state recipe and audit plan entries exist and their
      checks pass; the changeset is a minor naming only `@nannier/canvas`.

## 12. Risks and open questions

1. **Stop at the ends by default.** shadcn.io wraps by default and asks the app to disable the
   ends. Recommended: stop by default and offer `loop`, the kit's existing word and default
   (`src/organisms/carousel/carousel.shared.tsx:155-156`). Reason: a boolean prop turns a
   behaviour on, and stopping matches the count ("3 of 3" with a disabled Next says it is the
   newest). This is a deviation from the facts; an app that wants shadcn.io's behaviour passes
   `loop`.
2. **The selector is not a free part.** shadcn.io lets the selector sit anywhere inside the
   branch, for example in a message footer. Recommended: draw it under the shown version on its
   side, and for the footer placement put the branch in the `Message` body, where it sits just
   above the footer line. A `selector` slot or a separate `MessageBranchSelector` export with
   a context is a backward-compatible addition if the owner wants exact footer placement.
3. **Unwrapped shared content.** shadcn.io shows content that is not in an item under every
   version. Recommended: drop it; every child is a version, and shared content goes outside the
   branch. It removes a registration context and a class of counting bugs.
4. **`pending` dropped.** Its meaning is undocumented. Recommended: drop it; a reply still
   arriving is a `Message streaming` row (phase 05). Revisit if the meaning is found.
5. **Lazy first mount.** shadcn.io mounts every version at once. Recommended: mount a version
   when it is first shown and keep it after. Switching back is instant and state is kept, which
   is the rule's purpose, and a long branch of saved replies does not mount them all. A version
   never shown has no state to keep.
6. **The iOS announcement is a platform check.** React Native's live region is Android only,
   and React Native Web's announce is empty, so no single call covers all three. Recommended:
   the live pair plus `announceCount` behind `Platform.OS === "ios"` in a listed
   `.accessibility.ts` mechanism file, the pattern the shells test already allows
   (`test/design-rules-shells.test.ts:100-113`). Not verified with VoiceOver on a device.
7. **Name change from `branch` to `value`.** The facts use `branch`, `defaultBranch`,
   `onBranchChange`. Recommended: the family's selection names (DECISIONS 3.6), documented in
   the page's migration note.
8. **Focus after a hidden version.** Moving focus from a version that the app hides is the
   component's job only when the app changed `value` with focus inside; if the app also removes
   that version, the clamp and the same rule apply. Not verified with a screen reader;
   checked by keyboard in the by-eye pass.
9. **Type roles.** The count (13) and the string body (14) are at or above 12 px, so they take
   no entry in `tools/tokens/type-roles.ts`, which declares roles only for text under 12 and
   fails on an entry that covers none (`tools/tokens/type-roles.ts:7-15`). Decided; nothing
   to add.
10. **Importing from Pagination's shell.** `arrowIcon` is exported from
    `pagination.shared.tsx`, a shell module. Recommended: import it by path, which keeps one
    rule for chevrons under right to left; if a test forbids a shell importing another shell's
    module, move `arrowIcon` to `src/style/rtl.ts` in this phase and re-export it from
    Pagination. Not checked against every design-rules test.
11. **Not checked.** Whether the knob DSL renders `end?` sensibly on a specimen with no
    `Message` around it (it should move the selector to the end); whether `defaultValue` in the
    Usage example is read as a controlled prop by the playground
    (`docs/src/ui/detail/frame.tsx:182-186`). Each fails with a message that names the fix.
12. **A branch in a Chat row is not a plain reply (owner decision).** Two accepted differences
    from a plain reply (phase 08, section 5 and section 6): a row with `body` draws no
    streaming caret, only the Responding line; and in the `assistant` layout Chat's own reply
    type is 15/21 and private to Chat, so versions read at `Markdown compact`'s 14/21.7.
    Neither is changed here. Recommended: accept both; changing either is a Chat change,
    which a part does not ask for (`briefs/authoring-rules.md` section 3).
13. **A dependency DECISIONS does not list.** DECISIONS section 2 gives this phase 05. The
    header also names 04, because the docs examples put a `Bubble` in each row; the component
    source imports nothing from it. Recommended: add 04 to this phase's dependency cell in
    DECISIONS section 2.
