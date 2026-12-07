# shadcn.io facts: Sources

Behaviour reference only. Source page: https://www.shadcn.io/ui/sources (read 2026-12-05; fetched: true). Kind on shadcn.io: **pattern** (a documented composition with no installable file of its own).
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

A line under an AI reply that counts the pages the agent drew on (Used 3 sources) and expands into a list of links, one per page. Use when the agent searched the web or read docs so people can check provenance. Built from Trace; the code to copy is the demo's. For tying one sentence to a page use Inline Citation.

## Parts and props

### Sources (pattern, user-written component)

A Trace containing a TraceCollapsible. Takes a list of sources with url and optional title; the title reads Used N source/sources.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `sources` | `{ title?: string; url: string }[]` |  | Pages to list. Must be de-duplicated by the caller; the count uses sources.length. |

### TraceCollapsibleTrigger + TraceLine + TraceIcon + TraceTitle

The trigger line: globe icon, title text Used N sources, chevron. A button with aria-expanded.

### TraceCollapsibleContent + nested Trace

The list container revealed on expand.

### Source link

An anchor wrapping a TraceLine: truncated title (one line), then an arrow-up-right icon. Opens in a new tab with noreferrer. Title falls back to the URL hostname when missing; has a screen-reader-only (opens in a new tab) suffix.

## States

- Collapsed (list hidden, links out of tab order) vs expanded; demo sets defaultOpen so it starts expanded; omit it to start closed
- Singular source versus plural sources in the title
- No sources: render nothing at all
- Demo timing: rendered only after the reply text finishes streaming

## Behaviour rules

- Collapsible state is owned by the Trace collapsible (uncontrolled via defaultOpen), not the app unless it chooses to control it.
- Line is a button toggling the list; Enter/Space toggles.
- Each link opens in a new tab (target _blank, rel noreferrer); arrow icon flips in RTL.
- Title shows source.title or else new URL(url).hostname; full URL is avoided because TraceTitle keeps to one line and truncates with ellipsis.
- Count is sources.length after de-duplication by url (keep the first); a raw list with a page cited twice over-counts.
- Show the line after the reply text and only when at least one source exists, so it never pushes answer text down while streaming.
- AI SDK: sources arrive as message parts of type source-url with url and optional title; the route must pass sendSources: true to toUIMessageStreamResponse and the model/provider must report sources (e.g. web search or search grounding).
- Closed is calmer for long conversations; open suits research tools.

## Keyboard and accessibility

- Trigger is a button with aria-expanded, so a screen reader reads Used 3 sources and whether the list is showing.
- Each source is a plain link named by its title; icons are in TraceIcon which is hidden from screen readers, so each title ends in an sr-only (opens in a new tab).
- While closed, the links are out of the tab order.
- Tab / Shift+Tab move to the trigger then each source if open; Enter on the trigger toggles, on a source opens the page; Space toggles on the trigger.

## Composed from

- Trace (TraceCollapsible, TraceCollapsibleTrigger, TraceCollapsibleContent, TraceLine, TraceIcon, TraceTitle)
- Button and Hover Card are listed under With other components but not used in the snippet

## Dependencies

- lucide-react GlobeIcon and ArrowUpRightIcon (pattern code)
- Base UI collapsible via Trace (component)
- URL constructor for hostname fallback (pattern code)
- AI SDK source-url message parts and sendSources option (example/integration)

## Browser-only mechanisms

- Anchor tags with target _blank and rel noreferrer
- sr-only CSS utility for screen-reader-only text
- rtl:-scale-x-100 CSS variant to flip the arrow
- Collapsible panel height animation via CSS

## Data shapes

- Source: { url: string; title?: string }
- AI SDK source-url part: { type: "source-url", sourceId, url, title? } filtered and de-duplicated by url

## Examples on the page

- [object Object]

## AI Elements equivalent

AI SDK Elements Sources, SourcesTrigger, SourcesContent and Source (four components). Here they collapse into a Trace line that opens and a link around each line; a migration prompt keeps the old exports. SourcesTrigger takes a count.

## Notes

No props of its own; API is Trace's. Full-width list of single-line truncated rows. No timings stated.

## Unverified

- Trace component internals (not fetched).
- Install command was behind sign-in.
