# AgentCard

Package: @nannier/canvas
Version: 4.10.0
Status: source-snapshot (not proof of an npm release)
Source SHA-256: 7a3a0d2dd55f253017103df5f49fbe32b5d647f942c9e6643720b9cc0fa93e59

Source: `src/organisms/agent-card/agent-card.md`
Human reference: https://canvas.nannier.com/components/agent-card

## Public imports

```tsx
import { AgentCard } from "@nannier/canvas";
```

The following examples are source excerpts. Supply application data and handlers; snippets using `tokens` read `const { tokens } = useTheme()` inside a component. Import React hooks from React. Intentional “Don't” examples illustrate unsupported patterns.

Describe an agent before it runs. Show its instructions, the inputs its tools accept and the format of its answer. Use Subagent and ToolCall to show a run as it happens.

## Usage

```tsx
<AgentCard title="Research agent" model="claude-sonnet-4" detail="2 tools"
  instructions={"You research a topic and cite every claim.\nAnswer in under 200 words."}
  tools={[
    { name: "search_web", description: "Find sources for a query.",
      schema: { type: "object", properties: { query: { type: "string" } }, required: ["query"] } },
    { name: "read_page", description: "Read the text at a source URL.",
      schema: { type: "object", properties: { url: { type: "string", format: "uri" } }, required: ["url"] } },
  ]}
  outputSchema={"interface Answer {\n  summary: string;\n  sources: string[];\n}"} />
```

## Variants

### Header only

```tsx
<AgentCard title="Research agent" model="claude-sonnet-4" />
```

### Team

```tsx
<Column relaxed>
  <AgentCard title="Researcher" model="sonnet" instructions="Collect sources and link each claim." />
  <AgentCard title="Editor" model="sonnet" instructions="Revise the draft for clarity." />
  <AgentCard title="Reviewer" model="opus" instructions="Check conclusions against the sources." />
</Column>
```

### Controlled

```tsx
<Stateful initial={["search_web"]}>
  {(open, setOpen) => <AgentCard title="Triage agent" expanded={open} onExpandedChange={setOpen}
    tools={[{ name: "search_web" }, { name: "read_page" }]}
    actions={[{ icon: "chevronsUpDown", label: open.length === 2 ? "Collapse all" : "Expand all",
      onPress: () => setOpen(open.length === 2 ? [] : ["search_web", "read_page"]) }]} />}
</Stateful>
```

### One tool at a time

```tsx
<AgentCard single title="Research agent" defaultExpanded={["search_web"]}
  tools={[{ name: "search_web", schema: { query: "string" } }, { name: "current_time" }]} />
```

### Disabled

```tsx
<AgentCard disabled title="Research agent" tools={[
  { name: "search_web", description: "Find sources for a query.", schema: { type: "object", properties: { query: { type: "string" } } } },
  { name: "read_page", description: "Read the text at a source URL.", schema: { type: "object", properties: { url: { type: "string" } } } },
]} />
```

### With an avatar

```tsx
<AgentCard title="Editorial assistant" avatar={<Avatar name="Editorial assistant" />} model="opus" />
```

### JSON output

```tsx
<AgentCard title="Summarizer" outputSchemaLanguage="json"
  outputSchema={JSON.stringify({ type: "object", properties: { summary: { type: "string" } } }, null, 2)} />
```

## Do & Don't

### Keep an agent definition together

**Do** — Give AgentCard the tool and its schema.

```tsx
<AgentCard title="Calendar assistant" tools={[{ name: "today" }]} outputSchema="type Answer = string" />
```

**Don't** — Assemble a separate header, disclosure and schema viewer for every agent.

```tsx
<Card title="Calendar assistant">
  <Accordion items={[{ key: "today", title: "today", content: "Takes no input" }]} />
  <CodeBlock code="type Answer = string" />
</Card>
```

### Explain each tool

**Do** — Describe what the tool returns.

```tsx
<AgentCard title="Calendar assistant" tools={[{ name: "today", description: "Return today's date in the user's time zone." }]} />
```

**Don't** — Repeat the tool name in its description.

```tsx
<AgentCard title="Calendar assistant" tools={[{ name: "today", description: "today" }]} />
```

## Connecting an agent

Convert AI SDK or Zod schemas to JSON Schema in your app before passing them to a tool. A schema object is indented for display. A string keeps its formatting. To link directly to a particular tool, seed its name in `defaultExpanded` or pass the names from your route to `expanded` and update the route in `onExpandedChange`.

## Supported props

### AgentCardProps

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| title | string | yes |  | The agent's name. One line, cut with an ellipsis when the row is narrow. |
| model | string \| undefined | no |  | The model the agent runs on, drawn as a badge after the title: "claude-sonnet-4". |
| icon | keyof IconGlyphProps \| undefined | no | "bot" | The leading glyph. Default `bot`. Hidden from assistive technology. |
| avatar | ReactNode | no |  | The agent's picture, in the place of the glyph; wins over `icon`. |
| detail | string \| number \| undefined | no |  | A short trailing value at the end of the header: "3 tools". |
| actions | readonly AgentCardAction[] \| undefined | no |  | Icon buttons at the end of the header, after `detail`. |
| instructions | string \| undefined | no |  | The system prompt. Line breaks are kept; the text is plain, never Markdown. |
| tools | readonly AgentCardItem[] \| undefined | no |  | The tools the agent may call, top to bottom. |
| outputSchema | string \| undefined | no |  | The schema of the agent's output, as text: a TypeScript type, JSON Schema or Zod source. |
| outputSchemaLanguage | string \| undefined | no | "typescript" | The grammar `outputSchema` is highlighted in. Default "typescript". |
| expanded | readonly string[] \| undefined | no |  | The names of the open tools, controlled. Pair with `onExpandedChange`. |
| defaultExpanded | readonly string[] \| undefined | no |  | The names of the tools open at first, uncontrolled. Read once. |
| onExpandedChange | ((expanded: string[]) => void) \| undefined | no |  | Called with the names of the open tools whenever a row opens or closes. |
| single | boolean \| undefined | no | false | Open one tool at a time: opening a row closes the others. Several may be open by default. |
| disabled | boolean \| undefined | no | false | Every tool row stops opening and reads dimmed. |
| instructionsLabel | string \| undefined | no | "Instructions" | The instructions heading. Default "Instructions". |
| toolsLabel | string \| undefined | no | "Tools" | The tools heading and the accessible name of the tool group. Default "Tools". |
| outputSchemaLabel | string \| undefined | no | "Output schema" | The output schema heading. Default "Output schema". |
| noInputLabel | string \| undefined | no | "Takes no input" | The panel of a tool with no `schema`. Default "Takes no input". |
| testID | string \| undefined | no |  | E2E hook forwarded to the root element. |
| style | LayoutStyle | no |  | Composition within a parent only, never a restyle hook and never a width: the parent layout container provides the bounds. |

See [installation](https://canvas.nannier.com/ai/4.10.0/installation.md) for required peers and feature fallbacks.
