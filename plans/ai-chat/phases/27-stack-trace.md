# Phase 27: Stack Trace → `StackTrace`

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/stack-trace |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/stack-trace.md` |
| Kind | New kit component |
| Canvas exports | `StackTrace`, types `StackTraceProps`, `StackFrame`. Kit-internal, not public: `isFrameworkFrame`, `frameTitle`, `frameLabel`, `stackTitle` |
| Tier and directory | molecule, `src/molecules/stack-trace/` |
| Docs page | `components/stack-trace`, new |
| Depends on | 01 (`Trace` and `TraceLine`: the failed line, the frame links with their `href`, `external` and `onPress` handling, and the framework fold line; and `isolate` from `src/style/isolate.ts` for the frame titles); 02 (`CodeBlock`'s `error`, `maxLines`, `copyValue` and its focusable horizontal scroller for the framework frames, and `OUTPUT_LINES`, the shared output cap in `src/style/output-lines.ts`); 26 (the page's Do and Don't sets this component against a `Terminal`) |
| Unblocks | none |
| Size | M: one composed component with a frame data type, the own and framework split, link guidance for editor schemes, the docs page and its link from the `c-agent-output` card |
| New capability needed | none |

## 1. What the shadcn component does

**When to use it.** Use `StackTrace` when a tool call threw and the result is an error with call frames: a `TypeError` in a server action, a failed database seed. Use `Terminal` (phase 26) when a command printed its error to the console and ended with an exit code. Use `TestResults` (phase 28) when the failures are tests a runner reported. Use `ToolCall` (phase 10) for a tool call that failed without a stack, where the error is one message among its input and output.

Stack Trace shows a failed tool call as one error-coloured line, "Failed: TypeError: …", that opens onto the full error and its call frames. Frames from the app's own code come first, as links to the file and line; framework frames fold under a line of their own.

**Parts.** shadcn.io ships no file for it. The page composes a `TraceCollapsible` whose `TraceLine` has `status="error"`, a circle-x `TraceIcon` and a `TraceTitle` of "Failed:" and the stack's first line. The content is a muted mono block holding the full error in the destructive ink and an ordered list of frames. In its demos each own frame is a link titled with the function name and file (or the file and line alone for an anonymous function), and a second button line ("4 framework frames") opens a scrollable list of the raw framework lines.

**States.**

- The error status, always.
- Closed or open: open by default when the failure is why the reply stopped; a recovered failure can start closed.
- Framework frames folded or open, under their own line.
- Frame kinds: an own frame with a link; a frame with no function name, shown as file and line; a frame with no file ("at new Promise (<anonymous>)"), folded raw with the framework frames.

**Behaviour rules.**

- The app splits the stack text on new lines and trims it: the first line is the error, each other line a frame. Owner: the app.
- Frames are keyed by position, because recursion repeats a line.
- A demo regex extracts the function, file and line; a frame with no file does not match and folds with the framework group.
- A frame is framework when its path is in `node_modules`, starts with `node:` (the top demo only), or has no file.
- Own frames are listed first as links; framework frames fold under "N framework frames". The Usage example instead keeps one list and mutes the `node_modules` lines.
- The title truncates on a narrow screen, so the content repeats the full error.
- Framework frames start closed. Owner: the component.
- A frame's link is the app's: `vscode://file/<absolute path>:line:column` opens VS Code; an ES module frame's `file://` scheme is stripped; a repository link drops the project root and adds the line in the host's style.
- The AI SDK sends a generic "An error occurred" unless the server passes `onError`; send `error.stack` only in development and the message alone in production.
- Copy buttons and actions go next to the trigger, never inside it.
- The open state of the failed line is the component's unless the app controls it.

**Keyboard and accessibility.** The failed line is a button with an expanded state, named by its whole title even when the title is visually truncated. Own frames are links with a focus ring; framework frames sit behind a second button, and their list takes focus so the keyboard can scroll long lines. Icons are hidden; red is visual only, so the title starts with "Failed". The error and the framework frames are set left to right so their order holds on a right-to-left page. Tab goes to the failed line, then each own frame, then the framework line, then its list when open; Enter or Space toggles a line; Enter follows a frame's link; Left and Right scroll the framework list.

**Data.** A raw stack string; the AI SDK tool part in `output-error` with `errorText`; a parsed frame with an optional function name, a file, a line and a column; and the framework count in a label.

**Unverified**

- The exact parsing regex is not shown on the page.
- The framework list's markup and any animation are visible only in the demos.
- The Trace prop details were not fetched from this page.

## 2. What Canvas has today

**Pieces phases 01 and 02 add** (neither has landed):

- Phase 01's `TraceLine` takes `error`, `icon`, `title`, `detail`, `children`, `href`, `external`, `onPress`, `open`, `defaultOpen`, `onOpenChange`, `disabled`, `accessibilityLabel`. A line with `href` is a link ending in `chevronRight`, or in `arrowUpRight` with `external`, whose name then ends "opens in the browser"; with `href` and `onPress` the handler runs first and may prevent the default (`plans/ai-chat/phases/01-trace.md`, section 6; DECISIONS 3.11). `Trace` is a named list. Phase 01 also creates the kit-internal `src/style/isolate.ts`, whose `isolate(text)` wraps text in U+2066 and U+2069.
- Phase 02's `CodeBlock` takes `error` (the error edge and base ink), `maxLines`, `copyValue`, and pins its code surface left to right (`plans/ai-chat/phases/02-code-block.md`, section 6).
- Phase 02 creates `OUTPUT_LINES` in `src/style/output-lines.ts`.

**CodeBlock today.**

- An unwrapped block scrolls long lines sideways and never truncates them (`src/molecules/code-block/code-block.shared.tsx:58-59`); an overflowing unwrapped block is a keyboard tab stop scrolled by the arrow keys (`src/molecules/code-block/code-block.shared.tsx:222`), through a horizontal `ScrollView` carrying the scroll focus props (`src/molecules/code-block/code-block.shared.tsx:943-950`).
- The plain variant with no `language` renders monochrome (`src/molecules/code-block/code-block.shared.tsx:59-60`).

**Links.** `Button` opens an `external` link with `Linking.openURL` and prevents the anchor (`src/atoms/button/button.shared.tsx:331`). React Native Web's `Linking.openURL` calls `window.open` with a `_blank` target and `noopener` (`node_modules/react-native-web/dist/exports/Linking/index.js:76-99`). The landed `TraceLine` uses a real external anchor on the web. Only native external activation calls `Linking.openURL`.

**Glyphs.** `circleX` (`src/atoms/icon/icon.glyphs.ts:430`), `fileCode` (`src/atoms/icon/icon.glyphs.ts:714`), `layers` (`src/atoms/icon/icon.glyphs.ts:1041`), and the link indicators `chevronRight` (`src/atoms/icon/icon.glyphs.ts:364`) and `arrowUpRight` (`src/atoms/icon/icon.glyphs.ts:88`).

**Missing.** No component shows an error with its frames. Nothing splits own frames from framework frames, folds the latter, or names a typed frame. No export named `StackTrace` or `StackFrame` exists (`tools/api/manifest.ts` lists neither).

## 3. Conversion decisions

**Parts and props**

| shadcn.io | Canvas |
|---|---|
| (no exports of its own) | one component, `StackTrace`, composing `TraceLine`, `Trace` and `CodeBlock` |
| `Trace` | the app's `Trace` around the line; a second `Trace` inside the content for the frames |
| `TraceCollapsible`, `TraceCollapsibleTrigger` | the outer `TraceLine`, always expandable |
| `TraceLine` `status="error"` | always `error`; no status prop |
| `TraceLine` `defaultOpen` | `defaultOpen` |
| `TraceIcon` circle-x | the kit `circleX` glyph |
| `TraceTitle` "Failed: <first line>" | composed from `message`, or `title` |
| `TraceCollapsibleContent` | the line's content: the message block, then the frames |
| Content block (muted mono, error line in destructive, list of frames) | `CodeBlock error compact wrap` holding the full `message`, then a `Trace` named by `framesLabel` ("Stack frames") |
| Frame link (function and file, or file and line) | a `TraceLine` per own frame: `fileCode` glyph, title from `frameTitle`, `href`, `external`, `onPress` from the frame |
| Frame `href="#app/lib/billing.ts:42"` placeholder | `StackFrame.href`, the app's editor or repository URL |
| Framework frames fold ("4 framework frames") | a `TraceLine` with the `layers` glyph, titled by `formatFrameworkFrames`, opening onto a `CodeBlock compact` of the raw lines |
| `className` on every part | dropped: no styling escape hatch |

**States**

| shadcn.io | Canvas |
|---|---|
| Error status, always | `error` on the outer line, always |
| Open or closed; open when the failure stopped the reply | `open`, `defaultOpen` (default closed), `onOpenChange` |
| (none) | `disabled`: the failed line ignores the reader's toggle and is skipped by Tab, keeping its current state |
| Framework frames folded or open | the fold line's own disclosure, starting closed, held by the component |
| Own frame with a link | a link line |
| Own frame without a link | a static line with the same title |
| Frame with no function name | `frameTitle` shows the location alone |
| Frame with no file | framework by rule, folded raw |

**Behaviour, keyboard and accessibility**

| shadcn.io rule | Canvas |
|---|---|
| The app splits the stack into an error and frames | the same: `message` and `frames` are the app's (section 12) |
| Frames keyed by position | the same: keys are indexes |
| A regex extracts function, file, line | the app's, writing `name`, `file`, `line`, `column` |
| Framework when `node_modules`, `node:` or no file | `isFrameworkFrame`: `frame.framework` when given, else no `file`, a `file` containing `node_modules/`, or a `file` starting with `node:` |
| Own frames first as links; framework folded | the same order |
| Usage example's single muted list | dropped: one layout, the folded one |
| Title truncates; content repeats the full error | the message block always holds the full `message` |
| Framework frames start closed | the same |
| Editor and repository link schemes | `StackFrame.href` and `external`; section 6 says which to use where |
| Send stacks in development only | docs guidance on the page; the component draws what it is given |
| Copy next to the trigger, not inside | `copy` puts `CodeBlock`'s copy control in the message block inside the content |
| Failed line is a button named by its whole title | `TraceLine`'s expandable kind; the name is the untruncated title |
| Own frames are links with a focus ring | link `TraceLine`s on the kit `Pressable` |
| Framework list takes focus to scroll | the unwrapped `CodeBlock`'s horizontal scroller is a tab stop while it overflows |
| Icons hidden; title starts with "Failed" | the same |
| Error and framework frames left to right | `CodeBlock` pins its code surface; an own frame's title is wrapped in a left-to-right isolate |
| Tab order, Enter, Space, Left, Right | section 6 |

**Browser-only mechanisms**

| shadcn.io | Canvas |
|---|---|
| Anchor links, editor URL schemes included | `TraceLine` links: a real anchor on the web, `Linking.openURL` for native `external`, the app's `onPress` anywhere |
| Native scroll container with tab focus and arrow scrolling | `CodeBlock`'s horizontal `ScrollView` with its scroll focus props |
| Text-overflow truncation of the title | `TraceLine`'s one-line title with an ellipsis |
| Button and anchor tab order and focus rings | the kit `Pressable` inside `TraceLine` |
| `dir="ltr"` on code text | `CodeBlock`'s left-to-right code surface; U+2066 and U+2069 around a frame title |
| CSS shimmer and colour classes | no shimmer (never running); the destructive ink from `TraceLine` and `CodeBlock error` |

**Composed from**

| shadcn.io | Canvas |
|---|---|
| Trace | `TraceLine` and `Trace` |
| Code Block (outputs of surrounding calls) | `CodeBlock`, for the message and the framework lines; surrounding calls are the app's other lines |
| Collapsible | `TraceLine`'s disclosure, not the kit `Collapsible` (phase 01, section 3) |
| Alert (related) | not composed: an `Alert` is a page-level message, not a step in a reply |
| Terminal, Test Results (related) | phases 26 and 28; section 1 says when to use which |
| File Tree, Sources (related) | not composed; their own phases |
| Message, Bubble, Message Scroller | not composed: the line reaches a thread through phase 08's `body` row (section 9) |

**Dependencies and data**

| shadcn.io | Canvas |
|---|---|
| Base UI Collapsible via Trace | `TraceLine` |
| lucide-react `CircleXIcon` | the kit `circleX` glyph |
| AI SDK `toUIMessageStreamResponse` `onError` (server) | docs guidance only |
| Editor URL schemes such as `vscode://` | `StackFrame.href` (section 6, links) |
| Raw stack string | the app splits it into `message` and `frames` |
| Tool part in `output-error` with `errorText` | `message` is `errorText`'s first line and any message lines; frames come from the rest |
| Parsed frame (function, file, line, column) | `StackFrame` `name`, `file`, `line`, `column` |
| Framework count label | `formatFrameworkFrames(count)` |

**AI Elements equivalent.** Its `StackTrace` took a raw `trace` string with `onFilePathClick`. Canvas takes typed frames, each carrying its own link or press handler (DECISIONS 3.12: an item carries its own handler), so no `onFilePathClick(path)` callback is needed. Its header, error type and message parts become the title and the message block; its copy button is `copy`; its actions are dropped (an app places actions beside the line, not inside it).

**Names.** `StackTrace` is fixed by DECISIONS section 2. `StackFrame` is a plain domain noun for the companion type, as DECISIONS 3.12 allows (`Step` for `Steps`), and reads better than `StackTraceItem` because a frame is the word every runtime uses. `message` is the `Error` property's name. `formatFrameworkFrames` follows the kit's function-valued word prop, `formatValue` on charts (`src/charts/chart/chart.shared.tsx:118`), because the words depend on a count; phase 28 uses the same `format…` form.

**One component, typed data.** A frame has a fixed shape, so frames are a typed array (DECISIONS 3.2), and the component lays out the own frames, the fold and the message. No skin: it composes `TraceLine`, `Trace` and `CodeBlock`, each one build on every platform, imported directly by the shell (`src/molecules/card/card.shared.tsx:11` is the precedent).

**State.** The app owns `message`, `frames`, every frame's link and handler, `title` and the words (`formatFrameworkFrames`, `framesLabel`). The component owns the outer line's open state when uncontrolled and the fold line's open state always.

## 4. Canvas API

```ts
import type { GestureResponderEvent } from "react-native";
import type { LayoutStyle } from "../../style/index.js";

/** One call frame of a stack, parsed by the app. */
export interface StackFrame {
  /** The frame's raw line, shown when the frame is folded with the framework frames. */
  text: string;
  /** The function name; absent for an anonymous function. */
  name?: string;
  /** The file path as the stack printed it. A frame with no file is a framework frame. */
  file?: string;
  /** The 1-based line. */
  line?: number;
  /** The 1-based column. */
  column?: number;
  /**
   * Fold this frame with the framework frames. When absent, a frame is framework when it
   * has no `file`, or its `file` is in `node_modules/` or starts with `node:`.
   */
  framework?: boolean;
  /** Where the frame links: an editor URL or a repository URL. Own frames only. */
  href?: string;
  /** With `href`: open outside the app on every platform. */
  external?: boolean;
  /** Press handler; with `href` it runs first and may prevent the default. Own frames only. */
  onPress?: (event: GestureResponderEvent) => void;
  /** Replaces the frame line's composed accessible name. */
  accessibilityLabel?: string;
}

/** A tool call that threw, as one failed line that opens onto the error and its frames. FILL. */
export interface StackTraceProps {
  /**
   * The error: its first line ("TypeError: Cannot read properties of undefined") and any
   * further message lines, without the frames. Shown in full inside the line.
   */
  message: string;
  /** The call frames, innermost first, as the stack printed them. */
  frames?: readonly StackFrame[];

  /** Replaces the composed title, "Failed: " and the message's first line. */
  title?: string;
  /** A short trailing value: the duration, or the tool's name. */
  detail?: string | number;
  /** Words for the fold line. @default (n) => n === 1 ? "1 framework frame" : `${n} framework frames` */
  formatFrameworkFrames?: (count: number) => string;
  /** Names the list of frames inside the open line for assistive technology. @default "Stack frames" */
  framesLabel?: string;

  /** Show the copy control on the message block. */
  copy?: boolean;
  /** The exact text the copy control writes. @default the message, then each frame's text */
  copyValue?: string;
  /** Called with the copied text when the copy control is pressed. */
  onCopy?: (text: string, event: GestureResponderEvent) => void;

  /** Controlled open state of the failed line. */
  open?: boolean;
  /** Initial open state when uncontrolled; pass it when the failure is why the reply stopped. @default false */
  defaultOpen?: boolean;
  /** Called with the reader's choice when they open or fold the failed line. */
  onOpenChange?: (open: boolean) => void;
  /** The line cannot be opened or closed; it keeps its current state. */
  disabled?: boolean;

  /** Replaces the failed line's composed accessible name (title and detail). */
  accessibilityLabel?: string;
  /** E2E hook forwarded to the line's root. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width. */
  style?: LayoutStyle;
}
```

**Axes.** None. The outer line is always `error`; there is no running or pending stack. A frame's kind (link, press, static) is `TraceLine`'s rule (phase 01, section 4), read from the frame's `href` and `onPress`. Framework membership is a data rule, `isFrameworkFrame(frame)`, written as one `??` expression so it is not a resolver chain.

**Composed words.**

- Title: `title`, else "Failed: " and the first line of `message`, trimmed.
- Own frame title (`frameTitle`): "<name> (<location>)" with a name, else "<location>", where the location is `file`, then `:line`, then `:column`, each only when present. The whole title is wrapped in U+2066 and U+2069 by phase 01's `isolate` so it reads left to right in a right-to-left app.
- Own frame name (`frameLabel`): the frame's `accessibilityLabel`, else "<name>, <file>, line <line>" with the missing parts left out, then ", opens in the browser" when `external`. Passed as the frame line's `accessibilityLabel`, so the isolates never reach a screen reader.
- Fold line: `formatFrameworkFrames(count)`.
- Frames list name: `framesLabel`, else "Stack frames". It is the `<part>Label` of a list inside the component (`briefs/authoring-rules.md` section 1, item 3), so an app can localise it as it localises the other words.

**State.** The failed line: `open` controlled, `defaultOpen` uncontrolled, `onOpenChange(open)` in both, `disabled` forwarded to its root `TraceLine` (phase 01). The fold line: uncontrolled, starting closed, not exposed.

**Sizing.** FILL at the root (the `TraceLine`); the message block, the frames' `Trace` and the framework block are FILL inside the content. `style` is `LayoutStyle`. No measure axis.

**Examples.**

```tsx
<StackTrace
  defaultOpen
  detail="seed_database"
  message="TypeError: Cannot read properties of undefined (reading 'email')"
  frames={[
    { text: "at seedUsers (prisma/seed.ts:27:34)", name: "seedUsers", file: "prisma/seed.ts", line: 27, column: 34, href: "vscode://file/Users/ada/shop/prisma/seed.ts:27:34" },
    { text: "at main (prisma/seed.ts:61:3)", name: "main", file: "prisma/seed.ts", line: 61, column: 3, href: "vscode://file/Users/ada/shop/prisma/seed.ts:61:3" },
    { text: "at Module._compile (node:internal/modules/cjs/loader:1554:14)", file: "node:internal/modules/cjs/loader", line: 1554, column: 14 },
    { text: "at new Promise (<anonymous>)" },
  ]}
/>
```

```tsx
<StackTrace
  message={error.message}
  frames={frames.map((f) => ({ ...f, href: repoUrl(f), external: true }))}
  copy
/>
```

```tsx
<Trace label="Agent steps">
  <TraceLine icon="search" title="Read prisma/schema.prisma" />
  <StackTrace message={failure.message} frames={failure.frames} formatFrameworkFrames={(n) => t("frameworkFrames", { count: n })} />
</Trace>
```

## 5. Anatomy and look

**Anatomy parts.** None of its own: the outer `TraceLine`'s `Line`, `Leading`, `Title`, `Detail`, `Indicator`, `Content` (phase 01, section 5). The nested lines register in their own scopes.

**Layout of the content**, in the panel phase 01 draws (start rule, children 8 apart):

| Part | Metric | Source |
|---|---|---|
| Leading | `circleX`, 16 px, in the destructive ink | `src/atoms/icon/icon.glyphs.ts:430`; phase 01 |
| Message block | `CodeBlock error compact wrap`, monochrome, `maxLines={OUTPUT_LINES}` | phase 02 |
| Frames list | `Trace` named by `framesLabel` ("Stack frames"): the own frames, then the fold line | phase 01 |
| Own frame | `TraceLine` with `fileCode`, the done ink (`muted-foreground`), the link indicator | `src/atoms/icon/icon.glyphs.ts:714`; phase 01 |
| Fold line | `TraceLine` with `layers`, the done ink, the rotating chevron | `src/atoms/icon/icon.glyphs.ts:1041`; phase 01 |
| Framework block | `CodeBlock compact wrap={false}`, explicitly overriding the enclosing trace’s soft-wrap default so lines scroll sideways, `maxLines={OUTPUT_LINES}` | `src/molecules/code-block/code-block.shared.tsx:58-59` |

Own frames take the done ink, not the destructive one: the failure belongs to the outer line, and a list of red links would read as many failures. shadcn.io gives own frames the foreground ink and framework lines the muted one; in Canvas the framework lines sit in a code block, whose plain monochrome ink already reads as secondary to the frame lines.

**Skins.** None. No `.styles.ts`; the three entries re-export the shared module, as Icon's do (`src/atoms/icon/icon.ios.tsx:4`). It sets no text style and no corner of its own, so `tools/tokens/type-roles.ts` and `tools/tokens/shape-roles.ts` take no entry. One look on every platform under design-language rule 4: neither iOS nor Material 3 has a control for an error's frames.

**Materials.** Ink in content; no pane of its own in solid or glass (DECISIONS section 8). The two code blocks carry their own material. Manifest role `inherited`.

**Parity.** No `K.def`; declared in `tools/v4/repository-components.ts` (section 8).

## 6. Behaviour

**Rendering.**

1. The outer line is always expandable (its content always has the message block).
2. Own frames are `frames` without the framework ones, in their order; framework frames keep their order inside the fold.
3. With no framework frames there is no fold line; with no own frames the frames list holds only the fold line; with no frames at all there is no frames list.
4. Keys are indexes into `frames`.

**Links.**

- A frame line is `TraceLine`'s link kind: `href` is a real anchor on the web; `external` supplies a real anchor with `target="_blank"` and `rel="noopener noreferrer"` on the web and calls `Linking.openURL` on native and adds "opens in the browser" to the name; `onPress` runs first and may call `preventDefault()` to route inside the app (DECISIONS 3.11).
- An editor URL (`vscode://file/…`) is an `href` without `external`. On the web the anchor hands it to the operating system, which opens the editor without a new tab. With `external`, the browser would follow a new-tab anchor, which can leave an empty tab behind (`node_modules/react-native-web/dist/exports/Linking/index.js:76-99`). On iOS and Android an editor URL has no handler; phase 01 warns in development for an internal `href` with no `onPress` there.
- A repository URL (`https://…#L42`) takes `external`.
- A frame with neither is a static line.

**Disclosure.** The failed line follows `open`, `defaultOpen`, `onOpenChange` and `disabled` through `TraceLine`; a disabled failed line ignores the reader's toggle and is skipped by Tab. The fold line starts closed and toggles on its own; its content mounts at its first open and stays mounted (phase 01), so folding the outer line keeps the fold's state.

**Copy.** With `copy`, the message block shows `CodeBlock`'s copy control. Its payload is `copyValue`, else `message`, a new line, and every frame's `text` joined by new lines, in the stack's own order: the full stack as the runtime printed it, which is what a reader pastes into an issue.

**Keyboard.**

| Key | Where | Effect |
|---|---|---|
| Tab, Shift+Tab | the line | the failed line unless `disabled`; when open, the copy control, the message block while it overflows, each own frame that links or presses, the fold line, and when open the framework block's horizontal scroller while it overflows |
| Enter, Space | the failed line, the fold line | opens or folds it |
| Enter | an own frame | follows its link or presses it |
| Left, Right | the focused framework block | the platform scrolls it sideways |

**Focus.** Phase 01's rule moves focus to a line's row when it folds while its content holds focus, for both the outer line and the fold line.

**Roles and names.** The failed line is a button with `expanded`, named by its full title and `detail`. The frames list is a named list (`framesLabel`, "Stack frames"); each frame line is a list item, a link or text, named by `frameLabel`. The fold line is a button with `expanded`, named by its words. `error` adds no accessibility state (DECISIONS 3.10); the title starts with "Failed". No live region.

**Direction.** The title follows the app. The message block and the framework block are pinned left to right by `CodeBlock`. Each own frame's title is isolated left to right.

**Pointer and touch.** Every line's hover ink and touch floors are `TraceLine`'s. No overlay.

## 7. Motion

Nothing new animates. The chevrons turn and the panels reveal through phase 01's machinery, under Reduce Motion they land at once, and the line never runs, so the running loop never plays here. No table of numbers is added and there is no tuning-harness obligation.

## 8. Work breakdown

Follow `briefs/kit-conventions.md` section 14.2; the steps below name what is specific to this phase.

1. **Logic.** Create `src/molecules/stack-trace/stack-trace.logic.ts`: `isFrameworkFrame(frame)`, `frameLocation(frame)`, `frameTitle(frame)` (which wraps the title with `isolate`, imported from `../../style/isolate.js`, phase 01's module), `frameLabel(frame)`, `stackTitle(message, title)`, `frameworkWords(count)` (the default), `stackCopy(message, frames)`. Pure, no React Native import.
2. **Shell.** Create `src/molecules/stack-trace/stack-trace.shared.tsx`: `StackFrame` and `StackTraceProps` with the JSDoc of section 4 and the function component `StackTrace` with its JSDoc summary on the function (`src/atoms/image/image.shared.tsx:115-119` is the form). It imports `Trace` and `TraceLine` from `../trace/trace.js`, `CodeBlock` from `../code-block/code-block.js` and `OUTPUT_LINES` from `../../style/output-lines.js` (phase 02's module). It renders:

   ```tsx
   <TraceLine error icon="circleX" title={stackTitle(message, title)} detail={detail}
     open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange} disabled={disabled}
     accessibilityLabel={accessibilityLabel} testID={testID} style={style}>
     <CodeBlock error compact wrap maxLines={OUTPUT_LINES} code={message}
       copy={copy} copyValue={copyValue ?? stackCopy(message, frames)} onCopy={onCopy} />
     {frames.length > 0 ? (
       <Trace label={framesLabel ?? "Stack frames"}>
         {own.map(({ frame, index }) => (
           <TraceLine key={index} icon="fileCode" title={frameTitle(frame)}
             href={frame.href} external={frame.external} onPress={frame.onPress}
             accessibilityLabel={frameLabel(frame)} />
         ))}
         {framework.length > 0 ? (
           <TraceLine icon="layers" title={(formatFrameworkFrames ?? frameworkWords)(framework.length)}>
             <CodeBlock compact wrap={false} maxLines={OUTPUT_LINES} code={framework.map((f) => f.text).join("\n")} />
           </TraceLine>
         ) : null}
       </Trace>
     ) : null}
   </TraceLine>
   ```

   `frames` defaults to an empty array; `own` and `framework` are its two halves from `isFrameworkFrame`, each entry keeping its index. `open` is passed only when it is defined, so an uncontrolled line stays uncontrolled.
3. **Entries.** Create `stack-trace.tsx`, `stack-trace.ios.tsx`, `stack-trace.android.tsx`, each re-exporting `StackTrace` and the two types from `./stack-trace.shared.js`, with Icon's one-line comment (`src/atoms/icon/icon.ios.tsx:1-4`).
4. **Barrel.** Add `export * from "./stack-trace/stack-trace.js";` to `src/molecules/index.ts` in alphabetical place.
5. **Page.** Create `src/molecules/stack-trace/stack-trace.md` (`briefs/kit-conventions.md` section 10.1).
   - Intro: what it is, the when-to-use paragraph of section 1 less its `TestResults` sentence (phase 28 lands later and adds that comparison on its own page), and a note that a stack belongs in a development build only (send the message alone in production).
   - Usage: the first example of section 4 (`defaultOpen` and `detail`, so the playground and anatomy start open with all six parts).
   - Variants, one fence each: "Editor links" (`href` without `external`), "Repository links" (`external`), "Framework frames only" (no own frames), "Anonymous frames" (a frame with no `name`), "Copy", "Custom words" (`title` and `formatFrameworkFrames`), "Disabled" (`<StackTrace disabled message="TypeError: x is undefined" frames={[{ text: "at f (a.ts:1:1)", name: "f", file: "a.ts", line: 1, column: 1 }]} />`, which the state recipe of step 13 names).
   - A prose paragraph after Usage on splitting a stack string: first line and message lines to `message`, each "at" line to a frame, and the framework rule.
   - Do and Don't: own frames as links against a single muted list; `StackTrace` for a thrown error against a `Terminal` with the stack pasted as output; the default "Failed: …" title against a title that drops the word "Failed".
   - No example names a mobile platform. Examples pass no style.
6. **Docs registration.**
   - `docs/src/core/data/components.ts`: `{ slug: "stack-trace", name: "StackTrace", category: "Molecules", stageAlign: "start" }` directly after the `terminal` row, before `flow-editor` (`docs/src/core/data/components.ts:11` today).
   - `docs/src/data/nav.config.json`: `{ "slug": "stack-trace", "label": "StackTrace", "icon": "circle-x" }` directly after the `terminal` entry of "Surfaces & data" (the icon name maps to the `circleX` glyph through `docs/src/data/nav.ts:9-11`).
   - `docs/src/core/live-scope.ts`: `StackTrace` in the kit import (`docs/src/core/live-scope.ts:3-141`) and in `LIVE_SCOPE` (`docs/src/core/live-scope.ts:159`).
7. **Repository filing.** In `tools/v4/repository-components.ts`, after `terminal` and before `flow-editor`:

   ```ts
   "stack-trace": {
     section: "Surfaces & data",
     after: "terminal",
     props: "StackTraceProps",
     tier: "molecule",
     spec: {
       k: "message=TypeError: Cannot read properties of undefined (reading 'email');detail=seed_database;defaultOpen?1;copy?;disabled?",
       st: "-|hover|focus|disabled",
       an: ["Line", "Leading", "Title", "Detail", "Indicator", "Content"],
       kb: "stack-trace",
       w: "fill",
     },
   },
   ```

   And in `REPOSITORY_KEYBOARD`, directly after phase 26's `terminal` row and before the `"flow-editor"` row (`kb: "stack-trace"` is a key of its own):

   ```ts
   "stack-trace": [
     ["Tab · Shift+Tab", "Moves to the failed line, then into its error, each of the app's frames, and the framework frames line"],
     ["Enter · Space", "Opens or folds the failed line or the framework frames"],
     ["Enter", "Follows a frame's link"],
     ["← →", "Scrolls the focused framework frames sideways"],
   ],
   ```

   The message knob is plain text: the knob reader takes a token with `=` and no `:` before it as text (`tools/v4/derive-detail-specs.ts:167-180`), so the colon inside the value is safe. Then `bun run v4:specs`.
8. **The card.** Join `c-agent-output`: append `"stack-trace"` to its `links` and `"StackTrace"` to its `groupNames` in `tools/v4/repository-components.ts`. StackTrace joins by its link and name only; the scene and caption in `docs/src/sections/data.tsx` do not change, because the scene already shows a failed lint `Terminal`, and a second failure surface in one run would make the card a gallery (DECISIONS section 9). Then `bun tools/v4/derive-showcase.ts`.
9. **Generate.** `bun run docs:gen`.
10. **Platform references.** Add after the `terminal` row in `PLATFORM-REFERENCES.md`: `| stack-trace | Shared | Built | (none: iOS has no stack trace or error detail control; crash and error views are app compositions of text in a scroll view) | (none: Material 3 has no stack trace component; an error's detail is composed from text and list items) | [stack-trace (Web)](https://www.shadcn.io/ui/stack-trace) (shadcn.io Stack Trace: a failed tool call as one error line that opens on the error, the app's frames as links and the framework frames folded) |`. No three-up registration: nothing is injected, so `docs/src/core/platform-skins.ts` is unchanged.
11. **Public API.** `tools/api/manifest.ts`: `StackTrace` as `{ kind: "component", docs: "components/stack-trace" }`, `StackTraceProps` and `StackFrame` as `{ kind: "type", docs: "components/stack-trace" }` (the form at `tools/api/manifest.ts:243-245`), in the molecules group after `StackedListProps` (`tools/api/manifest.ts:278`), where they sort. `bun run check:api --write-snapshot`, then `bun run check:api`.
12. **Materials.** `tools/materials/manifest.ts`, in the Divider form (`tools/materials/manifest.ts:25`): `{"name": "StackTrace", "tier": "molecules", "family": "stack-trace", "docsRoute": "components/stack-trace", "roles": ["inherited"], "target": "I a failed line's ink and its frame lines; the error and framework blocks are CodeBlocks, which own their material.", "unpaintedVariants": "No pane, wash or rim of its own; lines are ink and blocks are their parts'.", "verification": ["inherited-composition", "semantic-state"]}`. `bun run check:materials`.
13. **Interactions.** `tools/interactions/registry.ts`: `"stack-trace"` in `inventory` and `{ id: "stack-trace-frames", components: ["stack-trace"], layer: "unit-web", file: "test/stack-trace.test.tsx", test: "a stack trace lists the app's frames as links first and folds the framework frames under their own line" }`. `e2e/support/state-recipes.ts`: `"stack-trace": { disabled: disabled("disabled", byRole("button", /^Failed: TypeError: x is undefined/)) }`, on the Disabled variant of step 5, in the form of `collapsible`'s disabled recipe (`e2e/support/state-recipes.ts:2320`). The shell hands `disabled` to its kit `TraceLine`, which is a disabled signal (`tools/audit/interaction-signals.ts:36-46`), so the entry cannot be `static`; this recipe answers it. No hover, focus or press recipe: the lines are the `TraceLine`'s controls and the blocks the `CodeBlock`'s, whose own recipes capture those states. The shell reads no `useHover`, so the `useHover` list at `tools/audit/state-recipes.test.ts:152` is unchanged. `bun run check:interactions`, `bun test ./tools/audit/state-recipes.test.ts`.
14. **Audit plan.** `tools/audit/plan-specifics.ts` (form at `tools/audit/plan-specifics.ts:240`): `{ slug: "stack-trace", families: ["data-display"], native: "shared", specifics: ["the title starts with Failed and the content repeats the full error", "the app's frames first as links, framework frames folded and starting closed", "editor and repository links through the trace line's link handling", "error and frames read left to right in a right-to-left app"] }`.
15. **Axes.** None: no status or style axis. If `bun test ./test/axes.test.ts` reports a resolver site in the new logic file, list it in `tools/axes/not-axes.ts` with the reason "frame data, not props" in the form of the tokenizer entry there.
16. **Smoke and anatomy suites.** `test/skins-smoke.test.tsx`: `{ name: "StackTrace", dir: "molecules/stack-trace", file: "stack-trace", props: { message: "TypeError: x is undefined", frames: [{ text: "at f (a.ts:1:1)", name: "f", file: "a.ts", line: 1, column: 1 }] } }` (the CodeBlock row's form, `test/skins-smoke.test.tsx:213`). `test/anatomy-parts-data.test.tsx`: a `StackTrace` with `defaultOpen` and `detail` registers the six line parts (`test/anatomy-parts-data.test.tsx:28-29` is the form).
17. **Tests.** Section 10.
18. **Generated references.** `bun run agent-docs:gen`.
19. **Size.** Measure against `JS_MAX_GZIP` (`scripts/check-size.ts:153`); raise it with figures only if crossed.
20. **Changeset.** Create `.changeset/stack-trace.md`, `"@nannier/canvas": minor`: "Add StackTrace, a new public molecule: a tool call that threw, as one failed trace line that opens on the full error, the app's own frames as links (editor or repository URLs) and the framework frames folded under a line of their own. Minor justification: a new public component (StackTrace) with its types (StackTraceProps, StackFrame)."
21. **Verify** (section 10) and commit with the repository's author identity.

## 9. Chat integration

Nothing in Chat changes in this phase. A failure reaches a thread as phase 08's `body` row holding a `Trace`:

```tsx
{ id: "seed-failed", role: "assistant", content: "", body: (
  <Trace label="Agent steps">
    <StackTrace defaultOpen message={failure.message} frames={failure.frames} detail="seed_database" />
  </Trace>
) }
```

`defaultOpen` there because the failure is why the reply stopped. The app builds `message` and `frames` from the tool part's `errorText` in development and shows a `TraceLine error` with the message alone in production, as the docs page says.

## 10. Tests and verification

**`test/stack-trace.test.tsx`** (web entry inside `ThemeProvider`):

- Titled exactly "a stack trace lists the app's frames as links first and folds the framework frames under their own line": with two own frames and three framework frames, the open line shows two links in order, then a button "3 framework frames" with `aria-expanded="false"`; opening it shows the three raw lines.
- The title is "Failed: " and the message's first line; `title` replaces it; the message block holds the whole message.
- `isFrameworkFrame`: `framework` wins both ways; no file, `node_modules/` and `node:` are framework; others are own.
- A web frame with `external` has a safe new-tab anchor, delegates activation to the browser once, and its name ends "opens in the browser"; a frame with `onPress` and `href` calls the handler with the event; a frame with neither is not a tab stop.
- An own frame's visible title is wrapped in the isolate pair; its accessible name is not.
- `formatFrameworkFrames` replaces the words and receives the count; the default is singular for one. The frames list is named "Stack frames", and `framesLabel` replaces it.
- No fold line without framework frames; no frames list without frames.
- Copy: the default payload is the message then the frame texts; `copyValue` wins.
- Controlled `open`, `defaultOpen` and `onOpenChange` on the failed line.
- A disabled line ignores a press and keeps `aria-disabled`; it has no tab stop.
- The tree under `<ThemeProvider glass>` adds no node of its own.

**`test/stack-trace-logic.test.ts`**: `frameLocation` with each part missing; `frameTitle` with and without a name; `frameLabel` with `external` and with an override; `stackTitle` trimming; `stackCopy`.

**Existing suites.** The skins-smoke row and the anatomy case of step 16.

**Focused commands.**

```bash
bun test ./test/stack-trace.test.tsx ./test/stack-trace-logic.test.ts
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

**By eye.** `/components/stack-trace`, and the `c-agent-output` card's chip linking it:

- Web, iOS, Android; light and dark; solid and glass; 390 and 1440 wide.
- A long first line truncating in the title while the message block shows it whole.
- The framework block scrolled sideways by touch, by trackpad and by the arrow keys.
- An editor link on desktop web opening the editor with no empty tab left behind; a repository link opening the browser on all three platforms.
- A right-to-left run: the title follows the app; the frame titles, the message and the framework lines read left to right.

The report ends with the Preview block for `components/stack-trace`.

## 11. Acceptance criteria

- [ ] `StackTrace`, `StackTraceProps` and `StackFrame` are exported from `@nannier/canvas`; the logic helpers are not.
- [ ] The line is always an error, titled "Failed: " and the first line, and opens onto the whole message.
- [ ] Own frames come first, in order, as link, press or static lines; framework frames fold under one line that starts closed.
- [ ] `framework` overrides the default rule; no file, `node_modules/` and `node:` are framework by default.
- [ ] Links follow DECISIONS 3.11 through `TraceLine`; the docs say to pass an editor URL without `external`.
- [ ] The message, the framework lines and each frame title read left to right in a right-to-left app; long framework lines scroll sideways and are reachable by keyboard.
- [ ] No string enum, no style restyle; data arrives as `StackFrame` objects.
- [ ] No material node of its own; one look on the web, iOS and Android; the `Shared` row is in `PLATFORM-REFERENCES.md`.
- [ ] `components/stack-trace` renders with its playground, anatomy, states and keyboard table; the `c-agent-output` card links it and its scene and caption are unchanged.
- [ ] `open`, `defaultOpen`, `onOpenChange` and `disabled` work on the failed line; a disabled line ignores the reader's toggle and is skipped by Tab.
- [ ] `stack-trace` is declared after `terminal` and before `flow-editor` in `REPOSITORY_COMPONENTS`, `REPOSITORY_KEYBOARD` and `ENTRIES`.
- [ ] API, materials, interactions, state recipes and audit plan registries have their entries and their checks pass.
- [ ] The focused commands pass; the changeset is a minor naming only `@nannier/canvas`.

## 12. Risks and open questions

1. **The output cap comes from phase 02.** DECISIONS section 5 gives the "Output height cap" to phase 02, which creates `OUTPUT_LINES` in `src/style/output-lines.ts`; this phase imports it rather than write a second 12, so its code depends on 01 and 02 alone, as DECISIONS section 2 lists. The header also names 26, because the page's Do and Don't renders a `Terminal`; the component source imports nothing from it. Recommended: add 26 to this phase's dependency cell in DECISIONS section 2.
2. **No stack parser in the kit.** shadcn.io leaves the split and the regex to the app, and stack formats differ by engine (V8, JavaScriptCore, Hermes, Firefox). Decided: the component takes typed frames (DECISIONS 3.2, 3.9) and the docs page describes the split. A kit `parseStack` helper would be a new public export to maintain against every engine; add it later only if apps ask for it.
3. **The default framework rule reads `file`.** shadcn.io's rule is the app's; Canvas applies it when `framework` is absent, because almost every app writes the same three tests. `framework: false` keeps a frame own; `framework: true` folds it. Accepted.
4. **Editor links.** An editor URL with `external` opens through `window.open` on the web and may leave an empty tab; on iOS and Android it has no handler, and `Button`'s pattern discards the rejected promise (`void Linking.openURL(href)`, `src/atoms/button/button.shared.tsx:331`), which phase 01 copies. Decided: the docs pass editor URLs without `external` (a plain anchor on the web), and repository URLs with it. Recommended for phase 01: catch the rejection in `TraceLine`'s external path so a missing handler is silent.
5. **Own frames take the done ink.** shadcn.io colours own frames in the foreground ink. Decided: the done ink of a trace line, because a frame line is a trace line and its links already stand out by their indicator; a frame line in a brighter ink than the failed line above it would invert the hierarchy.
6. **The fold line's state is not exposed.** An app cannot open the framework frames from outside. Decided: component-held, as shadcn.io's demo; nobody has asked for it and adding `frameworkOpen` later is backward compatible.
7. **The isolate around frame titles is unverified on devices,** as phase 01's isolate is (phase 01, section 12, item 12); the helper is phase 01's `isolate`, so a fix there reaches the frame titles too. The fallback is the same: `writingDirection: "ltr"` on that line's title, which would need a `TraceLine` capability; record which platform needed it.
8. **`formatFrameworkFrames` against `<part>Label`.** DECISIONS 3.5 names a built-in word `<part>Label`. These words take a count, so the prop is a function, and the kit's function-valued words are named `format…` (`src/charts/chart/chart.shared.tsx:118`). Decided: `formatFrameworkFrames`, matching phase 28's `formatSummary`, `formatSuite` and `formatTest`. Recommended change to DECISIONS 3.5: add "a word that depends on a count is a `format<Part>` function". A fixed word with no count keeps the `<part>Label` form: `framesLabel` names the frames list.
9. **No `running` state.** A tool that is still running has no stack. The app renders a `TraceLine running` and swaps in `StackTrace` when the call throws, so the line remounts and its open state starts fresh, which matches "open by default when the failure stopped the reply".
10. **Not verified.** Whether the anatomy figure finds the outer line's six parts through `StackTrace`; whether the axes test reports a site in the logic file. Each fails with a message that names the fix.
