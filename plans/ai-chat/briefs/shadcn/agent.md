# shadcn.io facts: Agent

Behaviour reference only. Source page: https://www.shadcn.io/ui/agent (read 2026-12-05; fetched: true). Kind on shadcn.io: **component**.
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

A card describing an agent before it runs: name and model, the system prompt, the tools it may call (each opening into its input schema) and the output schema. Use on a settings page, in an agent picker or in docs; for runs that happened use Subagent or Tool. Every part except AgentHeader is optional; the card shows only the parts given.

## Parts and props

### Agent

Root card div (data-slot agent).

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged with part classes. |

### AgentHeader

Row with name, model badge, then children pushed to the far end (e.g. Expand all button or tool-count Badge). Name and model badge shrink and truncate with ellipsis; added Badge or Button keep full width.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `name` | `string` |  | Agent's name (required). |
| `model` | `string` |  | Model shown as a badge after the name. |
| `className` | `string` |  | Merged. |

### AgentContent

Body container for instructions, tools, output.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged. |

### AgentInstructions

System prompt box under a heading; keeps line breaks, wraps, grows with text with no max height or scroll; renders plain text (Markdown not parsed).

| Prop | Type | Default | Notes |
|---|---|---|---|
| `children` | `string` |  | The system prompt. |
| `label` | `string` | "Instructions" | Heading above. |
| `className` | `string` |  | Merged. |

### AgentTools

Accordion list of tool rows under a heading; a group named by the label. Base UI Accordion, multiple on by default.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` | `AccordionValue<Value>` |  | Controlled open values. |
| `defaultValue` | `AccordionValue<Value>` |  | Initially open values. |
| `onValueChange` | `(value, eventDetails) => void` |  | Called with new array of open values. |
| `disabled` | `boolean` | false | Ignore interaction. |
| `hiddenUntilFound` | `boolean` | false | Browser find-in-page expands panels (web only); overrides keepMounted. |
| `keepMounted` | `boolean` | false | Keep closed panels in DOM. |
| `label` | `string` | "Tools" | Heading above the list. |
| `loopFocus` | `boolean` |  | Deprecated, no effect. |
| `multiple` | `boolean` | true | Allow several rows open; false for single. |
| `orientation` | `"horizontal" \| "vertical"` | "vertical" | Deprecated, no effect. |
| `render` | `ReactElement \| function` |  | Replace host element. |
| `className` | `string` |  | Lands on the wrapper holding the label, not the bordered list. |

### AgentTool

One accordion item: row label is tool.description (or 'No description'), panel is the input schema printed as JSON in a Code Block with copy button. Reads jsonSchema first, then inputSchema; does not convert bare Zod schemas. Row button sits inside an h3.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `tool` | `{ description?: string; inputSchema?: unknown; jsonSchema?: unknown }` |  | The tool; description is the row, schema the panel. |
| `value` | `any` |  | Unique item id used for controlled and default open values; auto-generated if missing. |
| `disabled` | `boolean` | false | Ignore interaction. |
| `onOpenChange` | `(open: boolean, eventDetails) => void` |  | Called on open or close. |
| `render` | `ReactElement \| function` |  | Replace host element. |
| `className` | `string` |  | Merged. |

### AgentOutput

Output schema block (Code Block, highlighted, copy button), max height 18rem then scrolls inside. Omit if agent answers free text.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `schema` | `string` |  | Type or JSON Schema as text; a JSON Schema object should go through JSON.stringify first. |
| `label` | `string` | "Output Schema" | Heading above. |
| `language` | `string` | "typescript" | Highlight language, e.g. json; unknown languages show plain text. |
| `className` | `string` |  | Merged. |

## States

- Tool row open or closed (aria-expanded); several can be open (multiple true) or only one (multiple false).
- Tool row disabled.
- Tool without description shows 'No description'.
- Controlled, Expand all becomes Collapse all once every row is open.
- Card shows only the parts provided (header-only, instructions-only in Team demo).
- Copy button 'Copied' feedback.

## Behaviour rules

- Tool rows open an accordion panel with the input schema as pretty JSON in a Code Block; owner is the accordion (uncontrolled via defaultValue or controlled via value and onValueChange, app owned when controlled).
- AgentTool unwraps AI SDK jsonSchema()/zodSchema() wrappers' jsonSchema field and falls back to inputSchema; bare Zod needs zodSchema() or z.toJSONSchema().
- Open a tool programmatically (deep link or last failed call) by value in state or defaultValue.
- Header children render after name and model badge at the row's far end.
- Name and model truncate with ellipsis when narrow; Badge and Button children do not shrink.
- Schema blocks scroll inside (max 18rem for output) and the block takes focus so arrows scroll; the copy button shows on hover and focus and copies the whole schema.
- Instructions box grows with text; no limit unless you edit the file.

## Keyboard and accessibility

- Tool rows are buttons inside h3 headings (heading outline entries; change level in the shared accordion).
- Rows grouped and named by the label (Tools by default); aria-expanded reports open state.
- Space and Enter toggle; Tab moves to next row or inside an open tool to the copy button then the schema block; Shift+Tab goes back.
- Schema block is focusable for keyboard scrolling; copy button visible on focus and announces 'Copied'.
- Bot icon aria-hidden.
- Every part carries a data-slot (agent, agent-header, agent-name, agent-model, agent-content, agent-instructions, agent-tools, agent-tool, agent-output).

## Composed from

- Accordion
- Badge
- Code Block (with highlighter)
- Button (listed)
- Tabs (listed)
- Dialog (listed)
- Card (related)

## Dependencies

- Base UI Accordion (via Accordion) - component
- Code Block with a syntax highlighter and clipboard copy - component
- Badge - component
- ai SDK tool(), jsonSchema(), zodSchema() - only AI SDK example/mapping (the file no longer imports ai)
- Zod 4 z.toJSONSchema - optional
- Clipboard API - Code Block copy, component

## Browser-only mechanisms

- Syntax highlighter in Code Block
- Clipboard copy
- hiddenUntilFound (browser page search)
- h3 heading inside accordion trigger
- data-slot CSS targeting
- CSS truncate ellipsis and shrink-0
- hover-or-focus revealed copy button
- tabIndex scrollable pre

## Data shapes

- AgentTool tool: { description?: string; inputSchema?: unknown; jsonSchema?: unknown }
- AI SDK tool() result: description plus inputSchema (jsonSchema<{city:string}>({ properties, required, type:'object' }))
- JSON Schema: { type:'object', properties:{ query:{type:'string'} }, required: string[] }
- Output schema: string (TypeScript interface source, JSON Schema text, or Zod source)
- Open values: array of value strings (AccordionValue)

## Examples on the page

- [object Object]
- [object Object]
- [object Object]
- [object Object]

## AI Elements equivalent

AI SDK Elements Agent (components/ai-elements/agent.tsx); same names; tool accepts any object with description and jsonSchema/inputSchema; label props added; no more `type` prop (use multiple).

## Notes

Ships files at components/ui/agent. Card fills container width. Output block max-height 18rem. Long prompts make a tall card. Install adds Accordion, Badge, Code Block.

## Unverified

- Visual styling of the card (borders, spacing) not described.
- Code Block's own props not fetched.
- Whether tool descriptions truncate in a row is not stated.
