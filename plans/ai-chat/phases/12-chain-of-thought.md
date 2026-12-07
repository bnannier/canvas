# Phase 12: Chain of Thought → ChainOfThought

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/chain-of-thought |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/chain-of-thought.md` |
| Kind | New kit component |
| Canvas exports | `ChainOfThought`; type `ChainOfThoughtProps` |
| Tier and directory | molecule, `src/molecules/chain-of-thought/` |
| Docs page | `components/chain-of-thought`, new |
| Depends on | 01 (the summary is one `TraceLine`, the steps sit in a `Trace`, the open state runs on the kit-internal `useLiveDisclosure`, and the empty test is the trace logic's `hasContent`); 10 (the page's examples, the showcase scene and the tests use `ToolCall` lines as the steps) |
| Unblocks | none |
| Size | S: one skin-less component over the trace line, one anatomy part, one docs page and the registry entries |
| New capability needed | none |

## 1. What the shadcn component does

Chain of Thought folds an agent's several tool calls under one summary line. While the calls run the line reads as working ("Researching") and is open; once the answer starts it reads as done with a count ("Researched in 3 steps") and folds. Each call is a step of its own that opens onto what it returned. shadcn.io ships it as a pattern: a composition of its Trace, Code Block and Badge parts with no installable file and no props of its own. A single call is a Tool line; the model's own thinking is Reasoning.

**Parts.**

- The summary line: a disclosure whose title states the chain's state and count, with a status.
- The summary's content: a nested list of steps, kept mounted while closed.
- A step: a plain line until it has output, then a disclosure onto that output.
- A step's output: a code block (a build log, an error), a list of links (search results, one per page), or a wrapping row of secondary badges (file names or hostnames when page titles add nothing).

**States.**

- Step waiting: pending, imperative title ("Search the code for cacheKey").
- Step running: running, present participle ("Searching ..."), a plain line.
- Step done: no status, past tense ("Searched ..."), opens onto its output.
- Step failed: error, "Failed to search ...", opens onto the error text.
- Summary running: "Researching", running, open.
- Summary done: "Researched in N steps", no status.
- Summary with a failure: "Researched in 3 steps, 1 failed", error, so the failure shows while folded.
- Summary open or closed.

**Behaviour rules.**

- The summary opens while the agent works and folds when the answer starts, unless the reader has toggled it; then the reader's choice wins. shadcn.io holds this in app state (`open ?? running`). Owner there: the app.
- "Running" is the app's: the reply streams and its last message has no text part yet. Owner: the app.
- The steps are the app's: the tool parts of the last message. Owner: the app.
- The summary's words and count are the app's: "Researching" while running, else "Researched in N steps", with ", K failed" appended when K steps failed. Owner: the app.
- The summary's error status is the app's: set when any step failed. The component derives nothing. Owner: the app.
- Closed content stays mounted, so a step the reader opened is still open when the summary reopens. Owner: the component.
- A step becomes a disclosure only once its output arrives; with nothing to show it is a plain line with no chevron and no tab stop. Owner: the step.
- A step's output sits one level under its line. Owner: the step.
- Search results are a list of links (title, opens a new tab) or hostname badges in a wrapping row. Owner: the app.
- A failed step: error status, a title starting "Failed to", the error text in a code block. Owner: the app.
- Each title's tense carries its state, because status is not read by a screen reader. Owner: the app.
- No live region: new steps are not announced.

**Keyboard and accessibility.**

- The summary and each step with output are buttons with an expanded state; Enter or Space toggles.
- A running step is plain text and takes no focus. Content under a closed line is out of the tab order and hidden from screen readers.
- Icons are hidden; the shimmer is visual only; the tense of the titles conveys state.
- Tab order: the summary, then inside an open summary each finished step and each search result link inside an open step; Shift+Tab reverses.
- Enter on a search result link opens the page in a new tab.

**Data.** The page's example maps AI SDK tool parts (`{ toolCallId, state }` with states `input-streaming`, `input-available`, `output-available`, `output-error`) onto step statuses and titles (pending: "Search", running: "Searching", none: "Searched", error: "Failed to search"), and a search result `{ title, url }` onto a link or a hostname badge. AI Elements calls the step statuses `active`, `pending` and `complete`.

**Unverified**

- The demo's step component is described only in prose; its switch on a done flag is not shown.
- The install command sits behind sign-in.

## 2. What Canvas has today

**The nearest shipped part is private to Chat.** `ActivityGroup` folds a run of activity rows behind one summary line (`src/organisms/chat/chat.shared.tsx:434-447`). Its summary is the authors joined with commas on one line (`src/organisms/chat/chat.shared.tsx:437`, `:443`), and Chat composes the count itself into the accessible name, "N steps: ..." (`src/organisms/chat/chat.shared.tsx:441`). Its open state is a local `useState` (`src/organisms/chat/chat.shared.tsx:436`), so an app cannot control it; it has no status and no follow rule; and its nested rows are unmounted on every fold (`src/organisms/chat/chat.shared.tsx:445`), so a row the reader opened is closed again when the group reopens. Phase 08 moves it onto `TraceLine`.

**Disclosure in the kit.** `Collapsible` unmounts closed content (`src/molecules/collapsible/collapsible.shared.tsx:321-329`) and is a full-width section header with its own iOS shape; phase 01 records why the family does not build on it.

**From phase 01 (not in the tree yet).**

- `TraceLine`: kinds by props (non-empty `children` make it expandable, otherwise it is static text, `plans/ai-chat/phases/01-trace.md:346-353`), the status booleans `error`, `running`, `pending` with `error` first, `detail`, `icon`, the content panel, and controlled or uncontrolled `open` (`plans/ai-chat/phases/01-trace.md:200-245`).
- `Trace`: the list, which makes each `TraceLine` inside it a list item through a context (`plans/ai-chat/phases/01-trace.md:389`).
- Closed content mounts at the first open and then stays mounted (`plans/ai-chat/phases/01-trace.md:364`). This is the rule the facts ask of the summary's content.
- `useLiveDisclosure`, exported from `src/style/index.ts` and not from the public list: shown open is the reader's choice once made, otherwise `(live && running) || defaultOpen`, and `onOpenChange` reports the reader's toggles only (`plans/ai-chat/phases/01-trace.md:355-362`).
- `hasContent(children)` in the trace logic module (`plans/ai-chat/phases/01-trace.md:441`): null, false, an empty string and an empty array count as nothing.

**From phase 10 (not in the tree yet).** `ToolCall`: one call as a `TraceLine` with `running`, `error`, `denied`, `pending`, an `output` block, and the "nothing to show is plain text" rule (`plans/ai-chat/phases/10-tool.md:182-244`, the kind rule at `plans/ai-chat/phases/10-tool.md:250`). It is the natural step of a chain.

**Badges.** `Badge` takes `secondary` (`src/atoms/badge/badge.shared.tsx:178`), `small` (`src/atoms/badge/badge.shared.tsx:93`) and `mono` (`src/atoms/badge/badge.shared.tsx:194`); `BadgeGroup` is the wrapping row with the hand-off's 6 px gap by default (`src/atoms/badge/badge.shared.tsx:532`, `src/atoms/badge/badge.shared.tsx:561-578`). Badge aliases the web skin on both platforms (`src/atoms/badge/badge.styles.ts:84-85`).

**Missing.** A public summary line over a run of steps that follows the work, keeps each step's state across folds, and is controllable.

## 3. Conversion decisions

**Parts and props**

| shadcn.io | Canvas |
|---|---|
| Outer `Trace` | not part of this component: a `ChainOfThought` is one line; inside a reply's `Trace` it is a list item |
| `TraceCollapsible`, `TraceCollapsibleTrigger`, `TraceLine` (the summary) | `ChainOfThought`, whose root is one `TraceLine` |
| Summary `status` running | `running` |
| Summary `status` error | `error` |
| Summary with no status | neither flag: done |
| Summary title ("Researching", "Researched in 3 steps, 1 failed") | `title: string`, required, written by the app |
| `TraceCollapsibleContent` with `keepMounted` | the line's content: a `Trace` of the steps, built by the component; closed content stays mounted after its first open (phase 01) |
| `keepMounted={false}` | dropped: phase 01 keeps content mounted after the first open, which is the rule the facts ask for; dropping closed steps would lose what the reader opened |
| Step (`TraceLine` or `TraceCollapsible`) | a child element: `ToolCall` or `TraceLine` (any line of the family) |
| Step `status` pending, running, error | the step's own `pending`, `running`, `error` |
| Step switches from plain line to collapsible when output exists | the step's own kind rule: empty content is a static line |
| Code Block (step output, error text) | `ToolCall`'s `output`, with `error` for the failure text |
| Trace of links (search results) | a `Trace` of `TraceLine`s with `href` and `external` inside a step's content |
| Badge `variant="secondary"` (hostnames, file names) | `BadgeGroup` of `Badge secondary small mono` inside a step's content |
| AI Elements `ChainOfThought` with `open`, `defaultOpen`, `onOpenChange` | the same names |
| AI Elements `ChainOfThoughtHeader` | `title`, `detail`, `icon` |
| AI Elements `ChainOfThoughtContent` | the steps as `children` |
| AI Elements `ChainOfThoughtStep` (icon, label, description) | a `TraceLine` with `icon`, `title`, `detail` |
| AI Elements `ChainOfThoughtSearchResults`, `ChainOfThoughtSearchResult` | `BadgeGroup` and `Badge secondary small` inside a step |
| AI Elements `ChainOfThoughtImage` | an `Image` in a step's content |
| AI Elements step status `active`, `pending`, `complete` | `running`, `pending`, none |

**States**

| shadcn.io | Canvas |
|---|---|
| Step waiting, running, done, failed | the step's own flags and title |
| Summary running, open | `running`; the line opens by itself (section 6) |
| Summary done | no flag; the line folds when `running` turns off, unless the reader toggled |
| Summary with failure, shown while folded | `error`: the destructive ink on the folded line, and ", 1 failed" in the app's title |
| Summary open or closed | the line's open state |

**Behaviour, keyboard and accessibility**

| shadcn.io rule | Canvas |
|---|---|
| Opens while working, folds when the answer starts, the reader's choice wins; held in app state | built in: the component runs `useLiveDisclosure` with `live` on and the app's `running`, so the app passes only `running`. An app with its own rule passes `open` |
| `running = streaming && !answering` | the app's, passed as `running`; the docs page gives the recipe |
| Steps are the last message's tool parts | the app renders one child per part, keyed by its call id |
| Summary title and failure count | the app's `title` (section 3, "Who writes the words") |
| Error status when any step failed | the app's `error`; the component reads no child's status |
| Opened steps stay open when the summary reopens | phase 01's mounting rule |
| A step with nothing to show is plain text | the step's own kind rule; and a chain with no steps is itself a plain line (section 6) |
| Output one level under its step | the step's content panel |
| Search results as links opening a new tab | `TraceLine` with `href` and `external`: a real anchor on the web, `Linking.openURL` everywhere |
| Failed step with "Failed to" and the error text | `ToolCall error` with the text as `output` |
| Tense carries state | the same; `running` also sets busy on the line |
| No live region | the same |
| Summary and finished steps are buttons with an expanded state | phase 01's expandable kind |
| Running step is plain text, closed content hidden | phase 01's static kind and hidden panel |
| Icons hidden, shimmer visual only | phase 01 |
| Tab order, Shift+Tab, Enter on a link | phase 01's keyboard map |

**Browser-only mechanisms, composed parts and dependencies**

| shadcn.io | Canvas |
|---|---|
| CSS shimmer | phase 01's running treatment, an opacity loop on one shared channel |
| CSS height animation | phase 01: `LayoutAnimation` on the reader's toggle on iOS and Android, an immediate change on the web; an open or fold the status causes lands at once |
| `target=_blank` links | `external` on a `TraceLine`: a new tab without an opener on the web, the system browser on iOS and Android |
| Tab-order semantics | the kit `Pressable` on interactive lines; static lines are `View`s |
| flex-wrap layout for badges | `BadgeGroup`, the kit's wrapping badge row |
| Composed from Trace | `Trace`, `TraceLine` |
| Composed from Code Block | through `ToolCall`'s blocks; this component imports no `CodeBlock` |
| Composed from Badge | `Badge` and `BadgeGroup` in the app's step content; this component imports neither |
| Composed from Message, Message Scroller, Bubble | not composed: a chain reaches a thread as a row's `body` (section 9) |
| Dependency: lucide `CircleCheckIcon` (examples) | kit glyphs by `icon?: IconName`; the default is `listChecks` (`src/atoms/icon/icon.glyphs.ts:1095`) |
| Dependency: AI SDK `useChat` and tool parts (example) | dropped from the kit: the app maps its parts onto the props |
| Dependency: `new URL(url).hostname` for badge labels (example) | the app's; the docs example uses literal hostnames |

**Steps are children, not data.** DECISIONS section 3.2 gives data to a fixed shape and children to free content. A chain's steps are not one shape: one is a `ToolCall` with a log, one a search with a list of links, one a search with badges, one a `Reasoning` line between calls. A typed `steps` array would either grow a field for every kind of output or hand each step a `ReactNode` anyway, and it would copy `ToolCall`'s API into a second place. So the steps are `TraceLine` and `ToolCall` elements (or any family line built on `TraceLine`), and the component wraps them in a `Trace`. `Task` (phase 14) takes `steps` as data because its steps are one fixed shape (a title, a glyph, a link) and have no output.

**Who writes the words and the count.** The app writes `title`, count included. Three reasons. The verb belongs to the work ("Researched", "Checked", "Investigated"), which the kit cannot know. A count needs plural rules and a failure count, both of which are the app's language and locale. And a failure count needs every step's status, which the component may not read (DECISIONS section 3.9). Counting child elements would also be wrong whenever the app passes a fragment, a conditional `null` or a `Reasoning` line between calls. The docs page gives the recipe as a table (section 6).

**The status is never derived.** `running` and `error` are the app's. The component passes both to its line, which resolves them with `error` first (phase 01's `statusOf`), and uses the raw `running` for the open state, so a chain that is still working after one step failed stays open in the destructive ink until the work ends.

**Names.** `ChainOfThought` is fixed by DECISIONS section 2. The steps list's name is `label`, the family's word for a list (DECISIONS section 3.5). No companion type: steps are elements.

**State.** The app owns the status, the title, the steps and their order. The component owns the open state when uncontrolled, the reader's choice, the follow rule, and which steps have mounted.

## 4. Canvas API

```ts
import type { ReactNode } from "react";
import type { IconName } from "../../atoms/icon/icon.glyphs.js";
import type { LayoutStyle } from "../../style/index.js";

/**
 * Several steps of an agent's work folded under one summary line that opens while the
 * work runs and folds when it ends. FILL: it spans the parent it is given.
 */
export interface ChainOfThoughtProps {
  /**
   * The summary, with its state and count in the words: "Researching" while it runs,
   * "Researched in 3 steps" once done, "Researched in 3 steps, 1 failed" after a failure.
   */
  title: string;
  /** A short trailing value on the summary line, for example a duration. It never shrinks. */
  detail?: string | number;
  /** The summary line's leading kit glyph, kept in every status. @default "listChecks" */
  icon?: IconName;
  /**
   * The steps, in the order they happened: `ToolCall` or `TraceLine` elements. They are
   * listed under the summary; with none, the summary is a plain line.
   */
  children?: ReactNode;
  /** Names the list of steps for assistive technology, for example "Research steps". */
  label?: string;

  // Status (precedence: error, then running; none is done).
  /** The work is in progress: the title takes the running treatment, the line reports busy and opens. */
  running?: boolean;
  /** A step failed: the summary takes the destructive ink. Say so in `title`. */
  error?: boolean;

  // Disclosure.
  /** Controlled open state. When passed, the line no longer opens or folds by itself. */
  open?: boolean;
  /** Initial open state when uncontrolled and not running. @default false */
  defaultOpen?: boolean;
  /** Called with the reader's choice when they open or fold the summary. */
  onOpenChange?: (open: boolean) => void;
  /** The summary ignores input and is skipped by Tab. It still opens and folds with `running`. */
  disabled?: boolean;

  /** Replaces the summary line's composed accessible name (the title, then the detail). */
  accessibilityLabel?: string;
  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width. */
  style?: LayoutStyle;
}
```

**Axes.** Status: `error`, then `running`; none is done. The line resolves it (phase 01's `statusOf`); `ChainOfThought` adds no resolver and no axes subject. No `pending`: a chain is listed once the agent has started it, and a waiting step is the step's own `pending`. `disabled` is an orthogonal state.

**State.** `open` controlled, `defaultOpen` uncontrolled, `onOpenChange(open)` in both. Uncontrolled, the summary is open while `running` and folds when it turns off, until the reader's first toggle, which wins from then on. This follow rule is always on (section 12, item 3).

**Sizing.** FILL, through the root `TraceLine` (FILL at its root, the row hugging its words). The steps' `Trace` is FILL inside the content panel. No measure axis.

**Examples.**

```tsx
<ChainOfThought running={running} title={running ? "Researching" : `Researched in ${calls.length} steps`}>
  {calls.map((call) => (
    <ToolCall key={call.id} icon="search" running={call.running} error={call.failed} title={call.title} output={call.output} />
  ))}
</ChainOfThought>
```

```tsx
<ChainOfThought error title="Researched in 3 steps, 1 failed" label="Research steps">
  <ToolCall icon="search" title="Searched the code for cacheKey" detail="4 files">
    <BadgeGroup>
      <Badge secondary small mono>cache.ts</Badge>
      <Badge secondary small mono>keys.ts</Badge>
    </BadgeGroup>
  </ToolCall>
  <TraceLine icon="globe" title="Searched the web for cache key design" detail="2 results">
    <Trace label="Results">
      <TraceLine external icon="globe" title="Caching in React Query" href="https://tanstack.com/query/latest" />
      <TraceLine external icon="globe" title="HTTP caching" href="https://developer.mozilla.org/docs/Web/HTTP/Caching" />
    </Trace>
  </TraceLine>
  <ToolCall icon="terminal" error title="Failed to run pnpm test" output={stderr} />
</ChainOfThought>
```

```tsx
<ChainOfThought title="Checked 4 sources" detail="9s" open={open} onOpenChange={setOpen}>
  {steps}
</ChainOfThought>
```

## 5. Anatomy and look

**Anatomy parts.** The summary line registers phase 01's six parts, because `ChainOfThought` opens no `AnatomyScope` of its own: `Line`, `Leading`, `Title`, `Detail`, `Indicator`, `Content`. It adds `Steps`: it takes `useAnatomyPart("Steps")` (`src/style/anatomy.tsx:90-92`) and wraps the steps' `Trace` in `<AnatomyPart part={stepsPart}>` (`src/style/anatomy.tsx:114-117`), which measures below the line's own scope; the step lines register nothing, because they sit inside that scope (`src/style/anatomy.tsx:99-102`).

**Metrics.** `ChainOfThought` sets none. Every metric is phase 01's `TraceLine` skin (`plans/ai-chat/phases/01-trace.md:317-330`): the 14/20 title, the mono 12 detail, the 16 px leading glyph, the 12 px chevron, the content panel 4 below the row behind a 2 px start rule in `border` with `paddingStart` 12 and `marginStart` 8, lines 4 apart. The steps are a `Trace` in that panel, so they sit 22 px in from the summary's start; a step's own output adds another 22.

**Inks.** Phase 01's: a running summary in `foreground` with the shared loop, a done summary in `muted-foreground`, an error summary in `destructiveText(tokens)` (`src/style/destructive-text.ts:5-7`). The glyph takes the title's ink.

**Skins.** One look on the three platforms (DECISIONS section 6): neither iOS nor Material 3 ships a control for a run of agent steps. `ChainOfThought` has no skin and composes only `Trace` and `TraceLine`, which are the web build everywhere, so its three entries re-export the one shared component, the form `Icon` uses (`src/atoms/icon/icon.tsx:4`). No part is injected; `docs/src/core/platform-skins.ts` is unchanged. Each platform's own face comes from the kit `Text` inside the line.

**Materials.** Ink in content (DECISIONS section 8). The summary paints no pane, wash or rim in solid or glass; the tree is identical in both. A step's blocks and badges own their material. Manifest role `inherited`.

**Parity.** The hand-off draws no chain of thought and has no `K.def` for one. The component is declared in `tools/v4/repository-components.ts` and its detail spec is derived from that declaration (section 8).

## 6. Behaviour

**What it renders.**

```tsx
const [shown, setShown] = useLiveDisclosure({ open, defaultOpen, onOpenChange, live: true, running });
const stepsPart = useAnatomyPart("Steps");
<TraceLine
  title={title} detail={detail} icon={icon ?? "listChecks"} running={running} error={error}
  open={shown} onOpenChange={setShown} disabled={disabled}
  accessibilityLabel={accessibilityLabel} testID={testID} style={style}
>
  {hasContent(children) ? <AnatomyPart part={stepsPart}><Trace label={label}>{children}</Trace></AnatomyPart> : undefined}
</TraceLine>
```

The line is always controlled by the component, so phase 01's own `live` on the line is not used; the rule runs once, here.

**State machine.**

| `running` | steps | The summary |
|---|---|---|
| on | none yet | plain text "Researching" with the running treatment, busy; no tab stop, no chevron |
| on | some | a button, `aria-expanded="true"`, the steps listed under it, the newest running |
| off | some | a button reading "Researched in N steps", folded |
| off | none | plain text; nothing to open. An app with no steps renders nothing instead |

- The first step changes the summary from static to expandable on the same mounted line. The follow rule already holds it open, so the step appears without a toggle.
- When `running` turns off the summary folds, unless the reader toggled it; then it stays where they put it.
- With `error` and `running` both set, the line draws the error ink and is not busy (phase 01's precedence), and stays open because the open state reads the raw `running`. When `running` turns off it folds, and the destructive ink and ", 1 failed" in the title show the failure while folded, as the facts ask.
- With `open` passed, the follow rule is off and the summary shows `open`.
- `onOpenChange` reports the reader's toggles only, never an open or fold `running` causes.
- `disabled` blocks the reader's toggle; `running` still opens and folds the summary.

**Steps keep their state.** The steps' `Trace` is the line's content, which mounts at the first open and stays mounted (phase 01). A step the reader opened, its scroll position and anything focused inside it survive the summary folding and opening again. Each step needs a stable `key` (its call id), so that a step that changes from "Searching" to "Searched" is the same mounted line and keeps its open state.

**The app's mapping** (documented on the page, not coded in the kit):

| From the reply | Props |
|---|---|
| The reply streams and its last message has no text part yet | `running`, `title="Researching"` |
| Otherwise | no `running`, `` title={`Researched in ${steps.length} steps`} `` |
| Any step failed | `error`, and ", K failed" appended to `title` |
| A step's part: not started | `pending`, title "Search ..." |
| A step's part: `input-streaming`, `input-available` | `running`, title "Searching ..." |
| A step's part: `output-available` | no status, title "Searched ...", `output` |
| A step's part: `output-error` | `error`, title "Failed to search ...", `output={part.errorText}` |

**Streaming.** The component draws what it is given on each render. A new step is a new child; a step's status and title change on the same mounted child; the summary's title change from "Researching" to "Researched in 3 steps" is a prop change on the same mounted line. Following the end of a growing output is `CodeBlock`'s (inside `ToolCall`), and keeping the thread's end in view is `MessageScroller`'s.

**Keyboard.**

| Key | Effect |
|---|---|
| Tab, Shift+Tab | Moves to the summary, then inside an open summary to each step that does something and into an open step's content (a copy control, a result link). Plain steps and closed content are skipped |
| Enter, Space | Opens or folds the summary or a finished step |
| Enter | Follows a result link; with `external` it opens in the browser |

**Focus.** A toggle leaves focus on the summary. A fold that `running` causes reaches the line as a change of its controlled `open`; if focus is inside the steps at that moment, phase 01's line moves it to the summary's row first, in the effect that hides the panel, which runs for a change of the controlled `open` as for the reader's toggle (`plans/ai-chat/phases/01-trace.md:385`; section 12, item 5).

**Roles, names, live regions.** Inside a `Trace` the summary is a list item (phase 01). It is a button with an expanded state once it has steps, named "title, detail"; `accessibilityLabel` replaces that. The steps are a list named by `label` when given; each step is a list item, a button, a link or text by its own kind. `running` sets busy on the summary line. `error` has no accessibility state on a button and rests on the title's words. No live region: new steps and the change to "Researched" are not announced. In `Chat` nothing is announced when a row arrives, as today (phase 08, section 6: the thread is a `list`); in an app's own `MessageScroller` without `list` the log announces the answer that follows.

**Pointer and touch.** Phase 01's: hover ink where a pointer hovers; an interactive line reaches 44 on iOS and 48 on Android; a static line stays text height. No overlay, so no phone presentation.

## 7. Motion

Nothing of its own. The running summary pulses on `TraceLine`'s one shared loop, whose numbers live in `TRACE_RUNNING` in `src/molecules/trace/trace.motion.ts`, the file phase 01 creates. The chevron rotates through phase 01's indicator; the reader's toggle eases through `LayoutAnimation` on iOS and Android and is immediate on the web; an open or fold that `running` causes lands at once (`plans/ai-chat/phases/01-trace.md:421-427`). Under Reduce Motion the title holds at full ink and every reveal lands at once.

This phase holds no number and changes no tunable file, so it lists nothing in `.tuning-harness.json` and owes no card, route or evidence row.

## 8. Work breakdown

Follow `plans/ai-chat/briefs/kit-conventions.md` section 14.2; the steps below name what is specific to this phase.

1. **Size baseline** (DECISIONS section 10). Run `bun run build` and `bun run check-size` before any change and note the three whole-kit gzip figures against `JS_MAX_GZIP` (`scripts/check-size.ts:153`).
2. **Shell.** Create `src/molecules/chain-of-thought/chain-of-thought.shared.tsx`: `ChainOfThoughtProps` with the JSDoc and group comments of section 4, and `export function ChainOfThought(props: ChainOfThoughtProps)` with a JSDoc summary on the declaration ("Several steps of an agent's work folded under one summary line that opens while the work runs."), which the API check requires of a public value (`tools/api/README.md:58-62`). The body is section 6's. Imports: `Trace` and `TraceLine` from `../trace/trace.js` (one build on every platform, so a direct import passes the shell rule, `test/design-rules-shells.test.ts:82`), `hasContent` from `../trace/trace.logic.js` (phase 01's pure module, imported by path), `useLiveDisclosure` from `../../style/index.js`, and `useAnatomyPart` and `AnatomyPart` from `../../style/anatomy.js`. No `View`, no token, no `Platform.OS`, no first-match chain.
3. **Entries.** Create `chain-of-thought.tsx`, `chain-of-thought.ios.tsx` and `chain-of-thought.android.tsx` in the same directory, each `export { ChainOfThought } from "./chain-of-thought.shared.js";` and `export type { ChainOfThoughtProps } from "./chain-of-thought.shared.js";`, with a one-line comment saying the chain is the web look on every platform, in the form of `src/atoms/icon/icon.tsx:3-5`.
4. **Barrel.** Add `export * from "./chain-of-thought/chain-of-thought.js";` to `src/molecules/index.ts` in alphabetical place, after the `card` line (`src/molecules/index.ts:6`).
5. **Page.** Create `src/molecules/chain-of-thought/chain-of-thought.md` (`plans/ai-chat/briefs/kit-conventions.md` section 10.1; examples per `.agents/skills/canvas-example-style`; no style passed anywhere; no example names a mobile platform).
   - Intro: several tool calls folded under one summary line that reads as running while they run and as done, with a count, once the answer starts. When to use `ToolCall` (one call) and `Reasoning` (the model's thinking); no later phase's component is named, because phases land in number order and those pages do not exist yet. The app sets `running` and `error` and writes the title, count included.
   - `## Usage`: a finished chain with `defaultOpen`, `title="Researched in 3 steps"`, three `ToolCall` steps with output, so the playground and the anatomy specimen start from an open summary.
   - `## Variants`, one fence each: `### Running` (a `Ticker`, the helper at `docs/src/core/live-state.tsx:184`, stepping 0 to 3: the summary `running` while the value is under 3, steps appended one per tick, the newest `running`, then "Researched in 3 steps"); `### With a failure` (the second example of section 4); `### Search results` (a step whose content is a `Trace` of `external` links); `### Hostnames as badges` (a step whose content is a `BadgeGroup` of `Badge secondary small mono`); `### Controlled` (`open` and `onOpenChange` in a `Stateful`); `### Disabled` (`<ChainOfThought disabled title="Researched in 3 steps">` over three finished `ToolCall` steps, which step 11's state recipe names). A fence holds only names the live scope has, so every output a section 4 example takes from a variable (`stderr`, `steps`) is written as a literal string or as literal `ToolCall` elements in the fence.
   - `## Do & Don't`: a chain for several calls against a chain around one call (use `ToolCall`); the state and count in `title` against one fixed title in every state; steps passed straight in against steps wrapped in the app's own `Trace` (the component already makes the list, so a second one nests a list in a list).
   - A prose section, "Writing the summary", with the mapping table of section 6.
6. **Docs registration.** `docs/src/core/data/components.ts`: add `{ slug: "chain-of-thought", name: "ChainOfThought", category: "Molecules", stageAlign: "start" },` directly after the `confirmation` row and before the `flow-editor` row (`docs/src/core/data/components.ts:11`). `docs/src/data/nav.config.json`: add `{ "slug": "chain-of-thought", "label": "ChainOfThought", "icon": "list-checks" }` to the "Surfaces & data" group (`docs/src/data/nav.config.json:402`) directly after the `confirmation` entry; `list-checks` maps to the `listChecks` glyph (`docs/src/data/nav.ts:9-11`, `src/atoms/icon/icon.glyphs.ts:1095`). `docs/src/core/live-scope.ts`: add `ChainOfThought` to the kit import and to the scope object, as `FlowEditor` is (`docs/src/core/live-scope.ts:49`, `docs/src/core/live-scope.ts:221`). `Badge`, `BadgeGroup`, `Trace`, `TraceLine` and `ToolCall` are already in scope from earlier phases and the kit.
7. **Repository filing.** In `tools/v4/repository-components.ts`, inside the `REPOSITORY_COMPONENTS` literal (`tools/v4/repository-components.ts:42`), directly after the `confirmation` entry and before the `"flow-editor"` entry, add:

   ```ts
   "chain-of-thought": {
     section: "Surfaces & data",
     after: "confirmation",
     props: "ChainOfThoughtProps",
     tier: "molecule",
     spec: {
       k: "title=Researched in 3 steps;detail=8s;icon:listChecks|search|globe|terminal=listChecks;@Status:-|running|error;defaultOpen?1;disabled?",
       st: "-|hover|focus|disabled",
       an: ["Line", "Leading", "Title", "Detail", "Indicator", "Content", "Steps"],
       kb: "trace",
       w: "fill",
     },
   },
   ```

   `icon` is an enum knob and not the `^=` slot knob, because the prop takes a glyph name (`tools/v4/derive-detail-specs.ts:175-177`). `kb: "trace"` reuses the keyboard table phase 01 declares; the derivation fails only when no table has the key (`tools/v4/derive-detail-specs.ts:308`), so no `REPOSITORY_KEYBOARD` row is added. The playground renders `ChainOfThought` because the props interface names it (`docs/src/ui/detail/knobs.ts:79-83`) and takes its steps from the Usage example.
8. **The card.** In `REPOSITORY_CARDS`, in the `c-agent-trace` card phase 01 created, append `"chain-of-thought"` to `links` after `"confirmation"` and `"ChainOfThought"` to `groupNames` after `"Confirmation"`. A chain fits the card's agent run as one folded line, so add it to the scene: in `docs/src/sections/data.data.ts` add `export const TRACE_RESEARCH` (two steps, each `{ id, icon, title, detail, output }`: `icon: "search"`, "Searched the code for cacheKey" with "4 files", and `icon: "fileText"`, "Read src/cache.ts" with "120 lines", each with a two-line output string; declared `as const` so each `icon` stays a glyph-name literal that `IconName` accepts); in `docs/src/sections/data.tsx` add `ChainOfThought` to the kit import (`docs/src/sections/data.tsx:54`) and `TRACE_RESEARCH` to the data import, and inside `AgentTraceCard`'s `Trace` replace phase 01's "Searched the codebase" TraceLine with:

   ```tsx
   <ChainOfThought icon="search" title="Researched in 2 steps" detail="6s">
     {TRACE_RESEARCH.map((step) => <ToolCall key={step.id} icon={step.icon} title={step.title} detail={step.detail} output={step.output} />)}
   </ChainOfThought>
   ```

   It is finished and folded, and passes no `running`, so the card's frames do not drive it. Its first step says what the replaced line said, so the scene searches once. Change nothing else in the scene. The final scene reads as one run: Reasoning (phase 09), this ChainOfThought, the three live `TRACE_STEPS` lines (phase 01), the failed `ToolCall` (phase 10) and `Sources` (phase 18) inside the `Trace`, and the `Confirmation` (phase 11) below it.
9. **Generators.** `bun run v4:specs`, then `bun tools/v4/derive-showcase.ts`, then `bun run docs:gen`.
10. **Platform references and public API.** Add to `PLATFORM-REFERENCES.md`, beside the `confirmation` row: `| chain-of-thought | Shared | Built | (none: iOS has no control for a run of agent steps; a summary row over a list is composed from a disclosure and text) | (none: Material 3 has no component for a run of agent steps; a summary over a list is composed from list items) | [chain-of-thought (Web)](https://www.shadcn.io/ui/chain-of-thought) (shadcn.io Chain of Thought: several tool calls folded under one summary line that reads as running, then as done with a count) |`. `tools/api/manifest.ts`, in the `// src/molecules` block in alphabetical place, after `CardTitle` and before `CodeBlock` (`tools/api/manifest.ts:242-243`): `ChainOfThought: { kind: "component", docs: "components/chain-of-thought" }` and `ChainOfThoughtProps: { kind: "type", docs: "components/chain-of-thought" }`. `bun run check:api --write-snapshot`, then `bun run check:api`.
11. **Materials, interactions, audit.**
    - `tools/materials/manifest.ts`, in the form of the `Divider` entry (`tools/materials/manifest.ts:25`): `{"name": "ChainOfThought", "tier": "molecules", "family": "chain-of-thought", "docsRoute": "components/chain-of-thought", "roles": ["inherited"], "target": "I one summary TraceLine over a Trace of the app's steps; each step owns its blocks' and badges' material.", "unpaintedVariants": "No pane, wash or rim on the summary in any status; the running title animates opacity only.", "verification": ["inherited-composition", "semantic-state"]}`. `bun run check:materials`.
    - `tools/interactions/registry.ts`: add `"chain-of-thought"` to `inventory` (`tools/interactions/registry.ts:3`) and two `evidence` rows in the form of `tools/interactions/registry.ts:17`, both `components: ["chain-of-thought"]`, `layer: "unit-web"`, `file: "test/chain-of-thought.test.tsx"`, whose `test` strings are the literal titles of active tests (`tools/interactions/check.ts:13-17`): `{ id: "chain-of-thought-follow", test: "a chain opens while it runs, folds when it ends, and keeps the reader's choice" }` and `{ id: "chain-of-thought-steps", test: "a step opened inside a chain stays open when the chain folds and opens again" }`. `bun run check:interactions`.
    - `e2e/support/state-recipes.ts`: `"chain-of-thought": { disabled: disabled("disabled", byRole("button", /^Researched in 3 steps/)) }`, in the form of `collapsible`'s disabled recipe (`e2e/support/state-recipes.ts:2315-2321`). The component hands `disabled` to `TraceLine`, which the audit reads as a disabled state (`tools/audit/interaction-signals.ts:36-46`), so a `static` entry is not allowed. The shell reads no `useHover`, so the pinned list at `tools/audit/state-recipes.test.ts:152` does not change. Run `bun test ./tools/audit/state-recipes.test.ts`; if it asks for a focus or press recipe, add the one its message names on the same target.
    - `tools/audit/plan-specifics.ts`, in the form of the `collapsible` row (`tools/audit/plan-specifics.ts:241`): `{ slug: "chain-of-thought", families: ["data-display"], native: "shared", specifics: ["one summary TraceLine over a Trace of the app's step lines", "status precedence error, running; the app writes the title and the count", "opens while running and folds when it ends until the reader toggles", "a chain with no steps is plain text", "steps stay mounted across folds and keep their open state"] }`.
    - Axes: none. The component has no first-match chain; status is resolved by `TraceLine`. If `bun test ./test/axes.test.ts` reports a site in the shell, list it in `tools/axes/not-axes.ts` with the reason.
12. **Tests.** Section 10.
13. **Generated references.** `bun run agent-docs:gen`.
14. **Size.** Build and measure again; report the delta of the three whole-kit figures. Raise `JS_MAX_GZIP` in the same commit, in the file's before-and-after comment form, only if the kit crosses it.
15. **Changeset.** Create `.changeset/chain-of-thought.md`, `"@nannier/canvas": minor`: "Add `ChainOfThought`: several steps of an agent's work folded under one summary line. The summary opens while `running` is set and folds when the work ends, unless the reader has toggled it; `error` keeps a failure visible while folded; steps the reader opened keep their state across folds. Steps are `ToolCall` or `TraceLine` elements; the app writes the title and its count. Minor justification: one new public component (`ChainOfThought`) with its type (`ChainOfThoughtProps`). Chat is unchanged."
16. **Verify** (section 10) and end the report with the Preview block for `components/chain-of-thought`.

No row in `tools/tokens/shape-roles.ts` or `tools/tokens/type-roles.ts` (no corner and no text style of its own), no three-up registration, no harness route and no tuning source.

## 9. Chat integration

A chain is a row's `body` (phase 08's slot on `ChatMessageData`, rendered under `content`, outside any bubble, in the row's stretching content column (86 percent of the thread in the default layout, the reading column less the 4 px inset in `assistant`, the full width in `terminal`; phase 08, section 5)):

```tsx
const rows: ChatMessageData[] = [
  { id: `${turn.id}-chain`, role: "assistant", content: "",
    body: (
      <ChainOfThought running={replying && !answering} error={failed > 0} title={summary}>
        {calls.map((call) => <ToolCall key={call.id} icon={call.icon} running={call.running} error={call.failed} title={call.title} output={call.output} />)}
      </ChainOfThought>
    ) },
  { id: `${turn.id}-answer`, role: "assistant", content: answer, streaming: replying && answering },
];
```

- Order inside a turn is the order of rows: the chain, then the answer.
- The row's `id` is stable for the turn, so the chain stays mounted from "Researching" to "Researched" and keeps the reader's choice and every opened step.
- `running` turns off when the first text part arrives, so the chain folds as the answer row starts streaming, which is the facts' rule.
- Chat reads nothing from the chain and passes it nothing.

Nothing in Chat changes in this phase.

## 10. Tests and verification

**`test/chain-of-thought.test.tsx`** (a new file this phase creates; web entry, inside `ThemeProvider`, state read through `aria-*`; steps are `ToolCall` and `TraceLine` elements):

- No steps: the summary has no button role and no tab stop, with `running` or without.
- With steps: the summary is a button with `aria-expanded`; opened, the steps form a list named by `label`, each a list item.
- Follow, titled exactly "a chain opens while it runs, folds when it ends, and keeps the reader's choice": with `running` the summary is open; turning `running` off folds it; after a reader's fold during a second run it stays folded; `onOpenChange` fires on the toggle and not on the automatic open or fold.
- Steps keep their state, titled exactly "a step opened inside a chain stays open when the chain folds and opens again": open the chain, open a `ToolCall` step, fold and reopen the chain, the step is still open and its output block is in the tree.
- Status: `error` with `running` draws the error ink, sets no `aria-busy`, and keeps the summary open until `running` turns off; `running` alone sets `aria-busy`.
- Controlled: with `open` passed, `running` does not open or fold it.
- `disabled`: a toggle does nothing and the summary is out of the tab order; `running` still opens it.
- Defaults: the leading glyph is `listChecks`; `accessibilityLabel` replaces the name.
- Inside an outer `Trace` the summary is a list item.
- Materials: the tree under `<ThemeProvider glass>` holds no material node of the summary's own and equals the solid tree.

**Existing suites to extend.** `test/skins-smoke.test.tsx`: one row in the form of Collapsible's (`test/skins-smoke.test.tsx:216`), `{ name: "ChainOfThought", dir: "molecules/chain-of-thought", file: "chain-of-thought", props: { title: "Researched in 1 step", defaultOpen: true }, children: createElement(Text, null, "Searched the docs") }`, with the `Text` the file already imports (`test/skins-smoke.test.tsx:4`). `test/anatomy-parts-data.test.tsx`: an open chain with a `detail` and one step registers `Content`, `Detail`, `Indicator`, `Leading`, `Line`, `Steps`, `Title` (the Collapsible case at `test/anatomy-parts-data.test.tsx:24-25` is the model).

**Focused commands.**

```bash
bun test ./test/chain-of-thought.test.tsx ./test/trace.test.tsx ./test/tool-call.test.tsx
bun test ./test/skins-smoke.test.tsx ./test/anatomy-parts-data.test.tsx ./test/axes.test.ts
bun test ./test/design-rules-shells.test.ts ./test/design-rules-source.test.ts
bun test ./test/platform-references.test.ts ./test/native-roles.test.ts
bun test ./test/docs-showcase.test.ts ./test/docs-library.test.ts ./test/detail-presentation.test.ts ./test/detail-specs.test.ts ./test/docs-rooms.test.ts ./test/docs-navigation.test.ts ./test/docs-platform-content.test.ts
bun test ./tools/audit/state-recipes.test.ts ./tools/audit/checklists.test.ts ./tools/docgen/doc-structure.test.ts
bun run check:api && bun run check:materials && bun run check:interactions && bun run v4:specs:check
bun run check:docs-components
bun run --cwd docs check:skins && bun run --cwd docs check:nav
bun run typecheck && bun run --cwd docs typecheck
```

Once: `bun run docs:gen:check`, `bun run agent-docs:gen:check`, the build and `bun run check-size`.

**By eye.** `/components/chain-of-thought` and the `c-agent-trace` card on the Data section page:

- Web, iOS, Android; light and dark; solid and glass (identical); 390 and 1440 wide.
- The Running variant through a whole cycle: the summary opening by itself, steps arriving under it, the newest running, the fold when it ends, and a reader's fold during a run surviving the next.
- The failure variant folded: the destructive summary and its words; opened: the failed step's error block.
- Three levels: summary, a step, the step's result links; the 22 px insets and the start rules lining up.
- A badge row wrapping at 390.
- A long summary title truncating before its detail; the largest system font size on iOS and Android; a right-to-left run.
- Reduce Motion toggled while the summary runs.

## 11. Acceptance criteria

- [ ] `ChainOfThought` and `ChainOfThoughtProps` are exported from `@nannier/canvas`; nothing else is.
- [ ] No string enum, no `style` restyle and no class hook; status resolves `error`, then `running`, through `TraceLine`.
- [ ] Steps are children; the component wraps them in a `Trace` and reads none of their props.
- [ ] The app writes the title and the count; the component composes no words.
- [ ] A chain with no steps is plain text; with steps it is a disclosure.
- [ ] Uncontrolled, it opens while `running`, folds when it ends, and yields to the reader's first toggle for good; `open` turns the rule off; `onOpenChange` reports toggles only.
- [ ] A step opened inside the chain keeps its state across folds.
- [ ] `running` sets busy; `error` is in the words and the ink; no live region.
- [ ] The source holds no style and no token and renders exactly one `TraceLine`; one build on every platform; nothing is added to the platform skins registry; `PLATFORM-REFERENCES.md` has the `Shared` row.
- [ ] No material node in solid or glass; the two trees are identical.
- [ ] `components/chain-of-thought` renders with its playground, anatomy (seven parts), states and the `trace` keyboard table; the entry sits after `confirmation` and before `flow-editor` in `REPOSITORY_COMPONENTS` and in `ENTRIES`; `c-agent-trace` links it and its scene holds one folded chain.
- [ ] API, materials, interactions, state recipe and audit plan entries exist and their checks pass.
- [ ] The focused commands of section 10 pass; the changeset is a minor naming only `@nannier/canvas`.

## 12. Risks and open questions

1. **`Depends on` differs from DECISIONS section 2.** The table lists 01, 02 and 10. The kit source imports only phase 01's pieces; the page, the scene and the tests use `ToolCall` (10); nothing in this phase imports `CodeBlock` directly, because a step's output reaches the chain through `ToolCall`. Recommended: 01 and 10, as the header states, following the rule that the column lists build dependencies only.
2. **The app writes the summary and its count.** Section 3 gives the reasons: the verb, plural rules and the failure count are the app's, and counting children would read their status or miscount fragments. The cost is a template literal at every call site; the docs page gives it. Alternative: a `count` prop and built-in words ("Researching", "Researched in N steps") through `<part>Label` props, as `Reasoning` does with `thinkingLabel` and `thoughtLabel`. Rejected: a count still needs a plural form per language, and the failure clause would need a second count and a second template. Revisit only if two consumers write the same sentence.
3. **The follow rule is always on.** An uncontrolled chain always opens while `running` and folds after; there is no boolean to turn it off, because a flat boolean cannot switch a default off (DECISIONS section 3.4). An app that wants another rule passes `open`. Recommended: keep it; it is the facts' rule and the reason the component exists.
4. **A failed chain folds.** `Task` (phase 14) opens a failed task by itself; this chain folds when the work ends even after a failure, and shows the failure through the destructive ink and the title while folded. That is the facts' rule ("so the failure shows while folded"). Recommended: keep the facts' rule; an app that wants a failed chain open passes `defaultOpen` at mount or controls `open`.
5. **A fold that `running` causes must move focus out of the steps.** This component drives the line through `open`, so the move must also run on a controlled fold. Settled: phase 01 moves focus in the effect that hides the panel, for a toggle, a change of the controlled `open` and a `live` fold alike (`plans/ai-chat/phases/01-trace.md:385`), and its section 10 tests the controlled case; `Task` relies on the same thing. Nothing is added here.
6. **`hasContent` is imported across directories.** The shell imports phase 01's pure `hasContent` from `../trace/trace.logic.js`. It is not exported from the barrel, `src/style/index.ts` or `src/style/public.ts`, and stays kit-internal. Recommended: import it, rather than writing a second emptiness rule that could drift from the line's own.
7. **The showcase scene grows.** The `c-agent-trace` scene already holds several lines from earlier phases. This phase replaces phase 01's "Searched the codebase" line with one folded line, which is one rendered line, the rule DECISIONS section 9 sets. If the card reads as a gallery at 390, the chain is the line to remove, keeping the link and the name.
8. **Error and running together set no busy state.** `TraceLine` resolves `error` first, so a chain still working after a failure is not busy for a screen reader while it stays open. Recommended: accept; the words ("Researching, 1 failed") carry it, and changing the precedence for one component would break DECISIONS section 3.3.
9. **Not verified.** The size added (estimated well under 1 KB gzip); that the playground passes the Usage example's steps as children when it renders the knobs; that the `Steps` anatomy part measures correctly inside the content panel; that `tools/audit/state-recipes.test.ts` asks for nothing beyond the disabled recipe. Each is a failing check or a visible fault with a clear fix.
