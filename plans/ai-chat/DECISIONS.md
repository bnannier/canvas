# AI chat conversion: cross-phase decisions

All AI chat components belong in the **AI** docs section at `/ai`. Use the AI navigation group and room for each new phase. This supersedes earlier Surfaces & data placement instructions.

Written 2026-12-05. Every phase file in `plans/ai-chat/phases/` follows these decisions. A
phase may refine a detail it owns (section 5 says who owns what); it may not contradict the
rest. Where a phase author believes a decision here is wrong, the phase still follows it and
records the objection, with the recommended change, in its section 12.

Sources: the shadcn.io AI component pages as read on 2026-12-05 (one facts file per
component in `briefs/shadcn/`), the three Canvas briefs in `briefs/`, `CLAUDE.md`, and the
code itself.

## 0. Owner instruction after the plan was written (2026-12-05)

The owner said that visually matching shadcn.io is very important: padding, alignment,
margin, order, size and the like, checked by eye for every component after it is built. This
overrides section 1.3, section 6 and each phase's section 5 where they take layout and
geometry from the v4 hand-off vocabulary instead. `HANDOFF.md` states the rule, its limits
(the kit's own rules still hold; colour, typeface and material stay Canvas tokens until the
owner says otherwise; `Chat` keeps its hand-off look) and the ordered visual checklist. The
phase files were written before this instruction: measure the shadcn.io page and correct
section 5 as each phase is built.

## 1. What "convert" means

1. **shadcn.io is the behaviour reference.** A phase takes the component's job, anatomy,
   states, interaction rules, keyboard map and accessibility contract from its facts file.
2. **Nothing is copied.** The shadcn.io components are DOM, Tailwind and Base UI; their
   source is not reused, and their install needs a sign-in and states no licence. Each Canvas
   component is written from React Native primitives and existing kit components.
3. **The look is Canvas v4.** Colours, type, radii, spacing, materials and motion come from
   the v4 hand-off vocabulary (`briefs/kit-parts.md` section 5), never from the shadcn.io
   look. The hand-off draws `chat` (`tools/v4/handoff/cv-kit-data.js:60`,
   `tools/v4/handoff/cv-kit-code3.js:119-139`); it draws none of the other AI components, so
   those are drawn from the hand-off's vocabulary and registered as repository components
   (section 9).
4. **One codebase.** React Native primitives only: no DOM access, no raw CSS, no
   `Platform.OS` branch in a shared shell, no `.web.tsx` fork. Every browser-only mechanism
   listed in a facts file gets a cross-platform replacement or is dropped with the reason.
5. **A shadcn.io "pattern" becomes a real component.** Twenty of the pages are recipes with
   no file ("copy the demo and own it"). Canvas forbids styling at the call site, so a recipe
   an app restyles cannot exist here. Each becomes a kit component with a typed API, unless an
   existing Canvas component already owns the job (then the phase extends that component).

## 2. Scope: 46 phases, one per shadcn.io component

The shadcn.io catalog lists 175 components and says its AI group holds 44. Reading the
pages found 46 that belong to the AI chat family: the 42 first listed plus Audio Player,
File Tree, Environment Variables and Package Info. Code Block is tagged Typography on
shadcn.io, not AI; it is in scope because more than a dozen AI components are built on it. The count is
two over the stated 44 and that difference is unresolved; nothing in the list is in doubt as
an AI chat part.

`Kind`: **New** is a new kit component; **Extension** changes an existing kit component;
**Recomposition** rebuilds an existing component on the new parts with its public API kept;
**Gap analysis** compares against an existing component and lists only real gaps.

| # | shadcn.io component | Canvas exports | Kind | Tier and directory | Docs slug | Depends on |
|---|---|---|---|---|---|---|
| 01 | Trace | `Trace`, `TraceLine` | New | `src/molecules/trace/` | `trace` | none |
| 02 | Code Block | `CodeBlock` | Extension | `src/molecules/code-block/` | `code-block` (exists) | none |
| 03 | Message Scroller | `MessageScroller`, `MessageScrollerItem` | New | `src/organisms/message-scroller/` | `message-scroller` | 02 |
| 04 | Bubble | `Bubble`, `BubbleGroup` | New | `src/atoms/bubble/` | `bubble` | none |
| 05 | Message | `Message`, `MessageGroup` | New | `src/molecules/message/` | `message` | 02, 04 |
| 06 | Attachment | `Attachment`, `AttachmentGroup` | New | `src/molecules/attachment/` | `attachment` | 04, 05 |
| 07 | Prompt Input | `ChatComposer` | Extension | `src/organisms/chat/` | `chat` (exists) | 06 |
| 08 | Chat | `Chat`, `ChatThread`, `ChatMessage` | Recomposition | `src/organisms/chat/` | `chat` (exists) | 01, 02, 03, 04, 05, 06, 07 |
| 09 | Reasoning | `Reasoning` | New | `src/molecules/reasoning/` | `reasoning` | 01 |
| 10 | Tool | `ToolCall` | New | `src/molecules/tool-call/` | `tool-call` | 01, 02 |
| 11 | Confirmation | `Confirmation` | New | `src/molecules/confirmation/` | `confirmation` | 10 |
| 12 | Chain of Thought | `ChainOfThought` | New | `src/molecules/chain-of-thought/` | `chain-of-thought` | 01, 10 |
| 13 | Subagent | `Subagent` | New | `src/molecules/subagent/` | `subagent` | 01, 10 |
| 14 | Task | `Task` | New | `src/molecules/task/` | `task` | 01 |
| 15 | Plan | `Plan` | New | `src/molecules/plan/` | `plan` | 01 |
| 16 | Queue | `Queue` | New | `src/molecules/queue/` | `queue` | 01 |
| 17 | Checkpoint | `Checkpoint` | New | `src/molecules/checkpoint/` | `checkpoint` | 04, 05 |
| 18 | Sources | `Sources` | New | `src/molecules/sources/` | `sources` | 01 |
| 19 | Inline Citation | `InlineCitation` | New | `src/molecules/inline-citation/` | `inline-citation` | 18 |
| 20 | Suggestion | `Suggestions`, `Suggestion` | New | `src/molecules/suggestions/` | `suggestions` | 06 |
| 21 | Model Selector | `ModelSelector` | New | `src/molecules/model-selector/` | `model-selector` | 07 |
| 22 | Context | `ContextMeter` | New | `src/molecules/context-meter/` | `context-meter` | 07, 19 |
| 23 | Message Branch | `MessageBranch` | New | `src/molecules/message-branch/` | `message-branch` | 04, 05 |
| 24 | Persona | `Persona` | New | `src/atoms/persona/` | `persona` | none |
| 25 | Open in Chat | `OpenInChat` | New | `src/molecules/open-in-chat/` | `open-in-chat` | 02, 21 |
| 26 | Terminal | `Terminal` | New | `src/molecules/terminal/` | `terminal` | 01, 02 |
| 27 | Stack Trace | `StackTrace` | New | `src/molecules/stack-trace/` | `stack-trace` | 01, 02, 26 |
| 28 | Test Results | `TestResults` | New | `src/molecules/test-results/` | `test-results` | 01, 02, 26 |
| 29 | Commit | `Commit` | New | `src/molecules/commit/` | `commit` | 01, 02 |
| 30 | File Tree | `FileTree` | New | `src/molecules/file-tree/` | `file-tree` | 29 |
| 31 | Package Info | `PackageInfo` | New | `src/molecules/package-info/` | `package-info` | none |
| 32 | Environment Variables | `EnvironmentVariables` | New | `src/molecules/environment-variables/` | `environment-variables` | 02 |
| 33 | Sandbox Run | `SandboxRun` | New | `src/organisms/sandbox-run/` | `sandbox-run` | 01, 02 |
| 34 | Generated Image | `GeneratedImage` | New | `src/molecules/generated-image/` | `generated-image` | 01 |
| 35 | Artifact | `Artifact` | New | `src/organisms/artifact/` | `artifact` | 02 |
| 36 | Agent | `AgentCard` | New | `src/organisms/agent-card/` | `agent-card` | 02 |
| 37 | Schema Display | `SchemaDisplay` | New | `src/organisms/schema-display/` | `schema-display` | 01 |
| 38 | Code Editor | `CodeEditor` | New | `src/molecules/code-editor/` | `code-editor` | 02 |
| 39 | Canvas | `FlowEditor` (existing) | Gap analysis | `src/organisms/flow-editor/` | `flow-editor` (exists) | 01 |
| 40 | Web Preview | `WebPreview` | New | `src/organisms/web-preview/` | `web-preview` | none |
| 41 | Sandbox | `Sandbox` | New | `src/organisms/sandbox/` | `sandbox` | 38, 40 |
| 42 | Transcription | `Transcription` | New | `src/molecules/transcription/` | `transcription` | none |
| 43 | Audio Player | `AudioPlayer` | New | `src/molecules/audio-player/` | `audio-player` | 42 |
| 44 | Voice Selector | `VoiceSelector` | New | `src/organisms/voice-selector/` | `voice-selector` | none |
| 45 | Speech Input | `SpeechInput` | New | `src/molecules/speech-input/` | `speech-input` | 07 |
| 46 | Mic Selector | `MicSelector` | New | `src/organisms/mic-selector/` | `mic-selector` | 44, 45 |

Rules for this table:

- **The numbers, the shadcn.io names and the Canvas export names are fixed.** Every phase
  refers to another phase's exports by the names above. A phase that wants a different name
  keeps using this one and proposes the rename in its section 12.
- **The tier, the companion exports and the dependencies are provisional.** The phase
  confirms the tier by composition (`briefs/kit-conventions.md` section 1.1), may add a
  companion export or a data type its API needs, and must correct `Depends on` to what the
  design actually uses. Any correction is stated in the phase header and section 12.
- **The file name** is `phases/NN-<shadcn-slug>.md`, with the shadcn.io slug (for example
  `10-tool.md`, `22-context.md`), so a phase is found from the page it converts.
- **`Depends on` lists every phase whose new work this phase uses**: what the component
  imports, and what its tests, its docs examples and the docs pages it edits render or
  change. The reason in the header says which. A dependency is on a phase's NEW work: using
  `CodeBlock` as it ships today is not a dependency on phase 02; using `maxLines` is. Filing
  order (`after` anchors) and joining a showcase card are ordering, not dependencies. Showing
  a part inside a thread needs phase 08's `body` slot, which every phase from 09 on may
  assume has landed; that is not repeated in the column. The column above is the phase
  headers' final value.
- **Order of work.** Phases land in number order. 01 to 08 are the foundation: every later
  phase builds on at least one of them. From 09 on, a phase needs only the phases named in
  its `Depends on`, so independent phases may be worked in parallel.

### Why these names

The shadcn.io name is kept so a reader can go from a page to the Canvas component, except:

- `ToolCall`, not `Tool`: "Tool" names nothing a reader can picture and sits one letter
  from `Tooltip`.
- `ContextMeter`, not `Context`: "Context" means a React context everywhere else in the kit.
- `AgentCard`, not `Agent`: the component is a card that describes an agent; `Subagent`
  shows a run.
- `Suggestions` and `Suggestion`: the row and its chip, a parent and item pair.
- No `PromptInput`: the kit's composer is `ChatComposer`, and one job has one component.
- No `Canvas`: the name is the package, and `FlowEditor` already owns the job.
- No `Chat` replacement: `Chat` keeps its name and public API and is rebuilt inside.

No alias is exported for any shadcn.io name.

## 3. API grammar every phase uses

1. **One component with props, not a trio of parts.** shadcn.io splits a component into
   `Root`, `Trigger`, `Content`, `Title` parts. Canvas takes those as props and slots on one
   component (`Collapsible` is the precedent: `title`, `description`, `trigger`, children as
   the body, `src/molecules/collapsible/collapsible.shared.tsx`). A parent and item pair is
   used only for a real list (`Trace` and `TraceLine`, `Suggestions` and `Suggestion`).
2. **Fixed shape takes data, free content takes children.** Where the shadcn.io pattern has
   a known data shape (plan steps, test suites, stack frames, changed files, sources, voices),
   the Canvas component takes a typed array of plain objects, as `Steps` (`steps`), `Feed`
   (`items`) and `StackedList` do. Where it holds arbitrary content (a trace line's output, a
   bubble's text, an artifact's body), it takes `children`.
3. **Status is boolean props with a precedence.** `status="running"` becomes `running`. The
   shared set is `running`, `error`, `pending`, with no prop meaning done. Precedence when
   several are passed: `error`, then `running`, then `pending`. In a data array the same
   words are optional boolean fields on the item (`{ title, running: true }`), as
   `ChatMessageData.streaming` and `error` already are (`src/organisms/chat/chat.shared.tsx:84,96`).
   Two words, two meanings: `running` is a unit of work in progress (a tool call, a step, a
   test run); `streaming` is content still arriving (the text of a reply, the output of a
   `CodeBlock`, the composer while a reply is produced), the word `ChatMessageData` already
   uses. A component that shows both takes both. A file card keeps its own words
   (`uploading`, `processing`), because neither is a run. No status prop means done. `pending`
   also covers "asked for, nothing has arrived yet". The domain words the phases share:
   `denied` (10, 45, 46), `failed` and `skipped` for test data (28), `unsupported` (45, 46),
   `warning` and `full` (22, 40), `approving` and `denying` (11); file changes are `added`,
   `modified`, `deleted`, `renamed` (29, 30; precedence deleted, added, renamed, modified);
   dependency changes are `added`, `removed`, `major`, `minor`, `patch` (31). A word that
   depends on a count is a `format<Part>` function (27, 28).
4. **Style choices are flat booleans on axes** (intent, size, density, state), each with a
   documented precedence. No string enum for a style, a size, a tone, a side or a status. A
   side is `end` (start is the default), never `align="end"`. `tiny` is the kit's existing
   step under `small` (`Avatar`, `Badge`, `Swatch`, `Kbd`), and wins over it. A boolean that
   switches something on defaults to off, because a flat boolean cannot switch a default off
   (`showJump` on `MessageScroller`); a behaviour that is always on is named as such in the
   phase's section 12. A state the app controls (`open`, `streaming`, `running`) is a value
   and may be passed `false`; a style boolean never is. Where both sizes are
   passed, a component follows the precedence of the kit control it renders through and
   says which.
5. **Text goes through the component.** The title is `title` or `children`, the muted
   second line is `description`, a short trailing value (a duration, a count, a diff stat)
   is `detail`, the name `DropdownItem` already uses for it
   (`src/atoms/dropdown/dropdown.shared.tsx:44-74`). A component owns the typography and
   truncation of its own text. No `Typography` is hand-composed beside a control.
   `description` is a `string` where the component truncates it or composes it into an
   accessible name (`Message`, `Attachment`), and a `ReactNode` only on a control that owns a
   label anatomy. The text another control copies is `copyValue`, the name `CodeBlock` and
   `DescriptionList` use. Accessible names follow the kit: `label` names a list or a
   transcript (`Feed`, `StackedList`, `ChatThread`, `Trace`, `MessageScroller`,
   `AttachmentGroup`); `accessibilityLabel` overrides the name of one element or of a group
   wrapper (`Button`, `Chip`, `AvatarGroup`); `<part>Label` names a control inside the
   component (`sendLabel`, `stopLabel`, `jumpLabel`, `removeLabel`), which is also how an app
   localises a built-in word. A name that is never drawn is `accessibilityLabel`, never
   `label`. An inner list is named by the component's `label` when the list is the whole
   body, and by `<part>Label` when the component has other content beside it.
6. **Disclosure is controllable.** `open`, `defaultOpen`, `onOpenChange(open)`, and
   `disabled` where a trigger can be inert. Selection is `value`, `defaultValue`,
   `onValueChange(value)`. Typed text is reported through `onChangeText`, as every kit
   field does. A named inner disclosure is `<part>Open`, `default<Part>Open`,
   `on<Part>OpenChange`; a set of open rows is `expanded`, `defaultExpanded`,
   `onExpandedChange`; `collapsed` is the off word for a surface that starts open.
7. **Icons.** A glyph the kit ships is named by `icon?: IconName`, as `Feed`, `Dropdown`
   and `Tabs` take it. A mark the app owns (a provider logo, a file thumbnail) is a
   `ReactNode` slot. The kit ships no third-party logo: model, provider and app marks always
   arrive from the app. The slot names are fixed across the family: `mark` is a small
   app-owned node in the place of `icon` (a favicon, a provider or model logo; it wins over
   `icon`, is hidden from assistive technology and is never tinted); `media` is the thumbnail
   or preview region of a card (`Attachment`); `avatar` is a person or an agent. An existing
   prop keeps its name (`ChatMessageData.providerIcon`).
8. **Layout.** A root declares FILL or HUG (`src/style/sizing.ts`) and takes `LayoutStyle`
   at most. No component sets its own width; a cap belongs to the layout parent or the
   measure axis.
9. **The app owns the work, the component owns the drawing.** No component tracks a tool
   call, derives a parent's status from its children, uploads a file, calls a model or
   records audio. The app passes state in and receives intent through callbacks, as
   `ChatComposer`'s `onAttach` does today.
10. **State lives in the title words.** A screen reader hears no colour and no shimmer, so
    every status line's examples and docs use tense for state ("Running pnpm build", "Ran
    pnpm build", "Failed to run pnpm lint"). `running` and `streaming` also set the busy
    accessibility state. `error` and `pending` have no accessibility state on a button, a
    link or plain text, so they rest on the words alone (phase 01, section 12). `ChatComposer`
    sets no busy state for `pending` or `streaming`: the thread carries it. On the web
    `AccessibilityInfo.announceForAccessibility` is an empty function in React Native Web, so
    a result that must be spoken there needs the live pair the kit already uses
    (`accessibilityLiveRegion` with `aria-live`, `src/molecules/alert/alert.shared.tsx:299-300`)
    or is carried by the control's changed name, as the copy control does.
11. **Links and press lines.** `href` makes a real link; `external` (with `href`) opens it
    outside the app on every platform and says so in the accessible name; `onPress` alone is
    a press target for something the app opens. With both `href` and `onPress`, the handler
    runs first and may prevent the default to route in the app; an external link then still
    opens through `Linking`. This is phase 01's rule for `TraceLine`, and every later link in
    the family follows it. (`Button` drops `onPress` when `external` is set; the family does
    not copy that.) The handler's event is a required `GestureResponderEvent`; an external
    link's name ends "opens in the browser"; a link whose content is elements, not text, needs
    `accessibilityLabel`; and no component exposes `hrefAttrs`, which is a web-only bag.
12. **A companion data type takes the kit's suffix for what it describes**: `<Component>Item`
    for a row the app passes (`FeedItem`, `DropdownItem`, `StackedListItem`),
    `<Component>Action` for an action (`ToastAction`, `GridListAction`, `ActionSheetAction`),
    `<Component>Option` for a choice (`SelectOption`), `<Component>Handle` for a ref handle
    (`ToastHandle`), `<Component><Method>Options` for a handle method's option bag
    (`ToastOptions`), or a plain domain noun where one reads better (`Step` for `Steps`). Only
    `Chat`'s existing types end in `Data`; no new type does. A props type ends in `Props`.
    An action item carries its own handler: `{ icon, label, onPress?, disabled?, selected? }`,
    as `ToastAction`, `ActionSheetAction`, `GridListAction` and phase 02's `CodeBlockAction`
    do. No new component takes an `id` with `onAction(id)`; `ChatMessageData.actions` with
    `onAction(messageId, actionId)` stays as it is.

## 4. Foundation API sketches

These sketches let later phases reference the foundation before it is built. Each is owned
by the phase named in its heading, and the phase file wins. Phases 01 to 07 are written:
their section 4 is collected in `briefs/foundation-api.md`, which is the reference every
later phase reads. The notes marked **Settled** below record where a foundation phase
changed a sketch.

### 4.1 Trace (phase 01)

```tsx
<Trace label="Agent steps">
  <TraceLine icon="terminal" title="Ran pnpm install" detail="2.1s" />
  <TraceLine running live title="Running pnpm build">
    <CodeBlock terminal>{output}</CodeBlock>
  </TraceLine>
  <TraceLine error title="Failed to run pnpm lint" />
  <TraceLine pending title="Run pnpm test" />
  <TraceLine icon="globe" title="react.dev" href="https://react.dev" />
  <TraceLine icon="fileText" title="Edited button.tsx" detail="+48 -12" onPress={openDiff} />
</Trace>
```

- A line's kind follows from what it is given: `children` make it expandable (a button with
  an expanded state and a chevron); `href` makes it a link (a trailing arrow, an external
  link says so to a screen reader); `onPress` makes it a press line for an overlay the app
  owns (a `Dialog`, a `Drawer`); none of the three leaves static text that Tab skips.
- Status: `running`, `error`, `pending` (section 3.3). The line draws its own status: the
  running treatment on the title (section 7), destructive ink on the title and chevron for
  `error`, faded ink for `pending`.
- `title` is the label, `detail` the trailing value that never shrinks (the title truncates
  first), `icon` the leading glyph.
- Disclosure: `open`, `defaultOpen`, `onOpenChange`, `disabled`. Closed content keeps its
  state. `live` opens the line while it is `running` and folds it when the run ends, unless
  the reader has toggled it; the reader's choice then wins. The same rule is available to
  other kit components as an internal hook (`useLiveDisclosure`), not as a public export.
- `Trace` is the list: even spacing, list semantics, an optional `label`. It adds no live
  region. Lines nest (a line's children may hold another `Trace`).
- `Reasoning`, `ToolCall`, `ChainOfThought`, `Subagent`, `Task`, `Plan`, `Queue`,
  `Sources`, `Terminal`, `StackTrace` and `TestResults` render through `Trace` and
  `TraceLine`. None of them repaints a status line.
- **Settled by phase 01:** `mark` (an app-owned leading node, section 3.7), `external` and
  `accessibilityLabel` are added; a line with non-empty `children` is expandable and wins
  over `href` and `onPress`; closed content mounts at the first open and then stays mounted;
  the line keeps the app's glyph while running (no spinner swap); the running treatment is
  an opacity loop on one shared channel (`RunningText`, kit-internal).

### 4.2 Code Block (phase 02)

`CodeBlock` keeps its API (`src/molecules/code-block/`). Phase 02 adds what the AI parts
need and what the shadcn.io Code Block has that Canvas lacks: a height cap with vertical
scrolling for tool and command output, output that follows its end while it streams, ANSI
handling for command output, more grammars, header actions, a footer and copy feedback
(per-line highlight and diff markers already exist). Phase 02 also lifts the clipboard write
out of `CodeBlock` (`code-block.shared.tsx:341-352`, its guard at `:325-339`) into a shared
internal module with a copy hook (copied for two seconds, then back), which `Message`,
`Commit`, `EnvironmentVariables`, `Artifact` and `CodeEditor` reuse.

**Settled by phase 02:** the output props are `maxLines`, `follows`, `streaming`, `ansi`
and `error`; no public copy control is exported (the hook `useCopy` is kit-internal, in
`src/style/clipboard.ts`); the tail-follow hook moves out of `Chat` into
`src/style/tail-follow.ts` in this phase, because the capped output needs it first; the
copy result is spoken on iOS and Android and, on the web, carried by the control's changed
name (section 3.10).

### 4.3 Message Scroller (phase 03)

```tsx
<MessageScroller follows label="Messages" onReachStart={loadOlder} ref={scroller}>
  <MessageScrollerItem id={m.id} anchor={m.role === "user"}>{row}</MessageScrollerItem>
</MessageScroller>
```

- The scrolling transcript: a row marked `anchor` settles near the top with the end of the
  previous turn showing above it, and the reply grows into the space below.
- `follows` keeps the end in view while a reply streams and lets go when the reader scrolls;
  it resumes at the bottom, on the jump button, or on `scrollToEnd()`.
- Opening position, prepending older rows without moving the reader, a jump button, and a
  ref handle (`scrollToEnd`, `scrollToStart`, `scrollToMessage(id)`).
- Its engine imports the pure rules `atTail`, `followsAfterScroll` and `TAIL_TOLERANCE` from
  `src/style/tail-follow.ts` (phase 02 moves them there from `chat-scroll.ts` and
  `chat.logic.ts`) and keeps its own store, frame and mode; it is not built on the
  `useTailFollow` hook. `ChatThread` moves onto it in phase 08.
- **Settled by phase 03:** the jump button is built in but opt in (`showJump`), so
  `ChatThread` gains no button without deciding to; following releases by offset (the shipped
  `ChatThread` rule), not on any wheel, touch or key; under `list` the item is the list item;
  shadcn's hooks become the ref handle and callbacks, with no provider and no public hook;
  `streaming` marks a reply still arriving and sets only the busy state.
- Virtualization is out of scope for phase 03 and recorded there as a known limit.

### 4.4 Bubble and Message (phases 04 and 05)

```tsx
<MessageGroup>
  <Message end author="You" meta="10:42">
    <Bubble>Can you rename the button?</Bubble>
  </Message>
  <Message avatar={<Avatar … />} author="Assistant" footer={actions}>
    <Markdown>{reply}</Markdown>
  </Message>
</MessageGroup>
```

- `Bubble` is the coloured box around one piece of chat text. Side: `end`. Colour: one
  intent axis in the kit's words, with the hand-off's user bubble as the look of the default
  on the `end` side (`tools/v4/handoff/cv-kit-code3.js:119-139`). `ghost` drops the frame. A
  `reactions` slot hangs over an edge and the component owns the overlap. `onPress` or `href`
  makes the whole bubble a suggested reply.
- `Message` lays out one turn on the sender's side: `end`, an `avatar` slot, the `author`
  and `meta` line, the body as `children`, a `footer` slot for time, receipts and actions.
  It publishes its side so a `Bubble` inside needs no `end` of its own. It announces the
  sender. `MessageGroup` holds a run from one sender.
- Width caps follow the precedent in `src/organisms/chat/chat.styles.ts`
  (`ASSISTANT_COLUMN_MAX`, `ASSISTANT_GUTTER`) and the sizing rules: the cap is the row's.
- **Settled by phases 04 and 05:** a `MessageGroup` is one sender's run, so the sketch
  above is two groups (or two bare rows) in a column, not one group holding both sides; the
  width cap (86 percent, the hand-off's) sits on the bubble's own row node, and a `Message`
  caps nothing; `Message` owns a Copy action (`copyValue`, `onCopy`) on phase 02's hook, so
  phase 05 depends on 02 as well as 04; the typing indicator is the kit's three dots, moved
  out of `Chat` into `Message` and shared with it, shown by `streaming`; the status axis is
  `error` then `streaming`, and a `Message` takes no `running` and no `pending`; the side
  reaches a `Bubble` through `src/style/message-side.tsx`.

### 4.5 Attachment (phase 06)

```tsx
<AttachmentGroup label="Attached files">
  <Attachment name="report.pdf" description="PDF · 2.4 MB" uploading progress={0.4} onRemove={remove} />
</AttachmentGroup>
```

- A compact file card: thumbnail or type glyph, name, description, actions. State:
  `uploading`, `processing`, `error`, `pending`; precedence `error`, `uploading`,
  `processing`, `pending`.
- `progress` is a fraction from 0 to 1, the contract of `Progress.value`
  (`src/atoms/progress/progress.shared.tsx:111-116`). The action type is `AttachmentAction`
  (section 3.12).
- It draws a file and never uploads one. Its props line up with `ChatAttachmentData`
  (`src/organisms/chat/chat.shared.tsx:27`).
- `AttachmentGroup` is a horizontal scroller with faded edges. Phase 06 builds that scroller
  as a shared internal piece (`src/style/fade-scroller.tsx`, its numbers in
  `src/style/fade-scroller-look.ts`); `Suggestions` (phase 20) reuses it. The fade needs the
  colour behind it, which phase 06 publishes from the kit's surfaces (unknown backdrop, or a
  glass material behind, means no fade). A link card takes `href` and `external` (section
  3.11) and its extra actions are `AttachmentAction` items with their own `onPress`.

### 4.6 Prompt Input (phase 07)

`ChatComposer` gains: a stop control (`streaming` with `onStop`, the send button becomes
stop), attachment chips drawn by `Attachment`, a `tools` slot for `ModelSelector`,
`ContextMeter` and `SpeechInput`, and Enter to send (`chatSubmitsOnEnter`,
`src/organisms/chat/chat.logic.ts`). Every existing prop keeps its meaning, including
`footer`, which Argus uses for its own stop button. Pasting and dropping files have no React
Native primitive: the app keeps owning file picking through `onAttach`.

**Settled by phase 07:** Enter to send is opt in (`sendsOnEnter`) and applies on the web
with a fine pointer only, because React Native's key event on iOS and Android carries no
Shift and no composition state and cannot be cancelled (a native hardware keyboard would
need a native key-command module, an owner decision recorded in that phase); `tools` is an
action row under the editor, after the attach control; a control placed in `tools` is 32 px
tall at most, paints no content pane and holds no text field, names itself, and takes
`disabled` from the app (the rule phases 21, 22 and 45 follow); in the default layout the
staged files sit above the well, where the hand-off draws them; inside `Chat`, when `onStop`
is passed and `streaming` is not, the composer's state is derived from the messages'
`streaming`, and an explicit `streaming` wins, so no existing `Chat` changes.

### 4.7 Chat (phase 08)

- `ChatThread` is rebuilt on `MessageScroller`, rows on `Message` and `Bubble`, attachments
  on `Attachment`, activity rows on `TraceLine`, the composer per phase 07.
  `briefs/phase-08-obligations.md` collects what phases 01 to 07 require of phase 08. Two
  points it raises are phase 08's to settle: the terminal layout has a mono activity line and
  `TraceLine` has no mono face, so that layout may keep Chat-owned rows; and an interactive
  `TraceLine` is floored to the touch target on iOS and Android, where today's activity link
  keeps text height and uses hit slop.
- **One new slot connects every later part to a thread:** `body?: ReactNode` on
  `ChatMessageData`. It renders inside the row, under `content` when both are given, and a
  row may carry `body` alone. Order inside a turn is the order of rows, so text, a
  `ToolCall`, more text and `Sources` are four rows of one turn. There is no typed union of
  parts: `Chat` must not import every AI component (section 10). `body` sits outside the
  bubble, and a row that carries it gets a stretching content column, because a FILL part
  collapses in a content-sized one (`src/style/sizing.ts:236-241`).
- **Settled by phase 08** (its text is the contract; sections 4 and 6 there): `content` stays
  required and is `""` on a row that carries `body` alone; such a row draws the part with no
  bubble and no reply text, and draws the identity line only when the message names `author`,
  `provider` or `providerIcon`; rows of one turn keep the same-side gap; on an activity message
  `body` sits in the expanded panel; the thread is `MessageScroller follows list` with no
  `anchor` and no `showJump`; the terminal layout keeps Chat-owned rows; phase 08 also depends
  on 02 (it removes Chat's two re-exports of `src/style/tail-follow.ts`).
- **Where `body` renders** (phase 08, section 5): in the row's content column, directly
  under `content` and above the questions, the notice, the files and the actions, outside
  the bubble, with no padding, fill or cap from Chat. The stretching column is 86 percent of
  the thread in the default layout, the reading column less the 4 px inset in `assistant`,
  and the full width in `terminal`. A body-only row takes no caret and Chat adds no role,
  name or state to it. Phases 21, 22 and 45 meet Chat through the composer's `tools` slot
  instead, and the `small` triggers of 44 and 46 may sit there too: any kit control that
  meets phase 07's slot rule may.
- Nothing in the public API is removed or renamed. The hand-off look of `chat` is kept, and
  the open parity points (the streaming caret, the 150 ms stagger of the dots, the `rise`
  entrance) are settled in phase 08.
- Every later phase's section 9 shows its part inside a thread as a `body` row.

### 4.8 Hover card (phase 19, reused by 22)

shadcn.io's Hover Card opens on hover and focus and has no touch behaviour. Canvas extends
`Popover` (`src/atoms/popover/`): it opens on hover and focus where the pointer can hover
(`useHoverCapable`, `src/style/pointer.ts`) and on press everywhere, and it is a sheet on a
phone as every anchored overlay is. Phase 19 owns the extension; phase 22 reuses it.
**Settled by phase 19:** the prop is `opensOnHover`, the rule lives in
`src/style/hover-opening.ts` (`useHoverOpening`, `HOVER_OPENING`, a 150 ms open delay), and
`Popover`'s `trigger` also takes an element.

## 5. Shared work and who owns it

| Shared piece | Owner | Reused by |
|---|---|---|
| Status line (`statusOf`, `hasContent`), running treatment (`RunningText`, `TRACE_RUNNING`), `live` disclosure | 01 | 09, 10, 12 to 16, 18, 26, 27, 28, 33, 34, 39 |
| Left-to-right isolate `isolate(text)` in `src/style/isolate.ts` | 01 | 27, 29, 37 |
| Docs filing for many repository components, the first showcase card (section 9) | 01 | every New phase |
| Clipboard module (`src/style/clipboard.ts`, `useCopy`), copy feedback | 02 | 05, 25, 29, 32, 35, 38 |
| Output height cap (`OUTPUT_LINES`), follow-the-end, ANSI (`stripAnsi`), diff lines, grammars | 02 | 10, 26, 27, 28, 33, 36, 38 |
| Tail-follow module `src/style/tail-follow.ts` (`TAIL_TOLERANCE`, `atTail`, `followsAfterScroll`, `useTailFollow`) | 02 | 03 imports the three pure exports; 08 removes Chat's two re-exports and moves the six hook tests |
| Anchoring, prepend restore, jump button, the scroller's ref handle | 03 | 08 |
| Side context (`end`), `src/style/message-side.tsx`: `Message` publishes it, and phase 05 adds the read to `Bubble` | 05 | 08, 23 |
| Horizontal scroller with faded edges (`src/style/fade-scroller.tsx`, numbers in `src/style/fade-scroller-look.ts`), the backdrop publish it reads (`useBackdropFill`) | 06 | 07, 08, 20 |
| Typing indicator (the three dots and their timing table) | 05 | 08 |
| Composer `tools` slot, stop control | 07 | 21, 22, 45 |
| Row `body` slot | 08 | every phase from 09 that shows its part in a thread (not 21, 22, 44, 45, 46) |
| Chat motion tables `src/organisms/chat/chat.motion.ts` | 08 | none |
| Host of an address, `urlHost` in `src/style/url-host.ts` | 18 | 19 |
| Hover and focus opening: `useHoverOpening`, `HOVER_OPENING`, `Popover` `opensOnHover` and its element `trigger` | 19 | 22 |
| `Chip` `suggestion` look | 20 | none |
| `Dropdown` item `mark` and the default trigger named by `triggerLabel` | 21 | 25 |
| File status letters, words and tones in `src/style/file-status.ts` | 29 | 30 |
| Code input surface `src/style/code-input/` | 38 | 41 |
| Web frame capability `src/style/web-frame/`, with the optional `react-native-webview` peer | 40 | 41 |
| Audio playback capability, the optional `expo-audio` peer | 43 | none (42 plays nothing; 44 leaves preview to the app) |
| `Command` item `id`, `checked`, `trailing`, and `Popover` `dense` | 44 | 46 |
| Speech capture contract and `MIC_TEXT` | 45 | 46 |
| New glyphs (`tools/icongen/icons.ts`, `bun run icons:gen`): `textWrap` (02), `flaskConical` (28), `imageOff` (34) | the phase named | none |
| A focus handle on `ChatComposer` | no phase (section 12, item 12) | 11, 17, 20 would use it |

A phase that needs a shared piece before its owner has landed states the dependency; it
does not build a private copy.

Every shared internal module is kit-internal: none is exported from `src/style/public.ts` or
the package root. `use-live-disclosure.ts` is exported from `src/style/index.ts`;
`clipboard.ts`, `tail-follow.ts`, `message-side.tsx`, `fade-scroller.tsx` and
`fade-scroller-look.ts` are imported by path. A later phase that adds one says which.

## 6. Look

- Every metric in a phase's section 5 is a token, a type role or a hand-off metric named in
  `briefs/kit-parts.md` sections 5.1 to 5.4, with its source line. No new colour, radius or
  type size is invented; a phase that needs one says so in section 12.
- Status inks are the kit's status colours (`statusColors`): destructive for `error`, the
  muted and subtle foregrounds for `pending` and secondary text.
- Code and command text is JetBrains Mono through the `CodeBlock` and Typography code roles.
- The 10 px text floor and the touch target floor apply
  (`test/touch-target-coverage.test.ts`).
- **Platforms.** None of these jobs has an iOS or Material 3 control, so under design
  language rule 4 every new component's iOS and Android skin is the v4 web look in the
  platform's own face. Each still ships `.ios.tsx` and `.android.tsx` entries that inject
  the platform's parts (`Button`, `Dropdown`, `Switch`, `Popover`), so a composed control
  keeps its native shape and an overlay becomes a sheet on a phone. `PLATFORM-REFERENCES.md`
  gets a row per component saying so.

## 7. Motion

- Machinery: the kit has no Reanimated. Loops run on `LoopView` and `createLoopChannel`
  (`src/style/loop.tsx`), which animate opacity and transforms only; one-shot transitions
  use `Animated` with the native driver; a height reveal uses `LayoutAnimation` as
  `Collapsible` does (`src/molecules/collapsible/collapsible.shared.tsx:238`).
- **The running treatment.** shadcn.io sweeps a gradient across the running title with
  CSS. `LoopView` cannot animate a background position, and `Skeleton` already stands in for
  the hand-off's `shimmer` keyframe with an opacity pulse on one shared channel
  (`src/atoms/skeleton/`). Phase 01 gives the running title the same kind of opacity loop on
  one shared channel, unless it proves a `react-native-svg` sweep that runs off the React
  render cycle on all three platforms. Every running line in every component uses that one
  treatment.
- Reduce Motion: every loop holds still and every reveal lands at once. State stays
  readable because it is in the words (section 3.10).
- Timing constants live in one table per effect, never in a public prop. A table that goes
  through the tuning harness sits in a file of its own in the component's directory
  (`src/molecules/trace/trace.motion.ts` holds `TRACE_RUNNING`), as `src/style/selected-card.ts`
  and `src/style/identity-hue.ts` do for theirs, and that file is what `.tuning-harness.json`
  lists. The table of a `src/style` piece sits beside that piece
  (`src/style/fade-scroller-look.ts`). A skin module is never listed as a tuning source: every later edit to a gap or an
  ink would then need an evidence row. A loop moved unchanged from existing code (the typing
  dots) keeps its table beside its skin and enters the harness only when its numbers change.
  Literal durations for functional transitions stay inside the 100 to 700 ms rule the source
  tests enforce; a loop names its length `period`, which that rule does not read; a long
  illustration loop (Persona) is a reference illustration and records its period in its table.
- An effect judged by eye (the running treatment, Persona's states, the listening ring of
  `SpeechInput`, the placeholder of `GeneratedImage`) goes through the tuning harness: a
  reference card, a harness route under `docs/src/app/(home)/testing/`, its tunable file
  listed in `.tuning-harness.json`, and a shipped-surface evidence row in
  `tools/native/liquid-motion.md` before a push.

## 8. Materials

- A line of text in content (a trace line, a citation chip's text, a transcript) paints no
  pane and inherits its surroundings.
- A card or panel (`Artifact`, `Commit`, `AgentCard`, `SchemaDisplay`, `PackageInfo`,
  `EnvironmentVariables`, `SandboxRun`, `Confirmation`, `Attachment`, `Bubble`) is a content
  pane: `GlassSurface` or `GlassPane` with `layer="content"`, inner fills through
  `innerFill`.
- A control is whatever kit control it composes (`Button`, `Chip`, `Switch`); no component
  paints a control surface of its own.
- An overlay is the kit overlay it composes (`Popover`, `Dropdown`, `Dialog`, `Command`),
  which already picks its layer.
- No glass is hand-painted. Solid mode is the complete appearance: with glass off the tree
  holds no material node.
- Each phase adds its entry to `tools/materials/manifest.ts` with its role and
  verification obligation and runs `bun run check:materials`.

## 9. Docs

- **One docs page per New phase**, at `components/<docs slug>`, written in the component's
  `.md`. An Extension, a Recomposition and the Gap analysis update the existing page.
- **Filing.** New components are not in the hand-off, so each is declared in
  `tools/v4/repository-components.ts`. They are filed in the AI room,
  where `chat` is. `after` is the docs slug of the nearest lower-numbered phase that added a
  page and has landed, or `chat` when none has. The derivations splice entries in declaration
  order into the list they are building (`tools/v4/derive-detail-specs.ts:229-235`), so a
  repository slug can follow another repository slug.
- **Declaration order is rail order.** Two tests compare the rail with
  `Object.keys(REPOSITORY_COMPONENTS)` (`test/docs-library.test.ts:84`,
  `test/detail-presentation.test.ts:51`). The family is filed after `chat`, which comes
  before `board` and `flow-editor` in the rail, so every AI entry is declared BEFORE the
  `flow-editor` entry in `REPOSITORY_COMPONENTS` and `REPOSITORY_KEYBOARD`, in phase order,
  and its `ENTRIES` row in `docs/src/core/data/components.ts` sits in the same relative
  order. Each entry's `after` names the entry declared directly before it (the first is
  `after: "chat"`). A phase that lands out of order inserts its entry at its place and
  re-points the next entry's `after`. Appending after `flow-editor` fails both tests. Entries
  are written inside the object literal at their place, never assigned afterwards. A phase
  adds a `REPOSITORY_KEYBOARD` row only when its spec names a keyboard key of its own; a spec
  that reuses a hand-off key (`button`, `none`) adds none, because the derivation throws on a
  duplicate (`tools/v4/derive-detail-specs.ts:304-305`).
- **Showcase cards.** Four cards on the AI page hold the family, each created by the
  first phase that needs it and extended by the later ones. A repository card must sit
  directly after the card it names, may link only declared slugs, and every repository
  component must be linked from a card (`test/docs-showcase.test.ts:55-68`), so they chain and
  every New phase joins one:

  | Card id | Created by | `after` | Title | Demo component | Links |
  |---|---|---|---|---|---|
  | `c-agent-trace` | 01 | `c-chat` | Agent trace | `AgentTraceCard` | trace, reasoning, tool-call, confirmation, chain-of-thought, subagent, task, plan, queue, checkpoint, sources, inline-citation |
  | `c-conversation` | 03 | `c-agent-trace` | Conversation | `ConversationCard` | message-scroller, bubble, message, attachment, suggestions, model-selector, context-meter, message-branch, persona, open-in-chat |
  | `c-agent-output` | 26 | `c-conversation` | Agent output | `AgentOutputCard` | terminal, stack-trace, test-results, commit, file-tree, package-info, environment-variables, sandbox-run, generated-image, artifact, agent-card, schema-display, code-editor, web-preview, sandbox |
  | `c-voice` | 42 | `c-agent-output` | Voice | `VoiceCard` | transcription, audio-player, voice-selector, speech-input, mic-selector |

  Every card is declared in `REPOSITORY_CARDS` in page order, before `c-flow-editor`, with
  `page: "ai"` and `full: false`; it takes the tile, frame and subsection of the card it
  follows (the AI section uses a single card grid). Its demo component lives in
  `docs/src/sections/ai.tsx`, which must contain the literal `id="<card id>"`. The creating
  phase declares the card with its own slug as the only link, writes `meta`, and builds the
  demo as ONE scene (an agent run; an exchange; what an agent made; a recording with its
  transcript). A joining phase appends its docs slug to `links` and its component name to
  `groupNames`, and adds its part to the scene only where it fits in a line or two of the
  demo; otherwise it adds the link and the name and leaves the scene alone. A card's demo is
  never a gallery of every linked component.
- Examples use kit components only, pass no style, and follow
  `.agents/skills/canvas-example-style`.
- **Native docs show their own platform only** (design language rule 9): no example names
  the other mobile platform or its vendor; `test/docs-platform-content.test.ts` scans for it.
- After the page: `bun run v4:specs`, `bun tools/v4/derive-showcase.ts`, `bun run docs:gen`,
  `bun run agent-docs:gen`.

## 10. Package, size and compatibility

- **One package.** Everything ships in `@nannier/canvas` from this repository. No
  `packages/*`, no sibling package, no second published entry.
- **Size.** The whole-kit ceiling is `JS_MAX_GZIP = 323_584` in `scripts/check-size.ts:153`
  and the last recorded build is 306,788 / 307,727 / 308,626 B gzip (web / iOS / Android),
  so about 15 KB of headroom remains and 46 phases will pass it. The file records every
  earlier raise with measured before and after figures. Each phase measures the three
  builds before and after, and when it crosses the ceiling raises it in the same commit with
  a comment in that form. The named-import budgets (`NAMED_IMPORT_BUDGETS`,
  `scripts/check-size.ts:381`) do not move: no common component may import an AI component.
  `Chat` imports only the five parts it is rebuilt on and their own modules
  (`MessageScroller` with its item, `Message` with its typing line, `Bubble`, `Attachment`
  with its group, `Trace` with `TraceLine`); every other part reaches a thread through
  `body`. `Chat`'s Markdown keeps drawing a fenced block as it does today
  (`src/organisms/chat/markdown.shared.tsx:59`): rendering fences through `CodeBlock` would
  put its grammars into every app that imports `Chat`, and is decision 8 in section 12.
- **Capabilities.** The kit draws and manages interaction state; a device capability
  arrives from the app through callbacks and data by default, as file picking does today. An
  optional peer is added only where the kit must own the mechanism to be of use (playing
  audio, rendering a page), behind a guarded `require` placed directly in a `try`
  (`src/atoms/qrcode/qrcode.shared.tsx:13-22`), with a complete fallback at the same
  footprint when the module is absent. Phases 40 to 46 state their choice in the header.
- **Compatibility.** Argus (`/Users/bnannier/Workspaces/argus`, pinned to 4.7.0) uses
  `assistant`, `flush`, `meta`, `activity`, the question props, `actions`, attachments,
  `providerIcon`, `footer` and `emptyState`. All keep working unchanged. The Wizard's
  `assistant` body imports `ASSISTANT_COLUMN_MAX` and `ASSISTANT_GUTTER` from
  `chat.styles.ts`; those stay.
- **Changesets.** One per commit, naming only `@nannier/canvas`. A new public component is
  a `minor` with the justification sentence; an extension is `patch`, or `minor` when it adds
  a user-visible option (`briefs/kit-conventions.md` section 15). No phase is a major.

## 11. How a phase is verified

- No CI run and no push during a phase. Run the focused checks only: the type check, the
  component's own tests, and the registry tests the phase touched
  (`briefs/kit-conventions.md` sections 13.2 and 16).
- Look at it: web, iOS and Android; light and dark; solid and glass; phone and desktop
  widths; the docs page and the showcase card.
- A finished phase reports with the Preview block (Web, iOS, Android links to its docs
  route).
- Commits use the repository's author identity with no AI trailer or generated-by line.
- Two audit rules every New phase meets (found while planning the foundation): a component
  whose source reads `useHover` is added, in slug order, to the hard-coded list in
  `tools/audit/state-recipes.test.ts:152` and owes a hover recipe or exemption; and
  `disabled` handed to an injected kit part is a disabled-state signal
  (`tools/audit/interaction-signals.ts:36-46`), which rules out a static state-recipe entry.
- Interaction evidence is matched by exact test title (`tools/interactions/check.ts:13-17`):
  the title registered in `tools/interactions/registry.ts` is the literal title of an active
  `test` or `it`, never one that is skipped.

## 12. Decisions the owner still has to make

Each has a recommended default that the phases already follow, so work is not blocked.

1. **Size ceiling.** On 2026-12-06 the owner authorized measured whole-kit increases per phase. Build with the pinned toolchain, record all three platforms, and update the whole-kit budget only when required. The phase 02 maximum is 331,971 bytes on Android. Named-import budgets keep their existing limits.
2. **Web page rendering in WebPreview and Sandbox.** On 2026-12-06 the owner chose the open-in-browser fallback for both components on web. Render the framed address and an accessible open action. Native builds use the guarded platform web view where available.
3. **New optional peers.** Recommended: `react-native-webview` (phase 40) and `expo-audio`
   (phase 43), both optional behind guarded requires. The docs app installs both, so its
   store builds carry them. Speech recognition, microphone
   listing and voice preview stay app-owned (phases 44, 45, 46).
4. **Docs room.** The owner chose a dedicated AI room at `/ai`.
5. **Short domain names.** `Task`, `Plan`, `Queue`, `Commit`, `Message`, `Sources` and
   `Terminal` are plain nouns in the kit's flat namespace. Recommended: keep them, one to one
   with shadcn.io and in the kit's plain-noun style. The alternative is a shared prefix.
6. **Hand-off parity for `chat`.** The hand-off draws a streaming caret, a 150 ms stagger on
   the thinking dots and a `rise` entrance that the kit's `Chat` does not all implement
   today. Recommended: phase 08 matches the hand-off, as the v4 visual authority requires.
   Two details need the owner's eye: the `rise` entrance is used on the Templates page's chat
   rows (`tools/v4/handoff/Canvas v4.0.0 Templates.dc.html:176`) and not by the Component
   page's chat renderer (`tools/v4/handoff/cv-kit-code3.js:128-139`), and the hand-off's row
   gap is 12 where the kit's thread uses 14.
7. **The count.** shadcn.io states 44 AI components and this plan has 46. Recommended: keep
   all 46; dropping any is a one-line change to this table.
8. **Fenced code inside a reply.** `Chat`'s Markdown draws a fence as plain mono text on a
   wash, as the hand-off does. No phase changes that. Recommended: leave it; an app that wants
   a highlighted, copyable block passes a `CodeBlock` as a `body` row. Rendering fences through
   `CodeBlock` is a follow-up with a size cost in every app that imports `Chat`.
9. **Enter to send on a hardware keyboard on iOS and Android.** It needs a native key-command
   module (phase 07, section 12). Recommended: not in this plan; Enter sends on the web with a
   fine pointer when the app passes `sendsOnEnter`.
10. **Touch height of interactive trace lines.** On iOS and Android an expandable, link or
    press line is floored to 44 and 48 so it can be hit; a static line stays text height
    (phase 01, section 12). In `Chat` that makes today's activity links taller on phones.
    Recommended: accept it for `Trace`, and let phase 08 decide whether `Chat`'s activity rows
    keep their present text height with hit slop.
11. **A failed copy on the web.** It shows in the control's name and glyph and is not spoken,
    because React Native Web has no announcement call. Recommended: accept; a live region can
    be added to the copy control later without an API change.
12. **A focus handle on `ChatComposer`.** After an answered `Confirmation`, a restored
    `Checkpoint` or a sent `Suggestion` the focused row unmounts, and the composer cannot be
    focused from outside. No phase adds a handle; 11, 17 and 20 leave focus to the app.
    Recommended: add a backward-compatible `ChatComposerHandle` with `focus()` in phase 07.
13. **A web layout read for the prepend restore** (phase 03). A history prepend can paint one
    frame late on the web. Recommended: not yet; ship the measured restore and ask for one
    narrow synchronous read only if the harness shows the frame.
14. **Platform-forked internal modules.** `CodeEditor`'s editing surface (38) and
    `WebPreview`'s page surface (40) are kit-internal modules with `.ios` and `.android`
    forks, as `GlassSurface` is, not parts injected from the entries. Recommended: accept.
15. **Nodes inside `Markdown` text.** A citation chip in a sentence (19) and a caret after
    the last word (08) need `Markdown` to place a node in its runs. Recommended: not in this
    plan; the citation follows the paragraph and the caret sits on its own line.
16. **Visible changes to `Chat`.** The recomposition changes what Argus sees: activity type
    13/18 subtle to 14/20 muted, staged files above the well, the `fileText` glyph and 6 px
    gap on files, the terminal pending line 2 px lower, the empty state 7 px lower.
    Recommended: accept, and list them in phase 08's report.
17. **Built-in English words.** Recommended: English defaults with the overrides each phase
    lists; no full localisation pass in this plan.
18. **Public utilities.** Phase 30 exports `fileTreeFrom` and `fileTreeFolders`. Recommended:
    accept those two and no other helper.
19. **Third-party names in `OpenInChat`.** Its default table names six chat products as text,
    with no logo. Recommended: ship it; the alternative is an empty default.
20. **The docs audio sample.** On 2026-12-06 the owner authorized a short original sample generated locally for the playable Audio Player demo. Bundle it with the docs for the phase 43 examples and voice card.
21. **`FlowEditor` inside a scrolling page** (phase 39). Recommended: keep today's wheel and
    touch behaviour; a scroll-through mode is not in this plan.
22. **Native shape for `FileTree` and `WebPreview`.** Recommended: neither platform's outline
    or browser sheet counts as the control for these jobs; both keep the shared look.
23. **Values outside the hand-off.** Persona's 112 box and 1400 ms settle (24); derived
    light-scheme ANSI blue and magenta (02). Recommended: accept, each pinned by test or
    judged in the harness.
24. **Two smaller API questions.** Whether `SandboxRun` starts open (it does, with
    `collapsed` to fold it), and whether any prop takes a `Date` (`WebPreview`'s console time
    does; `Commit` takes formatted text). Recommended: keep both as written.
