# Phase 14: Task → `Task`

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/task |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/task.md` |
| Kind | New kit component |
| Canvas exports | `Task`, types `TaskProps`, `TaskItem` |
| Tier and directory | molecule, `src/molecules/task/` |
| Docs page | `components/task`, new |
| Depends on | 01 (renders through `Trace` and `TraceLine`, and drives its line with the kit-internal `useLiveDisclosure`) |
| Unblocks | none |
| Size | S: one skin-less component over phase 01's line, one docs page, the registry entries |
| New capability needed | none |

## 1. What the shadcn component does

Task shows one piece of an agent's work as a single line, such as "Finding the project files", that opens onto the steps the agent has taken for it so far. Use Task when the agent finds each step only after the previous one: the list grows as it works and nothing is listed ahead. Use Plan (phase 15) when the steps are fixed before the work starts and progress is counted against them, Queue (phase 16) when the agent keeps a to-do list it rewrites and the reader cares about what is left, and `ToolCall` (phase 10) for a single call.

**Parts.** The task line (a disclosure trigger named by its title, with a leading glyph and a chevron), the task's content (an inner list of step lines), a step line (glyph and title, optionally a link). shadcn.io writes it as a pattern: a `Trace` holding one or more collapsible tasks, each with an inner `Trace` of steps.

**States.** Task running (present tense, opens by itself), task done (past tense, folds by itself), task failed ("Failed to ...", destructive ink), step failed (its own line destructive), open or closed.

**Behaviour rules.**

- The task's status follows its steps: any running step makes it running, any failed step makes it failed, all done makes it done. The app computes this and passes it; the component derives nothing.
- A running task is open and a finished task folds, until the reader toggles it; then the reader's choice wins. shadcn.io holds this in app state (`open ?? running`); the open state is the app's there.
- A failed task is shown with its failing step visible (shadcn.io: `defaultOpen` on the failed task). The app chooses this there.
- A closed task's steps stay mounted and hidden, so state inside them is kept. The component owns this.
- The tasks of one reply share one list; a reply may hold several tasks. The app composes this.
- Steps are never pending: a step exists only once taken. The app's data guarantees this.
- A step that has somewhere to go (a file it opened) is a link and follows it on Enter. The app owns the destination.
- Streaming: each task is one data part with its own id, sent whole each time and replaced in place. The app owns the transport and the replacement.
- No live region: new steps are not announced.

**Keyboard and accessibility.** The task line is a button with an expanded state, named by its title; Enter or Space toggles it. Tab moves to the next task line or to a linked step inside an open task; plain steps take no focus. Glyphs are hidden from assistive technology. The shimmer and the destructive ink are visual only, so the title carries the state in its tense ("Updating", "Updated", "Failed to update").

**Data.** A task data part `{ type: "data-task", id, data: { title, steps } }`; a step is a label with an optional link target and a status of running, error or done.

**Unverified**

- The step's field names; the page gives only a label, an optional link and a status.
- The demo's replay timings.

## 2. What Canvas has today

- **The line it is built on.** Phase 01 adds `TraceLine`, a line that is static text, a disclosure over `children`, a link (`href`, `external`) or a press target, with `running`, `error` and `pending`, `icon`, `detail`, and controlled or uncontrolled `open` (`plans/ai-chat/phases/01-trace.md:200-245`). Its disclosure rule lives in the kit-internal `useLiveDisclosure`: shown open is the reader's choice once made, otherwise `(live && running) || defaultOpen` (`plans/ai-chat/phases/01-trace.md:355-362`). Closed content mounts at the first open and stays mounted (`plans/ai-chat/phases/01-trace.md:364`). `Trace` is the list and makes each `TraceLine` inside it a list item through a context (`plans/ai-chat/phases/01-trace.md:389`).
- **The nearest shipped part.** Chat folds consecutive activity into `ActivityGroup`, one summary line over nested `ActivityRow`s (`src/organisms/chat/chat.shared.tsx:434-447`). Its open state is a local `useState` (`src/organisms/chat/chat.shared.tsx:418`, `:436`), it has no status, no glyph and no link, and its body mounts only while open (`src/organisms/chat/chat.shared.tsx:427`). Phase 08 moves it onto `TraceLine`.
- **Why this is not an extension of a list component.**
  - `Steps` derives every step's state from one `current` index: earlier is completed, equal is current, later is upcoming (`src/organisms/steps/steps.shared.tsx:93-97`). Task has no position and no future steps, and a step can fail out of order. `Steps` draws numbered or checked circles joined by connectors (`src/organisms/steps/steps.shared.tsx:13-14`) and has no disclosure.
  - `Feed` takes `items` with an actor, an action, a time and a glyph (`src/molecules/feeds/feeds.shared.tsx:63-99`), reports a press only as an index (`src/molecules/feeds/feeds.shared.tsx:112`), has no per-item status or link, and its framed look is a content pane (`src/molecules/feeds/feeds.shared.tsx:395`). A task is ink in content with no card.
  - `StackedList` rows require a `detail` second line (`src/molecules/stacked-lists/stacked-lists.shared.tsx:84`), report a press as an index (`src/molecules/stacked-lists/stacked-lists.shared.tsx:148`) and frame as a content pane (`src/molecules/stacked-lists/stacked-lists.shared.tsx:565`).
  - `Accordion` wraps each `activity` row in a `Card` (`src/molecules/accordion/accordion.activity.tsx:14`), unmounts a closed panel (`src/molecules/accordion/accordion.activity.tsx:19`), keys open state by item `value` (`src/molecules/accordion/accordion.shared.tsx:142`) and has no status and no live opening.
  - None of the four can host phase 01's line, which is the family's one status line (DECISIONS section 4.1). Task is a thin component over it.

**Missing.** A typed component for one task over its steps that opens while it runs and stays open when it fails, without the app holding the reader's choice.

## 3. Conversion decisions

**Parts and props**

| shadcn.io | Canvas |
|---|---|
| Task (pattern, no props) | `Task`, one component per task |
| Outer `Trace` holding several tasks | the app's `<Trace label>` around several `Task`s; each `Task` is then a list item |
| `TraceCollapsible` | the `Task` itself: its line is a `TraceLine` with the steps as content |
| `open` | `open` |
| `defaultOpen` | `defaultOpen` |
| `onOpenChange(open)` | `onOpenChange(open)` |
| `TraceCollapsibleTrigger` (the task line as a button named by its title) | the task line, phase 01's expandable kind |
| `TraceLine` `status` running, error, none | `running`, `error` on `Task` and on each `TaskItem`; none is done |
| `TraceIcon` (step glyphs) | `icon?: IconName` on `TaskItem` |
| `TraceIcon` (task line spinner, check, alert by status) | `icon?: IconName` on `Task`, the app's glyph, kept in every status; the ink carries the status (phase 01, section 12 item 4) |
| `TraceTitle` | `title` on `Task` and on `TaskItem` |
| `TraceCollapsibleContent` | the line's content: an inner `Trace` of the steps, built by `Task` |
| Link around a step `TraceLine` | `href`, `external`, `onPress` on `TaskItem` |
| AI Elements `Task`, `TaskTrigger` | `Task` with `title` |
| AI Elements `TaskContent` | the content `Task` builds from `steps` |
| AI Elements `TaskItem` | `TaskItem` |
| AI Elements `TaskItemFile` | a `TaskItem` with `icon="fileText"` and `href` or `onPress` |

**States**

| shadcn.io | Canvas |
|---|---|
| Task running, opens automatically | `running` on `Task`; the line opens while it runs (section 6) |
| Task done, closes automatically unless the reader chose | no flag; the line folds when `running` turns off, unless the reader toggled |
| Task error, opened with `defaultOpen` | `error` on `Task`; the line opens by itself while it is failed, unless the reader toggled (section 6) |
| Step error | `error` on the `TaskItem` |
| Open or closed | the line's open state |
| (none) | `disabled` on `Task`: the reader cannot toggle the task; the follow rule still opens and folds it (phase 01's rule for a disabled line) |

**Behaviour, keyboard and accessibility**

| shadcn.io rule | Canvas |
|---|---|
| Task status derives from its steps; the app computes it | the same: `running` and `error` are the app's, `Task` reads nothing from `steps` to set them |
| Open while running, fold when done, the reader's choice wins; held in app state | built in: `Task` drives its line with `useLiveDisclosure`, so the app passes only `running` and `error`. An app with its own rule passes `open` |
| Failed task opened with `defaultOpen` | built in: a failed task opens by itself; `defaultOpen` stays for any other start state |
| Closed steps stay mounted | phase 01: content mounts at the first open and stays mounted |
| One `Trace` per reply, several tasks | docs guidance and a Do and Don't pair |
| Data part per task, replaced in place by id | the app keys each `Task` by its id and re-renders it; the component draws what it is given |
| Pending steps never exist | `TaskItem` has no `pending` field |
| Linked steps follow their link on Enter | a `TaskItem` with `href` is phase 01's link kind |
| No live region | the same |
| Task line is a button with an expanded state, named by its title | phase 01's expandable line |
| Tab to the next task line or a linked step in an open task; plain steps not focusable | phase 01's tab order; plain steps are static lines |
| Enter or Space toggles | the same |
| Spinner, check and alert hidden; state in the title's tense | glyphs hidden (phase 01); state in the words; `running` also sets busy |

**Browser-only mechanisms, composed parts and dependencies**

| shadcn.io | Canvas |
|---|---|
| CSS shimmer | phase 01's running treatment, an opacity loop on one shared channel |
| Anchor around a step, hover styling | phase 01's link kind: a real anchor on the web, `Linking.openURL` for `external`, hover ink where a pointer hovers |
| `sr-only` text | the accessible name; `TaskItem.accessibilityLabel` replaces a step's composed name |
| CSS collapse animation | phase 01: `LayoutAnimation` on the reader's toggle on iOS and Android, an immediate change on the web; a live open or fold lands at once |
| Tab order from the DOM | the kit `Pressable` on interactive lines; static lines are `View`s |
| Composed from Trace | `Trace`, `TraceLine` |
| Composed from Collapsible | the line's own disclosure (phase 01 explains why not the kit `Collapsible`) |
| Composed from Button | not composed: the line is the button |
| Composed from Message, Bubble, Message Scroller | not composed: a task reaches a thread as a `body` row (section 9) |
| lucide-react icons (demo) | kit glyphs by `IconName`: `search` (`src/atoms/icon/icon.glyphs.ts:1576`), `fileText` (`src/atoms/icon/icon.glyphs.ts:760`) |
| Base UI collapsible via Trace | phase 01's line |
| Router link rendering an anchor (example) | `href` with `onPress`; the handler calls `event.preventDefault()` to route in the app (DECISIONS 3.11) |
| AI SDK `createUIMessageStream` data parts (example) | dropped from the kit: the app owns its transport; the docs show the mapping in prose |
| Status mapping table running, error, none | the two booleans, none is done |

**Names.** `Task` is fixed by DECISIONS section 2. The step type is `TaskItem`, the kit's suffix for a row the app passes (DECISIONS 3.12), and shadcn.io's AI Elements name for the same part. `Step` is taken by `Steps` (`src/organisms/steps/steps.shared.tsx:24`). The prop is `steps`, the word `Steps` uses for the array (`src/organisms/steps/steps.shared.tsx:37`).

**One component per task.** A reply can hold several tasks, and shadcn.io puts them in one list. So `Task` is one task, whose root is a `TraceLine`; the app wraps several in `<Trace label="...">`, where each becomes a list item through phase 01's context. A `tasks` array prop was rejected: it would need open state keyed by task id, which `useLiveDisclosure` does not hold, and a single task would need an array of one.

**State.** The app owns the task's and each step's status, the titles in the right tense, the steps array and what a link does. The component owns the open state when uncontrolled, the reader's choice, and the rule that opens a running or failed task. It derives no status (DECISIONS 3.9).

## 4. Canvas API

```ts
import type { GestureResponderEvent } from "react-native";
import type { IconName } from "../../atoms/icon/icon.glyphs.js";
import type { LayoutStyle } from "../../style/index.js";

/** One step the agent took for a task. Steps exist only once taken, so a step is never pending. */
export interface TaskItem {
  /** Stable identity, used as the row's key. Falls back to the index, which is safe while steps only append. */
  id?: string | number;
  /** The step in the past tense, or the present while it runs: "Read app/page.tsx". One line. */
  title: string;
  /** A short trailing value: a count, a duration, a diff stat. */
  detail?: string | number;
  /** The leading kit glyph, inked by the step's status. */
  icon?: IconName;
  /** The step is in progress: its title takes the running treatment and reports busy. */
  running?: boolean;
  /** The step failed: its line takes the destructive ink. Say so in `title`. */
  error?: boolean;
  /** Where the step links, for example the file it opened. A real anchor on the web. */
  href?: string;
  /** With `href`: open in the system browser on every platform. */
  external?: boolean;
  /** Press handler. Alone it makes the step a button; with `href` it receives the link's press first. */
  onPress?: (event: GestureResponderEvent) => void;
  /** Replaces the step's composed accessible name. */
  accessibilityLabel?: string;
}

/**
 * One task of an agent's work: a line that opens onto the steps taken for it so far.
 * FILL: it spans the parent it is given. Several tasks of one reply go in one `Trace`.
 */
export interface TaskProps {
  /** The task, in the present tense while it runs and the past once done: "Updating the page metadata". */
  title: string;
  /** A short trailing value on the task line, for example "3 files". */
  detail?: string | number;
  /** The task line's leading kit glyph, kept in every status. */
  icon?: IconName;
  /** The steps taken so far, in order. With none, the task is a plain line. */
  steps?: readonly TaskItem[];

  // Status (precedence: error, then running; none is done).
  /** The task is in progress: its title takes the running treatment, it reports busy, and it opens. */
  running?: boolean;
  /** The task failed: its line takes the destructive ink and it opens onto its steps. */
  error?: boolean;

  // Disclosure.
  /** Controlled open state. When passed, the task no longer opens or folds by itself. */
  open?: boolean;
  /** Initial open state when uncontrolled, for a task that is neither running nor failed. @default false */
  defaultOpen?: boolean;
  /** Called with the reader's choice when they open or fold the task. */
  onOpenChange?: (open: boolean) => void;
  /** The reader cannot open or fold the task: its line ignores presses and is skipped by Tab. The follow rule still opens and folds it. */
  disabled?: boolean;

  /** Replaces the task line's composed accessible name (title, then detail). */
  accessibilityLabel?: string;
  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width. */
  style?: LayoutStyle;
}
```

**Axes.** Status on `Task` and on `TaskItem`: `error`, then `running`; none is done. Each is resolved by phase 01's `TraceLine` (its `statusOf`); `Task` adds no resolver. `Task` and `TaskItem` take no `pending`: a task is listed only once the agent has started it, and a step only once taken (section 12). Kind of a step follows phase 01: `href` makes a link, otherwise `onPress` a button, otherwise static text; a step has no content, so it is never expandable.

**State.** `open` controlled, `defaultOpen` uncontrolled, `onOpenChange(open)` in both. Uncontrolled, the task opens while `running` or `error` is set and folds when both are off, until the reader's first toggle, which wins from then on. This follow rule is always on; an app that wants another rule passes `open` (section 12). `disabled` blocks the reader's toggle and leaves the follow rule on, forwarded to the root `TraceLine`.

**Sizing.** FILL, through the root `TraceLine` (phase 01: FILL at its root, the row hugging its words). No measure axis.

**Examples.**

```tsx
<Task
  icon="search"
  running
  title="Finding the project files"
  steps={[
    { icon: "search", title: "Searched for \"metadata\"", detail: "12 results" },
    { icon: "fileText", title: "Read app/layout.tsx", href: "https://github.com/acme/site/blob/main/app/layout.tsx", external: true },
    { icon: "fileText", running: true, title: "Reading app/page.tsx" },
  ]}
/>
```

```tsx
<Trace label="Agent tasks">
  <Task icon="search" title="Found the project files" detail="3 files" steps={found} />
  <Task icon="fileText" error title="Failed to update the page metadata" steps={[
    { icon: "fileText", title: "Read app/page.tsx" },
    { icon: "fileText", error: true, title: "Failed to edit app/page.tsx" },
  ]} />
</Trace>
```

```tsx
<Task title={task.done ? "Updated the page metadata" : "Updating the page metadata"}
  running={!task.done} open={open} onOpenChange={setOpen} steps={task.steps} />
```

## 5. Anatomy and look

**Anatomy parts.** The task line registers phase 01's six parts, because `Task` renders no `AnatomyScope` of its own: `Line`, `Leading`, `Title`, `Detail`, `Indicator`, `Content`. `Task` adds `Step`: it takes `useAnatomyPart("Step")` (`src/style/anatomy.tsx:90`) and wraps its first step's line in `<AnatomyPart part={stepPart}>` (`src/style/anatomy.tsx:114`), which measures below the line's own scope. The step lines register nothing: they sit inside the task line's `AnatomyScope`, which closes the registry (`src/style/anatomy.tsx:99-102`).

**Metrics.** `Task` sets none. Every metric is phase 01's `TraceLine` skin: the 14/20 title, the mono 12 detail, the 16 px leading glyph, the 12 px chevron, the content panel 4 below the row behind a 2 px start rule in `border` with `paddingStart` 12 and `marginStart` 8, lines 4 apart (`plans/ai-chat/phases/01-trace.md:317-330`). The steps are an inner `Trace` in that panel, so each nesting level adds phase 01's 22 px start inset. No corner radius and no text under 12 px, so `tools/tokens/shape-roles.ts` and `tools/tokens/type-roles.ts` need no entry.

**Inks.** Phase 01's: a running title in `foreground`, a done title in `muted-foreground`, an error line in `destructiveText(tokens)` (`src/style/destructive-text.ts:5-7`). The glyph takes the title's ink.

**Skins.** One look on the three platforms (DECISIONS section 6): no platform ships a control for a task line. `Task` has no skin of its own and composes only `Trace` and `TraceLine`, which are the web build everywhere (both phase 01 skins alias the web skin), so the three entries re-export the shared component, the form `Icon` uses (`src/atoms/icon/icon.ios.tsx:1-5`). No part is injected; `docs/src/core/platform-skins.ts` is unchanged. Each platform's own face comes from the kit `Text` inside the line.

**Materials.** Ink in content (DECISIONS section 8). `Task` paints no pane, wash or rim in solid or glass; the tree is identical in both. Manifest role `inherited`.

**Parity.** The hand-off draws no task. The component is declared in `tools/v4/repository-components.ts` and its detail spec is derived from that declaration (section 8).

## 6. Behaviour

**Disclosure.** `Task` calls `useLiveDisclosure({ open, defaultOpen, onOpenChange, live: true, running: running || error })` and passes the result to its line as `open` and `onOpenChange`, so the line is always controlled by `Task`. By phase 01's rules (`plans/ai-chat/phases/01-trace.md:355-362`):

1. Before the reader toggles, the task is open while it runs or has failed, and otherwise shows `defaultOpen`.
2. A task that ends in `error` stays open and shows the failing step. A task that ends done folds.
3. The reader's first toggle sets the choice, which wins for as long as the task stays mounted, across later runs.
4. `onOpenChange` reports the reader's toggles only, never an open or fold the status causes.
5. With `open` passed, the task shows `open` and the follow rule is off.
6. `disabled` blocks the reader's toggle; the follow rule still opens and folds the task (`plans/ai-chat/phases/01-trace.md:362`).

The line's own `running` and `error` are `Task`'s, so the running treatment and the busy state are the task line's alone; the `running || error` above only drives the open state.

**Steps.** `Task` renders the steps as `<Trace>` inside its line only when `steps` is non-empty, so a task with no steps yet is a static line (phase 01: empty content is static, `plans/ai-chat/phases/01-trace.md:353`) and becomes expandable when its first step arrives. Each step is a `TraceLine` with the item's `title`, `detail`, `icon`, `running`, `error`, `href`, `external`, `onPress` and `accessibilityLabel`, keyed by `id` or its index. A step has no content.

**Streaming.** The app sends the whole task on each update and re-renders the same `Task` under a stable key. A title that moves from "Updating" to "Updated", a step added at the end, and `running` turning off are prop changes on mounted lines; the reader's choice survives them. Content mounts at the first open and stays mounted after a fold.

**Keyboard.** Phase 01's map (`plans/ai-chat/phases/01-trace.md:377-383`), restated for this component:

| Key | Effect |
|---|---|
| Tab, Shift+Tab | Moves to the next or previous task line, and into an open task's linked or pressable steps. Plain steps, closed steps and a disabled task line are skipped |
| Enter, Space | Opens or folds the task; presses a pressable step |
| Enter | Follows a linked step |

**Focus.** A toggle leaves focus on the task line. A fold the status causes reaches the line as a change of its controlled `open`; phase 01's line moves focus from the panel to the row in the effect that hides the panel, which runs for a change of the controlled `open` as for the reader's toggle (`plans/ai-chat/phases/01-trace.md:385`), and `Task` relies on that move.

**Roles and names.** Inside a `Trace`, the task line is a list item (phase 01). The task line is a button with an expanded state, named "title, detail"; `accessibilityLabel` replaces that. The steps form a list; each step is a list item, a link or a button by its kind, named by its title and detail or its `accessibilityLabel`. `running` sets busy on the task line and on a running step; `disabled` sets the disabled state on the task line both ways (phase 01). No live region: an app that must announce progress announces it itself.

**Pointer and touch.** Phase 01's: hover ink where a pointer hovers; interactive lines reach 44 on iOS and 48 on Android, static steps stay text height. No overlay, so no phone presentation.

## 7. Motion

Nothing new animates. The running title is phase 01's treatment (`RunningText`, its numbers in `TRACE_RUNNING` in `src/molecules/trace/trace.motion.ts`, which phase 01 creates), the chevron rotates through phase 01's indicator, the reader's toggle eases through `LayoutAnimation` on iOS and Android, and an open or fold the status causes lands at once (`plans/ai-chat/phases/01-trace.md:421-427`). Reduce Motion follows phase 01: the title holds at full ink and the reveal lands at once. `Task` holds no number, so it lists no file in `.tuning-harness.json` and owes no card, route or evidence row.

## 8. Work breakdown

Follow `plans/ai-chat/briefs/kit-conventions.md` section 14.2; the steps below name what is specific to this phase.

1. **Shell.** Create `src/molecules/task/task.shared.tsx`: `TaskItem` and `TaskProps` with the JSDoc of section 4, and `export function Task(props: TaskProps)` with a JSDoc summary ("One task of an agent's work: a line that opens onto the steps taken for it so far."). It imports `Trace` and `TraceLine` from `../trace/trace.js` (the web entry, which is the one build on every platform), `useLiveDisclosure` from `../../style/index.js`, and `useAnatomyPart` and `AnatomyPart` from `../../style/anatomy.js`. It renders the root `TraceLine` with `title`, `detail`, `icon`, `running`, `error`, `disabled`, `accessibilityLabel`, `testID`, `style`, the disclosure of section 6, and, when `steps` is non-empty, `<Trace>` of step lines as its children, the first wrapped in `<AnatomyPart part={stepPart}>`. No skin, no `Platform.OS`, no first-match chain.
2. **Entries.** Create `task.tsx`, `task.ios.tsx` and `task.android.tsx`, each `export { Task } from "./task.shared.js";` and `export type { TaskProps, TaskItem } from "./task.shared.js";`, with a one-line comment saying the task is the web look on every platform, in the form of `src/atoms/icon/icon.tsx:1-4`.
3. **Barrel.** Add `export * from "./task/task.js";` to `src/molecules/index.ts` in alphabetical order.
4. **Page.** Create `src/molecules/task/task.md` (`plans/ai-chat/briefs/kit-conventions.md` section 10.1). The intro says when to use Task rather than a single TraceLine or a ToolCall, that the app sets `running` and `error` and writes the title's tense, and that a running or failed task opens by itself. Usage: one finished task with `defaultOpen`, an `icon`, a `detail` and three steps, one of them an external link, so the playground and the anatomy specimen start from an open line. Variants, one fence each: "Running" (the first example of section 4), "Failed" (an `error` task with a failed step), "Linked steps" (an internal step with `href` and an `onPress` that routes in the app, since phase 01 warns on an internal `href` alone, which does nothing on iOS and Android, and an `external` one), "Several tasks" (two `Task`s in one `Trace label`), "Disabled" (`<Task disabled icon="fileText" title="Read the button sources" steps={...} />` with two done steps, the variant the state recipe in step 12 names). Do and Don't: one `Trace` around a reply's tasks against one `Trace` per task; the state in the title's tense against the same title in every status; steps added as the agent takes them against a `Task` listing steps not yet taken. Examples pass no style, follow `.agents/skills/canvas-example-style`, and name no mobile platform.
5. **Docs registration.** `docs/src/core/data/components.ts`: add `{ slug: "task", name: "Task", category: "Molecules", stageAlign: "start" },` directly after the `subagent` row, before the `flow-editor` row (`docs/src/core/data/components.ts:11`). `docs/src/data/nav.config.json`: add `{ "slug": "task", "label": "Task", "icon": "clipboard-list" }` directly after the `subagent` entry of the "Surfaces & data" group; `clipboard-list` maps to the `clipboardList` glyph (`src/atoms/icon/icon.glyphs.ts:457`, `docs/src/data/nav.ts:9-11`). `docs/src/core/live-scope.ts`: add `Task` to the kit import and to the scope object, as `FlowEditor` is (`docs/src/core/live-scope.ts:49`, `:221`).
6. **Repository filing.** In `tools/v4/repository-components.ts`, inside the `REPOSITORY_COMPONENTS` literal, directly after the `subagent` entry and before `"flow-editor"` (`tools/v4/repository-components.ts:42-50`):

   ```ts
   task: {
     section: "Surfaces & data",
     after: "subagent",
     props: "TaskProps",
     tier: "molecule",
     spec: {
       k: "title=Found the project files;detail=3 files;icon:search|fileText|terminal|clipboardList=search;@Status:-|running|error;defaultOpen?1;disabled?",
       st: "-|hover|focus|disabled",
       an: ["Line", "Leading", "Title", "Detail", "Indicator", "Content", "Step"],
       kb: "trace",
       w: "fill",
     },
   },
   ```

   `icon` is the plain enum knob, because the prop takes a glyph name, not a node (`plans/ai-chat/briefs/authoring-rules.md` section 4). `disabled` as both a knob and a state is phase 01's form for its line (`plans/ai-chat/phases/01-trace.md:483-484`). `kb: "trace"` reuses phase 01's `REPOSITORY_KEYBOARD` table, whose three rows are this component's keyboard map, so no row is added (`tools/v4/derive-detail-specs.ts:305`, `:308`). The playground takes `steps` from the Usage example, because a specimen's data is the props the first example gives the component (`docs/src/ui/detail/detail-page.tsx:124`, `docs/src/ui/detail/frame.tsx:112`). `bun run v4:specs`.
7. **Showcase card.** In `REPOSITORY_CARDS`, in the `c-agent-trace` card phase 01 created, append `"task"` to `links` after `"subagent"` and `"Task"` to `groupNames` after `"Subagent"`. The card's scene already folds its reads (phase 12's ChainOfThought), so Task joins by its link and name only; the scene in `docs/src/sections/data.tsx` does not change. Then `bun tools/v4/derive-showcase.ts`.
8. **Generate.** `bun run docs:gen`.
9. **Platform references.** Add beside the chat row of `PLATFORM-REFERENCES.md`: `| task | Shared | Built | (none: iOS has no control for an agent's task and the steps it took; the HIG's disclosure controls describe a settings group) | (none: Material 3 has no task or activity trace component; a step list is composed from list items) | [task (Web)](https://www.shadcn.io/ui/task) (shadcn.io Task: one line per task that opens onto the steps the agent has taken, running, done or failed) |`. No three-up registration: the entries re-export one build, so `bun run --cwd docs check:skins` stays clean.
10. **Public API.** `tools/api/manifest.ts`, in the form of the FlowEditor rows (`tools/api/manifest.ts:310-311`): `Task: { kind: "component", docs: "components/task" }`, `TaskProps: { kind: "type", docs: "components/task" }`, `TaskItem: { kind: "type", docs: "components/task" }`. `bun run check:api --write-snapshot`, then `bun run check:api`.
11. **Materials.** `tools/materials/manifest.ts`, one entry in the form of `Divider` (`tools/materials/manifest.ts:25`): `{"name": "Task", "tier": "molecules", "family": "task", "docsRoute": "components/task", "roles": ["inherited"], "target": "I a task line and its step lines, ink in content; the lines are TraceLine's.", "unpaintedVariants": "No pane, wash or rim in any status; open or folded.", "verification": ["inherited-composition", "semantic-state"]}`. `bun run check:materials`.
12. **Interactions.** `tools/interactions/registry.ts`: add `"task"` to `inventory` (`tools/interactions/registry.ts:3-5`) and two `evidence` rows in the form of `flow-editor-editing` (`tools/interactions/registry.ts:17`): `{ id: "task-follow", components: ["task"], layer: "unit-web", file: "test/task.test.tsx", test: "a task opens while it runs, folds when it finishes, stays open when it fails, and keeps the reader's choice" }` and `{ id: "task-steps-keyboard", components: ["task"], layer: "unit-web", file: "test/task.test.tsx", test: "a linked step is a tab stop that follows its link and a plain step is not" }`. `e2e/support/state-recipes.ts`: a `task` entry holding only `disabled: disabled("disabled", byRole("button", /^Read the button sources/))`, on the Disabled variant of step 4. The signal reader leaves another component's directory to that component (`tools/audit/interaction-signals.ts:73-78`), so the task line's hover, focus and press, and a linked step's, are `TraceLine`'s and captured by trace's recipes; `Task`'s one signal is the `disabled` it hands `TraceLine` (`tools/audit/interaction-signals.ts:36-46`), which rules out a `static` entry. `Task` does not import `useHover`, so the pinned list at `tools/audit/state-recipes.test.ts:152` is unchanged. `bun run check:interactions`, `bun test ./tools/audit/state-recipes.test.ts`.
13. **Audit plan.** `tools/audit/plan-specifics.ts` (`COMPONENT_PLANS`, `tools/audit/plan-specifics.ts:166`): `{ slug: "task", families: ["data-display"], native: "shared", specifics: ["one task line over the steps taken, a nested Trace of TraceLines", "a running or failed task opens by itself and a finished one folds, until the reader toggles", "a step is plain text, a link or a button; a task has no pending step", "the state is in the title's tense; running sets busy"] }`.
14. **Axes.** None: `Task` has no first-match chain; status is resolved by `TraceLine`. If `tools/axes/resolver-sites.ts` reports one, list it in `tools/axes/not-axes.ts` with the reason.
15. **Tests.** Section 10.
16. **Generated references.** `bun run agent-docs:gen`.
17. **Size.** Build and measure the three bundles before and after against `JS_MAX_GZIP` (`scripts/check-size.ts:153`); raise it in the same commit, with the measured figures in the file's own comment form, only if the kit crosses it.
18. **Changeset.** Create `.changeset/task.md`, `"@nannier/canvas": minor`: "Add Task, a new public molecule: one task of an agent's work as a line that opens onto the steps taken so far. It opens while the task runs, stays open when it fails, folds when it finishes, and keeps the reader's choice once they toggle it; a step can link to what it opened. Minor justification: a new public component (Task) with its types (TaskProps, TaskItem), one of the assistant conversation components."
19. **Verify** (section 10) and commit with the repository's author identity.

## 9. Chat integration

A task reaches a thread as a row with phase 08's `body` slot (DECISIONS section 4.7). Several tasks of one turn go in one `Trace` in one row:

```tsx
const messages: ChatMessageData[] = [
  { id: "u1", role: "user", content: "Update the page metadata." },
  { id: "a1", role: "assistant", content: "", body: (
    <Trace label="Agent tasks">
      <Task icon="search" title="Found the project files" steps={found} />
      <Task icon="fileText" running title="Updating the page metadata" steps={editing} />
    </Trace>
  ) },
  { id: "a2", role: "assistant", content: "I updated the title and description in app/layout.tsx." },
];
```

The row's content column stretches (86 percent of the thread in the default layout, the reading column less 4 px in `assistant`, the full width in `terminal`; phase 08, section 5), so the FILL list spans that column. The app keys the row by the task's data id and replaces its `body` as the stream sends each whole task. Nothing in Chat changes in this phase.

## 10. Tests and verification

**`test/task.test.tsx`** (web entry, inside `ThemeProvider`, state read through `aria-*`):

- Structure: a task with steps is a button with `aria-expanded`; with no steps it is static and not a tab stop; `steps` render as a list whose items carry their titles.
- Follow, titled exactly "a task opens while it runs, folds when it finishes, stays open when it fails, and keeps the reader's choice": `running` opens it; `running` off folds it; `error` after `running` keeps it open; after a reader's fold, `running` again does not open it; `onOpenChange` fires for the toggle only.
- Controlled: with `open={false}`, `running` does not open it; `onOpenChange` receives the boolean.
- Disabled: a disabled line ignores a press and keeps `aria-disabled`; it is not a tab stop; `running` still opens it.
- `defaultOpen` opens a done task; it has no effect on a running one, which is open anyway.
- Steps, titled exactly "a linked step is a tab stop that follows its link and a plain step is not": a step with `href` renders an anchor with the link role; an `external` step calls `Linking.openURL` once and its name ends with phase 01's browser note; a step with `onPress` alone is a button that calls it with the event; a plain step has no role and no tab index.
- Status: `error running` together give the destructive line and no `aria-busy`; `running` alone sets `aria-busy` on the task line; a running step sets `aria-busy` on its own line.
- Keys: steps keep their mounted state when a step is appended (a step's `id` is its key).
- Several tasks in a `Trace`: each task line is a list item.
- Materials: the tree under `<ThemeProvider glass>` equals the solid tree.

**Existing suites to extend.** `test/skins-smoke.test.tsx`: one row in the form of Collapsible's (`test/skins-smoke.test.tsx:216`), `{ name: "Task", dir: "molecules/task", file: "task", props: { title: "Found the project files", defaultOpen: true, steps: [{ title: "Read button.tsx" }] } }`. `test/anatomy-parts-data.test.tsx`: an open task with an icon, a detail and one step registers `["Content", "Detail", "Indicator", "Leading", "Line", "Step", "Title"]` (the Collapsible case at `test/anatomy-parts-data.test.tsx:24-25` is the model).

**Focused commands.**

```bash
bun test ./test/task.test.tsx ./test/skins-smoke.test.tsx ./test/anatomy-parts-data.test.tsx
bun test ./test/design-rules-shells.test.ts ./test/design-rules-source.test.ts ./test/axes.test.ts
bun test ./test/touch-target-coverage.test.ts ./test/platform-references.test.ts ./test/native-roles.test.ts
bun test ./test/docs-showcase.test.ts ./test/docs-library.test.ts ./test/detail-presentation.test.ts ./test/detail-specs.test.ts ./test/docs-platform-content.test.ts
bun test ./tools/audit/state-recipes.test.ts ./tools/audit/checklists.test.ts ./tools/docgen/doc-structure.test.ts
bun run check:api && bun run check:materials && bun run check:interactions && bun run v4:specs:check
bun run check:docs-components
bun run --cwd docs check:skins && bun run --cwd docs check:nav
bun run typecheck
```

Once per phase: `bun run docs:gen:check`, `bun run agent-docs:gen:check`, `bun run --cwd docs typecheck` (it covers the live scope), the build and `check-size`.

**By eye.** `/components/task` and the `c-agent-trace` card's link to it: web, iOS and Android; light and dark; solid and glass (identical); 390 and 1440 wide. A running task opening by itself, a step appended while it runs, the fold when it finishes, a failed task staying open on its failed step, a reader's fold surviving the next run, a long title truncating before its detail, a task inside a `Card`, the largest system font size on iOS and Android, and a right-to-left run.

The report ends with the Preview block for `components/task`.

## 11. Acceptance criteria

- [ ] `Task`, `TaskProps` and `TaskItem` are exported from `@nannier/canvas`; nothing else is added to the public surface.
- [ ] `Task` renders through `Trace` and `TraceLine` and repaints no status line of its own.
- [ ] Status is the two booleans with precedence `error`, `running`; no `pending`, no string enum, no style beyond `LayoutStyle`.
- [ ] Uncontrolled, a task opens while `running` or `error` is set and folds when both are off, until the reader's first toggle wins; `onOpenChange` reports toggles only; `open` turns the rule off; `disabled` blocks the reader's toggle and leaves the rule on.
- [ ] A task with no steps is static; steps are a list; a linked step is a link, an `external` step opens the system browser on all three platforms, a plain step is not a tab stop.
- [ ] `running` sets busy on the task line or the step; glyphs are hidden; nothing is a live region.
- [ ] One look on the web, iOS and Android; the entries re-export one build; `PLATFORM-REFERENCES.md` has the `Shared` row.
- [ ] No material node in solid or glass.
- [ ] `components/task` renders with its playground, anatomy, states and keyboard table; `task` is declared after `subagent` and before `flow-editor` in `REPOSITORY_COMPONENTS` and in `ENTRIES`; `c-agent-trace` links `task` and its scene is unchanged.
- [ ] API, materials, interactions, state recipes and audit plan registries each have their entry and their check passes.
- [ ] The focused commands of section 10 pass; the changeset is a minor naming only `@nannier/canvas`.

## 12. Risks and open questions

1. **The follow rule is always on.** shadcn.io leaves `open ?? running` to the app. Decided: `Task` holds it, because every task wants it and the reader's choice must survive re-renders the app would otherwise have to track. A flat boolean cannot switch a default off (DECISIONS 3.4), so the way out is `open`. This is the always-on behaviour DECISIONS 3.4 asks a phase to name.
2. **A failed task opens by itself.** shadcn.io asks the app to pass `defaultOpen` on a failed task. Decided: `error` opens it through the same rule, because a task that fails mid-stream would otherwise fold away its failing step the moment `running` turns off, and `defaultOpen` is read before the failure arrives. The rule passes `running || error` to `useLiveDisclosure`'s `running`; the hook is used as phase 01 defines it, not widened.
3. **The task line keeps the app's glyph.** shadcn.io's demos swap a spinner, a check and an alert. Decided: phase 01's rule (its section 12 item 4): the ink and the words carry status, and `Spinner` would make this a divergent build.
4. **No `pending` on a task or a step.** The facts say pending steps never exist in Task. A task queued but not started is Queue's job (phase 16) or Plan's (phase 15). Recommended: keep the type without it, so a misuse fails to compile.
5. **Steps keyed by index without `id`.** Safe while steps only append, which is the data part's contract. The JSDoc says to pass `id` when steps can be replaced in the middle.
6. **Skin-less with re-exporting entries.** DECISIONS section 6 says each component ships platform entries that inject parts. `Task` has no parts and no skin, so its entries re-export the shell, as `Icon`'s do. Recommended: keep it; a skin object with no field would add a file and nothing else.
7. **Anatomy registration.** Not checked: that the anatomy specimen registers the task line's six parts and `Step` together, with `Step` measured below the line's scope. If `test/anatomy-parts-data.test.tsx` reports a different set, fix it where the message points (phase 01, section 12 item 18 has the same open point).
8. **The one disabled state recipe.** Not checked: that `tools/audit/state-recipes.test.ts` accepts a single `disabled` recipe for a component whose interactive lines live in another directory. The reader's header says a part's states are that part's own (`tools/audit/interaction-signals.ts:73-78`). If it asks for more recipes, add them on the Usage variant against the task line's button.
9. **Not verified.** The size added; that `subagent` exists in each registry at the time this lands (phase 13 adds it, and phases land in number order). The focus move on a controlled fold is no longer open: phase 01 runs it in the effect that hides the panel and tests the controlled case (`plans/ai-chat/phases/01-trace.md:385`). `bun run --cwd docs check:nav` checks only that nav and docs slugs match (`docs/scripts/check-nav-sync.ts:49-66`), not the icon; `clipboard-list` resolves through `docs/src/data/nav.ts:9-11` to the real `clipboardList` glyph.
