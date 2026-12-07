# shadcn.io facts: Web Preview

Behaviour reference only. Source page: https://www.shadcn.io/ui/web-preview (read 2026-12-05; fetched: true). Kind on shadcn.io: **component**.
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

A small in-app browser for a page an agent built: back, forward, reload, an address field, the page in a sandboxed iframe, and a collapsible console listing the page's logs. Use beside the chat to show what generated HTML or a dev server renders so people can click through and read errors. For a static screenshot in a browser frame use Safari.

## Parts and props

### WebPreview

Root flex column that owns the address and a navigation history (typed or url-set addresses only). Toolbar and console keep size; frame takes the remaining height. Needs a height or it falls to the 150px iframe default.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `url` | `string` |  | Controlled address; pair with onUrlChange. |
| `defaultUrl` | `string` | "" | Initial address when url is not set. |
| `onUrlChange` | `(url: string) => void` |  | Called when the reader navigates, including back and forward. |
| `className` | `string` |  | Merged (e.g. h-96). |

### WebPreviewNavigation

Toolbar div containing navigation buttons and the address field.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged. |

### WebPreviewNavigationButton

Toolbar button with tooltip.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `action` | `"back" \| "forward" \| "reload"` |  | Binds to the preview's history; back and forward disable at either end; reload reloads the open page. Without it the button just runs onClick. |
| `tooltip` | `string` |  | Shown on hover and focus; also the accessible name. |
| `focusableWhenDisabled` | `boolean` | false | Focusable when disabled. |
| `nativeButton` | `boolean` | true | Base UI render concern. |
| `render` | `ReactElement \| function` |  | Replace host element. |
| `className` | `string` |  | Merged. |

### WebPreviewUrl

Address text input, labeled Address, always left-to-right. Holds a draft while typing.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` | `input value` | draft | Controlled value. |
| `defaultValue` | `string` |  | Uncontrolled default. |
| `onValueChange` | `(value: string, eventDetails) => void` |  | Fires when the value changes. |
| `render` | `ReactElement \| function` |  | Replace host. |
| `className` | `string` |  | Merged. |

### WebPreviewBody

Wrapper div for the sandboxed iframe titled Preview, with an optional loading overlay.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `src` | `string` |  | Page address, overriding the preview's address. |
| `srcDoc` | `string` |  | HTML to render in place of an address; sandbox then drops allow-same-origin. |
| `loading` | `React.ReactNode` |  | Covers the frame while set (e.g. a spinner). |
| `title` | `string` | Preview | Frame title for screen readers (stated in prose, not the table). |
| `sandbox` | `string` |  | Custom sandbox flags (stated in FAQ, not the table). |
| `className` | `string` |  | Merged. |

### WebPreviewConsole

A collapsible console panel with a toggle (showing a log count, e.g. Console 3) and a log list. It is itself the Base UI collapsible root.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `open` | `boolean` |  | Controlled open state. |
| `defaultOpen` | `boolean` | false | Initially open. |
| `onOpenChange` | `(open: boolean, eventDetails) => void` |  | Open/close callback. |
| `disabled` | `boolean` | false | Ignore interaction. |
| `logs` | `WebPreviewLog[]` | [] | Lines, oldest first, each with level (log \| warn \| error), message, timestamp; colored by level. |
| `render` | `ReactElement \| function` |  | Replace host element. |
| `className` | `string` |  | Merged. |
| `data-level` | `string` |  | Attribute mirroring a line's level. |

## States

- Console closed (default) vs open
- Log level: log | warn | error (warn and error get own color and icon and are marked in words)
- Back/forward disabled at history ends
- Loading overlay shown vs hidden (app-driven)
- Address draft (typed) vs committed address
- Page source: address (src/url) vs srcDoc HTML
- AI SDK building state: input-streaming or input-available shows loading; output-available shows srcDoc

## Behaviour rules

- Address and history owned by WebPreview (uncontrolled) unless url and onUrlChange are given; an address set from outside counts as a visit that Back can return from.
- History records only addresses the preview itself opened (typed or set via url); navigation inside the frame is not recorded and cannot be read cross-origin. To record page navigation the page posts the new address to the parent and the app sets url.
- Back, forward and reload buttons use action; back and forward disable themselves at ends; reload loads the open page again.
- Enter in the address field opens the typed address, or reloads if unchanged; Esc restores the open address over typed text.
- Scheme added like a browser: bare host becomes https://host; localhost:port or an IP gets http://; a path starting with / goes to the frame unchanged and resolves against the host app's origin, so the app should resolve such paths itself.
- srcDoc HTML is sandboxed without allow-same-origin (opaque origin, cannot read host cookies or storage); its plain links would resolve against the host site, so the page should postMessage the wanted address to the parent, which sets url (verify event source is its own frame).
- Console logs come from the app: for controlled HTML inject a script posting console calls and uncaught errors to the parent and append to logs; for a dev server in a sandbox stream logs from the server. Console starts closed.
- Default sandbox allows scripts, forms and popups; an address-loaded page keeps its own origin; untrusted pages should be served from a different origin.
- loading overlay covers the frame for as long as it is passed; the app drives it (e.g. while a tool call runs).
- Sites that send X-Frame-Options or CSP frame-ancestors render blank; keep an open-in-new-tab button (first demo has open-in-new-tab and maximize buttons that only run onClick).
- Times shown as hh:mm:ss on a 24-hour clock in every locale.
- AI SDK: pass tool output HTML as srcDoc once output-available; when a tool starts a dev server pass its address as url and omit srcDoc.

## Keyboard and accessibility

- Toolbar buttons named by tooltip (opens on keyboard focus); a button without one needs aria-label.
- Address field labeled Address and always left-to-right.
- Iframe titled Preview by default; pass a title naming the page.
- Console toggle reports expanded state; lines sit in a log region; warnings and errors are marked in words as well as icon and color.
- Tab moves through toolbar buttons, address field, into the page frame, then console toggle.
- Enter in field submits address; Enter or Space presses buttons and the console toggle; Esc in field restores address, on a toolbar button closes the tooltip.

## Composed from

- Button
- Tooltip
- Input
- Collapsible (WebPreviewConsole)
- Spinner (loading example)
- Artifact (companion)

## Dependencies

- iframe with sandbox and srcDoc (component)
- window.postMessage between page and parent (Console and Controlled demos)
- Base UI collapsible, input, tooltip, button (component)
- lucide-react ArrowLeft, ArrowRight, RefreshCcw (usage)
- ai SDK useChat and tool parts (example)

## Browser-only mechanisms

- iframe element, sandbox flags, srcDoc
- Same-origin policy, X-Frame-Options and CSP frame-ancestors constraints
- window.postMessage from iframe scripts for logs and navigation
- Browser-like URL normalization (scheme inference)
- Hover/focus tooltips on toolbar buttons
- CSS flex column with iframe filling remaining height
- Native input Esc and Enter handling
- Open in new tab and maximize actions

## Data shapes

- WebPreviewLog: { level: "log" | "warn" | "error", message: string, timestamp: Date or time value; shown hh:mm:ss }
- Tool part tool-createPage: state input-streaming | input-available | output-available; output.html
- Navigation history: ordered list of addresses with a current index (implied)
- postMessage payloads: console call/error entries and requested navigation addresses

## Examples on the page

- [object Object]
- [object Object]
- [object Object]
- [object Object]

## AI Elements equivalent

AI SDK Elements Web Preview. Part names kept; defaultUrl, onUrlChange, tooltip, loading and logs keep their meaning. Changes: WebPreview also takes url and keeps a history (onUrlChange fires on back and forward too); NavigationButton takes action; Body takes srcDoc (dropping allow-same-origin) and loading now covers the frame instead of sitting under it; WebPreviewConsole is the collapsible itself with its own open props rather than shared root context; times are hh:mm:ss on 24 hour clock in every locale.

## Notes

Needs an explicit height (demos use h-96); toolbar and console keep intrinsic size, frame fills the rest; without height the iframe is 150px. Loading demo duration is 1.5 seconds. Console shows a count next to the label in the toggle.

## Unverified

- WebPreviewBody title and sandbox props appear in prose but not in the props table.
- Exact log timestamp type is not stated.
- Maximize and open-in-new-tab buttons are demo-only wiring.
- Install command was behind sign-in.
