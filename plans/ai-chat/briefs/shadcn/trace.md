# shadcn.io facts: Trace

Behaviour reference only. Source page: https://www.shadcn.io/ui/trace (read 2026-12-05; fetched: true). Kind on shadcn.io: **component**.
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

Trace lists what an AI agent did on the way to its answer, one line per step (a search, a file read, a failed command). A line can stay plain text, expand onto its output, link to a page, or open a Dialog or Sheet. It is the base primitive that Reasoning, Tool, Chain of Thought, Subagent, Plan, Queue, Sources, Task, Terminal and others are composed from. The reply itself belongs in Message, not Trace.

## Parts and props

### Trace

Root list container (div, data-slot=trace). Spaces lines evenly and lays out any direct-child link or dialog/sheet trigger as a row with a focus ring.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged with the part's classes. |

### TraceLine

One step line (span, data-slot=trace-line). Plain text and not focusable until wrapped in a trigger, link or overlay trigger.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `status` | `"running" \| "error" \| "pending"` | none (done) | State of the work. running shimmers the title, error turns the line (and its trigger chevron) destructive, pending fades it. Exposed as data-status. |
| `className` | `string` |  | Merged with the part's classes. |
| `data-status` | `string` |  | Attribute that mirrors status. |

### TraceIcon

Leading icon slot (span). Hidden from screen readers.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged with the part's classes. |

### TraceTitle

Line label (span). Names the line for screen readers and is the part that truncates first on a narrow line.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged with the part's classes. |

### TraceDescription

Trailing short text after the title (span), such as a duration, result count or diff stat. Never shrinks, so the title truncates first. Keep to a number or a word.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged with the part's classes. |

### TraceCollapsible

Collapsible root built on Base UI Collapsible. Holds open state for a line that expands.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `open` | `boolean` |  | Controlled open state. |
| `defaultOpen` | `boolean` | false | Initial open state when uncontrolled. |
| `onOpenChange` | `(open: boolean, eventDetails: CollapsibleRootChangeEventDetails) => void` |  | Called when the panel opens or closes. |
| `disabled` | `boolean` | false | Ignore user interaction. |
| `render` | `ReactElement \| ((props, state) => ReactElement)` |  | Replace the host element or compose with another component. |
| `className` | `string` |  | Merged with the part's classes. |

### TraceCollapsibleTrigger

Button that wraps a TraceLine; adds a chevron after the line that rotates when open. Renders as a button with aria-expanded.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `nativeButton` | `boolean` | true | Whether it renders a native button when replaced via render; set false for non-button elements. |
| `render` | `ReactElement \| ((props, state) => ReactElement)` |  | Replace the host element. |
| `className` | `string` |  | Merged with the part's classes. |

### TraceCollapsibleContent

Panel for the detail, indented behind a thin rule, with a height animation. Stays mounted while closed (keepMounted effectively true per the FAQ).

| Prop | Type | Default | Notes |
|---|---|---|---|
| `disableAnimation` | `boolean` |  | Open and close at once without the height animation. |
| `hiddenUntilFound` | `boolean` | false | Lets browser find-in-page expand the panel; uses hidden=until-found and overrides keepMounted. |
| `keepMounted` | `boolean` | false (per Base UI table; page FAQ says the Trace wrapper keeps it mounted) | Keep element in DOM while hidden. Ignored when hiddenUntilFound is used. Set false to unmount on close. |
| `render` | `ReactElement \| ((props, state) => ReactElement)` |  | Replace the host element. |
| `className` | `string` |  | Merged with the part's classes. |
| `--collapsible-panel-height (CSS variable)` | `string` |  | Exposed CSS variable for the panel height used by the animation. |

## States

- status none: done/plain step (past-tense title, e.g. Ran pnpm install)
- status running: title shimmers (e.g. Running pnpm build); icon often a spinner
- status error: line and trigger chevron turn destructive (e.g. Failed to run pnpm lint)
- status pending: line fades (e.g. Run pnpm test)
- collapsible closed (default): children hidden, out of tab order and hidden from screen readers
- collapsible open: content visible; trigger chevron rotated
- line variants: static (plain span), expandable (collapsible trigger), link (internal chevron or external arrow-up-right), dialog trigger, sheet trigger
- trigger disabled via TraceCollapsible disabled

## Behaviour rules

- Every line starts closed unless defaultOpen is set on its TraceCollapsible (component owns state when uncontrolled; app owns it when open is passed).
- To make a line interactive, nest the TraceLine inside the trigger (TraceCollapsibleTrigger, a link, or a DialogTrigger/SheetTrigger); never give the span a click handler.
- Open-while-running pattern: app keeps the reader's choice in state starting undefined, passes open={reader choice ?? running}, stores the boolean from onOpenChange. Line opens while running, folds when it ends, reader's choice wins once set. App owns this state.
- Nested lines keep their open state when a parent closes because closed content stays mounted (keepMounted); set keepMounted false to unmount.
- Status is never derived: Trace tracks no work and does not propagate a child's status upward; the app sets status and title on each line, including summary lines above a failure (Turn demo sets error by hand on each ancestor).
- Trace does not read steps; a summary line's status and title are computed by the app from its steps.
- TraceDescription never shrinks; the title truncates first on a narrow line. Diff stat sets dir=ltr so +48 -12 reads correctly in RTL.
- A link line directly inside Trace ends in a chevron (internal) or an up-and-out arrow (new tab, with sr-only text saying it opens in a new tab).
- Dialog/Sheet trigger lines open an overlay with its own focus trap, Escape to close and focus return; Sheet suits long detail (diff, file) while keeping chat visible.
- Group: consecutive lines belong in one Trace; start a new Trace where the reply's own text breaks the run (agent sentence sits between two Trace lists).
- Sources pattern: a collapsible line like 'Used 3 sources' (starts open in demo) holding a nested Trace of external links; keep the count in the title.
- Commit pattern: collapsible 'Committed a1b2c3: ...' opening to one line per changed file with Added/Edited and line counts; each file opens its diff in a Sheet.
- Steps pattern: running summary line opening onto step lines; a step can itself expand into results, link out or still be running.
- Thinking demo: line reads Thinking with shimmer and stays open while text streams, then reads Thought and folds unless reader toggled first. Plain line until first text arrives.
- Tool calls demo: three commands run sequentially, each Running then Ran or Failed to run, opening onto output in a Code Block.
- Shimmer comes from a shimmer utility installed with Trace and stops under reduced motion.
- Trace adds no live region; nothing announces new lines.

## Keyboard and accessibility

- Trace adds no role. TraceLine is a span, read as text, skipped by Tab until wrapped.
- Inside TraceCollapsibleTrigger the line becomes a button with aria-expanded; inside a link or dialog trigger it takes that element's role and keys.
- TraceIcon is hidden from screen readers; TraceTitle names the line.
- Color (red) and shimmer are visual only, so state must be in title words: Running pnpm build, Failed to run pnpm lint.
- New-tab links should include an sr-only span saying so.
- Enter or Space on an expandable line toggles it; Enter follows a link; Enter or Space on dialog/sheet trigger opens the overlay.
- Tab goes to the next line that does something or into focusable content of an open line (e.g. Code Block); plain lines and closed content are skipped. Shift+Tab reverses.
- Reduced motion: shimmer stops (and height animation per sibling pages).
- Dialog/sheet trigger returns focus when overlay closes.

## Composed from

- Collapsible (Base UI)
- Code Block (output)
- Dialog
- Sheet
- Badge
- Message
- Message Scroller

## Dependencies

- Base UI Collapsible (component itself)
- lucide-react icons (examples)
- shimmer CSS utility installed with Trace (component itself)
- Code Block, Dialog, Sheet components (examples)
- AI SDK reasoning parts and tool parts states input-available, output-available, output-error (examples only)
- CSS height animation via --collapsible-panel-height (component itself)
- Browser find-in-page via hidden=until-found (optional feature of component)

## Browser-only mechanisms

- CSS shimmer utility on title (keyframe/mask sweep)
- CSS height animation using --collapsible-panel-height
- hidden=until-found browser find-in-page expansion
- render prop / data-slot / className merging (DOM/Tailwind)
- Link lines that open in a new tab (anchor target)
- Tab-order and focus ring semantics
- Dialog/Sheet portals with focus trap
- dir=ltr on diff stat for RTL pages
- sr-only utility class

## Data shapes

- AI SDK reasoning part: { type: 'reasoning', text, state: 'streaming' | done }
- AI SDK tool part states: input-available (running), output-available (done), output-error (failed)
- Line model: { status?: 'running'|'error'|'pending', title: string, description?: string, icon, detail?: content, href? }
- Sources: list of { title, host/url } links
- Commit: { sha, message, files: [{ path, added|edited, additions, deletions, diff }] }
- Turn: nested levels summary -> thought/summary -> commands with duration text like 'Worked for 2m 4s, 1 command failed'

## Examples on the page

- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]

## AI Elements equivalent

None stated for Trace itself; it is the base for Reasoning, Tool, Chain of Thought, etc., which each replace an AI SDK Elements component.

## Notes

Installation command requires sign-in (not visible). Lines are text-sized single rows; no fixed dimensions stated. Examples use max-w-sm container. Content is indented behind a thin rule. Patterns listed built from Trace: Chain of Thought, Plan, Queue, Reasoning, Sources, Stack Trace, Subagent, Task, Terminal, Test Results, Tool. Use Marker for a single note between turns; Steps for numbered flow; Accordion for FAQ-style headed sections.

## Unverified

- Exact animation durations are not stated.
- Exact default of keepMounted: API table lists default false while the FAQ states Trace's collapsible keeps it mounted; treat as keepMounted effectively true in Trace.
- Install file path is inferred from import path components/ui/trace; install command is behind sign-in.
