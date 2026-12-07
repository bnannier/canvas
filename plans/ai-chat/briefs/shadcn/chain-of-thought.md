# shadcn.io facts: Chain of Thought

Behaviour reference only. Source page: https://www.shadcn.io/ui/chain-of-thought (read 2026-12-05; fetched: true). Kind on shadcn.io: **pattern** (a documented composition with no installable file of its own).
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

Folds an agent's several tool calls under one summary line that reads Researching while they run and Researched in 3 steps once the answer starts. Each call is a step of its own that opens onto what it returned (build log, search results, matched files). For the model's own thinking use Reasoning; a single call should be a Tool line.

## Parts and props

### Trace (outer) / TraceCollapsible / TraceCollapsibleTrigger / TraceLine

The summary line with title (e.g. Researched in 3 steps) and summary status.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `status` | `"running" \| "error" \| undefined` |  | running while the chain runs, error if any step failed, otherwise none. |

### TraceCollapsibleContent (keepMounted)

Holds a nested Trace of steps; keepMounted so opened steps stay open when summary closes.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `keepMounted` | `boolean` | true by default on this content per FAQ | Keep closed content in DOM. |

### Step (TraceLine or TraceCollapsible per step)

One step; plain TraceLine until output exists, then a TraceCollapsible. The demo's Step switches on a done flag.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `status` | `"pending" \| "running" \| "error" \| undefined` |  | pending dims, running shimmers, error turns destructive. |

### Code Block

Step output such as a build log or error text.

### Trace of links

Web search results, one link per page with title, opening in new tab.

### Badge (variant secondary)

Compact results: file names or hostnames in a flex-wrap row.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `variant` | `string` |  | secondary |

## States

- step waiting: status pending, imperative title (Search the code for cacheKey)
- step running: status running, present participle title (Searching ...), plain line
- step done: no status, past tense (Searched ...), collapsible onto output
- step failed: status error, 'Failed to search ...', opens onto error text
- summary running: 'Researching', status running, open
- summary done: 'Researched in N steps'
- summary with failure: 'Researched in 3 steps, 1 failed', status error so failure shows while folded
- summary open/closed: auto open while running, folds when answer starts unless reader toggled

## Behaviour rules

- Summary opens while the agent works and folds when the answer starts (first text part), unless reader toggled first; app owns open state: useState<boolean>() undefined, open={open ?? running}, onOpenChange sets it.
- running = streaming && !answering; answering = last message has a text part; steps = last message's parts whose type starts with tool-; failed = count of parts with state output-error.
- Summary title: running ? 'Researching' : `Researched in ${steps.length} steps`; add failure count when failed; status error when any failed.
- TraceCollapsibleContent keepMounted so a step the reader opened stays open when the summary reopens; keepMounted=false drops closed content.
- A step becomes a collapsible only once its output arrives; a step with nothing to show stays a plain line with no chevron and no tab stop.
- Step output goes in that step's TraceCollapsibleContent, one level under its line.
- Search results shown as a Trace of links (one per page with title, new tab) or as hostname Badges when titles add nothing.
- A step with a failed tool call: error status plus title starting 'Failed to', error text in a Code Block.
- Each step title tense encodes state because status is not read by screen readers.
- Trace adds no live region, so new steps are not announced.
- AI Elements migration maps step status active->running, pending->pending, complete->none; search results become flex-wrap list of secondary Badges; ChainOfThoughtImage unchanged.

## Keyboard and accessibility

- Summary and each step with output are buttons with aria-expanded; Enter/Space toggles.
- A running step is plain text, no focus; content under a closed line is out of Tab and hidden from screen readers.
- Icons hidden from assistive tech; shimmer visual only; tense of titles (Searching vs Searched) conveys state.
- Tab order: summary, then each finished step and each search result link inside an open line; Shift+Tab reverses.
- Enter on a search result link opens the page in a new tab.
- No live region.

## Composed from

- Trace
- Code Block
- Badge
- Message
- Message Scroller
- Bubble

## Dependencies

- Trace, Code Block, Badge components (component itself)
- lucide-react CircleCheckIcon (examples)
- AI SDK useChat and tool- parts (example only)
- URL / new URL(url).hostname for badge labels (example)

## Browser-only mechanisms

- CSS shimmer
- CSS height animation
- target=_blank links opening a new tab
- Tab-order semantics
- flex-wrap CSS layout for Badges

## Data shapes

- Steps: array of tool parts { toolCallId, state: 'input-streaming'|'input-available'|'output-available'|'output-error', ... }
- Search result: { title, url } (hostname derived via URL)
- Step status mapping table: pending/running/none/error with titles Search / Searching / Searched / Failed to search
- AI Elements step status: 'active' | 'pending' | 'complete'

## Examples on the page

- [object Object]
- [object Object]
- [object Object]

## AI Elements equivalent

AI SDK Elements ChainOfThought (components/ai-elements/chain-of-thought.tsx). Migration keeps exports: ChainOfThought (open/defaultOpen/onOpenChange to TraceCollapsible), ChainOfThoughtHeader, ChainOfThoughtContent (keepMounted + Trace), ChainOfThoughtStep (icon in TraceIcon, label TraceTitle, description TraceDescription), ChainOfThoughtSearchResults/Result (secondary Badge), ChainOfThoughtImage unchanged.

## Notes

Pattern, no props of its own. Summary line is a single row; steps nested one level under it. Step output for an in-progress step does not exist yet. Install adds Trace, Code Block and Badge.

## Unverified

- The demo's Step component source is not shown; its done-flag switch is described only in prose.
- Install command behind sign-in.
