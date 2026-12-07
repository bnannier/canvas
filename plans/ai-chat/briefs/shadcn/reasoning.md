# shadcn.io facts: Reasoning

Behaviour reference only. Source page: https://www.shadcn.io/ui/reasoning (read 2026-12-05; fetched: true). Kind on shadcn.io: **pattern** (a documented composition with no installable file of its own).
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

Shows a model's thinking as one line in its reply. The line reads Thinking while reasoning streams in under it, then Thought, and folds shut when the answer starts so the answer is not pushed down. The reader can reopen it any time. For tool calls made before answering, use Chain of Thought instead.

## Parts and props

### Trace

Wrapper list for the reasoning line(s).

### TraceCollapsible

Holds open state; app passes open={open ?? running} and onOpenChange.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `open` | `boolean` |  | open ?? running |
| `onOpenChange` | `(open: boolean) => void` |  | Stores the reader's explicit choice. |

### TraceCollapsibleTrigger

Holds the line; becomes a button once text exists.

### TraceLine

The line; status running while streaming.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `status` | `"running" \| undefined` |  | running while a reasoning part is streaming. |

### TraceIcon

Spinner (LoaderCircle, animate-spin, motion-reduce:animate-none) while running; check (CircleCheck) when done.

### TraceTitle

Thinking while running; Thought when done; optionally Thought for 5s.

### TraceDescription

Optional duration (e.g. 12s) after the title; never shrinks so title truncates first.

### TraceCollapsibleContent

The reasoning text; whitespace-pre-wrap keeps line breaks, or render with a markdown renderer.

## States

- empty/pre-text: plain TraceLine reading Thinking, not focusable, no chevron
- streaming with text: status running, spinner icon, title Thinking, content open
- done: check icon, title Thought (optionally with duration), folds shut
- reader-opened/closed: explicit choice overrides automatic open
- closed with duration: finished line with check, Thought title and 12s description

## Behaviour rules

- Until the first reasoning text arrives the line is a plain non-interactive TraceLine; once text exists it is wrapped in a TraceCollapsible with the same line in the trigger. App must keep the line's state in the component that renders it so the switch does not reset state.
- Open state is owned by the app: useState<boolean>() starts undefined; open={open ?? running}; onOpenChange stores the reader's boolean. Opens while streaming, folds when streaming ends, reader's choice wins once set.
- running = streaming (useChat status === 'streaming') AND part.state === 'streaming'; checking both prevents a stuck shimmer if the stream stops early.
- Each reasoning block is its own reasoning part; a message can hold several, in arrival order among tool and text parts. Render each as its own line, or render parts in order to keep each thought next to its tool call, or join text for a single line.
- Duration is not in the reasoning part: server records time at reasoning-start and sends thoughtFor seconds on reasoning-end via messageMetadata; client reads message.metadata and shows it in TraceDescription or title (Thought for 5s). Server owns timing.
- Text is one string with newlines; whitespace-pre-wrap preserves them; for markdown use the answer renderer and drop that class.
- Trace adds no live region, so streaming thinking is not announced.
- No reasoning line appears if the model streams no reasoning or sendReasoning is false on toUIMessageStreamResponse.

## Keyboard and accessibility

- Once the thinking has text, the line is a button with aria-expanded.
- Before text arrives it is plain text and takes no focus.
- Tab moves to the reasoning line once it has text, then onward; Shift+Tab moves back.
- Enter or Space on the line opens/closes reasoning.
- Shimmer and height animation stop for prefers-reduced-motion; spinner uses motion-reduce:animate-none.
- Words Thinking and Thought carry the state; icons aria-hidden.
- No live region; reasoning is not read aloud as it streams.

## Composed from

- Trace
- Collapsible
- Message
- Bubble
- Message Scroller
- Button
- Spinner (related)

## Dependencies

- Trace component (component itself)
- lucide-react CircleCheckIcon / LoaderCircleIcon (examples)
- AI SDK useChat and reasoning parts, toUIMessageStreamResponse messageMetadata (example only)
- Streamdown for text (only in the AI Elements migration prompt)

## Browser-only mechanisms

- CSS shimmer on running title
- CSS height animation
- animate-spin / motion-reduce utility classes
- whitespace-pre-wrap CSS
- Tab-order semantics
- Server messageMetadata streaming (not DOM but stack-specific)

## Data shapes

- Reasoning part: { type: 'reasoning', text: string, state: 'streaming' | 'done' }
- Message metadata: { thoughtFor: number } seconds
- useChat status: 'streaming' etc.
- ReasoningLine props: { text: string; running: boolean }
- Stream part types: reasoning-start, reasoning-end

## Examples on the page

- [object Object]
- [object Object]
- [object Object]

## AI Elements equivalent

AI SDK Elements Reasoning (components/ai-elements/reasoning.tsx). Migration keeps exports Reasoning, ReasoningTrigger, ReasoningContent with isStreaming, open, defaultOpen, onOpenChange, duration props and the useReasoning context; trigger uses status=running instead of Shimmer; title reads Thinking while streaming then Thought for Ns; content keeps Streamdown.

## Notes

Pattern: no component file or props of its own; code to copy is the demo's. Install adds Trace only. Collapsed state is a single row; expanded content is muted text under the line. Open/close height animation is present but no duration is stated.

## Unverified

- The demo's ReasoningRow internals are not shown beyond the ReasoningLine snippet.
- Install command is behind sign-in.
