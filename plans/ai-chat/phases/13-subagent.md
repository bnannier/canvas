# Phase 13: Subagent → Subagent

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/subagent |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/subagent.md` |
| Kind | New kit component |
| Canvas exports | `Subagent`; type `SubagentProps` |
| Tier and directory | molecule, `src/molecules/subagent/` |
| Docs page | `components/subagent`, new |
| Depends on | 01 (the run line is one `TraceLine`, the calls sit in a `Trace`, the open state runs on the kit-internal `useLiveDisclosure`, and the empty test is the trace logic's `hasContent`); 10 (the page's examples, the tests and the recommended call lines are `ToolCall`) |
| Unblocks | none |
| Size | S: one component over the trace line with a one-entry text skin, a badge row, four anatomy parts, one docs page and the registry entries |
| New capability needed | none |

## 1. What the shadcn component does

Subagent shows work the agent handed to another agent as one line ("Ran the research subagent") that opens onto the tool calls the subagent made and the short report it returned. The reader can check what was done without reading the subagent's whole transcript. shadcn.io ships it as a pattern: a composition of its Trace, Code Block and Badge parts with no installable file and no props of its own. A single call is Tool; describing an agent's setup before it runs is Agent.

**Parts.**

- The run line: a disclosure whose title says "Running", "Ran" or "Failed to run" the subagent, with a status and an optional trailing duration ("48s") that keeps its width while the title truncates.
- The run line's icon: a spinner while running, a check when done.
- The run's content, in order: optional details (the model and the tool names as badges, the task as one sentence), a nested list of the subagent's tool calls, then the subagent's report as plain text.
- A nested call: running (a plain line), ran (a disclosure onto its output in a code block), or failed.

**States.**

- Running with no calls yet: a plain line, nothing to open, the running treatment.
- Running with calls: a disclosure, open; earlier calls done, the newest running.
- Preliminary output (an update the subagent streams): still running.
- Done (final output): title "Ran", no status, the report after the calls, folded.
- Failed (an error output, or still running when the chat stops): error status, "Failed to run ...", the calls made so far kept with the failed one marked.

**Behaviour rules.**

- In the AI SDK a subagent is a tool whose execution yields the subagent's growing message. The tool part is the run line, and the nested message's tool parts are the nested calls, mapped as Tool maps them. Owner: the app.
- Each update arrives as a preliminary output, and the last arrives again without the flag. The run must check the flag before reading as done, or it says "Ran" from the first update. Owner: the app.
- The run line is plain until the first call arrives, then a disclosure. Owner there: the app's composition.
- Open state is the app's in shadcn.io (`open ?? running`): open while the subagent works, folded when done, unless the reader toggled. Owner there: the app.
- Each call is added as it starts; the newest runs while earlier ones are done; on the report the title switches to "Ran", the status drops and the report follows the calls. Owner: the app.
- The details (model, tools, task, duration) are optional and left out when the title already says what was asked. Owner: the app.
- The duration never shrinks; the title truncates first. Owner: the line.
- A failed run keeps the calls made before the failure, with the failed one marked; a run still running when the chat stops is failed. Owner: the app.
- No live region: state changes are not announced, so the title must say "Running" or "Ran".

**Keyboard and accessibility.**

- The run line is a button with an expanded state; each finished call with output is a button too; running calls are plain text and not tab stops.
- The spinner, check and chevron are hidden; the shimmer is visual only; the words carry the state.
- Tab moves through the run line, then inside an open run each finished call and any visible output; Shift+Tab reverses.
- Enter or Space on a line opens or folds it.

**Data.** Tool part states `input-streaming`, `input-available`, `output-available` (with an optional preliminary flag) and `output-error`; the output is a message whose parts are the nested tool parts and a text report; details `{ model, tools, task, duration }`.

**Unverified**

- The exact markup of the details demo; the page describes it only in prose and an anatomy figure.
- The install command sits behind sign-in.

## 2. What Canvas has today

**The nearest shipped part is private to Chat.** `ActivityGroup` folds a run of rows behind one summary line (`src/organisms/chat/chat.shared.tsx:434-447`). Its open state is a local `useState` (`src/organisms/chat/chat.shared.tsx:436`), it has no status, no trailing value and no follow rule, and it unmounts its nested rows on every fold (`src/organisms/chat/chat.shared.tsx:445`), so a nested row the reader opened is closed again when the group reopens. That is the opposite of the facts' rule that nested state survives closing the parent. Phase 08 moves it onto `TraceLine`.

**Badges.** `Badge` takes `secondary` (`src/atoms/badge/badge.shared.tsx:178`), `small`, the 18 px pill under an 11/14 label (`src/atoms/badge/badge.shared.tsx:93`, `src/atoms/badge/badge.styles.ts:38`), `mono` (`src/atoms/badge/badge.shared.tsx:194`) and `truncate`, which keeps a label on one line and lets the pill shrink with an ellipsis (`src/atoms/badge/badge.shared.tsx:170-172`). `BadgeGroup` is the wrapping row with the hand-off's 6 px gap by default (`src/atoms/badge/badge.shared.tsx:532`); given an `accessibilityLabel` it becomes a named `group` (`src/atoms/badge/badge.shared.tsx:565-575`). Badge aliases the web skin on both platforms (`src/atoms/badge/badge.styles.ts:84-85`), so a shell imports it directly.

**Text in content.** The family's content text is 14/21 in `muted-foreground`, Chat's `assistant` activity type (`src/organisms/chat/chat.styles.ts:134`), which phase 01 takes for a string child of a line's panel (`plans/ai-chat/phases/01-trace.md:326`). Shells read tokens through `useTheme()` (`src/style/theme.tsx:344`) and draw text with the kit `Text` from the style hub, as Badge does (`src/atoms/badge/badge.shared.tsx:6`).

**A component that keeps the web skin everywhere.** Chat's skins are the web object on both platforms (`src/organisms/chat/chat.styles.ts:157-158`).

**From phase 01 (not in the tree yet).**

- `TraceLine`: kinds by props (non-empty `children` make it expandable, otherwise static text, `plans/ai-chat/phases/01-trace.md:346-353`), `running` and `error` with `error` first, `detail` that never shrinks, `icon`, `mark`, and controlled or uncontrolled `open` (`plans/ai-chat/phases/01-trace.md:200-245`); the content panel, whose children sit 8 apart (`plans/ai-chat/phases/01-trace.md:326`) and which publishes `CELL_AXIS`, so a FILL child spans it and a HUG child sits at its start (`plans/ai-chat/phases/01-trace.md:334`).
- `Trace`, which makes each line inside it a list item (`plans/ai-chat/phases/01-trace.md:389`).
- Closed content mounts at the first open and then stays mounted (`plans/ai-chat/phases/01-trace.md:364`).
- `useLiveDisclosure` (`plans/ai-chat/phases/01-trace.md:355-362`) and `hasContent(children)` (`plans/ai-chat/phases/01-trace.md:441`), both kit-internal.

**From phase 10 (not in the tree yet).** `ToolCall`: one call as a `TraceLine` with `running`, `error`, `denied`, `pending`, an `output` block capped at twelve lines, and "nothing to show is plain text" (`plans/ai-chat/phases/10-tool.md:182-244`; the kind rule at `plans/ai-chat/phases/10-tool.md:250`; the cap at `plans/ai-chat/phases/10-tool.md:296-299`). It is the subagent's call line.

**Missing.** A line for delegated work that holds the subagent's calls and its report, follows the run, and keeps each call's state across folds.

## 3. Conversion decisions

**Parts and props**

| shadcn.io | Canvas |
|---|---|
| Outer `Trace` | not part of this component: a `Subagent` is one line; inside a reply's `Trace` it is a list item |
| `TraceCollapsible`, `TraceCollapsibleTrigger`, `TraceLine` (the run line) | `Subagent`, whose root is one `TraceLine` |
| Run line `status` running | `running` |
| Run line `status` error | `error` |
| Run line with no status | neither flag: done |
| Run line title ("Running", "Ran", "Failed to run the ... subagent") | `title: string`, required, written by the app |
| `TraceDescription` (duration) | `detail` |
| `TraceIcon` spinner while running, check when done | `icon?: IconName`, default `bot` (`src/atoms/icon/icon.glyphs.ts:198`), kept in every status; `mark` for an app-owned logo. The spinner and the check are dropped (phase 01, section 12 item 4): the ink and the words carry the state |
| `TraceCollapsibleContent` | the line's content, built by the component in a fixed order |
| Badge: model name | `model?: string`, drawn as a `Badge secondary small mono truncate` |
| Badge: tool names | `tools?: readonly string[]`, one badge each, after the model |
| Task as one sentence | `task?: string`, 14/21 muted text under the badges |
| Nested `Trace` of the subagent's tool calls | `children`: `ToolCall` or `TraceLine` elements, wrapped by the component in a `Trace` named by `label` |
| Nested call with output, a collapsible over a Code Block | `ToolCall` with `output` |
| The subagent's report as plain text | `report?: ReactNode`; a string is drawn as 14/21 muted text after the calls |
| `className`, Tailwind `flex flex-col gap-3` in content | dropped: the content panel lays its children 8 apart (phase 01) |

**States**

| shadcn.io | Canvas |
|---|---|
| Running with no calls | `running` with nothing to show: a static line with the running treatment |
| Running with calls, open | `running` with calls: the line opens by itself (section 6) |
| Preliminary output, still running | the app keeps `running` until the final output |
| Done, folded, report after calls | no flag, `report`; the line folds when `running` turns off, unless the reader toggled |
| Failed, calls kept, the failed one marked | `error` on the run, `error` on that `ToolCall`; the calls stay as the app passes them |
| Each nested call: running, ran, failed | the call line's own `running`, none, `error` |

**Behaviour, keyboard and accessibility**

| shadcn.io rule | Canvas |
|---|---|
| The tool part is the run line, the nested message's tool parts the calls | the app renders one `ToolCall` child per nested tool part, keyed by its call id |
| Check the preliminary flag before reading as done | the app's mapping; the docs page carries it as a table (section 6) |
| Plain until the first call, then a disclosure | the line is a disclosure once it has anything to show: a call, the report, or a detail (section 12, item 2) |
| Open while working, folded when done, the reader's choice wins; held in app state | built in: the component runs `useLiveDisclosure` with `live` on and the app's `running`. An app with its own rule passes `open` |
| Add each call as it starts; on the report switch to "Ran" | the app's props on each render |
| Details optional, left out when the title says what was asked | `model`, `tools` and `task` are optional; the docs say when to leave them out |
| Duration never shrinks; title truncates first | `TraceLine`'s `detail` |
| Failed run keeps its calls; running when the chat stops is failed | the app's mapping to `error` |
| No live region; the words say Running or Ran | the same; `running` also sets busy |
| Run line and finished calls are buttons with an expanded state; running calls are plain text | phase 01's expandable and static kinds |
| Spinner, check and chevron hidden; shimmer visual only | the glyph and chevron are hidden (phase 01); no spinner or check is drawn |
| Tab order; Enter or Space toggles | phase 01's keyboard map |
| Nested disclosure state survives closing the parent | phase 01's mounting rule: content stays mounted after its first open |

**Browser-only mechanisms, composed parts and dependencies**

| shadcn.io | Canvas |
|---|---|
| CSS shimmer on the title | phase 01's running treatment, an opacity loop on one shared channel |
| CSS spinner animation | dropped with the spinner; the shared running treatment is the one loop |
| CSS height animation | phase 01: `LayoutAnimation` on the reader's toggle on iOS and Android, immediate on the web; a fold that `running` causes lands at once |
| Tab-order semantics | the kit `Pressable` on interactive lines; static lines and text are `View`s and `Text` |
| Tailwind flex column in the content | the content panel's own column, 8 apart |
| Composed from Trace | `Trace`, `TraceLine` |
| Composed from Code Block | through `ToolCall`'s output blocks; this component imports no `CodeBlock` |
| Composed from Badge | `Badge` and `BadgeGroup`, imported directly |
| Composed from Message, Bubble, Message Scroller | not composed: a run reaches a thread as a row's `body` (section 9) |
| Dependency: lucide `CircleCheckIcon` (examples) | kit glyphs; the default is `bot` |
| Dependency: AI SDK async generator tool, `readUIMessageStream`, preliminary outputs (example) | dropped from the kit: the app maps its parts onto the props |
| Data: `{ model, tools, task, duration }` | `model`, `tools`, `task`, and `detail` for the formatted duration |
| Data: the state mapping table | the app's (section 6) |

**Slots.** The facts name four things inside a run: details, calls, a report, and a duration on the line.

- **The agent's name or type stays in `title`.** The facts' examples name the agent in the title ("Ran the research subagent"), and their details carry the model and the tools, not the agent's name. A badge repeating "research" under that title adds nothing. An app whose title cannot name the agent writes a fuller title.
- **The model and the tools are typed strings, drawn as badges by the component.** They are one fixed shape (a name), so they are data (DECISIONS section 3.2). The component owns their look: one secondary, small, mono badge each, in a `BadgeGroup` named by `detailsLabel`, so every subagent in an app reads the same.
- **The task is a string.** It is one sentence the component sets in the content type. It is not `description`: the family's `description` is a second line under a title (DECISIONS section 3.5), and this sentence lives inside the content, visible only when the run is open.
- **The calls are children.** Each call is a `ToolCall` (or any family line), whose own output, status and open state the component must not repaint. The component wraps them in a `Trace`.
- **The report is a `ReactNode`.** A string is drawn as muted text with its line breaks kept; an app that wants formatting passes a `Markdown` node. `Subagent` must not import `Markdown`, which lives in the Chat organism.

**The status is never derived.** `running` and `error` are the app's, passed to the line, which resolves `error` first. The raw `running` drives the open state.

**Names.** `Subagent` is fixed by DECISIONS section 2. `label` names the calls list (the family's word for a list), `detailsLabel` names the badge group (a `<part>Label`, DECISIONS section 3.5). `task`, `model`, `tools` and `report` are the facts' own words. No companion type: the details are flat props, the calls are elements.

**State.** The app owns the status, the title, the details, the calls, the report and the duration. The component owns the open state when uncontrolled, the reader's choice, the follow rule, and which content has mounted.

## 4. Canvas API

```ts
import type { ReactNode } from "react";
import type { IconName } from "../../atoms/icon/icon.glyphs.js";
import type { LayoutStyle } from "../../style/index.js";

/**
 * Work the agent handed to another agent, as one line that opens onto the subagent's
 * calls and the report it returned. FILL: it spans the parent it is given.
 */
export interface SubagentProps {
  /**
   * The run, with its state in the words: "Running the research subagent",
   * "Ran the research subagent", "Failed to run the research subagent".
   */
  title: string;
  /** A short trailing value on the run line, usually the duration ("48s"). It never shrinks. */
  detail?: string | number;
  /** The run line's leading kit glyph, kept in every status. @default "bot" */
  icon?: IconName;
  /** A leading mark the app owns (the subagent's provider logo). Wins over `icon`. */
  mark?: ReactNode;

  // Details (optional; leave them out when the title already says what was asked).
  /** The model the subagent ran on, shown as the first badge: "anthropic/claude-sonnet-4.5". */
  model?: string;
  /** The tools the subagent could call, one badge each after the model. */
  tools?: readonly string[];
  /** What the subagent was asked to do, in one sentence under the badges. */
  task?: string;

  // Content.
  /** The subagent's calls, in the order they started: `ToolCall` or `TraceLine` elements. */
  children?: ReactNode;
  /**
   * What the subagent returned, after its calls. A string is drawn as plain muted text
   * with its line breaks kept; pass a node to format it.
   */
  report?: ReactNode;
  /** Names the list of calls for assistive technology, for example "Research calls". */
  label?: string;
  /** Names the group of model and tool badges. @default "Model and tools" */
  detailsLabel?: string;

  // Status (precedence: error, then running; none is done).
  /** The subagent is working: the title takes the running treatment, the line reports busy and opens. */
  running?: boolean;
  /** The run failed: the line takes the destructive ink. Say so in `title`. */
  error?: boolean;

  // Disclosure.
  /** Controlled open state. When passed, the line no longer opens or folds by itself. */
  open?: boolean;
  /** Initial open state when uncontrolled and not running. @default false */
  defaultOpen?: boolean;
  /** Called with the reader's choice when they open or fold the run. */
  onOpenChange?: (open: boolean) => void;
  /** The run line ignores input and is skipped by Tab. It still opens and folds with `running`. */
  disabled?: boolean;

  /** Replaces the run line's composed accessible name (the title, then the detail). */
  accessibilityLabel?: string;
  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width. */
  style?: LayoutStyle;
}
```

**Axes.** Status: `error`, then `running`; none is done. The line resolves it (phase 01's `statusOf`); `Subagent` adds no resolver and no axes subject. No `pending`: a run is listed once it has started. `disabled` is an orthogonal state.

**State.** `open` controlled, `defaultOpen` uncontrolled, `onOpenChange(open)` in both. Uncontrolled, the run is open while `running` and folds when it turns off, until the reader's first toggle, which wins from then on. This follow rule is always on (section 12, item 3).

**Sizing.** FILL, through the root `TraceLine`. Inside the content panel the calls' `Trace` is FILL, the badge row wraps at the panel's width and each badge hugs. No measure axis.

**Examples.**

```tsx
<Subagent
  running={run.running}
  error={run.failed}
  title={run.running ? "Running the research subagent" : run.failed ? "Failed to run the research subagent" : "Ran the research subagent"}
  detail={run.running ? undefined : run.duration}
  report={run.report}
>
  {run.calls.map((call) => (
    <ToolCall key={call.id} icon="terminal" running={call.running} error={call.failed} title={call.title} output={call.output} />
  ))}
</Subagent>
```

```tsx
<Subagent
  title="Ran the research subagent"
  detail="48s"
  model="anthropic/claude-sonnet-4.5"
  tools={["runCommand", "readFile"]}
  task="Find where the cache key is built and why it misses on reload."
  report="The key omits the locale, so a reload in another language misses the cache."
  defaultOpen
>
  <ToolCall icon="terminal" title="Ran rg cacheKey" detail="0.3s" output={matches} />
  <ToolCall icon="fileText" title="Read src/cache.ts" detail="120 lines" output={source} />
</Subagent>
```

```tsx
<Trace label="Agent steps">
  <ToolCall icon="terminal" title="Ran git status --short" output={status} />
  <Subagent error title="Failed to run the review subagent" detail="12s">
    <ToolCall icon="fileText" title="Read button.tsx" output={source} />
    <ToolCall icon="terminal" error title="Failed to run pnpm lint" ansi output={stderr} />
  </Subagent>
</Trace>
```

## 5. Anatomy and look

**Anatomy parts.** The run line registers phase 01's six parts, because `Subagent` opens no `AnatomyScope` of its own: `Line`, `Leading`, `Title`, `Detail`, `Indicator`, `Content`. It adds four: `Details` (the badge row), `Task` (the sentence), `Steps` (the calls' `Trace`) and `Report`. It takes each with `useAnatomyPart` (`src/style/anatomy.tsx:90-92`) before the line's scope and wraps the node in `<AnatomyPart part={...}>` (`src/style/anatomy.tsx:114-117`), which measures below that scope; the badges and the call lines register nothing, because they sit inside the scope (`src/style/anatomy.tsx:99-102`).

**Metrics.**

| Part | Metric | Source |
|---|---|---|
| Run line | phase 01's: 14/20 title, mono 12 detail, 16 px leading glyph, 12 px chevron, touch floors | `plans/ai-chat/phases/01-trace.md:317-330` |
| Content panel | phase 01's: 4 below the row, 2 px start rule in `border`, `paddingStart` 12, `marginStart` 8, children 8 apart | `plans/ai-chat/phases/01-trace.md:326` |
| Details | `BadgeGroup` at its default gap, 6; each badge `secondary small mono truncate`: 18 tall under an 11/14 mono label | `src/atoms/badge/badge.shared.tsx:532`; `src/atoms/badge/badge.styles.ts:38` |
| Task | 14/21 in `muted-foreground` at the face's default weight (the source sets none), wraps | `src/organisms/chat/chat.styles.ts:134`, the type phase 01 gives a panel string |
| Steps | a `Trace` in the panel: lines 4 apart, 22 px in from the run's start | phase 01 |
| Report | a string in the Task's type; a node as given | `src/organisms/chat/chat.styles.ts:134` |

The order in the panel is Details, Task, Steps, Report; a part with nothing to show renders nothing and takes no gap.

**Inks.** Phase 01's: a running title in `foreground` with the shared loop, a done title in `muted-foreground`, an error title in `destructiveText(tokens)` (`src/style/destructive-text.ts:5-7`). The badges keep their secondary ink in every status of the run.

**Skins.** One look on the three platforms (DECISIONS section 6): neither iOS nor Material 3 ships a control for delegated agent work. `Subagent` has one skin entry, the text style for the task and the report, in `subagent.styles.ts`, with `iosSkin` and `androidSkin` the web object, as Chat's are (`src/organisms/chat/chat.styles.ts:157-158`). It composes `Trace`, `TraceLine`, `Badge` and `BadgeGroup`, each the web build everywhere (`src/atoms/badge/badge.styles.ts:84-85`), so no part is injected and `docs/src/core/platform-skins.ts` is unchanged. Each platform's own face comes from the kit `Text`.

**Materials.** The run line is ink in content and paints no pane, wash or rim in solid or glass (DECISIONS section 8). The task and the report are text. Each badge is a kit `Badge` and owns its control-layer material; each call's blocks own theirs. With glass off the tree holds no material node of this component's own. Manifest role `inherited`.

**Parity.** The hand-off draws no subagent run and has no `K.def` for one. The component is declared in `tools/v4/repository-components.ts` and its detail spec is derived from that declaration (section 8).

## 6. Behaviour

**What it renders.**

```tsx
// props destructured, with detailsLabel = "Model and tools"
const { tokens } = useTheme();
const [shown, setShown] = useLiveDisclosure({ open, defaultOpen, onOpenChange, live: true, running });
const detailsPart = useAnatomyPart("Details");
const taskPart = useAnatomyPart("Task");
const stepsPart = useAnatomyPart("Steps");
const reportPart = useAnatomyPart("Report");
const hasBadges = !!model || (tools?.length ?? 0) > 0;
const hasCalls = hasContent(children);
const hasReport = hasContent(report);
const content = hasBadges || !!task || hasCalls || hasReport;
<TraceLine title={title} detail={detail} icon={icon ?? "bot"} mark={mark} running={running} error={error}
  open={shown} onOpenChange={setShown} disabled={disabled}
  accessibilityLabel={accessibilityLabel} testID={testID} style={style}>
  {content ? (
    <>
      {hasBadges ? <AnatomyPart part={detailsPart}><BadgeGroup accessibilityLabel={detailsLabel}>{/* model, then each tool */}</BadgeGroup></AnatomyPart> : null}
      {task ? <AnatomyPart part={taskPart}><Text style={skin.text(tokens)}>{task}</Text></AnatomyPart> : null}
      {hasCalls ? <AnatomyPart part={stepsPart}><Trace label={label}>{children}</Trace></AnatomyPart> : null}
      {hasReport ? <AnatomyPart part={reportPart}>{typeof report === "string" ? <Text style={skin.text(tokens)}>{report}</Text> : report}</AnatomyPart> : null}
    </>
  ) : undefined}
</TraceLine>
```

The line is always controlled by the component, so the rule runs once, here. Each badge is `<Badge secondary small mono truncate>`, the model first, keyed by position.

**State machine.**

| `running` | something to show | The run line |
|---|---|---|
| on | no | plain text "Running the research subagent" with the running treatment, busy; no tab stop, no chevron |
| on | yes | a button, `aria-expanded="true"`, the content growing under it, the newest call running |
| off | yes | a button reading "Ran the research subagent", the duration after it, folded |
| off, `error` | yes | the same, in the destructive ink, reading "Failed to run ..." |
| off | no | plain text; nothing to open |

- The first call (or detail) changes the run from static to expandable on the same mounted line; the follow rule already holds it open, so the call appears without a toggle.
- When `running` turns off the run folds, unless the reader toggled it; then it stays where they put it.
- A failed run folds like a finished one; the destructive ink and the words say it failed, and the failed call keeps its own `error` inside.
- With `open` passed, the follow rule is off and the run shows `open`.
- `onOpenChange` reports the reader's toggles only, never an open or fold `running` causes.
- `disabled` blocks the reader's toggle; `running` still opens and folds the run.

**Nested state survives the parent.** The run's content mounts at the first open and stays mounted (phase 01). A call the reader opened inside the run, its output's scroll position and anything focused inside it survive the run folding and opening again. Each call needs a stable `key` (its call id), so a call that changes from "Running" to "Ran" is the same mounted line.

**The app's mapping** (documented on the page, not coded in the kit):

| Tool part of the subagent | Props |
|---|---|
| `input-streaming` or `input-available`, the chat streaming | `running`, title "Running the ... subagent" |
| `output-available` with the preliminary flag | `running`; the nested message's tool parts as `ToolCall` children |
| `output-available` without the flag | no status, title "Ran the ... subagent", `detail` the duration, `report` the nested message's text |
| `output-error`, or not yet output when the chat stops | `error`, title "Failed to run the ... subagent"; keep the calls made so far, the failed one with its own `error` |

**Streaming.** The component draws what it is given on each render. A new call is a new child; a call's status and title change on the same mounted child; the report appears when the app passes it. Following the end of a growing output is `CodeBlock`'s (inside `ToolCall`); keeping the thread's end in view is `MessageScroller`'s.

**Keyboard.**

| Key | Effect |
|---|---|
| Tab, Shift+Tab | Moves to the run line, then inside an open run to each finished call and into an open call's output (its copy control, a capped block). Running calls, text and closed content are skipped |
| Enter, Space | Opens or folds the run or a finished call |

**Focus.** A toggle leaves focus on the run line. A fold that `running` causes reaches the line as a change of its controlled `open`; if focus is inside the content at that moment, phase 01's line moves it to the run's row first, in the effect that hides the panel, which runs for a change of the controlled `open` as for the reader's toggle (`plans/ai-chat/phases/01-trace.md:385`; section 12, item 5).

**Roles, names, live regions.** Inside a `Trace` the run line is a list item. Once it has something to show it is a button with an expanded state, named "title, detail"; `accessibilityLabel` replaces that. The badge row is a `group` named by `detailsLabel`, each badge read as its text. The task and a string report are plain text. The calls are a list named by `label` when given; each call is a list item and a button or text by its own kind. `running` sets busy on the run line. `error` rests on the title's words. The glyph, the mark and the chevron are hidden. No live region: a new call, the report and the change to "Ran" are not announced.

**Pointer and touch.** Phase 01's: hover ink where a pointer hovers; an interactive line reaches 44 on iOS and 48 on Android; a static line stays text height. The badges are not interactive. No overlay, so no phone presentation.

## 7. Motion

Nothing of its own. The running title pulses on `TraceLine`'s one shared loop, whose numbers live in `TRACE_RUNNING` in `src/molecules/trace/trace.motion.ts`, the file phase 01 creates. The chevron rotates through phase 01's indicator; the reader's toggle eases through `LayoutAnimation` on iOS and Android and is immediate on the web; an open or fold that `running` causes lands at once (`plans/ai-chat/phases/01-trace.md:421-427`). No spinner is drawn, so there is no second loop. Under Reduce Motion the title holds at full ink and every reveal lands at once.

This phase holds no motion number and changes no tunable file: `subagent.styles.ts` holds one text style and is a skin module, never a tuning source (DECISIONS section 7). It owes no card, route or evidence row.

## 8. Work breakdown

Follow `plans/ai-chat/briefs/kit-conventions.md` section 14.2; the steps below name what is specific to this phase.

1. **Size baseline** (DECISIONS section 10). Run `bun run build` and `bun run check-size` before any change and note the three whole-kit gzip figures against `JS_MAX_GZIP` (`scripts/check-size.ts:153`).
2. **Skin.** Create `src/molecules/subagent/subagent.styles.ts`, importing `type SubagentSkin` from the shell (step 3 declares `export interface SubagentSkin { text: (tokens: ColorTokens) => TextStyle }`), the Collapsible form (`src/molecules/collapsible/collapsible.styles.ts:6`): `webSkin: SubagentSkin` with `text: (t) => ({ fontSize: 14, lineHeight: 21, color: t["muted-foreground"] })` and a comment naming its source (`src/organisms/chat/chat.styles.ts:134`), then `export const iosSkin = webSkin; export const androidSkin = webSkin;` under a comment that no platform ships a control for this job.
3. **Shell.** Create `src/molecules/subagent/subagent.shared.tsx`: `SubagentProps` with the JSDoc and group comments of section 4, the kit-internal `SubagentSkin` interface (not re-exported by the entries), and `export function createSubagent(skin: SubagentSkin)` returning the component of section 6. Imports: `Text`, `useTheme` and the types `ColorTokens`, `TextStyle` and `LayoutStyle` from `../../style/index.js`; `useLiveDisclosure` from the same hub; `useAnatomyPart` and `AnatomyPart` from `../../style/anatomy.js`; `Trace` and `TraceLine` from `../trace/trace.js`; `hasContent` from `../trace/trace.logic.js` (phase 01's pure module, imported by path); `Badge` and `BadgeGroup` from `../../atoms/badge/badge.js`. Each composed component is one build on every platform, so the direct imports pass the shell rule (`test/design-rules-shells.test.ts:82`). Decide "something to show" from destructured locals, not from a chain on the props object, so the resolver scan reads no axis. No `Platform.OS`.
4. **Entries.** Create `subagent.tsx`, `subagent.ios.tsx` and `subagent.android.tsx` in the same directory: `export const Subagent = createSubagent(webSkin);` (the platform skin in the other two), a JSDoc summary on the web export ("Work the agent handed to another agent, as one line that opens onto its calls and its report."), which the API check requires (`tools/api/README.md:58-62`), and `export type { SubagentProps } from "./subagent.shared.js";` in all three. The divergence reader proves the three builds the same because both skins alias the web skin, as for Avatar, whose entries build from `iosSkin` and `androidSkin` (`src/atoms/avatar/avatar.ios.tsx:9-10`) that alias `webSkin` (`src/atoms/avatar/avatar.styles.ts:56-57`).
5. **Barrel.** Add `export * from "./subagent/subagent.js";` to `src/molecules/index.ts` in alphabetical place, after the `stats` line (`src/molecules/index.ts:18`).
6. **Page.** Create `src/molecules/subagent/subagent.md` (`plans/ai-chat/briefs/kit-conventions.md` section 10.1; examples per `.agents/skills/canvas-example-style`; no style passed anywhere; no example names a mobile platform).
   - Intro: work the agent handed to another agent, as one line that opens onto the subagent's calls and the report it returned. When to use `ToolCall` (one call) and `ChainOfThought` (several calls of the same agent); describing an agent's setup before it runs is not this component's job, and no later phase's component is named, because phases land in number order and those pages do not exist yet. The app sets `running` and `error` and writes the title's tense.
   - `## Usage`: the second example of section 4 (finished, `defaultOpen`, with `model`, `tools`, `task`, two calls and a `report`), so the playground and the anatomy specimen show all ten parts.
   - `## Variants`, one fence each: `### Running` (a `Ticker`, the helper at `docs/src/core/live-state.tsx:184`, stepping through a run with no calls, one call running, two calls with the second running, then "Ran" with the report); `### Without details` (the title alone says what was asked, so no `model`, `tools` or `task`); `### Failed` (the third example of section 4, without the outer `Trace`); `### Formatted report` (a `Markdown` node as `report`); `### Controlled` (`open` and `onOpenChange` in a `Stateful`); `### Disabled` (`<Subagent disabled title="Ran the research subagent" detail="48s">` over two finished `ToolCall` calls, which step 10's state recipe names). A fence holds only names the live scope has, so every output a section 4 example takes from a variable (`matches`, `source`, `stderr`, `run`) is written as a literal string, or as literal props and `ToolCall` elements, in the fence.
   - `## Do & Don't`: a `Subagent` for delegated work against one `ToolCall` whose output is the subagent's whole transcript; "Running" and "Ran" in the title against one fixed title; details only when the title does not say what was asked against a task sentence that repeats the title.
   - A prose section, "Mapping your tool part", with the mapping table of section 6, including the preliminary flag.
7. **Docs registration.** `docs/src/core/data/components.ts`: add `{ slug: "subagent", name: "Subagent", category: "Molecules", stageAlign: "start" },` directly after the `chain-of-thought` row and before the `flow-editor` row (`docs/src/core/data/components.ts:11`). `docs/src/data/nav.config.json`: add `{ "slug": "subagent", "label": "Subagent", "icon": "bot" }` to the "Surfaces & data" group (`docs/src/data/nav.config.json:402`) directly after the `chain-of-thought` entry; `bot` is the kit glyph (`src/atoms/icon/icon.glyphs.ts:198`, `docs/src/data/nav.ts:9-11`). `docs/src/core/live-scope.ts`: add `Subagent` to the kit import and to the scope object, as `FlowEditor` is (`docs/src/core/live-scope.ts:49`, `docs/src/core/live-scope.ts:221`).
8. **Repository filing.** In `tools/v4/repository-components.ts`, inside the `REPOSITORY_COMPONENTS` literal (`tools/v4/repository-components.ts:42`), directly after the `chain-of-thought` entry and before the `"flow-editor"` entry, add:

   ```ts
   subagent: {
     section: "Surfaces & data",
     after: "chain-of-thought",
     props: "SubagentProps",
     tier: "molecule",
     spec: {
       k: "title=Ran the research subagent;detail=48s;icon:bot|users|sparkles=bot;@Status:-|running|error;model=anthropic/claude-sonnet-4.5;task=Find where the cache key is built.;defaultOpen?1;disabled?",
       st: "-|hover|focus|disabled",
       an: ["Line", "Leading", "Title", "Detail", "Indicator", "Content", "Details", "Task", "Steps", "Report"],
       kb: "trace",
       w: "fill",
     },
   },
   ```

   `icon` is an enum knob and not the `^=` slot knob, because the prop takes a glyph name (`tools/v4/derive-detail-specs.ts:175-177`); `users` and `sparkles` are kit glyphs (`src/atoms/icon/icon.glyphs.ts:1991`, `src/atoms/icon/icon.glyphs.ts:1697`). The text knobs hold no `;`, `|` or `=`. `kb: "trace"` reuses phase 01's keyboard table; the derivation fails only when no table has the key (`tools/v4/derive-detail-specs.ts:308`), so no `REPOSITORY_KEYBOARD` row is added.
9. **The card.** In `REPOSITORY_CARDS`, in the `c-agent-trace` card phase 01 created, append `"subagent"` to `links` after `"chain-of-thought"` and `"Subagent"` to `groupNames` after `"ChainOfThought"`. Leave the scene in `docs/src/sections/data.tsx` alone: it already shows nested agent work as one folded summary over tool calls, and a second folded summary of the same shape would make the card a gallery (DECISIONS section 9). Then `bun tools/v4/derive-showcase.ts`.
10. **Generators, references and registries.**
    - `bun run v4:specs`, then `bun tools/v4/derive-showcase.ts`, then `bun run docs:gen`.
    - `PLATFORM-REFERENCES.md`, beside the `chain-of-thought` row: `| subagent | Shared | Built | (none: iOS has no control for delegated agent work; a summary row over a list and a paragraph is composed from a disclosure and text) | (none: Material 3 has no component for delegated agent work; it is composed from list items and text) | [subagent (Web)](https://www.shadcn.io/ui/subagent) (shadcn.io Subagent: one line for work handed to another agent that opens onto its tool calls and the report it returned) |`.
    - `tools/api/manifest.ts`, in the `// src/molecules` block in alphabetical place, after `StatsProps` (`tools/api/manifest.ts:281`) and before phase 10's `ToolCall` entries: `Subagent: { kind: "component", docs: "components/subagent" }` and `SubagentProps: { kind: "type", docs: "components/subagent" }`. `bun run check:api --write-snapshot`, then `bun run check:api`.
    - `tools/materials/manifest.ts`, in the form of the `Divider` entry (`tools/materials/manifest.ts:25`): `{"name": "Subagent", "tier": "molecules", "family": "subagent", "docsRoute": "components/subagent", "roles": ["inherited"], "target": "I one run TraceLine, its task and report text, a Trace of the app's calls; the model and tool Badges and each call's blocks own their material.", "unpaintedVariants": "No pane, wash or rim on the run line or its text in any status; the running title animates opacity only.", "verification": ["inherited-composition", "semantic-state"]}`. `bun run check:materials`.
    - `tools/interactions/registry.ts`: add `"subagent"` to `inventory` (`tools/interactions/registry.ts:3`) and two `evidence` rows in the form of `tools/interactions/registry.ts:17`, both `components: ["subagent"]`, `layer: "unit-web"`, `file: "test/subagent.test.tsx"`, whose `test` strings are the literal titles of active tests (`tools/interactions/check.ts:13-17`): `{ id: "subagent-follow", test: "a run opens while it works, folds when it ends, and keeps the reader's choice" }` and `{ id: "subagent-nested", test: "a call opened inside a run stays open when the run folds and opens again" }`. `bun run check:interactions`.
    - `e2e/support/state-recipes.ts`: `subagent: { disabled: disabled("disabled", byRole("button", /^Ran the research subagent/)) }`, in the form of `collapsible`'s disabled recipe (`e2e/support/state-recipes.ts:2315-2321`). `disabled` handed to `TraceLine` is a disabled state for the audit (`tools/audit/interaction-signals.ts:36-46`), so a `static` entry is not allowed. The shell reads no `useHover`, so the pinned list at `tools/audit/state-recipes.test.ts:152` does not change. Run `bun test ./tools/audit/state-recipes.test.ts`; if it asks for a focus or press recipe, add the one its message names on the same target.
    - `tools/audit/plan-specifics.ts`, in the form of the `collapsible` row (`tools/audit/plan-specifics.ts:241`): `{ slug: "subagent", families: ["data-display"], native: "shared", specifics: ["one run TraceLine whose content is details, task, the app's calls, then the report", "status precedence error, running; the app writes the title's tense", "opens while running and folds when it ends until the reader toggles", "a run with nothing to show is plain text", "calls stay mounted across folds and keep their open state"] }`.
    - Axes: none. The shell has no first-match chain; status is resolved by `TraceLine`. If `bun test ./test/axes.test.ts` reports a site in the shell, list it in `tools/axes/not-axes.ts` with the reason.
11. **Tests.** Section 10.
12. **Generated references.** `bun run agent-docs:gen`.
13. **Size.** Build and measure again; report the delta of the three whole-kit figures. Raise `JS_MAX_GZIP` in the same commit, in the file's before-and-after comment form, only if the kit crosses it.
14. **Changeset.** Create `.changeset/subagent.md`, `"@nannier/canvas": minor`: "Add `Subagent`: work the agent handed to another agent, as one line that opens onto the subagent's calls and the report it returned. It shows the model and tools as badges and the task as a sentence when given, opens while `running` and folds when the run ends unless the reader has toggled it, and keeps each call the reader opened across folds. Calls are `ToolCall` or `TraceLine` elements; the app writes the title. Minor justification: one new public component (`Subagent`) with its type (`SubagentProps`). Chat is unchanged."
15. **Verify** (section 10) and end the report with the Preview block for `components/subagent`.

No row in `tools/tokens/shape-roles.ts` or `tools/tokens/type-roles.ts` (no corner, no text under 12 px), no three-up registration, no harness route and no tuning source.

## 9. Chat integration

A run is a row's `body` (phase 08's slot on `ChatMessageData`, rendered under `content`, outside any bubble, in the row's stretching content column (86 percent of the thread in the default layout, the reading column less the 4 px inset in `assistant`, the full width in `terminal`; phase 08, section 5)):

```tsx
const rows: ChatMessageData[] = [
  { id: "t4-intro", role: "assistant", content: "I'll hand the search to a research subagent." },
  { id: part.toolCallId, role: "assistant", content: "",
    body: (
      <Subagent running={run.running} error={run.failed} title={run.title} detail={run.duration} report={run.report}>
        {run.calls.map((call) => <ToolCall key={call.id} icon={call.icon} running={call.running} error={call.failed} title={call.title} output={call.output} />)}
      </Subagent>
    ) },
  { id: "t4-answer", role: "assistant", content: answer, streaming: replying },
];
```

- Order inside a turn is the order of rows: text, the run, the answer.
- The row's `id` is the subagent's tool call id, so the run stays mounted from "Running" to "Ran" and keeps the reader's choice and every opened call.
- Several delegated runs in one turn read best as one row whose `body` is a `Trace` of `Subagent`s, so they form one list.
- Chat reads nothing from the run and passes it nothing.

Nothing in Chat changes in this phase.

## 10. Tests and verification

**`test/subagent.test.tsx`** (a new file this phase creates; web entry, inside `ThemeProvider`, state read through `aria-*`; calls are `ToolCall` and `TraceLine` elements):

- Nothing to show: with `running` and no calls, details or report, the run is text with no button role and no tab stop, and sets `aria-busy`.
- Follow, titled exactly "a run opens while it works, folds when it ends, and keeps the reader's choice": the first call makes the run a button that is already open; turning `running` off folds it; after a reader's fold during a second run it stays folded; `onOpenChange` fires on the toggle and not on the automatic open or fold.
- Nested state, titled exactly "a call opened inside a run stays open when the run folds and opens again": open the run, open a `ToolCall`, fold and reopen the run, the call is still open and its output block is in the tree.
- Order: with every slot given, the panel holds the badge group, the task, the calls list and the report, in that order.
- Details: the group is named "Model and tools" by default and by `detailsLabel` when given; the model badge comes first; `tools={[]}` and no `model` render no group.
- Report: a string renders as text with its line break kept; a node renders as given; an empty string renders nothing.
- Details alone make the run expandable.
- Status: `error` with `running` draws the error ink and sets no `aria-busy`; `running` alone sets it.
- Controlled `open` turns the follow rule off; `disabled` blocks the toggle while `running` still opens it.
- Defaults: the leading glyph is `bot`; `mark` wins over `icon`; `accessibilityLabel` replaces the name; inside an outer `Trace` the run is a list item.
- Materials: the tree under `<ThemeProvider glass>` holds no material node of the run's own (the badges' material is theirs).

**Existing suites to extend.** `test/skins-smoke.test.tsx`: one row (the test renders it from each of the three entries, `test/skins-smoke.test.tsx:421`) in the form of Collapsible's (`test/skins-smoke.test.tsx:216`), `{ name: "Subagent", dir: "molecules/subagent", file: "subagent", props: { title: "Ran the research subagent", detail: "48s", model: "a-model", tools: ["readFile"], task: "Find the cache key.", report: "Found it.", defaultOpen: true }, children: createElement(Text, null, "Read src/cache.ts") }`, with the `Text` the file already imports (`test/skins-smoke.test.tsx:4`). `test/anatomy-parts-data.test.tsx`: an open run with a `detail` and every content slot (`model`, `tools`, `task`, one call, `report`) registers `Content`, `Detail`, `Details`, `Indicator`, `Leading`, `Line`, `Report`, `Steps`, `Task`, `Title` and none of the badges' or calls' parts (the Collapsible case at `test/anatomy-parts-data.test.tsx:24-25` is the model).

**Focused commands.**

```bash
bun test ./test/subagent.test.tsx ./test/trace.test.tsx ./test/tool-call.test.tsx
bun test ./test/skins-smoke.test.tsx ./test/anatomy-parts-data.test.tsx ./test/axes.test.ts
bun test ./test/design-rules-shells.test.ts ./test/design-rules-source.test.ts ./test/design-rules-type-floors.test.ts
bun test ./test/platform-references.test.ts ./test/native-roles.test.ts
bun test ./test/docs-showcase.test.ts ./test/docs-library.test.ts ./test/detail-presentation.test.ts ./test/detail-specs.test.ts ./test/docs-rooms.test.ts ./test/docs-navigation.test.ts ./test/docs-platform-content.test.ts
bun test ./tools/audit/state-recipes.test.ts ./tools/audit/checklists.test.ts ./tools/docgen/doc-structure.test.ts
bun run check:api && bun run check:materials && bun run check:interactions && bun run v4:specs:check
bun run check:docs-components
bun run --cwd docs check:skins && bun run --cwd docs check:nav
bun run typecheck && bun run --cwd docs typecheck
```

Once: `bun run docs:gen:check`, `bun run agent-docs:gen:check`, the build and `bun run check-size`.

**By eye.** `/components/subagent` and the `c-agent-trace` card's chip for it on the Data section page:

- Web, iOS, Android; light and dark; solid and glass (the run's tree identical; the badges' own material under glass); 390 and 1440 wide.
- The Running variant through a whole cycle: plain while it has no calls, opening on the first call, the newest call running, the report appearing and the fold, and a reader's fold surviving the next cycle.
- The four content parts in order, 8 apart, behind one start rule; a long model name truncating inside its badge at 390; tool badges wrapping.
- The failed variant: the destructive run line folded, then opened onto the failed call.
- A call opened, the run folded and reopened, the call still open with its output scrolled where it was.
- A long title truncating before the duration; the largest system font size on iOS and Android; a right-to-left run.
- Reduce Motion toggled while the run is running.

## 11. Acceptance criteria

- [ ] `Subagent` and `SubagentProps` are exported from `@nannier/canvas`; nothing else is.
- [ ] No string enum, no `style` restyle and no class hook; status resolves `error`, then `running`, through `TraceLine`.
- [ ] The calls are children wrapped in a `Trace`; the component reads none of their props; the app writes the title.
- [ ] The content order is details, task, calls, report; each part renders only when given.
- [ ] A run with nothing to show is plain text; with anything to show it is a disclosure.
- [ ] Uncontrolled, it opens while `running`, folds when it ends, and yields to the reader's first toggle for good; `open` turns the rule off; `onOpenChange` reports toggles only.
- [ ] A call opened inside the run keeps its state across folds of the run.
- [ ] `running` sets busy; `error` is in the words and the ink; the badge row is a named group; no live region.
- [ ] One build on every platform (both skins alias the web skin); nothing is added to the platform skins registry; `PLATFORM-REFERENCES.md` has the `Shared` row.
- [ ] No material node of the run's own in solid or glass.
- [ ] `components/subagent` renders with its playground, anatomy (ten parts), states and the `trace` keyboard table; the entry sits after `chain-of-thought` and before `flow-editor` in `REPOSITORY_COMPONENTS` and in `ENTRIES`; `c-agent-trace` links it.
- [ ] API, materials, interactions, state recipe and audit plan entries exist and their checks pass.
- [ ] The focused commands of section 10 pass; the changeset is a minor naming only `@nannier/canvas`.

## 12. Risks and open questions

1. **`Depends on` differs from DECISIONS section 2.** The table lists 01, 02 and 10. The kit source imports only phase 01's pieces and the existing `Badge`; the page, the tests and the recommended calls use `ToolCall` (10); nothing in this phase imports `CodeBlock` directly. Recommended: 01 and 10, as the header states.
2. **Details alone make the run expandable.** The facts say the run line stays plain until the first call arrives. Here a run is expandable as soon as it has anything to show, details included, because a `task` or a `model` the app passed and the reader cannot reach would be a hidden slot. An app that wants the facts' exact behaviour passes the details only once the first call exists. Recommended: keep the general family rule (content makes a line expandable).
3. **The follow rule is always on.** An uncontrolled run always opens while `running` and folds after; there is no boolean to turn it off (DECISIONS section 3.4). An app that wants another rule passes `open`. Recommended: keep it; it is the facts' rule.
4. **A failed run folds.** `Task` (phase 14) opens a failed task by itself; the facts do not ask that of a subagent, and a failed run shows its state in the ink and the words while folded. Recommended: keep the facts' behaviour; an app that wants the failure open passes `defaultOpen` or controls `open`.
5. **A fold that `running` causes must move focus out of the content.** This component drives the line through `open`. Settled: phase 01 moves focus in the effect that hides the panel, for a toggle, a change of the controlled `open` and a `live` fold alike (`plans/ai-chat/phases/01-trace.md:385`), and its section 10 tests the controlled case; `Task` and `ChainOfThought` rely on the same thing. Nothing is added here.
6. **No badge for the agent's name or type.** The orchestration notes suggested one. The facts put the agent in the title and the model and tools in the badges, and a badge repeating the title's noun is noise. Recommended: no `agent` prop. If a consumer needs a type label separate from the title, add `agent?: string` as a first badge later; it is additive.
7. **`task` and the `Task` component share a word.** The prop is the facts' own word for what the subagent was asked, and a prop name cannot collide with an export. The anatomy part is also called `Task`. Recommended: keep it; `description` would wrongly promise a second line under the title (DECISIONS section 3.5).
8. **The badges' label is a fixed English default.** "Model and tools" is composed by the kit, as Chat's "show details" is; `detailsLabel` localises it. Recommended: keep.
9. **A small skin for one text style.** The task and a string report need the content type. Passing them through `TraceLine` as strings would rely on how phase 01 types a string among several children, which its section 5 does not settle for an array. Recommended: `subagent.styles.ts` with one entry, the same 14/21 muted type phase 01 uses, so the two read the same; if phase 01 later exports its content text style, import it and delete this one.
10. **The report is not announced.** The facts add no live region. A screen-reader user learns the run finished from the title when they reach it. In `Chat` nothing is announced when a row arrives, as today (phase 08, section 6: the thread is a `list`); in an app's own `MessageScroller` without `list` the log announces the answer that follows. Recommended: accept, as the facts do.
11. **Not verified.** The size added (estimated about 1 KB gzip); that the playground passes the Usage example's calls as children; that `BadgeGroup`'s named group reads as one announcement on iOS and Android; that four `AnatomyPart` wrappers inside the content panel keep its 8 px gap (the measuring view only exists inside a docs `AnatomyProvider`); that `tools/audit/state-recipes.test.ts` asks for nothing beyond the disabled recipe. Each is a failing check or a visible fault with a clear fix.
