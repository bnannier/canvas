# shadcn.io facts: Schema Display

Behaviour reference only. Source page: https://www.shadcn.io/ui/schema-display (read 2026-12-05; fetched: true). Kind on shadcn.io: **component**.
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

Documents one HTTP endpoint on a card: method badge and path, a description, parameters, and request and response body fields that open into nested fields. Use it to document the API behind an agent's tool or a webhook. For a call that already ran with real input and output use Tool.

## Parts and props

### SchemaDisplay

Root. With no children draws header, description (if any) and a section for each non-empty list. With children, renders only those; each part reads method, path, description and lists from the root.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `method` | `HttpMethod (GET \| POST \| PUT \| PATCH \| DELETE)` |  | HTTP method; sets badge color. |
| `path` | `string` |  | Path; each {param} is highlighted. |
| `description` | `string` |  | What the endpoint does. |
| `parameters` | `SchemaParameter[]` |  | Path, query and header parameters. |
| `requestBody` | `SchemaProperty[]` |  | Request body fields. |
| `responseBody` | `SchemaProperty[]` |  | Response body fields. |
| `className` | `string` |  | Merged. |

### SchemaDisplayHeader

Header row holding method and path (and description in header-only cards).

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged. |

### SchemaDisplayMethod

Method Badge, carrying data-method. GET success, POST info, PUT and PATCH warning, DELETE destructive (METHOD_VARIANTS).

| Prop | Type | Default | Notes |
|---|---|---|---|
| `pill` | `boolean` |  | Fully rounded. |
| `size` | `"lg" \| "md" \| "sm"` |  | Size. |
| `variant` | `"default" \| "destructive" \| "ghost" \| "info" \| "link" \| "outline" \| "secondary" \| "success" \| "warning"` | "default" | Visual style. |
| `render` | `ReactElement \| function` |  | Replace host. |
| `className` | `string` |  | Merged. |

### SchemaDisplayPath

Path text, each {param} wrapped in a primary-colored span (data-slot schema-display-path-param); wraps at any character; dir ltr; children render as given, never as HTML.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged. |

### SchemaDisplayDescription

Paragraph under the header.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged. |

### SchemaDisplayContent

Container for the sections.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged. |

### SchemaDisplayParameters

Collapsible section 'Parameters' with count beside the heading, listing SchemaDisplayParameter rows.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `open` | `boolean` |  | Controlled open. |
| `defaultOpen` | `boolean` | true | Initially open. |
| `onOpenChange` | `(open, eventDetails) => void` |  | Open change handler. |
| `disabled` | `boolean` | false | Ignore interaction. |
| `render` | `ReactElement \| function` |  | Replace host. |
| `className` | `string` |  | Merged. |

### SchemaDisplayParameter

One parameter row: name, type badge, optional location badge, required label, description beneath (outside the button).

| Prop | Type | Default | Notes |
|---|---|---|---|
| `name` | `string` |  | Parameter name. |
| `type` | `string` |  | Type shown as badge. |
| `description` | `string` |  | Explanation under the name. |
| `location` | `"path" \| "query" \| "header"` |  | Where carried. |
| `required` | `boolean` |  | Marks required. |
| `className` | `string` |  | Merged. |

### SchemaDisplayRequest

Collapsible 'Request Body' section; rule between fields.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `open` | `boolean` |  | Controlled open. |
| `defaultOpen` | `boolean` | true | Initially open. |
| `onOpenChange` | `(open, eventDetails) => void` |  | Handler. |
| `disabled` | `boolean` | false | Ignore interaction. |
| `render` | `ReactElement \| function` |  | Replace host. |
| `className` | `string` |  | Merged. |

### SchemaDisplayResponse

Collapsible 'Response' section; rule between fields.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `open` | `boolean` |  | Controlled open. |
| `defaultOpen` | `boolean` | true | Initially open. |
| `onOpenChange` | `(open, eventDetails) => void` |  | Handler. |
| `disabled` | `boolean` | false | Ignore interaction. |
| `render` | `ReactElement \| function` |  | Replace host. |
| `className` | `string` |  | Merged. |

### SchemaDisplayBody

Container for fields inside a section.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged. |

### SchemaDisplayProperty

One body field: name, type badge, required label, description; if it has properties (object) or items (array) it becomes a collapsible that opens into child fields. Array items render as one entry named like items[].

| Prop | Type | Default | Notes |
|---|---|---|---|
| `name` | `string` |  | Field key. |
| `type` | `string` |  | Type badge (string, object, array...). |
| `depth` | `number` | 0 | Nesting level; each level indents 1rem; sets data-depth. |
| `description` | `string` |  | What the field holds. |
| `items` | `{ description?: string; items?: SchemaProperty; name: string; properties?: SchemaProperty[]; required?: boolean; type: string }` |  | Array item shape, opens under the field. |
| `properties` | `SchemaProperty[]` |  | Object fields, open under it. |
| `required` | `boolean` |  | Marks required. |
| `className` | `string` |  | Merged. |

### SchemaDisplayExample

Pre block for an example (e.g. JSON response) under fields; focusable with a region label.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged. |

## States

- Section (Parameters, Request Body, Response) open or closed; all default open; defaultOpen false starts closed.
- Nested field open or closed: fields at depth less than 2 start open; deeper start closed (depth < 2 check in SchemaDisplayProperty).
- Field required versus optional (written as 'required').
- HTTP method variants: GET success, POST info, PUT and PATCH warning, DELETE destructive.
- Header-only card (no sections) in the Methods demo.
- Empty lists: section omitted in default layout (a section for each list that has entries).
- Disabled collapsible.

## Behaviour rules

- Default layout draws header, description if given, then Parameters, Request Body, Response for each non-empty list; composing with children renders only the children and parts read data from the root context. Component owns this.
- Parts read method, path and lists from root, so children need no props repeated.
- Every {name} in the path is highlighted whether or not it appears in parameters.
- Parameters header shows a count beside the heading.
- Each nested level indents 1rem and keeps a rule between fields at every depth.
- Object properties and array items open into child fields; the array item is shown as a single 'name[]' entry.
- Sections and fields open via collapsible triggers; open state is the component's unless open and onOpenChange are supplied (app owned).
- Closed sections hide rows from screen readers and tab order.
- Long paths wrap at any character so the card never grows wider than its container.
- Method column can use a fixed width (w-16 in the Methods demo) so paths line up.
- RTL: card, sections, chevrons follow page direction and fields step in from inline start; path, field names, types, example stay ltr.
- JSON Schema conversion is the app's job via a toProperties function that follows properties and items, marks required from the schema's required list and defaults missing type to 'unknown'.

## Keyboard and accessibility

- Parameters, Request Body, Response and any field with children open from a button with aria-expanded.
- Field description sits outside its button so the button's name is field name, type and the word 'required'.
- Method and required are written out, not color-only.
- Closed sections' rows are hidden from assistive tech and the tab order.
- Example block is focusable so keyboards can scroll it and is a region; give it an aria-label (e.g. Example response).
- Tab and Shift+Tab move between sections, fields and the example block; Enter or Space toggle.
- dir ltr on path, names, types and example.

## Composed from

- Badge
- Collapsible
- Code Block (listed)
- Clipboard (listed)
- Tabs (listed)
- Scroll Area (listed)

## Dependencies

- Base UI Collapsible - component
- Badge - component
- No syntax highlighter or clipboard needed by the component itself (example is a pre)
- Zod 4 z.toJSONSchema - optional for conversion

## Browser-only mechanisms

- dangerouslySetInnerHTML removed in this version, but span-based path highlighting uses DOM elements
- CSS collapse animation
- pre element example block with scroll and tabIndex
- CSS break-anywhere path wrapping
- dir attributes for RTL
- data-slot, data-depth and data-method attributes for CSS targeting
- TRIGGER class focus ring and hover styles

## Data shapes

- SchemaParameter: { name: string; type: string; location?: "path" | "query" | "header"; required?: boolean; description?: string }
- SchemaProperty: { name: string; type: string; description?: string; required?: boolean; properties?: SchemaProperty[]; items?: { description?, items?: SchemaProperty, name, properties?, required?, type } }
- HttpMethod = GET | POST | PUT | PATCH | DELETE
- JsonSchema input: { description?, items?, properties?: Record<string, JsonSchema>, required?: string[], type? }

## Examples on the page

- [object Object]
- [object Object]
- [object Object]
- [object Object]

## AI Elements equivalent

AI SDK Elements Schema Display (components/ai-elements/schema-display.tsx); same part names and props; path params render as elements; method colors use Badge status variants; request and response put a rule between fields.

## Notes

Ships component at components/ui/schema-display and exports SchemaProperty and SchemaParameter types, METHOD_VARIANTS and HttpMethod. Card fills container width. Indent 1rem per level.

## Unverified

- Whether SchemaDisplayExample syntax-highlights is not stated; it is a pre element.
- Collapsible animation timing not stated.
- Exact wording of section headings beyond Parameters, Request Body, Response is not documented.
