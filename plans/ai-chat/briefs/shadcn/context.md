# shadcn.io facts: Context

Behaviour reference only. Source page: https://www.shadcn.io/ui/context (read 2026-12-05; fetched: true). Kind on shadcn.io: **pattern** (a documented composition with no installable file of its own).
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

A small button near the message field showing how much of the model's context window the conversation has used (e.g. 8% context). Hovering or focusing it opens a card with tokens used against the limit, a progress bar, and input, output and reasoning counts. Show it in chats long enough to fill the window.

## Parts and props

### (no props of its own)

Hover Card whose trigger is an outline sm Button and whose content holds a header row, Progress and a breakdown list. Composed from HoverCard, HoverCardTrigger, HoverCardContent, Button, Progress.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `HoverCardTrigger delay / closeDelay` | `number (ms)` | demo: 10 / 100 | Hover open and close delays. |
| `HoverCardTrigger render` | `<Button size="sm" variant="outline" />` |  | Trigger button. |
| `Progress aria-label / value` | `string / number` | Context used / percent | Usage bar. |
| `HoverCardContent className` | `flex w-64 flex-col gap-3` |  | Card width about 16rem in demo. |

## States

- Normal: outline button with label '<percent>% context'.
- Nearly full (percent past WARN_AT=80 in demo; shown at 92%): button switches to destructive variant with warning icon; label becomes '92% context, nearly full'; the card adds a line suggesting a new chat.
- Card open or closed.
- While streaming: value keeps the previous turn's value (does not drop to 0%).
- At 100%: next request does not fit and the provider rejects it; app must decide to drop oldest messages or end the chat.

## Behaviour rules

- used = input + output tokens of the latest step with usage; reasoning is already included in output so it is excluded from the total and shown indented under Output. percent = Math.round(used / limit * 100).
- Do not sum tokens across messages: each request resends the whole thread so input already counts earlier messages. Prefer the finish-step usage over finish totalUsage (which overstates for multi-step tool runs).
- The limit is app-supplied per model; the SDK does not report context window.
- formatTokens: values under 1000 as-is; otherwise (value/1000).toFixed(1) with trailing .0 removed plus k (e.g. 10.7k, 128k).
- Card rows: header 'Context' with 'used / limit', Progress bar, then Input, Output, and indented Reasoning rows. Demo values: input 8420, output 2240, reasoning 980, limit 128000.
- Counts update only when a step finishes; read usage from the latest message that has it. Server attaches usage via messageMetadata for finish-step parts.
- Card opens on mouse hover and keyboard focus (delay 10 ms, close 100 ms) and closes when focus moves on; it does not open on touch.
- For phones, use a Popover that opens on press instead.

## Keyboard and accessibility

- Trigger is a button whose text is its accessible name, so the percentage (and any near-full warning) must be in the label.
- Base UI does not associate the card with the button, renders it at the end of the page and closes on focus move; the breakdown reaches sighted users only.
- Tab focuses the button and opens the card; moving focus closes it; Esc closes the card with focus staying on the button.
- Progress has aria-label Context used.
- Card does not open on touch or tap-focus.

## Composed from

- Hover Card
- Progress
- Button

## Dependencies

- Base UI Hover Card and Progress via shadcn.io components: component
- ai SDK (toUIMessageStreamResponse messageMetadata, usage inputTokens/outputTokens): example only

## Browser-only mechanisms

- hover-triggered card with delays
- focus-triggered popup
- portal rendered at end of page
- no touch support for the card
- hover/focus interaction model

## Data shapes

- usage: { input, output, reasoning, limit } (demo numbers)
- AI SDK usage: inputTokens, outputTokens (includes outputTokenDetails.reasoningTokens)
- message.metadata.usage attached from finish-step part
- rows: [{ label, value, inset? }]

## Examples on the page

- [object Object]
- [object Object]

## AI Elements equivalent

AI SDK Elements Context (a Hover Card with usage parts and a cost estimate). Migration keeps exports: Context (HoverCard with usedTokens, maxTokens, usage, modelId in context), ContextTrigger (HoverCardTrigger with outline sm Button showing percent, delay and closeDelay), ContextContent, ContextContentHeader (used and max tokens plus Progress aria-label Context used), ContextContentBody, ContextContentFooter, and usage parts.

## Notes

Card is 16rem wide in the demo; the trigger is a small outline button. This page does not include a cost estimate.

## Unverified

- Output value shown in the anatomy image (1.3k) differs from the code's 2240 output; treat code as authoritative.
- Warning icon name and card text for nearly-full are not given in code.
