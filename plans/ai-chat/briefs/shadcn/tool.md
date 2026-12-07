# shadcn.io facts: Tool

Behaviour reference only. Source page: https://www.shadcn.io/ui/tool (read 2026-12-05; fetched: true). Kind on shadcn.io: **pattern** (a documented composition with no installable file of its own).
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

Shows each tool call an agent makes (running a command, reading a file) as one line in its reply, e.g. Ran git status --short. The title says whether the call is running, done, failed or denied, and a finished call opens onto its output in a Code Block. For delegated work use Subagent; for streaming command output use Terminal.

## Parts and props

### Trace

Container for one or more tool lines.

### TraceCollapsible / TraceCollapsibleTrigger / TraceCollapsibleContent

Used only for a finished call (output-available or output-error) so it opens onto its output.

### TraceLine

The call's line. Plain (no collapsible) for running and denied calls.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `status` | `"running" \| "error" \| undefined` |  | running while input streams/available and chat streams; error on failure; none when done or denied. |

### TraceIcon

Tool icon (e.g. Terminal), aria-hidden.

### TraceTitle

State-in-words title: Running ..., Ran ..., Failed to run ..., Denied ....

### CodeBlock / CodeBlockContent

Output display, size="sm"; CodeBlockContent gets max-h-64 (16rem) and wrap.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `size` | `string` |  | sm used for output. |
| `wrap` | `boolean` |  | Wrap long lines instead of sideways scroll. |
| `lineNumbers` | `boolean` |  | Used for whole-file output in the sheet demo. |

### Item (approval, outside Trace)

Pending approval question with Deny and Approve buttons; not a Trace line because it asks something of the reader.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `size` | `string` |  | sm |
| `variant` | `string` |  | outline |

## States

- running (input-streaming / input-available while chat streams): status running, shimmering title 'Running ...', plain line, no output
- waiting-for-approval (approval-requested): not a line; an Item with Deny and Approve outside Trace
- approved/running (approval-responded approved): status running, 'Running ...'
- denied (approval-responded not approved, or output-denied): plain line 'Denied ...', no status
- done (output-available): no status, 'Ran ...', collapsible onto output
- failed (output-error): status error, 'Failed to run ...', collapsible onto errorText
- stalled (input-streaming/input-available after chat stops): status error, 'Failed to run ...' (unless tool runs client-side, then treat as waiting)

## Behaviour rules

- Line is a TraceCollapsible only once output exists; running and denied calls are plain lines because an expand with nothing to show reads as broken.
- Mapping from tool-part state to status and title is entirely app-owned; Trace reads no tool state.
- Output cap: CodeBlockContent max-h-64 scrolls internally; wrap breaks long lines.
- Long outputs (a whole file) can open in a Sheet (or Dialog) from the line with lineNumbers, so the transcript keeps its place.
- Short input goes in the title (the command); full arguments can go in a second CodeBlock above the output as formatted JSON inside the same content, complete once part reaches input-available.
- Failed demo call can start open so the reader sees the error; error text is the output.
- Approval: pending Item with Deny and Approve (Deny first in tab order); the demo moves focus to Deny when the question appears unless reader focused elsewhere; after answering, buttons are removed and focus goes to Reset (where an app would focus its message input). App owns approval response via addToolApprovalResponse({ id, approved }); useChat sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithApprovalResponses resumes the chat.
- After answering, Item gives way to the call's own line: Running then Ran, or Denied.
- Client-run tools stay input-available after the chat stops until output is added; treat as waiting not failed.
- Streaming command output uses Terminal, not Tool.

## Keyboard and accessibility

- Finished call line is a button with aria-expanded named by its title; output block can take focus so long output scrolls from the keyboard.
- Running and denied calls are plain text, no focus.
- Icons aria-hidden; shimmer and red are visual only, so titles must say Running, Ran, Failed to run, Denied.
- Tab goes to the next finished call or into the output of an open one; Enter/Space toggles output.
- Sheet demo: line opens a dialog-like sheet that traps focus; Escape closes.
- Approval Deny/Approve are native buttons, Deny first; focus moved to Deny on appearance (demo behavior).

## Composed from

- Trace
- Code Block
- Item
- Button
- Sheet
- Dialog
- Message

## Dependencies

- Trace and Code Block components (component itself)
- lucide-react TerminalIcon (examples)
- AI SDK useChat, tool parts, addToolApprovalResponse, lastAssistantMessageIsCompleteWithApprovalResponses (examples only)
- Sheet/Dialog (example)

## Browser-only mechanisms

- CSS shimmer on running title
- max-h-64 CSS scroll cap and wrap
- Sheet/Dialog portals with focus trap and Escape
- Tab-order/focus movement to Deny
- aria-expanded button semantics
- CSS height animation

## Data shapes

- Tool part: { type: 'tool-runCommand', toolCallId, state, input: { command }, output: { stdout }, errorText, approval: { id, approved } }
- Tool part states: input-streaming, input-available, approval-requested, approval-responded, output-available, output-error, output-denied
- Mapping table: input-streaming/input-available -> running (streaming) or error after chat stops; approval-requested -> Item; approval-responded -> running if approved else Denied; output-available -> Ran; output-error -> error Failed to run; output-denied -> Denied
- addToolApprovalResponse({ id: part.approval.id, approved: boolean })

## Examples on the page

- [object Object]
- [object Object]
- [object Object]
- [object Object]

## AI Elements equivalent

AI SDK Elements Tool (components/ai-elements/tool.tsx), a Collapsible with a status Badge in its header. Migration keeps exports Tool, ToolHeader, ToolContent, ToolInput, ToolOutput, getStatusBadge, ToolPart; ToolInput/ToolOutput render CodeBlock size=sm; ToolOutput shows errorText on failure.

## Notes

Pattern with no props of its own; install adds Trace and Code Block. Output height capped at 16rem (max-h-64). Tool line is a single row; approval Item uses size sm, variant outline.

## Unverified

- Exact demo code for Item focus management not shown.
- Install command behind sign-in.
