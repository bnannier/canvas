# Phase 15: Plan → `Plan`

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/plan |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/plan.md` |
| Kind | New kit component |
| Canvas exports | `Plan`, types `PlanProps`, `PlanItem` |
| Tier and directory | molecule, `src/molecules/plan/` |
| Docs page | `components/plan`, new |
| Depends on | 01 (renders through `Trace` and `TraceLine`, drives its line with the kit-internal `useLiveDisclosure`, and resolves each step with phase 01's exported `statusOf`) |
| Unblocks | none |
| Size | S: one component over phase 01's line with a count, status markers and a one-field skin; one docs page; the registry entries |
| New capability needed | none |

## 1. What the shadcn component does

Plan shows the steps an agent settles on before it starts, under one line that names the job and counts progress ("2 of 4 done"). Done steps carry a check, the current step runs, and the steps not reached yet are dimmed, so the reader sees the whole job and how far it has got. Use Plan when the steps are fixed up front and progress is measured against them. Use Task (phase 14) when the steps appear one at a time as the agent finds them, and Queue (phase 16) when the agent keeps a to-do list it rewrites as it goes.

**Parts.** The plan line (a disclosure trigger with a leading glyph, the title and the progress count), the content (an inner list of step lines, then optionally a short rationale and an action such as Approve), a step line (a status glyph and the step's words). shadcn.io writes it as a pattern: a `Trace` holding one collapsible line.

**States.**

- A step is done (check glyph, no status), in progress (dot glyph, running), not started (empty circle, pending, dimmed) or failed (a crossed glyph, error, the whole line destructive, the title says "Failed ...").
- The plan line is running while the reply streams, and error when a step failed, so the failure shows while the plan is folded.
- Open or closed.

**Behaviour rules.**

- Every step is listed from the first update; the ones not reached are dimmed. The app's data holds them all.
- The plan is one data part with a fixed id, sent whole and replaced in place on every change. The app owns the transport.
- The count is the number of steps really finished; after a failure it stays at the finished ones. shadcn.io has the app count.
- `running` is passed only while the reply streams, so the shimmer stops when the agent stops, even mid-plan. The app owns this.
- To fold the plan when every step is done, the app holds the open state as undefined until the reader clicks and falls back to "any step left". The open state is the app's there; `defaultOpen` shows the steps from the start.
- An Approve or Run action cannot sit inside the line, because the line is a button: it goes in the content under the steps, or after the plan in the message when it must stay visible while folded. The app places it.
- Steps are plain text and take no focus.
- The page's demo replays the plan, one more step done every 1.2 seconds. Demo only.

**Keyboard and accessibility.** The plan line is a button with an expanded state; a screen reader hears the title, the count and the open state; Enter or Space toggles. Tab reaches the plan line only (and any action in its open content); steps are skipped. Glyphs are hidden. A status changes only the look, so each step carries hidden words for its state ("Done", "In progress", "Not started"), and a failure is said in the title.

**Data.** `{ type: "data-plan", id: "plan", data: { title, steps } }`; a step is a title and a status among done, running, pending and error.

**Unverified**

- The step's field names.
- Trace's own status list was not read from Trace's page by the facts file; it is settled by phase 01.

## 2. What Canvas has today

- **The line it is built on.** Phase 01 adds `TraceLine` with `running`, `error` and `pending`, `icon`, `detail`, content as `children`, and controlled or uncontrolled `open` (`plans/ai-chat/phases/01-trace.md:200-245`), the kit-internal `useLiveDisclosure` whose fallback is `(live && running) || defaultOpen` until the reader's choice (`plans/ai-chat/phases/01-trace.md:355-362`), and the exported first-match resolver `statusOf` in its shell (`plans/ai-chat/phases/01-trace.md:444`). A pending line recedes to `subtle-foreground`, a running one takes `foreground` and the running treatment, an error one the destructive ink (`plans/ai-chat/phases/01-trace.md:323`).
- **Steps.** `Steps` is the kit's progress through known steps. It derives every step's state from one `current` index (`src/organisms/steps/steps.shared.tsx:93-97`), so a step cannot fail out of order and a current step cannot stop running while staying current. It draws numbered or checked circles joined by connectors (`src/organisms/steps/steps.shared.tsx:13-14`), or rows, segments or a bar (`src/organisms/steps/steps.shared.tsx:42-57`), names each step "label, step N of M, done" in English (`src/organisms/steps/steps.shared.tsx:323`), and has its own iOS and Android skins (`PLATFORM-REFERENCES.md`, the `steps` row, treatment `Full`). It has no disclosure and no folded summary.
- **Feed, StackedList, Accordion.** `Feed` items have no status and report a press as an index (`src/molecules/feeds/feeds.shared.tsx:63-99`, `:112`); its framed look is a content pane (`src/molecules/feeds/feeds.shared.tsx:395`). `StackedList` rows require a `detail` line (`src/molecules/stacked-lists/stacked-lists.shared.tsx:84`) and frame as a content pane (`src/molecules/stacked-lists/stacked-lists.shared.tsx:565`). `Accordion`'s `activity` row is a `Card` (`src/molecules/accordion/accordion.activity.tsx:14`) whose closed panel unmounts (`src/molecules/accordion/accordion.activity.tsx:19`), with no status.
- **Why this is not an extension.** A plan is a folded status line over a checklist: one disclosure, a count and per-step status that the app sets independently. Extending `Steps` would add a collapsed mode, per-step error, a running state gated by the reply and a disclosure to a navigation widget with platform skins, which is a second component inside the first. `Feed`, `StackedList` and `Accordion` are panes or cards with no status. Plan is a thin component over phase 01's line, which DECISIONS section 4.1 names as the family's one status line.
- **Composed English words.** `Steps` composes its state words into the accessible name with no override (`src/organisms/steps/steps.shared.tsx:323`); phase 01 composes "opens in the browser" with `accessibilityLabel` as the override (`plans/ai-chat/phases/01-trace.md:390`). Plan follows phase 01.
- **Children mapping.** `Form` maps its children with `Children.toArray` to wrap one of them (`src/molecules/form/form.shared.tsx:163`), the precedent for Plan wrapping a text child.

**Missing.** A folded plan line with a computed count, status markers on its steps, a running treatment that stops with the reply while the current step stays marked, and a fold when the plan finishes, without the app holding the reader's choice.

## 3. Conversion decisions

**Parts and props**

| shadcn.io | Canvas |
|---|---|
| Plan (pattern, no props) | `Plan` |
| Outer `Trace` around the one line | none: `Plan`'s root is a `TraceLine`, a list item when an app puts it in a `Trace` and a plain line otherwise |
| `TraceCollapsible` | the plan line's disclosure |
| `defaultOpen` | `defaultOpen` |
| Open state held by the app to fold when finished | built in (section 6); `open` and `onOpenChange(open)` for an app with its own rule |
| `TraceCollapsibleTrigger` (cannot hold a button) | the plan line, phase 01's expandable kind |
| `TraceLine` `status` running, pending, error, none | `running`, `pending`, `error` on `PlanItem`; none is done. `running` and `error` on `Plan` for the plan line |
| `TraceIcon` `RouteIcon` on the plan line | `icon?: IconName`, default `route` (`src/atoms/icon/icon.glyphs.ts:1521`) |
| `TraceIcon` on steps: check, dot, circle, crossed circle | drawn by `Plan` from each step's status: `circleCheck`, `circleDot`, `circle`, `circleX` (`src/atoms/icon/icon.glyphs.ts:388`, `:403`, `:382`, `:430`) |
| `TraceTitle` | `title` on `Plan` and on `PlanItem` |
| `TraceTitle` sr-only prefix ("Done: ") | the step's composed accessible name; `PlanItem.accessibilityLabel` replaces it |
| `TraceDescription` (the count) | the plan line's `detail`, computed by `Plan`; `detail` replaces it |
| `TraceCollapsibleContent` | the line's content: an inner `Trace` of the steps, then `children` |
| Rationale sentence and action under the steps | `children`; a text child is drawn in the panel's note text |
| AI Elements `Plan`, `PlanHeader`, `PlanTitle` | `Plan` with `title` |
| AI Elements `PlanDescription` | the computed count, or `detail` |
| AI Elements `PlanContent` | the content `Plan` builds from `steps` |
| AI Elements `PlanTrigger` | the plan line |
| AI Elements `PlanAction` beside the trigger | dropped: an action cannot sit in or on the line; it goes in `children` or after the `Plan` |
| AI Elements `PlanFooter` | `children` |
| AI Elements `isStreaming` via context | `running` on `Plan` |

**States**

| shadcn.io | Canvas |
|---|---|
| Step done: check, no status | a `PlanItem` with no flag: `circleCheck`, the done ink |
| Step in progress: dot, running | `running: true`: `circleDot`; the running treatment and busy only while the `Plan` is `running` (section 6) |
| Step pending: circle, dimmed | `pending: true`: `circle`, phase 01's pending ink |
| Step failed: crossed glyph, destructive | `error: true`: `circleX`, phase 01's destructive ink |
| Plan line running while streaming | `running` on `Plan` |
| Plan line error when a step failed | `error` on `Plan`, set by the app (DECISIONS 3.9: no parent status is derived) |
| Open or closed | the plan line's open state |
| (none) | `disabled` on `Plan`: the reader cannot toggle the plan; the follow rule still opens and folds it (phase 01's rule for a disabled line) |

**Behaviour, keyboard and accessibility**

| shadcn.io rule | Canvas |
|---|---|
| All steps visible from the first update, pending dimmed | the app passes every step; `pending` recedes |
| Plan sent whole and replaced in place | the app re-renders the same `Plan`; the reader's choice survives |
| The app counts finished steps; on failure the count stays at the finished ones | `Plan` counts the steps with no flag, which is the same number; the app can replace the words with `detail` |
| `running` only while the reply streams | `running` on `Plan` is the app's, and it gates the step's running treatment, so a stopped plan keeps its current step marked without a running look |
| Demo replay every 1.2 seconds | dropped from the kit: the docs show fixed states; the showcase card owns its own timing |
| Fold when every step is done, held by the app | built in: open while any step is pending, running or failed, folded when all are done, until the reader toggles |
| Approve or Run not inside the line | `children` under the steps, or a separate element after the `Plan` |
| Steps are plain text, not focusable | steps are static lines |
| Plan line is a button with an expanded state; title, count, open state heard | phase 01's expandable line, named "title, detail" |
| Tab to the plan line only | steps are static; only `children` controls add tab stops |
| Enter or Space toggles | the same |
| Icons hidden; state words Done, In progress, Not started; failure in the title | glyphs hidden; each step's name ends with its state word (section 6); the app writes "Failed ..." |

**Browser-only mechanisms, composed parts and dependencies**

| shadcn.io | Canvas |
|---|---|
| CSS shimmer on running lines | phase 01's running treatment, one shared opacity loop |
| CSS dimming for pending | phase 01's pending ink |
| `sr-only` text | the composed accessible name |
| Button-inside-button DOM restriction | moot: the line takes no node slot; actions go in `children` |
| Collapsible CSS animation | phase 01: `LayoutAnimation` on the reader's toggle on iOS and Android; an open or fold the plan causes lands at once |
| Composed from Trace | `Trace`, `TraceLine` |
| Composed from Collapsible | the line's own disclosure (phase 01) |
| Composed from Button | not composed by `Plan`; the app passes its own kit `Button` in `children` |
| Composed from Message, Bubble, Message Scroller | not composed: a plan reaches a thread as a `body` row (section 9) |
| lucide-react `RouteIcon`, `CircleCheckIcon`, `CircleDotIcon`, `CircleIcon` (demo) | kit glyphs `route`, `circleCheck`, `circleDot`, `circle`, and `circleX` for a failure |
| Base UI collapsible via Trace | phase 01's line |
| AI SDK data parts (example) | dropped from the kit: the app owns its transport; the docs show the mapping in prose |
| Count string "2 of 4 done" | computed as "{done} of {total} done" |

**Names.** `Plan` is fixed by DECISIONS section 2. The step type is `PlanItem`, the kit's suffix for a row the app passes (DECISIONS 3.12); `Step` is taken by `Steps` (`src/organisms/steps/steps.shared.tsx:24`). The array prop is `steps`, the word `Steps` uses (`src/organisms/steps/steps.shared.tsx:37`). Free content under the steps is `children` (DECISIONS 3.2), not a `footer`: it sits inside the folded content, where the family's `footer` (a message's time and actions) never does.

**What `Plan` computes and what stays the app's.** `Plan` computes the count, each step's marker glyph, each step's state word in its accessible name, whether the plan is finished (for folding), and whether a running step looks running (the step is `running` and the `Plan` is `running`). The app owns every status flag, the titles, the plan line's `running` and `error`, and the words of `detail` when it replaces the count. `Plan` sets no parent status from its steps (DECISIONS 3.9): counting and folding are drawing rules, not a status.

## 4. Canvas API

```ts
import type { ReactNode } from "react";
import type { IconName } from "../../atoms/icon/icon.glyphs.js";
import type { LayoutStyle } from "../../style/index.js";

/** One step of a plan. Every step is listed from the start; a step with no flag is done. */
export interface PlanItem {
  /** Stable identity, used as the row's key. Falls back to the index. */
  id?: string | number;
  /** The step, as the agent wrote it: "Update the page metadata". One line. */
  title: string;
  /** A short trailing value: a count, a duration. */
  detail?: string | number;

  // Status (precedence: error, then running, then pending; none is done).
  /** The step is the one in progress. It looks running only while the `Plan` is `running`. */
  running?: boolean;
  /** The step failed: its line takes the destructive ink. Say so in `title`: "Failed to update the metadata". */
  error?: boolean;
  /** The step has not started: its line recedes. */
  pending?: boolean;

  /** Replaces the step's composed accessible name ("title, detail, state word"). */
  accessibilityLabel?: string;
}

/**
 * The steps an agent settled on before it started, under one line that counts progress.
 * FILL: it spans the parent it is given.
 */
export interface PlanProps {
  /** The job the plan does: "Fix the failing build". One line. */
  title: string;
  /** Every step, in order, from the first update on. */
  steps: readonly PlanItem[];
  /** Replaces the computed count ("2 of 4 done") on the plan line, for example to translate it. */
  detail?: string | number;
  /** The plan line's leading kit glyph. @default "route" */
  icon?: IconName;

  // Status of the plan line (precedence: error, then running; none is at rest).
  /** The agent is working through the plan now: the plan line and the step in progress take the running treatment and report busy. Pass it only while the reply streams. */
  running?: boolean;
  /** The plan failed: the plan line takes the destructive ink, so the failure shows while folded. */
  error?: boolean;

  // Disclosure.
  /** Controlled open state. When passed, the plan no longer opens or folds by itself. */
  open?: boolean;
  /** Keep the plan open once every step is done, until the reader folds it. @default false */
  defaultOpen?: boolean;
  /** Called with the reader's choice when they open or fold the plan. */
  onOpenChange?: (open: boolean) => void;
  /** The reader cannot open or fold the plan: its line ignores presses and is skipped by Tab. The follow rule still opens and folds it. */
  disabled?: boolean;

  /** Content under the steps while open: a short rationale, an Approve button. A text child is drawn in the panel's note text. */
  children?: ReactNode;

  /** Replaces the plan line's composed accessible name (title, then the count). */
  accessibilityLabel?: string;
  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width. */
  style?: LayoutStyle;
}
```

**Axes.** Status on `PlanItem`: `error`, then `running`, then `pending`; none is done. Resolved by phase 01's `statusOf`, which `Plan` imports; `Plan` writes no chain of its own and looks the marker and the state word up in a table keyed by the result. Status on `Plan`: `error`, then `running`, resolved by the plan line itself. `Plan` takes no `pending`: a plan not yet started is a plan whose steps are all pending.

**State.** `open` controlled, `defaultOpen` uncontrolled, `onOpenChange(open)` in both. Uncontrolled, the plan is open while any step is pending, running or failed and folds once every step is done, unless `defaultOpen` keeps it open; the reader's first toggle wins from then on. This follow rule is always on; an app that wants another rule passes `open` (section 12). `disabled` blocks the reader's toggle and leaves the follow rule on, forwarded to the root `TraceLine`.

**Sizing.** FILL, through the root `TraceLine`. No measure axis.

**Examples.**

```tsx
<Plan
  running
  title="Fix the failing build"
  steps={[
    { title: "Reproduce the failure" },
    { title: "Fix the type error in button.tsx", running: true },
    { title: "Run the test suite", pending: true },
    { title: "Open a pull request", pending: true },
  ]}
/>
```

```tsx
<Plan error title="Fix the failing build" steps={[
  { title: "Reproduce the failure" },
  { title: "Failed to fix the type error in button.tsx", error: true },
  { title: "Run the test suite", pending: true },
]}>
  {"The type error comes from a generated file, so I stopped before editing it."}
  <Button primary onPress={retry}>Try again</Button>
</Plan>
```

```tsx
<Plan title="Migrate the settings page" detail={t("plan.count", { done, total })}
  open={open} onOpenChange={setOpen} steps={steps} />
```

## 5. Anatomy and look

**Anatomy parts.** The plan line registers phase 01's six parts, because `Plan` renders no `AnatomyScope` of its own: `Line`, `Leading`, `Title`, `Detail`, `Indicator`, `Content`. `Plan` adds `Step`: it takes `useAnatomyPart("Step")` (`src/style/anatomy.tsx:90`) and wraps its first step's line in `<AnatomyPart part={stepPart}>` (`src/style/anatomy.tsx:114`). The step lines register nothing, being inside the plan line's scope (`src/style/anatomy.tsx:99-102`).

**Metrics.** Every line metric is phase 01's `TraceLine` skin: the 14/20 title, the mono 12 detail with tabular figures, the 16 px leading glyph, the 12 px chevron, the content panel behind a 2 px start rule with children 8 apart, lines 4 apart (`plans/ai-chat/phases/01-trace.md:317-330`). The count is the line's `detail`, so it never shrinks and the title truncates first. `Plan`'s one metric of its own:

| Part | Metric | Source |
|---|---|---|
| Note text (a text child in `children`) | 14/21, weight 400, `muted-foreground` | phase 01's string content in the panel (`plans/ai-chat/phases/01-trace.md:326`), from Chat's assistant activity text (`src/organisms/chat/chat.styles.ts:134`) |

**Inks and markers.** A step's glyph takes its line's ink from phase 01: done `muted-foreground` with `circleCheck`; running `foreground` with `circleDot` while the plan runs, otherwise the done ink with `circleDot`; pending `subtle-foreground` with `circle`; error `destructiveText(tokens)` (`src/style/destructive-text.ts:5-7`) with `circleX`. So each state differs by glyph shape, not only by ink. The plan line takes `route` unless the app passes `icon`. No corner radius and no text under 12 px (the note text is 14), so `tools/tokens/shape-roles.ts` and `tools/tokens/type-roles.ts` need no entry.

**Skins.** One look on the three platforms (DECISIONS section 6): no platform ships a plan control. `src/molecules/plan/plan.styles.ts` holds `PlanSkin` with the one field `noteText(tokens)`, `webSkin`, and `iosSkin` and `androidSkin` as aliases of `webSkin`, the form phase 01 uses (`plans/ai-chat/phases/01-trace.md:442`). `Plan` composes only `Trace`, `TraceLine` and the kit `Text`, all one build everywhere, so no part is injected and `docs/src/core/platform-skins.ts` is unchanged. An app's `Button` in `children` is the app's own import.

**Materials.** Ink in content (DECISIONS section 8). `Plan` paints no pane, wash or rim in solid or glass; children own their material (a `Button` takes its control layer). Manifest role `inherited`.

**Parity.** The hand-off draws no plan. The component is declared in `tools/v4/repository-components.ts` and its detail spec is derived from that declaration (section 8).

## 6. Behaviour

**Resolving each step.** For each item, `Plan` calls phase 01's `statusOf(item)` once and keys two tables in `src/molecules/plan/plan.logic.ts` by the result (`"done"` for a miss): `PLAN_MARKS` (`done: "circleCheck"`, `running: "circleDot"`, `pending: "circle"`, `error: "circleX"`) and `PLAN_WORDS` (`done: "done"`, `running: "in progress"`, `pending: "not started"`, `error: "failed"`). The step's `TraceLine` gets `icon` from the first table, `error` and `pending` from the resolved status, and `running` only when the resolved status is `running` and the plan line resolves to `running` (the plan is `running` and not `error`).

**Count.** `planCount(statuses)` in the logic file returns `{ done, total }`, where done is the number of steps whose status is done; the line's `detail` is `detail ?? "{done} of {total} done"`, and nothing when `steps` is empty. A failed step is not done, so after a failure the count stays at the finished steps, the facts' rule.

**Disclosure.** `Plan` calls `useLiveDisclosure({ open, defaultOpen, onOpenChange, live: true, running: unfinished })`, where `unfinished` is whether any step resolves to pending, running or error, and passes the result to its line as `open` and `onOpenChange`. By phase 01's rules (`plans/ai-chat/phases/01-trace.md:355-362`):

1. Before the reader toggles, the plan is open while a step is left (or failed) and folds when every step is done; `defaultOpen` keeps it open after that.
2. A plan that ends with a failed step stays open on it.
3. The reader's first toggle wins for as long as the plan stays mounted.
4. `onOpenChange` reports the reader's toggles only.
5. With `open` passed, the follow rule is off.
6. `disabled` blocks the reader's toggle; the follow rule still opens and folds the plan (`plans/ai-chat/phases/01-trace.md:362`).

**Content.** When `steps` is non-empty or `children` is given, the line has content: a `<Trace>` of the step lines when `steps` is non-empty (keyed by `id` or index, the first wrapped in the `Step` anatomy part), followed by `children`. `Children.toArray(children)` wraps each string or number child in the kit `Text` with `skin.noteText(tokens)`, so a rationale can be passed as text; elements pass through. The panel lays them 8 apart and publishes the cell axis, so a FILL child spans it and a `Button` hugs its start (phase 01). With neither, the plan line is static.

**Streaming.** The app sends the whole plan each time and re-renders the same `Plan`. A step moving from pending to running to done, the count rising, and `running` turning off when the reply stops are prop changes on mounted lines; the reader's choice survives them.

**Keyboard.**

| Key | Effect |
|---|---|
| Tab, Shift+Tab | Moves to the plan line, and into the focusable controls of an open plan's `children`. Steps are text and are skipped; a disabled plan line is skipped |
| Enter, Space | Opens or folds the plan |

**Focus.** A toggle leaves focus on the plan line. A fold the plan causes reaches the line as a change of its controlled `open`; phase 01's line moves focus from the panel to the row in the effect that hides the panel, which runs for a change of the controlled `open` as for the reader's toggle (`plans/ai-chat/phases/01-trace.md:385`), and `Plan` relies on that move, so an action in `children` that holds focus is not stranded (section 12).

**Roles and names.**

- The plan line is a button with an expanded state, named "title, count" (phase 01 composes title then detail); `accessibilityLabel` replaces it. `running` sets busy on it; `disabled` sets the disabled state on it both ways (phase 01). Placed in a `Trace`, it is a list item.
- The steps form a list. Each step is a static list item named "title, detail, state word" ("Run the test suite, not started"), the order `Steps` uses for its own state words (`src/organisms/steps/steps.shared.tsx:323`); `PlanItem.accessibilityLabel` replaces the whole name, which is how an app translates it. A step looking running also sets busy.
- Glyphs are hidden. No live region: a step finishing is not announced.

**Pointer and touch.** Phase 01's: hover ink on the plan line where a pointer hovers; the plan line reaches 44 on iOS and 48 on Android; steps stay text height. No overlay, so no phone presentation.

## 7. Motion

Nothing new animates. The running title is phase 01's treatment (`RunningText`, its numbers in `TRACE_RUNNING` in `src/molecules/trace/trace.motion.ts`, which phase 01 creates); `Plan` only decides which lines receive `running`. The chevron and the reveal are phase 01's, and an open or fold the plan causes lands at once (`plans/ai-chat/phases/01-trace.md:421-427`). Reduce Motion follows phase 01. `Plan` holds no timing number, lists no file in `.tuning-harness.json` and owes no card, route or evidence row. `plan.styles.ts` is a skin module and is never a tuning source (DECISIONS section 7).

## 8. Work breakdown

Follow `plans/ai-chat/briefs/kit-conventions.md` section 14.2; the steps below name what is specific to this phase.

1. **Logic.** Create `src/molecules/plan/plan.logic.ts`, pure and free of React Native: `type PlanStatus = "done" | "running" | "pending" | "error"` (internal, not exported from the entries), `PLAN_MARKS` and `PLAN_WORDS` as `Record<PlanStatus, ...>` tables, `planCount(statuses: readonly PlanStatus[]): { done: number; total: number }`, `planProgress(done, total): string` ("{done} of {total} done"), and `planStepLabel(title, detail, status): string`. Lookup tables only, no first-match chain.
2. **Skin.** Create `src/molecules/plan/plan.styles.ts`: `export interface PlanSkin { noteText: (tokens: ColorTokens) => TextStyle }`, `webSkin` with the note text of section 5, `export const iosSkin = webSkin; export const androidSkin = webSkin;`.
3. **Shell.** Create `src/molecules/plan/plan.shared.tsx`: `PlanItem` and `PlanProps` with the JSDoc of section 4 and `createPlan(skin: PlanSkin)`. It imports `Trace` and `TraceLine` from `../trace/trace.js` (one build on every platform), `statusOf` from `../trace/trace.shared.js` (a cross-directory shell import has precedent, `src/molecules/card/card.shared.tsx:10`), `useLiveDisclosure`, `Text` and `useTheme` (for the tokens `noteText` takes) from `../../style/index.js`, and `useAnatomyPart` and `AnatomyPart` from `../../style/anatomy.js`. It renders the root `TraceLine` with `title`, the count or `detail`, `icon ?? "route"`, `running`, `error`, `disabled`, `accessibilityLabel`, `testID`, `style` and the disclosure and content of section 6. No `Platform.OS`.
4. **Entries.** Create `plan.tsx`, `plan.ios.tsx`, `plan.android.tsx`: `export const Plan = createPlan(webSkin);` (the platform skin in the other two), a JSDoc summary on the web export ("The steps an agent settled on before it started, under one line that counts progress."), and `export type { PlanProps, PlanItem } from "./plan.shared.js";` in all three.
5. **Barrel.** Add `export * from "./plan/plan.js";` to `src/molecules/index.ts` in alphabetical order.
6. **Page.** Create `src/molecules/plan/plan.md` (`plans/ai-chat/briefs/kit-conventions.md` section 10.1). The intro says when to use Plan or Task, that `Plan` counts and marks the steps while the app sets their flags, that `running` is passed only while the reply streams, and that the plan folds when every step is done. Usage: a plan halfway through, `running`, four steps (done, running, pending, pending), so the playground and the anatomy specimen start from an open line. Variants, one fence each: "Finished" (every step done, with `defaultOpen` so the specimen shows the steps), "Failed step" (the second example of section 4), "Stopped mid-plan" (a running step with `running` off on the `Plan`), "Translated count" (`detail` and per-step `accessibilityLabel`), "Disabled" (`<Plan disabled title="Migrate the settings page" steps={...} />` with two done steps, the variant the state recipe in step 14 names). Do and Don't: an action in `children` against an action placed before the `Plan` in a `Row` beside its line; Plan for steps known up front against a `Plan` whose steps are added one at a time (use `Task`); the failure in the step's title against an `error` step whose title is unchanged. Examples pass no style, follow `.agents/skills/canvas-example-style`, and name no mobile platform.
7. **Docs registration.** `docs/src/core/data/components.ts`: add `{ slug: "plan", name: "Plan", category: "Molecules", stageAlign: "start" },` directly after the `task` row, before the `flow-editor` row (`docs/src/core/data/components.ts:11`). `docs/src/data/nav.config.json`: add `{ "slug": "plan", "label": "Plan", "icon": "list-ordered" }` directly after the `task` entry of the "Surfaces & data" group; `list-ordered` maps to `listOrdered` (`src/atoms/icon/icon.glyphs.ts:1102`, `docs/src/data/nav.ts:9-11`). `docs/src/core/live-scope.ts`: add `Plan` to the kit import and to the scope object, as `FlowEditor` is (`docs/src/core/live-scope.ts:49`, `:221`).
8. **Repository filing.** In `tools/v4/repository-components.ts`, inside the `REPOSITORY_COMPONENTS` literal, directly after the `task` entry and before `"flow-editor"` (`tools/v4/repository-components.ts:42-50`):

   ```ts
   plan: {
     section: "Surfaces & data",
     after: "task",
     props: "PlanProps",
     tier: "molecule",
     spec: {
       k: "title=Fix the failing build;icon:route|listOrdered|listChecks=route;@Status:-|running|error;defaultOpen?;disabled?",
       st: "-|hover|focus|disabled",
       an: ["Line", "Leading", "Title", "Detail", "Indicator", "Content", "Step"],
       kb: "plan",
       w: "fill",
     },
   },
   ```

   In `REPOSITORY_KEYBOARD`, directly after the previous AI row and before `"flow-editor"` (`tools/v4/repository-components.ts:53-55`), since `plan` names a key of its own (a `kb` key with no table throws, `tools/v4/derive-detail-specs.ts:308`):

   ```ts
   plan: [
     ["Tab · Shift+Tab", "Moves to the plan line, and into the controls of an open plan's content; steps are skipped"],
     ["Enter · Space", "Opens or folds the plan"],
   ],
   ```

   The playground takes `steps` from the Usage example (`docs/src/ui/detail/detail-page.tsx:124`, `docs/src/ui/detail/frame.tsx:112`). `disabled` as both a knob and a state is phase 01's form for its line (`plans/ai-chat/phases/01-trace.md:483-484`). `bun run v4:specs`.
9. **Showcase card.** In `REPOSITORY_CARDS`, in the `c-agent-trace` card phase 01 created, append `"plan"` to `links` after `"task"` and `"Plan"` to `groupNames` after `"Task"`. The card's scene is one agent run, its reads already folded into one summary line; a plan with its count and markers does not fit in a line or two of that scene, so the scene in `docs/src/sections/data.tsx` is left alone (DECISIONS section 9). `bun tools/v4/derive-showcase.ts`.
10. **Generate.** `bun run docs:gen`.
11. **Platform references.** Add beside the chat row of `PLATFORM-REFERENCES.md`: `| plan | Shared | Built | (none: iOS has no control for an agent's plan with progress; the HIG's progress indicators show one value, not a checklist of steps) | (none: Material 3 has no plan or checklist progress component; a list with leading icons and a progress indicator is an app composition) | [plan (Web)](https://www.shadcn.io/ui/plan) (shadcn.io Plan: the steps an agent settled on under one line that counts progress, done, current and not started) |`. No three-up registration: both platform skins alias the web skin and no part is injected, so `bun run --cwd docs check:skins` stays clean.
12. **Public API.** `tools/api/manifest.ts`, in the form of the FlowEditor rows (`tools/api/manifest.ts:310-311`): `Plan: { kind: "component", docs: "components/plan" }`, `PlanProps: { kind: "type", docs: "components/plan" }`, `PlanItem: { kind: "type", docs: "components/plan" }`. `bun run check:api --write-snapshot`, then `bun run check:api`.
13. **Materials.** `tools/materials/manifest.ts`, one entry in the form of `Divider` (`tools/materials/manifest.ts:25`): `{"name": "Plan", "tier": "molecules", "family": "plan", "docsRoute": "components/plan", "roles": ["inherited"], "target": "I a plan line and its step lines, ink in content; the lines are TraceLine's; content children own their material.", "unpaintedVariants": "No pane, wash or rim in any status; open or folded.", "verification": ["inherited-composition", "semantic-state"]}`. `bun run check:materials`.
14. **Interactions.** `tools/interactions/registry.ts`: add `"plan"` to `inventory` (`tools/interactions/registry.ts:3-5`) and two `evidence` rows in the form of `flow-editor-editing` (`tools/interactions/registry.ts:17`): `{ id: "plan-follow", components: ["plan"], layer: "unit-web", file: "test/plan.test.tsx", test: "a plan stays open while a step is left, folds when every step is done, and keeps the reader's choice" }` and `{ id: "plan-progress", components: ["plan"], layer: "unit-web", file: "test/plan.test.tsx", test: "a plan counts its done steps and names each step's state" }`. `e2e/support/state-recipes.ts`: a `plan` entry holding only `disabled: disabled("disabled", byRole("button", /^Migrate the settings page/))`, on the Disabled variant of step 6. The signal reader leaves another directory's states to that component (`tools/audit/interaction-signals.ts:73-78`), so the plan line's hover, focus and press are `TraceLine`'s and captured by trace's recipes, and its steps are text; `Plan`'s one signal is the `disabled` it hands `TraceLine` (`tools/audit/interaction-signals.ts:36-46`), which rules out a `static` entry. `Plan` does not import `useHover`, so `tools/audit/state-recipes.test.ts:152` is unchanged. `bun run check:interactions`, `bun test ./tools/audit/state-recipes.test.ts`.
15. **Audit plan.** `tools/audit/plan-specifics.ts` (`tools/audit/plan-specifics.ts:166`): `{ slug: "plan", families: ["data-display"], native: "shared", specifics: ["one plan line with a computed count over a checklist of steps", "a step's marker and state word follow its status: done, in progress, not started, failed", "a running step looks running only while the plan runs", "open while a step is left, folded when every step is done, until the reader toggles"] }`.
16. **Axes.** None: the status chain is phase 01's `statusOf`, already registered as `TraceLine.status`, and `Plan` uses tables. If `tools/axes/resolver-sites.ts` reports a site, list it in `tools/axes/not-axes.ts` with the reason.
17. **Tests.** Section 10.
18. **Generated references.** `bun run agent-docs:gen`.
19. **Size.** Build and measure the three bundles before and after against `JS_MAX_GZIP` (`scripts/check-size.ts:153`); raise it in the same commit, with the measured figures in the file's own comment form, only if the kit crosses it.
20. **Changeset.** Create `.changeset/plan.md`, `"@nannier/canvas": minor`: "Add Plan, a new public molecule: the steps an agent settled on before it started, under one line that counts progress. Each step shows whether it is done, in progress, not started or failed by its marker and its accessible name; the step in progress looks running only while the plan runs; the plan folds when every step is done and keeps the reader's choice. Minor justification: a new public component (Plan) with its types (PlanProps, PlanItem), one of the assistant conversation components."
21. **Verify** (section 10) and commit with the repository's author identity.

## 9. Chat integration

A plan reaches a thread as a row with phase 08's `body` slot (DECISIONS section 4.7). One plan per reply; an action that must stay visible while the plan is folded is its own row after it:

```tsx
const messages: ChatMessageData[] = [
  { id: "u1", role: "user", content: "The build is failing. Fix it." },
  { id: "plan", role: "assistant", content: "Here is how I will fix it.", body: (
    <Plan running={streaming} title="Fix the failing build" steps={plan.steps} />
  ) },
];
```

The row's content column stretches (86 percent of the thread in the default layout, the reading column less 4 px in `assistant`, the full width in `terminal`; phase 08, section 5), so the FILL plan spans that column. The app keeps the row's id fixed (the data part's id, "plan") and replaces its `body` with each whole plan, so the reader's choice survives. Nothing in Chat changes in this phase.

## 10. Tests and verification

**`test/plan.test.tsx`** (web entry, inside `ThemeProvider`, state read through `aria-*`):

- Structure: the plan line is a button with `aria-expanded`, named "Fix the failing build, 1 of 4 done"; steps render as a list of static items with no tab index.
- Count and names, titled exactly "a plan counts its done steps and names each step's state": four steps (done, running, pending, error) give "1 of 4 done"; their names end ", done", ", in progress", ", not started", ", failed"; `detail` replaces the count; `accessibilityLabel` on an item replaces its name; an empty `steps` shows no count and a static line.
- Follow, titled exactly "a plan stays open while a step is left, folds when every step is done, and keeps the reader's choice": open while a step is pending; folds when every step is done; stays open when the last step fails; `defaultOpen` keeps a finished plan open; after a reader's toggle, finishing does not fold it; `onOpenChange` fires for the toggle only; `open` turns the rule off.
- Disabled: a disabled line ignores a press and keeps `aria-disabled`; it is not a tab stop; a step left still opens it.
- Running gate: with `running` on the `Plan`, the plan line and the running step set `aria-busy`; with it off, neither does and the step keeps its `circleDot` marker; with `error` and `running` on the `Plan`, nothing is busy.
- Content: a string child renders as text after the steps; a `Button` child is focusable in the open plan and absent from the tab order when folded.
- Materials: the tree under `<ThemeProvider glass>` equals the solid tree.

**`test/plan-logic.test.ts`**: `planCount`, `planProgress` and `planStepLabel` over the four statuses, an empty list and a list with a detail.

**Existing suites to extend.** `test/skins-smoke.test.tsx`: one row in the form of Collapsible's (`test/skins-smoke.test.tsx:216`), `{ name: "Plan", dir: "molecules/plan", file: "plan", props: { title: "Fix the failing build", steps: [{ title: "Reproduce the failure" }, { title: "Fix the type error", running: true }] } }`. `test/anatomy-parts-data.test.tsx`: an open plan with two steps registers `["Content", "Detail", "Indicator", "Leading", "Line", "Step", "Title"]` (the Collapsible case at `test/anatomy-parts-data.test.tsx:24-25` is the model).

**Focused commands.**

```bash
bun test ./test/plan.test.tsx ./test/plan-logic.test.ts ./test/skins-smoke.test.tsx ./test/anatomy-parts-data.test.tsx
bun test ./test/design-rules-shells.test.ts ./test/design-rules-source.test.ts ./test/design-rules-type-floors.test.ts ./test/axes.test.ts
bun test ./test/touch-target-coverage.test.ts ./test/platform-references.test.ts ./test/native-roles.test.ts
bun test ./test/docs-showcase.test.ts ./test/docs-library.test.ts ./test/detail-presentation.test.ts ./test/detail-specs.test.ts ./test/docs-platform-content.test.ts
bun test ./tools/audit/state-recipes.test.ts ./tools/audit/checklists.test.ts ./tools/docgen/doc-structure.test.ts
bun run check:api && bun run check:materials && bun run check:interactions && bun run v4:specs:check
bun run check:docs-components
bun run --cwd docs check:skins && bun run --cwd docs check:nav
bun run typecheck
```

Once per phase: `bun run docs:gen:check`, `bun run agent-docs:gen:check`, `bun run --cwd docs typecheck`, the build and `check-size`.

**By eye.** `/components/plan` and the `c-agent-trace` card's link to it: web, iOS and Android; light and dark; solid and glass (identical); 390 and 1440 wide. The four markers side by side and distinguishable without colour; the running step pulsing in phase with the plan line; the pulse stopping when `running` turns off while the step keeps its dot; the fold when the last step finishes; a long title truncating before the count; a rationale and an Approve button under the steps; the largest system font size on iOS and Android; a right-to-left run.

The report ends with the Preview block for `components/plan`.

## 11. Acceptance criteria

- [ ] `Plan`, `PlanProps` and `PlanItem` are exported from `@nannier/canvas`; `plan.logic.ts` exports nothing public.
- [ ] `Plan` renders through `Trace` and `TraceLine`, resolves steps with phase 01's `statusOf`, and repaints no status line.
- [ ] Step status precedence `error`, `running`, `pending`; plan status `error`, `running`; no string enum, no style beyond `LayoutStyle`.
- [ ] The count is the done steps over all steps and stays at the finished ones after a failure; `detail` replaces it.
- [ ] Each step's marker is `circleCheck`, `circleDot`, `circle` or `circleX` by status, and its name ends with its state word unless `accessibilityLabel` replaces it.
- [ ] A running step looks running and reports busy only while the `Plan` resolves to running.
- [ ] Uncontrolled, the plan is open while a step is left, folds when all are done unless `defaultOpen`, and keeps the reader's choice; `open` turns the rule off; `onOpenChange` reports toggles only; `disabled` blocks the reader's toggle and leaves the rule on.
- [ ] Text children are drawn in the note text; element children are laid out under the steps.
- [ ] One look on the web, iOS and Android; `PLATFORM-REFERENCES.md` has the `Shared` row; no material node in solid or glass.
- [ ] `components/plan` renders with its playground, anatomy, states and keyboard table; `plan` is declared after `task` and before `flow-editor` in `REPOSITORY_COMPONENTS`, `REPOSITORY_KEYBOARD` and `ENTRIES`; `c-agent-trace` links `plan`.
- [ ] API, materials, interactions, state recipes and audit plan registries each have their entry and their check passes.
- [ ] The focused commands of section 10 pass; the changeset is a minor naming only `@nannier/canvas`.

## 12. Risks and open questions

1. **The fold rule is always on.** shadcn.io leaves it to the app. Decided: `Plan` holds it, because a finished plan folding is the documented intent and the reader's choice must survive the app replacing the plan on every step. The way out is `open` (DECISIONS 3.4 asks a phase to name an always-on behaviour).
2. **The running step's look is gated by the plan.** shadcn.io has the app pass `running` per step only while streaming, which leaves a stopped plan's current step looking done (no status is done). Decided: the step keeps `running` as its state (it is still the step in progress, with its `circleDot` marker and "in progress" name), and `Plan`'s `running` decides whether it animates and reports busy. This keeps the shared word meaning "a unit of work in progress" (DECISIONS 3.3) and keeps the stream rule in one prop.
3. **`Plan` counts and the words are English.** The facts have the app count. Decided: `Plan` counts, because the number follows from the flags and a wrong hand count is a real failure; the words "of" and "done" are the kit's, as `Steps` composes its own (`src/organisms/steps/steps.shared.tsx:323`), and `detail` replaces them for another language. The step state words are replaced through `PlanItem.accessibilityLabel`. A set of `<state>Label` props was rejected: DECISIONS 3.5 keeps `<part>Label` for a control inside the component, and no step is a control.
4. **State words on a static list item on the web.** A step is a static `TraceLine` whose name is its `accessibilityLabel`. On iOS and Android it is one accessible element with that name (phase 01, section 6). On the web it is a list item carrying `aria-label`; not verified: that VoiceOver in Safari and NVDA in Chrome speak a list item's `aria-label` over its text. Check by ear in this phase; if one does not, the fix belongs in `TraceLine` (a hidden text child for a static line's name), for every component at once.
5. **`children`, not `footer`.** The facts call the content's tail a footer (AI Elements `PlanFooter`). Decided: `children`, because it is free content inside the folded panel (DECISIONS 3.2), and the family's `footer` names content that stays visible under a message.
6. **No `pending` on `Plan`.** A plan not started is one whose steps are all pending, which the markers already show.
7. **Default glyph `route`.** shadcn.io's demo uses a route icon on the plan line. The default is documented on `icon`; an app passes another glyph.
8. **The card scene is left alone.** The `c-agent-trace` scene is one run built from phase 01's lines and the parts phases 09 to 12 add (phase 14 adds none); a plan would make it a gallery. If the owner wants the plan in the scene, it replaces a line of the run, not adds one.
9. **Not verified.** That the anatomy specimen registers the plan line's six parts and `Step` together (phase 01, section 12 item 18 has the same open point); that `tools/audit/state-recipes.test.ts` accepts the single `disabled` recipe here (if it asks for more recipes, add them on the Usage variant against the plan line's button); the size added; that `task` exists in each registry when this lands (phase 14 adds it, and phases land in number order). The focus move on a controlled fold is no longer open: phase 01 runs it in the effect that hides the panel and tests the controlled case (`plans/ai-chat/phases/01-trace.md:385`).
