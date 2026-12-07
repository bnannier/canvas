# shadcn.io facts: Inline Citation

Behaviour reference only. Source page: https://www.shadcn.io/ui/inline-citation (read 2026-12-05; fetched: true). Kind on shadcn.io: **pattern** (a documented composition with no installable file of its own).
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

A small chip at the end of a sentence in an AI answer that names the backing site (hostname such as react.dev), links to the page, and previews the page title and description in a hover card on hover or keyboard focus. A recipe built from Button styling and Hover Card. Use for claim-by-claim checking in long answers; use Sources to list every page under the reply.

## Parts and props

### Citation (demo-defined component)

Takes one source and renders a HoverCard.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `source` | `{ description: string; title: string; url: string }` |  | Page being cited. |

### HoverCardTrigger (the chip)

Renders an anchor (Base UI trigger renders an a) styled with buttonVariants size xs variant secondary, content is the hostname plus an sr-only (opens in a new tab). href is the source url, target _blank, rel noreferrer.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `delay` | `number (ms)` | 600 (Base UI) ; demo uses 10 | Open delay. |
| `closeDelay` | `number (ms)` | 300 (Base UI) ; demo uses 100 | Close delay. |
| `href / target / rel` | `string` |  | Link attributes. |

### HoverCardContent (the card)

Preview: title (medium weight), muted description, and a second small underlined link showing the hostname (opens in a new tab). Width w-64, column with gap.

## States

- Card closed / open (opened by mouse hover or keyboard focus, closed when focus leaves the chip or Esc)
- Phone/touch: card stays closed; tap simply follows the link

## Behaviour rules

- Chip is the link: Enter or tap opens the source in a new tab. App owns placement of each chip in the text.
- Hover Card opens on mouse hover and on keyboard focus; ignores touch and the focus a tap gives; state owned by the Hover Card component.
- Card closes as soon as focus leaves the chip, so the card's own link is mouse-only.
- Chip text is the hostname with a leading www removed (demo helper), not a number or title, so the origin is known before opening.
- Placement: the AI SDK part has no text position, so ask the model in the system prompt to mark claims with bracketed source numbers like [2], split the text on those marks, and render the matching chip in place. Unmarked sources belong in a Sources list.
- AI SDK: source-url parts carry sourceId, url, optional title; sent only with sendSources: true or written manually from a custom stream via writer.write. Show hostname when title is missing.

## Keyboard and accessibility

- Chip is an anchor in the tab order; screen reader hears hostname then opens in a new tab.
- Base UI adds no ARIA to the chip or card, so title and description reach sighted users only; the hostname must be meaningful alone.
- Tab / Shift+Tab move between citations and open each card; Enter opens page; Esc closes the card and focus stays on the chip.
- A Badge was rejected because it renders a span that cannot take focus or navigate.

## Composed from

- Hover Card (HoverCard, HoverCardTrigger, HoverCardContent)
- Button (buttonVariants, secondary, xs)

## Dependencies

- Base UI hover card (component)
- URL constructor for hostname (pattern code)
- AI SDK source-url parts (integration)
- lucide not used

## Browser-only mechanisms

- Hover-only/focus-only disclosure via hover card
- Anchor with target _blank
- sr-only text
- Pointer hover vs touch distinctions in Base UI
- Inline text flow of chips within paragraphs

## Data shapes

- Source: { description: string; title: string; url: string }
- AI SDK source-url part: { type, sourceId, url, title? }
- Model-emitted bracket markers like [2] mapped to source index

## Examples on the page

- [object Object]

## AI Elements equivalent

AI SDK Elements Inline Citation: its trigger was a Badge and its card held a carousel of sources. Here a link styled as a Button replaces the Badge and the card shows one source. InlineCitationCard maps to HoverCard, InlineCitationCardTrigger to HoverCardTrigger, InlineCitationCardBody to HoverCardContent, InlineCitationSource to title plus link; InlineCitation, InlineCitationText, InlineCitationQuote and carousel parts are kept as they were per the migration prompt.

## Notes

No props of its own. Chip sits inline in running text at xs button size. Card is w-64. Delay values: Base UI default 600 open and 300 close; demo 10 and 100 ms.

## Unverified

- Hover Card and Button component internals were not fetched.
- Install command was behind sign-in.
