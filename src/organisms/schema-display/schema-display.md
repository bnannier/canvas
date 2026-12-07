# SchemaDisplay

Document one HTTP endpoint with a method, a path and fields that readers can expand. Use ToolCall to show the input and output of a call that already ran.

## Usage

```tsx
<SchemaDisplay method="POST" path="/projects/{projectId}/tasks" description="Create a task in a project."
  parameters={[{ name: "projectId", type: "string", location: "path", required: true, description: "The project's id." }]}
  requestBody={[
    { name: "title", type: "string", required: true },
    { name: "assignee", type: "object", properties: [{ name: "id", type: "string", required: true }, { name: "email", type: "string" }] },
    { name: "labels", type: "array", items: { type: "string" } },
  ]}
  responseBody={[{ name: "id", type: "string", required: true }]}
  example={'{\n  "id": "task_42",\n  "title": "Ship the release"\n}'} />
```

## Variants

### Methods

```tsx
<Column snug>
  <SchemaDisplay method="GET" path="/projects" />
  <SchemaDisplay method="POST" path="/projects" />
  <SchemaDisplay method="PUT" path="/projects/{id}" />
  <SchemaDisplay method="PATCH" path="/projects/{id}" />
  <SchemaDisplay method="DELETE" path="/projects/{id}" />
</Column>
```

### Nested fields

The first two levels open automatically. Expand the address to see its street.

```tsx
<SchemaDisplay method="GET" path="/tasks/{id}" responseBody={[
  { name: "task", type: "object", properties: [{ name: "assignee", type: "object", properties: [
    { name: "address", type: "object", properties: [{ name: "street", type: "string" }] },
  ] }] },
]} />
```

### Arrays

```tsx
<SchemaDisplay method="GET" path="/teams/{id}" responseBody={[
  { name: "members", type: "array", items: { type: "object", properties: [{ name: "id", type: "integer" }] } },
  { name: "labels", type: "array", items: { type: "string" } },
]} />
```

### Parameters only

```tsx
<SchemaDisplay method="GET" path="/search" parameters={[
  { name: "q", type: "string", location: "query", required: true, description: "The search term." },
]} />
```

### Collapsed

```tsx
<SchemaDisplay collapsed method="GET" path="/projects/{id}" parameters={[
  { name: "id", type: "integer", location: "path", required: true },
]} responseBody={[{ name: "title", type: "string" }]} />
```

### Example response

```tsx
<SchemaDisplay method="GET" path="/health" example={'{ "ok": true }'} />
```

## Do & Don't

### Preserve the field hierarchy

**Do** — Let the reader expand the owner to inspect its fields.

```tsx
<SchemaDisplay path="/project" responseBody={[{ name: "owner", type: "object", properties: [{ name: "id", type: "integer" }] }]} />
```

**Don't** — Flatten an endpoint schema into dotted names.

```tsx
<DescriptionList items={[{ term: "owner.id", value: "integer" }]} />
```

### Mark required inputs

**Do** — Set required so the field carries the word in its visible and accessible names.

```tsx
<SchemaDisplay path="/project" requestBody={[{ name: "title", type: "string", required: true }]} />
```

**Don't** — Rely on a colour hint in the description.

```tsx
<SchemaDisplay path="/project" requestBody={[{ name: "title", type: "string", description: "See fields marked in red." }]} />
```

## Converting a JSON Schema

Convert the object and array portions of a schema in your app. Each object's required list applies to its own properties.

```tsx
<CodeBlock language="typescript" filename="schema.ts" copy code={`type Schema = { type?: string; description?: string; properties?: Record<string, Schema>; items?: Schema; required?: string[] };

function toField(name: string, node: Schema, required = false): SchemaDisplayItem {
  return {
    name, type: node.type ?? "unknown", description: node.description, required,
    properties: node.properties && toFields(node),
    items: node.items && toField(name + "[]", node.items),
  };
}

function toFields(schema: Schema): SchemaDisplayItem[] {
  return Object.entries(schema.properties ?? {}).map(([name, node]) =>
    toField(name, node, schema.required?.includes(name)));
}`} />
```
