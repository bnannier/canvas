# shadcn.io facts: Suggestion

Behaviour reference only. Source page: https://www.shadcn.io/ui/suggestion (read 2026-12-05; fetched: true). Kind on shadcn.io: **pattern** (a documented composition with no installable file of its own).
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

A row of short prompt chips above the message field. Pressing one sends its label as the user's message. Useful on the first turn or for predicted follow-ups after a reply. Each chip is a small outline Button in a horizontally scrolling (or wrapping) row.

## Parts and props

### Suggestions (row)

Plain div with flex, gap-2, overflow-x-auto, overscroll-x-contain, scrollbar-none and scroll-fade-x. AI Elements typing is ComponentProps<'div'>.

### Suggestion (chip)

A Button with variant outline, size sm, className shrink-0 whose onClick calls the app send function with its own label.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `onClick` | `(suggestion: string) => void (AI Elements migration note)` |  | Called with the suggestion text. |
| `variant / size` | `outline / sm` |  | Button props. |
| `disabled` | `boolean` |  | Set on each Button while busy. |

## States

- Normal: enabled chips.
- Busy (status submitted or streaming): hide the row or disable each button.
- Empty: Follow-ups demo empties the row while a reply is on the way, then refills with new follow-ups.
- Scrolling row vs wrapped row (layout variants).

## Behaviour rules

- Pressing a chip sends its label word for word as the user's message; no hidden longer prompt. Owner: app (onSend).
- Suggestions are app state (initial list on first turn; replaced when a reply finishes; cleared when the user sends).
- Server decides follow-ups (ask model for follow-ups, or derive); with AI SDK, stream them as a custom data part and read from the last message once status is ready.
- Button type defaults to button so the row can sit inside the message form without submitting it.
- Scrolling variant: labels stay on one line (shrink-0), row scrolls sideways, overscroll contained, edges fade (only where more content exists in browsers with scroll-driven animations; both edges otherwise; flips in RTL).
- Wrapped variant: flex-wrap, no scroll or fade; suited to three or four short prompts in a wide composer.
- Focus on an offscreen chip scrolls the row to reveal it.
- Nothing is announced when sent; the transcript reports the new message (Scrolling demo uses a polite live line naming the sent suggestion).

## Keyboard and accessibility

- Each chip is a real button; label equals the prompt it sends.
- Row is a plain div with no role.
- Tab / Shift+Tab move between chips; Enter or Space sends. No arrow-key navigation, so each chip is a Tab stop; keep list short.
- Polite live region used in demos to announce sent message or arriving reply.

## Composed from

- Button
- scroll-fade utility (scroll-fade-x)

## Dependencies

- @ai-sdk/react useChat (sendMessage, status): example only
- CSS scroll-driven animations and mask for fade: utility
- No other packages

## Browser-only mechanisms

- CSS mask scroll-fade-x utility and scroll-driven animations
- overscroll-behavior contain
- hidden scrollbar utility
- Tab-order scroll-into-view
- aria-live polite region

## Data shapes

- suggestions: string[] (label equals message text)
- AI SDK status: submitted | streaming | ready; sendMessage({ text })
- Follow-ups as a custom data part on the assistant message (described, shape not given)

## Examples on the page

- [object Object]
- [object Object]
- [object Object]
- [object Object]

## AI Elements equivalent

AI SDK Elements Suggestions (a ScrollArea) and Suggestion (a Button). Migration: Suggestions becomes a div with the scroll-fade classes, Suggestion a Button variant outline size sm shrink-0, onClick called with the suggestion.

## Notes

Row sits above the message field. Keep labels short (about the length of Fix the failing build). Wrap for few prompts on wide layouts; scroll on phones.

## Unverified

- Exact data-part name/shape for streamed follow-ups.
