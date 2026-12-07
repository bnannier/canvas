# Phase 10: Tool → ToolCall

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/tool |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/tool.md` |
| Kind | New kit component |
| Canvas exports | `ToolCall`; type `ToolCallProps` |
| Tier and directory | `src/molecules/tool-call/` |
| Docs page | `components/tool-call`, new |
| Depends on | 01 (it renders one `TraceLine`, which owns the line, its kinds, its status inks and its content panel); 02 (the input and output blocks are `CodeBlock` with `maxLines`, `follows`, `streaming`, `ansi` and `error`, the props that phase adds, and its `OUTPUT_LINES`, the shared output cap in `src/style/output-lines.ts`). Its repository entry chains behind the `reasoning` entry and it joins the `c-agent-trace` card, which is ordering and not a dependency |
| Unblocks | 11 (the answered question gives way to a `ToolCall` line), 12 and 13 (their steps hold `ToolCall` lines) |
| Size | M: no skin and no parts, but four states with a precedence, two formatted blocks with a capped height, and the press-line kind |
| New capability needed | none |

## 1. What the shadcn component does

Tool shows each call an agent makes (running a command, reading a file) as one line in its reply, for example "Ran git status --short". The title says whether the call is running, done, failed or denied, and a finished call opens onto its output in a Code Block. shadcn.io ships it as a pattern: a documented composition of its Trace and Code Block parts with no installable file and no props of its own. Delegated work is Subagent and streaming command output is Terminal.

Parts:

- `Trace`: the container for one or more tool lines.
- `TraceCollapsible`, `TraceCollapsibleTrigger`, `TraceCollapsibleContent`: used only for a finished call (output available or output error), so it opens onto its output.
- `TraceLine`: the call's line. Its `status` is `running` while the input streams or is available and the chat streams, `error` on failure, and nothing when the call is done or denied. A running or denied call is a plain line with no disclosure.
- `TraceIcon`: the tool's icon (a terminal in the examples), hidden from assistive technology.
- `TraceTitle`: the state in words: "Running ...", "Ran ...", "Failed to run ...", "Denied ...".
- `CodeBlock` with `CodeBlockContent`: the output, at the small size (`size="sm"`). The content takes a maximum height of 16 rem (`max-h-64`) and `wrap`. `lineNumbers` is used for whole-file output in the sheet demo.
- `Item` (size `sm`, variant `outline`), outside the Trace: the pending approval question with Deny and Approve. It is not a line because it asks something of the reader.

States:

- Running (input streaming or input available while the chat streams): running status, a shimmering "Running ..." title, a plain line, no output.
- Waiting for approval: not a line. An `Item` with Deny and Approve outside the Trace.
- Approved and running: running status, "Running ...".
- Denied (the approval was refused, or the part ended denied): a plain line "Denied ...", no status.
- Done (output available): no status, "Ran ...", a disclosure onto the output.
- Failed (output error): error status, "Failed to run ...", a disclosure onto the error text.
- Stalled (input streaming or available after the chat has stopped): error status, "Failed to run ...", unless the tool runs on the client, which is then treated as waiting.

Behaviour rules:

- The line is a disclosure only once output exists. Running and denied calls are plain lines, because an expander with nothing to show reads as broken. Owner: the app.
- The mapping from the tool part's state to a status and a title is entirely the app's; Trace reads no tool state. Owner: the app.
- The output's height is capped; the content scrolls inside the block and `wrap` breaks long lines.
- A long output (a whole file) can open in a Sheet or a Dialog from the line, with line numbers, so the transcript keeps its place. Owner: the app.
- A short input goes in the title (the command). Full arguments can go in a second Code Block above the output as formatted JSON, complete once the part reaches input available. Owner: the app.
- A failed call can start open so the reader sees the error. The error text is the output.
- Approval: a pending `Item` with Deny and Approve, Deny first in the tab order. The demo moves focus to Deny when the question appears, unless the reader focused something else; after an answer the buttons are removed and focus goes to Reset, where an app would focus its message input. The app sends the answer (`addToolApprovalResponse({ id, approved })`) and the chat resumes once every request is answered. Owner: the app.
- After an answer the `Item` gives way to the call's own line: "Running" then "Ran", or "Denied".
- A client-run tool stays input available after the chat stops until its output is added. It is treated as waiting, not failed. Owner: the app.
- Streaming command output uses Terminal, not Tool.

Keyboard and accessibility:

- A finished call's line is a button with `aria-expanded`, named by its title. The output block can take focus, so long output scrolls from the keyboard.
- Running and denied calls are plain text and take no focus.
- Icons are hidden. The shimmer and the red are visual only, so the titles must say "Running", "Ran", "Failed to run" or "Denied".
- Tab goes to the next finished call or into the output of an open one; Enter and Space toggle the output.
- Sheet demo: the line opens a dialog-like sheet that traps focus; Escape closes it.
- Deny and Approve are native buttons, Deny first; the demo moves focus to Deny when the question appears.

Data it consumes: a tool part `{ type, toolCallId, state, input, output, errorText, approval }`; the seven part states (`input-streaming`, `input-available`, `approval-requested`, `approval-responded`, `output-available`, `output-error`, `output-denied`); the app's mapping from those to a status and a title; `addToolApprovalResponse({ id, approved })`.

Composed from: Trace, Code Block, Item, Button, Sheet, Dialog, Message. Dependencies: the Trace and Code Block components, a lucide terminal glyph in the examples, the AI SDK (`useChat`, tool parts, the approval helpers) in the examples only, and Sheet or Dialog in one example.

AI Elements equivalent: `Tool`, a Collapsible with a status Badge in its header, with `ToolHeader`, `ToolContent`, `ToolInput`, `ToolOutput`, `getStatusBadge` and `ToolPart`. `ToolInput` and `ToolOutput` render a small Code Block, and `ToolOutput` shows the error text on failure.

Unverified:

- The demo's exact focus-management code for the approval `Item`.
- The install command, which sits behind sign-in.

## 2. What Canvas has today

**No tool-call line.** The closest piece is Chat's private activity row: a message with `activity` is one muted line, the `author` then the `notice`, that expands onto its markdown `content` (`src/organisms/chat/chat.shared.tsx:99-104`, drawn at `src/organisms/chat/chat.shared.tsx:422-427`), and consecutive rows fold into one (`src/organisms/chat/chat.shared.tsx:432-445`). It has no status, no structured input or output, no height cap, and it cannot be used outside a thread. Phase 08 replaces it with `TraceLine`.

**Code display.** `CodeBlock` is public (`tools/api/manifest.ts:243`). Today it takes the text as `code` (`src/molecules/code-block/code-block.shared.tsx:170`), a header label as `filename` and a highlighted `language` whose list includes `json` (`src/molecules/code-block/code-block.shared.tsx:171-183`; the tokenizer's rules at `src/molecules/code-block/tokenize.ts:270`), the `compact` density (`src/molecules/code-block/code-block.shared.tsx:193`), `copy` and `wrap` (`src/molecules/code-block/code-block.shared.tsx:221-223`), and `unbadged`, which keeps the header bar and drops the language badge (`src/molecules/code-block/code-block.shared.tsx:241-248`). Its compact type is 12 on a 20.4 line (`src/molecules/code-block/code-block.styles.ts:63`). It is one look on every platform: the iOS and Android skins are the web skin object (`src/molecules/code-block/code-block.styles.ts:509-510`). It has no height cap, no follow, no ANSI and no error treatment today; phase 02 adds `maxLines`, `follows`, `streaming`, `ansi`, `error` and the string `children`.

**Overlays for a long output.** `Dialog` and `Drawer` are public (`tools/api/manifest.ts:323`, `tools/api/manifest.ts:334`) and become sheets on phones by their own rules. Nothing new is needed to show a whole file.

**Glyphs.** `wrench` (`src/atoms/icon/icon.glyphs.ts:2090`) and `terminal` (`src/atoms/icon/icon.glyphs.ts:1816`) exist. `IconName` is the union of glyph names (`src/atoms/icon/icon.glyphs.ts:2994`).

**Built-in words.** A kit component's own words are `<part>Label` props with English defaults (`confirmLabel` and `cancelLabel`, `src/molecules/alert-dialog/alert-dialog.shared.tsx:48-49`, defaults at `src/molecules/alert-dialog/alert-dialog.shared.tsx:133-134`).

**A component with no skin.** `Icon` is one shared component that every entry re-exports (`src/atoms/icon/icon.tsx:4`, `src/atoms/icon/icon.ios.tsx:4`, `src/atoms/icon/icon.android.tsx:4`). A shell may import directly a component whose builds do not differ by platform; only one that looks different per platform must arrive as a part (`test/design-rules-shells.test.ts:82`).

**Axes.** A first-match chain over a component's props is a registered subject with its resolver (`tools/axes/registry.ts:492` is `Feed.lead`; the resolver import at `tools/axes/registry.ts:76`), or it is listed with a reason in `tools/axes/not-axes.ts`.

**From phase 01 (not in the tree yet).** `TraceLine`: kinds by props (content makes it expandable, else `onPress` makes it a press line, else static), the status booleans `error`, `running`, `pending` and their inks, `detail`, `icon`, `mark`, the content panel whose children sit 8 apart, and the disclosure props. Its first API example is a tool line written by hand with a `CodeBlock` child.

**Missing.** A named component that takes a call's data (title, input, output) and draws the line and its blocks the same way everywhere: the same cap, the same labels, the same JSON formatting, the same "nothing to show means plain text" rule, and a `denied` state.

## 3. Conversion decisions

| shadcn | Canvas |
|---|---|
| `Trace` container | not part of this component. A `ToolCall` renders one line; several calls sit in a `Trace` (phase 01), where each becomes a list item |
| `TraceCollapsible`, `TraceCollapsibleTrigger`, `TraceCollapsibleContent` for a finished call | `TraceLine`'s expandable kind. `ToolCall` hands it content only when there is something to show, so the line is a disclosure exactly then |
| `TraceLine` `status` "running" | `running` |
| `TraceLine` `status` "error" | `error` |
| `TraceLine` with no status (done) | no status prop |
| `TraceIcon` tool icon | `icon?: IconName`, default `wrench`; `mark` for a connector's own logo |
| `TraceTitle` state in words | `title: string`, required and written by the app, state in its tense |
| `CodeBlock` `size="sm"` | `CodeBlock compact` |
| `CodeBlockContent` `max-h-64` | `CodeBlock maxLines={OUTPUT_LINES}`: 16 rem at the compact 20.4 line is twelve lines, phase 02's shared output cap. Fixed inside the component |
| `CodeBlockContent` `wrap` | `CodeBlock wrap` |
| `CodeBlock` `lineNumbers` (whole file in the sheet) | app-owned: the app's overlay holds its own `CodeBlock numbered` |
| `Item` approval question with Deny and Approve | not this component: `Confirmation` (phase 11) |
| State: running | `running`: the running title, busy state; plain text unless the app already passes `input` |
| State: waiting for approval | the app renders `Confirmation` instead of the line |
| State: approved and running | `running` |
| State: denied | `denied`: the receding ink, "Denied ..." in the title, plain text unless the app passes the refused `input` |
| State: done | no status; `output` makes the line a disclosure |
| State: failed | `error` with the failure text as `output`: the block takes `CodeBlock`'s `error` treatment and the `errorLabel` header |
| State: stalled | app-owned mapping to `error`; a client-run tool that is waiting is `pending` |
| Rule: disclosure only once there is output | the line is expandable only when `input`, `output` or `children` holds something; otherwise it is `TraceLine`'s static or press kind |
| Rule: the status mapping is the app's | kept: the component reads no part state. The docs page carries the mapping table as a recipe |
| Rule: capped output scrolls inside | `maxLines` (phase 02) |
| Rule: long output opens in a Sheet or Dialog from the line | `onPress` with no `input`, `output` or `children`: `TraceLine`'s press kind. The app opens its own `Dialog` or `Drawer` |
| Rule: short input in the title | the app writes it into `title` |
| Rule: full arguments in a second block above the output, as JSON | `input`: a non-string value is formatted as indented JSON and highlighted; the block sits above the output with the `inputLabel` header |
| Rule: a failed call can start open | `defaultOpen` |
| Rule: the error text is the output | `output` with `error` |
| Rule: approval flow, focus to Deny, focus after the answer | phase 11 |
| Rule: the `Item` gives way to the call's line | the app swaps `Confirmation` for `ToolCall` (section 9) |
| Rule: client-run tools are waiting, not failed | `pending` |
| Rule: streaming command output uses Terminal | `Terminal` (phase 26). `ToolCall` still passes `streaming` and `follows` to its output block while `running`, so partial output is handled |
| Keyboard: finished line is a button with `aria-expanded` | `TraceLine`'s expandable kind |
| Keyboard: the output block takes focus to scroll | `CodeBlock`'s capped region (phase 02) |
| Keyboard: running and denied are plain text | `TraceLine`'s static kind when nothing is given to show |
| Icons hidden; state in the words | `TraceLine` hides its glyph; `title` carries the state |
| Keyboard: Tab, Enter, Space | `TraceLine`'s keyboard map |
| Sheet traps focus, Escape closes | the kit `Dialog` or `Drawer` the app opens |
| Deny and Approve as native buttons, Deny first | phase 11 |
| Composed from Trace | phase 01's `TraceLine` |
| Composed from Code Block | the kit `CodeBlock` with phase 02's props |
| Composed from Item, Button | phase 11's `Confirmation` |
| Composed from Sheet, Dialog | app-owned, opened from `onPress` |
| Composed from Message | not imported: the line reaches a thread as a row's `body` (section 9) |
| Dependency: lucide terminal glyph | the kit's `wrench` by default, `terminal` by `icon` |
| Dependency: AI SDK tool parts and approval helpers | dropped: the app maps its data onto the props |
| Browser-only: CSS shimmer on the running title | `TraceLine`'s shared opacity loop (phase 01) |
| Browser-only: `max-h-64` scroll cap and wrap | `CodeBlock`'s `maxLines` and `wrap`, one implementation for the web, iOS and Android |
| Browser-only: Sheet and Dialog portals, focus trap, Escape | the kit overlays, which own their focus and their hardware-back behaviour |
| Browser-only: tab order and focus moved to Deny | phase 11 |
| Browser-only: `aria-expanded` button semantics | `TraceLine` sets `expanded` both as `aria-expanded` and as `accessibilityState` |
| Browser-only: CSS height animation | `TraceLine`'s reveal (phase 01, section 7): the reader's toggle eases with `LayoutAnimation` on iOS and Android and lands at once on the web and under Reduce Motion |
| Data: tool part `{ type, toolCallId, state, input, output, errorText, approval }` | `title` (from the type and the input), `input`, `output` (or `errorText` with `error`), the status booleans. `toolCallId` is the app's React `key`; `approval` is phase 11 |
| Data: the seven part states | the app's mapping onto `running`, `error`, `denied`, `pending` or none (table in section 6) |
| Data: `addToolApprovalResponse` | phase 11's callbacks |
| AI Elements `Tool` as a Collapsible | `ToolCall` as a `TraceLine` |
| AI Elements `ToolHeader`, `getStatusBadge` | dropped: no badge. The state is the title's tense and the line's ink |
| AI Elements `ToolContent`, `ToolInput`, `ToolOutput` | the `input` and `output` props and their two blocks |
| AI Elements `ToolPart` type | dropped: no SDK type in the kit |

**Name.** `ToolCall`, as DECISIONS section 2 lists it with its reason. One component, no parts.

**What the app passes and what the component formats.**

- `title` is the app's sentence. The verb belongs to the tool ("Ran", "Read", "Searched", "Fetched"), so the kit cannot write it, and DECISIONS section 3.10 puts the state in those words. It is required.
- `input` and `output` are the call's data as the app holds it. A string is shown as given. Any other value (an object, an array, a number, a boolean, `null`) is formatted by the component as indented JSON and highlighted as `json`. Formatting it in the kit keeps every tool line in an app, and across apps, reading the same way, and saves each call site a `JSON.stringify` and a guard. `undefined` and an empty string mean "nothing yet".
- The failure text is `output` with `error`. One prop holds what the call produced; `error` says how to read it. An app that has both partial output and a separate message joins them or puts the message in `children`.
- `children` is free content after the blocks, for a result that is not text: a `DataTable`, an `Image`, a nested `Trace`.

**States and precedence.** `error`, then `running`, then `denied`, then `pending`; none is done. The first three plus done are the states the pattern names. `denied` is this component's own word, because no word of the family's shared set (DECISIONS section 3.3) means "the reader refused it". `pending` is kept from the shared set for a call that waits (a client-run tool after the chat stopped, a queued call). `denied` sits above `pending` because it is final. The resolver is `statusOf(props)`.

**How `denied` looks.** `ToolCall` paints nothing, so it must use one of `TraceLine`'s inks. A denied call takes the receding ink (`TraceLine`'s `pending`): it did not run, and a reader scanning a trace should tell it from the "Ran" lines before reading the words. The word "Denied" still carries the state. shadcn leaves a denied line in the plain ink; section 12 records the difference.

**No `live`.** A reply can hold dozens of calls, and each one opening and folding as it runs would make the thread jump. The line stays folded unless the reader opens it or the app passes `defaultOpen` or `open`.

**No repaint.** The line is `TraceLine`'s and the blocks are `CodeBlock`'s (DECISIONS section 4.1). `ToolCall` has no styles module and reads no token.

## 4. Canvas API

```ts
import type { ReactNode } from "react";
import type { GestureResponderEvent } from "react-native";
import type { IconName } from "../../atoms/icon/icon.glyphs.js";
import type { LayoutStyle } from "../../style/index.js";

/** One tool call as a line that opens onto its input and output. FILL: it spans the parent it is given. */
export interface ToolCallProps {
  /** The call in words, with its state in the tense: "Running git status", "Ran git status", "Failed to run git status", "Denied rm -rf dist". */
  title: string;
  /** A short trailing value: a duration, an exit code, a result count. It never shrinks. */
  detail?: string | number;
  /** The tool's glyph. @default "wrench" */
  icon?: IconName;
  /** A leading mark the app owns (a connector's logo). Wins over `icon`. */
  mark?: ReactNode;

  /** The call is in progress: the title takes the running treatment and an output block follows its end. */
  running?: boolean;
  /** The call failed: the line takes the destructive ink and `output` is drawn as failed output. */
  error?: boolean;
  /** The reader refused the call, so it never ran: the line recedes. */
  denied?: boolean;
  /** The call has not started, or waits on something outside the reply: the line recedes. */
  pending?: boolean;

  /**
   * The call's arguments. A string is shown as given; any other value is shown as indented
   * JSON. Shown above the output under `inputLabel`.
   */
  input?: unknown;
  /**
   * What the call returned, or with `error` the failure text. A string is shown as given;
   * any other value is shown as indented JSON.
   */
  output?: unknown;
  /** The output carries terminal colour codes: draw the colours instead of the codes. */
  ansi?: boolean;
  /** Content after the blocks, for a result that is not text: a table, an image, a nested `Trace`. */
  children?: ReactNode;

  /** The header of the input block. @default "Input" */
  inputLabel?: string;
  /** The header of the output block. @default "Output" */
  outputLabel?: string;
  /** The header of the output block when `error` is set. @default "Error" */
  errorLabel?: string;

  /**
   * Press handler for a call with nothing to open in place: the line becomes a press
   * target, for a long result the app shows in its own `Dialog` or `Drawer`.
   */
  onPress?: (event: GestureResponderEvent) => void;

  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. @default false */
  defaultOpen?: boolean;
  /** Called with the reader's choice when they open or fold the line. */
  onOpenChange?: (open: boolean) => void;
  /** An interactive line that ignores input and is skipped by Tab. */
  disabled?: boolean;

  /** Replaces the composed accessible name (the title, then the detail). */
  accessibilityLabel?: string;
  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width. */
  style?: LayoutStyle;
}
```

**Axes.**

- Status: `error`, then `running`, then `denied`, then `pending`; none is done. Resolved by `statusOf(props)` and registered as `ToolCall.status`.
- Kind is not an axis: it is what the call was given. Any of `input`, `output` or `children` holding something makes the line expandable. Otherwise `onPress` makes it a press line. Otherwise it is plain text. Content together with `onPress` is a conflict: the line is expandable and a development warning names the ignored handler (`TraceLine`'s own rule).
- `ansi` and `disabled` are orthogonal booleans.

**State.** `open` controlled, `defaultOpen` uncontrolled, `onOpenChange(open)` in both. The component keeps no other state.

**Sizing.** FILL, through `TraceLine`'s root; the blocks are FILL inside the content panel. No measure axis.

**Examples.**

```tsx
<Trace label="Agent steps">
  <ToolCall icon="terminal" running title="Running pnpm build" />
  <ToolCall icon="terminal" title="Ran git status --short" detail="0.4s" output={stdout} />
  <ToolCall icon="search" title="Searched the docs for sizing" detail="12 results"
    input={{ query: "sizing", limit: 12 }} output={results} />
  <ToolCall icon="terminal" error defaultOpen title="Failed to run pnpm lint" detail="exit 1" ansi output={stderr} />
  <ToolCall icon="terminal" denied title="Denied rm -rf dist" />
</Trace>
```

```tsx
<ToolCall icon="fileText" title="Read src/style/tokens.ts" detail="912 lines" onPress={() => setFile("src/style/tokens.ts")} />
<Dialog open={file != null} onOpenChange={(next) => { if (!next) setFile(null); }} title={file ?? ""}>
  <CodeBlock numbered copy language="ts">{source}</CodeBlock>
</Dialog>
```

```tsx
<ToolCall mark={<Image source={connectorLogo} width={16} height={16} alt="" />} title="Fetched 3 issues">
  <DataTable compact columns={["Issue", "State"]} rows={issueRows} />
</ToolCall>
```

## 5. Anatomy and look

**Rendered geometry update, 2026-12-06.** The live shadcn Tool preview takes precedence over the original metric estimates below. One result by itself uses a headerless compact frame with normal code ink, including on a failed call. The failure title carries the destructive ink. Supplying a label opts into header chrome and copy. An input/output pair uses both labelled headers.

| Part | Measured on the reference |
|---|---|
| Trigger | 20 px high, 14/20 title, 16 px leading mark and chevron, 8 px from mark to title, 4 px to chevron |
| Trace list | 8 px between steps |
| Output | 24 px below the trigger, 10 px corner, 1 px edge, 10 px body padding, 12/19.5 code |
| Single-line frame | 41.5 px high on desktop and phone |
| Output cap on Canvas | 254 px from the shared twelve-line cap |

**Anatomy parts.** `ToolCall` registers none of its own and opens no `AnatomyScope`, so a docs `AnatomyProvider` numbers the parts of the `TraceLine` it renders: `Line`, `Leading`, `Title`, `Detail`, `Indicator`, `Content` (phase 01, section 5). The blocks sit inside the line's content scope and register nothing.

**Metrics.** The line's are `TraceLine`'s and the blocks' are `CodeBlock`'s; this component's source holds no number: the line cap is phase 02's `OUTPUT_LINES`, imported by path.

| Part | What `ToolCall` gives it |
|---|---|
| Leading | `mark`, else `icon`, default `wrench` (`src/atoms/icon/icon.glyphs.ts:2090`), 16 px, inked by the status |
| Title | `title`, 14/20, one line with an ellipsis. Running `foreground` with the shared loop; done `muted-foreground`; error the destructive text ink; denied and pending `subtle-foreground` |
| Detail | `detail`, mono 12, tabular, never shrinks |
| Indicator | `TraceLine`'s 12 px chevron: down for a disclosure, right for a press line, none for plain text |
| Content | the input block, the output block, then `children`, 8 apart (the panel's own gap), behind the 2 px start rule |
| Input block | `CodeBlock compact wrap copy unbadged maxLines={OUTPUT_LINES}` with `filename={inputLabel}`; `language="json"` when the value was formatted |
| Output block | the same, with `filename` the `outputLabel` or, with `error`, the `errorLabel`; `error` on a failed call; `ansi` when asked; `streaming` and `follows` while `running` |

The cap is twelve lines, phase 02's `OUTPUT_LINES`: shadcn's 16 rem is 256 px, the compact code line is 20.4 px (`src/molecules/code-block/code-block.styles.ts:63`), and phase 02 computes the viewport as the line count times the line height plus twice the body inset (8 compact, `src/molecules/code-block/code-block.styles.ts:114`), 260.8 px here. `unbadged` keeps each header to its label and the copy control (`src/molecules/code-block/code-block.shared.tsx:241-248`).

**Skins.** None. The component has no styles module; all three entries re-export the one shared component, as `Icon`'s do (`src/atoms/icon/icon.tsx:4`). `TraceLine` and `CodeBlock` are each one build on every platform (`src/molecules/code-block/code-block.styles.ts:509-510`), so there is nothing to register in `docs/src/core/platform-skins.ts`.

**Materials.** The line is ink in content and paints no pane in solid or glass (DECISIONS section 8). Each block is `CodeBlock`'s own surface with its own material. Manifest role: `inherited`.

**Parity.** The hand-off draws no tool-call line and has no `K.def` for one. The component is declared in `tools/v4/repository-components.ts` and its detail spec is derived from that declaration (section 8).

## 6. Behaviour

**What it renders.** One `TraceLine` with `title`, `detail`, `icon`, `mark`, `onPress`, the disclosure props, `disabled`, `accessibilityLabel`, `testID` and `style` passed through, and:

| `statusOf(props)` | `TraceLine` gets |
|---|---|
| `error` | `error` |
| `running` | `running` |
| `denied` | `pending` |
| `pending` | `pending` |
| done | no status |

Its children are, in order, the input block when `hasValue(input)`, the output block when `hasValue(output)`, and `children`. When all three are empty it passes no children, so `TraceLine`'s kind rule makes the line a press line (with `onPress`) or plain text.

**Values** (`tool-call.logic.ts`, pure):

- `hasValue(value)`: false for `undefined` and for an empty string; true otherwise, `null`, `0` and `false` included, since each is a real result.
- `formatToolValue(value)`: returns `{ text, json }`. A string returns itself with `json: false`. Anything else returns `JSON.stringify(value, null, 2)` with `json: true`. When that throws (a cycle, a BigInt) or returns nothing (a function), the text is `String(value)` and `json` is false.
- The cap: the shell imports `OUTPUT_LINES` from `src/style/output-lines.ts` (phase 02) and defines no number of its own.

Formatting runs in a `useMemo` on the value, so a large result is not stringified on every render of a streaming thread.

**The app's mapping** (documented on the page, not coded in the kit):

| Tool part state | Props |
|---|---|
| `input-streaming`, `input-available`, the chat streaming | `running`, title "Running ..." |
| `input-streaming`, `input-available`, the chat stopped | `error`, title "Failed to run ..."; for a client-run tool `pending`, title "Waiting to run ..." |
| `approval-requested` | render `Confirmation` (phase 11) instead |
| `approval-responded`, approved | `running` |
| `approval-responded`, refused; `output-denied` | `denied`, title "Denied ..." |
| `output-available` | no status, title "Ran ...", `output` |
| `output-error` | `error`, title "Failed to run ...", `output={part.errorText}` |

**Streaming.** While `running`, an output block receives `streaming` and `follows`, so partial output keeps its end in view inside the cap and the copy control waits for the whole text (phase 02). The title change from "Running" to "Ran" is a prop change on the same mounted line; give each call a stable `key` (its call id) so the reader's open state survives the change.

**Disclosure.** Uncontrolled and closed by default; `defaultOpen` for a failure the reader should see; `open` and `onOpenChange` to control it. Content mounts at the first open and then stays mounted (phase 01), so a long result is not formatted or laid out until the reader asks for it, and its scroll position survives a fold.

**Press line.** With `onPress` and nothing to show, Enter, Space, a click or a tap calls the handler with the event. The app opens its overlay; the overlay returns focus to the line when it closes, which is the kit overlays' own behaviour. On a phone the overlay is the sheet the kit already presents.

**Keyboard.**

| Key | Effect |
|---|---|
| Tab, Shift+Tab | Moves to the next or previous line that does something, then into an open line's blocks: each header's copy control, and a capped block that overflows |
| Enter, Space | Opens or folds a disclosure line; presses a press line |
| Arrow keys | Scroll a focused capped block |

**Roles and names.** The line's name is `title`, then `detail` after a comma; `accessibilityLabel` replaces it. `running` sets the busy state. `error`, `denied` and `pending` have no accessibility state on a button or on text and rest on the title's words. Each block's header label is text read before its code, so a screen reader moving through the panel hears "Input" and "Output" (or "Error") first; phase 02 gives the capped region no name of its own. No live region: a call that finishes is not announced. In `Chat` nothing is announced when a row arrives, as today (phase 08, section 6: the thread is a `list`); in an app's own `MessageScroller` without `list` the log announces the reply that follows.

**Pointer and touch.** `TraceLine`'s hover ink and touch floors; `CodeBlock`'s own copy control and scroll.

## 7. Motion

Nothing of its own. A running title pulses on `TraceLine`'s one shared loop (`TRACE_RUNNING` in `src/molecules/trace/trace.motion.ts`, the file phase 01 creates) and holds still under Reduce Motion. An output block that follows its end scrolls through phase 02's follow rule, which jumps without animation. The panel's reveal is `TraceLine`'s (phase 01, section 7): the reader's toggle eases with `LayoutAnimation` on iOS and Android and lands at once on the web; under Reduce Motion it lands at once everywhere.

This phase changes no tunable file, so it adds no tuning-harness evidence row.

## 8. Work breakdown

Follow `briefs/kit-conventions.md` section 14.2; the steps below name what is specific to this phase.

1. **Size baseline** (DECISIONS section 10). Run `bun run build` and `bun run check-size` before any change and note the three whole-kit gzip figures against `JS_MAX_GZIP` (`scripts/check-size.ts:153`).
2. **Logic.** Create `src/molecules/tool-call/tool-call.logic.ts`: `hasValue` and `formatToolValue` as section 6 defines them. Pure, no React Native import.
3. **Shell.** Create `src/molecules/tool-call/tool-call.shared.tsx`: `ToolCallProps` with the JSDoc of section 4; `statusOf(p)` as an exported first-match chain (`error`, `running`, `denied`, `pending`); and `export function ToolCall(props: ToolCallProps)` with a JSDoc summary on the declaration (`tools/api/README.md:58-62`). Import `OUTPUT_LINES` by path from `../../style/output-lines.js` (phase 02's module) and pass it as each block's `maxLines`. Import `TraceLine` from `../trace/trace.js` and `CodeBlock` from `../code-block/code-block.js`; both are one build on every platform, so direct imports pass the shell rule (`test/design-rules-shells.test.ts:82`). Decide "is there anything to show" from destructured locals and `hasValue`, not from a chain on the props object, so the resolver scan reads only `statusOf` as an axis. No `View`, no token.
4. **Entries.** Create `tool-call.tsx`, `tool-call.ios.tsx` and `tool-call.android.tsx` in the same directory. Each is `export { ToolCall } from "./tool-call.shared.js";` and `export type { ToolCallProps } from "./tool-call.shared.js";`, the form of `src/atoms/icon/icon.tsx:4-5`.
5. **Barrel.** Add `export * from "./tool-call/tool-call.js";` to `src/molecules/index.ts`, in alphabetical place after the `stats` line (`src/molecules/index.ts:18`) and before the `trace` line phase 01 adds.
6. **Page.** Create `src/molecules/tool-call/tool-call.md` (`briefs/kit-conventions.md` section 10.1, examples per `.agents/skills/canvas-example-style`, no style passed anywhere).
   - Intro: one tool call as a line whose title says what happened and which opens onto its input and output.
   - `## Usage`: a finished call with `output` and `defaultOpen`, because the detail page's playground and anatomy start from the first example.
   - `## Variants`, one fence each: `### States` (running, done, error open, denied, pending, in one `Trace`); `### Input and output` (an object `input` and an array `output`); `### Terminal colours` (`ansi`); `### Running with partial output` (a `Ticker`, the helper at `docs/src/core/live-state.tsx:184` used as `src/atoms/progress/progress.md:79` uses it, feeding a growing string); `### Open in a dialog` (the press line and a kit `Dialog`); `### Other results` (a `DataTable` child); `### Your own labels` (`inputLabel`, `outputLabel`, `errorLabel`); `### Disabled` (one finished call, `<ToolCall disabled icon="terminal" title="Ran pnpm test" detail="3.4s" output={"…"} />`, which step 12's state recipe names).
   - `## Do & Don't`: the state in the title's tense against colour alone; `input` as the object against a hand-built JSON string; a long file through the press line against a thousand lines inline; the failure text as `output` with `error` against the failure typed into the title alone. (Approval questions are not on this page: their component lands in phase 11, after this one.)
   - A prose section, "Mapping your tool state", with the table of section 6.
   - No example names a mobile platform (design-language rule 9).
7. **Docs registration.** `docs/src/core/data/components.ts`: add `{ slug: "tool-call", name: "ToolCall", category: "Molecules", stageAlign: "start" }` directly after phase 09's `reasoning` row and before the `flow-editor` row (`docs/src/core/data/components.ts:11`). `docs/src/data/nav.config.json`: add `{ "slug": "tool-call", "label": "ToolCall", "icon": "wrench" }` to the "Surfaces & data" group (`docs/src/data/nav.config.json:402`) after the `reasoning` entry. `docs/src/core/live-scope.ts`: add `ToolCall` to the import and to the scope object (the form of `docs/src/core/live-scope.ts:37` and `docs/src/core/live-scope.ts:209`).
8. **Repository filing.** In `tools/v4/repository-components.ts`, inside `REPOSITORY_COMPONENTS` (`tools/v4/repository-components.ts:42`), directly after phase 09's `reasoning` entry and before the `"flow-editor"` entry, add:

   ```ts
   "tool-call": {
     section: "Surfaces & data",
     after: "reasoning",
     props: "ToolCallProps",
     tier: "molecule",
     spec: {
       k: "title=Ran git status --short;detail=0.4s;icon:wrench|terminal|search|globe|fileText=terminal;@Status:-|running|error|denied|pending;output=On branch main. Nothing to commit.;ansi?;defaultOpen?1;disabled?",
       st: "-|hover|focus|disabled",
       an: ["Line", "Leading", "Title", "Detail", "Indicator", "Content"],
       kb: "trace",
       w: "fill",
     },
   },
   ```

   `icon` is an enum knob and not the `^=` slot knob, because the prop takes a glyph name (`tools/v4/derive-detail-specs.ts:175`, `tools/v4/derive-detail-specs.ts:177`). `kb: "trace"` reuses the keyboard table phase 01 declares: a spec only names a key (`tools/v4/derive-detail-specs.ts:277-278`) and the derivation fails only when no table has it (`tools/v4/derive-detail-specs.ts:308`). No `REPOSITORY_KEYBOARD` row is added.
9. **The card.** In the `c-agent-trace` entry of `REPOSITORY_CARDS`, append `"tool-call"` to `links` and `"ToolCall"` to `groupNames`. In `AgentTraceCard` in `docs/src/sections/data.tsx`, add `ToolCall` to the kit import (`docs/src/sections/data.tsx:54`) and replace the one failed line, `<TraceLine error icon="terminal" title="Failed to run pnpm lint" detail="1 error" />`, with `<ToolCall error icon="terminal" title="Failed to run pnpm lint" detail="1 error" ansi output={TRACE_LINT_ERROR} />`, with `TRACE_LINT_ERROR` a three-line lint report carrying its ANSI colour codes (so `ansi` has something to draw), added to `docs/src/sections/data.data.ts`. The three stepped lines stay `TraceLine`, because they show `live`, which `ToolCall` does not take.
10. **Generators.** `bun run v4:specs`, then `bun tools/v4/derive-showcase.ts`, then `bun run docs:gen`.
11. **Platform references and public API.** Add to `PLATFORM-REFERENCES.md`, beside the `reasoning` row: `| tool-call | Shared | Built | (none: iOS has no control for an agent's tool call; a row that opens onto output is composed from a disclosure and a text view) | (none: Material 3 has no tool-call component; a step is composed from a list item and a progress indicator) | [tool-call (Web)](https://www.shadcn.io/ui/tool) (shadcn.io Tool: one line per call whose title says running, ran, failed or denied, opening onto its output in a code block) |`. `tools/api/manifest.ts`, in the `// src/molecules` block in alphabetical place, after `StatsProps` (`tools/api/manifest.ts:281`) and before the `Trace` entries phase 01 adds: `ToolCall: { kind: "component", docs: "components/tool-call" }` and `ToolCallProps: { kind: "type", docs: "components/tool-call" }`. `bun run check:api --write-snapshot`, then `bun run check:api`.
12. **Materials, interactions, audit, axes.**
    - `tools/materials/manifest.ts`, in the form of the `Divider` entry (`tools/materials/manifest.ts:25`): `{"name": "ToolCall", "tier": "molecules", "family": "tool-call", "docsRoute": "components/tool-call", "roles": ["inherited"], "target": "I one TraceLine; the input and output CodeBlocks own their content-layer material.", "unpaintedVariants": "No pane, wash or rim on the line in any status; the running title animates opacity only.", "verification": ["inherited-composition", "semantic-state"]}`. `bun run check:materials`.
    - `tools/interactions/registry.ts`: add `"tool-call"` to `inventory` (`tools/interactions/registry.ts:3`) and two `evidence` rows in the form of `tools/interactions/registry.ts:17`, both `components: ["tool-call"]`, `layer: "unit-web"`, `file: "test/tool-call.test.tsx"`, whose `test` strings are the literal titles of active tests (`tools/interactions/check.ts:13-17`): `{ id: "tool-call-disclosure", test: "a call with input or output opens onto its blocks and a call with nothing to show is plain text" }` and `{ id: "tool-call-press", test: "a call with only a press handler is a press line that reports the press" }`. `bun run check:interactions`.
    - `e2e/support/state-recipes.ts`: `"tool-call": { disabled: disabled("disabled", byRole("button", /^Ran pnpm test/)) }`, in the form of `collapsible`'s disabled recipe (`e2e/support/state-recipes.ts:2315-2321`). The component hands `disabled` to another kit component, which the audit reads as a disabled state of its own (`tools/audit/interaction-signals.ts:36-46`), so a `static` entry is not allowed. Hover, focus and press are `TraceLine`'s controls; if `bun test ./tools/audit/state-recipes.test.ts` asks for more, add the recipe its message names. The shell reads no `useHover`, so the pinned list at `tools/audit/state-recipes.test.ts:152` does not change.
    - `tools/audit/plan-specifics.ts`, in the molecules block, in the form of the `code-block` row, which is `native: "shared"` (`tools/audit/plan-specifics.ts:240`): `{ slug: "tool-call", families: ["data-display"], native: "shared", specifics: ["one TraceLine per call with the state in the title's tense", "status precedence error, running, denied, pending; denied and pending recede", "a disclosure only when input, output or children hold something; else a press line or plain text", "non-string input and output are formatted as indented JSON", "blocks are compact, wrapped and capped at twelve lines; a running output follows its end"] }`.
    - `tools/axes/registry.ts`: add `import { statusOf as toolCallStatusOf } from "../../src/molecules/tool-call/tool-call.shared.tsx";` beside the `leadOf` import (`tools/axes/registry.ts:76`) and `subject({ id: "ToolCall.status", components: ["ToolCall"], pages: ["tool-call"], resolver: "src/molecules/tool-call/tool-call.shared.tsx#statusOf", members: ["error", "running", "denied", "pending"], resolve: toolCallStatusOf })`, in the form of `Feed.lead` (`tools/axes/registry.ts:492`). If the resolver scan reports `formatToolValue`, list it in `tools/axes/not-axes.ts` under `src/molecules/tool-call/tool-call.logic.ts#formatToolValue` with the reason "A value's own type, not a choice between props." `bun run axes:record`.
13. **Tests.** Section 10.
14. **Generated references.** `bun run agent-docs:gen`.
15. **Size.** Build and measure again; report the delta of the three whole-kit figures. Raise `JS_MAX_GZIP` in the same commit, in the file's before-and-after comment form, only if the kit crosses it.
16. **Changeset.** Create `.changeset/tool-call.md`, `"@nannier/canvas": minor`: "Add `ToolCall`: one tool call as a line whose title says what happened, with `running`, `error`, `denied` and `pending` states, that opens onto the call's input and output in capped code blocks. Objects are formatted as JSON, a failed call shows its error text, and a call with only `onPress` is a press line for a result the app opens in its own overlay. Built on `TraceLine` and `CodeBlock`. Minor justification: one new public component (`ToolCall`) with its type (`ToolCallProps`). Chat is unchanged."
17. **Verify** (section 10) and end the report with the Preview block for `components/tool-call`.

No row in `tools/tokens/shape-roles.ts` or `tools/tokens/type-roles.ts` (no corner and no text style of its own), no three-up registration, no harness route and no tuning source.

## 9. Chat integration

A call is a row's `body` (phase 08's slot on `ChatMessageData`, rendered under `content`, outside any bubble, in a stretching column):

```tsx
const rows: ChatMessageData[] = [
  { id: "t1-intro", role: "assistant", content: "I'll check the working tree first." },
  { id: call.id, role: "assistant", content: "",
    body: <ToolCall icon="terminal" running={call.running} error={call.failed}
            title={call.title} detail={call.duration} input={call.input} output={call.output} /> },
  { id: "t1-answer", role: "assistant", content: answer, streaming: replying },
];
```

- Order inside a turn is the order of rows (DECISIONS section 4.7): text, a call, more text.
- A run of calls is better as one row whose `body` is a `Trace` of `ToolCall` lines, so they read as one list to a screen reader and sit 4 apart instead of a row gap apart (14 in the default layout, 20 in `assistant`, 12 in the terminal layout; phase 08, section 5).
- The row's `id` is the call's id, so the line stays mounted from "Running" to "Ran" and keeps the reader's open state.
- A call that waits for the reader is a `Confirmation` in the same row; when the answer is sent the app swaps the `body` for the `ToolCall` line (phase 11).
- Chat reads nothing from the part and passes it nothing.

Nothing in Chat changes in this phase.

## 10. Tests and verification

**`test/tool-call.test.tsx`** (a new file this phase creates; web entry, inside `ThemeProvider`, state read through `aria-*`):

- Kinds, titled exactly "a call with input or output opens onto its blocks and a call with nothing to show is plain text": with `output` the line is a button with `aria-expanded="false"`, and opening it shows a block headed "Output"; with `input` and `output` the "Input" block comes first; with neither there is no button and no tab stop.
- Press line, titled exactly "a call with only a press handler is a press line that reports the press": a button without `aria-expanded` that calls `onPress` with the event on click, Enter and Space. With `output` as well, the line is a disclosure and a development warning names `onPress`.
- Status: `error running denied pending` together resolve to error; `running denied` to running; `denied pending` to denied. Only a resolved `running` sets `aria-busy`. `denied` and `pending` give the same line ink.
- Error: with `error` the output block is headed "Error" and carries `CodeBlock`'s error treatment; the three label props replace the three words.
- Running: an output block receives `streaming` and `follows` while `running` and neither after.
- Empty values: `undefined` and `""` show no block; `0`, `false` and `null` do.
- Disclosure: `defaultOpen`, controlled `open`, `onOpenChange`, `disabled`.
- Lazy content: no block is in the tree before the first open.
- In a `Trace` the line is a list item; `mark` wins over `icon`; the default glyph is `wrench`.
- Materials: under `<ThemeProvider glass>` the line holds no material node of its own.

**`test/tool-call-logic.test.ts`** (a new file this phase creates): `formatToolValue` returns a string untouched, an object as two-space JSON with `json: true`, `null` as "null", a cyclic object and a BigInt through `String` with `json: false`; `hasValue` for each empty and non-empty case; `statusOf` for every pair.

**Existing suites to extend.** `test/skins-smoke.test.tsx`: one row in the form of Collapsible's (`test/skins-smoke.test.tsx:216`): `{ name: "ToolCall", dir: "molecules/tool-call", file: "tool-call", props: { title: "Ran git status", detail: "0.4s", input: { short: true }, output: "clean", defaultOpen: true } }`. `test/anatomy-parts-data.test.tsx`: an open `ToolCall` registers `TraceLine`'s six parts and none of `CodeBlock`'s (the Collapsible case at `test/anatomy-parts-data.test.tsx:24-25` is the model).

**Focused commands.**

```bash
bun test ./test/tool-call.test.tsx ./test/tool-call-logic.test.ts ./test/trace.test.tsx
bun test ./test/skins-smoke.test.tsx ./test/anatomy-parts-data.test.tsx ./test/axes.test.ts
bun test ./test/design-rules-shells.test.ts ./test/design-rules-source.test.ts
bun test ./test/platform-references.test.ts ./test/native-roles.test.ts
bun test ./test/docs-showcase.test.ts ./test/docs-library.test.ts ./test/detail-presentation.test.ts ./test/detail-specs.test.ts ./test/docs-rooms.test.ts ./test/docs-navigation.test.ts ./test/docs-platform-content.test.ts
bun test ./tools/audit/state-recipes.test.ts ./tools/audit/checklists.test.ts ./tools/docgen/doc-structure.test.ts
bun run check:api && bun run check:materials && bun run check:interactions && bun run v4:specs:check
bun run check:docs-components
bun run --cwd docs check:skins && bun run --cwd docs check:nav
bun run typecheck && bun run --cwd docs typecheck
```

Once: `bun run docs:gen:check`, `bun run agent-docs:gen:check`, the build and `bun run check-size`.

**By eye.** `/components/tool-call` and the `c-agent-trace` card on the Data section page:

- Web, iOS, Android; light and dark; solid and glass; 390 and 1440 wide.
- The five states in one `Trace`: three inks plus the destructive one, and "Denied" beside "Ran" for whether the receding ink reads as "did not run".
- An open call with both blocks: the two headers, the 8 px rhythm, the start rule's length, and the blocks' width at 390.
- A sixty-line output: the cap at twelve lines, scrolling inside the block by wheel, touch and arrow keys, and the page not moving with it.
- The running example: partial output following its end, then the title changing to "Ran" without the panel closing.
- The dialog example on a phone width, where the overlay is the kit's sheet.
- Glass: the blocks' material behind their text while the line stays bare.
- A right-to-left run, and the largest system font size on iOS and Android.

## 11. Acceptance criteria

- [ ] `ToolCall` and `ToolCallProps` are exported from `@nannier/canvas`; nothing else is.
- [ ] The API has no string enum, no `style` restyle and no class hook; status resolves `error`, `running`, `denied`, `pending`, and `ToolCall.status` is in the axes registry.
- [ ] A call with nothing in `input`, `output` and `children` is plain text, or a press line with `onPress`; with any of them it is a disclosure.
- [ ] A string is shown as given; any other value is indented JSON highlighted as `json`; a value that cannot be serialised does not throw.
- [ ] Each block is compact, wrapped, copyable, labelled and capped at phase 02's `OUTPUT_LINES` (twelve lines), imported by path and not restated; a failed output takes the error treatment and the `errorLabel`.
- [ ] While `running` an output block follows its end and its copy control waits.
- [ ] `denied` and `pending` recede; every state is also in the title's words in every example.
- [ ] The component source holds no style and no token and renders exactly one `TraceLine`.
- [ ] One build on every platform; `PLATFORM-REFERENCES.md` has the `Shared` row; nothing is added to the platform skins registry.
- [ ] The line paints no material in solid or glass; no live region.
- [ ] `components/tool-call` renders with its playground, anatomy, states and the `trace` keyboard table; the `tool-call` entry sits after `reasoning` and before `flow-editor` in `REPOSITORY_COMPONENTS` and in `ENTRIES`; `c-agent-trace` links it.
- [ ] API, materials, interactions, state recipe, audit plan and axes entries exist and their checks pass.
- [ ] The focused commands of section 10 pass; the changeset is a minor naming only `@nannier/canvas`.

## 12. Risks and open questions

1. **`denied` recedes; shadcn leaves it plain.** **Decision:** the receding ink. A denied call did not run, and in a list of "Ran" lines the eye should find it without reading each title. The word still carries the state, so nothing depends on the ink. If the by-eye check finds it too close to a queued call, the fix is in the words ("Denied" against "Waiting to run"), not a new ink, because this component must not repaint a line.
2. **`pending` goes beyond the four states the pattern names.** **Decision:** keep it. The facts ask for a waiting client-run tool to read as waiting and not failed, the family's shared set already has the word (DECISIONS section 3.3), and leaving it out would send apps to `denied` or `running` for a call that is neither.
3. **`input` and `output` are typed `unknown`.** It is the honest type for a tool's arguments and result, and it means the kit formats them. **Decision:** keep `unknown` and format in the component. The alternative, `string` only, pushes a `JSON.stringify` and its failure cases to every call site and lets each app indent differently. Cost: a very large object is stringified in the UI thread; the `useMemo` and the lazy content (nothing is formatted before the first open) bound it, and an app with megabyte results should use the press line.
4. **The failure text shares `output`.** An SDK holds it in a separate field. **Decision:** one prop. Two props that are never shown together would need a precedence rule and a third label state; the docs mapping table shows `output={part.errorText}`.
5. **The cap is fixed at twelve lines.** **Decision:** no prop. One number keeps every tool line in a product the same height, and an app that needs more has `children` (its own `CodeBlock` with its own `maxLines`) or the press line. Revisit only if two real consumers ask. The same twelve lines are the agent output family's cap, which DECISIONS section 5 gives to phase 02 ("Output height cap"), so this phase defines no constant of its own: the cap is phase 02's `OUTPUT_LINES`.
6. **No `live`.** **Decision:** leave it out (section 3). It is additive: if a single long-running call wants to hold itself open, a later minor can pass `live` through to `TraceLine` with no break.
7. **Always-on behaviour to name** (DECISIONS section 3.4): the blocks are always `compact`, `wrap` and `copy`; a running output always follows its end. None has a prop, for the reason in item 5.
8. **A header on every block.** A lone output block would be lighter with no header. **Decision:** always label. The header is where the copy control sits, its label is read before the code, and it keeps a call with input and one without from looking like two different components.
9. **The default glyph.** shadcn's examples use a terminal because their tool runs commands. **Decision:** `wrench` as the default, since most tools are not shells, and `icon="terminal"` in the command examples. Phase 11 uses the same default so the glyph carries over when a question becomes a line.
10. **State recipes for a component that owns no control.** The audit reads `disabled` handed to `TraceLine` as this component's disabled state; whether it also asks for focus and press recipes on a control another directory owns was not run. **Decision:** land the disabled recipe, run the recipe test, add what its message names.
11. **Text knobs for `output`.** The repository spec passes a one-line string through an `output` text knob; the knob text holds no `;`, `|` or `=`. If the playground cannot pass it (the prop is not a string type), drop the knob and let the playground start from the Usage example.
