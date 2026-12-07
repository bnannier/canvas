# shadcn.io facts: Open in Chat

Behaviour reference only. Source page: https://www.shadcn.io/ui/open-in-chat (read 2026-12-05; fetched: true). Kind on shadcn.io: **component**.
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

A button that drops down a menu of AI apps (ChatGPT, Claude, T3 Chat, Scira, v0, Cursor). Each item is a link that opens a new chat in a new tab with the query prefilled. Use it under docs pages, beside search results or at the end of an answer so a reader can continue in their own assistant. Nothing is sent until the user picks an app.

## Parts and props

### OpenIn

Root, a Base UI Menu root with context holding the query.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `query` | `string` |  | Text each app opens with: a question, prompt or page. |
| `open` | `boolean` |  | Controlled open state. |
| `defaultOpen` | `boolean` | false | Initially open. |
| `onOpenChange` | `(open, eventDetails) => void` |  | Open/close callback. |
| `onOpenChangeComplete` | `(open) => void` |  | After animations. |
| `actionsRef` | `RefObject<MenuRoot.Actions \| null>` |  | Imperative unmount/close. |
| `children` | `ReactNode \| render function of payload` |  | Menu content. |
| `closeParentOnEsc` | `boolean` | false | Submenu escape behavior. |
| `defaultTriggerId / triggerId` | `string \| null` |  | Trigger association. |
| `disabled` | `boolean` | false | Ignore interaction. |
| `handle` | `MenuHandle<Payload>` |  | External trigger handle. |
| `highlightItemOnHover` | `boolean` | true | Pointer highlights items. |
| `loopFocus` | `boolean` | true | Wrap keyboard focus. |
| `modal` | `boolean` | true | Modal state: locks page scroll and outside pointer interaction; on touch devices blocks outside taps but leaves page scrollable unless popup spans nearly full viewport width. |
| `onItemHighlighted` | `(item, eventDetails) => void` |  | Highlight changes with reason keyboard, pointer or none. |
| `orientation` | `MenuRoot.Orientation` | vertical | Arrow key axis. |

### OpenInTrigger

Trigger button; with no children draws an outline Open in chat button with a chevron. Accepts your own button via render.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `render` | `ReactElement \| function` | <Button type="button" variant="outline" /> | Replace the host button. |
| `disabled` | `boolean` | false | Ignore interaction. |
| `openOnHover` | `boolean` |  | Also open on hover. |
| `delay` | `number` | 100 | Hover open delay ms (requires openOnHover). |
| `closeDelay` | `number` | 0 | Hover close delay ms. |
| `nativeButton` | `boolean` | true | Native button rendering flag. |
| `handle / payload` | `MenuHandle / Payload` |  | Shared-trigger handle and payload. |

### OpenInContent

Menu popup (role menu, labelled by trigger); opens aligned to trigger start.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `finalFocus` | `boolean \| RefObject \| (closeType) => ...` |  | Element to focus on close. |
| `id` | `string` |  | Element id. |
| `render` | `ReactElement \| function` |  | Replace host. |
| `className` | `string` |  | Merged classes. |

### OpenInItem

Generic menu item for your own app; usually render a link through render.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `closeOnClick` | `boolean` | true | Close menu on click. |
| `disabled` | `boolean` | false | Ignore interaction. |
| `id` | `string` |  | Element id. |
| `inset` | `boolean` |  | Indent to align with icon items. |
| `label` | `string` |  | Text used for typeahead and filtering; falls back to rendered text. |
| `nativeButton` | `boolean` | false | Whether render target is a native button. |
| `onClick` | `MouseEventHandler` |  | Click handler. |
| `variant` | `"default" \| "destructive"` |  | Visual style. |
| `render` | `ReactElement \| function` |  | Replace host, e.g. an anchor. |

### OpenInGroup

Labelled group of items.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `children` | `ReactNode` |  | Group content. |
| `render` | `ReactElement \| function` |  | Replace host. |

### OpenInLabel

Group heading.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `inset` | `boolean` |  | Indent. |
| `render` | `ReactElement \| function` |  | Replace host. |

### OpenInSeparator

Divider between groups.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `render` | `ReactElement \| function` |  | Replace host. |

### OpenInChatGPT

Link item to https://chatgpt.com/ with search on; query param prompt.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` |  | Replaces text 'Open in <app>'; also typeahead text, otherwise the app name alone. |
| `closeOnClick` | `boolean` | true | Close on click. |
| `disabled / id / inset / nativeButton / onClick / variant / className` | `as OpenInItem` |  | Same as OpenInItem. |

### OpenInClaude

Link item to https://claude.ai/new; query param q.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label and shared item props` | `as OpenInChatGPT` |  | Same props. |

### OpenInT3

Link item to https://t3.chat/new; query param q.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label and shared item props` | `as OpenInChatGPT` |  | Same props. |

### OpenInScira

Link item to https://scira.ai/; query param q.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label and shared item props` | `as OpenInChatGPT` |  | Same props. |

### OpenInv0

Link item to https://v0.app; query param q.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label and shared item props` | `as OpenInChatGPT` |  | Same props. |

### OpenInCursor

Link item to https://cursor.com/link/prompt; query param text.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label and shared item props` | `as OpenInChatGPT` |  | Same props. |

### useOpenInContext

Hook exported so custom items inside OpenIn can read the query.

## States

- Menu open or closed.
- Item disabled.
- Item variant default or destructive.
- Custom Copy prompt item: label flips to Copied for about 1.5 seconds with menu kept open (closeOnClick false).
- Trigger disabled.

## Behaviour rules

- Selecting an app item opens its URL in a new tab (target _blank, rel noopener noreferrer) and closes the menu; the page stays open. The query travels in the URL, built with URLSearchParams so spaces and quotes survive.
- Provider URLs and params: ChatGPT chatgpt.com/ (search on) prompt; Claude claude.ai/new q; T3 t3.chat/new q; Scira scira.ai/ q; v0 v0.app q; Cursor cursor.com/link/prompt text.
- Default item text is Open in plus app name; label replaces it (e.g. Claude) and becomes the typeahead text.
- Items can be grouped with OpenInGroup, OpenInLabel and OpenInSeparator (Chat and Code groups demo).
- Custom app: OpenInItem rendering a link (Perplexity demo) with icon, name, arrow and a visually hidden '(opens in a new tab)'.
- closeOnClick=false keeps the menu open for actions such as Copy prompt.
- Keep query short because it is placed in the URL; for a long page put its URL in the query (e.g. 'Read this page and answer my questions about it' plus URL; markdown copy preferred).
- Apps may change their URL parameters; compare against the table if one stops prefilling.
- State ownership: menu open state is the component's (or controlled via open); query is app-provided.

## Keyboard and accessibility

- Trigger: button with aria-haspopup="menu" and aria-expanded; list is role=menu labelled by the trigger; items are links with menu item role.
- App marks and arrow are aria-hidden; each item is named by text plus a visually hidden note like 'Open in Claude (opens in a new tab)'.
- Typeahead: typing a letter moves to the next item starting with it (repeat C cycles ChatGPT, Claude, Cursor).
- Enter/Space on trigger opens; ArrowDown opens on first; ArrowUp opens on last. In menu arrows move with wrap, Home/End, Enter/Space opens the app and closes; Esc closes and returns focus to the trigger.
- An icon-only custom trigger needs an aria-label.

## Composed from

- Dropdown Menu (Base UI Menu)
- Button (default trigger)

## Dependencies

- Base UI Menu: component
- lucide-react icons: demos
- navigator.clipboard for Copy prompt item: example only
- URLSearchParams: component

## Browser-only mechanisms

- anchor links with target _blank and rel noopener noreferrer
- menu popup in a portal with modal page-scroll lock
- hover opening (openOnHover)
- visually hidden text utility
- URLSearchParams URL building
- clipboard API in demo

## Data shapes

- query: string
- Provider table: part name to base URL and query param name (prompt, q, text)
- Custom item URL e.g. Perplexity built from the query with URLSearchParams

## Examples on the page

- [object Object]
- [object Object]
- [object Object]
- [object Object]

## AI Elements equivalent

AI SDK Elements Open in Chat. Same parts and props; change the import from @/components/ai-elements/open-in-chat to @/components/ui/open-in-chat. Differences: rel noopener noreferrer, OpenInScira takes label, OpenInGroup added, useOpenInContext exported, menu aligns to the trigger start; on Base UI the trigger and link items take elements through render instead of a child.

## Notes

Six rows is already a long menu for a side path; include only apps the readers use. Menu is aligned to trigger start.

## Unverified

- Complete exact URL query strings (e.g. how search on is encoded for ChatGPT) are not given.
