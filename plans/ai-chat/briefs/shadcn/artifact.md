# shadcn.io facts: Artifact

Behaviour reference only. Source page: https://www.shadcn.io/ui/artifact (read 2026-12-05; fetched: true). Kind on shadcn.io: **component**.
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

A panel holding what the model made (a code file, plan or draft) apart from the conversation. A header has a title, a descriptive line and a row of icon actions (copy, download, close), and the content below scrolls independently. Use when the output is something to keep rather than a reply; for a snippet inside a message use a plain Code Block.

## Parts and props

### Artifact

Root div (data-slot artifact), a bordered column panel; give it a height for inner scrolling.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged with part classes. |

### ArtifactHeader

Row with children spaced apart: wrap title and description in one element so they stay at the start and actions sit at the end.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged. |

### ArtifactTitle

p element (no heading role by default).

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged. |

### ArtifactDescription

p element for status or meta line (e.g. Updated 1 minute ago, Writing...).

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged. |

### ArtifactActions

Row container for ArtifactAction buttons.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged. |

### ArtifactAction

icon-sm button with a tooltip. Name comes from label, else tooltip.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `icon` | `LucideIcon` |  | Icon component shown in place of children. |
| `tooltip` | `string` |  | Shown on hover and keyboard focus; also the accessible name when label is absent. |
| `label` | `string` | tooltip | Accessible name when it differs from the tooltip. |
| `focusableWhenDisabled` | `boolean` | false | Remain focusable when disabled. |
| `nativeButton` | `boolean` | true | Base UI render concern. |
| `render` | `ReactElement \| function` |  | Replace host element. |
| `className` | `string` |  | Merged. |
| `onClick / disabled` | `standard button props` |  | Used in demos; not in the table. |

### ArtifactClose

An x icon-sm button named Close (or named by text children). Renders only the button; changes nothing by itself.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `clickEffect` | `boolean` | true | Click effect. |
| `container` | `HTMLElement \| ShadowRoot \| null \| RefObject` |  | Portal target (Base UI). |
| `focusableWhenDisabled` | `boolean` | false | Focusable when disabled. |
| `isLoading` | `boolean` | false | Loading indicator. |
| `nativeButton` | `boolean` | true | Base UI render concern. |
| `portalOwnerRole` | `React.AriaRole` |  | Role for hidden aria-owns owner element. |
| `render` | `ReactElement \| function` |  | Replace host element. |
| `className` | `string` |  | Merged. |

### ArtifactContent

Scrolling body with padding but no type styles; takes the remaining height under the header.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged. |

## States

- Streaming/writing (description says Writing, actions disabled) vs complete
- Open vs closed panel (app-owned; render only while open)
- Copy action: idle vs Copied (check icon, tooltip and accessible name change for 2 seconds)
- AI SDK tool part state input-streaming drives Writing... description

## Behaviour rules

- Artifact only lays out; app owns open/closed state, close handling, copy and download handlers, and streaming status.
- Content scrolls inside the panel only when the Artifact has a height (fixed or filling a parent with a height); otherwise the panel grows and the page scrolls. Header keeps its size.
- Actions disabled until content is complete so copy or download never hands over half a file.
- Copy swaps icon to a check and tooltip to Copied for 2 seconds; the button's name changes with the tooltip so the confirmation is not only visual.
- Download in the demo uses a Blob and temporary link to save a Markdown file.
- Close: app keeps open state, removes the panel on close, and moves focus back to the button that opened it (e.g. Release notes), else focus falls to body.
- Side-by-side layout: flex row with message list, Artifact gets a width and full height; stacks on narrow screens (switch at the small breakpoint); can use Resizable for a draggable split or open in a Sheet on phones.
- Streaming description is a polite live region so a screen reader hears writing start and end.
- AI SDK: model writes via a tool (writeDocument) whose input has title and content; render the latest tool part as it stands and say Writing while state is input-streaming.
- Content can be a Code Block (padding removed so lines run edge to edge), Markdown renderer output, or a Web Preview.

## Keyboard and accessibility

- Artifact has no role; ArtifactTitle is a paragraph. When the panel is an area beside the chat, add region role with aria-labelledby pointing at the title id, and give the title heading role and aria-level (app responsibility).
- Each ArtifactAction is a button named by label or tooltip; an icon with neither has no name; tooltip opens on keyboard focus and hover.
- ArtifactClose is named Close unless its children are text.
- Tab / Shift+Tab move between actions and close; Enter or Space press; Esc closes the focused action's tooltip.
- Description in the streaming demo is a polite live region.

## Composed from

- Button (icon-sm)
- Tooltip (Base UI tooltip, needs no provider)
- Code Block (in examples)
- Web Preview, Resizable, Sheet (optional companions)

## Dependencies

- lucide-react icons (component API takes LucideIcon)
- Base UI tooltip and button (component)
- navigator.clipboard (Document demo only)
- Blob and temporary anchor download (Document demo only)
- ai SDK useChat and tool parts (example)

## Browser-only mechanisms

- Hover and focus tooltips
- Portal for ArtifactClose (container and portalOwnerRole)
- Blob URL and temporary anchor download
- navigator.clipboard
- Flex row to column responsive breakpoint
- CSS overflow scrolling in content
- DOM focus restoration after close

## Data shapes

- Tool part tool-writeDocument: input { title, content }, state e.g. input-streaming | output-available
- Document content: Markdown string or code string

## Examples on the page

- [object Object]
- [object Object]
- [object Object]
- [object Object]

## AI Elements equivalent

AI SDK Elements Artifact. Parts keep their names; tooltip, label and icon on ArtifactAction keep meaning. Changes: actions and close are icon-sm Buttons (previously sm buttons shrunk by classes); name is an aria-label instead of a hidden span (label then tooltip); ArtifactClose keeps the name Close with an icon child, text children name it instead; no TooltipProvider needed.

## Notes

Fills the width of its parent unless max-w or width is set (demos use max-w-md and h-96). Header: title/description group at start, actions at end. Copy confirmation lasts 2 seconds.

## Unverified

- Exact visual styling (border, padding) not given.
- Whether ArtifactAction forwards onClick and disabled is inferred from demo prose.
- Install command was behind sign-in.
