# shadcn.io facts: Plan

Behaviour reference only. Source page: https://www.shadcn.io/ui/plan (read 2026-12-05; fetched: true). Kind on shadcn.io: **pattern** (a documented composition with no installable file of its own).
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

Shows the steps an agent settles on before it starts, under one collapsible line naming the job with a count like '2 of 4 done'. Finished steps get a check, the current step shimmers, and unreached steps are dimmed, so the reader sees the whole job and progress. Use Task when steps appear as the agent works, and Queue for a changing to-do list.

## Parts and props

### Plan (pattern, no own props)

A Trace holding one TraceCollapsible: trigger line with title and count, content with an inner Trace of steps.

### TraceCollapsible

Holds open state. defaultOpen shows steps from the start. For folding when all steps finish, hold open state yourself as undefined until the reader clicks, then fall back to whether any step is left.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `defaultOpen` | `boolean` |  | Show steps initially. |

### TraceCollapsibleTrigger

The plan line as a button. Cannot contain another button.

### TraceLine

Plan line or a step line.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `status` | `"running" \| "pending" \| "error" \| none` | none | running: shimmer title; pending: dimmed; error: whole line in destructive color. |

### TraceIcon

Leading icon: RouteIcon on the plan line; CircleCheckIcon done, CircleDotIcon running, CircleIcon pending.

### TraceTitle

Title text; steps contain an sr-only state prefix.

### TraceDescription

Progress count on the plan line, e.g. '1 of 3 done'.

### TraceCollapsibleContent

Holds steps, optionally a short rationale sentence and an action (e.g. Approve) beneath the steps. Demo 'Details' uses flex flex-col gap-3 to space them.

### AI Elements parts mapped

Plan, PlanHeader, PlanTitle, PlanDescription, PlanContent, PlanTrigger (renders only children), PlanAction (placed beside the trigger, not inside), PlanFooter (plain container). isStreaming passed via context.

## States

- Step done: check icon, no status; sr-only 'Done: '.
- Step in progress: dot icon, status running (shimmer), sr-only 'In progress: '.
- Step pending: empty circle, status pending (dimmed), sr-only 'Not started: '.
- Step failed: status error (whole line destructive color), title says Failed ..., different icon such as a crossed circle.
- Plan line running: status running while streaming; error when a step failed so it shows while folded.
- Plan open or closed.

## Behaviour rules

- All steps are visible from the first update; pending ones are dimmed. Pending steps exist in Plan but not Task.
- Plan data is sent as a data part with fixed id 'plan' and replaced in place each time a step changes (send the whole plan each time). Transport is the app's.
- App counts finished steps for the description (e.g. 2 of 4 done); on failure leave count at really finished steps.
- running status is passed only while the chat streams, so the shimmer stops when the agent stops even mid-plan. App owns this.
- Demo replay: every 1.2 seconds one more step becomes done and the count increases by one.
- Open state is owned by TraceCollapsible; to fold when finished, app keeps open as undefined until user clicks and falls back to 'any step left'.
- Approve or Run button cannot go inside the line; put it in TraceCollapsibleContent below steps, or after the plan in the message when it must stay visible while folded.
- Steps are plain text and not focusable.

## Keyboard and accessibility

- Plan line is a button with aria-expanded; screen reader hears title, count and open state; Enter or Space toggles.
- Tab goes to the plan line only; steps skipped.
- Icons aria-hidden; status changes only appearance, so state must be words: sr-only Done, In progress, Not started prefixes.
- Failure not announced by color; say it in the title.

## Composed from

- Trace (installed)
- Collapsible
- Button
- Message
- Bubble
- Message Scroller

## Dependencies

- lucide-react icons (RouteIcon, CircleCheckIcon, CircleDotIcon, CircleIcon) - demo
- Base UI collapsible via Trace - component
- ai SDK createUIMessageStream, createUIMessageStreamResponse, data parts - only AI SDK example

## Browser-only mechanisms

- CSS shimmer on running lines
- CSS dimming for pending
- sr-only text
- button-inside-button DOM restriction
- Collapsible CSS animation

## Data shapes

- Plan data part: { type: "data-plan", id: "plan", data: { title, steps } }
- Step: title plus status among done, running, pending, error (exact field names not stated)
- Count string e.g. '2 of 4 done'

## Examples on the page

- [object Object]
- [object Object]

## AI Elements equivalent

AI SDK Elements Plan (components/ai-elements/plan.tsx): the Card with collapsible body becomes a Trace line; the Shimmer becomes status running.

## Notes

Install adds Trace only. No stated sizes. 1.2 second replay interval is for the demo only.

## Unverified

- Exact step data field names are not given.
- The Trace status prop type list was not fetched from Trace's own page.
