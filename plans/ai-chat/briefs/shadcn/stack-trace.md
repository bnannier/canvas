# shadcn.io facts: Stack Trace

Behaviour reference only. Source page: https://www.shadcn.io/ui/stack-trace (read 2026-12-05; fetched: true). Kind on shadcn.io: **pattern** (a documented composition with no installable file of its own).
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

A failed AI tool call shown as one error-colored line, Failed: TypeError: ..., that opens on the full error and its call frames. Frames from the app's own code come first as links to file and line; framework frames fold under their own line. Use it for a thrown tool error; use Terminal for printed command errors and Test Results for failing tests.

## Parts and props

### (no exports of its own)

The page says Stack Trace has no props of its own; it is a Trace collapsible with status error on its TraceLine, with the output of surrounding calls in a Code Block.

### Trace / TraceCollapsible / TraceCollapsibleTrigger / TraceLine / TraceIcon / TraceTitle / TraceCollapsibleContent

Same composition as Terminal. TraceLine status is error. Icon is a circle-x. Title is Failed: followed by the first line of the stack.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `status` | `"error"` |  | On TraceLine; turns line destructive. |
| `defaultOpen` | `boolean` |  | Failure demo renders the failed call open as soon as it fails. |

### Content block (demo markup)

A muted monospace block holding the full error line in destructive color and an ordered list of frames; node_modules frames keep muted color, own frames use foreground color.

### Frame link (in demos)

Each own-code frame is a link titled with function name and file, or file and line alone for anonymous functions; href is a placeholder like #app/lib/billing.ts:42 to be replaced with an editor or repo URL.

### Framework frames fold (in demos)

A second button line like 4 framework frames that opens a scrollable list of the raw frame lines.

## States

- Closed or open (open by default when the failure is why the reply stopped; a recovered failure can start closed).
- Framework frames folded or open under their own button.
- Error status on the line (always).
- Frame types: own-code frame with link; frame without function name (shown as file and line); frame with no file (such as at new Promise (<anonymous>)) folded raw with framework frames.

## Behaviour rules

- Stack text is split on new lines and trimmed: first line is the error, each remaining line is a frame. Owner: app.
- Frames are keyed by position because recursive calls repeat the same line.
- Demo regex extracts function, file and line from each frame; frames with no file do not match and fold with the framework group.
- A frame counts as framework if its path is in node_modules, or starts with node: (top demo only; the Frame links demo leaves out the node: check), or has no file.
- Own frames listed first as links; framework frames folded under a line like N framework frames. Usage example instead keeps one list and mutes node_modules lines.
- Title truncates on narrow screens, so the content repeats the full error.
- Leave framework frames closed by default.
- Frame link href is up to the app; vscode://file/<absolute path>:line:column opens VS Code; strip file:// scheme for ES-module frames; for repo links strip project root and add line in the host's style.
- AI SDK: errorText is generic An error occurred unless onError passed to toUIMessageStreamResponse; send error.stack only in development and message only in production.
- Copy buttons and actions must go next to the trigger, not inside it (AI Elements migration note).

## Keyboard and accessibility

- Failed line is a button with aria-expanded, named by its whole title even when text is visually truncated.
- Own frames are links with focus ring; framework frames sit behind a second button; their list takes focus so keyboard can scroll long lines.
- Icons aria-hidden; red is visual only so title starts with Failed.
- Error and framework frames set left to right so order holds on RTL pages.
- Tab goes to the failed line, then each own frame, then the framework frames line, then their list if open; Shift+Tab back; Enter or Space toggles a line; Enter on a frame follows its link; Arrow Right and Left scroll the framework list horizontally.

## Composed from

- Trace
- Code Block (for outputs of surrounding calls)
- Collapsible
- Alert (related)
- Terminal (related)
- Test Results (related)
- File Tree (related)
- Sources (related)
- Message
- Bubble
- Message Scroller

## Dependencies

- Base UI Collapsible via Trace (component itself)
- lucide-react CircleXIcon (component itself)
- AI SDK ai package toUIMessageStreamResponse onError (server, example only)
- Links with href to editor URL schemes such as vscode:// (demo)

## Browser-only mechanisms

- Anchor href links to file and line, including editor URL schemes
- Native scroll container with tab focus and horizontal arrow-key scroll
- Text-overflow truncation of the title
- Button and anchor tab order and focus rings
- dir ltr forcing on code text
- CSS shimmer and color classes

## Data shapes

- Raw stack string: first line error, subsequent lines like at seedUsers (prisma/seed.ts:27:34) or at /app/server.js:12:3.
- AI SDK tool part in output-error with errorText string.
- Parsed frame: function name optional, file, line (and column).
- Framework frame count shown in a label such as 4 framework frames.

## Examples on the page

- [object Object]
- [object Object]

## AI Elements equivalent

AI SDK Elements Stack Trace (components/ai-elements/stack-trace.tsx): StackTrace with trace, open, defaultOpen, onOpenChange, onFilePathClick; StackTraceHeader, StackTraceError (with StackTraceErrorType and StackTraceErrorMessage), StackTraceContent, StackTraceFrames, StackTraceExpandButton (renders nothing here), StackTraceActions, StackTraceCopyButton.

## Notes

Fills reply width. Content block is small monospace in a muted rounded box. No timings stated. Security note: only send stacks in development.

## Unverified

- Exact regex is not shown on the page.
- The frame fold list markup and animation are only visible in demos not source on this page.
- Trace prop details not fetched.
