# SchemaDisplay

Package: @nannier/canvas
Version: 4.10.0
Status: source-snapshot (not proof of an npm release)
Source SHA-256: 2a223f8415177259eda0754778d80737f7039c9a6453636a2de004221ba3f51a

Source: `src/organisms/schema-display/schema-display.md`
Human reference: https://canvas.nannier.com/components/schema-display

## Public imports

```tsx
import { SchemaDisplay } from "@nannier/canvas";
```

The following examples are source excerpts. Supply application data and handlers; snippets using `tokens` read `const { tokens } = useTheme()` inside a component. Import React hooks from React. Intentional “Don't” examples illustrate unsupported patterns.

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

## Supported props

### SchemaDisplayProps

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| method | string \| undefined | no |  | The HTTP method: "GET", "POST", "PUT", "PATCH", "DELETE" or another. Sets the badge's tone; drawn in capitals. |
| path | string | yes |  | The path. Every `{name}` segment is drawn in the accent's text ink. |
| description | string \| undefined | no |  | What the endpoint does. |
| parameters | readonly SchemaDisplayItem[] \| undefined | no |  | Path, query and header parameters. |
| requestBody | readonly SchemaDisplayItem[] \| undefined | no |  | The request body's fields. |
| responseBody | readonly SchemaDisplayItem[] \| undefined | no |  | The response body's fields. |
| collapsed | boolean \| undefined | no | false | Every section starts closed. Sections start open by default. |
| example | string \| undefined | no |  | An example payload, shown under the sections in a code block with copy. |
| exampleLanguage | string \| undefined | no | "json" | The grammar the example is highlighted in. Default "json". |
| parametersLabel | string \| undefined | no | "Parameters" | The parameters heading. Default "Parameters". |
| requestLabel | string \| undefined | no | "Request body" | The request body heading. Default "Request body". |
| responseLabel | string \| undefined | no | "Response" | The response heading. Default "Response". |
| exampleLabel | string \| undefined | no | "Example response" | The example's label. Default "Example response". |
| requiredLabel | string \| undefined | no | "required" | The word written beside a required field and read in its name. Default "required". |
| testID | string \| undefined | no |  | E2E hook forwarded to the root element. |
| style | LayoutStyle | no |  | Composition within a parent only, never a restyle hook and never a width: the parent layout container provides the bounds. |

See [installation](https://canvas.nannier.com/ai/4.10.0/installation.md) for required peers and feature fallbacks.
