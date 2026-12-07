# Phase 37: Schema Display → SchemaDisplay

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/schema-display |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/schema-display.md` |
| Kind | New kit component |
| Canvas exports | `SchemaDisplay`; types `SchemaDisplayProps`, `SchemaDisplayItem` |
| Tier and directory | `src/organisms/schema-display/` |
| Docs page | `components/schema-display`, new |
| Depends on | 01 (`isolate` from `src/style/isolate.ts` for the path, names, types and locations) |
| Unblocks | none |
| Size | M: one card with a header, three collapsible sections and recursive field rows that open by depth, drawn from kit primitives with the Card as its one injected part, plus the full docs and registry filing of a new organism |
| New capability needed | none |

## 1. What the shadcn component does

A card that documents one HTTP endpoint: the method as a coloured badge, the path with its
parameters marked, a description, the parameters, and the request and response body fields, which
open into their nested fields. It documents the API behind an agent's tool or a webhook. A call that
already ran with real input and output is shown by `ToolCall`, not by this one.

Parts:

- `SchemaDisplay`: the root. With no children it draws the header, the description when given, and
  a section for each list that has entries. With children it draws only those, and each part reads
  the method, path, description and lists from the root.
- `SchemaDisplayHeader`: the row with the method and the path (and the description in a
  header-only card).
- `SchemaDisplayMethod`: the method badge. GET is success, POST info, PUT and PATCH warning,
  DELETE destructive.
- `SchemaDisplayPath`: the path. Each `{param}` is drawn in the primary colour. The path wraps at
  any character, is always left to right, and its text is never parsed as HTML.
- `SchemaDisplayDescription`: a paragraph under the header.
- `SchemaDisplayContent`: the container of the sections.
- `SchemaDisplayParameters`, `SchemaDisplayRequest`, `SchemaDisplayResponse`: collapsible
  sections headed "Parameters" (with the count beside it), "Request Body" and "Response". Each takes
  `open`, `defaultOpen` (true), `onOpenChange` and `disabled`.
- `SchemaDisplayParameter`: one parameter row: the name, a type badge, an optional location badge
  (path, query, header), the word "required", and the description beneath, outside the row's
  button.
- `SchemaDisplayBody`: the container of the fields inside a section.
- `SchemaDisplayProperty`: one body field: name, type badge, "required", description. A field with
  `properties` (an object) or `items` (an array) is collapsible and opens into child fields; the
  array's element is one entry named `name[]`. Each level indents 1rem.
- `SchemaDisplayExample`: a `pre` block for an example (a JSON response), focusable, a region with
  an `aria-label` such as "Example response".

States:

- A section is open or closed. All start open; `defaultOpen` false starts one closed.
- A nested field is open or closed. Fields at depth 0 and 1 start open; deeper fields start closed.
- A field is required or optional, written as the word "required".
- The method's tone: GET success, POST info, PUT and PATCH warning, DELETE destructive.
- A header-only card (the Methods demo).
- An empty list: its section is omitted.
- A disabled section.

Behaviour rules, with the owner of each:

- The default layout draws the header, the description when given, then Parameters, Request Body
  and Response for each non-empty list. The component owns this.
- Every `{name}` in the path is highlighted, whether or not a parameter names it.
- The Parameters heading shows its count.
- Each level indents 1rem, and a rule separates fields at every depth.
- An object's properties and an array's element open into child fields.
- Sections and fields open from collapsible buttons. The open state is the component's unless the
  app passes `open` and `onOpenChange`.
- A closed section's rows are hidden from screen readers and the tab order.
- A long path wraps at any character so the card never grows wider than its container.
- In the Methods demo the method column has a fixed width so the paths line up.
- Under right-to-left the card, sections and chevrons follow the page and fields step in from the
  start edge; the path, field names, types and the example stay left to right.
- Converting a JSON Schema to fields is the app's job (a `toProperties` function that follows
  `properties` and `items`, marks `required` from the schema's list and defaults a missing type to
  "unknown").

Keyboard and accessibility:

- Each section, and each field with children, opens from a button with `aria-expanded`.
- A field's description sits outside its button, so the button's name is the field name, its type
  and the word "required".
- The method and the required state are written out, never colour alone.
- A closed section's rows are hidden from assistive technology and the tab order.
- The example block is focusable so a keyboard can scroll it, and is a region with a label.
- Tab and Shift+Tab move between sections, fields and the example; Enter and Space toggle.
- The path, names, types and the example are marked left to right.

Data it consumes: `method` (GET, POST, PUT, PATCH or DELETE), `path`, `description`, and three
lists: parameters `{ name, type, location?, required?, description? }` and request and response
fields `{ name, type, description?, required?, properties?, items? }`, recursive.

Unverified (from the facts file):

- Whether the example block highlights syntax; it is a `pre`.
- The collapse animation's timing.
- The exact wording of section headings beyond Parameters, Request Body and Response.

## 2. What Canvas has today

- **No endpoint component.** Nothing in `src/` draws an HTTP method, a path or a schema tree.
- **DescriptionList is flat term and value rows.** `DescriptionListItem` is a `term` and a `value`
  with per-item forms (`badge`, `status`, `mono`, `copyValue`, `update`)
  (`src/molecules/description-lists/description-lists.shared.tsx:92-121`), laid out stacked, in two
  columns or inline (`src/molecules/description-lists/description-lists.shared.tsx:13-30`). An item
  has no children and no disclosure. Its iOS skin is its own object
  (`src/molecules/description-lists/description-lists.styles.ts:311`), so it is a divergent build.
- **DataTable is a grid of columns.** It takes `columns` and `rows` of cells
  (`src/organisms/data-table/data-table.shared.tsx:142-157`). A row has no children that open under
  it. Its iOS and Android skins are their own objects
  (`src/organisms/data-table/data-table.styles.ts:415`, `:501`).
- **Collapsible is one disclosure.** Its accessible name is `title`, or "Toggle section" when only a
  custom `trigger` is given (`src/molecules/collapsible/collapsible.shared.tsx:265`, `:277`). On iOS
  its default container is the inset-grouped card (`src/molecules/collapsible/collapsible.styles.ts:158`).
  Its web chevron is `chevronDown` turning 180 degrees (`src/molecules/collapsible/collapsible.styles.ts:49-50`).
  Its hand-off spec is the disclosure trigger with a 12 px vertical padding, a 24 px content indent
  and an 8 px gap (`tools/v4/handoff/cv-kit-data.js:41-42`).
- **The disclosure row pattern.** Accordion and Collapsible both draw a `Pressable` with
  `accessibilityRole="button"`, `accessibilityState` and the `aria-expanded` alias
  (`src/molecules/collapsible/collapsible.shared.tsx:268-282`), reveal with `LayoutAnimation`
  unless Reduce Motion is on (`src/molecules/collapsible/collapsible.shared.tsx:235-242`), and move
  the focus ring inside a clipped container with `INSET_FOCUS_RING` (`src/style/pressable.tsx:65`).
  Accordion's hand-off row is 14 px of vertical padding, a 500 14 title that takes the accent's text
  ink on hover, and a 1 px `border` hairline between rows
  (`src/molecules/accordion/accordion.styles.ts:58-79`; `tools/v4/handoff/cv-kit-data.js:39-40`).
- **A rotating chevron.** `Icon disclosure expanded` turns the glyph through `DisclosureRotation`
  (`src/atoms/icon/icon.shared.tsx:60-63`, `:268`): 180 degrees over 180 ms, 0 under Reduce Motion
  (`src/style/disclosure-rotation.tsx:8-18`).
- **Press feedback without a per-platform skin.** `surfaceRipple` gives a content row the Android
  ripple, which iOS and the web ignore, and `pressDim` dims on iOS and the web only
  (`src/style/ripple.ts:16`, `:33`). `platformMinTarget()` gives a shared skin the running
  platform's touch floor (`src/style/touch-target.ts:64`).
- **Hover.** `useHover` returns `hovered` and the handlers to spread (`src/molecules/collapsible/collapsible.shared.tsx:211`).
  Collapsible's web trigger takes a `secondary` wash at the `insetRow` corner on hover
  (`src/molecules/collapsible/collapsible.styles.ts:105-106`), through `withInnerFill`
  (`src/molecules/collapsible/collapsible.shared.tsx:260`). The e2e hover recipe passes only when
  the pointer changes a background, a shadow or a transform (`e2e/support/state-recipes.ts:300`,
  `:542`); a text ink alone does not answer it.
- **Lists.** `listProps({ label })` makes a named list and `LIST_ITEM` a row
  (`src/style/list-semantics.tsx:35`, `:45`).
- **Badges.** `Badge` status tones `success`, `error`, `warning`, `info`, `neutral` paint the tone's
  wash and ink and lead with a dot on a metadata pill (`src/atoms/badge/badge.shared.tsx:195-200`,
  `:498`); `mono` is the code face (`:194`); `small` the 18 px pill (`:93`); `token` the 22 px code
  chip (`:107-111`, size row at `src/atoms/badge/badge.styles.ts:54`); `secondary` and `outline` are
  quiet tones (`src/atoms/badge/badge.shared.tsx:178-179`). Its iOS and Android skins are the web
  skin (`src/atoms/badge/badge.styles.ts:84-85`).
- **Code.** `CodeBlock` with `filename`, `language`, `compact`, `copy` and `unbadged`
  (`src/molecules/code-block/code-block.shared.tsx:177`, `:183`, `:193`, `:221`, `:248`); its
  overflowing horizontal scroller is a keyboard stop (`src/molecules/code-block/code-block.shared.tsx:626-629`).
  It is one build on every platform (`src/molecules/code-block/code-block.styles.ts:509-510`).
- **The card.** `Card` is the content pane with a 20 px inset (`src/molecules/card/card.styles.ts:18-28`),
  a content-layer `GlassSurface` under glass and a plain `View` in solid mode
  (`src/molecules/card/card.shared.tsx:340-344`), and builds its own iOS and Android skins (`src/molecules/card/card.styles.ts:190`, `:223`), so a
  shell takes it as a part.
- **Inks.** `primaryText(tokens)` is the accent's text ink (`src/style/primary-text.ts:5`);
  `destructiveText(tokens)` is the error text ink (`src/style/destructive-text.ts:5`), the hand-off's
  required-field marker ink (`tools/v4/handoff/cv-kit-inputs.js:45`).
- **Type, space, glyphs.** Type roles at `src/style/type-scale.ts:15-33`; spacing steps at
  `src/style/tokens.ts:786-800`; `MONO_FONT` at `src/style/mono.ts:17`; `chevronDown` and `braces`
  at `src/atoms/icon/icon.glyphs.ts:362`, `:211`.
- **Left to right.** Phase 01 wraps letterless text in the isolate pair U+2066 and U+2069 so a
  right-to-left paragraph cannot reorder it (`plans/ai-chat/phases/01-trace.md:178`).

Missing: a component for an endpoint; a recursive field tree; a method-to-tone mapping; a path
with marked parameters that breaks anywhere.

**Why SchemaDisplay is neither DescriptionList nor DataTable.** Its fields are a tree: an object
field opens into its properties and an array field into its element, to any depth, each level
indented and each field opening on its own. DescriptionList draws one level of term and value with
no disclosure, and its iOS look inverts the emphasis for settings rows. DataTable lines values up in
columns and has no rows that open into child rows; a schema's fields have one name, one type and a
description, not a column grid, and a phone would scroll a table sideways. Neither can hold a field
whose description sits outside its button and whose children open under it. Collapsible is closer
but names its button only by `title`, draws on iOS as an inset-grouped card, which a tree of nested
fields would turn into cards inside cards, and has no slot for a description that stays visible
while the field is closed. So SchemaDisplay draws its own rows from kit primitives (`Pressable`,
`Icon`, `Badge`, `Text`) with the same row metrics and machinery as Accordion and Collapsible.

## 3. Conversion decisions

| shadcn part, prop, state or behaviour | Canvas form |
|---|---|
| `SchemaDisplay` root | `SchemaDisplay`, drawn inside the kit `Card` (an injected part) |
| Root with children (compose only some parts) | dropped: one component with props (DECISIONS section 3.1); absent data draws nothing |
| `className` on every part | dropped: no restyling; `style?: LayoutStyle` places the card |
| Card fills its container's width | FILL through the composed `Card` (`card.shared.tsx:357`) |
| Exported `SchemaParameter`, `SchemaProperty` and `HttpMethod` types and the `METHOD_VARIANTS` table | one public type, `SchemaDisplayItem`; no method type, because `method` is an open string; the tone table (`METHOD_TONES`, `methodTone`) is kit-internal in the logic file |
| `method` (`HttpMethod`) | `method?: string`, data the app passes; mapped to a Badge tone by `methodTone` |
| `path` | `path: string`, required |
| `description` | `description?: string` |
| `parameters` (`SchemaParameter[]`) | `parameters?: readonly SchemaDisplayItem[]` |
| `requestBody`, `responseBody` (`SchemaProperty[]`) | `requestBody?`, `responseBody?: readonly SchemaDisplayItem[]` |
| `SchemaDisplayHeader` | the header row the component draws |
| `SchemaDisplayMethod` (Badge with `pill`, `size`, `variant`, `render`) | `Badge mono small` with the tone boolean from `methodTone`; `pill`, `size`, `variant` and `render` dropped: the kit Badge is already a pill and the tone is data-driven |
| `data-method` | dropped: CSS targeting |
| `METHOD_VARIANTS` (GET success, POST info, PUT and PATCH warning, DELETE destructive) | `methodTone`: GET `success`, POST `info`, PUT and PATCH `warning`, DELETE `error`, any other method `neutral`; case is ignored |
| `SchemaDisplayPath` | the path text: `{param}` segments in `primaryText`, the rest in `foreground`, the code face |
| Path wraps at any character | a zero-width space after every `/`, `-`, `_`, `.`, `?`, `&` and `=` in the drawn text |
| `dir="ltr"` on path, names, types | the isolate pair U+2066 and U+2069 around each, phase 01's form; accessible names use the raw text |
| Children never parsed as HTML | the path is one `Text` with nested `Text` runs; nothing is parsed |
| `SchemaDisplayDescription` | `description` under the header |
| `SchemaDisplayContent`, `SchemaDisplayBody` | dropped as parts: the section column and the field list the component draws |
| `SchemaDisplayParameters` | a section headed `parametersLabel` (default "Parameters") with the count beside it |
| `SchemaDisplayRequest` | a section headed `requestLabel` (default "Request body") |
| `SchemaDisplayResponse` | a section headed `responseLabel` (default "Response") |
| Section `open`, `onOpenChange` (with its `eventDetails`) | dropped: sections are the component's state; nothing an app does drives one (section 12) |
| Section `defaultOpen` (true) | sections start open; `collapsed` starts every section closed |
| Section `disabled` | dropped: a read-only document has no inert section (section 12) |
| Section `render` | dropped: host replacement is a DOM mechanism |
| `SchemaDisplayParameter` (`name`, `type`, `location`, `required`, `description`) | a `SchemaDisplayItem` row: `name`, `type` as `Badge token secondary`, `location` as `Badge token outline`, `required` as the word, `description` beneath |
| `location` (`path`, `query`, `header`) | `location?: string`, shown as given; OpenAPI also has `cookie`, so it is open data, not a closed set |
| `SchemaDisplayProperty` | a `SchemaDisplayItem` row |
| `depth` (indent 1rem, `data-depth`) | computed by the component from nesting; each level indents 24 (section 5); `data-depth` dropped |
| `properties` | `SchemaDisplayItem.properties`; the row opens into them |
| `items` | `SchemaDisplayItem.items`; the row opens into one child named `name[]` |
| Fields at depth under 2 start open | `startsOpen(depth)`: depth 0 and 1 open, deeper closed |
| Required written as a word | `requiredLabel` (default "required") in the error text ink |
| A rule between fields at every depth | a 1 px `border` hairline between sibling rows at each level |
| `SchemaDisplayExample` (focusable `pre`, a region with a label) | `example?: string` in `CodeBlock compact copy unbadged`, `filename` `exampleLabel` (default "Example response"), `language` `exampleLanguage` (default "json") |
| Empty list: section omitted | a list with no entries draws no section |
| Header-only card | `method` and `path` alone draw the header alone |
| Closed rows hidden from assistive technology and tab order | a closed section or field does not mount its rows |
| Fixed-width method column (Methods demo) | dropped: a width is the parent's; the badge hugs its word (section 12) |
| RTL: chevrons and indents follow the page | the kit's logical `paddingStart`; the chevron is symmetric |
| `toProperties` JSON Schema conversion | dropped from the kit: the docs show it as app code |
| CSS collapse animation | `LayoutAnimation` on toggle, skipped under Reduce Motion |
| `pre` with scroll and `tabIndex` | `CodeBlock`'s horizontal scroller, a keyboard stop while it overflows |
| CSS break-anywhere | the zero-width spaces above |
| `data-slot`, `data-depth`, `data-method` | dropped: the docs number parts through anatomy (section 5) |
| TRIGGER focus ring and hover classes | `INSET_FOCUS_RING`; on hover (`useHover`) Collapsible's `secondary` wash through `withInnerFill` and the `primary-text` title or name ink |
| Composed from Badge | the kit `Badge` |
| Composed from Collapsible | dropped for the reasons in section 2; the rows reuse its machinery and metrics |
| Composed from Code Block (listed) | the kit `CodeBlock` for the example |
| Composed from Clipboard (listed) | CodeBlock's `copy` on the example |
| Composed from Tabs, Scroll Area (listed) | dropped: page demos (endpoint tabs, a scrolling page) the app composes |
| Dependency: Base UI Collapsible | the kit `Pressable` with the disclosure state |
| Dependency: Badge | the kit `Badge` |
| No highlighter or clipboard in the source (the example is a plain `pre`) | the example gains CodeBlock's highlighting by `exampleLanguage` and its copy chip; both are already in the kit |
| Dependency: Zod `z.toJSONSchema` | dropped: app code in the docs |

**One export, one data type.** The parameter and property shapes differ by one field each way
(`location` against `properties` and `items`), so they are one type, `SchemaDisplayItem`, with all
three optional (section 12).

**State.** Each section's open flag and each field's open flag are the component's, seeded from
`collapsed` and `startsOpen(depth)`. A field's flag lives in its own row; closing a parent unmounts
its children, so a reopened parent shows its children at their starting state.

**Browser-only mechanisms.** HTML spans become nested `Text` runs; `dir` becomes the isolate pair;
break-anywhere becomes zero-width spaces; the CSS collapse becomes `LayoutAnimation`; the `pre`
becomes `CodeBlock`; data attributes are dropped.

## 4. Canvas API

```ts
import type { LayoutStyle } from "../../style/index.js";

/** One parameter or body field. A field with `properties` or `items` opens into its children. */
export interface SchemaDisplayItem {
  /** The field or parameter name, in the code face. Part of the row's accessible name. */
  name: string;
  /** The type as the schema spells it: "string", "integer", "object", "array". Drawn as a code chip. */
  type: string;
  /** What the field holds. Drawn under the row, outside its button, and read after it. */
  description?: string;
  /** The field is required: the required word is written beside it. */
  required?: boolean;
  /** Where a parameter travels, as the API names it: "path", "query", "header", "cookie". Drawn as a second chip. */
  location?: string;
  /** An object's fields. The row opens into them. */
  properties?: readonly SchemaDisplayItem[];
  /** An array's element. The row opens into one child named after it with `[]`. */
  items?: Omit<SchemaDisplayItem, "name">;
}

export interface SchemaDisplayProps {
  // Endpoint
  /** The HTTP method: "GET", "POST", "PUT", "PATCH", "DELETE" or another. Sets the badge's tone; drawn in capitals. */
  method?: string;
  /** The path. Every `{name}` segment is drawn in the accent's text ink. */
  path: string;
  /** What the endpoint does. */
  description?: string;

  // Fields
  /** Path, query and header parameters. */
  parameters?: readonly SchemaDisplayItem[];
  /** The request body's fields. */
  requestBody?: readonly SchemaDisplayItem[];
  /** The response body's fields. */
  responseBody?: readonly SchemaDisplayItem[];
  /** Every section starts closed. Sections start open by default. */
  collapsed?: boolean;

  // Example
  /** An example payload, shown under the sections in a code block with copy. */
  example?: string;
  /** The grammar the example is highlighted in. Default "json". */
  exampleLanguage?: string;

  // Words
  /** The parameters heading. Default "Parameters". */
  parametersLabel?: string;
  /** The request body heading. Default "Request body". */
  requestLabel?: string;
  /** The response heading. Default "Response". */
  responseLabel?: string;
  /** The example's label. Default "Example response". */
  exampleLabel?: string;
  /** The word written beside a required field and read in its name. Default "required". */
  requiredLabel?: string;

  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width: the parent layout container provides the bounds. */
  style?: LayoutStyle;
}
```

Rules:

- **Axes.** No style axis. `collapsed` is a starting state, the named off word for sections that
  start open (authoring rule 1.15).
- **Method tone.** `methodTone(method)` is a table lookup on the capitalised method:
  GET `success`, POST `info`, PUT and PATCH `warning`, DELETE `error`; anything else, including an
  absent method, `neutral`. Written as a lookup, not an `if` chain, so it is no axis resolver
  (`tools/axes/resolver-sites.ts:9-15`). With no `method`, no badge is drawn.
- **Sections.** Parameters, then request body, then response, then the example, each only when it
  has content. The header is always drawn.
- **Depth.** A top-level field has depth 0. Depth 0 and 1 start open; depth 2 and deeper start
  closed. Only a field with `properties` or `items` opens.
- **Array elements.** A field with `items` has one child: `items` drawn with the name `<name>[]`; an
  element whose own `items` is set nests again (`<name>[][]`).
- **Sizing.** FILL through the composed Card. No measure axis.

```tsx
<SchemaDisplay
  method="POST"
  path="/projects/{projectId}/tasks"
  description="Create a task in a project."
  parameters={[
    { name: "projectId", type: "string", location: "path", required: true, description: "The project's id." },
  ]}
  requestBody={[
    { name: "title", type: "string", required: true },
    {
      name: "assignee",
      type: "object",
      properties: [
        { name: "id", type: "string", required: true },
        { name: "email", type: "string" },
      ],
    },
    { name: "labels", type: "array", items: { type: "string" } },
  ]}
  responseBody={[{ name: "id", type: "string", required: true }]}
  example={'{\n  "id": "task_42",\n  "title": "Ship the release"\n}'}
/>

<SchemaDisplay method="DELETE" path="/projects/{projectId}" />
```

## 5. Anatomy and look

**Anatomy parts**, taken with `useAnatomyPart` before the tree's `AnatomyScope`, as Accordion does
(`src/molecules/accordion/accordion.shared.tsx:325-332`): Card (the root box), Header, Method, Path,
Description, Section (the first section's header row), Field (the first field row), Example. An
absent part is not registered.

**Structure.**

```
Card (kit part)
└─ Column, gap relaxed 16
   ├─ Header row (role heading): Badge method · Path
   ├─ Description
   ├─ Section × up to 3, parted by a hairline
   │  ├─ Section row (button): title · count · chevron
   │  └─ Field list (role list), when open
   │     └─ Field row × n, parted by hairlines
   │        ├─ Row line (button when it opens): chevron or spacer · name · type · location · required
   │        ├─ Description, indented to the name
   │        └─ Child field list, indented 24, when open
   └─ Example: CodeBlock compact copy unbadged
```

**Metrics.** Every number lives in the skin (`schema-display.styles.ts`).

| Element | Value | Source |
|---|---|---|
| Card | the kit `Card` default, 20 inset | `src/molecules/card/card.styles.ts:18-28`; `tools/v4/handoff/cv-kit-data.js:9` |
| Column gap | 16 (`relaxed`, `spacing["4"]`) | `styles/tokens/spacing.css:12`; `src/style/tokens.ts:796` |
| Header gap | 8 (`snug`, `spacing["2"]`), first-line aligned | `src/style/tokens.ts:792` |
| Method | `Badge mono small` with the tone: 18 px pill, 11 px code face, the tone's wash, ink and 6 px dot | `src/atoms/badge/badge.shared.tsx:93`, `:194-200`; `tools/v4/handoff/cv-kit-controls.js:93` |
| Path | `typeRoles.mono` 13 / 19.5 at weight 500, `MONO_FONT`, `foreground`; `{param}` runs in `primaryText` | `src/style/type-scale.ts:29`; `src/style/mono.ts:17`; `src/style/primary-text.ts:5` |
| Description | `typeRoles.small` 13 / 19.5, `muted-foreground` | `src/style/type-scale.ts:26` |
| Section row | vertical padding 14, gap 8, title 500 14 / 20 `foreground` taking `primary-text` on hover, chevron `chevronDown` 16 `subtle-foreground` | the hand-off accordion row, `tools/v4/handoff/cv-kit-data.js:39-40`; `src/molecules/accordion/accordion.styles.ts:62-79` |
| Section count | `typeRoles.caption` 12 in `MONO_FONT`, `subtle-foreground`, after the title | Collapsible's reference count, a mono meta run after the name (`src/molecules/collapsible/collapsible.shared.tsx:292-297`) |
| Section and field hairline | 1 px `border` | `src/molecules/accordion/accordion.styles.ts:58-60`; `tools/v4/handoff/cv-kit-data.js:40` |
| Field row | vertical padding 12, gap 8 | the hand-off collapsible trigger, `tools/v4/handoff/cv-kit-data.js:41-42` |
| Field chevron or spacer | 16 | `tools/v4/handoff/cv-kit-data.js:41-42` |
| Field name | `typeRoles.mono` 13 / 19.5 at weight 500, `MONO_FONT`, `foreground`; `primary-text` on hover | `src/style/type-scale.ts:29` |
| Type and location | `Badge token secondary` and `Badge token outline`: 22 px, 11 px code face | `src/atoms/badge/badge.shared.tsx:107-111`, `:178-179`; `src/atoms/badge/badge.styles.ts:54` |
| Required | `typeRoles.caption` 12 / 17.4, `destructiveText` | `src/style/type-scale.ts:27`; `src/style/destructive-text.ts:5`; `tools/v4/handoff/cv-kit-inputs.js:45` |
| Field description | `typeRoles.small` 13 / 19.5, `muted-foreground`, inset 24 from the row's start, 12 below it | `tools/v4/handoff/cv-kit-data.js:41-42` |
| Child indent per level | 24 (chevron 16 plus gap 8, so a child's chevron sits under its parent's name) | the hand-off collapsible content inset `0 0 12px 24px`, `tools/v4/handoff/cv-kit-data.js:41-42` |
| Row minimum height | `platformMinTarget()`: 44 on iOS, 48 on Android, none on the web | `src/style/touch-target.ts:56`, `:64` |
| Press | `pressDim(pressed, 0.85)` on iOS and the web, `surfaceRipple` on Android | `src/style/ripple.ts:16`, `:33`; the kit Accordion's web press dim 0.85, `src/molecules/accordion/accordion.styles.ts:35` |
| Focus ring | `INSET_FOCUS_RING`, inside the row | `src/style/pressable.tsx:65` |
| Row hover | `secondary` wash through `withInnerFill`, corner `platformShape.web.insetRow` (10), on the section row and on a field's row line; the title or name takes `primary-text` | Collapsible's web trigger, `src/molecules/collapsible/collapsible.styles.ts:105-106`; `src/style/platform-shape.ts:92` |
| Example | `CodeBlock compact copy unbadged`, `filename` `exampleLabel` | `src/molecules/code-block/code-block.shared.tsx:177`, `:248` |

No text is under 12 px except the badges, which Badge itself declares, so SchemaDisplay adds no
`TEXT_ROLES` entry. Its one corner is the hover wash's `insetRow`; the Card, the badges and the
CodeBlock carry theirs. So `COMPONENT_ROLES` gets `["insetRow"]`, as Collapsible lists it
(`tools/tokens/shape-roles.ts:412`) (section 8).

**Platforms.** Neither platform ships an API reference control (DECISIONS section 6). `iosSkin` and
`androidSkin` are the web skin. The Android ripple and the iOS and web dim come from the shared
helpers, not from a platform skin. The look differs per platform only through the injected `Card`
(`src/molecules/card/card.styles.ts:190`, `:223`). Text takes each platform's face through the kit
`Text`; the code face is `MONO_FONT` (Menlo on iOS).

**Solid and glass.** SchemaDisplay paints no pane. The Card is the content pane and resolves its
material; the badges are control pucks; the CodeBlock resolves its own. The one fill it draws is
the hover wash, an inner fill through `withInnerFill`: the opaque `secondary` token in solid mode,
an ink tint under glass (`src/style/glass-fill.ts:55`). Solid mode renders no material node.

**Hand-off.** The hand-off draws no endpoint card. SchemaDisplay is drawn from its card, accordion,
collapsible, badge and code vocabulary and filed as a repository component
(`tools/v4/repository-components.ts:42-50`), with no reference presentation
(`test/detail-presentation.test.ts:51`).

## 6. Behaviour

**State machine.** Per section: open or closed, starting open unless `collapsed`. Per field with
children: open or closed, starting by `startsOpen(depth)`. A press flips the flag, after
`LayoutAnimation.configureNext` unless Reduce Motion is on. Closing a section or field unmounts its
rows; reopening remounts them at their starting state.

**Keyboard.**

| Keys | Effect |
|---|---|
| Tab · Shift+Tab | Moves between the section rows, the fields that open, the example's copy button and, while it overflows, the example's scroller |
| Enter · Space | Opens or closes the focused section or field |
| Arrow keys | Scroll the focused example sideways |

**Focus.** Nothing moves focus. A press keeps focus on its row.

**Roles and names.**

- The header row is `role="heading"`, named `<METHOD> <path>` with the raw path (no isolate, no
  zero-width spaces). The badge and the path inside are hidden from assistive technology so the
  heading is read once.
- A section row is a button named `<label>`, with the count for parameters ("Parameters, 3"), and
  `accessibilityState.expanded` with the `aria-expanded` alias, as Collapsible does
  (`collapsible.shared.tsx:276-282`).
- An open section's fields are a list (`listProps({ label })`) named by the section's label; each row
  is a `LIST_ITEM`. A child field list is named after its parent field.
- A field that opens is a button named `<name>, <type>, <location>, <required word>` (the parts that
  are present), with its expanded state. A leaf field's row line is one `accessible` element with
  the same name. The description is a separate text read after it.
- The example's copy chip is "Copy code", then "Copied" or "Copy failed" (`code-block.shared.tsx:499`;
  phase 02, `plans/ai-chat/phases/02-code-block.md:615`).

**Pointer and touch.** A pointer over a row washes it in `secondary` and turns its title or name to
`primary-text` through `useHover`, which ignores touch pointers (`src/style/hover.tsx:86-88`). Press dims on iOS and the web and ripples on Android. Rows reach the platform's touch
floor through their minimum height.

**Right to left.** Rows are laid out with logical start and end, so indents and chevrons follow the
page. The path, names, types and locations are wrapped in the isolate pair; the example is code,
which CodeBlock draws left to right.

**Cycles.** A field object that contains itself would recurse without end if drawn whole. It cannot
be: fields at depth 2 and deeper start closed and mount only on a press, so a cyclic schema grows one
level per press and never at mount.

## 7. Motion

The chevron turns through `Icon disclosure expanded` (`icon.shared.tsx:268`), 180 ms on the native
driver or the web transition, 0 under Reduce Motion (`disclosure-rotation.tsx:12-17`). The reveal uses
`LayoutAnimation.Presets.easeInEaseOut`, skipped under Reduce Motion, as Collapsible's is
(`collapsible.shared.tsx:235-242`). Both are existing machinery inside the 100 to 700 ms rule. No
effect is judged by eye, so there is no tuning-harness obligation.

## 8. Work breakdown

Follow `briefs/kit-conventions.md` section 14.2; its step numbers are in brackets.

1. **Size baseline** (DECISIONS section 10). `bun run build` and `bun run check-size`; record the
   three whole-kit figures against `JS_MAX_GZIP` (`scripts/check-size.ts:153`).
2. **Logic.** Create `src/organisms/schema-display/schema-display.logic.ts`, pure, no React Native
   import:
   - `METHOD_TONES`, a `Record<string, "success" | "info" | "warning" | "error">` keyed by GET, POST,
     PUT, PATCH, DELETE, and `methodTone(method)` returning the entry for `method.toUpperCase()` or
     `"neutral"`. The union is internal and never reaches a public type.
   - `pathRuns(path)`: the path split into `{ text, param }` runs at each `{...}`, with a zero-width
     space added after every `/`, `-`, `_`, `.`, `?`, `&` and `=`.
   - No isolate of its own: the path, names, types and locations are wrapped with `isolate`
     imported from `../../style/isolate.js`, the kit-internal module phase 01 creates.
   - `fieldLabel(name, item, requiredWord)`: the comma-joined name, type, location and required word.
   - `startsOpen(depth)`: `depth < 2`.
   - `childrenOf(item, name)`: `properties`, or the one array child `{ ...items, name: name + "[]" }`,
     or none.
   - `hasEntries(list)`.
3. **Shell** [1]. Create `src/organisms/schema-display/schema-display.shared.tsx`: the two public
   types; `SchemaDisplaySkin` (gaps, paddings, the indent, the chevron size, the text styles, the
   hairline function, the `rowHover` wash function, `pressedOpacity`, `minTarget`);
   `SchemaDisplayParts { Card }`; `createSchemaDisplay(skin, parts)`. Import `Badge`, `CodeBlock`
   and `Icon` directly (one build each on every platform); `Pressable`, `Text`, `View`, `useTheme`,
   `useFillStyle`, `useReducedMotion`, `supportsNativeDriver`, `withInnerFill`, `surfaceRipple`,
   `pressDim` and `type LayoutStyle` from `../../style/index.js`; `useHover` from
   `../../style/hover.js` (the exact import form `tools/audit/state-recipes.test.ts:98` reads);
   `useAnatomyPart` and `AnatomyScope` from `../../style/anatomy.js`; `listProps` and `LIST_ITEM`
   from `../../style/list-semantics.js`; `INSET_FOCUS_RING` from `../../style/pressable.js`;
   `primaryText` from `../../style/primary-text.js`; `destructiveText` from
   `../../style/destructive-text.js`; `isolate` from `../../style/isolate.js`. Internal components: `Section` (its row and its field
   list) and `Field` (recursive, taking `depth`). The shell takes its anatomy parts before an
   `AnatomyScope`, wraps the Card in a root `View` carrying `testID`, `style` and
   `useFillStyle("SchemaDisplay")`, and renders nothing for an absent part.
4. **Styles** [1]. Create `src/organisms/schema-display/schema-display.styles.ts`: `webSkin` with the
   section 5 table, each number commented with its source, `rowHover` returning `{ backgroundColor:
   t.secondary, borderRadius: platformShape.web.insetRow }` (`platformShape` from
   `../../style/platform-shape.js`, as `collapsible.styles.ts:3` imports it),
   `minTarget: platformMinTarget()`;
   `export const iosSkin = webSkin;` and `export const androidSkin = webSkin;`.
5. **Entries** [1]. Create `schema-display.tsx`, `schema-display.ios.tsx` and
   `schema-display.android.tsx`: each calls `createSchemaDisplay(skin, { Card })` with the platform's
   Card imported by a literal path, as `src/organisms/flow-editor/flow-editor.ios.tsx:3-9` does, and
   exports `SchemaDisplay` with a JSDoc summary and both types.
6. **Barrel** [2]. Add `export * from "./schema-display/schema-display.js";` to
   `src/organisms/index.ts` in alphabetical place, after `src/organisms/index.ts:15` (`row-menu`).
7. **Docs page** [3]. Create `src/organisms/schema-display/schema-display.md`:
   - Intro paragraph: documents one HTTP endpoint; a call that ran is shown by `ToolCall`.
   - `## Usage`: section 4's first example in full; it is the detail page's specimen base
     (`docs/src/ui/detail/frame.tsx:111-112`, `:174-181`).
   - `## Variants`: `### Methods` (five header-only cards in a `Column`: GET, POST, PUT, PATCH,
     DELETE); `### Nested fields` (an object three levels deep, showing depth 2 closed);
     `### Arrays` (an array of objects and an array of strings); `### Parameters only`;
     `### Collapsed` (`collapsed`); `### Example response`.
   - `## Do & Don't`: one `SchemaDisplay` against a `DescriptionList` of flattened dotted names; a
     required field marked with `required` against one marked by colour alone in its description.
   - A section "Converting a JSON Schema": a ten-line `toFields(schema)` app function in a `ts`
     block that follows `properties` and `items`, reads `required`, and defaults a missing type to
     "unknown".
   - No example names the other mobile platform.
8. **Docs registration** [4]. In `docs/src/core/data/components.ts` add
   `{ slug: "schema-display", name: "SchemaDisplay", category: "Organisms", stageAlign: "start" },`
   to `ENTRIES` directly after phase 36's `agent-card` row and before the `flow-editor` row
   (`docs/src/core/data/components.ts:11`). In the "Surfaces & data" group of
   `docs/src/data/nav.config.json` add `{ "slug": "schema-display", "label": "SchemaDisplay", "icon": "braces" }`
   after the `agent-card` entry and before `board` (`docs/src/data/nav.config.json:499`).
   Add `SchemaDisplay` to the kit import and the scope object of `docs/src/core/live-scope.ts` (as
   `:49` and `:221`).
9. **Repository component** [5]. In `tools/v4/repository-components.ts`:
   - In `REPOSITORY_COMPONENTS`, directly after the `"agent-card"` entry and before `"flow-editor"`
     (`tools/v4/repository-components.ts:43`), write
     `"schema-display": { section: "Surfaces & data", after: "agent-card", props: "SchemaDisplayProps", tier: "organism", spec: { k: "method=POST;path=/projects/{projectId}/tasks;description=Create a task in a project.;collapsed?", an: ["Card", "Header", "Method", "Path", "Description", "Section", "Field", "Example"], kb: "schema-display", w: "fill" } },`.
   - In `REPOSITORY_KEYBOARD`, directly after the `"agent-card"` row and before `"flow-editor"`
     (`tools/v4/repository-components.ts:54`), write
     `"schema-display": [["Tab · Shift+Tab", "Moves between the sections, the fields that open and the example"], ["Enter · Space", "Opens or closes the focused section or field"], ["Arrow keys", "Scroll a focused example that overflows"]],`.
     The hand-off's `disclosure` rows claim arrow keys between headers
     (`tools/v4/handoff/cv-kit.js:111`), which these rows do not handle.
   - In the `c-agent-output` entry of `REPOSITORY_CARDS`, append `"schema-display"` to `links`
     (after `"agent-card"`) and `"SchemaDisplay"` to `groupNames`. The scene in `AgentOutputCard`
     (`docs/src/sections/data.tsx`) shows what an agent made; an endpoint reference does not fit in a
     line or two, so the scene is left alone (DECISIONS section 9).
10. **Generators.** `bun run v4:specs`, `bun tools/v4/derive-showcase.ts`, `bun run docs:gen` [6].
11. **Platform references** [7]. Add beside the `chat` row of `PLATFORM-REFERENCES.md`:
    `| schema-display | Shared | Built | (none: iOS has no API reference or schema tree control; an app composes one from a list with disclosure rows) | (none: Material 3 has no API reference or schema component; it is a card of list rows composed by the app) | [schema-display (Web)](https://www.shadcn.io/ui/schema-display) (shadcn.io Schema Display: an HTTP endpoint's method, path, parameters and request and response fields that open into nested fields; drawn in the Canvas v4 vocabulary) |`.
12. **Three-up** [8]. In `docs/src/core/platform-skins.ts` import `SchemaDisplay` from the two
    platform entries and add `SchemaDisplay: SchemaDisplayIOS` and `SchemaDisplay: SchemaDisplayAndroid`
    to the tables (`docs/src/core/platform-skins.ts:136`, `:156`); the injected Card makes it
    divergent. Run `bun run --cwd docs check:skins`.
13. **Public API** [9]. Add to `tools/api/manifest.ts` beside `:310-316`:
    `SchemaDisplay: { kind: "component", docs: "components/schema-display" }`,
    `SchemaDisplayProps` and `SchemaDisplayItem`, each `{ kind: "type", docs: "components/schema-display" }`.
    Run `bun run check:api --write-snapshot`, then `bun run check:api`.
14. **Materials** [10]. Add to `tools/materials/manifest.ts`, in the form of `:92`:
    `{"name": "SchemaDisplay", "tier": "organisms", "family": "schema-display", "docsRoute": "components/schema-display", "roles": ["static", "inherited"], "target": "G on the composed Card part, which owns the static content pane; I endpoint reference inside it; Badges and the example CodeBlock own their treatments.", "unpaintedVariants": "Header, section rows and field rows paint no pane; a hovered row's wash is an inner fill through withInnerFill.", "verification": ["solid-appearance", "glass-appearance", "mode-switch", "accessibility-fallback", "runtime-capability", "semantic-state"]}`.
    Run `bun run check:materials`.
15. **Interactions** [11]. Add `"schema-display"` to `inventory` in `tools/interactions/registry.ts`
    (`:3-5`) and one evidence row in the form of `:17`:
    `{ id: "schema-display-disclosure", components: ["schema-display"], layer: "unit-web", file: "test/schema-display.test.tsx", test: "schema display opens sections and fields from their own rows" }`.
    Add to `e2e/support/state-recipes.ts`, in the form of the collapsible entry
    (`e2e/support/state-recipes.ts:2315-2321`):
    `"schema-display": { hover: hover("default", byRole("button", /^Parameters/)), focus: focus("default", byRole("button", /^Parameters/)), pressed: pressed("default", byRole("button", /^Parameters/)) },`.
    The hover recipe is answered by the row's `secondary` wash, a `background-color` change
    (`e2e/support/state-recipes.ts:300`, `:542`); the name ink alone would not answer it. The shell
    imports `useHover`, so add `"schema-display"` in slug order to the pinned list at
    `tools/audit/state-recipes.test.ts:152` in the same step. No `disabled` reaches an injected part,
    so no disabled recipe is owed. Run `bun run check:interactions` and
    `bun test ./tools/audit/state-recipes.test.ts`.
16. **Audit plan row** [12]. Add to `tools/audit/plan-specifics.ts`, in the form of `:281`:
    `{ slug: "schema-display", families: ["data-display"], native: "DF / DF (neither platform ships an API reference; the platform Card part stays)", specifics: ["the method is data mapped to a status tone and always written out", "every path parameter is marked and the path breaks anywhere", "fields open by depth: two levels open, deeper closed", "a field's button is named by its name, type and required word, with the description outside it", "closed sections and fields mount no rows"] }`.
17. **Axes** [13]. None. `methodTone` is a table lookup, which `tools/axes/resolver-sites.ts:9-15`
    does not read as a resolver. If `test/axes.test.ts` reports a site in the shell, rewrite it as a
    lookup or add it to `tools/axes/not-axes.ts` with the reason "maps data, not style props".
18. **Design-rule registries** [14]. Add `"organisms/schema-display": ["insetRow"]` to
    `COMPONENT_ROLES` in `tools/tokens/shape-roles.ts` (beside `:433`): the hover wash reads that
    role, and `test/design-rules-shape.test.ts:163-170` holds the list to the roles the source
    reads. The skin declares `minTarget`, which
    `test/touch-target-coverage.test.ts:152` requires of a shell holding `<Pressable`. No text under
    12 px of its own (the 11 px faces are Badge's), so no `TEXT_ROLES` entry in
    `tools/tokens/type-roles.ts`.
19. **Tests** [15]. Section 10, with the skins-smoke row and the anatomy case.
20. **Generated references** [18]. `bun run agent-docs:gen`, and `bun run designmd:gen`, because
    step 18 touched `COMPONENT_ROLES`.
21. **Size**. Build and `bun run check-size` again; report the deltas; raise `JS_MAX_GZIP` in the
    same commit only if crossed, in the file's comment form.
22. **Changeset** [19]. Create `.changeset/schema-display.md` with `"@nannier/canvas": minor` and:
    "Add SchemaDisplay, a new public organism that documents one HTTP endpoint: its method as a
    toned badge, its path with every parameter marked, a description, and parameters and request
    and response fields that open into nested fields by depth, with an optional example. Minor
    justification: 1 new public component (SchemaDisplay) with its types (SchemaDisplayProps,
    SchemaDisplayItem), which API and tool documentation build on."
23. **Verify** [20] with section 10, and end the report with the Preview block for
    `components/schema-display`.

## 9. Chat integration

SchemaDisplay reaches a thread only as a `body` row (phase 08): `{ id, role: "assistant", content:
"This is the endpoint the tool calls.", body: <SchemaDisplay method="POST" path="/tasks" requestBody={fields} /> }`.
It is FILL and spans the row's stretching content column (86 percent of the thread in the default layout, the reading column less the 4 px inset in `assistant`, the full width in `terminal`; phase 08, section 5). Nothing in Chat changes in this phase.

## 10. Tests and verification

**`test/schema-display.test.tsx`** (new file), web entry inside `ThemeProvider`:

- "schema display opens sections and fields from their own rows": the Parameters row reports
  `aria-expanded` true and its field is visible; pressing it hides the field; pressing the
  `assignee` field closes its children and pressing again shows them.
- "schema display opens fields two levels deep": in a three-level object the depth 0 and 1 fields
  are open and the depth 2 field is closed and its children are absent.
- "schema display names a field by its name, type and required word": the `projectId` row's name is
  "projectId, string, path, required"; its description is outside the button; a custom
  `requiredLabel` changes both the drawn word and the name.
- "schema display draws an array element as name[]": `labels` opens to one child named `labels[]`
  with type `string`.
- "schema display omits empty sections": no `requestBody` and an empty `parameters` give only the
  response section; `method` and `path` alone give the heading only.
- "schema display starts collapsed when asked": with `collapsed` every section row reports
  `aria-expanded` false and no field mounts.
- "schema display names the header with the raw path": the heading's name is
  "POST /projects/{projectId}/tasks" with no isolate or zero-width characters.
- "schema display shows an example with copy": a "Copy code" button and the label
  "Example response".
- Reduce Motion: with reduced motion on, a toggle calls no `LayoutAnimation.configureNext`.
- Solid: under `<ThemeProvider solid>` the tree holds no material node.

**`test/schema-display-logic.test.ts`** (new file): `methodTone` for the five methods in either
case, `HEAD` and `""`; `pathRuns` marks `{projectId}` and inserts the zero-width spaces;
`fieldLabel` with and without location and required; `startsOpen` at 0, 1, 2;
`childrenOf` for an object, an array and a leaf.

**Registry tests.** A `test/skins-smoke.test.tsx` row in the form of `:259-270`:
`{ name: "SchemaDisplay", dir: "organisms/schema-display", file: "schema-display", props: { method: "GET", path: "/items/{id}", parameters: [{ name: "id", type: "string", required: true }] } }`.
A case in `test/anatomy-parts-data.test.tsx` beside Chat's (`:52-57`) expecting
`["Card", "Description", "Example", "Field", "Header", "Method", "Path", "Section"]` for the Usage
props.

**Commands.**

- `bun test ./test/schema-display.test.tsx ./test/schema-display-logic.test.ts`
- `bun test ./test/skins-smoke.test.tsx ./test/anatomy-parts-data.test.tsx ./test/docs-showcase.test.ts ./test/docs-library.test.ts ./test/detail-presentation.test.ts ./test/platform-references.test.ts ./test/design-rules-shells.test.ts ./test/design-rules-shape.test.ts ./test/touch-target-coverage.test.ts ./test/axes.test.ts`
- `bun test ./tools/audit/state-recipes.test.ts ./tools/audit/checklists.test.ts ./tools/docgen/doc-structure.test.ts`
- `bun run typecheck`, `bun run --cwd docs typecheck`, `bun run --cwd docs check:nav`,
  `bun run --cwd docs check:skins`, `bun run check:docs-components`, `bun run check:api`,
  `bun run check:materials`, `bun run check:interactions`, `bun run v4:specs:check`

**By eye.** `components/schema-display` and the `c-agent-output` card: web, iOS, Android; light and
dark; solid and glass; phone and desktop widths. Check: a long path wraps at a slash and never
widens the card; parameters in the accent ink; the five method tones; child chevrons sit under their
parent's name; hairlines at every depth; the iOS and Android touch floors do not crowd the rows; an
RTL page keeps the path and names left to right.

## 11. Acceptance criteria

- [ ] `SchemaDisplay`, `SchemaDisplayProps` and `SchemaDisplayItem` are exported from the package
      root and all three entries; nothing else is.
- [ ] Every prop has a JSDoc line; no string enum in a public type; no `style` beyond `LayoutStyle`.
- [ ] `method` is a string; GET, POST, PUT, PATCH and DELETE take success, info, warning, warning
      and error, any other method neutral; the word is always drawn.
- [ ] Every `{name}` in the path is in the accent's text ink; the path wraps inside the card.
- [ ] Sections start open, or closed with `collapsed`; an empty list draws no section.
- [ ] Depth 0 and 1 fields start open, deeper ones closed; only fields with `properties` or `items`
      open; an array's element is `name[]`.
- [ ] A field's button is named by name, type, location and the required word; the description is
      outside it; the required state is a word, not only a colour.
- [ ] Closed sections and fields mount no rows.
- [ ] Rows meet the platform touch floor, dim or ripple on press, and take the `secondary` wash and
      the accent ink on hover.
- [ ] The shell imports no platform file; Card arrives as a part; the skins are the web skin.
- [ ] Solid mode renders no material node; the component paints no pane, and its only fill, the
      hover wash, goes through `withInnerFill`.
- [ ] The chevron and reveal are instant under Reduce Motion.
- [ ] `components/schema-display` exists after `agent-card` in the rail; `c-agent-output` links it
      and lists `SchemaDisplay`.
- [ ] The API, materials, interactions, state recipes, hover list, plan specifics, platform
      references, platform skins, shape roles, skins smoke and anatomy registries hold their
      entries, and their checks pass.
- [ ] The changeset is a minor naming only `@nannier/canvas`.
- [ ] The report ends with the Preview block for `components/schema-display`.

## 12. Risks and open questions

1. **Rows drawn here, not through Collapsible.** The "Dogfood the kit" rule prefers extending a kit
   component. Collapsible would need three changes to serve a field: a name separate from its title,
   a description that stays visible outside the button while closed, and a way off its iOS
   inset-grouped container (`collapsible.styles.ts:158`). Each would change a shipped component for
   one caller, and a leaf field is no disclosure at all. Recommended: draw the rows in SchemaDisplay
   from kit primitives with Accordion's and Collapsible's metrics and machinery. If a later phase
   needs the same tree (a file tree, phase 30, draws its own), extract a kit-internal tree row then.
2. **Section state is not controllable.** The source gives each section `open` and `onOpenChange`.
   An endpoint reference has no app state that drives a section, and a controllable set of three
   would need a value naming sections. Recommended: internal state with `collapsed` for the start;
   add `value` and `onValueChange` over section names only when a caller needs it.
3. **Section `disabled` is dropped.** A document has no inert section in the source's demos.
   Recommended: drop.
4. **No fixed method column.** The Methods demo gives the badge a fixed width so paths align. A width
   on a component is banned (CLAUDE.md, Sizing). Recommended: the docs' Methods example accepts
   ragged paths; a list that must align is a `DataTable` of method and path, which the app builds.
5. **One item type.** `SchemaDisplayItem` serves parameters and body fields. Recommended: one type,
   because the shapes differ only by optional fields and the rows draw the same way; the name
   follows authoring rule 1.11 (`AccordionItem`, `DescriptionListItem`).
6. **`location` and `method` are open strings.** A closed union would reject `cookie` (OpenAPI) and
   `HEAD` or `OPTIONS`. Both are data, not style, so the string-enum rule does not apply; an unknown
   method is neutral.
7. **The count is on Parameters only**, as in the source. Recommended: keep; a body's top-level count
   says little about a nested shape.
8. **Zero-width spaces in the drawn path.** Selecting and copying the path on the web would copy
   them. Recommended: accept for now; the accessible name is the raw path. If copying the path is
   needed, a later change adds a copy action with `copyValue`.
9. **The example is not a named region.** The source labels its `pre` as a region. CodeBlock today
   draws a visible `filename` header but no region role. Recommended: rely on the visible label; a
   region name on CodeBlock is a CodeBlock change.
10. **Status dots on the method badge.** A toned metadata Badge leads with a 6 px dot
    (`badge.shared.tsx:498`); the source's method badge has none. Recommended: keep the kit's toned
    pill as drawn; the method word carries the meaning.
11. **The hover is a wash, not an ink alone.** The source's trigger has hover styles, and the e2e
    hover recipe the audit requires of a `useHover` reader passes only on a background, shadow or
    transform change (`e2e/support/state-recipes.ts:300`, `:542`). Recommended: Collapsible's web
    wash (`collapsible.styles.ts:105-106`) on the shared skin, so it also shows under a mouse or
    trackpad on iOS and Android; `useHover` ignores touch. Collapsible drops the wash on Android
    (`collapsible.styles.ts:202`); if the owner wants that here too, `androidSkin` becomes
    `{ ...webSkin, rowHover: undefined }` and the `PLATFORM-REFERENCES.md` treatment is reread.
12. **The content pane is the composed Card.** DECISIONS section 8 names `SchemaDisplay` a content
    pane through `GlassSurface` or `GlassPane` with `layer="content"`. The kit `Card` part is that
    pane (`card.shared.tsx:340-344`), so SchemaDisplay paints none; its materials entry is
    `static` and `inherited` with the six verification recipes, as phase 31's Card-composing entry
    is, because the static pane it shows is the Card part's. Recommended: keep.
13. **Depends on 01.** DECISIONS section 2 lists 37 depending on nothing. The path, names, types
    and locations are wrapped with `isolate` from `src/style/isolate.ts`, the one module that
    writes the isolate pair, which phase 01 creates, so the header names 01. Phases land in
    number order, so the order is unchanged.

Not verified while planning: that `Icon disclosure` composes with a `chevronDown` drawn at 16 in the
subtle ink without a layout shift; that `useFillStyle` on a root `View` around the Card warns in no
docs frame; that the hover wash at `insetRow` sits inside the hairlines without clipping the inset
focus ring; the `c-agent-output` scene phase 26 writes; the bundle growth.
