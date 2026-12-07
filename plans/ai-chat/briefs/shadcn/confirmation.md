# shadcn.io facts: Confirmation

Behaviour reference only. Source page: https://www.shadcn.io/ui/confirmation (read 2026-12-05; fetched: true). Kind on shadcn.io: **pattern** (a documented composition with no installable file of its own).
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

The question an agent asks before a risky tool call runs: a bordered row with the call itself (e.g. Run rm -rf dist?), an optional description, and Deny and Approve buttons. Use it for calls that delete, spend, send or cannot be undone; let reads and searches run without asking. Once answered it gives way to the call's Tool line.

## Parts and props

### Item (size=sm, variant=outline)

Bordered row container. Plain div with no role by default; demo adds group role named by its title via aria-labelledby.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `size` | `string` |  | sm |
| `variant` | `string` |  | outline |

### ItemMedia (variant=icon)

Leading icon slot (e.g. Terminal), aria-hidden.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `variant` | `string` |  | icon |

### ItemContent

Text column holding title and description.

### ItemTitle

The call word for word, e.g. Run {command}?, taken from the tool's input.

### ItemDescription

One line on where it runs or what it touches (e.g. The command runs in this project).

### ItemActions

Right-side action area holding the buttons.

### Button (Deny, size=sm, variant=outline)

Denies the call; first in tab order.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `onClick` | `() => void` |  | onDeny |

### Button (Approve, size=sm)

Approves the call.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `onClick` | `() => void` |  | onApprove |

### Confirmation (demo wrapper function)

Example component taking props.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `command` | `string` |  | The command shown in the title. |
| `onApprove` | `() => void` |  | Approve handler. |
| `onDeny` | `() => void` |  | Deny handler. |

## States

- pending (approval-requested): row visible with Deny and Approve; nothing runs
- approved (approval-responded approved): row replaced by Tool line Running then Ran (output-available or output-error)
- denied (output-denied): row replaced by Tool line Denied
- unanswered: call stays approval-requested; if the reader sends another message, the unanswered request from an earlier turn is dropped from the model's view
- stale (earlier turn): buttons should be hidden so a late click cannot answer a dropped call

## Behaviour rules

- Rendered in the agent's message while the call waits, outside the Trace of steps, because it asks something of the reader rather than reporting work. App owns this placement and the answer state.
- Approve and Deny call app handlers; with the AI SDK, addToolApprovalResponse({ id: part.approval.id, approved, reason? }) and useChat sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithApprovalResponses so the chat resends once every request is answered.
- Server side: toolApproval: { runCommand: 'user-approval' } on streamText (AI SDK 7); entry may be a function of the call's input returning user-approval only for risky calls (e.g. only commands starting with rm). needsApproval on the tool is deprecated but works.
- The part moves approval-requested -> approval-responded; on resend, approved runs and ends output-available or output-error; denied ends output-denied.
- Optional reason: a short text field appearing after Deny whose text is sent as reason with the denial; keep optional so a quick Deny works.
- Deny is first on purpose so a hurried Enter never runs a destructive call; demo moves focus to Deny when the question appears.
- After answering, the question and focused button are removed; demo moves focus to Reset (app would focus message input).
- Never answered: nothing runs; stream ends at the question; demo Reset clears the thread.
- Title should state exactly what will run from the tool's input, not the model's paraphrase.

## Keyboard and accessibility

- Demo gives the Item the group role named by its title via aria-labelledby, so a screen reader reads 'Run rm -rf dist?' before the button.
- Deny and Approve are native buttons; Tab goes Deny then Approve; Shift+Tab reverses or leaves the question.
- Enter or Space on a focused button gives that answer.
- Focus moved to Deny when the question appears; after answering focus moved to Reset/message input to avoid focus loss.
- Icon aria-hidden.

## Composed from

- Item
- Button
- Trace (resulting line)
- Tool
- Message
- Bubble

## Dependencies

- Item and Button components (component itself)
- lucide-react TerminalIcon (example)
- AI SDK streamText toolApproval, useChat, addToolApprovalResponse, lastAssistantMessageIsCompleteWithApprovalResponses, convertToModelMessages (example only)
- zod inputSchema (server example only)

## Browser-only mechanisms

- Focus management via DOM focus to Deny and Reset
- Tab-order semantics and native button keys
- role=group with aria-labelledby
- Item styling via Tailwind classes

## Data shapes

- Tool part: { state: 'approval-requested' | 'approval-responded' | ..., input: { command }, approval: { id, approved? } }
- addToolApprovalResponse arg: { id: string; approved: boolean; reason?: string }
- toolApproval config: { [toolName]: 'user-approval' | (input) => 'user-approval' | undefined }
- Confirmation props: { command: string; onApprove: () => void; onDeny: () => void }

## Examples on the page

- [object Object]

## AI Elements equivalent

AI SDK Elements Confirmation (an Alert with request, accepted and rejected slots). Migration keeps exports Confirmation (renders Item outline sm, keeps approval and state props and context), ConfirmationTitle (ItemContent with ItemTitle), ConfirmationActions (ItemActions), ConfirmationAction (Button size sm), and keeps ConfirmationRequest, ConfirmationAccepted, ConfirmationRejected.

## Notes

Pattern, no props of its own; install adds Item and Button. Compact single bordered row, size sm. Related components: Alert Dialog, Questionnaire, Checkpoint, Alert, Action Bar, Suggestion.

## Unverified

- The demo's exact focus-management code and the reason text field implementation are not shown.
- Install command behind sign-in.
