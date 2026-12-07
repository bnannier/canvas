# Phase 26: Terminal → `Terminal`

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/terminal |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/terminal.md` |
| Kind | New kit component |
| Canvas exports | `Terminal`, type `TerminalProps`. Kit-internal, not public: `terminalStatus`, `terminalTitle` |
| Tier and directory | molecule, `src/molecules/terminal/` |
| Docs page | `components/terminal`, new |
| Depends on | 01 (`Trace`, `TraceLine` and the kit-internal `useLiveDisclosure`: the line, its status, its running treatment and its disclosure); 02 (`CodeBlock`'s `maxLines`, `follows`, `streaming`, `ansi`, `error`, `copyValue`, the internal `stripAnsi`, and `OUTPUT_LINES`, the shared output cap in `src/style/output-lines.ts`) |
| Unblocks | 27, 28 (each sets its component against a `Terminal` in its Do and Don't) |
| Size | M: one composed component with no skin, a title and status resolver, the docs page, and the first showcase card of the agent output family |
| New capability needed | none |

## 1. What the shadcn component does

**When to use it.** Use `Terminal` for a shell command an agent ran whose result is printed text and an exit code: a lint, a test run while it streams, a build. Use `StackTrace` (phase 27) when a tool threw and the result is an error with call frames. Use `TestResults` (phase 28) once a test runner has reported structured suites and tests; while that run is still printing, it is a `Terminal`. Use `ToolCall` (phase 10) for any other tool call, whose input and output are data rather than a command and its console.

Terminal shows one command as one line in a reply. The line says how the command ended ("Ran pnpm build", "pnpm lint exited with code 1") and opens onto the command's output in a small code block. It opens on the output while the output streams, and it is display only: nothing sends keystrokes to a process.

**Parts.** shadcn.io ships no file for it; the page composes `Trace`, one `TraceCollapsible` per command (a trigger that is the whole line, a `TraceLine` with `status`, a `TraceIcon` terminal glyph, a `TraceTitle`), and `TraceCollapsibleContent` holding a `CodeBlock` at its small size whose content wraps and is capped at `max-h-64`.

**States.**

- Running: the title reads "Running pnpm build" and shimmers.
- Done with exit code 0: no status, "Ran pnpm build".
- Exited with a nonzero code: error status, "pnpm lint exited with code 1".
- Failed with no exit code (the tool errored, or the chat stopped while it ran): error status, "Failed to run pnpm build".
- No output yet: the line is plain text, not a button.
- Open or closed, and an output box that grows to its cap and then scrolls inside.

**Behaviour rules.**

- The whole line toggles the output. The component owns that state unless the app controls it.
- The line opens once its first output arrives while the command runs. The app owns this on shadcn.io: it holds the reader's choice and passes `open = choice ?? (latest && output.length > 0)`.
- A command's line folds when the next command starts, and the newest command stays open after the turn ends. The app owns this.
- The reader's choice wins once made. The app owns it.
- The output box grows line by line to `max-h-64` (256 px), then holds its height and scrolls inside. Long lines wrap.
- Output follows its end: the box keeps the newest line in view, stops following when the reader scrolls up, and resumes when they scroll back to the end. The app owns this on shadcn.io (it reads `scrollTop` and `scrollHeight` around each append).
- The app keeps the whole output so far as one string; each chunk changes one text node.
- Failure is read from the exit code: nonzero is a failure, the code goes in the title because colour alone is not enough, and a failed line starts open.
- A command with no output is plain text with no toggle.
- Copy and clear controls sit beside the trigger or in a header inside the open content, never inside the trigger button. The copy control copies whatever value it is given.
- ANSI colours are drawn when the output is read as `ansi`: sixteen colours plus bold, dim, italic and underline. Tools print plain text when piped, so the server runs them with `FORCE_COLOR=1`.
- Nothing is interactive inside the output.

**Keyboard and accessibility.** Each command line with output is a button with an expanded state, named by its title. A line with no output is plain text and not focusable. The output is in the tab order so a long log scrolls from the keyboard: Tab moves to the next command line or into open output, Shift+Tab back, Enter and Space toggle, the arrow keys scroll focused output. Icons and the chevron are hidden; the shimmer is visual only and the title carries the state in words. No live region announces new output.

**Data.** The tool's output is `{ exitCode: number | null, output: string }`, `exitCode` null while running. The AI SDK part maps as: `input-streaming`, `input-available` or a preliminary `output-available` to running; `output-available` with code 0 to done; any other code to error with the code in the title; `output-error`, or a command still running when the chat stops, to "Failed to run". A long log can arrive as a data part keyed by the tool call id so it fills in place.

**Unverified**

- The full prop tables of Trace and Code Block are not on this page.
- The shimmer timing and its reduced motion behaviour are not stated.
- The page has no installable file of its own, so nothing about the composition's source beyond the examples was confirmed.

## 2. What Canvas has today

**The terminal look exists, as a variant of CodeBlock.**

- `CodeBlock terminal` (`src/molecules/code-block/code-block.shared.tsx:188`) draws a dark window whose chrome label is `language ?? filename ?? "bash"` (`src/molecules/code-block/code-block.shared.tsx:766-770`).
- Its rows are commands or output. When any line starts with the prompt and a space, the block is a transcript: prompt lines are commands and every other line is dimmed output; otherwise every line is drawn as a command with a prompt (`src/molecules/code-block/code-block.shared.tsx:689-702`).
- The prompt defaults to `"$"` (`src/molecules/code-block/code-block.shared.tsx:283`, the default at `:619`).
- A transcript's copy payload is its commands only, prompts stripped (`src/molecules/code-block/code-block.shared.tsx:707-715`).
- The compact type is 12/20.4 (`src/molecules/code-block/code-block.styles.ts:63`) and the compact body inset 8 (`src/molecules/code-block/code-block.styles.ts:114`).

**What phases 01 and 02 add** (`plans/ai-chat/briefs/foundation-api.md`; neither has landed):

- Phase 01: `Trace` and `TraceLine` with `title`, `detail`, `icon`, `running`, `error`, `pending`, `children` (non-empty children make the line expandable, empty ones leave it plain text), `open`, `defaultOpen`, `onOpenChange`, `live`, `accessibilityLabel`, `testID`, `style`; status precedence `error`, `running`, `pending` through `statusOf`; the running title on one shared opacity loop; content mounted at first open; one skin on every platform. The disclosure rule is the kit-internal `useLiveDisclosure`, exported from `src/style/index.ts` beside `use-controllable-state.js` (`src/style/index.ts:33`): shown is the reader's choice when there is one, else `(live && running) || defaultOpen` (`plans/ai-chat/phases/01-trace.md`, section 6).
- Phase 02: `CodeBlock` gains `maxLines` (a height cap in lines that scrolls inside), `follows` (keep the end in view until the reader scrolls up), `streaming` (copy held, busy set), `ansi`, `error`, `copyValue`, and `children` as the code. It creates the internal `src/molecules/code-block/ansi.ts` (`parseAnsi`, `stripAnsi`), `src/style/clipboard.ts` (`useCopy`) and `src/style/output-lines.ts` (`OUTPUT_LINES = 12`, the shared output cap, kit-internal and imported by path). A capped, wrapped block has one tab stop. The code surface and the terminal body are pinned left to right (`plans/ai-chat/phases/02-code-block.md`, section 6).

**The word "terminal" is already a boolean on five components.**

- `Chat terminal`, a flat mono transcript (`src/organisms/chat/chat.shared.tsx:112-113`).
- `Textarea terminal`, bare prompt metrics for a terminal composer (`src/atoms/textarea/textarea.shared.tsx:89-90`).
- `Drawer terminal`, a solid execution sidebar (`src/organisms/drawer/drawer.shared.tsx:63-64`).
- `Typography terminal`, the system terminal face (`src/atoms/typography/typography.shared.tsx:65-66`).
- `CodeBlock terminal` (above). Its page has a "Terminal" variant heading (`src/molecules/code-block/code-block.md:87`), and Chat's a "Terminal transcript" one (`src/organisms/chat/chat.md:83`).
- No export named `Terminal` exists: the API manifest's molecules group (`tools/api/manifest.ts:221-281`) runs from `Accordion` to `Stats`, with no `Terminal` where it would sort, after `StatsProps` (`tools/api/manifest.ts:281`). `briefs/kit-parts.md` section 1.3 records the boolean and the absence of a collision.

**Glyph.** `terminal` is in the kit (`src/atoms/icon/icon.glyphs.ts:1816`).

**Docs filing.** The only repository component today is `flow-editor` (`tools/v4/repository-components.ts:42-50`), with one card (`tools/v4/repository-components.ts:82-93`). Phase 01 records the chain rules for many entries.

**Missing.** A component that maps a command, its output and its exit code to a status line; the words for how a command ended; and an open rule that keeps the newest and failed commands open. The output cap shared by the agent output family is phase 02's `OUTPUT_LINES`.

## 3. Conversion decisions

**Parts and props**

| shadcn.io | Canvas |
|---|---|
| (no exports of its own) | one component, `Terminal`, that composes `TraceLine` and `CodeBlock` |
| `Trace` | the app's `Trace`; a `Terminal` inside one is a list item |
| `TraceCollapsible` | the `TraceLine` that `Terminal` renders |
| `TraceCollapsible` `open` | `open` |
| `TraceCollapsible` `defaultOpen` | `defaultOpen` |
| `TraceCollapsible` `onOpenChange` | `onOpenChange(open)` |
| `TraceCollapsibleTrigger` | the line's row, which `TraceLine` makes a button when there is output |
| `TraceLine` | the rendered `TraceLine` |
| `TraceLine` `status` | resolved from `error`, a nonzero `exitCode`, `running`, `pending` (section 4) |
| `TraceIcon` (terminal glyph) | always the kit `terminal` glyph |
| `TraceTitle` | composed from `command` and the status (section 4), or `title` |
| `TraceCollapsibleContent` | the line's content: a `CodeBlock`, rendered only when `output` is non-empty |
| `CodeBlock` `size="sm"` | `CodeBlock terminal compact` |
| `CodeBlockContent` | the code surface of that `CodeBlock`, fed one string |
| `CodeBlockContent` `wrap` | `wrap`, always on |
| `CodeBlockContent` `className="max-h-64"` | `maxLines`, default `OUTPUT_LINES` (12) |

**States**

| shadcn.io | Canvas |
|---|---|
| Running, "Running pnpm build", shimmer | `running`: "Running pnpm build", phase 01's running treatment, `busy` |
| Done with exit code 0, "Ran pnpm build" | no status: "Ran pnpm build" |
| Nonzero exit code, "pnpm lint exited with code 1" | a nonzero `exitCode` resolves to error: "pnpm lint exited with code 1" |
| Failed without exit code, "Failed to run pnpm build" | `error`: "Failed to run pnpm build" |
| (none) | `pending`: "Waiting to run pnpm test", the line recedes |
| No output yet: plain text | empty `output`: `TraceLine` with no children is static text |
| Open or closed | the line's disclosure (section 6) |
| (none) | `disabled`: the line ignores the reader's toggle and is skipped by Tab; the open rule still applies (phase 01, rule 6) |
| Growing, then capped and scrolling | `CodeBlock maxLines` |

**Behaviour, keyboard and accessibility**

| shadcn.io rule | Canvas |
|---|---|
| Whole line toggles the output | `TraceLine`'s expandable kind |
| Open while running once output arrives, app-held | built in: open while `running` |
| Folds when the next command starts; the newest stays open, app-held | `latest`: the app marks its newest command, which stays open after it ends; clearing `latest` folds it |
| Reader's choice wins | built in, through `useLiveDisclosure` |
| Box grows to `max-h-64`, then scrolls; wraps | `maxLines` and `wrap` on the `CodeBlock` |
| Follow the end; stop on scroll up; resume at the end, app-held | `follows`, always on, owned by `CodeBlock` |
| Whole output as one string per chunk | `output` is one string; `CodeBlock` redraws only changed rows (phase 02) |
| Failure by exit code, code in the title, failed starts open | composed title words; a failed line stays open (section 6) |
| No output: plain text | the same |
| Copy beside the trigger, not inside it | `copy`: the `CodeBlock` copy control in the terminal chrome inside the open content, never in the row |
| Copy button copies any value | `copyValue`, default the output with escapes stripped |
| Clear button | dropped: the app owns the output and can replace the string; a line in a transcript has nothing to clear |
| ANSI with `FORCE_COLOR` | `ansi`; `FORCE_COLOR` is server guidance on the docs page |
| Not interactive | the same |
| Line is a button with an expanded state, named by the title | `TraceLine` (phase 01, section 6) |
| No-output line not focusable | the same |
| Output in the tab order | the capped viewport is a tab stop while it overflows (phase 02) |
| Icons and chevron hidden; shimmer visual only; state in words | the same |
| No live region | the same; `running` sets `busy` |
| Tab, Shift+Tab, Enter, Space, arrows | section 6 |
| Reduced motion (stated for File Tree) | phase 01's loop holds still; the reveal lands at once |

**Browser-only mechanisms**

| shadcn.io | Canvas |
|---|---|
| CSS shimmer | phase 01's opacity loop on `LoopView` |
| Native `pre` with scroll and tab focus | `CodeBlock`'s capped `ScrollView` with `useScrollFocus` (phase 02) |
| `max-h-64` and overflow scrolling | `maxLines` |
| `scrollTop`, `scrollHeight`, `data-slot` for follow | `CodeBlock follows`, on `src/style/tail-follow.ts` (phase 02) |
| Base UI height animation | phase 01's `LayoutAnimation` reveal on devices |
| Browser tab order | the kit `Pressable` and the scroll focus hook |
| Button inside button is invalid HTML | the copy control is in the content, not the row, on every platform |
| `aria-expanded` on a DOM button | `TraceLine`'s `expanded` state, both ways |

**Composed from**

| shadcn.io | Canvas |
|---|---|
| Trace | `TraceLine`, rendered by `Terminal`; `Trace` from the app |
| Code Block | `CodeBlock` |
| Tool (alternative) | `ToolCall` (phase 10): section 1 says when to use which |
| Test Results (alternative) | `TestResults` (phase 28) |
| Stack Trace (alternative) | `StackTrace` (phase 27) |
| Message, Bubble, Message Scroller | not composed: a reply reaches a thread as phase 08's `body` row (section 9) |
| Button (copy and clear) | copy is `CodeBlock`'s control; clear is dropped |

**Dependencies and data**

| shadcn.io | Canvas |
|---|---|
| Base UI Collapsible via Trace | `TraceLine`'s disclosure |
| lucide-react `TerminalIcon` | the kit `terminal` glyph |
| `useHighlightedCode` for ANSI | `CodeBlock ansi`, on phase 02's internal parser |
| AI SDK, zod, `child_process`, `once` (server example) | not in the kit; the docs page shows the mapping as prose |
| Clipboard via `CodeBlockCopyButton` | `CodeBlock copy`, on phase 02's `useCopy` |
| DOM `scrollTop`, `scrollHeight` | `CodeBlock follows` |
| Tool part states | the app maps them to `running`, `error` and `exitCode` (section 4, last example) |
| `{ exitCode: number \| null, output: string }` | `exitCode` and `output`, the same names and types |
| The mapping table | `terminalStatus` and `terminalTitle` (section 4) |
| A data part keyed by the tool call id | app-owned; the component takes the latest string |
| The follow demo's cadence, a line every 150 ms | docs demo state only: the `c-agent-output` card steps a line every 900 ms (section 8) |
| Note: the model writes the commands, so run them in a sandbox | docs guidance in the page intro, beside `FORCE_COLOR` |
| The Replay: lint, test and build lines, then a summary sentence | the `c-agent-output` card plays a lint and a build line; a summary sentence is the app's own text row in the thread (section 9) |

**AI Elements equivalent.** Its `Terminal` had header, title, status, actions, copy and clear parts and the props `output`, `isStreaming`, `autoScroll`, `onClear`. Canvas keeps `output`; `isStreaming` is `running`; `autoScroll` is always on; `onClear` is dropped with the clear control; its header, title and status parts are the line's title words; its actions part is dropped (an app places actions beside the line); its `ansi-to-react` dependency is replaced by phase 02's internal parser under `CodeBlock ansi`.

**The name.** `Terminal` is fixed by DECISIONS section 2 and kept as a plain noun (DECISIONS section 12, item 5). It does not collide with any export. It shares its word with the `terminal` boolean on five components, which is a different kind of name (a style on another component). The docs keep them apart in three places: the page intro says that `Terminal` is a command an agent ran and that `<CodeBlock terminal>` is a code sample drawn as a terminal window and `<Chat terminal>` a transcript layout; a Do and Don't pair sends a copyable snippet to `<CodeBlock terminal>`; and the nav label is "Terminal" under "Surfaces & data", away from the code-block page. The docs generator reads fence references from the syntax tree (`tools/docgen/parse-md.ts:1238-1242`), so the word "Terminal" in a label or a heading on another page never resolves to this component.

**One component, no parts.** A command is one line, so there is no parent and item pair: the app's `Trace` is the list and each `Terminal` is a line in it. Terminal takes data props (DECISIONS 3.2), because a command, its output and its code have a fixed shape. It has no skin of its own: it composes `TraceLine` and `CodeBlock`, both the web build on every platform, so its shell imports them directly (a shell may import a non-divergent component, `src/molecules/card/card.shared.tsx:11`, and the rule is spelled out in `test/design-rules-shells.test.ts:63-66`).

**State.** The app owns the command, the output string, the exit code, `running`, `error`, `pending` and `latest`. The component owns the open state when uncontrolled, the reader's choice, the follow position and the copy feedback (the last two inside `CodeBlock`).

**The shared output cap.** The agent output family (10, 26, 27, 28) caps every output block at the same height. Phase 02 creates `src/style/output-lines.ts` holding `export const OUTPUT_LINES = 12;` (DECISIONS section 5, "Output height cap"); this phase imports it. Twelve compact lines are 12 x 20.4 + 2 x 8 = 260.8 px, the nearest whole line count to shadcn.io's `max-h-64` (256 px) that does not cut the last line. It is kit-internal: imported by path, not exported from `src/style/index.ts` or `src/style/public.ts`. Phases 10, 27 and 28 import the same constant.

## 4. Canvas API

```ts
import type { GestureResponderEvent } from "react-native";
import type { LayoutStyle } from "../../style/index.js";

/**
 * A shell command an agent ran, as one line that opens onto its output. FILL: it spans the
 * parent it is given. Put several in one `Trace`.
 */
export interface TerminalProps {
  /** The command as it was run, for example "pnpm build". The title is composed from it. */
  command: string;
  /**
   * Everything the command has printed so far, as one string. Empty or absent: the line is
   * plain text with no toggle. Replace the string as chunks arrive.
   */
  output?: string;
  /**
   * The exit code once the command has ended; `null` or absent while it runs or when it
   * never ran. A nonzero code is a failure and is named in the title.
   */
  exitCode?: number | null;

  /** The command is running: the title reads "Running …" and takes the running treatment. */
  running?: boolean;
  /**
   * The command failed without an exit code (the tool errored, or the run was stopped):
   * "Failed to run …". A nonzero `exitCode` is a failure without this prop.
   */
  error?: boolean;
  /** The command has not started: "Waiting to run …", and the line recedes. */
  pending?: boolean;

  /**
   * This is the newest command of its run: it stays open on its output after it ends.
   * Clear it when a later command starts, and the line folds unless the reader opened it.
   */
  latest?: boolean;

  /** Replaces the composed title words, for an app that localises or rewords them. */
  title?: string;
  /** A short trailing value, usually the duration: "4.8s". */
  detail?: string | number;

  /** The output carries ANSI escape sequences: draw their colours and keep them out of copies. */
  ansi?: boolean;
  /** Cap the output at this many lines before it scrolls. @default 12 */
  maxLines?: number;
  /** The prompt drawn before the command inside the output. @default "$" */
  prompt?: string;

  /** Show the copy control in the output's chrome. */
  copy?: boolean;
  /** The exact text the copy control writes. @default the output, escapes stripped */
  copyValue?: string;
  /** Called with the copied text when the copy control is pressed. */
  onCopy?: (text: string, event: GestureResponderEvent) => void;

  /** Controlled open state. Passing it turns off the built-in open rule. */
  open?: boolean;
  /** Initial open state when uncontrolled, before the built-in rule applies. @default false */
  defaultOpen?: boolean;
  /** Called with the reader's choice when they open or fold the line. */
  onOpenChange?: (open: boolean) => void;
  /** The reader cannot open or fold the line: it ignores presses and is skipped by Tab. The open rule still opens and folds it. */
  disabled?: boolean;

  /** Replaces the line's composed accessible name (title and detail). */
  accessibilityLabel?: string;
  /** E2E hook forwarded to the line's root. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width. */
  style?: LayoutStyle;
}
```

**Axes.**

- Status: `error` (passed, or a nonzero `exitCode`), then `running`, then `pending`; none is done. Resolved by `terminalStatus({ error, exitCode, running, pending })` in `src/molecules/terminal/terminal.logic.ts`, a first-match chain whose first test is `p.error || failedCode(p.exitCode)`. A nonzero `exitCode` with `running` is an error: the command has ended. The resolved status is passed to `TraceLine` as one boolean and to `CodeBlock` as `error` or `streaming`.
- Title words: `title` when given (the shell renders `title ?? terminalTitle(command, exitCode, status)`); otherwise `terminalTitle`, first match: error with a nonzero code: "<command> exited with code <N>"; error: "Failed to run <command>"; running: "Running <command>"; pending: "Waiting to run <command>"; else "Ran <command>". A command with line breaks is joined onto one line with single spaces for the title only.
- State: `latest`, `ansi`, `copy` and `disabled` are orthogonal booleans that default off.

**State.** `open` controlled, `defaultOpen` uncontrolled, `onOpenChange(open)` in both, `disabled` forwarded to the root `TraceLine` (phase 01). The built-in rule (section 6) applies only when `open` is absent.

**Names.** `exitCode` and `output` are the tool output's own field names. `command` is the noun the page uses. `copyValue` and `onCopy(text, event)` follow DECISIONS 3.5 and `CodeBlock`. `latest` is the word shadcn.io's own open formula uses.

**Sizing.** FILL: the root is the `TraceLine`, FILL at its root (`useFillStyle`, `src/style/sizing.ts:244`); the output `CodeBlock` is FILL inside the line's content. `style` is `LayoutStyle` (`src/style/sizing.ts:264`). No measure axis: the cap is a height in lines.

**Examples.**

```tsx
<Trace label="Agent steps">
  <Terminal command="pnpm lint" exitCode={1} output={lintOutput} detail="1.2s" ansi />
  <Terminal command="pnpm build" running={building} exitCode={buildCode} output={buildOutput} latest copy />
</Trace>
```

```tsx
<Terminal command="pnpm test checkout" error title="Couldn't run pnpm test checkout" />
```

```tsx
// Mapping an AI SDK tool part.
<Terminal
  command={part.input.command}
  output={part.output?.output}
  exitCode={part.state === "output-available" && !part.preliminary ? part.output.exitCode : null}
  running={part.state === "input-streaming" || part.state === "input-available" || !!part.preliminary}
  error={part.state === "output-error" || (stopped && part.state !== "output-available")}
  latest={part.toolCallId === lastToolCallId}
  ansi
/>
```

## 5. Anatomy and look

**December 5 visual authority.** The measured reference supersedes the earlier unconditional terminal-window treatment below. See `briefs/shadcn/measured/terminal.md`. The ordinary line opens onto the output itself. An explicit `prompt` requests the command transcript. Failure colours the line. The log keeps its normal text ink and border so diagnostic ANSI spans retain their meaning. Canvas retains the copy action and shared line-based cap.

| Measured reference part | Geometry |
|---|---|
| Command row | 14/20 text, centered 16 px leading icon, 8 px icon-to-title gap, 4 px before the disclosure chevron |
| Open output | 24 px from row bottom to block, 1 px border, 10 px radius and 10 px inner padding |
| Log | 12/19.5 mono, wrapping with a 256 px maximum viewport |

**Anatomy parts.** `Terminal` adds none of its own. The parts are the line's, registered by the `TraceLine` it renders: `Line`, `Leading`, `Title`, `Detail`, `Indicator`, `Content` (phase 01, section 5).

**Metrics.** Every metric is the line's (phase 01, section 5) or the code block's (phase 02, section 5). This phase adds two choices:

| Part | Metric | Source |
|---|---|---|
| Leading | the `terminal` glyph, 16 px, in the title's ink | `src/atoms/icon/icon.glyphs.ts:1816`; phase 01 |
| Output | `CodeBlock terminal compact wrap`: the dark terminal window, 12/20.4 mono, body inset 8, capped at `OUTPUT_LINES` (260.8 px) | `src/molecules/code-block/code-block.styles.ts:63`, `:114`; phase 02's cap formula |
| Output content | the first row is `<prompt> <command>` as a command, then the output as dimmed output rows (the transcript mode) | `src/molecules/code-block/code-block.shared.tsx:689-702` |
| Chrome label | `"bash"`, the terminal's own default | `src/molecules/code-block/code-block.shared.tsx:766-770` |
| Error | the line's destructive ink; the block's error edge and base ink | phases 01 and 02 |

The output repeats the full command as its first row. The title is one line and truncates (phase 01), so the content repeats what the title may hide, as shadcn.io's Stack Trace page asks of its own content. The transcript mode also keeps an output line from being drawn with a prompt, which is what the terminal variant does to every line of a block with no prompt row (`src/molecules/code-block/code-block.shared.tsx:698-699`).

**Skins.** None. `Terminal` has no `.styles.ts`: it paints nothing of its own, and both parts it composes are one build on every platform. It sets no text style and no corner of its own, so `tools/tokens/type-roles.ts` and `tools/tokens/shape-roles.ts` take no entry. The three entries re-export the shared module, as Icon's do (`src/atoms/icon/icon.ios.tsx:4`). Under design-language rule 4 the look is the web look on iOS and Android in the platform's face, because neither platform ships a control for a command's output (section 8, platform references).

**Materials.** A line is ink in content (DECISIONS section 8): `Terminal` paints no pane in solid or glass. The output's material is `CodeBlock`'s. Manifest role `inherited`.

**Parity.** No `K.def` draws this component. It is declared in `tools/v4/repository-components.ts` and its detail spec is derived from that declaration (section 8).

## 6. Behaviour

**Kind.** The line is expandable when `output` is a non-empty string (a string of spaces counts as output), and static text otherwise. That is `TraceLine`'s rule for children, which `Terminal` meets by rendering the `CodeBlock` only when there is output.

**Open state.** `Terminal` calls `useLiveDisclosure` itself and passes `TraceLine` a controlled `open` and `onOpenChange`:

```ts
const failed = status === "error";
const [shown, setShown] = useLiveDisclosure({
  open, defaultOpen, onOpenChange,
  live: true,
  running: status === "running" || failed || !!latest,
});
```

1. While the command runs, the line is open on its output (as soon as the output is non-empty, since a line with no output has nothing to open).
2. When it ends, it folds, unless it failed or is `latest`. A failed command stays open; the newest command stays open.
3. When `latest` is cleared (a later command started), a done line folds.
4. Once the reader toggles the line, their choice wins for the life of the line (phase 01, rule 4).
5. `onOpenChange` reports the reader's toggles only (phase 01, rule 5).
6. `open` turns the rule off: the app's value is shown.
7. `disabled` blocks the reader's toggle and leaves the line out of the tab order; the open rule still opens and folds it (phase 01, rule 6).

This replaces the app-held state shadcn.io asks for with props the app already has. `useLiveDisclosure` is the kit-internal hook from `src/style/index.ts`; it is not a second disclosure implementation.

**Streaming.** The app replaces `output` as chunks arrive. The `CodeBlock` holds its copy control and reports busy while `running` (it is passed `streaming`), keeps the end in view (`follows`), and redraws only the rows that changed (phase 02). An escape sequence cut by a chunk is withheld until complete (phase 02). The title changes from "Running" to "Ran" or "exited with code" on the same mounted line.

**Copy.** With `copy`, the terminal chrome shows the copy control. Its payload is `copyValue`, or else the output with escapes stripped by `stripAnsi` when `ansi` is set. The command is not copied by default: the title and the first row show it, and the output is what a reader pastes into an issue. `onCopy` receives the payload first. The copy control is in the open content, so it is never inside the row's button.

**Keyboard.**

| Key | Where | Effect |
|---|---|---|
| Tab, Shift+Tab | the trace | to the command line (only when it has output and is not `disabled`), then, when open, the copy control, then the output while it overflows |
| Enter, Space | the line | opens or folds the output |
| Up, Down, Page Up, Page Down, Home, End | the focused output | the platform scrolls it |

The output is wrapped and capped, so it has one tab stop (phase 02, section 6).

**Focus.** A toggle leaves focus on the line; a reader's fold while focus is in the output moves focus to the line (phase 01, section 6, Focus). A fold by the open rule (a done line losing `latest`) reaches `TraceLine` as a changed `open` prop, and phase 01 moves focus to the row in the effect that hides the panel, so that fold moves focus as a toggle does and this phase adds nothing; section 12, item 11, records it.

**Roles and names.** The line's role and name are `TraceLine`'s: a button with `expanded` when there is output, plain text otherwise; the name is the title then the detail. `running` sets `busy` on the line and on the output. `error` and `pending` are in the words. Inside a `Trace` the line is a list item. No live region.

**Direction.** The title follows the app's direction. The output body is pinned left to right by `CodeBlock`, so a command and its log read left to right in a right-to-left app.

**Pointer and touch.** `TraceLine`'s hover ink and its 44 and 48 touch floors on iOS and Android. No overlay, so no phone presentation.

## 7. Motion

Nothing new animates. The running title is phase 01's shared opacity loop, the chevron turns through phase 01's rotation, the reader's reveal is phase 01's `LayoutAnimation`, and a `live` open or fold lands at once (phase 01, section 12, item 9). Following the end is an unanimated jump on the next frame (phase 02). The docs demo steps its output on an interval, which is example state, not a kit effect.

Reduce Motion: the loop holds still and the reveal lands at once, as phase 01 sets. No table of numbers is added, so there is no tuning-harness obligation and nothing is added to `.tuning-harness.json`.

## 8. Work breakdown

Follow `briefs/kit-conventions.md` section 14.2; the steps below name what is specific to this phase.

1. **Shared cap.** Nothing to create: `OUTPUT_LINES` is phase 02's, in `src/style/output-lines.ts`, kit-internal and in neither `src/style/index.ts` nor `src/style/public.ts`. The shell imports it by path (step 3).
2. **Logic.** Create `src/molecules/terminal/terminal.logic.ts`: `type TerminalStatus = "error" | "running" | "pending" | "done"`, `terminalStatus(p)` as the first-match chain of section 4, `terminalTitle(command, exitCode, status)`, and `oneLine(command)`. Pure, no React Native import.
3. **Shell.** Create `src/molecules/terminal/terminal.shared.tsx`: `TerminalProps` with the JSDoc of section 4 and the function component `Terminal` with its JSDoc summary on the function, as `Image` carries its own (`src/atoms/image/image.shared.tsx:115-119`). It imports `TraceLine` from `../trace/trace.js`, `CodeBlock` from `../code-block/code-block.js`, `stripAnsi` from `../code-block/ansi.js`, `useLiveDisclosure` from `../../style/index.js` and `OUTPUT_LINES` from `../../style/output-lines.js` (phase 02's module). It renders:

   ```tsx
   <TraceLine icon="terminal" title={title} detail={detail}
     error={status === "error"} running={status === "running"} pending={status === "pending"}
     open={shown} onOpenChange={setShown} disabled={disabled}
     accessibilityLabel={accessibilityLabel} testID={testID} style={style}>
     {output ? (
       <CodeBlock terminal compact wrap follows ansi={ansi} prompt={prompt}
         error={status === "error"} streaming={status === "running"}
         maxLines={maxLines ?? OUTPUT_LINES}
         copy={copy} copyValue={copyValue ?? (ansi ? stripAnsi(output) : output)} onCopy={onCopy}
         code={`${prompt ?? "$"} ${command}\n${output}`} />
     ) : null}
   </TraceLine>
   ```
4. **Entries.** Create `terminal.tsx`, `terminal.ios.tsx` and `terminal.android.tsx`, each `export { Terminal } from "./terminal.shared.js"; export type { TerminalProps } from "./terminal.shared.js";` with the one-line comment Icon's entries carry (`src/atoms/icon/icon.ios.tsx:1-4`). No skin is passed, because there is none.
5. **Barrel.** Add `export * from "./terminal/terminal.js";` to `src/molecules/index.ts` in alphabetical place.
6. **Page.** Create `src/molecules/terminal/terminal.md` (`briefs/kit-conventions.md` section 10.1).
   - Intro: what the component is, then one paragraph that separates it from `<CodeBlock terminal>` (a code sample drawn as a terminal window, for the reader to copy) and from `<Chat terminal>` (a transcript layout), and says the server should run commands with `FORCE_COLOR=1` when `ansi` is wanted, and in a sandbox, because the model writes them.
   - Usage: the first example of section 4, with literal output strings, so the playground and the anatomy start from a finished, failed line with output.
   - Variants, one fence each: "Running" (a docs `Ticker`, `docs/src/core/live-state.tsx:184`, stepping the output lines of a build and ending it with `exitCode={0}`; `restIndex` on the finished frame), "Exit code", "Failed to run", "No output" (a static line), "ANSI output", "Copy", "Latest command" (three commands in a `Trace`, only the last `latest`), "Custom title", "Disabled" (`<Terminal disabled command="pnpm build" exitCode={0} output="built in 2.1s" />`, which the state recipe of step 14 names).
   - A short prose paragraph after Usage maps the AI SDK tool part states, as the third example of section 4.
   - Do and Don't: let the component compose the title from `exitCode` against a colour-only title; one `Trace` for consecutive commands against one per command; `<CodeBlock terminal>` for a snippet the reader should run against a `Terminal` with an invented exit code.
   - No example names a mobile platform. Examples pass no style.
7. **Docs registration.**
   - `docs/src/core/data/components.ts`: add `{ slug: "terminal", name: "Terminal", category: "Molecules", stageAlign: "start" }` directly after the `open-in-chat` row and before `flow-editor` (`docs/src/core/data/components.ts:11` today).
   - `docs/src/data/nav.config.json`: add `{ "slug": "terminal", "label": "Terminal", "icon": "terminal" }` after the `open-in-chat` entry of "Surfaces & data" (the group's `chat` entry is at `docs/src/data/nav.config.json:494` today).
   - `docs/src/core/live-scope.ts`: add `Terminal` to the kit import (`docs/src/core/live-scope.ts:3-141`) and to `LIVE_SCOPE` (`docs/src/core/live-scope.ts:159`).
8. **Repository filing.** In `tools/v4/repository-components.ts`, declared after `open-in-chat` and before `flow-editor` (DECISIONS section 9, "Declaration order is rail order"):

   ```ts
   terminal: {
     section: "Surfaces & data",
     after: "open-in-chat",
     props: "TerminalProps",
     tier: "molecule",
     spec: {
       k: "command=pnpm build;@Status:-|running|error|pending;exitCode#0..2=1;detail=1.2s;latest?;ansi?;copy?;disabled?",
       st: "-|hover|focus|disabled",
       an: ["Line", "Leading", "Title", "Detail", "Indicator", "Content"],
       kb: "terminal",
       w: "fill",
     },
   },
   ```

   And in `REPOSITORY_KEYBOARD` (`tools/v4/repository-components.ts:53-55` holds the flow-editor table today), directly after the last AI row earlier phases added and before the `"flow-editor"` row, because `kb: "terminal"` is a key of its own (`open-in-chat` uses the hand-off's `menu` and adds no row):

   ```ts
   terminal: [
     ["Tab · Shift+Tab", "Moves to a command line with output, then into its open output: the copy control, then the output while it overflows"],
     ["Enter · Space", "Opens or folds the output"],
     ["↑ ↓", "Scrolls the focused output"],
   ],
   ```

   Then `bun run v4:specs`.
9. **The card.** The subsection below. Then `bun tools/v4/derive-showcase.ts`.
10. **Generate.** `bun run docs:gen`.
11. **Platform references.** Add to `PLATFORM-REFERENCES.md`, after the rows earlier phases of the family add beside the chat row (`PLATFORM-REFERENCES.md:119`): `| terminal | Shared | Built | (none: iOS has no command output control; a console is an app composition of monospaced text in a scroll view) | (none: Material 3 has no terminal or command output component; a log is composed from text in a scrolling container) | [terminal (Web)](https://www.shadcn.io/ui/terminal) (shadcn.io Terminal: a command an agent ran as one line that opens on its streaming output and names how it ended) |`. No three-up registration: nothing is injected, so `docs/src/core/platform-skins.ts` is unchanged.
12. **Public API.** `tools/api/manifest.ts`: `Terminal: { kind: "component", docs: "components/terminal" }` and `TerminalProps: { kind: "type", docs: "components/terminal" }`, in the molecules group in alphabetical place, after `StatsProps` (`tools/api/manifest.ts:281`) and any molecule an earlier phase placed there (the `CodeBlock` entries at `tools/api/manifest.ts:243-245` show the form). `bun run check:api --write-snapshot`, then `bun run check:api`.
13. **Materials.** `tools/materials/manifest.ts`, in the form of the `Divider` entry (`tools/materials/manifest.ts:25`): `{"name": "Terminal", "tier": "molecules", "family": "terminal", "docsRoute": "components/terminal", "roles": ["inherited"], "target": "I a status line's ink; the output is a CodeBlock, which owns its material.", "unpaintedVariants": "No pane, wash or rim in any status; the line and the output's frame are its parts' own.", "verification": ["inherited-composition", "semantic-state"]}`. `bun run check:materials`.
14. **Interactions.** `tools/interactions/registry.ts`: add `"terminal"` to `inventory` (`tools/interactions/registry.ts:3-5`) and the evidence row `{ id: "terminal-live-output", components: ["terminal"], layer: "unit-web", file: "test/terminal.test.tsx", test: "a terminal line opens on its output while the command runs and names how it ended" }`. `e2e/support/state-recipes.ts`: `terminal: { disabled: disabled("disabled", byRole("button", /^Ran pnpm build/)) }`, on the Disabled variant of step 6, in the form of `collapsible`'s disabled recipe (`e2e/support/state-recipes.ts:2320`). The `disabled` the shell hands its kit `TraceLine` is a disabled signal (`tools/audit/interaction-signals.ts:36-46`), which rules out a `static` entry and which this recipe answers. No hover, focus or press recipe: the line's row is the `TraceLine`'s control, whose own recipes capture those states. The shell reads no `useHover`, so the list at `tools/audit/state-recipes.test.ts:152` is unchanged. `bun run check:interactions`, `bun test ./tools/audit/state-recipes.test.ts`.
15. **Audit plan.** `tools/audit/plan-specifics.ts`, in the form of the code-block row (`tools/audit/plan-specifics.ts:240`): `{ slug: "terminal", families: ["data-display"], native: "shared", specifics: ["the title names how the command ended, exit code included", "open while running, kept open when failed or latest, the reader's choice wins", "output capped at twelve lines and following its end", "no output is plain text with no tab stop"] }`.
16. **Axes.** `tools/axes/registry.ts`: import `terminalStatus` from `../../src/molecules/terminal/terminal.logic.ts` and add `subject({ id: "Terminal.status", components: ["Terminal"], pages: ["terminal"], resolver: "src/molecules/terminal/terminal.logic.ts#terminalStatus", members: ["error", "running", "pending"], resolve: terminalStatus })`, in the form of `ServiceHealthList.item status` (`tools/axes/registry.ts:604`). `bun run axes:record`.
17. **Smoke and anatomy suites.** `test/skins-smoke.test.tsx`: `{ name: "Terminal", dir: "molecules/terminal", file: "terminal", props: { command: "pnpm build", exitCode: 0, output: "built in 2.1s" } }` in the form of the CodeBlock row (`test/skins-smoke.test.tsx:213`). `test/anatomy-parts-data.test.tsx`: a `Terminal` with output, `detail` and `defaultOpen` registers the six line parts (the CodeBlock case at `test/anatomy-parts-data.test.tsx:28-29` is the form).
18. **Tests.** Section 10.
19. **Generated references.** `bun run agent-docs:gen`.
20. **Size.** Build and measure the three bundles before and after against `JS_MAX_GZIP` (`scripts/check-size.ts:153`); raise it in the same commit, with the measured figures in the file's comment form, only if the kit crosses it.
21. **Changeset.** Create `.changeset/terminal.md`, `"@nannier/canvas": minor`: "Add Terminal, a new public molecule: a shell command an agent ran, as one trace line that opens on its output while it runs, keeps the end in view, caps the output at twelve lines, and names how the command ended in its title (Ran, exited with code N, Failed to run). Minor justification: a new public component (Terminal) with its props type (TerminalProps)."
22. **Verify** (section 10) and commit with the repository's author identity.

### The `c-agent-output` card

This phase creates the third card of the family (DECISIONS section 9). Declare it in `REPOSITORY_CARDS` after `c-conversation` and before `c-flow-editor` (`tools/v4/repository-components.ts:82-93`):

```ts
{
  id: "c-agent-output",
  page: "data",
  after: "c-conversation",
  links: ["terminal"],
  title: "Agent output",
  meta: "follows the end · says how it ended",
  full: false,
  groupNames: ["Terminal"],
},
```

In `docs/src/sections/data.tsx`: add `Terminal` to the kit import (which ends at `docs/src/sections/data.tsx:54`), add `AGENT_LINT_OUTPUT` (a string) and `AGENT_BUILD_LINES` (six strings) to `docs/src/sections/data.data.ts` and to the module's import from `./data.data` (which ends at `docs/src/sections/data.tsx:71`), define the card beside `ChatCard` (`docs/src/sections/data.tsx:689`), and render `<AgentOutputCard />` directly after phase 03's `<ConversationCard />` in `g-workspace` (`docs/src/sections/data.tsx:796-802`). The module must contain the literal `id="c-agent-output"`.

```tsx
/** Rest on the finished build, then stream it line by line. */
const OUTPUT_FRAMES = [6, 0, 1, 2, 3, 4, 5, 6] as const;

function AgentOutputCard() {
  const { value, active } = useShowcaseDemo("c-agent-output", OUTPUT_FRAMES, { interval: 900 });
  const running = active && value < AGENT_BUILD_LINES.length;
  const shown = running ? value : AGENT_BUILD_LINES.length;
  return (
    <ShowcaseCard id="c-agent-output" caption="<Terminal running latest> · opens on its output and follows the end · the title says how it ended">
      <Trace label="Agent steps">
        <Terminal command="pnpm lint" exitCode={1} output={AGENT_LINT_OUTPUT} detail="1.2s" />
        <Terminal command="pnpm build" latest running={running} exitCode={running ? null : 0}
          output={AGENT_BUILD_LINES.slice(0, shown).join("\n")} detail={running ? undefined : "4.8s"} />
      </Trace>
    </ShowcaseCard>
  );
}
```

`useShowcaseDemo` returns the frame and whether the card is playing (`docs/src/ui/showcase/demo.tsx:100-127`). The 900 ms interval streams six lines in about five seconds; the other cards' 1900 ms would make a build read as stalled. The first frame of the run is an empty output, so the build line starts as plain text and becomes expandable when its first line lands, which is the rule the card shows. Joining phases add a part to this scene only where it fits in a line or two.

## 9. Chat integration

Nothing in Chat changes in this phase. A command reaches a thread as phase 08's `body` row holding a `Trace`:

```tsx
{ id: "run-1", role: "assistant", content: "", body: (
  <Trace label="Agent steps">
    <Terminal command="pnpm build" running={running} exitCode={code} output={output} latest ansi />
  </Trace>
) }
```

The app updates the row's `body` as output arrives; the line keeps its open state because the row and the line stay mounted (phase 01, content mounting). The thread's own following is `MessageScroller`'s (phase 03); the output's following is `CodeBlock`'s, so a reader scrolled up in one block does not stop the thread from following.

## 10. Tests and verification

**`test/terminal.test.tsx`** (web entry inside `ThemeProvider`, state read through `aria-*`):

- Title words: done, nonzero exit, `error`, `running`, `pending`, `title` override; a multi-line command becomes one line in the title.
- Status: `error running pending` resolves to error; a nonzero `exitCode` with `running` resolves to error; `running` sets `aria-busy` on the line and the output.
- Kind: empty `output` gives no button and no tab stop; non-empty output gives a button with `aria-expanded`.
- Open rule, titled exactly "a terminal line opens on its output while the command runs and names how it ended": while `running` with output the line is open and titled "Running pnpm build"; when it ends with `exitCode={0}` it folds and reads "Ran pnpm build"; ending with `exitCode={1}` keeps it open and reads "pnpm build exited with code 1".
- `latest`: a done line with `latest` stays open; clearing `latest` folds it; a reader's fold wins over `latest`.
- Controlled `open` ignores the rule; `onOpenChange` fires on the reader's toggle only.
- Disabled: a disabled line ignores a press and keeps `aria-disabled`; it has no tab stop; a running disabled line still opens on its output.
- Output: the `CodeBlock` gets `maxLines` 12 by default, `follows`, `wrap`, `streaming` while running, `error` when failed; its first row is the prompt and the command.
- Cap: a `Terminal` with more than twelve lines of output renders the capped viewport with a `maxHeight` (phase 02's formula, `OUTPUT_LINES` x the compact line height + twice the compact body inset) within one compact line (20.4) of 256 px. The compact metrics are module constants of `code-block.styles.ts` and are not exported, so the case reads the rendered height rather than importing them. The cap formula itself is tested by phase 02 (`test/code-block-output.test.tsx`); this case pins that `Terminal` passes `OUTPUT_LINES`.
- Copy: the default payload is the output; under `ansi` it has no escapes; `copyValue` wins; `onCopy` receives it.
- Materials: the tree under `<ThemeProvider glass>` adds no node of its own beyond the `CodeBlock`'s.

**`test/terminal-logic.test.ts`**: `terminalStatus` for every combination of the four inputs and an exit code of `null`, `0`, `1` and `-1`; `terminalTitle` for each status; `oneLine`.

**Existing suites.** The skins-smoke row and the anatomy case of step 17.

**Focused commands.**

```bash
bun test ./test/terminal.test.tsx ./test/terminal-logic.test.ts
bun test ./test/skins-smoke.test.tsx ./test/anatomy-parts-data.test.tsx ./test/axes.test.ts
bun test ./test/design-rules-shells.test.ts ./test/design-rules-source.test.ts ./test/platform-references.test.ts ./test/native-roles.test.ts
bun test ./test/docs-showcase.test.ts ./test/docs-library.test.ts ./test/detail-presentation.test.ts ./test/detail-specs.test.ts ./test/docs-navigation.test.ts ./test/docs-platform-content.test.ts
bun test ./tools/audit/state-recipes.test.ts ./tools/audit/checklists.test.ts ./tools/docgen/doc-structure.test.ts
bun run check:api && bun run check:materials && bun run check:interactions && bun run v4:specs:check
bun run check:docs-components
bun run --cwd docs check:skins && bun run --cwd docs check:nav
bun run typecheck && bun run --cwd docs typecheck
```

Once per phase: `bun run docs:gen:check`, `bun run agent-docs:gen:check`, the build and `check-size`.

**By eye.** `/components/terminal` and the `c-agent-output` card on the Data page:

- Web, iOS, Android; light and dark; solid and glass; 390 and 1440 wide.
- The card through two full plays: the build line turns from plain text to an open line on its first output, follows the end, folds nothing while `latest`, and reads "Ran pnpm build" at the end.
- A failed line open with its exit code in the title and the error edge on the output.
- Scroll up inside streaming output: it stops following; scroll to the end: it resumes.
- An ANSI fence on the dark terminal in both schemes.
- A right-to-left run: the title follows the app, the output reads left to right.
- Reduce Motion while the card plays.

The report ends with the Preview block for `components/terminal`.

## 11. Acceptance criteria

- [ ] `Terminal` and `TerminalProps` are exported from `@nannier/canvas`; `terminalStatus` and `terminalTitle` are not. The cap is phase 02's `OUTPUT_LINES`, imported by path from `src/style/output-lines.ts`; this phase defines no cap of its own.
- [ ] The title names the end in words: Running, Ran, exited with code N, Failed to run, Waiting to run; `title` replaces them.
- [ ] Status resolves error (passed or a nonzero exit), then running, then pending; no string enum anywhere in the API.
- [ ] A command with no output is plain text with no tab stop; with output it is a button with an expanded state.
- [ ] Open while running, kept open when failed or `latest`, folded otherwise, and the reader's choice wins; controlled `open` turns the rule off; `disabled` blocks the reader's toggle and the tab stop and leaves the open rule on.
- [ ] The output is a `CodeBlock terminal compact wrap follows` capped at `OUTPUT_LINES`, busy and copy-held while running, error-edged when failed, left to right in any direction.
- [ ] The copy payload is the output without escapes unless `copyValue` is given; the copy control is never inside the row.
- [ ] No material node of its own in solid or glass; one look on the web, iOS and Android; the `Shared` row is in `PLATFORM-REFERENCES.md`.
- [ ] `components/terminal` renders with its playground, anatomy, states and keyboard table, and its intro separates it from `<CodeBlock terminal>` and `<Chat terminal>`.
- [ ] `c-agent-output` follows `c-conversation` on the Data page, links `terminal`, and plays one scene.
- [ ] `terminal` is declared after `open-in-chat` and before `flow-editor` in `REPOSITORY_COMPONENTS`, `REPOSITORY_KEYBOARD` and `ENTRIES`.
- [ ] API, materials, interactions, state recipes, audit plan and axes registries each have their entry and their check passes.
- [ ] The focused commands pass; the changeset is a minor naming only `@nannier/canvas`.

## 12. Risks and open questions

1. **`OUTPUT_LINES` is phase 02's.** Settled by the cross-plan review: DECISIONS section 5 gives the "Output height cap" to phase 02, so phase 02 creates `OUTPUT_LINES` in `src/style/output-lines.ts` and this phase imports phase 02's `OUTPUT_LINES`, as phases 10, 27 and 28 do. One name for one threshold (`briefs/authoring-rules.md` section 2); the code of phases 27 and 28 depends on 01 and 02 alone, and they name 26 only for the `Terminal` their Do and Don't renders.
2. **Built-in open rule instead of app-held state.** shadcn.io keeps the open state in the app. Decided: `Terminal` builds it in (open while running, kept when failed or `latest`), because every app would write the same formula and phase 01 already ships the hook. An app that wants another rule passes `open`.
3. **A failed line stays open.** shadcn.io starts a failed line open; Canvas keeps it open after a live run fails, which a `defaultOpen` alone could not do once the line has mounted. In a run with many failures every failed line is open; the reader can fold each. Accepted.
4. **"Waiting to run" for `pending`.** shadcn.io has no pending state. Phase 01's example titles a pending line "Run pnpm test", which reads as an instruction. Decided: "Waiting to run <command>", which states the state in words (DECISIONS 3.10).
5. **The prompt row repeats the command.** It keeps output lines from being drawn as commands and shows the full command the title may truncate. Risk: an output line that itself starts with the prompt and a space ("$ npm run x" echoed by a script) is drawn as a command row rather than dimmed output. The copy payload is unaffected, because `Terminal` passes its own. Likewise a command with line breaks shows its first line as the command row and its later lines dimmed, as output. Accepted; an app can pass another `prompt`.
6. **No `streaming` prop.** DECISIONS 3.3 separates a run (`running`) from arriving content (`streaming`). For a command the two are the same span, so `Terminal` passes `streaming` to its `CodeBlock` from `running` and takes no `streaming` of its own. If a host ever reports a command as ended before its output has finished arriving, add `streaming` then.
7. **The default copy payload is the output, not the command.** AI Elements copied the output; shadcn.io copies "any value passed in". Decided: the output, as the thing a reader pastes into an issue; `copyValue` gives the command or both.
8. **The terminal window inside a line.** `CodeBlock terminal` draws window chrome with a "bash" label for any shell. It is the family's choice (phase 01 and 02 examples use it) and reads as a console. A per-shell label would need `filename` passed through; not added.
9. **Phase 02's ambiguity about stripping.** Phase 02 says the copy payload is "`copyValue`, then the derived payload, with escapes stripped under `ansi`". `Terminal` strips its own default and passes the result as `copyValue`, so it is correct whichever way phase 02 reads that sentence.
10. **Not verified.** Whether the anatomy figure finds the six line parts through `Terminal` (it renders a `TraceLine`, whose parts register in its own scope); whether the state-recipe coverage test reads any signal from a shell that only renders kit components (the signal reader says another component's states are its own, `tools/audit/interaction-signals.ts:73-79`). Each is a failing check with a clear message if wrong; fix it where the message points.
11. **A fold by the open rule must not leave web focus in hidden output.** `Terminal` controls `open`, so a fold caused by clearing `latest` while the reader's focus is inside the output is a prop change, not a toggle. Settled: phase 01 moves focus to the row in the effect that hides the panel, so a controlled or `live` fold behaves like a toggle (phase 01, section 6, Focus, and its section 10 test of the controlled case). No change here.
