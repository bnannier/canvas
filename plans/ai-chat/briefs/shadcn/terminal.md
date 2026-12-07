# shadcn.io facts: Terminal

Behaviour reference only. Source page: https://www.shadcn.io/ui/terminal (read 2026-12-05; fetched: true). Kind on shadcn.io: **pattern** (a documented composition with no installable file of its own).
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

Shows a shell command an agent ran (lint, test, build) as one collapsible line in a reply, with the command's output in a small Code Block under it. The line opens on the output while it streams, and its title says how it ended (Ran pnpm build, or pnpm lint exited with code 1). It is display only: no prompt, cursor or input.

## Parts and props

### (no exports of its own)

Composed from Trace parts plus Code Block. One TraceCollapsible per command inside the same Trace. The page's API Reference says Terminal has no props of its own.

### Trace

Wrapper holding one or more command lines.

### TraceCollapsible

One command. Open state is controlled with open and onOpenChange (receives a boolean), or uncontrolled with defaultOpen.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `open` | `boolean` |  | Controlled open state; the page passes open ?? (latest && output.length > 0). |
| `defaultOpen` | `boolean` |  | Used to start a failed command open. |
| `onOpenChange` | `(open: boolean) => void` |  | Receives the new boolean. |

### TraceCollapsibleTrigger

The whole command line is the trigger (a button).

### TraceLine

Row layout for icon plus title. Carries the status.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `status` | `"running" \| "error" \| none` |  | running shimmers the title; error turns the line and chevron destructive. |

### TraceIcon

Leading icon slot (a terminal icon, aria-hidden).

### TraceTitle

Title text such as Ran pnpm build.

### TraceCollapsibleContent

Holds the output.

### CodeBlock

Output container.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `size` | `string` | (demo uses "sm") | Small size used for terminal output. |

### CodeBlockContent

Renders the output string as a single text node inside a pre (data-slot code-block-content).

| Prop | Type | Default | Notes |
|---|---|---|---|
| `wrap` | `boolean` |  | Wraps long lines. |
| `className` | `string` |  | Demo sets max-h-64 so the box grows then scrolls inside. |

## States

- Running: TraceLine status running, title like Running pnpm build, title shimmers (visual only).
- Done with exit code 0: no status, title Ran pnpm build.
- Error with nonzero exit code: status error, title like pnpm lint exited with code 1; demo starts it open.
- Failed without exit code (output-error, or chat stopped while running): status error, title Failed to run pnpm build.
- No output yet: line is plain text, not a button, no focus.
- Open or closed: open while running once first output arrives; folds when the next command starts; last command stays open after the turn ends.
- Output box growing then capped at max-h-64 and scrolling inside.

## Behaviour rules

- Whole line is the toggle for the output. Owner: component (Base UI Collapsible) unless controlled by the app.
- Open-while-running rule: app holds open as undefined until the reader toggles; then pass open={open ?? (latest && output.length > 0)}. Reader choice wins once set. Owner: app.
- Each command's line opens once its first output arrives and folds when the next command starts; the newest command stays open after the turn ends. Owner: app.
- Output box grows per line until max-h-64, then holds height and scrolls inside. Long lines wrap.
- Follow output demo: output arrives a line every 150 ms; box keeps newest line in view; if the reader scrolls up it stays put; scrolling back to the end resumes following. CodeBlockContent does not auto-scroll itself; the app checks whether the reader is at the bottom before each append, then sets scrollTop to scrollHeight afterward. Owner: app.
- Streaming: app keeps the whole output so far as one string; each chunk only changes one text node.
- Failure: go by exit code; nonzero is failure; put the code in the title since color alone is not enough; start failed line open.
- A command with no output renders as plain text with no toggle.
- Copy and clear buttons must sit beside the trigger, not inside it (or inside a CodeBlockHeader in open content). CodeBlockCopyButton copies any value passed in.
- ANSI colors: pass output to useHighlightedCode with language ansi and render each returned line in a CodeBlockLine; 16 colors map to theme variable classes, plus bold, dim, italic, underline. Tools often print plain text when piped, so run with FORCE_COLOR=1.
- Not interactive: nothing sends keystrokes to a process.

## Keyboard and accessibility

- Each command line is a button with aria-expanded, named by its title.
- Command with no output is plain text and not focusable.
- Output is a pre in the tab order so long logs scroll from the keyboard.
- Icons and chevron are aria-hidden; shimmer is visual only; the title carries Running, Ran or exited with code in words.
- Trace adds no live region, so new output is not announced.
- Tab moves to next command line or into open output; Shift+Tab back; Enter and Space toggle; Arrow Up and Down scroll focused output.
- Reduced motion: chevron transition has motion-reduce handling in related patterns (stated for File Tree); not stated explicitly for the Terminal shimmer.

## Composed from

- Trace
- Code Block
- Tool (alternative for instant results)
- Test Results (alternative)
- Stack Trace (alternative)
- Message
- Bubble
- Message Scroller
- Button (for copy and clear)

## Dependencies

- Base UI Collapsible via Trace (component itself)
- lucide-react TerminalIcon (component itself)
- Code Block highlighter hook useHighlightedCode, only for the ANSI option (optional)
- AI SDK ai package, zod, node:child_process spawn and node:events once, only in the server tool example (example only)
- Clipboard via CodeBlockCopyButton (only if copy button added)
- DOM scrollTop and scrollHeight for follow-output (demo)

## Browser-only mechanisms

- CSS shimmer on the running title
- Native pre with scroll and tab focus
- max-h-64 CSS height cap and overflow scrolling
- DOM scrollTop and scrollHeight and data-slot selector for follow-output
- Base UI collapsible height animation
- Browser keyboard tab order
- Button-inside-button invalid HTML constraint
- aria-expanded attribute on a DOM button

## Data shapes

- AI SDK tool part states: input-streaming, input-available, output-available (with preliminary true while streaming), output-error.
- Tool output: { exitCode: number | null, output: string }. exitCode null while running; final yield carries real code.
- Mapping table: input-streaming or input-available -> running, Running <cmd>; output-available with preliminary true -> running; output-available exitCode 0 -> no status, Ran <cmd>; output-available other exitCode -> error, <cmd> exited with code N; output-error or still running after chat stops -> error, Failed to run <cmd>.
- Long logs can be sent as a data part with id equal to the tool call id; the SDK replaces same type and id parts so output fills in place.

## Examples on the page

- [object Object]
- [object Object]
- [object Object]

## AI Elements equivalent

AI SDK Elements Terminal (components/ai-elements/terminal.tsx). That one had Terminal, TerminalHeader, TerminalTitle, TerminalContent, TerminalStatus, TerminalActions, copy and clear buttons, props output, isStreaming, autoScroll, onClear, and ANSI via ansi-to-react. This version replaces it with a Trace line over a Code Block.

## Notes

Sizing: output box is small (CodeBlock size sm), width fills the reply, height grows to max-h-64 (16rem) then scrolls. No animation timings stated other than the demo's 150 ms line cadence. The model writes the commands so run them in a sandbox. The Replay shows lint, test, build lines followed by a summary sentence.

## Unverified

- Trace and Code Block full prop tables are not on this page (it defers to those pages, not fetched).
- Shimmer timing and reduced-motion behavior of the title shimmer are not stated.
- The Terminal page has no installable component file of its own.
