# shadcn.io facts: Subagent

Behaviour reference only. Source page: https://www.shadcn.io/ui/subagent (read 2026-12-05; fetched: true). Kind on shadcn.io: **pattern** (a documented composition with no installable file of its own).
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

Shows work the agent handed to another agent as one line (Ran the research subagent) that opens into the tool calls the subagent made and the short report it returned. Lets readers check what was done without the subagent's whole transcript. Use Tool for a single call and Agent for describing setup before it runs.

## Parts and props

### Trace (outer) / TraceCollapsible / TraceCollapsibleTrigger / TraceLine

The run line with title (Running/Ran/Failed to run the ... subagent), status and optional TraceDescription duration.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `status` | `"running" \| "error" \| undefined` |  | running while subagent works, error on failure, none when done. |

### TraceIcon

Spinner while running, check when done.

### TraceDescription

Duration like 48s after the title; keeps width while title truncates.

### TraceCollapsibleContent

Holds optional Badges and task, a nested Trace of tool-call lines, then the subagent's report as plain text.

### Nested Trace

One line per subagent tool call; finished calls with output are collapsibles over a Code Block.

### Badge

Model name (e.g. anthropic/claude-sonnet-4.5) and tool names (e.g. runCommand) shown at top of content in Details.

### Code Block

Tool-call output.

## States

- running with no calls yet: plain line (nothing to open), spinner, shimmering title
- running with calls: collapsible, open, earlier calls done, newest call running
- preliminary output (output-available with preliminary: true): still Running
- done (output-available without preliminary): title Ran, check icon, no status, report after calls, folds shut
- failed (output-error, or running state after chat stops): status error, 'Failed to run ...', keep calls made so far with failed one marked
- each nested call: running (plain), ran (collapsible onto output), failed

## Behaviour rules

- Subagent in the AI SDK is a tool whose execute is an async generator; it runs the subagent, reads the stream with readUIMessageStream, and yields the subagent's UIMessage each time it grows. Render the tool part as the run's line and part.output.parts as the nested Trace, mapping nested tool parts as in Tool.
- Each yield arrives as a preliminary output (output-available with preliminary: true); the last yield arrives again without the flag as the final output. Must check preliminary before showing Ran, otherwise the line says Ran from the first update.
- Run line is a plain TraceLine until the first tool call arrives, then wrapped in a TraceCollapsible.
- Open state is app-owned: undefined until reader clicks, open={open ?? running}; opens while subagent works, folds when done unless the reader toggled.
- Add each call as it starts; newest runs while earlier are done; on report, switch title to Ran, drop status, put report after calls.
- Details (model, tools as Badges, task as one sentence, duration in TraceDescription) are optional and omitted when the title already says what was asked.
- TraceDescription does not shrink; title truncates first.
- Failed run keeps calls made before failure, with the failed one marked; a run still running when the chat stops is treated as failed.
- Trace adds no live region, so state changes are not announced; titles must say Running or Ran.

## Keyboard and accessibility

- Run line is a button with aria-expanded; each finished call with output is a button too; running calls are plain text and not tab stops.
- Spinner, check and chevron hidden from screen readers; shimmer visual only; words Running and Ran carry the state.
- Tab moves through the run line, then inside an open run each finished call and any visible output; Shift+Tab reverses.
- Enter or Space on a line opens/closes what it holds.
- No live region.

## Composed from

- Trace
- Code Block
- Badge
- Message
- Bubble
- Message Scroller

## Dependencies

- Trace, Code Block, Badge components (component itself)
- lucide-react CircleCheckIcon (examples)
- AI SDK tool with async generator execute, readUIMessageStream, preliminary outputs (example only)

## Browser-only mechanisms

- CSS shimmer on title
- CSS spinner animation
- CSS height animation
- Tab-order semantics
- Tailwind flex layout in content (flex flex-col gap-3)

## Data shapes

- Tool part states: input-streaming, input-available, output-available (with optional preliminary: true), output-error
- part.output: a UIMessage with parts (nested tool parts and text report)
- State mapping table: input-streaming/input-available -> running while streaming; output-available preliminary -> running; output-available -> Ran; output-error or running after chat stops -> error Failed to run
- Details: { model: string, tools: string[], task: string, duration: seconds }

## Examples on the page

- [object Object]
- [object Object]
- [object Object]

## AI Elements equivalent

None. The page states it is not the same as AI SDK Elements' Agent (a card showing an agent's setup: model, instructions, tools, output schema); that counterpart is the separate shadcn.io Agent component.

## Notes

Pattern, no props of its own; install adds Trace, Code Block and Badge. Structure is two levels: run line, then nested calls plus plain-text report. Anatomy image shows description (duration), badge, tool call, result inside the content.

## Unverified

- The exact demo markup for the Details demo is not shown beyond prose and anatomy.
- Install command behind sign-in.
