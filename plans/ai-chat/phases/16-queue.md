# Phase 16: Queue → `Queue`

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/queue |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/queue.md` |
| Kind | New kit component |
| Canvas exports | `Queue`, types `QueueProps`, `QueueItem` |
| Tier and directory | molecule, `src/molecules/queue/` |
| Docs page | `components/queue`, new |
| Depends on | 01 (renders through `Trace` and `TraceLine`, and resolves each item with phase 01's exported `statusOf`) |
| Unblocks | none |
| Size | M: one component over phase 01's lines that splits items into two sections, plus a height-capped scrollport with its own tab stop and focus ring; one docs page; the registry entries |
| New capability needed | none |

## 1. What the shadcn component does

Queue shows the to-do list an agent keeps and rewrites while it works, in two sections: To do (what is left) and Completed. Each section is one line with its count that opens onto its items, and an item moves from To do to Completed when the agent marks it done. Use Queue when the agent keeps a running list and what is left matters more than the order it was planned in. Use Plan (phase 15) when the steps are fixed up front and progress is counted against them, and Task (phase 14) when the steps appear one at a time as the agent takes them.

**Parts.** An outer list holding two section lines; each section line is a disclosure trigger with a leading glyph (a to-do list glyph, a checked list glyph), the section's words and its count, and opens onto an inner list of item lines. An item line has a status glyph and the item's words; an item with a description is itself a disclosure that opens onto the description. shadcn.io writes it as a pattern of Trace parts with no component file.

**States.**

- An item is not started (empty circle), in progress (dot; stays in To do; running only while the chat streams) or completed (check; moves to Completed).
- A section is open or closed. To do usually starts open; Completed starts closed once the list grows.
- An empty section is hidden, since an empty line would open onto nothing.
- An item with a description has a chevron and toggles; a plain item is text and takes no focus.

**Behaviour rules.**

- Items move to Completed when the agent marks them done. The app derives this from the list's status field.
- Every list update carries the whole list, so the app renders only the latest finished one: it skips an update still streaming its input (a partial list), and since the latest list may sit in an earlier message, it searches the messages from the end for the first finished update. The app owns this.
- `running` is set only while the chat streams, so the in-progress item does not look busy after the agent stops. The app passes it.
- Section open state is held by the section (component), its first value from `defaultOpen`.
- Long lists: start Completed closed; for a long To do, cap the inner list's height (the example uses 192 px) and scroll inside it; never drop items.
- Section lines carry counts ("2 to do", "1 completed"), so a closed section still shows its size.
- The page's demo replays a to-do sequence. Demo only.

**Keyboard and accessibility.** Each section line is a button with an expanded state; Enter or Space toggles. Tab and Shift+Tab move between section lines and described items in open sections; plain items are skipped. Glyphs are hidden. The in-progress state is not carried by glyph or shimmer, so the title takes hidden "In progress" words. Which section an item sits in says whether it is done.

**Data.** A to-do item is `{ content, status: "pending" | "in_progress" | "completed" }`; the AI SDK example writes it through a `writeTodos` tool. A described item adds a description.

**Unverified**

- Trace's own props were not read from Trace's page by the facts file; phase 01 settles them.
- Whether a section line shows a chevron is not stated beyond "opens onto"; phase 01's expandable line always shows one.

## 2. What Canvas has today

- **The line it is built on.** Phase 01 adds `Trace`, a list named by `label` (`plans/ai-chat/phases/01-trace.md:255`), and `TraceLine` with `running`, `error` and `pending`, `icon`, `detail`, content as `children` that makes the line expandable, and `open` or `defaultOpen` (`plans/ai-chat/phases/01-trace.md:200-245`). A string child is drawn as 14/21 `muted-foreground` text in the panel (`plans/ai-chat/phases/01-trace.md:326`). A line inside a `Trace` is a list item; a line alone has none (`plans/ai-chat/phases/01-trace.md:389`). Its shell exports the first-match resolver `statusOf` (`plans/ai-chat/phases/01-trace.md:444`).
- **A capped scrollport with a tab stop.** Chat's thread is the kit's model: `useScrollFocus("vertical")` makes the scrollport a tab stop only while its content overflows (`src/style/use-scroll-focus.ts:9-25`); `useFocusFrame` gives the frame its ring (`src/style/focus-frame.tsx:80`) while the scrollport spreads the frame's target and `FOCUS_RESET` (`src/organisms/chat/chat.shared.tsx:531-534`, `src/style/focus-reset.ts:28`); it sets `nestedScrollEnabled` (`src/organisms/chat/chat.shared.tsx:537`), names the scrollport and its list with the same label (`src/organisms/chat/chat.shared.tsx:538`, `:555`), and draws `frame.innerRing()` as the frame's last child (`src/organisms/chat/chat.shared.tsx:570`).
- **A height cap as a prop.** `Dropdown` caps its compact menu with `maxHeight?: number` (`src/atoms/dropdown/dropdown.shared.tsx:88`). `Feed`, `StackedList` and `GridList` take a bounded height only through `style` for their virtualized mode (`src/molecules/feeds/feeds.shared.tsx:253`, `src/molecules/stacked-lists/stacked-lists.shared.tsx:480`).
- **Steps.** `Steps` derives each step's state from one `current` index (`src/organisms/steps/steps.shared.tsx:93-97`), so its items cannot be split into a done group and a left group, and it has no disclosure. It has its own iOS and Android skins (`PLATFORM-REFERENCES.md`, the `steps` row, treatment `Full`).
- **Feed, StackedList, Accordion.** `Feed` items have no status and report a press as an index (`src/molecules/feeds/feeds.shared.tsx:63-99`, `:112`). `StackedList` rows require a `detail` line (`src/molecules/stacked-lists/stacked-lists.shared.tsx:84`) and frame as a content pane (`src/molecules/stacked-lists/stacked-lists.shared.tsx:565`). `Accordion` sections hold panels the app writes (`src/molecules/accordion/accordion.shared.tsx:115-127`); its `activity` row is a `Card` (`src/molecules/accordion/accordion.activity.tsx:14`) whose closed panel unmounts (`src/molecules/accordion/accordion.activity.tsx:19`). None has item status.
- **Why this is not an extension.** A queue is two status-line sections whose membership follows each item's status, with a running item, a failed item and a described item side by side. Extending `Accordion` would give it a sectioning rule, item statuses and counts, which makes the panels no longer the app's; extending `Steps` would break its single-index model; `Feed` and `StackedList` are panes with no status or disclosure. Queue is a thin component over phase 01's line, which DECISIONS section 4.1 names as the family's one status line.

**Missing.** Splitting one list into To do and Completed by status, counted section lines that hide when empty, a running treatment gated by the stream, hidden state words on items, and a section that scrolls inside a cap with its own tab stop.

## 3. Conversion decisions

**Parts and props**

| shadcn.io | Canvas |
|---|---|
| Queue (pattern, no props) | `Queue` |
| Outer `Trace` | `Queue`'s root `Trace`, named by `label` |
| Section `TraceCollapsible` and trigger | a section line, phase 01's expandable `TraceLine`, drawn by `Queue` |
| Section `defaultOpen` | To do opens by default; `defaultCompletedOpen` for Completed |
| Section `TraceIcon` `ListTodoIcon`, `ListChecksIcon` | kit glyphs `list` and `listChecks` (`src/atoms/icon/icon.glyphs.ts:1094`, `:1095`); the kit has no to-do list glyph |
| Section title with count ("2 to do") | the section's words as `title` (`todoLabel`, `completedLabel`), the count as `detail` |
| Inner `Trace` per section | a `Trace` named by the section's words |
| Item `TraceLine` | one `TraceLine` per `QueueItem` |
| Item `TraceIcon` circle, dot, check | drawn by `Queue` from the item's status: `circle`, `circleDot`, `circleCheck`, and `circleX` for a failure (`src/atoms/icon/icon.glyphs.ts:382`, `:403`, `:388`, `:430`) |
| Item `TraceDescription` with a collapsible | `description`: the item becomes expandable with the text as its content |
| Item `status: "running"` | `running` on `QueueItem`, animated only while `Queue` is `running` |
| `sr-only` "In progress" prefix | the item's composed accessible name; `QueueItem.accessibilityLabel` replaces it |
| `max-h-48` with `overflow-y-auto` on the inner list | `maxItems`: each section's list scrolls once it holds more |
| AI Elements `QueueSection`, `QueueSectionTrigger`, `QueueSectionContent`, `QueueSectionLabel` | the two section lines `Queue` draws |
| AI Elements `QueueList` (ScrollArea dropped) | the section's list and its capped scrollport |
| AI Elements `QueueItem`, `QueueItemIndicator`, `QueueItemContent`, `QueueItemDescription` | `QueueItem` data: the glyph, `title`, `description` |
| AI Elements `QueueItemActions`, `QueueItemAction` | dropped: an item line is a button when described and text otherwise, so an action cannot sit on it. An app with per-item actions builds its list from `TraceLine` directly |
| AI Elements attachment parts | dropped: attachments are phase 06's business, not a to-do item's |

**States**

| shadcn.io | Canvas |
|---|---|
| Item pending: circle, in To do | `pending: true`: `circle`, phase 01's pending ink, in To do |
| Item in progress: dot, in To do, running while streaming | `running: true`: `circleDot`, in To do; the running treatment and busy only while `Queue` is `running` |
| Item completed: check, in Completed | no flag: `circleCheck`, the done ink, in Completed |
| Not on shadcn.io | `error: true`: `circleX`, the destructive ink, in To do (the family's shared status vocabulary, DECISIONS 3.3) |
| Section open or closed | the section line's open state |
| Section empty: hidden | a section with no items is not rendered; a queue with no items renders nothing |
| Described item | an expandable item line; a plain item is a static line |

**Behaviour, keyboard and accessibility**

| shadcn.io rule | Canvas |
|---|---|
| Items move to Completed when marked done | `Queue` places each item by its resolved status; the app changes the flag |
| Render only the latest finished list; skip a partial (input-streaming) update; search the messages from the end for it | the app finds the latest finished list and passes it to the same `Queue`; the component draws what it is given |
| Running only while streaming | `running` on `Queue` is the app's and gates the item's treatment |
| Section open state held by the section, first value from `defaultOpen` | uncontrolled section lines; To do opens, Completed follows `defaultCompletedOpen` |
| Cap a long To do and scroll inside; drop nothing | `maxItems` caps each section's list at that many items and scrolls the rest |
| Counts on section lines | the count is the line's `detail`, heard after the words |
| Demo replay | dropped from the kit: the docs show fixed states |
| Section line is a button with an expanded state; Enter or Space toggles | phase 01's expandable line |
| Tab moves between section lines and described items | the same; a capped list that overflows is one more stop (section 6) |
| Plain item takes no focus | a plain item is a static line |
| Glyphs hidden; in progress said in words | glyphs hidden; the item's name ends ", in progress" (", failed" for a failure) |
| Section placement says done or not | each section's inner list is named by the section's words |

**Browser-only mechanisms, composed parts and dependencies**

| shadcn.io | Canvas |
|---|---|
| CSS shimmer on the running title | phase 01's running treatment |
| `sr-only` text | the composed accessible name |
| Tab order and button semantics from the DOM | phase 01's line roles and the kit's tab stops |
| Collapsible height animation via CSS | phase 01: `LayoutAnimation` on the reader's toggle on iOS and Android |
| `overflow-y-auto` container | a kit `ScrollView` with `useScrollFocus` and a focus frame, as Chat's thread |
| Composed from Trace, Collapsible | `Trace`, `TraceLine` |
| Composed from Message, Bubble, Message Scroller | not composed: a queue reaches a thread as a `body` row (section 9) |
| Composed from Button | not composed: an app adds its own actions outside the queue |
| lucide-react icons | kit glyphs `list`, `listChecks`, `circle`, `circleDot`, `circleCheck`, `circleX` |
| Todo item `{ content, status: "pending" \| "in_progress" \| "completed" }` | a `QueueItem`: `content` to `title`, `pending` to `pending: true`, `in_progress` to `running: true`, `completed` to no flag (section 9) |
| Description item (title plus optional description) | `QueueItem.description` |
| AI SDK `writeTodos` tool (its zod schema, its "Saved." result) and `tool-writeTodos` message parts | dropped from the kit: the app maps its own list; the docs show the mapping in prose |

**Names.** `Queue` is fixed by DECISIONS section 2. The item type is `QueueItem` (DECISIONS 3.12). The array prop is `items`, the word the kit's lists use for a row array. An item's text is `title`, as in phases 14 and 15; its longer text is `description`, the kit's word for a muted secondary line, used here as the item's expandable content. The section words are `todoLabel` and `completedLabel`: DECISIONS 3.5 keeps `<part>Label` for text the component draws inside itself, and each is the visible title of a section line. The cap is `maxItems`, a count, not a pixel height (section 12).

**What `Queue` computes and what stays the app's.** `Queue` computes each item's section, each section's count, each item's glyph and state words, whether a section is shown, and whether a running item looks running. The app owns every status flag, the titles and descriptions, `running`, and the section words.

## 4. Canvas API

```ts
import type { LayoutStyle } from "../../style/index.js";

/** One item of an agent's to-do list. An item with no flag is completed. */
export interface QueueItem {
  /** Stable identity, used as the row's key. Pass it: an item that moves between sections is otherwise matched by its index. */
  id?: string | number;
  /** The item, as the agent wrote it: "Update the page metadata". One line. */
  title: string;
  /** Longer text the item opens onto. Makes the item a disclosure. */
  description?: string;

  // Status (precedence: error, then running, then pending; none is completed).
  /** The item in progress. It stays in To do and looks running only while the `Queue` is `running`. */
  running?: boolean;
  /** The item failed: it stays in To do in the destructive ink. Say so in `title`: "Failed to update the metadata". */
  error?: boolean;
  /** The item has not started: it stays in To do and recedes. */
  pending?: boolean;

  /** Replaces the item's composed accessible name ("title, in progress"). */
  accessibilityLabel?: string;
}

/**
 * The to-do list an agent keeps while it works, in a To do section and a Completed section.
 * FILL: it spans the parent it is given.
 */
export interface QueueProps {
  /** The whole list, in the agent's order. Each item is placed in its section by its status. */
  items: readonly QueueItem[];
  /** The agent is working now: the item in progress takes the running treatment and reports busy. Pass it only while the reply streams. */
  running?: boolean;
  /** The accessible name of the queue's outer list. @default "To-do list" */
  label?: string;
  /** The words of the To do section line and the name of its list. @default "To do" */
  todoLabel?: string;
  /** The words of the Completed section line and the name of its list. @default "Completed" */
  completedLabel?: string;
  /** Open the Completed section from the start. To do always starts open. @default false */
  defaultCompletedOpen?: boolean;
  /** Show at most this many items in a section before its list scrolls inside a cap. Omit to let the queue grow. */
  maxItems?: number;
  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width. */
  style?: LayoutStyle;
}
```

**Axes.** Status on `QueueItem`: `error`, then `running`, then `pending`; none is completed. Resolved by phase 01's `statusOf`, imported; `Queue` writes no chain of its own and looks the section, glyph and words up in tables keyed by the result. `Queue` itself carries only `running`, a state boolean.

**State.** Each section line holds its own open state, uncontrolled: To do starts open, Completed starts as `defaultCompletedOpen`. A described item holds its own open state, closed at first. No controlled pair: the reasons are in section 12.

**Sizing.** FILL, through the root `Trace`. `maxItems` bounds a section's height, never its width.

**Examples.**

```tsx
<Queue
  running
  items={[
    { id: 1, title: "Read the button sources" },
    { id: 2, title: "Add the loading prop" },
    { id: 3, title: "Update the tests", running: true },
    { id: 4, title: "Write the changeset", pending: true },
    { id: 5, title: "Open a pull request", pending: true },
  ]}
/>
```

```tsx
<Queue defaultCompletedOpen items={[
  { id: "meta", title: "Update the page metadata", description: "Title, description and the social image for every docs page." },
  { id: "links", title: "Failed to check the external links", error: true },
  { id: "sitemap", title: "Regenerate the sitemap", pending: true },
]} />
```

```tsx
<Queue maxItems={5} todoLabel={t("queue.todo")} completedLabel={t("queue.done")} items={todos} />
```

## 5. Anatomy and look

**Anatomy parts.** `Section`, `List`, `Item`. `Queue` takes the three handlers with `useAnatomyPart` (`src/style/anatomy.tsx:90`) and renders its tree inside an `AnatomyScope` (`src/style/anatomy.tsx:99-102`), so its lines register none of phase 01's parts; it wraps the first shown section line in `<AnatomyPart part={sectionPart}>`, that section's list in `<AnatomyPart part={listPart}>` and its first item in `<AnatomyPart part={itemPart}>` (`src/style/anatomy.tsx:114`).

**Metrics.** Every line metric is phase 01's `TraceLine` skin: the 14/20 title, the mono 12 detail with tabular figures, the 16 px leading glyph, the 12 px chevron, the content panel behind a 2 px start rule with children 8 apart, lines 4 apart (`plans/ai-chat/phases/01-trace.md:317-330`). A description is a string child, so it takes the panel's 14/21 `muted-foreground` text (`plans/ai-chat/phases/01-trace.md:326`). The count is the section line's `detail`, so it never shrinks and the words truncate first. `Queue` adds no metric: the cap is measured (section 6), and the capped list's frame paints nothing but the focus ring. No corner radius and no text under 12 px, so `tools/tokens/shape-roles.ts` and `tools/tokens/type-roles.ts` need no entry.

**Inks and markers.** Each item's glyph takes its line's ink from phase 01: pending `subtle-foreground` with `circle`; running `foreground` with `circleDot` while the queue runs, otherwise the done ink with `circleDot`; error `destructiveText(tokens)` (`src/style/destructive-text.ts:5-7`) with `circleX`; completed `muted-foreground` with `circleCheck`. Each state differs by glyph shape, not only by ink. Section lines are at rest: `list` for To do, `listChecks` for Completed.

**Skins.** One look on the three platforms (DECISIONS section 6): no platform ships a to-do queue control. `Queue` composes only `Trace`, `TraceLine`, the kit `ScrollView` and `View`, so it has no skin of its own: `queue.tsx`, `queue.ios.tsx` and `queue.android.tsx` re-export the one component from `queue.shared.tsx`, the form `Icon` uses (`src/atoms/icon/icon.ios.tsx:1-5`). No part is injected and `docs/src/core/platform-skins.ts` is unchanged.

**Materials.** Ink in content (DECISIONS section 8). `Queue` paints no pane, wash or rim in solid or glass; the capped list's frame draws only the focus ring. Manifest role `inherited`.

**Parity.** The hand-off draws no queue. The component is declared in `tools/v4/repository-components.ts` and its detail spec is derived from that declaration (section 8).

## 6. Behaviour

**Placing items.** `Queue` calls phase 01's `statusOf(item)` once per item and keys three tables in `src/molecules/queue/queue.logic.ts` by the result (`"done"` for a miss): `QUEUE_SECTION` (`done` to `"completed"`, every other status to `"todo"`), `QUEUE_MARKS` (`pending: "circle"`, `running: "circleDot"`, `error: "circleX"`, `done: "circleCheck"`) and `QUEUE_WORDS` (`running: "in progress"`, `error: "failed"`, `pending` and `done` empty). `splitQueue(statuses)` returns the two index lists in the items' own order. An item's `TraceLine` gets `icon` from the marks table, `error` and `pending` from the resolved status, `running` only when the resolved status is `running` and `Queue` is `running`, and `description` as its string child.

**Sections.** Each section with at least one item renders as a `TraceLine` in the root `Trace`: `title` its words, `detail` its count, `icon` its glyph, `defaultOpen` true for To do and `defaultCompletedOpen` for Completed, and as content a `Trace` named by its words holding its item lines, keyed by `id` or index. A section with no items is not rendered; with no items at all, `Queue` returns null. A section that empties and later refills mounts again with its default open state.

**Moving items.** When an item's flag clears, it leaves the To do list and mounts in the Completed list. Its line remounts, so an opened description closes. Keys by `id` keep the other items mounted.

**The cap.** With `maxItems` set, each section's list sits in a capped scrollport, in Chat's form:

1. A frame `View` holds a kit `ScrollView` and, as its last child, `frame.innerRing()` from `useFocusFrame` (`src/style/focus-frame.tsx:80`).
2. The `ScrollView` spreads the frame's target, `FOCUS_RESET`, `useScrollFocus("vertical")`'s `tabIndex`, `onLayout` and `onContentSizeChange` (`src/style/use-scroll-focus.ts:9-25`), sets `nestedScrollEnabled`, and takes the section's words as its accessible name.
3. When the section holds more than `maxItems` items, the item at index `maxItems` is wrapped in a `View` whose `onLayout` reports its top edge within the list; the scrollport's `maxHeight` is that offset less the 4 px line gap, so exactly `maxItems` lines show at any text size. Until that layout lands, and when the section holds no more than `maxItems`, there is no cap.
4. The scrollport is a tab stop only while its content overflows, so a short section adds no stop.
5. The scrollport does not follow the item in progress: the reader's scroll position is kept as items change.

**Keyboard.**

| Key | Effect |
|---|---|
| Tab, Shift+Tab | Moves between the section lines, the described items of open sections, and a capped list whose items overflow; plain items are skipped |
| Enter, Space | Opens or folds the focused section or described item |
| Arrow keys, Page Up, Page Down, Home, End | Scroll a focused capped list |

**Focus.** A toggle leaves focus on the line. Closing a section that holds focus is the reader's own action on the section line, so focus is already there.

**Roles and names.**

- The root is a list named `label`. Each section line is a list item and a button with an expanded state, named "words, count" ("To do, 3") by phase 01's composition.
- Each section's inner list is named by the section's words, so a screen reader hears which list an item is in. A capped scrollport takes the same name, as Chat's thread and its list do (`src/organisms/chat/chat.shared.tsx:538`, `:555`).
- A plain item is a static list item; a described item is a button with an expanded state. Its name is the title, then ", in progress" or ", failed" when it has that status; pending and completed items carry no word, since their section says it. `QueueItem.accessibilityLabel` replaces the whole name, which is how an app translates the words. A running item also sets busy.
- Glyphs are hidden. No live region: an item moving is not announced.

**Pointer and touch.** Phase 01's: hover ink on section lines and described items where a pointer hovers; those lines reach 44 on iOS and 48 on Android; plain items stay text height. A capped list scrolls by touch, wheel and trackpad, nested inside the thread's own scroller. No overlay, so no phone presentation.

## 7. Motion

Nothing new animates. The running title is phase 01's treatment (`RunningText`, its numbers in `TRACE_RUNNING` in `src/molecules/trace/trace.motion.ts`, which phase 01 creates); `Queue` only decides which item receives `running`. The chevrons and reveals are phase 01's. An item moving between sections lands at once, with no transition. Reduce Motion follows phase 01. `Queue` holds no timing number, lists no file in `.tuning-harness.json` and owes no card, route or evidence row.

## 8. Work breakdown

Follow `plans/ai-chat/briefs/kit-conventions.md` section 14.2; the steps below name what is specific to this phase.

1. **Logic.** Create `src/molecules/queue/queue.logic.ts`, pure and free of React Native: `type QueueStatus = "done" | "running" | "pending" | "error"` (internal), `QUEUE_SECTION`, `QUEUE_MARKS` and `QUEUE_WORDS` as `Record<QueueStatus, ...>` tables, `splitQueue(statuses: readonly QueueStatus[]): { todo: number[]; completed: number[] }`, and `queueItemLabel(title, status): string`. Lookup tables only, no first-match chain.
2. **Shell.** Create `src/molecules/queue/queue.shared.tsx`: `QueueItem` and `QueueProps` with the JSDoc of section 4, and `export function Queue(props: QueueProps)` with a JSDoc summary ("The to-do list an agent keeps while it works, in a To do section and a Completed section."). It imports `Trace` and `TraceLine` from `../trace/trace.js`, `statusOf` from `../trace/trace.shared.js` (a cross-directory shell import has precedent, `src/molecules/card/card.shared.tsx:10`), `ScrollView`, `View` and `FOCUS_RESET` from `../../style/index.js`, `useScrollFocus` from `../../style/use-scroll-focus.js` and `useFocusFrame` from `../../style/focus-frame.js` (the imports Chat's thread uses, `src/organisms/chat/chat.shared.tsx:3-6`), and `useAnatomyPart`, `AnatomyScope` and `AnatomyPart` from `../../style/anatomy.js`. A local `QueueSection` function renders one section line and its list; a local `CappedList` renders the scrollport of section 6. No skin, no `Platform.OS`.
3. **Entries.** Create `queue.tsx`, `queue.ios.tsx`, `queue.android.tsx`, each `export { Queue } from "./queue.shared.js"; export type { QueueProps, QueueItem } from "./queue.shared.js";` with a header comment saying the one look is shared.
4. **Barrel.** Add `export * from "./queue/queue.js";` to `src/molecules/index.ts` in alphabetical order.
5. **Page.** Create `src/molecules/queue/queue.md` (`plans/ai-chat/briefs/kit-conventions.md` section 10.1). The intro says when to use Queue, Plan or Task, that items move to Completed when their flag clears, that `running` is passed only while the reply streams, and that a long section scrolls under `maxItems`. Usage: the first example of section 4 (two completed, one running, two pending, Completed closed), so the playground and the anatomy specimen start from it. Variants, one fence each: "Descriptions" (the second example of section 4), "Long list" (fourteen pending items and three completed, `maxItems={5}`, `defaultCompletedOpen`), "Stopped" (a running item with `running` off on the `Queue`), "Translated" (`label`, `todoLabel`, `completedLabel` and an item `accessibilityLabel`). Do and Don't: one `Queue` per reply holding the latest list against one per update; the failure in the item's title against an `error` item whose title is unchanged; Queue for a rewritten to-do list against a `Queue` whose items never move (use `Plan`). Examples pass no style, follow `.agents/skills/canvas-example-style`, and name no mobile platform.
6. **Docs registration.** `docs/src/core/data/components.ts`: add `{ slug: "queue", name: "Queue", category: "Molecules", stageAlign: "start" },` directly after the `plan` row, before the `flow-editor` row (`docs/src/core/data/components.ts:11`). `docs/src/data/nav.config.json`: add `{ "slug": "queue", "label": "Queue", "icon": "list-checks" }` directly after the `plan` entry of the "Surfaces & data" group; `list-checks` maps to `listChecks` (`src/atoms/icon/icon.glyphs.ts:1095`, `docs/src/data/nav.ts:9-11`) and is already a nav icon (`docs/src/data/nav.config.json:328`). `docs/src/core/live-scope.ts`: add `Queue` to the kit import and to the scope object, as `FlowEditor` is (`docs/src/core/live-scope.ts:49`, `:221`).
7. **Repository filing.** In `tools/v4/repository-components.ts`, inside the `REPOSITORY_COMPONENTS` literal, directly after the `plan` entry and before `"flow-editor"` (`tools/v4/repository-components.ts:42-50`):

   ```ts
   queue: {
     section: "Surfaces & data",
     after: "plan",
     props: "QueueProps",
     tier: "molecule",
     spec: {
       k: "todoLabel=To do;completedLabel=Completed;running?;defaultCompletedOpen?",
       st: "-|hover|focus",
       an: ["Section", "List", "Item"],
       kb: "queue",
       w: "fill",
     },
   },
   ```

   In `REPOSITORY_KEYBOARD`, directly after the `plan` row and before `"flow-editor"` (`tools/v4/repository-components.ts:53-55`), since a `kb` key with no table throws (`tools/v4/derive-detail-specs.ts:308`):

   ```ts
   queue: [
     ["Tab · Shift+Tab", "Moves between the section lines, the described items of open sections, and a capped list whose items overflow; plain items are skipped"],
     ["Enter · Space", "Opens or folds the focused section or item"],
     ["Arrow keys · Page Up · Page Down · Home · End", "Scroll a focused capped list"],
   ],
   ```

   The playground takes `items` from the Usage example (`docs/src/ui/detail/detail-page.tsx:124`, `docs/src/ui/detail/frame.tsx:112`). `bun run v4:specs`.
8. **Showcase card.** In `REPOSITORY_CARDS`, in the `c-agent-trace` card phase 01 created, append `"queue"` to `links` after `"plan"` and `"Queue"` to `groupNames` after `"Plan"`. A two-section queue does not fit in a line or two of the card's one-run scene, so the scene in `docs/src/sections/data.tsx` is left alone (DECISIONS section 9). `bun tools/v4/derive-showcase.ts`.
9. **Generate.** `bun run docs:gen`.
10. **Platform references.** Add beside the chat row of `PLATFORM-REFERENCES.md`: `| queue | Shared | Built | (none: iOS has no control for an agent's to-do list; Reminders' list is an app, not a control) | (none: Material 3 has no to-do or task-queue component; a list with leading icons is an app composition) | [queue (Web)](https://www.shadcn.io/ui/queue) (shadcn.io Queue: an agent's to-do list in To do and Completed sections, items moving when done) |`. No three-up registration: the three entries are the one component and no part is injected, so `bun run --cwd docs check:skins` stays clean.
11. **Public API.** `tools/api/manifest.ts`, in the form of the FlowEditor rows (`tools/api/manifest.ts:310-311`): `Queue: { kind: "component", docs: "components/queue" }`, `QueueProps: { kind: "type", docs: "components/queue" }`, `QueueItem: { kind: "type", docs: "components/queue" }`. `bun run check:api --write-snapshot`, then `bun run check:api`.
12. **Materials.** `tools/materials/manifest.ts`, one entry in the form of `Divider` (`tools/materials/manifest.ts:25`): `{"name": "Queue", "tier": "molecules", "family": "queue", "docsRoute": "components/queue", "roles": ["inherited"], "target": "I two section lines and their item lines, ink in content; the lines are TraceLine's; a capped list's frame draws only its focus ring.", "unpaintedVariants": "No pane, wash or rim in any status; sections open or folded; capped or not.", "verification": ["inherited-composition", "semantic-state"]}`. `bun run check:materials`.
13. **Interactions.** `tools/interactions/registry.ts`: add `"queue"` to `inventory` (`tools/interactions/registry.ts:3-5`) and two `evidence` rows in the form of `flow-editor-editing` (`tools/interactions/registry.ts:17`): `{ id: "queue-sections", components: ["queue"], layer: "unit-web", file: "test/queue.test.tsx", test: "a queue places each item in To do or Completed by its status, counts both, and hides an empty section" }` and `{ id: "queue-cap", components: ["queue"], layer: "unit-web", file: "test/queue.test.tsx", test: "a capped section scrolls past its limit and is a tab stop only while it overflows" }`. `e2e/support/state-recipes.ts`: a `queue` entry with one focus recipe in Chat's form (`e2e/support/state-recipes.ts:2439`): `focus: focus("longlist", byLabel("To do", { in: "List" }), { how: "Tab onto the Long list example's To do list, a keyboard stop where its items overflow the cap" })`. The scrollport's `useScrollFocus` is a tab-stop signal the reader follows (`tools/audit/interaction-signals.ts:56`), so a `static` entry would not hold; hover and press on the lines are TraceLine's, which the reader leaves to Trace's directory (`tools/audit/interaction-signals.ts:73-78`). `Queue` does not import `useHover`, so `tools/audit/state-recipes.test.ts:152` is unchanged. `bun run check:interactions`, `bun test ./tools/audit/state-recipes.test.ts`.
14. **Audit plan.** `tools/audit/plan-specifics.ts` (`tools/audit/plan-specifics.ts:166`): `{ slug: "queue", families: ["data-display"], native: "shared", specifics: ["items split into To do and Completed by status, in the agent's order", "section lines count their items and hide when empty", "an in-progress item looks running only while the queue runs; its name says in progress", "a capped section scrolls inside its limit and is a tab stop only while it overflows"] }`.
15. **Axes.** None: the status chain is phase 01's `statusOf`, and `Queue` uses tables. If `tools/axes/resolver-sites.ts` reports a site, list it in `tools/axes/not-axes.ts` with the reason.
16. **Tests.** Section 10.
17. **Generated references.** `bun run agent-docs:gen`.
18. **Size.** Build and measure the three bundles before and after against `JS_MAX_GZIP` (`scripts/check-size.ts:153`); raise it in the same commit, with the measured figures in the file's own comment form, only if the kit crosses it.
19. **Changeset.** Create `.changeset/queue.md`, `"@nannier/canvas": minor`: "Add Queue, a new public molecule: the to-do list an agent keeps while it works, in a To do section and a Completed section. Items move to Completed when done; section lines count their items and hide when empty; the item in progress says so in its accessible name and looks running only while the queue runs; a long section scrolls inside maxItems. Minor justification: a new public component (Queue) with its types (QueueProps, QueueItem), one of the assistant conversation components."
20. **Verify** (section 10) and commit with the repository's author identity.

## 9. Chat integration

A queue reaches a thread as a row with phase 08's `body` slot (DECISIONS section 4.7). The app renders the latest finished list once, in the reply that wrote it:

```tsx
const messages: ChatMessageData[] = [
  { id: "u1", role: "user", content: "Tidy up the docs site." },
  { id: "todos", role: "assistant", content: "", body: (
    <Queue running={streaming} maxItems={6} items={todos.map((todo) => ({
      id: todo.id,
      title: todo.content,
      running: todo.status === "in_progress",
      pending: todo.status === "pending",
    }))} />
  ) },
];
```

The row's content column stretches (86 percent of the thread in the default layout, the reading column less 4 px in `assistant`, the full width in `terminal`; phase 08, section 5), so the FILL queue spans that column. The capped list scrolls inside the thread's own scroller (`nestedScrollEnabled`). Keep the row's id fixed and keep each item's `id`, so the sections and the reader's open choices survive each new list. Nothing in Chat changes in this phase.

## 10. Tests and verification

**`test/queue.test.tsx`** (web entry, inside `ThemeProvider`, state read through `aria-*`):

- Sections, titled exactly "a queue places each item in To do or Completed by its status, counts both, and hides an empty section": the first example gives a "To do, 3" line and a "Completed, 2" line, To do open and Completed folded; an error item sits in To do; clearing an item's flag moves it to Completed and both counts change; with every item completed the To do line is gone; with no items nothing renders; `defaultCompletedOpen` opens Completed; `todoLabel` and `completedLabel` replace the words and name the inner lists.
- Items: a plain item is a static list item with no tab index; a described item is a button with `aria-expanded` whose open state shows the description; names end ", in progress" and ", failed" for those statuses and carry no word otherwise; `accessibilityLabel` replaces a name.
- Running gate: with `running` on the `Queue`, the in-progress item sets `aria-busy`; with it off it does not and keeps its `circleDot` glyph.
- Cap, titled exactly "a capped section scrolls past its limit and is a tab stop only while it overflows": with `maxItems={3}` and five items, the list's scrollport caps at the measured offset of the fourth item and takes `tabIndex` 0 once its content overflows (layout events fired by hand, as `test/scroll-focus.test.tsx` does); with three items it takes `tabIndex` -1 and no cap.
- Materials: the tree under `<ThemeProvider glass>` equals the solid tree.

**`test/queue-logic.test.ts`**: `splitQueue` keeps order within each section and places each status; `queueItemLabel` over the four statuses.

**Existing suites to extend.** `test/skins-smoke.test.tsx`: one row in the form of Collapsible's (`test/skins-smoke.test.tsx:216`), `{ name: "Queue", dir: "molecules/queue", file: "queue", props: { items: [{ title: "Read the sources" }, { title: "Add the prop", running: true }] } }`. `test/anatomy-parts-data.test.tsx`: the Usage queue registers `["Item", "List", "Section"]` (the Collapsible case at `test/anatomy-parts-data.test.tsx:24-25` is the model).

**Focused commands.**

```bash
bun test ./test/queue.test.tsx ./test/queue-logic.test.ts ./test/skins-smoke.test.tsx ./test/anatomy-parts-data.test.tsx
bun test ./test/design-rules-shells.test.ts ./test/design-rules-source.test.ts ./test/design-rules-type-floors.test.ts ./test/axes.test.ts
bun test ./test/touch-target-coverage.test.ts ./test/platform-references.test.ts ./test/native-roles.test.ts
bun test ./test/docs-showcase.test.ts ./test/docs-library.test.ts ./test/detail-presentation.test.ts ./test/detail-specs.test.ts ./test/docs-platform-content.test.ts
bun test ./tools/audit/state-recipes.test.ts ./tools/audit/checklists.test.ts ./tools/docgen/doc-structure.test.ts
bun run check:api && bun run check:materials && bun run check:interactions && bun run v4:specs:check
bun run check:docs-components
bun run --cwd docs check:skins && bun run --cwd docs check:nav
bun run typecheck
```

Once per phase: `bun run docs:gen:check`, `bun run agent-docs:gen:check`, `bun run --cwd docs typecheck`, the build, `check-size`, and the state-recipe capture for `queue` on the web.

**By eye.** `/components/queue` and the `c-agent-trace` card's link to it: web, iOS and Android; light and dark; solid and glass (identical); 390 and 1440 wide. The four glyphs distinguishable without colour; the running item pulsing and stopping when `running` turns off; an item moving to Completed and both counts updating; the Long list example showing exactly five lines at the default text size and at the largest system font size, scrolling by wheel, trackpad and touch inside the docs page's scroller, with its focus ring inside the frame when tabbed to; a right-to-left run.

The report ends with the Preview block for `components/queue`.

## 11. Acceptance criteria

- [ ] `Queue`, `QueueProps` and `QueueItem` are exported from `@nannier/canvas`; `queue.logic.ts` exports nothing public.
- [ ] `Queue` renders through `Trace` and `TraceLine`, resolves items with phase 01's `statusOf`, and repaints no status line.
- [ ] Item status precedence `error`, `running`, `pending`; none is completed; no string enum, no style beyond `LayoutStyle`.
- [ ] Pending, running and error items sit in To do and completed items in Completed, each in the agent's order; each section line counts its items; an empty section is hidden and an empty queue renders nothing.
- [ ] An in-progress item looks running and reports busy only while `Queue` is `running`; its name ends ", in progress", a failed one's ", failed", unless `accessibilityLabel` replaces it.
- [ ] A described item toggles its description; a plain item takes no focus.
- [ ] With `maxItems`, a longer section shows exactly that many lines and scrolls the rest, and its scrollport is a tab stop with a focus ring only while it overflows.
- [ ] One look on the web, iOS and Android; `PLATFORM-REFERENCES.md` has the `Shared` row; no material node in solid or glass.
- [ ] `components/queue` renders with its playground, anatomy, states and keyboard table; `queue` is declared after `plan` and before `flow-editor` in `REPOSITORY_COMPONENTS`, `REPOSITORY_KEYBOARD` and `ENTRIES`; `c-agent-trace` links `queue`.
- [ ] API, materials, interactions, state recipes and audit plan registries each have their entry and their check passes.
- [ ] The focused commands of section 10 pass; the changeset is a minor naming only `@nannier/canvas`.

## 12. Risks and open questions

1. **`maxItems` instead of a pixel height.** shadcn.io caps at 192 px; `Dropdown` takes `maxHeight?: number` (`src/atoms/dropdown/dropdown.shared.tsx:88`). Decided: a count, because a pixel cap shows a different number of lines at each text size and on each platform, while a count is what the reader sees. The cost is one measured wrapper around one item; the first frame of a long section is uncapped until that layout lands, which can jump once. If the owner prefers a pixel cap for parity with `Dropdown`, the prop becomes `maxHeight` and the wrapper goes.
2. **The measuring wrapper sits between a list and its item.** On the web the wrapper is a `div` with no role between the inner list and one list item. Not verified: that VoiceOver and NVDA still count that item as part of the list. If one does not, give the wrapper the item role and let the `TraceLine` inside drop it, which needs a phase 01 hook for a line to skip its list role.
3. **No controlled section state.** shadcn.io holds section state in the section. Decided: uncontrolled, with `defaultCompletedOpen` for the one choice its rules name. A controlled pair per section would be four props for a choice no rule asks the app to hold. If an app needs it, it adds `todoOpen`, `completedOpen` and their callbacks later, backward-compatibly.
4. **`error` is added.** shadcn.io's queue has three statuses. Decided: `error` is part of the family's shared status vocabulary (DECISIONS 3.3); a failed item stays in To do, because it is not done.
5. **Counts as `detail`, not in the title.** shadcn.io writes "2 to do". Decided: the words and the count are separate (`title`, `detail`), so the count never truncates and the words translate without a number format; the name reads "To do, 2".
6. **Item state is reset when it moves.** A described item opened in To do mounts closed in Completed. This matches the facts (the item is a new row in another list) and is noted on `id`.
7. **No per-item actions.** AI Elements has item actions; shadcn.io's Queue has none, and an action cannot sit on a line that is a button. An app that needs them builds its list from `TraceLine` and kit `Button`s.
8. **No to-do list glyph.** The kit has no `listTodo`; To do uses `list`. Adding a glyph is not this phase's job.
9. **The card scene is left alone.** Two sections would turn the one-run scene into a gallery. If the owner wants a queue in the scene, it replaces a line rather than adding one.
10. **To do always starts open, and an empty section is always hidden.** Both are always on with no off word (DECISIONS 3.4 asks a phase to name such a behaviour). The facts recommend `defaultOpen` on To do and hiding an empty section, and no rule asks the app to start To do closed. If one does, the off word is a later boolean (`todoClosed`), added backward-compatibly.
11. **No `maxItems` knob.** The knob DSL has a number knob (`name#min..max=value`, `tools/v4/derive-detail-specs.ts:176`), but it always passes its value (`docs/src/ui/detail/knobs.ts:116-117`), so a `maxItems` knob would cap every playground render. The Long list variant shows the cap instead.
12. **Not verified.** What the `in` option of `byLabel` must name for this component's recipe (Chat uses `"Thread"`, `e2e/support/state-recipes.ts:414-417` passes it through as the control's part); that the anatomy specimen registers the three parts from the Usage example; the size added; that `plan` exists in each registry when this lands (phase 15 adds it, and phases land in number order).
