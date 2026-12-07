# Phase 09: Reasoning → Reasoning

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/reasoning |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/reasoning.md` |
| Kind | New kit component |
| Canvas exports | `Reasoning`; type `ReasoningProps` |
| Tier and directory | `src/molecules/reasoning/` |
| Docs page | `components/reasoning`, new |
| Depends on | 01 (it renders one `TraceLine`, which owns the line, the content panel, the running treatment and the `live` rule). Its repository entry chains behind the `attachment` entry and it joins the `c-agent-trace` card, which is ordering and not a dependency. Section 9 uses the thread's `body` row, which this component does not import |
| Unblocks | none |
| Size | S: a thin shell over `TraceLine` with two built-in words; no skin, no parts and no motion of its own |
| New capability needed | none |

## 1. What the shadcn component does

Reasoning shows a model's thinking as one line in its reply. The line reads "Thinking" while the reasoning text streams in under it, then "Thought", and it folds shut when the answer starts so the answer is not pushed down the page. The reader can reopen it at any time. shadcn.io ships it as a pattern: a documented composition of its Trace parts with no installable file and no props of its own.

Parts:

- `Trace`: the wrapper list around the reasoning line or lines.
- `TraceCollapsible`: holds the open state. The app passes `open` (computed as the reader's choice, else "is it running") and `onOpenChange`.
- `TraceCollapsibleTrigger`: holds the line. It becomes a button once there is text.
- `TraceLine`: the line. Its `status` is `running` while a reasoning part streams.
- `TraceIcon`: a spinning loader while running, a check when done.
- `TraceTitle`: "Thinking" while running, "Thought" when done, optionally "Thought for 5s".
- `TraceDescription`: an optional duration after the title ("12s"). It never shrinks, so the title truncates first.
- `TraceCollapsibleContent`: the reasoning text, with its line breaks kept, or the same text through a markdown renderer.

States:

- Before any text: a plain line reading "Thinking". It takes no focus and shows no chevron.
- Streaming with text: running status, title "Thinking", content open.
- Done: title "Thought", optionally with a duration, folded shut.
- Reader opened or closed: the reader's explicit choice overrides the automatic open and fold.
- Closed with a duration: a finished line with the "Thought" title and "12s" after it.

Behaviour rules:

- Until the first reasoning text arrives the line is plain and not interactive. Once text exists it becomes a disclosure with the same line as its trigger. The app must keep the line's state in the component that renders it so the switch does not reset it. Owner: the app.
- The open state is the app's: a boolean that starts undefined; open is "the reader's choice, else running"; `onOpenChange` stores the reader's boolean. The line opens while streaming, folds when streaming ends, and the reader's choice wins once made. Owner: the app.
- Running is "the chat is streaming and this part is streaming". Checking both keeps the running treatment from sticking when a stream stops early. Owner: the app.
- Each reasoning block is its own part and a message can hold several, in arrival order among tool and text parts. The app renders each as its own line, or joins the text into one line. Owner: the app.
- The duration is not in the reasoning part. The server records the time at the start of reasoning and sends the seconds when it ends, in message metadata; the client shows it as the description or inside the title. Owner: the server and the app.
- The text is one string with newlines. Line breaks are kept; for markdown the app uses its answer renderer instead.
- Trace adds no live region, so streaming thinking is not announced.
- No line appears when the model streams no reasoning. Owner: the app.

Keyboard and accessibility:

- Once the thinking has text the line is a button with `aria-expanded`. Before that it is plain text and takes no focus.
- Tab moves to the line once it has text and onward; Shift+Tab moves back.
- Enter or Space opens and folds the reasoning.
- The shimmer, the height animation and the spinner stop under reduced motion.
- The words "Thinking" and "Thought" carry the state; the icons are hidden from assistive technology.
- Nothing is read aloud as the reasoning streams.

Data it consumes: a reasoning part `{ type, text, state }` with `state` "streaming" or "done"; message metadata `{ thoughtFor }` in seconds; the chat's own status; the stream part types `reasoning-start` and `reasoning-end`. The demo's line takes `{ text, running }`.

Composed from: Trace, Collapsible, Message, Bubble, Message Scroller, Button, and Spinner as a related part. Dependencies: the Trace component, two lucide glyphs (a check and a loader) in the examples, the AI SDK (`useChat`, reasoning parts, message metadata) in the examples only, and Streamdown only in the AI Elements migration prompt.

AI Elements equivalent: `Reasoning`, `ReasoningTrigger` and `ReasoningContent` with `isStreaming`, `open`, `defaultOpen`, `onOpenChange` and `duration` props and a `useReasoning` context; the trigger reads "Thinking" while streaming and then "Thought for N s"; the content keeps Streamdown.

Unverified:

- The internals of the demo's row component beyond the two-prop line snippet.
- The install command, which sits behind sign-in.
- The duration of the open and fold height animation, which the page does not state.

## 2. What Canvas has today

**No reasoning line.** `Chat` has two pieces of thinking text and neither is a reasoning part:

- A thread-level waiting row whose words are the `pendingLabel` prop (`src/organisms/chat/chat.shared.tsx:129`), defaulting to "Assistant is thinking…" (`src/organisms/chat/chat.shared.tsx:507`). It is drawn while the thread is pending and nothing streams (`src/organisms/chat/chat.shared.tsx:568`). It has no body and cannot be opened.
- A fixed "Responding…" under a streaming message (`src/organisms/chat/chat.shared.tsx:493`).

**The closest shape is Chat's activity row.** A message with `activity` is one muted line that expands onto its markdown `content` (`src/organisms/chat/chat.shared.tsx:99-104`, drawn at `src/organisms/chat/chat.shared.tsx:422-427`). It is private to Chat, has no running state, does not follow a stream and keeps its own open state. Phase 08 replaces it with `TraceLine`.

**Disclosure.** `Collapsible` is public (`tools/api/manifest.ts:246`). It is a titled disclosure with card looks and no notion of a run; it does not open itself and fold itself.

**Markdown.** `Markdown` is public (`tools/api/manifest.ts:29`). It takes a string and two density flags (`src/organisms/chat/markdown.shared.tsx:9-18`), lives in the Chat organism's directory and is built with the platform `Checkbox`, `DataTable` and `Divider` as parts (`src/organisms/chat/markdown.shared.tsx:19`). The docs live scope already holds it (`docs/src/core/live-scope.ts:42`).

**Built-in words.** Where a kit component draws words of its own, each is a `<part>Label` prop with an English default, so an app can localise it: `confirmLabel` and `cancelLabel` on AlertDialog (`src/molecules/alert-dialog/alert-dialog.shared.tsx:48-49`, defaults at `src/molecules/alert-dialog/alert-dialog.shared.tsx:133-134`), `pendingLabel` on the thread (`src/organisms/chat/chat.shared.tsx:129`), `composerLabel` and `sendLabel` on the composer (defaults at `src/organisms/chat/chat.shared.tsx:579`).

**Glyphs.** The kit has `lightbulb` (`src/atoms/icon/icon.glyphs.ts:1080`) and `sparkles`; it has no `brain` glyph. `IconName` is the union of glyph names (`src/atoms/icon/icon.glyphs.ts:2994`).

**Line breaks in text.** React Native keeps the newlines of a string in `Text`, and React Native Web's `Text` sets `white-space: pre-wrap` (`node_modules/react-native-web/dist/exports/Text/index.js:157`), so a multi-line string needs no extra mechanism on any platform.

**A component with no skin.** `Icon` is one shared component that every entry re-exports (`src/atoms/icon/icon.tsx:4`, `src/atoms/icon/icon.ios.tsx:4`, `src/atoms/icon/icon.android.tsx:4`), declared with its JSDoc in the shared module (`src/atoms/icon/icon.shared.tsx:227-228`). A shell may import a component whose builds do not differ by platform directly; only one that looks different per platform must arrive as a part (`test/design-rules-shells.test.ts:82`).

**From phase 01.** `TraceLine` gives everything the line needs: the kind that follows its props (empty `children` are a static line, the first content makes it expandable), `running`, `live`, `detail`, the content panel, the one shared running loop, and `open`, `defaultOpen`, `onOpenChange`, `disabled`. Its second API example is this component written by hand: a `live` line whose title is a ternary on the app's flag.

**Missing.** Nothing ties the two words, the streaming flag, the hidden-until-done duration and the live fold into one named component. Without it every app writes the ternary, picks its own words and forgets `live`.

## 3. Conversion decisions

| shadcn | Canvas |
|---|---|
| `Trace` wrapper | not part of this component. A `Reasoning` renders one line; an app that shows several thoughts, or thoughts among tool calls, puts them in a `Trace` (phase 01), where each becomes a list item |
| `TraceCollapsible`, its `open` and `onOpenChange` | `open`, `defaultOpen`, `onOpenChange(open)` on `Reasoning`, passed to `TraceLine`. The app-side "choice, else running" is phase 01's `live` rule, which `Reasoning` always turns on |
| `TraceCollapsibleTrigger` | the `TraceLine` row. It is a button once `children` is non-empty and plain text before |
| `TraceLine` with `status` "running" | the boolean `streaming`, passed to `TraceLine` as `running` |
| `TraceIcon` spinner while running, check when done | one glyph for the whole life of the line: `icon`, default `lightbulb`. No swap: phase 01 settled that a line keeps the app's glyph while it runs and that the running treatment is on the title (DECISIONS section 4.1). The done state is in the word "Thought" |
| `TraceTitle` "Thinking" / "Thought" / "Thought for 5s" | built-in words with `thinkingLabel` (default "Thinking") and `thoughtLabel` (default "Thought"). "Thought for 5s" is the app passing that sentence as `thoughtLabel` |
| `TraceDescription` duration that never shrinks | `detail?: string \| number`, drawn as `TraceLine`'s trailing detail (mono, tabular, `flexShrink: 0`), shown only once `streaming` is off |
| `TraceCollapsibleContent` with line breaks kept | `children` as a string: `TraceLine`'s content text, newlines kept by `Text` on every platform |
| content through a markdown renderer | `children` as a node: the app passes `<Markdown compact>{text}</Markdown>`. `Reasoning` does not import `Markdown` (prose below) |
| State: before any text | `streaming` with empty `children`: `TraceLine`'s static kind with the running title. No focus, no indicator |
| State: streaming with text | `streaming` with text: expandable, open through `live`, title `thinkingLabel` |
| State: done | `streaming` off: title `thoughtLabel`, `detail` shown, the line folds through `live` |
| State: reader opened or closed | `useLiveDisclosure` inside `TraceLine`: the reader's toggle wins for as long as the line stays mounted |
| State: closed with a duration | `streaming` off, `detail="12s"` |
| Rule: plain line becomes a collapsible without losing state | one mounted `TraceLine` whose kind changes with its `children`; there is no second component to switch to, so nothing resets |
| Rule: the app owns the open state | optional. Uncontrolled by default (the component follows the stream); `open` and `onOpenChange` control it |
| Rule: running is chat streaming and part streaming | app-owned. The app computes one boolean and passes it as `streaming`; the JSDoc states the rule |
| Rule: several reasoning parts per message | app-owned: several `Reasoning` elements, in a `Trace` or as rows; or one `Reasoning` over joined text |
| Rule: the server times the thinking | app-owned: the app formats the number and passes `detail`. The kit formats no durations and runs no timer |
| Rule: one string with newlines | `children: string`; each chunk replaces the string |
| Rule: no live region | kept: `TraceLine` has none and `Reasoning` adds none |
| Rule: no line when there is no reasoning | app-owned: the app does not render the component |
| Keyboard: button with `aria-expanded` once text exists | `TraceLine`'s expandable kind |
| Keyboard: Tab, Shift+Tab, Enter, Space | `TraceLine`'s keyboard map |
| Reduced motion stops shimmer, height animation, spinner | `TraceLine`'s running title holds still and its reveal lands at once under Reduce Motion (DECISIONS section 7); there is no spinner to stop |
| Words carry the state; icons hidden | the two labels; `TraceLine` hides its glyph and indicator |
| Composed from Trace | phase 01's `TraceLine` |
| Composed from Collapsible | not used: `TraceLine` is its own disclosure with the `live` rule |
| Composed from Message, Bubble, Message Scroller | not imported: where the line sits is the app's or Chat's layout (section 9) |
| Composed from Button | not used: the row is `TraceLine`'s kit `Pressable` |
| Composed from Spinner (related) | dropped: no spinner swap |
| Dependency: lucide check and loader glyphs | dropped with the swap; the kit's `lightbulb` is the default glyph |
| Dependency: AI SDK `useChat`, reasoning parts, message metadata | dropped: the app maps its own data onto `streaming`, `children` and `detail` |
| Dependency: Streamdown | dropped: `Markdown` when the app wants formatting |
| Browser-only: CSS shimmer on the running title | `TraceLine`'s shared opacity loop (phase 01, `TRACE_RUNNING`) |
| Browser-only: CSS height animation | `TraceLine`'s reveal (phase 01, section 7): the panel eases its measured height over 200 ms, with a 150 ms chevron rotation; Reduce Motion settles both immediately |
| Browser-only: `animate-spin` with `motion-reduce` | dropped with the spinner |
| Browser-only: `whitespace-pre-wrap` | `Text` keeps newlines natively; React Native Web's `Text` sets `pre-wrap` itself |
| Browser-only: tab-order semantics | the kit `Pressable` inside `TraceLine`; a static line is a `View` and is no tab stop |
| Browser-only: server message metadata streaming | not a UI concern: `detail` |
| Data: reasoning part `{ type, text, state }` | `children` and `streaming` |
| Data: metadata `{ thoughtFor }` | `detail` |
| Data: chat status | folded into `streaming` by the app |
| Data: the demo's `{ text, running }` | `children` and `streaming` |
| Data: `reasoning-start`, `reasoning-end` | not a UI concern |
| AI Elements `isStreaming` | `streaming` |
| AI Elements `open`, `defaultOpen`, `onOpenChange` | the same three props |
| AI Elements `duration` | `detail` |
| AI Elements `ReasoningTrigger`, `ReasoningContent`, `useReasoning` | dropped: one component with props, no parts and no context |

**Name.** `Reasoning`, as DECISIONS section 2 lists it. One component, no parts: the line has a fixed anatomy, and everything an app varies is a word, a flag or the body.

**The status word is `streaming`.** DECISIONS section 3.3 keeps `running` for a unit of work and `streaming` for content that is still arriving. Reasoning text is content arriving, and the prop reads the same as the thread's own `streaming` field (`src/organisms/chat/chat.shared.tsx:84`). Inside, it is `TraceLine`'s `running`.

**Who owns the words.** The component does, with defaults, through `<part>Label` props, which is the kit's convention for built-in strings (section 2). An app that never thinks about copy gets "Thinking" and "Thought"; a localised app passes two strings. The alternative, a required `title` the app switches itself, is `TraceLine` and needs no new component.

**Who owns the duration.** The app. It arrives from the server, its unit and wording are a product choice ("12s", "12 s", "0:12"), and the kit has no duration formatter. It is `detail`, the family's word for a short trailing value, so it reads like every other line of a trace. It is hidden while `streaming` because a duration is known only when the thinking ends; an app that wants a running clock passes its own ticking sentence as `thinkingLabel`.

**Plain text or Markdown.** Plain by default: reasoning is muted, secondary text that a reader skims, and a string child costs nothing. `Reasoning` must not import `Markdown`: it lives in the Chat organism (a molecule importing an organism inverts the tiers), it is built with the platform `DataTable` as a part, and every `Reasoning` user would pay for it in the bundle (DECISIONS section 10). An app that wants formatting passes a `Markdown` node as `children`; the content panel publishes a stretching column (phase 01), so the node spans it.

**How it streams.** The app replaces the string on each chunk. `Reasoning` keeps no buffer, draws no caret and adds no live region. The body does not scroll by itself: it grows with the text, and keeping the newest line in view is the thread's job (`MessageScroller`, phase 03).

**No repaint.** Every pixel is `TraceLine`'s (DECISIONS section 4.1). `Reasoning` has no styles module, calls no token and does not call `useLiveDisclosure` itself: it passes `live` and lets the line run the rule.

## 4. Canvas API

```ts
import type { ReactNode } from "react";
import type { IconName } from "../../atoms/icon/icon.glyphs.js";
import type { LayoutStyle } from "../../style/index.js";

/** A model's thinking as one line that follows its stream. FILL: it spans the parent it is given. */
export interface ReasoningProps {
  /**
   * The reasoning so far. A string is drawn as plain muted text with its line breaks kept;
   * pass a node (a `Markdown`) to format it. While empty the line is plain text and cannot
   * be opened.
   */
  children?: ReactNode;
  /**
   * The reasoning is still arriving: the title reads `thinkingLabel`, takes the running
   * treatment, and the line stays open until the reader folds it. Pass "the reply is
   * streaming and this part is streaming", so a stream that stops early ends it.
   */
  streaming?: boolean;
  /** How long the thinking took, already formatted ("12s"). Shown after the title once `streaming` is off. */
  detail?: string | number;
  /** The leading kit glyph. @default "lightbulb" */
  icon?: IconName;

  /** The title while `streaming`. @default "Thinking" */
  thinkingLabel?: string;
  /** The title once `streaming` is off. @default "Thought" */
  thoughtLabel?: string;

  /** Controlled open state. The line then stops following the stream. */
  open?: boolean;
  /** Initial open state when uncontrolled. @default false */
  defaultOpen?: boolean;
  /** Called with the reader's choice when they open or fold the line. */
  onOpenChange?: (open: boolean) => void;
  /** The line ignores input and is skipped by Tab. It still follows the stream. */
  disabled?: boolean;

  /** Replaces the composed accessible name (the title, then the detail). */
  accessibilityLabel?: string;
  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width. */
  style?: LayoutStyle;
}
```

**Axes.** One status boolean, `streaming`; off is done. There is nothing for it to conflict with, so the component has no resolver and no entry in the axes registry. `disabled` is an orthogonal state.

**State.** `open` controlled, `defaultOpen` uncontrolled, `onOpenChange(open)` in both. Uncontrolled, the line follows `streaming` until the reader toggles; the reader's choice then holds for as long as the line stays mounted. Controlled, it is exactly `open`. `onOpenChange` reports the reader's toggles only, never the automatic open and fold.

**Sizing.** FILL, through `TraceLine`'s root. No measure axis.

**Examples.**

```tsx
<Reasoning streaming={replying && part.streaming} detail={thoughtFor ? `${thoughtFor}s` : undefined}>
  {part.text}
</Reasoning>
```

```tsx
<Reasoning streaming={thinking} thinkingLabel="Réflexion" thoughtLabel="Réflexion terminée" detail="12 s">
  {text}
</Reasoning>
```

```tsx
<Reasoning detail="8s" defaultOpen>
  <Markdown compact>{text}</Markdown>
</Reasoning>
```

```tsx
<Trace label="Agent steps">
  <Reasoning detail="4s">{firstThought}</Reasoning>
  <TraceLine icon="terminal" title="Ran git status --short" detail="0.4s" />
  <Reasoning streaming={thinking}>{secondThought}</Reasoning>
</Trace>
```

## 5. Anatomy and look

**Anatomy parts.** `Reasoning` registers none of its own and opens no `AnatomyScope`, so a docs `AnatomyProvider` numbers the parts of the `TraceLine` it renders: `Line`, `Leading`, `Title`, `Detail`, `Indicator`, `Content` (phase 01, section 5).

**Measured geometry.** The reference Duration specimen has a 20 px row at both 1280 and 390 px. Its trace fills a 384 or 316 px column respectively. The parent provides those bounds. The shared TraceLine draws the row, indicator and rule. Plain reasoning uses the smaller reading size measured in this reference.

| Part | Geometry and rendering |
|---|---|
| Leading | Duration shows a 16 × 16 glyph. Canvas uses its lightbulb default throughout. The reference’s undated transcript omits the leading glyph. |
| Title | 14/20 regular, 8 px after the leading glyph, muted at rest. Canvas keeps Trace’s running pulse. |
| Detail | 14/20 tabular, 8 px after the title, visible on completion. |
| Indicator | 16 × 16, 4 px after the line. The trigger has an 8 px corner. |
| Content | 14/22.75 regular muted text. Logical start margin 7 px, 1 px rule, 16 px start and 4 px end padding, 8 px above and 4 px below. Node children supply their own type. |

**Skins.** None. The component has no styles module. All three entries re-export the one shared component, as `Icon`'s do (`src/atoms/icon/icon.tsx:4`), so there is one build on the web, iOS and Android and nothing to register in `docs/src/core/platform-skins.ts`. Touch floors and each platform's face are `TraceLine`'s.

**Materials.** Ink in content (DECISIONS section 8): no pane, wash or rim in solid or glass, and the same tree in both. A `Markdown` or `CodeBlock` the app passes as content owns its material. Manifest role: `inherited`.

**Parity.** The hand-off draws no reasoning line and has no `K.def` for one. The component is declared in `tools/v4/repository-components.ts` and its detail spec is derived from that declaration (section 8).

## 6. Behaviour

**What it renders.** One element:

```tsx
<TraceLine
  live
  running={streaming}
  title={streaming ? thinkingLabel : thoughtLabel}
  detail={streaming ? undefined : detail}
  icon={icon}
  open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange} disabled={disabled}
  accessibilityLabel={accessibilityLabel} testID={testID} style={style}
>
  {typeof children === "string" && children !== "" ? <ReasoningText>{children}</ReasoningText> : children}
</TraceLine>
```

with `streaming = false`, `icon = "lightbulb"`, `thinkingLabel = "Thinking"` and `thoughtLabel = "Thought"` as defaults.

**State machine.** The states are the product of two inputs, `streaming` and "has content", plus the reader's choice:

| `streaming` | content | The line |
|---|---|---|
| on | empty | plain text "Thinking" with the running treatment; no tab stop, no indicator |
| on | present | a button, `aria-expanded="true"`, the text growing under it |
| off | present | a button reading "Thought" and its `detail`, folded |
| off | empty | plain text "Thought"; nothing to open. An app that has no reasoning renders nothing instead |

- The first chunk of text changes the kind from static to expandable on the same mounted line. The `live` rule already holds it open, so the text appears without a toggle.
- When `streaming` turns off the line folds, unless the reader toggled it; then it stays where they put it.
- A second run on the same mounted line (the app turns `streaming` on again) opens it again only if the reader has not chosen. Each reasoning part should be its own element with its own `key`, so each starts fresh.
- `defaultOpen` shows a finished thought open at mount (a transcript the app wants expanded).
- With `open` passed, `live` is ignored (phase 01's rule): the app that controls the line owns both the open and the fold.

**Streaming.** Each render draws the string it is given. Nothing is buffered or animated per character. `aria-busy` is set on the line while `streaming` (through `running`).

**Stopped or failed thinking.** There is no error state. When a stream stops, the app turns `streaming` off: the line reads `thoughtLabel` and folds. An app that wants to say more passes the words ("Stopped thinking") as `thoughtLabel`.

**Keyboard.** `TraceLine`'s map: Tab and Shift+Tab reach the line once it has content and skip it before; Enter and Space open and fold it. A `Markdown` body with links adds its own tab stops inside the open panel.

**Focus.** Focusing or touching an uncontrolled live panel counts as a reader choice, so completing the stream preserves the panel and its focus. Closing a controlled panel restores focus to the row. The Markdown renderer keeps URLs inert. A caller can provide an actual link as a sibling inside the panel.

**Roles, names, live regions.** The accessible name is the title, then the detail after a comma; `accessibilityLabel` replaces it. Inside a `Trace` the line is a list item. No live region: reasoning is not read aloud as it streams, and the change from "Thinking" to "Thought" is not announced. In `Chat` nothing is announced when a row arrives, as today (phase 08, section 6: the thread is a `list`); in an app's own `MessageScroller` without `list` the log announces the answer that follows.

**Pointer and touch.** `TraceLine`'s hover ink and touch floors. No overlay, so no phone presentation.

## 7. Motion

The shared Trace running channel supplies the 1.4 s title pulse. The panel measures its content and eases its height for 200 ms. The chevron rotates over 150 ms. Reduce Motion stops the pulse and settles disclosure geometry immediately.

This phase changes no tunable file, so it adds no tuning-harness evidence row. The line is still judged by eye on its shipped surface (section 10) because it is the most visible running line in a reply.

## 8. Work breakdown

Follow `briefs/kit-conventions.md` section 14.2; the steps below name what is specific to this phase.

1. **Size baseline** (DECISIONS section 10). Run `bun run build` and `bun run check-size` before any change and note the three whole-kit gzip figures against `JS_MAX_GZIP` (`scripts/check-size.ts:153`).
2. **Shell.** Create `src/molecules/reasoning/reasoning.shared.tsx`: `ReasoningProps` with the JSDoc of section 4, and `export function Reasoning(props: ReasoningProps)` with a JSDoc summary on the declaration, which the API check requires of a public value (`tools/api/README.md:58-62`). The body is the one element of section 6. Import `TraceLine` from `../trace/trace.js`; it is one build on every platform, so a direct import passes the shell rule (`test/design-rules-shells.test.ts:82`). No `View`, no token, no hook.
3. **Entries.** Create `reasoning.tsx`, `reasoning.ios.tsx` and `reasoning.android.tsx` in the same directory. Each is `export { Reasoning } from "./reasoning.shared.js";` and `export type { ReasoningProps } from "./reasoning.shared.js";`, the form of `src/atoms/icon/icon.tsx:4-5`.
4. **Barrel.** Add `export * from "./reasoning/reasoning.js";` to `src/molecules/index.ts`, in alphabetical place after the `phone-input` line (`src/molecules/index.ts:16`).
5. **Page.** Create `src/molecules/reasoning/reasoning.md` (`briefs/kit-conventions.md` section 10.1, examples per `.agents/skills/canvas-example-style`, no style passed anywhere).
   - Intro: a model's thinking as one line that opens while it streams and folds when the answer starts.
   - `## Usage`: a finished thought with `detail="12s"` and `defaultOpen`, because the detail page's playground and anatomy start from the first example and need the content showing.
   - `## Variants`, one fence each: `### Streaming` (a `Stateful` boolean, the helper at `docs/src/core/live-state.tsx:43` used as `src/molecules/alert-dialog/alert-dialog.md:126` uses it, with a `Button` that starts and stops the stream, so the reader watches the line open and fold); `### Before the first words` (`streaming` with no children); `### With a duration`; `### Markdown` (a `Markdown compact` child); `### Your own words` (`thinkingLabel` and `thoughtLabel`); `### Controlled` (`open` and `onOpenChange` in a `Stateful`); `### In a trace` (two `Reasoning` lines around a `TraceLine` inside a `Trace`); `### Disabled` (one finished thought with text children, so the line is a button, and `disabled`: `<Reasoning disabled detail="12s">{"…"}</Reasoning>`, the line step 12's state recipe names).
   - `## Do & Don't`: `Reasoning` against a hand-written `TraceLine` ternary; one `Reasoning` per reasoning part against one line reused across parts; the duration as `detail` against a duration typed into the body.
   - A short prose section on what the app owns: the stream, the "both are streaming" rule, the duration and its format.
   - No example names a mobile platform (design-language rule 9).
6. **Docs registration.** `docs/src/core/data/components.ts`: add `{ slug: "reasoning", name: "Reasoning", category: "Molecules", stageAlign: "start" }` directly after phase 06's `attachment` row and before the `flow-editor` row (`docs/src/core/data/components.ts:11`). `docs/src/data/nav.config.json`: add `{ "slug": "reasoning", "label": "Reasoning", "icon": "lightbulb" }` to the "Surfaces & data" group (`docs/src/data/nav.config.json:402`) after phase 06's `attachment` entry. `docs/src/core/live-scope.ts`: add `Reasoning` to the import and to the scope object (the form of `docs/src/core/live-scope.ts:37` and `docs/src/core/live-scope.ts:209`).
7. **Repository filing.** In `tools/v4/repository-components.ts`, inside `REPOSITORY_COMPONENTS` (`tools/v4/repository-components.ts:42`), directly after phase 06's `attachment` entry and before the `"flow-editor"` entry, add:

   ```ts
   reasoning: {
     section: "Surfaces & data",
     after: "attachment",
     props: "ReasoningProps",
     tier: "molecule",
     spec: {
       k: "children=Read the lockfile first and compare it with the manifest.;streaming?;detail=12s;icon:lightbulb|sparkles|search=lightbulb;defaultOpen?1;disabled?",
       st: "-|hover|focus|disabled",
       an: ["Line", "Leading", "Title", "Detail", "Indicator", "Content"],
       kb: "trace",
       w: "fill",
     },
   },
   ```

   `icon` is an enum knob and not the `^=` slot knob, because the prop takes a glyph name and the slot knob hands over an `Icon` element (`tools/v4/derive-detail-specs.ts:175`, `tools/v4/derive-detail-specs.ts:177`). `kb: "trace"` reuses the keyboard table phase 01 declares in `REPOSITORY_KEYBOARD`: a spec only names a key (`tools/v4/derive-detail-specs.ts:277-278`), and the derivation fails only when no table has it (`tools/v4/derive-detail-specs.ts:308`). So this phase adds no `REPOSITORY_KEYBOARD` row.
8. **The card.** In the `c-agent-trace` entry of `REPOSITORY_CARDS` (phase 01 declares it), append `"reasoning"` to `links` and `"Reasoning"` to `groupNames`. In `AgentTraceCard` in `docs/src/sections/data.tsx`, add `Reasoning` to the kit import (`docs/src/sections/data.tsx:54`) and put one line first in the `Trace`, before the "Searched the codebase" line: `<Reasoning streaming={active && value === 0} detail="4s">{TRACE_THOUGHT}</Reasoning>`, with `TRACE_THOUGHT` a two-sentence string added to `docs/src/sections/data.data.ts`. The card's frame 0 is its first running step, so the thought streams and folds with the demo. Change nothing else in the scene.
9. **Generators.** `bun run v4:specs`, then `bun tools/v4/derive-showcase.ts`, then `bun run docs:gen`.
10. **Platform references.** Add to `PLATFORM-REFERENCES.md`, beside phase 01's `trace` row: `| reasoning | Shared | Built | (none: iOS has no control for a model's reasoning; the HIG's disclosure controls describe a settings group, not a line of streaming text) | (none: Material 3 has no reasoning or thinking component) | [reasoning (Web)](https://www.shadcn.io/ui/reasoning) (shadcn.io Reasoning: one line that reads Thinking while the text streams under it, then Thought, and folds when the answer starts) |`. No three-up registration; `bun run --cwd docs check:skins` confirms it.
11. **Public API.** `tools/api/manifest.ts`, in the `// src/molecules` block in alphabetical place, after `PhoneInputProps` (`tools/api/manifest.ts:274`): `Reasoning: { kind: "component", docs: "components/reasoning" }` and `ReasoningProps: { kind: "type", docs: "components/reasoning" }`. `bun run check:api --write-snapshot`, then `bun run check:api`.
12. **Materials, interactions, audit.**
    - `tools/materials/manifest.ts`, in the form of the `Divider` entry (`tools/materials/manifest.ts:25`): `{"name": "Reasoning", "tier": "molecules", "family": "reasoning", "docsRoute": "components/reasoning", "roles": ["inherited"], "target": "I one TraceLine and its reasoning text; a Markdown or CodeBlock passed as content owns its material.", "unpaintedVariants": "No pane, wash or rim in any state; the running title animates opacity only.", "verification": ["inherited-composition", "semantic-state"]}`. `bun run check:materials`.
    - `tools/interactions/registry.ts`: add `"reasoning"` to `inventory` (`tools/interactions/registry.ts:3`) and one `evidence` row in the form of `tools/interactions/registry.ts:17`, whose `test` is the literal title of an active test (`tools/interactions/check.ts:13-17`): `{ id: "reasoning-follows-stream", components: ["reasoning"], layer: "unit-web", file: "test/reasoning.test.tsx", test: "the line opens on the first words, folds when the stream ends, and keeps the reader's choice" }`. `bun run check:interactions`.
    - `e2e/support/state-recipes.ts`: `reasoning: { disabled: disabled("disabled", byRole("button", /^Thought/)) }`, in the form of `collapsible`'s disabled recipe (`e2e/support/state-recipes.ts:2315-2321`). The component hands `disabled` to another kit component, which the audit reads as a disabled state of its own (`tools/audit/interaction-signals.ts:36-46`), so a `static` entry is not allowed. Hover, focus and press are `TraceLine`'s controls and its recipes capture them; if `bun test ./tools/audit/state-recipes.test.ts` asks for more, add the recipe its message names on the same variant. The shell reads no `useHover`, so the pinned list of hover readers (`tools/audit/state-recipes.test.ts:152`) does not change.
    - `tools/audit/plan-specifics.ts`, in the molecules block, in the form of the `code-block` row, which is `native: "shared"` (`tools/audit/plan-specifics.ts:240`): `{ slug: "reasoning", families: ["data-display"], native: "shared", specifics: ["one TraceLine: the title reads `thinkingLabel` while `streaming` and `thoughtLabel` after", "plain text until the first words arrive, then a disclosure on the same mounted line", "opens with the stream and folds when it ends until the reader toggles", "`detail` is the app's formatted duration and shows only when the stream has ended", "no live region: reasoning is never read aloud as it streams"] }`.
13. **Tests.** Section 10.
14. **Generated references.** `bun run agent-docs:gen`.
15. **Size.** Build and measure again; report the delta of the three whole-kit figures. Raise `JS_MAX_GZIP` in the same commit, in the file's before-and-after comment form, only if the kit crosses it.
16. **Changeset.** Create `.changeset/reasoning.md`, `"@nannier/canvas": minor`: "Add `Reasoning`: a model's thinking as one line that reads Thinking while its text streams in under it, then Thought with an optional duration, and folds when the stream ends unless the reader opened it. Built on `TraceLine`; the two words are props, so an app can localise them. Minor justification: one new public component (`Reasoning`) with its type (`ReasoningProps`). Chat is unchanged."
17. **Verify** (section 10) and end the report with the Preview block for `components/reasoning`.

No axes entry in `tools/axes/registry.ts` (no resolver), no row in `tools/tokens/shape-roles.ts` or `tools/tokens/type-roles.ts` (no corner, no text style of its own), no harness route and no tuning source.

## 9. Chat integration

`Reasoning` is a row's `body` (phase 08's slot on `ChatMessageData`, rendered under `content`, outside any bubble, in a stretching column so a FILL part has bounds):

```tsx
const rows: ChatMessageData[] = [
  { id: "t1-think", role: "assistant", content: "",
    body: <Reasoning streaming={replying && part.streaming} detail={duration}>{part.text}</Reasoning> },
  { id: "t1-answer", role: "assistant", content: answer, streaming: replying },
];
```

- One reasoning part is one row, with a stable `id` so the line stays mounted while its text grows and keeps the reader's choice.
- Thoughts interleaved with tool calls are either consecutive rows or one row whose `body` is a `Trace` holding the `Reasoning` lines and the step lines in arrival order.
- The thread's own pending line (`pendingLabel`) covers the time before any part exists; once a reasoning row is in `messages`, the app turns `pending` off so the two "thinking" lines never show together.
- Chat reads nothing from the part and passes it nothing.

Nothing in Chat changes in this phase.

## 10. Tests and verification

**`test/reasoning.test.tsx`** (a new file this phase creates; web entry, inside `ThemeProvider`, state read through `aria-*`):

- Words: "Thinking" while `streaming`, "Thought" after; `thinkingLabel` and `thoughtLabel` replace them.
- Before the first words: `streaming` with no children renders no button and no tab stop, and the line is busy (`aria-busy`).
- The stream, titled exactly "the line opens on the first words, folds when the stream ends, and keeps the reader's choice" (the interaction registry row names it): rerender with text and the line is a button with `aria-expanded="true"`; rerender with `streaming` off and it is `false`; open it by hand, start a second stream and end it, and it stays open.
- The same mounted line: the line's state survives the change of kind. Start streaming with no children, rerender with the first words (the line opens through `live`), fold it by hand, rerender with more words, and it stays folded. (The host under the title may change from a `View` to a `Pressable` with the kind, phase 01, section 6, so the test reads the state, not node identity.)
- Focus on fold: focusing a link beside a Markdown child keeps the uncontrolled panel open on completion. A controlled close restores focus to the row.
- Duration: `detail` is absent while `streaming` and present after; the accessible name is "Thought, 12s".
- Controlled: with `open` the line ignores the stream; `onOpenChange` receives the reader's boolean and is not called by the automatic open or fold.
- `defaultOpen` shows a finished thought open; `disabled` blocks the toggle and sets `aria-disabled`.
- Body: a string keeps its newline (two lines of text in one `Text`); a node child renders inside the panel.
- Glyph: `lightbulb` by default, the passed `icon` otherwise, hidden from assistive technology.
- In a `Trace` the line is a list item; alone it has no list role.
- No live region anywhere in the tree.
- Materials: the tree under `<ThemeProvider glass>` holds no material node and equals the solid tree.

**Existing suites to extend.** `test/skins-smoke.test.tsx`: one row in the form of Collapsible's (`test/skins-smoke.test.tsx:216`): `{ name: "Reasoning", dir: "molecules/reasoning", file: "reasoning", props: { detail: "12s", defaultOpen: true }, children: "First thought" }`. `test/anatomy-parts-data.test.tsx`: an open `Reasoning` registers `TraceLine`'s six parts and no others (the Collapsible case at `test/anatomy-parts-data.test.tsx:24-25` is the model).

**Focused commands.**

```bash
bun test ./test/reasoning.test.tsx ./test/trace.test.tsx
bun test ./test/skins-smoke.test.tsx ./test/anatomy-parts-data.test.tsx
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

**By eye.** `/components/reasoning` and the `c-agent-trace` card on the Data section page:

- Web, iOS, Android; light and dark; solid and glass (the two must match); 390 and 1440 wide.
- The Streaming example through a whole cycle: plain "Thinking", the first words opening the panel, text growing, the fold to "Thought" with its duration. Then the same with the line opened by hand before the stream ends.
- A long reasoning (twenty lines) open, for the start rule's length and the muted ink against the answer under it.
- The `Markdown` body beside the plain body, for the two type scales.
- Reduce Motion on while a line streams: the title holds still, the words still change.
- A right-to-left run, and the largest system font size on iOS and Android.

## 11. Acceptance criteria

- [x] `Reasoning` and `ReasoningProps` are exported from `@nannier/canvas`; nothing else is.
- [x] The API has no string enum, no `style` restyle and no class hook; `streaming` is the only status prop.
- [x] The title reads `thinkingLabel` while `streaming` and `thoughtLabel` after, with "Thinking" and "Thought" as defaults.
- [x] With no content the line is plain text and no tab stop; the first content makes the same mounted line a disclosure.
- [x] Uncontrolled, the line opens with the stream, folds when it ends and holds the reader's choice after a toggle; controlled, it is exactly `open`.
- [x] `detail` shows only when `streaming` is off and is part of the accessible name.
- [ ] A string body keeps its line breaks on the web, iOS and Android; a node body spans the panel.
- [x] The component source holds no style, no token and no `Markdown` import, and renders exactly one `TraceLine`.
- [x] One build on every platform; `PLATFORM-REFERENCES.md` has the `Shared` row; nothing is added to the platform skins registry.
- [x] No material node in solid or glass; no live region.
- [x] The running title holds still under Reduce Motion.
- [x] `components/reasoning` renders with its playground, anatomy, states and the `trace` keyboard table; the `reasoning` entry sits after `attachment` and before `flow-editor` in `REPOSITORY_COMPONENTS` and in `ENTRIES`; `c-agent-trace` links it.
- [x] API, materials, interactions, state recipe and audit plan entries exist and their checks pass.
- [ ] The focused commands of section 10 pass; the changeset is a minor naming only `@nannier/canvas`.

## 12. Risks and open questions

1. **The default glyph.** AI Elements draws a brain; the kit has no `brain` glyph, and adding one is a line in `tools/icongen/icons.ts` plus a regeneration and a few hundred bytes in every bundle. **Decision:** default to the kit's `lightbulb` and add no glyph. The size ceiling is tight for 46 phases (DECISIONS section 10) and an app that wants another picture passes `icon`. Revisit if the owner asks for the brain by name.
2. **No done glyph.** shadcn swaps a spinner for a check. **Decision:** keep one glyph, as phase 01 settled for every line; the word "Thought" carries the done state. A check on every finished thought would also read as "succeeded", which a thought does not do.
3. **`live` is always on.** A boolean that switches something on defaults to off, and a behaviour that is always on must be named here (DECISIONS section 3.4). This one has no prop. **Decision:** keep it always on and list it here. Following the stream is the component's whole reason to exist; the way to turn it off is the existing controlled `open`, so a `still` or `manual` flag would be a second way to say the same thing.
4. **Plain text by default.** Some models write lists and code in their reasoning, which a plain body shows as raw markup. **Decision:** keep plain as the default and document the `Markdown` child. The cost of the default being wrong is a visible asterisk; the cost of importing `Markdown` is a tier inversion and bundle weight for every user.
5. **No error or pending state.** The family's status set is `running`, `error`, `pending` (DECISIONS section 3.3) and this component takes only `streaming`. **Decision:** accept. A thought does not fail and is not queued; a stopped stream is `streaming` off. An app with a real failure shows it on the reply (`ChatMessageData.error`) or as a `TraceLine error`.
6. **`detail` is hidden while streaming.** An app that passes a live elapsed time as `detail` will not see it. **Decision:** keep the rule (a duration is a fact about a finished thought, and a ticking detail beside a pulsing title is two motions on one line) and state it in the JSDoc; the ticking sentence can go in `thinkingLabel`.
7. **Two "thinking" lines in Chat.** The thread's pending line and a `Reasoning` row can show together if the app leaves `pending` on. **Decision:** no Chat change; the app turns `pending` off once a reasoning row is in `messages`, and section 9 and the docs page state the rule. Phase 08 settles the thread's side (section 6): the pending line is not a row; it shows while `pending` is set and no message has `streaming`, and Chat does not hide it for a `body` row. A reasoning row whose message sets `streaming` hides it; otherwise the app turns `pending` off.
8. **State recipes for a component that owns no control.** The audit reads `disabled` handed to `TraceLine` as this component's disabled state; whether it also asks for focus and press recipes on a control another directory owns was not run. **Decision:** land the disabled recipe, run the recipe test, and add what its message names. Not verified here because the plan runs no tests.
9. **`children=` as a text knob.** The repository spec passes the body through a `children` text knob. The derivation already builds a text knob on `children` for Radio, from its `value` token (`tools/v4/derive-detail-specs.ts:254`), and the playground passes a text knob's value as the prop (`docs/src/ui/detail/knobs.ts:113-114`); the knob text holds no `;`, `|` or `=`, which the knob parser splits on. If the playground shows the body wrongly, drop the knob and let the playground start from the Usage example's body.
