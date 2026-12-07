# shadcn.io facts: Environment Variables

Behaviour reference only. Source page: https://www.shadcn.io/ui/environment-variables (read 2026-12-05; fetched: true). Kind on shadcn.io: **component**.
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

A card of variables a project needs, one row each: name, optional Required badge, value masked as dots until a switch in the header shows every value, and a per-row copy button. Use it when an agent hands over configuration, such as keys created by a setup step or variables a deploy is missing. For a whole .env file use a Code Block.

## Parts and props

### EnvironmentVariables

Root card; owns the show-values state shared by all rows.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `showValues` | `boolean` |  | Controlled visibility. |
| `defaultShowValues` | `boolean` | false | Initial visibility when uncontrolled. |
| `onShowValuesChange` | `(show: boolean) => void` |  | true when shown, false when hidden. |
| `className` | `string` |  |  |

### EnvironmentVariablesHeader

Header row for title and toggle.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  |  |

### EnvironmentVariablesTitle

h3 title; reads Environment variables when no children.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  |  |

### EnvironmentVariablesToggle

Switch named Show values by aria-label; shows or hides every value in the card.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `checked` | `boolean` |  | Controlled. |
| `defaultChecked` | `boolean` | false |  |
| `onCheckedChange` | `(checked: boolean, eventDetails) => void` |  |  |
| `disabled` | `boolean` | false |  |
| `readOnly` | `boolean` | false |  |
| `required` | `boolean` | false |  |
| `size` | `sm \| default` |  |  |
| `name, form, id, value, uncheckedValue, inputRef, nativeButton, render, className` | `various` |  | Base UI Switch form and render props. |

### EnvironmentVariablesContent

List container for rows.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  |  |

### EnvironmentVariable

One row; takes name and value which child parts read. With no children it lays out name then value itself.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `name` | `string` |  | Variable name such as DATABASE_URL. |
| `value` | `string` |  | Value; masked until the card shows values. |
| `className` | `string` |  |  |

### EnvironmentVariableGroup

Flex group inside a row (name plus badge; value plus copy).

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  |  |

### EnvironmentVariableName

Name span, direction ltr.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  |  |

### EnvironmentVariableRequired

Badge (secondary by default) reading Required; can carry other words with a variant.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `variant` | `default\|destructive\|ghost\|info\|link\|outline\|secondary\|success\|warning` | secondary | Badge color. |
| `size` | `lg \| md \| sm` |  |  |
| `pill` | `boolean` |  | Fully rounded. |
| `render` | `ReactElement \| function` |  |  |
| `className` | `string` |  |  |

### EnvironmentVariableValue

Value span; shows dots when masked with a visually hidden word Hidden; data-masked attribute; children replace both value and dots.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  |  |

### EnvironmentVariableCopyButton

Icon button that copies; check icon after copy; data-copied attribute.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `copyFormat` | `"export" \| "name" \| "value"` | value | What to copy; export gives export NAME='value'. |
| `onCopy` | `() => void` |  | Called once on clipboard. |
| `onError` | `(error: Error) => void` |  | Called when clipboard refuses or is missing. |
| `timeout` | `number` | 2000 | Ms the check stays. |
| `focusableWhenDisabled` | `boolean` | false |  |
| `nativeButton` | `boolean` | true |  |
| `render` | `ReactElement \| function` |  |  |
| `className` | `string` |  |  |

## States

- Values masked (default) or shown (toggle on).
- Row masked value reads Hidden to assistive tech.
- Required or optional row (badge present or absent).
- Copy idle or copied (check icon for timeout).
- Controlled or uncontrolled show-values.
- Short values mask with one dot per character (under 20 chars).

## Behaviour rules

- Toggle shows or hides every value in its card at once; a row has no state of its own. Owner: component, or app via showValues and onShowValuesChange.
- Controlled demo: app hides production keys again five seconds after they are shown.
- Copy button copies the value by default even while masked; name copies the name; export copies a shell line with the value in single quotes and inner single quotes escaped; label changes to say which.
- After copying the icon turns to a check for timeout ms (default 2000), onCopy runs, and a polite live region says Copied.
- If the clipboard is missing (non-secure context) or refuses, onError fires and nothing is copied.
- To always show one value or a placeholder like Set on the server, pass children to EnvironmentVariableValue.
- The mask is only visual; real values are in props and in the DOM. Secrets the reader must not see should be sent empty or as placeholders from the server.
- Row layout starts at inline start; names and values forced left to right.

## Keyboard and accessibility

- Toggle is a switch named Show values by aria-label.
- Copy button label names its variable, such as Copy the value of DATABASE_URL; label changes with copyFormat.
- Polite live region announces Copied.
- Dots aria-hidden; a visually hidden Hidden stands in.
- Title is an h3.
- Tab goes to toggle then each copy button; Space or Enter on toggle flips; Space or Enter on a copy button copies.

## Composed from

- Switch
- Badge
- Button
- Agent (related)
- Artifact (related)
- Attachment (related)
- Code Block (alternative)
- Password Input (related)
- Sandbox Run (related)

## Dependencies

- Base UI Switch (component itself)
- Badge and Button (component itself)
- navigator.clipboard (component itself, secure context only)
- Live region element (component itself)

## Browser-only mechanisms

- navigator.clipboard secure-context requirement
- Visually hidden text (sr-only) for Hidden
- dir attribute ltr on values
- Hidden input behind the Switch for forms
- Polite aria-live region
- Logical start alignment for RTL

## Data shapes

- Row: { name: string, value: string, required?: boolean }.
- Copy outputs: value, name, or export NAME='value' with single quotes escaped.

## Examples on the page

- [object Object]
- [object Object]
- [object Object]
- [object Object]

## AI Elements equivalent

AI SDK Elements Environment Variables (components/ai-elements/environment-variables.tsx). Same part names and props (showValues, defaultShowValues, onShowValuesChange, name, value, copyFormat, onCopy, onError, timeout); labels improved.

## Notes

Card fills container; rows are two groups, name side and value side (name group shrink-0). Copy timeout default 2000 ms. Values shorter than 20 characters show their length in dots.

## Unverified

- Mask length for values of 20 or more characters is not stated.
- Toggle placement and exact card styling are only in the demo images.
