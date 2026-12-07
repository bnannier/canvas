# Phase 01: Trace → `Trace`, `TraceLine`

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/trace |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/trace.md` |
| Kind | New kit component |
| Canvas exports | `Trace`, `TraceLine`, types `TraceProps`, `TraceLineProps`. Kit-internal, not public: `useLiveDisclosure`, `RunningText`, `isolate` |
| Tier and directory | molecule, `src/molecules/trace/`; the hook sits in `src/style/` beside the kit's other state hooks, and so does the one-function module `src/style/isolate.ts` |
| Docs page | `components/trace`, new |
| Depends on | none |
| Unblocks | 08, 09, 10, 12, 13, 14, 15, 16, 18, 26, 27, 28 (each imports `Trace` or `TraceLine`); 29, 37 (each imports `isolate` from `src/style/isolate.ts`, which this phase creates); 33, 34, 39 (each imports `RunningText` from `src/molecules/trace/trace.running.tsx`). Every New phase follows the filing rules of section 8, and the agent-run phases extend the `c-agent-trace` card |
| Size | L: two components, one kit hook, a loop judged by eye with its harness and evidence, the docs filing rules for the family and the first showcase card |
| New capability needed | none |

**Current verification (December 6).** The [follow-up report](../reports/01-trace-current.md) supersedes the historical status below for the browser tuning registration, bounded CodeBlock sample, live-panel callback and device availability. The Agent trace card now lives in the AI section.

## 1. What the shadcn component does

Trace lists what an agent did on the way to its answer, one line per step. A line is plain text, or it expands onto its output, links to a page, or opens an overlay. It is the base the Reasoning, Tool, Chain of Thought, Subagent, Plan, Queue, Sources, Task and Terminal pages compose; the reply itself belongs in Message.

**Parts.** `Trace` (the list root), `TraceLine` (one step, takes `status`), `TraceIcon` (leading, hidden from screen readers), `TraceTitle` (the label, truncates first), `TraceDescription` (short trailing text that never shrinks), `TraceCollapsible` (holds open state), `TraceCollapsibleTrigger` (a button around the line, adds a rotating chevron), `TraceCollapsibleContent` (the panel, indented behind a thin rule).

**States.** Status: none (done), running (the page describes a shimmer, but the rendered title stays muted and static), error (line and chevron turn destructive), pending (the line fades). Disclosure: closed (content hidden, out of the tab order, hidden from screen readers) or open. Kinds: static, expandable, internal link, external link, dialog trigger, sheet trigger. An expandable line can be disabled.

**Behaviour rules.**

- A line starts closed unless `defaultOpen` is set. The component owns the state when uncontrolled; the app owns it when `open` is passed.
- A line becomes interactive by being wrapped in a trigger, a link or an overlay trigger. The line itself never takes a click handler. The app composes this.
- Open while running: the app keeps the reader's choice in state starting undefined, passes `open = choice ?? running`, and stores the boolean from `onOpenChange`. The line opens while it runs, folds when it ends, and the reader's choice wins once made. The app owns this state.
- Closed content stays mounted, so a nested line keeps its open state when its parent closes. The component owns this.
- Status is never derived. The component tracks no work and passes no child's status upward; the app sets status and title on every line, including each summary line above a failure.
- The trailing text never shrinks; the title truncates first. A diff stat is forced left to right so `+48 -12` reads correctly on a right-to-left page.
- An internal link line ends in a chevron. An external one ends in an up-and-out arrow and tells a screen reader it opens in a new tab.
- A dialog or sheet trigger line opens an overlay that traps focus, closes on Escape and returns focus to the line. The overlay component owns that.
- Consecutive lines share one Trace. A new Trace starts where the reply's own text breaks the run. The app decides.
- The page's patterns (Sources, Commit, Steps, Thinking, Tool calls) are compositions of these rules: a collapsible summary line over a nested Trace of links, files, steps or command output.
- Under Reduce Motion, height and chevron changes are immediate. The hover color still eases.
- No live region: nothing announces a new line.

**Keyboard and accessibility.** Trace adds no role; a plain line is read as text and skipped by Tab. An expandable line is a button with an expanded state, and Enter or Space toggles it. Enter follows a link line. Enter or Space on an overlay trigger opens the overlay. Tab moves to the next line that does something and into the focusable content of an open line; closed content is skipped. The icon is hidden and the title names the line. Colour and shimmer are visual only, so the state must be in the title's words ("Running pnpm build", "Failed to run pnpm lint").

**Data.** None of its own. The page's examples map AI SDK reasoning and tool part states onto status and describe a line as `{ status?, title, description?, icon, detail?, href? }`.

Rendered press-only rows draw a trailing chevron-right. Section 7 describes the rendered motion and the missing running-title selector. [Comparative re-check](../reports/01-trace-recheck.md)

**Unverified**

- Whether closed content is mounted from the start: the API table says `keepMounted` defaults to false, the FAQ says Trace keeps it mounted.
- The install path is behind a sign-in.

## 2. What Canvas has today

**The closest part is private to Chat.**

- `ActivityRow` (`src/organisms/chat/chat.shared.tsx:415-430`) is an expandable line with no card: a `Button plainLink start` whose label joins `author` and `notice` (`src/organisms/chat/chat.shared.tsx:419`), a 12 px `chevronRight` that becomes `chevronDown` (`src/organisms/chat/chat.shared.tsx:424`), `aria-expanded`, disabled when there is no `content` (`src/organisms/chat/chat.shared.tsx:423`), and the body mounted only while open (`src/organisms/chat/chat.shared.tsx:427`). Its open state is a local `useState(false)` (`src/organisms/chat/chat.shared.tsx:418`), so an app cannot control it. It has no status, no icon, no trailing value and no link or press kind.
- `ActivityGroup` (`src/organisms/chat/chat.shared.tsx:434-447`) folds several rows behind one summary line and nests them.
- Their metrics: label 13/18 in `subtle-foreground` (`src/organisms/chat/chat.styles.ts:88`), nested rows 4 apart (`src/organisms/chat/chat.styles.ts:90`), the body behind a 2 px start rule in `border` with `paddingStart` 12 and `marginStart` 8 (`src/organisms/chat/chat.styles.ts:91`), the `assistant` layout's label 14/21 in `muted-foreground` (`src/organisms/chat/chat.styles.ts:134`). Chat's iOS and Android skins are the web skin (`src/organisms/chat/chat.styles.ts:157-158`).
- `Thinking` (`src/organisms/chat/chat.shared.tsx:228-246`) is the only running indicator beside text: three dots on a per-instance loop channel (`src/organisms/chat/chat.shared.tsx:232`), a `progressbar` role with `busy`.
- `test/chat-activity-grouping.test.tsx` and `test/chat.test.tsx` pin that behaviour.

**Disclosure.**

- `Collapsible` takes `title`, `description`, `trigger`, `open`, `onOpenChange`, `defaultOpen`, `disabled` (`src/molecules/collapsible/collapsible.shared.tsx:127-189`), holds controlled or uncontrolled state (`src/molecules/collapsible/collapsible.shared.tsx:217-219`), eases the reveal with `LayoutAnimation` on devices (`src/molecules/collapsible/collapsible.shared.tsx:238`), is a button with `aria-expanded` (`src/molecules/collapsible/collapsible.shared.tsx:269-288`) and unmounts closed content (`src/molecules/collapsible/collapsible.shared.tsx:321-329`). It is a section header: a full-width row with 10 px vertical padding (`src/molecules/collapsible/collapsible.styles.ts:94-103`) and its own iOS shape (the `collapsible` row of `PLATFORM-REFERENCES.md`, line 156, treatment `Full`). It has no status, no trailing value and no link kind.
- The rotating chevron exists as `Icon disclosure expanded` (`src/atoms/icon/icon.shared.tsx:60-63`), which wraps the glyph in `DisclosureRotation` (`src/style/disclosure-rotation.tsx:8-19`); Accordion's activity row uses it (`src/molecules/accordion/accordion.activity.tsx:13`).
- `useControllableState` latches controlled or uncontrolled at mount and fires the callback in both modes (`src/style/use-controllable-state.ts:31-72`).

**Lists, leads and trailing values.**

- `Feed` draws a glyph lead from `item.icon` (`src/molecules/feeds/feeds.shared.tsx:287-288`), floors a pressable row to the platform touch minimum (`src/molecules/feeds/feeds.shared.tsx:271`) and sets its trailing time in 12 px mono in the subtle ink with tabular figures (`src/molecules/feeds/feeds.styles.ts:118`). It has no expandable body and no status. `DropdownItem` names the trailing value `detail` and the glyph `icon?: IconName` (`src/atoms/dropdown/dropdown.shared.tsx:44-74`) and reads label and detail as one name (`src/atoms/dropdown/dropdown.shared.tsx:197`).
- List semantics are `listProps` and `LIST_ITEM` (`src/style/list-semantics.tsx:35-45`).

**Links.**

- `Button` renders a real anchor from `href` on the web and ignores it natively (`src/atoms/button/button.shared.tsx:43-51`, `src/atoms/button/button.shared.tsx:320`), opens `external` links with `Linking.openURL` on every platform (`src/atoms/button/button.shared.tsx:116-117`, `src/atoms/button/button.shared.tsx:331`) and takes the `link` role (`src/atoms/button/button.shared.tsx:340`). `Chip` hands its press event to the app so an `href` chip can route on the client (`src/atoms/chip/chip.shared.tsx:137-142`). `Dropdown` leaves modifier clicks to the browser through `browserOwnsClick` (`src/style/link-press.ts:4-7`, `src/atoms/dropdown/dropdown.shared.tsx:376`). The kit `Pressable` gives a link without an anchor its Enter key (`src/style/pressable.tsx:112`) and carries the themed focus ring (`src/style/pressable.tsx:51`, `src/style/pressable.tsx:58`).

**Status ink and motion.**

- Status inks come from `statusColors` (`src/style/status.ts:38`); error text on a neutral surface is `destructiveText` (`src/style/destructive-text.ts:5-7`).
- Loops: `createLoopChannel` (`src/style/loop.tsx:98`) and `LoopView` (`src/style/loop.tsx:432`), which animates opacity and transforms only (`src/style/loop.tsx:210-222`). `Skeleton` runs every placeholder on one module-level channel, counted in and out from effects, and renders a plain `View` under Reduce Motion (`src/atoms/skeleton/skeleton.shared.tsx:177-179`, `src/atoms/skeleton/skeleton.shared.tsx:186-201`). `useReducedMotion` is the live preference (`src/style/motion.ts:183`).

**Docs filing.** One component is filed outside the hand-off today: `flow-editor` (`tools/v4/repository-components.ts:42-50`) with one card (`tools/v4/repository-components.ts:82-93`).

**Missing.** A public status line; any per-line running, error or pending state (`briefs/kit-parts.md` section 6 lists every candidate and none has one); a controllable expandable line without a card; a line that is a link or a press target; a running treatment for text; a disclosure that follows its work; closed content that keeps its state; and rules for filing more than one repository component.

## 3. Conversion decisions

**Parts and props**

| shadcn.io | Canvas |
|---|---|
| `Trace` | `Trace` |
| `TraceLine` | `TraceLine` |
| `TraceLine` `status` | `running`, `error`, `pending` booleans; none means done. Precedence per DECISIONS 3.3 |
| `data-status` | dropped: no attribute hooks. A test reads the resolved status from `aria-busy` and the ink |
| `className` on all eight parts | dropped: no styling escape hatch |
| `TraceIcon` | `icon` (a kit glyph) or `mark` (an app-owned node), both hidden from assistive technology |
| `TraceTitle` | `title` |
| `TraceDescription` | `detail` |
| `TraceCollapsible` | the line itself: non-empty `children` make it expandable |
| `open`, `defaultOpen`, `disabled` | the same names on `TraceLine` |
| `onOpenChange(open, eventDetails)` | `onOpenChange(open)`; the Base UI event details are dropped |
| `render` on the three collapsible parts, `nativeButton` | dropped: the line picks its host from its kind |
| `TraceCollapsibleTrigger` | the line's row: a button with an expanded state and a rotating chevron |
| `TraceCollapsibleContent` | the line's `children`, in the indented panel |
| `keepMounted` | not a prop. Content mounts at the first open and stays mounted (section 6) |
| `hiddenUntilFound` | dropped: there is no cross-platform find-in-page |
| `disableAnimation` | dropped: the reveal follows Reduce Motion |
| `--collapsible-panel-height` | dropped: the panel measures its own height (section 7) |

**States and kinds**

| shadcn.io | Canvas |
|---|---|
| status none, running, error, pending | the done ink, `running`, `error`, `pending` (section 5) |
| collapsible closed, open | the line's open state. On close the panel becomes inert and hidden from assistive technology. After the transition it uses `display: "none"` |
| static line | a line with no `children`, `href` or `onPress` |
| expandable line | `children` |
| internal link | `href`, trailing `chevronRight` |
| external link | `href` with `external`, trailing `arrowUpRight`, announced |
| dialog trigger, sheet trigger | `onPress`; the app renders its own `Dialog` or `Drawer` |
| trigger disabled | `disabled`, on every interactive kind |

**Behaviour, keyboard and accessibility**

| shadcn.io rule | Canvas |
|---|---|
| Starts closed unless `defaultOpen` | the same, through `useLiveDisclosure` |
| Interactive by wrapping the line | by props on one component (DECISIONS 3.1) |
| Open while running, held in app state | `live` on the line; the component holds the reader's choice. An app that wants its own rule passes `open` |
| Nested lines keep their open state | content stays mounted after its first open |
| Status never derived; a summary is the app's | the same: no context carries status between lines |
| Trailing text never shrinks, title truncates first | `detail` never shrinks; the title is one line with an ellipsis |
| Diff stat forced left to right | a `detail` made only of digits, signs, punctuation and spaces is wrapped in a left-to-right isolate (below) |
| Link indicator and the new-tab text | the trailing glyph and a suffix on the accessible name |
| Overlay focus trap, Escape, focus return | owned by the kit `Dialog` or `Drawer` the app opens; the press line stays the focused element |
| One Trace per run of lines | docs guidance, a Do and Don't pair |
| Sources, Commit, Steps, Thinking, Tool calls patterns | phases 18, 29, 12, 09 and 10. This phase documents the nested form four of them share; phase 29's `Commit` draws its own rows and takes only `isolate` from here |
| Reduce Motion | the running loop holds still and disclosure changes are immediate |
| No live region | the same |
| Trace adds no role | `Trace` is a list (DECISIONS 4.1). A standalone `TraceLine` has no list-item role and exposes its own group, button or link role |
| Enter or Space toggles, Enter follows a link, Tab order | section 6 |
| Icon hidden, title names the line | the same |
| State in the title's words | the same (DECISIONS 3.10); `running` also sets `busy` |

**Browser-only mechanisms and data**

| shadcn.io | Canvas |
|---|---|
| Authored 2 s text sweep, missing selector on the rendered title | the existing 1.4 s opacity loop on `LoopView` is retained temporarily (section 7) |
| CSS height animation | measured height transitions on web and native `Animated.timing` on iOS and Android |
| `hidden=until-found` | dropped |
| `render`, `data-slot`, `className` merging | dropped; the API is props |
| Anchor `target` for a new tab | `external` sets `hrefAttrs` on the web anchor and uses `Linking.openURL` on native |
| Tab order and focus ring | the kit `Pressable` for the three interactive kinds, a `View` for a static line |
| Dialog and Sheet portals with a focus trap | the kit `Dialog` and `Drawer`, composed by the app |
| `dir=ltr` | the Unicode isolate pair U+2066 and U+2069 around a numeric `detail` |
| `sr-only` | the accessible name |
| AI SDK reasoning and tool part states | the app maps them to the status booleans |
| The line model `{ status?, title, description?, icon, detail?, href? }` | `TraceLineProps`: `status` becomes the three booleans, `title` stays, the short `description` becomes `detail`, `icon` becomes `icon` or `mark`, the content `detail` becomes `children`, `href` stays |
| Sources, Commit and Turn shapes | not consumed here; phases 18 and 29 own their data, and a Turn is nested `Trace`s |
| lucide-react icons in the examples | kit glyphs by `icon?: IconName` |

**Composed from**

| shadcn.io | Canvas |
|---|---|
| Base UI Collapsible | the line's own disclosure (`useLiveDisclosure`), not the kit `Collapsible`, which is a full-width section header with its own iOS shape (section 2) |
| Code Block (output) | `CodeBlock` as a line's `children`; phase 02 adds the height cap and follow-the-end |
| Dialog, Sheet | the kit `Dialog` and `Drawer`, opened by the app from a press line |
| Badge | a kit `Badge` as a HUG child of a line's content; the line itself takes no badge slot |
| Message, Message Scroller | not composed here: the reply is phase 05's `Message`, the transcript phase 03's `MessageScroller` |

**Names.** `Trace` and `TraceLine` are fixed by DECISIONS section 2. `trace` is already a boolean on `Feed` with another meaning (`briefs/kit-parts.md` section 1.3); the API manifest has no export of either name.

**One component with slots.** The eight shadcn.io parts become two components. `Trace` and `TraceLine` are the parent and item pair DECISIONS 3.1 allows for a real list; icon, title, description, trigger and content are props and one slot on `TraceLine`. Two factories, `createTrace(skin)` and `createTraceLine(skin)`, each called directly with the skin in the three entries, so the divergence reader can prove both exports are the web build (`tools/skins/divergence.ts`; `Avatar` and `AvatarGroup` are the precedent, `src/atoms/avatar/avatar.ios.tsx:9-10`).

**State.** The app owns status, title, detail and what a link or a press does. The component owns the open state when uncontrolled, the reader's choice under `live`, hover and press feedback, and whether content has mounted.

**The left-to-right isolate.** A stat such as `+48 -12` has no letter to set its direction, so a right-to-left paragraph reorders it. Canvas has no `dir` attribute across platforms, so the kit wraps a letterless `detail` in U+2066 and U+2069, which is plain text and needs no style. A `detail` with letters ("12 results") follows the page. The accessible name uses the unwrapped string. The wrap itself is `isolate(text)` in `src/style/isolate.ts`, a kit-internal module this phase creates so that the later components that pin a hash, a path or a title left to right (phases 27, 29 and 37) import it and write no second copy; `isolateStat` is the trace's own test for "letterless" and calls it.

## 4. Canvas API

```ts
import type { ReactNode } from "react";
import type { GestureResponderEvent } from "react-native";
import type { IconName } from "../../atoms/icon/icon.glyphs.js";
import type { LayoutStyle } from "../../style/index.js";

/** The list of steps an agent took. FILL: it spans the parent it is given. */
export interface TraceProps {
  /** Names the list for assistive technology, for example "Agent steps". */
  label?: string;
  /** `TraceLine` elements, in the order the work happened. */
  children?: ReactNode;
  /** E2E hook forwarded to the root. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width. */
  style?: LayoutStyle;
}

/** One step. Its kind follows what it is given: content, a link, a press, or nothing. */
export interface TraceLineProps {
  /** The label, on one line. Put the state in its words: "Running pnpm build". */
  title: string;
  /** A short trailing value: a duration, a count, a diff stat. It never shrinks. */
  detail?: string | number;
  /** The leading kit glyph, inked by the status. */
  icon?: IconName;
  /** A leading mark the app owns (a favicon, a provider logo). Wins over `icon`. */
  mark?: ReactNode;

  /** The work is in progress: the title takes the running treatment. */
  running?: boolean;
  /** The work failed: title, glyph and indicator take the destructive ink. */
  error?: boolean;
  /** The work has not started: the line recedes. */
  pending?: boolean;

  /** The step's output. A line with content is expandable. */
  children?: ReactNode;
  /** Where the line links. A real anchor on the web. */
  href?: string;
  /** With `href`: open in the system browser on every platform. */
  external?: boolean;
  /** Press handler. Alone it makes a press line; with `href` it receives the link's press. */
  onPress?: (event: GestureResponderEvent) => void;

  /** Controlled open state of an expandable line. */
  open?: boolean;
  /** Initial open state when uncontrolled. @default false */
  defaultOpen?: boolean;
  /** Called with the reader's choice when they open or fold the line. */
  onOpenChange?: (open: boolean) => void;
  /** Open while `running` and fold when the run ends, until the reader toggles. */
  live?: boolean;
  /** An interactive line that ignores input and is skipped by Tab. */
  disabled?: boolean;

  /** Replaces the composed accessible name (title, detail, the external note). */
  accessibilityLabel?: string;
  /** E2E hook forwarded to the line's root. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width. */
  style?: LayoutStyle;
}
```

**Axes.**

- Status, on `TraceLine`: `error`, then `running`, then `pending`; none is done. Resolved by `statusOf(props)` in the shell.
- Kind is not an axis: it is what the line was given. Non-empty `children` make it expandable. Otherwise `href` makes it a link. Otherwise `onPress` makes it a press line. Otherwise it is static text. `href` with `onPress` is one valid pair, a link whose press the app handles. `children` with `href` or `onPress` is a conflict: the line is expandable and a development warning names the ignored prop. `external` without `href` is ignored with a warning.
- State: `disabled`, `live`, `external` are orthogonal booleans.

**State.** `open` controlled, `defaultOpen` uncontrolled, `onOpenChange(open)` in both. `live` is uncontrolled behaviour and is ignored when `open` is passed.

**Names.** `Trace` is a list, so its accessible name is `label`, the prop the kit's lists take (`Feed`, `src/molecules/feeds/feeds.shared.tsx:119`; `listProps`, `src/style/list-semantics.tsx:35`). `TraceLine` is one element, so the prop that replaces its composed name is `accessibilityLabel`, as on `Button` (`src/atoms/button/button.shared.tsx:40-41`). The family keeps that split: `label` for a list or a transcript, `accessibilityLabel` for one element or a `role="group"` wrapper.

**Sizing.** `Trace` is FILL (`useFillStyle("Trace")`). `TraceLine` is FILL at its root; inside it the row hugs its words, so the focus ring and the press area wrap the text and not the full width. No measure axis.

**Kit-internal pieces** (not exported from `src/style/public.ts` or the molecules barrel; a third, `isolate(text: string): string` in `src/style/isolate.ts`, returns the text between U+2066 and U+2069, is imported by path and is in neither `src/style/index.ts` nor `src/style/public.ts`):

```ts
// useLiveDisclosure: the kit's internal style hub exports it, the public list does not.
export interface LiveDisclosureOptions {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Follow `running` until the reader chooses. */
  live?: boolean;
  /** Whether the work is in progress now. */
  running?: boolean;
}
export function useLiveDisclosure(options: LiveDisclosureOptions): [open: boolean, setOpen: (next: boolean) => void];

// RunningText: the running treatment for a title drawn outside a TraceLine.
export function RunningText(props: { running: boolean; style?: StyleProp<ViewStyle>; children: ReactNode }): ReactNode;
```

**Examples.**

```tsx
<Trace label="Agent steps">
  <TraceLine icon="terminal" title="Ran pnpm install" detail="2.1s">
    <CodeBlock terminal compact>{installOutput}</CodeBlock>
  </TraceLine>
  <TraceLine icon="terminal" running live title="Running pnpm build">
    <CodeBlock terminal compact>{buildOutput}</CodeBlock>
  </TraceLine>
  <TraceLine icon="terminal" error title="Failed to run pnpm lint" detail="1 error" />
  <TraceLine icon="terminal" pending title="Run pnpm test" />
</Trace>
```

```tsx
<TraceLine live running={thinking} title={thinking ? "Thinking" : "Thought for 12 seconds"}>
  {reasoningText}
</TraceLine>
```

```tsx
<Trace label="Sources and changes">
  <TraceLine title="Used 2 sources" defaultOpen>
    <Trace label="Sources">
      <TraceLine external icon="globe" title="react.dev" href="https://react.dev" />
      <TraceLine icon="fileText" title="Sizing guide" href="/guides/sizing" onPress={routeToGuide} />
    </Trace>
  </TraceLine>
  <TraceLine icon="fileText" title="Edited button.tsx" detail="+48 -12" onPress={openDiff} />
</Trace>
```

## 5. Anatomy and look

**Anatomy parts** (the names an `AnatomyProvider` numbers, taken before the line's `AnatomyScope` as `Collapsible` does, `src/molecules/collapsible/collapsible.shared.tsx:198-203`): `Line`, `Leading`, `Title`, `Detail`, `Indicator`, `Content`.

**Rendered measurements, 2026-12-05.** The resting dark measurements cover all 16 reference previews at 1280 and 390 px. The comparative re-check measured Chromium geometry and motion. Native rendering remains unverified. [Reference measurements](../briefs/shadcn/measured/trace.md) · [Comparative re-check](../reports/01-trace-recheck.md)

| Part | Measured reference | Canvas implementation |
|---|---|---|
| Trace | column; gap 8; no padding, margin, border or radius | FILL column, gap 8; parent provides bounds |
| Line root | fills available parent; trigger/content separate | FILL root with CELL_AXIS |
| Inner line | hugging row; center alignment; gap 8; zero padding/margin/border/radius; 20 high | same, shrinkable within parent |
| Interactive trigger | hugging row, center alignment, gap 4 to indicator; radius 8; zero padding/border | same; dedicated internal traceTrigger shape role |
| Native interactive target | reference web row is 20 high | minimum 44 on iOS, 48 on Android, kit touch-target rule; static stays 20 |
| Leading and indicator | 16 by 16, centered (2 below top of 20 high row) | 16 by 16; mark shares cell; no tint on app mark |
| Title | 14/20, 400, normal tracking, single-line ellipsis, shrinks first | same geometry; Canvas interface face |
| Detail | 14/20, 400, no shrink; sans ordinarily, mono on numeric diff | same geometry; Canvas interface/mono face; all detail tabular, numeric diff isolated LTR |
| Content outer | clips overflow; no padding/margin/border/radius | same |
| Content inner | margin top/right/bottom/left 8/0/4/7; padding 0/4/0/16; start border 1; radius 0 | same using logical start/end; 24 start inset, 4 end inset |
| Content text | inherited 14/22.75 in conversation; standalone 16/26 | 16/26 for standalone string output; rich children own type (the 14/22.75 conversation context is not part of this standalone default) |
| Content children | block flow, explicit gap 8 in nested Turn scene | column gap 8; child components own their spacing |
| Pending | row opacity 0.6 | row opacity 0.6 with muted ink at rest |
| Color roles | muted resting title and icon, destructive error, subtler detail. Running title renders static muted | `muted-foreground` at rest and `foreground` on enabled hover for title, glyph and indicator. Error uses `destructiveText(tokens)` in both states. Detail uses `subtle-foreground`. The muted running title temporarily keeps the opacity loop |
| Hover/press/disabled/focus | hover 150 ms cubic-bezier(.4,0,.2,1), including Reduce Motion. Pressed ink stays steady. Focus ring 3 px at offset 0 | same hover timing. Pressed ink stays steady. Kit disabled dim and focus ring remain in use. Focus ring parity is deferred for owner review |
| Disclosure indicator | chevron-right, rotate 0→90°, 150 ms cubic-bezier(.4,0,.2,1) | same, mirrored in RTL |
| Link indicator | chevron-right for internal links, arrow-up-right for external links | corresponding kit glyph, 16 px |
| Panel transition | height, 200 ms cubic-bezier(0,0,.2,1) | same timing and property. Reduce Motion makes it immediate |

A `Container sm` gives the preview its 384 px cap. At a 390 px viewport, the
re-check measured Trace widths of 312 px on Canvas and 316 px in the reference.
Text widths also vary with the Canvas face.
The source's external link indicator uses -4 margin after an 8 gap, equivalent to
our separate 4 px indicator gap. Press-only triggers have a trailing 16 px chevron-right, as confirmed by the independent rendered review.

Reference code-block children contribute their own 24 px top margin, which collapses
with the panel's 8 px margin in HTML block flow (visible top separation 24).
The CodeBlock gap and narrow wrapping belong to phase 02. The extra mobile
truncation in the preview is recorded in the comparative re-check.
Nested indentation is 24 px (7 margin + 1 rule + 16 padding), with 4 px end padding.
Root and panel publish CELL_AXIS for FILL and HUG children. The literal-ink rule in
`CLAUDE.md` preserves the Canvas tokens. Contrast is measured in the audit and
plays no part in render-time ink selection. Kit Icon still uses a 1.75 px stroke
against the reference's 2 px stroke. Stroke and focus ring parity are open decisions
for the owner in later phases.

**Skins.** One look on the three platforms (DECISIONS section 6): `iosSkin` and `androidSkin` are the `webSkin` object, as Chat's are. The touch floor comes from `minTarget: platformMinTarget()` in that one skin (`src/style/touch-target.ts:64`; `CodeBlock` does the same, `src/molecules/code-block/code-block.styles.ts:460`), which `test/touch-target-coverage.test.ts:175-189` accepts for a shared skin. The line composes `Icon` only, which is one build everywhere, so no part is injected and nothing is added to `docs/src/core/platform-skins.ts`. Each platform's own face comes from the kit `Text`.

**Materials.** A line is ink in content (DECISIONS section 8). `Trace` and `TraceLine` paint no pane, wash or rim in solid or glass, in any status or kind; the tree is the same in both modes. Content children (`CodeBlock`) own their material. Manifest role: `inherited`.

**Parity.** No `K.def` exists for this component. It is declared in `tools/v4/repository-components.ts` and its detail spec is derived from that declaration (section 8).

## 6. Behaviour

**Kind.**

| Given | Kind | Host | Role | Indicator |
|---|---|---|---|---|
| non-empty `children` | expandable | kit `Pressable` | button with `aria-expanded` | `chevronRight`, rotating |
| else `href` | link | kit `Pressable` with the anchor props | link | `chevronRight`, or `arrowUpRight` with `external` |
| else `onPress` | press | kit `Pressable` | button | `chevronRight` |
| none | static | `View` | named group, outside the tab order | none |

`children` that are `null`, `undefined`, `false`, an empty string or an empty array count as none, so a live line with no output yet is plain text and becomes expandable when its first content arrives.

**Disclosure state** (`useLiveDisclosure`, built on `useControllableState` so the latch and its warnings are the kit's one implementation):

1. The controlled `open` prop defines the shown state. Otherwise the reader's choice wins once set. Before then the shown state is `(live && running) || defaultOpen`.
2. A trigger toggle reports `onOpenChange(next)` in both modes and stores the choice in uncontrolled mode.
3. The first focus or touch inside an open, uncontrolled `live` panel latches it open and calls `onOpenChange(true)` once, even if the panel was already opened by `running`. Repeated panel focus or touch fires nothing. A later trigger toggle can still fold it.
4. Controlled panels never latch from focus or touch. Automatic `live` opens and folds fire no callback.
5. The reader's choice lasts for the mounted line across later runs. `disabled` blocks the trigger toggle. Automatic `live` behavior still follows `running` before a reader choice.

**Content mounting.** Content mounts the first time the line is shown open and stays mounted until the line unmounts. A closing panel becomes inert and hidden from assistive technology at the start of the fold. Once the height reaches zero it uses `display: "none"`. A nested line keeps its open state, scroll position and input across folds.

**Links.**

- Web uses the anchor, including `target="_blank"` and `rel="noopener noreferrer"` for external links. The browser owns modifier and auxiliary clicks. For a normal activation, the optional handler receives the event and can call `preventDefault()` to cancel navigation.
- Native external links call the optional handler, then `Linking.openURL(href)` for the system browser. Launch failures produce a development warning. Native internal links need an `onPress` handler. Without one, the link is disabled and emits a development warning.
- A disabled link omits the anchor props and is skipped by Tab.

**Streaming.** The component draws what it is given on each render. A title that changes from "Running pnpm build" to "Ran pnpm build" is a prop change on the same mounted line. Content that grows is the child's concern: following the end of output belongs to `CodeBlock` (phase 02) and the thread's scroll to `MessageScroller` (phase 03).

**Keyboard.**

| Key | Effect |
|---|---|
| Tab, Shift+Tab | Moves to the next or previous line that does something and into the focusable content of an open line. Static lines, disabled lines and closed content are skipped |
| Enter, Space | Opens or folds an expandable line; presses a press line |
| Enter | Follows a link line. Space does nothing on a link |

**Focus.** A trigger toggle leaves focus on the row. When a controlled close or a reader fold hides focused content, the web row regains focus. An uncontrolled live panel stays open after the reader focuses or touches its content, so a run ending cannot remove active input. Native hardware-keyboard focus and focus return on a controlled close remain unverified.

**Roles and names.**

- `Trace`: `listProps({ label })`. Each `TraceLine` inside it takes `LIST_ITEM` on its root. `Trace` publishes a context for that; a `TraceLine` rendered alone takes no list role, so later components can render one line.
- The row's accessible name is `title`, then `detail` after a comma, then "opens in the browser" for an external link; `accessibilityLabel` replaces all of it. A static line exposes one named group, including on the web.
- Only the resolved `running` status emits `accessibilityState.busy` and `aria-busy`; an expandable line sets `expanded` both ways; `disabled` sets `disabled` both ways (the dual contract in `src/molecules/collapsible/collapsible.shared.tsx:277-283`). `error` and `pending` have no state on a button, a link or text and live in the title's words.
- The leading glyph, the mark and the indicator are hidden from assistive technology.
- No live region.

**Pointer and touch.** Hover ink applies only where a pointer hovers (`useHover`, `src/style/hover.tsx:82`). Touch takes the floor in section 5 and the platform's press feedback. There is no overlay, so there is no phone presentation.

## 7. Motion

**Running title.** The title uses muted ink at rest and temporarily retains the existing shared 1.4 s opacity loop. One module-level channel dims each active title from 1 to 0.6 and back using `thereAndBack(Easing.inOut(Easing.ease))`. The loop runs as a CSS animation on the web and uses the native driver on devices. React renders no animation frames. The first active title starts the channel and the last one stops it. `TRACE_RUNNING` holds the period and floor in `src/molecules/trace/trace.motion.ts`.

The reference title stays muted and static in headed and headless Chromium. Its stylesheet defines a plain `.shimmer` rule, but lacks the selector that matches the title. Applying the plain class in the re-check revealed the intended 2 s linear sweep, a highlight gradient clipped to the text. The owner decision on the final running treatment is open. [Comparative re-check](../reports/01-trace-recheck.md)

**Disclosure and hover.**

- The right chevron rotates 0° to 90° in left-to-right layout and reflects in right-to-left layout. It uses 150 ms on `cubic-bezier(0.4, 0, 0.2, 1)`.
- Open and close use measured height, 200 ms on `cubic-bezier(0, 0, 0.2, 1)`. These timings apply to a trigger toggle, a controlled change and an automatic `live` change. Web uses a CSS transition. Native uses `Animated.timing` with the JS driver for layout. Animation frames run outside React rendering. First open mounts and measures the content, so its transition can start later than later opens.
- Hover color eases over 150 ms on `cubic-bezier(0.4, 0, 0.2, 1)`. The title uses color interpolation and the glyph blends two ink layers in place. This color-only feedback stays enabled with Reduce Motion, following the fluid-motion guidance in `CLAUDE.md`.

**Reduce Motion.** Height and chevron changes are immediate. The running loop stops and the existing `LoopView` remains mounted, displaying the title at full muted ink at rest. The title also keeps the same host when work starts or finishes. The preference is read live.

**Tuning gate is unmet.** The `/testing/trace` harness route exists. The Trace tuning registration in `.tuning-harness.json` and the reference card, harness evidence and shipped-surface evidence in `tools/native/liquid-motion.md` are outstanding. The evidence needs to cover the harness, `/components/trace` and the `c-agent-trace` card on web, iOS and Android. Confirm the running treatment before recording final tuning evidence.

## 8. Work breakdown

Follow `briefs/kit-conventions.md` section 14.2; the steps below name what is specific to this phase.

1. **Hook.** Create `src/style/use-live-disclosure.ts` with the signature in section 4 and the rule in section 6. Export it from `src/style/index.ts` beside `use-controllable-state.js` (`src/style/index.ts:33`). Do not add it to `src/style/public.ts`.
2. **Logic.** Create `src/molecules/trace/trace.logic.ts`: `hasContent(children)`, `traceLineKind(...)`, `traceLineLabel(title, detail, external)`, `isolateStat(detail)`. Pure, no React Native import. Create `src/style/isolate.ts` with `isolate(text)`, the text between U+2066 and U+2069, pure, imported by path and in neither `src/style/index.ts` nor `src/style/public.ts`; `isolateStat` calls it for a letterless detail and returns any other detail unchanged.
3. **Skin.** Create `src/molecules/trace/trace.styles.ts`: `TraceSkin`, `webSkin` with the metrics of section 5 and `minTarget: platformMinTarget()`, `export const iosSkin = webSkin; export const androidSkin = webSkin;`. No loop number goes in this file. Create `src/molecules/trace/trace.motion.ts` with the running-loop period and floor. Tuning registration is outstanding (section 7).
4. **Running treatment.** Create `src/molecules/trace/trace.running.tsx`: the module-level channel, the count, `RunningText`. It reads `TRACE_RUNNING` from `./trace.motion.js` and keeps no number of its own.
5. **Shell.** Create `src/molecules/trace/trace.shared.tsx`: the two props interfaces with the JSDoc of section 4, `statusOf(p)` as an exported first-match chain (`error`, `running`, `pending`), the `Trace` context, `createTrace(skin)` and `createTraceLine(skin)`. Resolve the kind from destructured locals, not from a chain on the props object, so the resolver scan (`tools/axes/resolver-sites.ts`) reads only `statusOf` as an axis; if it still reports the kind, list it in `tools/axes/not-axes.ts` with the reason.
6. **Entries.** Create `trace.tsx`, `trace.ios.tsx`, `trace.android.tsx` in the same directory: `export const Trace = createTrace(webSkin);` and `export const TraceLine = createTraceLine(webSkin);` (the platform skin in the other two), a JSDoc summary on each export in the web entry, and the two props types re-exported from all three.
7. **Barrel.** Add `export * from "./trace/trace.js";` to `src/molecules/index.ts`.
8. **Page.** Create `src/molecules/trace/trace.md` (`briefs/kit-conventions.md` section 10.1). Usage is the first example of section 4 with `defaultOpen` on its first line, because the detail page's playground and anatomy start from the first `TraceLine` of the first example. Variants, one fence each: Status, Live, Links, Press line, Nested, Disabled. The Disabled fence holds one expandable line, `<TraceLine disabled icon="terminal" title="Ran pnpm test" detail="3.4s">{"…"}</TraceLine>`, which the state recipe in step 15 names. Examples follow `.agents/skills/canvas-example-style` and pass no style. Do and Don't: state in the words against colour alone; one `Trace` per run against one per line; a `TraceLine` against a hand-composed row of `Icon` and `Typography`. No example names a mobile platform.
9. **Docs registration.** `docs/src/core/data/components.ts`: add `{ slug: "trace", name: "Trace", category: "Molecules", stageAlign: "start" }` directly before the `flow-editor` row (`docs/src/core/data/components.ts:11`; the order matters, see below). `docs/src/data/nav.config.json`: add `{ "slug": "trace", "label": "Trace", "icon": "list" }` after the `chat` entry of the "Surfaces & data" group. `docs/src/core/live-scope.ts`: add `Trace` and `TraceLine` to the import and to the scope object.
10. **Repository filing and the card.** The two subsections below. Then `bun run v4:specs` and `bun tools/v4/derive-showcase.ts`.
11. **Generate.** `bun run docs:gen`.
12. **Platform references.** Add to `PLATFORM-REFERENCES.md`: `| trace | Shared | Built | (none: iOS has no agent activity or status line control; the HIG's disclosure controls describe a settings group, which Collapsible follows, not a line of running text) | (none: Material 3 has no activity trace or status line component; a step list is composed from list items and progress indicators) | [trace (Web)](https://www.shadcn.io/ui/trace) (shadcn.io Trace: one line per agent step that stays plain, expands onto its output, links out or opens an overlay) |`. No three-up registration: neither export injects a platform part and both skins alias the web skin, so `docs/src/core/platform-skins.ts` is unchanged, which `bun run --cwd docs check:skins` confirms.
13. **Public API.** `tools/api/manifest.ts`: `Trace` and `TraceLine` as `{ kind: "component", docs: "components/trace" }`, `TraceProps` and `TraceLineProps` as `{ kind: "type", docs: "components/trace" }`. `bun run check:api --write-snapshot`, then `bun run check:api`.
14. **Materials.** `tools/materials/manifest.ts`, two entries in the form of the `Divider` entry (`tools/materials/manifest.ts:25`): `{"name": "Trace", "tier": "molecules", "family": "trace", "docsRoute": "components/trace", "roles": ["inherited"], "target": "I list layout; every line is ink in content.", "unpaintedVariants": "No pane in any mode; lines and their content inherit the surface they sit on.", "verification": ["inherited-composition", "semantic-state"]}` and the same for `TraceLine` with `"target": "I status line ink: title, detail, glyph and the start rule of its content; content children own their material."` and `"unpaintedVariants": "No pane, wash or rim in any status or kind; the running title animates opacity only."`. `bun run check:materials`.
15. **Interactions.** `tools/interactions/registry.ts`: add `"trace"` to `inventory` and two `evidence` rows whose `test` strings are the exact titles of active tests in `test/trace.test.tsx` (`tools/interactions/check.ts` matches the title literally): `{ id: "trace-disclosure-keyboard", components: ["trace"], layer: "unit-web", file: "test/trace.test.tsx", test: "an expandable line toggles on Enter and Space and reports the reader's choice" }` and `{ id: "trace-live-follow", components: ["trace"], layer: "unit-web", file: "test/trace.test.tsx", test: "a live line opens while running, folds when the run ends, and keeps the reader's choice" }`. `e2e/support/state-recipes.ts`: a `trace` entry in the form of `collapsible`'s (`e2e/support/state-recipes.ts:2315-2321`): `hover: hover("default", byRole("button", /^Ran pnpm install/))`, the same target for `focus` and `pressed`, and `disabled: disabled("disabled", byRole("button", /^Ran pnpm test/))` on the Disabled variant of step 8. If the recipe test asks for the link and press kinds too, add their recipes on the Links variant as its message names. The shell imports `useHover` from `../../style/hover.js` (section 6, Pointer and touch), and the same test pins the list of `useHover` readers (`hoverDeclarers()`, `tools/audit/state-recipes.test.ts:97-111`): add `"trace"` after `"textarea"`, at the end of the array at `tools/audit/state-recipes.test.ts:152`, which is its place in slug order; the `hover` recipe above is the one that line requires. `bun run check:interactions`, `bun test ./tools/audit/state-recipes.test.ts`.
16. **Audit plan.** `tools/audit/plan-specifics.ts`: `{ slug: "trace", families: ["data-display"], native: "shared", specifics: ["the line's kind follows its props: text, disclosure button, link, press button", "status precedence error, running, pending, with the state in the title's words", "`live` follows the run until the reader toggles or interacts with the open panel", "closed content stays mounted and leaves the tab order", "the running title holds still under Reduce Motion"] }`.
17. **Axes.** `tools/axes/registry.ts`: add `import { statusOf as traceStatusOf } from "../../src/molecules/trace/trace.shared.tsx";` beside the `leadOf` import (`tools/axes/registry.ts:76`) and add `subject({ id: "TraceLine.status", components: ["TraceLine"], pages: ["trace"], resolver: "src/molecules/trace/trace.shared.tsx#statusOf", members: ["error", "running", "pending"], resolve: traceStatusOf })`, in the form of `Feed.lead` (`tools/axes/registry.ts:492`). `bun run axes:record`.
18. **Harness.** Create `smoke/src/testing/trace.tsx` (`TraceBody`), `smoke/src/app/testing/trace.tsx` and `docs/src/app/(home)/testing/trace.tsx` in the form of the FlowEditor trio (`docs/src/app/(home)/testing/flow-editor.tsx:1-11`), and add a row to `smoke/src/catalog/journeys.ts` (`smoke/src/catalog/journeys.ts:15` is the model). The tuning config, reference card and evidence rows remain open (section 7).
19. **Tests.** Section 10.
20. **Generated references.** `bun run agent-docs:gen`.
21. **Size.** Build and measure the three bundles with the pinned Bun 1.4.0 against the existing budget. The phase gate is open (section 12).
22. **Changeset.** Create `.changeset/trace.md`, `"@nannier/canvas": minor`: "Add Trace and TraceLine, a new public molecule pair: the list of steps an agent took, one line per step. A line stays plain text, expands onto its output, links out or presses for an overlay, shows its status (running, error, pending) in its ink, and can follow its work with `live`. The running title pulses on one shared loop and holds still under Reduce Motion. Minor justification: two new public components (Trace, TraceLine) with their types (TraceProps, TraceLineProps), the base the assistant conversation components build on."
23. **Verify** (section 10) and commit with the repository's author identity.

### Shared piece: filing many repository components

The two derivations and the showcase test already support a chain of repository components. No tool or test changes. Three order rules are enforced by existing tests and are easy to miss, so this phase records them in the header comment of `tools/v4/repository-components.ts` and corrects the `after` JSDoc there (`tools/v4/repository-components.ts:32` says "hand-off component"; a repository slug declared earlier is also valid).

1. **A slug may follow a repository slug.** The splice loop walks `REPOSITORY_COMPONENTS` in declaration order and looks `after` up in the list it is building (`tools/v4/derive-detail-specs.ts:229-235`). An entry must be declared after the entry it names.
2. **Declaration order is rail order.** `test/docs-library.test.ts:84` requires the repository slugs, read in the Library index's order, to equal `Object.keys(REPOSITORY_COMPONENTS)`. The family is filed between `chat` and `board`, ahead of `flow-editor`, so every AI entry is declared **before** the existing `flow-editor` entry, in rail order. Appending to the end of the object fails this test.
3. **The docs registry follows the same order.** `test/detail-presentation.test.ts:51` requires the components with no hand-off presentation, in `COMPONENTS` order, to equal the same key list, and `COMPONENTS` keeps the order of `ENTRIES` (`docs/src/core/data/components.ts:718`). So each new `ENTRIES` row goes in the same relative order, before the `flow-editor` row.

Two entries that name the same `after` land in reverse order (each is spliced directly behind it), which breaks rule 2. So the chain is strict: every entry's `after` is the entry declared directly before it, and the first is `after: "chat"`. A phase that lands out of number order inserts its entry at its place in the chain and re-points the next entry's `after` to itself.

The entry for this phase, declared before `flow-editor`:

```ts
trace: {
  section: "Surfaces & data",
  after: "chat",
  props: "TraceLineProps",
  tier: "molecule",
  spec: {
    k: "title=Ran pnpm install;detail=2.1s;icon:terminal|search|globe|fileText=terminal;@Status:-|running|error|pending;live?;defaultOpen?1;disabled?",
    st: "-|hover|focus|disabled",
    an: ["Line", "Leading", "Title", "Detail", "Indicator", "Content"],
    kb: "trace",
    w: "fill",
  },
},
```

`props` is `TraceLineProps` because the playground renders the component the props interface names (`docs/src/ui/detail/knobs.ts:79-83`) and a line is the part with knobs. `icon` is an enum knob (`n:a|b=a`) and not the `^=` icon-slot knob, because the prop takes a glyph name, not a node (`tools/v4/derive-detail-specs.ts:175-177`). `disabled` as both a knob and a state follows the hand-off's own `pressable` and `chip` specs (`tools/v4/handoff/cv-kit-controls.js`).

The keyboard table, declared in `REPOSITORY_KEYBOARD` before the `flow-editor` row in the same order rule (a `kb` key with no table throws, `tools/v4/derive-detail-specs.ts:304-308`):

```ts
trace: [
  ["Tab · Shift+Tab", "Moves to the next or previous line that does something, and into an open line's content"],
  ["Enter · Space", "Opens or folds an expandable line; presses a press line"],
  ["Enter", "Follows a link line"],
],
```

### Shared piece: the `c-agent-trace` card

A repository card may link only slugs already declared in `REPOSITORY_COMPONENTS` (`tools/v4/derive-showcase.ts:153-156`) and must sit directly after the card it names (`test/docs-showcase.test.ts:55-63`). It takes the tile, frame and subsection of that card (`tools/v4/derive-showcase.ts:158-166`), here `c-chat`'s 440 tile in `g-workspace` (`docs/src/data/showcase.ts:705-717`). Declare it before `c-flow-editor`, since the list is in page order (`tools/v4/repository-components.ts:81`):

```ts
{
  id: "c-agent-trace",
  page: "data",
  after: "c-chat",
  links: ["trace"],
  title: "Agent trace",
  meta: "live · steps fold when done",
  full: false,
  groupNames: ["Trace"],
},
```

Later phases append their slug to `links` and their name to `groupNames` and add their demo to the card's body; phase 03 creates `c-conversation` with `after: "c-agent-trace"`. A card may follow a repository card declared before it, because the placement loop looks `after` up in the list it is building (`tools/v4/derive-showcase.ts:148-166`), so this phase also corrects the `after` JSDoc of `RepositoryCard` (`tools/v4/repository-components.ts:68` says "hand-off card").

In `docs/src/sections/data.tsx`: import `Trace` and `TraceLine` in the kit import (`docs/src/sections/data.tsx:54`), add `TRACE_STEPS` to `docs/src/sections/data.data.ts` (three steps, each with an `id`, its three titles `todo`, `doing`, `done`, a `detail` and an `output` string), define the card beside `ChatCard` (`docs/src/sections/data.tsx:689`) and render `<AgentTraceCard />` directly after `<ChatCard />` (`docs/src/sections/data.tsx:799`). The section module must contain the literal `id="c-agent-trace"` (`test/docs-showcase.test.ts:84-93`).

```tsx
/** Rest on the finished run, then play it: the index of the step that is running. */
const TRACE_FRAMES = [3, 0, 1, 2, 3] as const;

function AgentTraceCard() {
  const { value, active } = useShowcaseDemo("c-agent-trace", TRACE_FRAMES, { interval: 1900 });
  return (
    <ShowcaseCard id="c-agent-trace" caption="<Trace> of <TraceLine running live> · the state is in the title's words · one shared pulse">
      <Trace label="Agent steps">
        <TraceLine icon="search" title="Searched the codebase" detail="12 results" />
        {TRACE_STEPS.map((step, index) => {
          const running = active && index === value;
          const waiting = active && index > value;
          return (
            <TraceLine key={step.id} icon="terminal" live running={running} pending={waiting}
              title={running ? step.doing : waiting ? step.todo : step.done}
              detail={running || waiting ? undefined : step.detail}>
              <CodeBlock terminal compact>{step.output}</CodeBlock>
            </TraceLine>
          );
        })}
        <TraceLine error icon="terminal" title="Failed to run pnpm lint" detail="1 error" />
        <TraceLine external icon="globe" title="react.dev" href="https://react.dev" />
      </Trace>
    </ShowcaseCard>
  );
}
```

`useShowcaseDemo` returns the frame and whether the card is playing (`docs/src/ui/showcase/demo.tsx:100-127`); a press or a key inside the card hands it to the reader, so a reader's toggle on a line also exercises "the reader's choice wins". `docs/src/sections/data.tsx` is not a tuning source, so the card adds no evidence obligation of its own.

## 9. Chat integration

This phase does not change `src/organisms/chat/`. Phase 08 replaces `ActivityRow` and `ActivityGroup` with `TraceLine` in the default and `assistant` layouts (DECISIONS 4.7), and what it needs from here is settled:

- `TraceLine` is the web build on every platform, so `src/organisms/chat/chat.shared.tsx` imports it directly and takes no new part.
- An activity message maps to `title` (today's joined `author` and `notice`, `src/organisms/chat/chat.shared.tsx:419`) and `children` (its markdown `content`); a folded group is a `TraceLine` whose title is today's joined authors (`src/organisms/chat/chat.shared.tsx:437`) and whose content is a `Trace`. A message with no `content` becomes a static line where today it is a disabled button (`src/organisms/chat/chat.shared.tsx:423`).
- Names. Today's lines are named "<summary>, show details" or "hide details", a group "<n> steps: <summary>, ..." (`src/organisms/chat/chat.shared.tsx:423`, `:441`), and `test/chat-activity-grouping.test.tsx:47-87` queries those names. A line's own name is `title` and `detail` only (section 6), so phase 08 keeps today's names through `accessibilityLabel`, holding each line's open state itself (`open`, `onOpenChange`), or edits those queries. Recommended: keep the names, so no announcement changes.
- List items. The lines of a `Trace` are list items (section 6), and today's nested rows are not (`src/organisms/chat/chat.shared.tsx:422`), so an open group counts two more list items and phase 08 edits `test/chat-activity-grouping.test.tsx:57` from five to seven.
- The panel metrics are the ones Chat uses today, so `activityBody` (`src/organisms/chat/chat.styles.ts:91`) stays, read only by the terminal layout's Chat-owned line (phase 08, section 8, step 4), and nothing moves. The `assistant` layout's 4 px start inset (`assistantActivity`, `src/organisms/chat/chat.styles.ts:132`, pinned by `test/chat-look.test.ts:133`) stays with Chat's row, not the line.
- A later part reaches a thread as a `body` row holding a `Trace`.
- The type differs in every layout: the default draws activity at 13/18 in `subtle-foreground` (`src/organisms/chat/chat.styles.ts:88`, pinned by `test/chat-look.test.ts:103-110`), the `assistant` layout at 14/21 in `muted-foreground` (`src/organisms/chat/chat.styles.ts:134`), the terminal layout in its 13/20 mono (`terminalMuted`, `src/organisms/chat/chat.styles.ts:167`, used at `src/organisms/chat/chat.shared.tsx:425`), and a trace line is 14/20 in `muted-foreground`. On iOS and Android an expandable line is also at least 44 or 48 tall (section 5), where today's `Button plainLink` keeps its text height and reaches the target through hit slop (`src/atoms/button/button.shared.tsx:288`, `:327`). Phase 08 decides (section 12, item 15).

## 10. Tests and verification

**`test/trace.test.tsx`** (web entry, inside `ThemeProvider`, state read through `aria-*`):

- Kinds: a static line is a named group outside the tab order. Content gives a button with `aria-expanded="false"`. Links use an anchor and the correct internal or external glyph. A press-only row is a button with a trailing chevron.
- Conflicts: `children` with `href` is a button and warns; `href` with `onPress` calls the handler with the event; an empty `children` value is static.
- Status: `error running pending` together resolves to error; only a resolved `running` sets `aria-busy`.
- Disclosure: uncontrolled toggle, `defaultOpen`, controlled `open`, `disabled`; Enter and Space toggle; `onOpenChange` receives the boolean. The keyboard case is titled exactly "an expandable line toggles on Enter and Space and reports the reader's choice" (the interaction registry row of step 15 names it).
- Live: a line with `live` opens when `running` turns on, folds when it turns off, and stays where the reader put it after a toggle, titled exactly "a live line opens while running, folds when the run ends, and keeps the reader's choice". Automatic changes emit no callback. The first focus or touch in an open uncontrolled live panel emits `true` once and keeps the panel open. Repeat interactions and focus or touch in a controlled panel emit nothing.
- Links with `external` and `onPress`: web keeps native anchor behavior, respects explicit cancellation, and skips `Linking.openURL`. The native link helper calls `Linking.openURL` after the handler and catches rejection. `test/trace-link.test.ts` covers the platform helper.
- Focus: the web row regains focus on a reader fold or controlled close when content held focus. Focus or touch inside an uncontrolled live panel keeps it open when the run ends. Native controlled-close focus return remains unverified.
- Mounting: content is absent before the first open, present and hidden after a fold, and a nested open line is still open when its parent reopens.
- External link: the accessible name ends with the browser note. Web anchor attributes specify a new tab without an opener. A modifier click leaves navigation to the browser.
- List semantics: `Trace` is a list with its label; a line inside is a list item; a line alone has no list role.
- Reduce Motion: the running title stops on its existing host. Disclosure height and chevron update immediately, while hover ink retains the 150 ms transition.
- Shared loop: two running titles carry the same animation and phase.
- Materials: the tree under `<ThemeProvider glass>` holds no material node and equals the solid tree.

**`test/use-live-disclosure.test.tsx`** (a new file this phase creates): the state rules of section 6, including `live` with `defaultOpen`, a second run after the reader folded, and a controlled line ignoring `live`.

**`test/trace-look.test.ts`** covers the shared geometry, the authored status and hover tokens in all five palettes and both schemes, pending row opacity 0.6, and the temporarily retained loop's period and floor. The contrast audit computes ratios over `background` and `card`, compositing the faded pending ink and the running trough. It records shortfalls below 4.5:1 for pending and the running trough on both beds and for light error on `background`. These are measured outcomes. The literal inks and opacity remain the render contract. Run the test with `CANVAS_TRACE_CONTRAST_AUDIT=1` to print the ratios. The same suite covers the numeric isolate and ordinary details.

**Existing suites to extend.** `test/skins-smoke.test.tsx`: two rows in the form of Collapsible's (`test/skins-smoke.test.tsx:216`), `Trace` with a line as children and `TraceLine` with a title and content. `test/anatomy-parts-data.test.tsx`: an open expandable `TraceLine` registers the six parts (the Collapsible case at `test/anatomy-parts-data.test.tsx:24-25` is the model).

**Focused commands.**

```bash
bun test ./test/trace.test.tsx ./test/use-live-disclosure.test.tsx ./test/trace-look.test.ts ./test/trace-link.test.ts
bun test ./test/skins-smoke.test.tsx ./test/anatomy-parts-data.test.tsx ./test/axes.test.ts
bun test ./test/design-rules-shells.test.ts ./test/design-rules-source.test.ts ./test/design-rules-shape.test.ts ./test/design-rules-type-floors.test.ts
bun test ./test/touch-target-coverage.test.ts ./test/platform-references.test.ts ./test/native-roles.test.ts
bun test ./test/docs-showcase.test.ts ./test/docs-library.test.ts ./test/detail-presentation.test.ts ./test/detail-specs.test.ts ./test/docs-rooms.test.ts ./test/docs-navigation.test.ts ./test/docs-platform-content.test.ts
bun test ./tools/audit/state-recipes.test.ts ./tools/audit/checklists.test.ts ./tools/docgen/doc-structure.test.ts
bun run check:api && bun run check:materials && bun run check:interactions && bun run v4:specs:check
bun run check:docs-components
bun run --cwd docs check:skins && bun run --cwd docs check:nav
bun run typecheck
```

Once per phase: `bun run docs:gen:check`, `bun run agent-docs:gen:check`, `bun run --cwd docs typecheck` (`bun run typecheck` covers the kit, `tools/audit` with the registries it imports, `tools/api`, `tools/tokens` and `tools/axes`, but not `docs/src/sections/data.tsx`, the live scope or the harness route), the build and `check-size` with Bun 1.4.0. The size gate remains open (section 12).

**By eye.** `/components/trace`, the `c-agent-trace` card on the Data section page, and `/testing/trace`:

- Web, iOS, Android; light and dark; solid and glass (the two must match); 390 and 1440 wide.
- Every status side by side; a long title truncating before its detail; a mark beside a glyph line; three levels of nesting; a line inside a `Card`.
- The running loop for at least three full cycles on each platform, with Reduce Motion toggled while it runs.
- A right-to-left run for the rule side, the row order and the `+48 -12` stat.
- The largest system font size on iOS and Android.

The report ends with the Preview block for `components/trace`.

## 11. Acceptance criteria

- [ ] `Trace` and `TraceLine` are exported from `@nannier/canvas` with `TraceProps` and `TraceLineProps`; `useLiveDisclosure` and `RunningText` are not public.
- [ ] No string enum, no `style` restyle and no class hook in the API; status resolves `error`, `running`, `pending`.
- [ ] A line's kind follows `children`, `href`, `onPress` in that order; the conflict and the missing-`onPress` cases warn in development.
- [ ] A static line is not a tab stop; closed content cannot be focused or read; content keeps its state across folds.
- [ ] Closed panels are inert from the start of the fold. A reader fold or controlled close restores focus to the web row when its content held focus. Native controlled-close focus return remains unverified.
- [ ] `isolate` in `src/style/isolate.ts` is kit-internal: imported by path, in neither `src/style/index.ts`, `src/style/public.ts` nor the package root, and the only place the isolate pair is written.
- [ ] `live` opens and folds with the run until the reader chooses. Automatic changes emit no callback. First focus or touch inside an open uncontrolled live panel latches it open and emits `onOpenChange(true)` once. Controlled panels and repeat interactions do not trigger a latch callback.
- [ ] `open`, `defaultOpen`, `onOpenChange` and `disabled` work controlled and uncontrolled.
- [ ] An external link uses an up-right arrow, says it opens in the browser, and uses a new-tab anchor on the web or the system browser on native. An internal link uses a right chevron and a real anchor on the web.
- [ ] `running` sets `busy`; an expandable line reports `expanded`; a `Trace` is a named list; nothing is a live region.
- [ ] One look on the web, iOS and Android; interactive lines meet the 44 and 48 touch floors; `PLATFORM-REFERENCES.md` has the `Shared` row.
- [ ] No material node in solid or glass; the two trees are identical.
- [ ] Running titles use muted ink at rest. The temporary shared 1.4 s opacity loop runs outside React frame renders and stops on a stable `LoopView` under Reduce Motion. The final running treatment awaits the owner's decision.
- [ ] The disclosure chevron rotates over 150 ms and measured height changes over 200 ms. Reduce Motion makes both immediate and retains 150 ms hover color feedback.
- [ ] Tuning gate is unmet. Register `src/molecules/trace/trace.motion.ts` and the harness route in `.tuning-harness.json` and record the reference card, harness and shipped-surface evidence in `tools/native/liquid-motion.md`.
- [ ] Status ink and opacity tests pin the literal tokens and 0.6 pending opacity under CLAUDE.md's no-contrast-solver rule. The contrast audit records measured ratios and named shortfalls for error, pending and the running trough; it does not require these faded/error treatments to pass 4.5:1.
- [ ] `components/trace` renders with its playground, anatomy, states and keyboard table; `c-agent-trace` follows `c-chat` on the Data page and links `trace`.
- [ ] `trace` is declared before `flow-editor` in `REPOSITORY_COMPONENTS` and in `ENTRIES`, and the order rules are written into the header of `tools/v4/repository-components.ts`.
- [ ] API, materials, interactions, state recipes, audit plan and axes registries each have their entry and their check passes.
- [ ] The focused commands of section 10 pass and the changeset is a minor naming only `@nannier/canvas`.
- [ ] Size gate is unmet. Run the strict check with Bun 1.4.0 and verify against the unchanged 323,584 B whole-kit gzip ceiling.

## 12. Risks and open questions

1. **Running treatment awaits the owner's decision.** The reference renders the title static and muted because the stylesheet omits its selector. The intended 2 s linear gradient sweep is visible when the plain class is applied. The muted Canvas title keeps the 1.4 s opacity loop in the meantime (section 7).
2. **Tuning evidence remains open.** `TRACE_RUNNING` holds the loop's numbers in `src/molecules/trace/trace.motion.ts`. The tuning config, reference card, harness evidence and shipped-surface evidence still need to be recorded (section 7).
3. **Where the entries are declared.** Settled in DECISIONS section 9 ("Declaration order is rail order"): every AI entry is declared before `flow-editor` in `REPOSITORY_COMPONENTS` and `REPOSITORY_KEYBOARD`, each `after` the entry declared directly before it, with its `ENTRIES` row in the same relative order, because appending after `flow-editor` fails `test/docs-library.test.ts:84` (section 8).
4. **No spinner in the leading slot.** shadcn.io's demos often swap the icon for a spinner while running. Decided: the line keeps the glyph the app gave it. The shared title loop supplies the running treatment for now, and the icon stays in the same cell between statuses. An app can still pass a spinner as `mark`; the docs advise against it.
5. **`mark` and `external` are additions to the DECISIONS 4.1 sketch.** `mark` is the app-owned slot DECISIONS 3.7 calls for; recommended: every phase that needs a leading app-owned node uses the name `mark`. `external` is `Button`'s existing boolean.
6. **Native internal navigation needs a handler.** An internal `href` without `onPress` is disabled on iOS and Android and emits a development warning. Web uses native anchor navigation.
7. **`error` and `pending` set no accessibility state.** DECISIONS 3.10 asks every status to set a matching state; none exists for these two on a button, a link or text. Decided: `running` sets `busy`, the other two rely on the title's words, and the docs page says so.
8. **First-open latency.** Canvas mounts and measures the panel on the first open, then keeps it mounted. The Chromium re-check sampled the first height change at about +94 ms on Canvas and +36 to +44 ms in the reference. The 200 ms animation and curve are preserved. [Comparative re-check](../reports/01-trace-recheck.md)
9. **Native motion and focus remain unverified.** The measured-height transition handles automatic live changes and trigger toggles. Device verification still needs to cover height, focus or touch latching, and focus return on controlled close.
10. **Interactive lines are taller on phones.** The 44 and 48 floors apply to lines that do something and not to static text, so a mixed trace has an uneven rhythm on iOS and Android. Decided: keep it, as text does not take a control's height and adjacent slop areas would overlap (`src/style/touch-seam.ts:1-24`). The alternative, flooring every line of a trace that has any interactive line, is a one-line skin change if the harness shows the mix reads badly.
11. **The title is one line.** A long title truncates and a sighted reader loses the tail unless the line is expandable. Decided: one line, as the source. A `wrap` boolean can be added later without breaking anything.
12. **The left-to-right isolate is unverified on devices.** It is standard Unicode, but this phase has not seen it rendered by the three text engines. If one mishandles it, fall back to `writingDirection: "ltr"` on the detail's text style and record which platform needed it.
13. **Right-to-left indicators.** The disclosure chevron reflects and opens through −90°. Non-disclosure glyphs use the shared Icon glyph direction. Device rendering remains unverified.
14. **The external note is English.** "opens in the browser" is composed by the kit, as Chat's "show details" is (`src/organisms/chat/chat.shared.tsx:423`). `accessibilityLabel` lets an app replace the whole name.
15. **Chat's activity type differs from a trace line** (section 9). Recommended for phase 08: take the trace line's 14/20 in the default and `assistant` layouts, one type for every status line in the family, and accept the change: 13/18 `subtle-foreground` to 14/20 `muted-foreground` in the default card, 21 to 20 line height in the `assistant` layout (the one Argus uses), and the taller interactive line on iOS and Android. The terminal layout keeps a Chat-owned mono line, as it keeps its own message row (phase 05, section 9), because a trace line has no mono face. A `small` size on `Trace` is the alternative and doubles the visual matrix of every later phase.
16. **A hole in the Workspace grid until phase 03.** `c-agent-trace` is a half-width tile after `c-chat`, so the third tile sits alone on wide screens until `c-conversation` lands beside it. Accepted for the two phases in between.
17. **Size gate is unmet.** The available Bun 1.4.2 cannot run the strict check, which requires Bun 1.4.0. Informational whole-kit measurements under Bun 1.4.2 were 324,940 B for web, 325,686 B for iOS and 326,683 B for Android. Each exceeds the unchanged 323,584 B gzip ceiling. Budgets are unchanged.
18. **Not checked.** Whether the Anatomy figure registers all six parts from the first example without an anatomy props entry (`RepositorySpec` has no `ap` field, `tools/v4/repository-components.ts:21-27`, though the derivation reads one, `tools/v4/derive-detail-specs.ts:272`); whether `tools/audit/state-recipes.test.ts` asks for recipes on the link and press kinds as well as the expandable one. Each is a failing check with a clear message if wrong; fix it where the message points. Checked: a repository spec's `st` goes through the same `states()` reader as a hand-off spec (`tools/v4/derive-detail-specs.ts:216-224`, `:285`), so `disabled` there is accepted; `test/docs-catalog.test.ts` asks for no catalog tile (it groups the tiles that exist).
19. **Icon stroke and focus ring parity are deferred for the owner's decision in later phases.** The kit glyph is 1.75 px versus the reference's 2 px. The kit focus outline is 1 px with a 2 px offset versus the reference's 3 px ring with zero offset. The current kit treatments remain in use.
20. **CodeBlock in the bounded preview.** At the wide viewport the reference has 24 px above CodeBlock versus 8 px on Canvas. At 390 px the reference wraps long output and Canvas clips it. Phase 02 owns the CodeBlock gap and wrap. [Comparative re-check](../reports/01-trace-recheck.md)
