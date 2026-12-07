# StackTrace

Package: @nannier/canvas
Version: 4.10.0
Status: source-snapshot (not proof of an npm release)
Source SHA-256: 2a223f8415177259eda0754778d80737f7039c9a6453636a2de004221ba3f51a

Source: `src/molecules/stack-trace/stack-trace.md`
Human reference: https://canvas.nannier.com/components/stack-trace

## Public imports

```tsx
import { StackTrace } from "@nannier/canvas";
```

The following examples are source excerpts. Supply application data and handlers; snippets using `tokens` read `const { tokens } = useTheme()` inside a component. Import React hooks from React. Intentional “Don't” examples illustrate unsupported patterns.

Show a thrown error as a failed step that opens onto its full message and call frames. Application frames come first. A separate disclosure holds the framework frames.

Use StackTrace for an exception from a tool call, such as a database seed that threw. Use Terminal for command output with an exit code. Use ToolCall for a failed tool with input and output but no stack. Send stack frames only in development builds. In production, send the error message alone.

## Usage

```tsx
<StackTrace
  defaultOpen
  detail="seed_database"
  message="TypeError: Cannot read properties of undefined (reading 'email')"
  frames={[
    { text: "at seedUsers (prisma/seed.ts:27:34)", name: "seedUsers", file: "prisma/seed.ts", line: 27, column: 34, href: "vscode://file/workspace/shop/prisma/seed.ts:27:34" },
    { text: "at main (prisma/seed.ts:61:3)", name: "main", file: "prisma/seed.ts", line: 61, column: 3, href: "vscode://file/workspace/shop/prisma/seed.ts:61:3" },
    { text: "at Module._compile (node:internal/modules/cjs/loader:1554:14)", file: "node:internal/modules/cjs/loader", line: 1554, column: 14 },
    { text: "at new Promise (<anonymous>)" },
  ]}
/>
```

Split a runtime stack in your app. Pass the first line and any additional message lines as `message`, and parse each “at” line into a frame. Keep the raw line in `text`. By default, a missing file, a path containing `node_modules/`, or a file starting with `node:` folds into the framework group. Set `framework` on a frame to override that choice.

## Variants

### Editor links

Pass an editor URL without `external` so the browser hands it directly to the editor. Supply `onPress` to handle that navigation inside a native app.

```tsx
<StackTrace defaultOpen message="Error: No session" frames={[{ text: "at readUser (src/user.ts:8:2)", name: "readUser", file: "src/user.ts", line: 8, column: 2, href: "vscode://file/workspace/shop/src/user.ts:8:2" }]} />
```

### Repository links

Use `external` on a repository URL to open the file at the failing line in the browser.

```tsx
<StackTrace defaultOpen message="Error: Invalid element" frames={[{ text: "at render (src/render.ts:18)", name: "render", file: "src/render.ts", line: 18, href: "https://example.com/shop/blob/main/src/render.ts#L18", external: true }]} />
```

### Framework frames only

Open the framework disclosure to inspect the raw runtime lines.

```tsx
<StackTrace defaultOpen message="Error: Promise rejected" frames={[{ text: "at new Promise (<anonymous>)" }]} />
```

### Anonymous frames

When the function has no name, its file and position identify it.

```tsx
<StackTrace defaultOpen message="Error: Missing export" frames={[{ text: "at src/main.ts:4:9", file: "src/main.ts", line: 4, column: 9 }]} />
```

### Copy

The copy button includes the message and raw frames in their original order. Pass `copyValue` to provide a redacted payload.

```tsx
<StackTrace copy defaultOpen message="Error: Missing key" frames={[{ text: "at src/config.ts:9", file: "src/config.ts", line: 9 }]} />
```

### Custom words

Localize the title, the list name and the framework count.

```tsx
<StackTrace defaultOpen message="Error: No session" title="Failed to load session" framesLabel="Session frames" formatFrameworkFrames={count => `Runtime calls (${count})`} frames={[{ text: "at node:events:22", file: "node:events" }]} />
```

### Disabled

A disabled line keeps its current disclosure state.

```tsx
<StackTrace disabled message="TypeError: x is undefined" frames={[{ text: "at f (a.ts:1:1)", name: "f", file: "a.ts", line: 1, column: 1 }]} />
```

## Do & Don't

### Link to application frames

**Do** — Link each application frame to the source that needs attention.

```tsx
<StackTrace defaultOpen message="Error: Empty cart" frames={[{ text: "at cart.ts:6", file: "cart.ts", line: 6, href: "https://example.com/shop/blob/main/cart.ts#L6", external: true }]} />
```

**Don't** — Hide application frames in a single block of raw text.

```tsx
<CodeBlock compact code={"at cart.ts:6\nat node:events:12"} />
```

### Identify the error source

**Do** — Show a thrown exception with the frames from the tool call.

```tsx
<StackTrace defaultOpen message="TypeError: Missing user" frames={[{ text: "at users.ts:3", file: "users.ts", line: 3 }]} />
```

**Don't** — Present the exception as output from a shell command.

```tsx
<Terminal command="seed_database" output={"TypeError: Missing user\nat users.ts:3"} exitCode={1} />
```

### Name the failure

**Do** — Keep the failure in the title so the reader can identify it by its words.

```tsx
<StackTrace message="Error: Unknown table" />
```

**Don't** — Rely on the destructive ink to identify a failed step.

```tsx
<StackTrace title="Database lookup" message="Error: Unknown table" />
```

## Supported props

### StackTraceProps

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| message | string | yes |  | The error: its first line ("TypeError: Cannot read properties of undefined") and any further message lines, without the frames. Shown in full inside the line. |
| frames | readonly StackFrame[] \| undefined | no |  | The call frames, innermost first, as the stack printed them. |
| title | string \| undefined | no |  | Replaces the composed title, "Failed: " and the message's first line. |
| detail | string \| number \| undefined | no |  | A short trailing value: the duration, or the tool's name. |
| formatFrameworkFrames | ((count: number) => string) \| undefined | no |  | Words for the fold line. |
| framesLabel | string \| undefined | no | "Stack frames" | Names the list of frames inside the open line for assistive technology. |
| copy | boolean \| undefined | no | false | Show the copy control on the message block. |
| copyValue | string \| undefined | no |  | The exact text the copy control writes. |
| onCopy | ((text: string, event: GestureResponderEvent) => void) \| undefined | no |  | Called with the copied text when the copy control is pressed. |
| open | boolean \| undefined | no | false | Controlled open state of the failed line. |
| defaultOpen | boolean \| undefined | no | false | Initial open state when uncontrolled; pass it when the failure is why the reply stopped. |
| onOpenChange | ((open: boolean) => void) \| undefined | no |  | Called with the reader's choice when they open or fold the failed line. |
| disabled | boolean \| undefined | no | false | The line cannot be opened or closed; it keeps its current state. |
| accessibilityLabel | string \| undefined | no |  | Replaces the failed line's composed accessible name (title and detail). |
| testID | string \| undefined | no |  | E2E hook forwarded to the line's root. |
| style | LayoutStyle | no |  | Composition within a parent only, never a restyle hook and never a width. |

See [installation](https://canvas.nannier.com/ai/4.10.0/installation.md) for required peers and feature fallbacks.
