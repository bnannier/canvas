# shadcn.io facts: Attachment

Behaviour reference only. Source page: https://www.shadcn.io/ui/attachment (read 2026-12-05; fetched: true). Kind on shadcn.io: **component**.
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

A compact file card showing an icon or image thumbnail, file name, a description line such as PDF · 2.4 MB, and small action buttons such as remove or retry. Its state prop (idle, uploading, processing, error, done) changes its look. It only draws a file and never uploads it. Use it in composers and in messages.

## Parts and props

### Attachment

Root div (data-slot attachment). Mirrors props as data-orientation, data-size and data-state.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `orientation` | `"horizontal" \| "vertical"` | horizontal | Row layout or column (tall image card) layout. |
| `size` | `"default" \| "sm" \| "xs"` | default | Default suits a composer, sm sits beside message text, xs shows name alone. |
| `state` | `"idle" \| "uploading" \| "processing" \| "error" \| "done"` | done | Upload state that sets the look. |
| `className` | `string` |  | Merged classes. |

### AttachmentMedia

Leading preview slot: icon or image thumbnail. Image variant is a square, cropped to cover.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `variant` | `"icon" \| "image"` | icon | Icon container or square cropped image. |
| `className` | `string` |  | Merged classes. |

### AttachmentContent

Wrapper for title and description.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged classes. |

### AttachmentTitle

File name; truncates with an ellipsis (no wrapping).

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged classes. |

### AttachmentDescription

Secondary line (type, size, progress text, state words); truncates with an ellipsis.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged classes. |

### AttachmentActions

Container for action buttons; stacks above the trigger so they remain clickable.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged classes. |

### AttachmentAction

Small ghost icon button (remove, retry, cancel, copy link). Its aria-label is its only accessible name.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `size` | `"default"\|"icon"\|"icon-lg"\|"icon-md"\|"icon-sm"\|"icon-xl"\|"icon-xs"\|"lg"\|"md"\|"sm"\|"xl"\|"xs"` | icon-xs | Button size. |
| `variant` | `"default"\|"destructive"\|"ghost"\|"link"\|"outline"\|"secondary"` | ghost | Button style. |
| `clickEffect` | `boolean` | true | Click effect. |
| `focusableWhenDisabled` | `boolean` | false | Stay focusable when disabled. |
| `isLoading` | `boolean` | false | Show a loading indicator. |
| `nativeButton` | `boolean` | true | Whether render replacement is a native button. |
| `pill` | `boolean` | false | Fully rounded. |
| `render` | `ReactElement \| ((props, state) => ReactElement)` |  | Replace host element. |
| `className` | `string` |  | Merged classes. |

### AttachmentGroup

Horizontal row of cards that scrolls sideways, snaps to each card and fades at its edges.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged classes. |

### AttachmentTrigger

Invisible button covering the whole card for preview or link; actions stay clickable above it. Needs an aria-label.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `render` | `ReactElement \| ((props, state) => ReactElement)` |  | Compose with a Dialog trigger or a link. |
| `className` | `string` |  | Merged classes. |

## States

- idle: file picked but not sent; dashed border.
- uploading: title shimmers; demo shows Spinner in media, description like Uploading · 64%, and action becomes Cancel uploading <name>.
- processing: title shimmers; description like Processing document.
- error: media icon and description turn red; retry button beside it; description like Upload failed.
- done (default): plain finished chip.
- Orientation horizontal vs vertical (tall image card).
- Sizes default, sm, xs (xs demo has no description).

## Behaviour rules

- state only changes visuals through data-state; it adds no ARIA. The app owns state and drives transitions.
- The component never uploads; the app does the request and updates state. Progress text (percent) goes in AttachmentDescription; no built-in progress bar.
- Image thumbnails: show a local URL from URL.createObjectURL immediately; revoke it with URL.revokeObjectURL when the chip is removed or the real URL arrives.
- Remove: app removes the file from its list and cancels any running upload on press.
- AttachmentTrigger covers the card; pressing opens a Dialog preview or follows a link (new tab in the Image demo). Actions stay above it.
- Long names truncate with an ellipsis but only once the card has a width; an Attachment sizes to its content up to its container width, so give it a width or stretch it.
- AttachmentGroup scrolls horizontally with snap and edge fade; give each card a fixed width.
- Upload demo: picking files creates chips whose state goes uploading to done while a timer counts the description up to the file size (stand-in for real progress).

## Keyboard and accessibility

- Plain markup; state adds no ARIA, so write the state into AttachmentDescription.
- Each icon button needs an aria-label with the file name (Remove report.pdf; Cancel uploading design-system.zip).
- AttachmentTrigger needs an aria-label (Preview research-summary.pdf).
- Thumbnails need real alt text, or empty alt when the title already names the file.
- Demo Spinner is a status element named Loading; announce completion or failure with the file name in an app live region.
- Focus on trigger or an action draws the focus ring around the whole card.
- Tab / Shift+Tab move between actions and trigger; Enter activates; Space presses buttons.

## Composed from

- Button (AttachmentAction)
- Dialog (Trigger demo)
- Spinner (demo)
- Progress (listed under With other components)
- Input
- Message

## Dependencies

- Base UI render prop pattern (component itself)
- lucide-react icons (demo)
- URL.createObjectURL / revokeObjectURL, file input (Upload demo only)
- CSS scroll-snap and mask fade for AttachmentGroup (component)

## Browser-only mechanisms

- CSS keyframe/mask shimmer on title
- dashed border via CSS
- scroll-snap and edge-fade mask in AttachmentGroup
- invisible overlay button covering the card with z-index stacking over actions
- link opening in a new tab
- Dialog portal
- object URLs for thumbnails
- data-* attribute styling

## Data shapes

- state: idle | uploading | processing | error | done
- File: name, size, type; description formatted like PDF · 2.4 MB or Uploading · 64%
- AI SDK file part: url, mediaType, optional filename

## Examples on the page

- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]

## AI Elements equivalent

Not stated on this page (the page only mentions AI SDK file parts).

## Notes

Chips stretch to full column width in the States demo and use a fixed width in Group. Attachment sits in the Prompt Input block-start addon at size sm. Page says default size suits composer, sm beside message text.

## Unverified

- Exact dimensions, spinner/icon choices and shimmer timing are not given.
- Whether the shimmer applies to the description as well as the title.
