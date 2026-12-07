# AgentCard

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
