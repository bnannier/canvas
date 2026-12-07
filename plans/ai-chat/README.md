# AI chat components for Canvas: the plan

Track implementation and review in the [46-phase checklist](TODO.md).

All AI chat components belong in the **AI** docs section at `/ai`. Use the AI navigation group and room for each new phase. This supersedes earlier Surfaces & data placement instructions.

The plan was written on 2026-12-05 against Canvas 4.9.0 (`main` at `9f8fa0f0f`). The checklist tracks the implementation in this checkout. Each phase report records the checks that ran and any device verification still pending.

The owner asked for the AI chat components of shadcn.io to be converted to React Native
inside Canvas, as detailed phases, one phase per shadcn.io component. There are 46 phases.
Each is one file that an engineer or an agent can pick up and carry out: what the shadcn.io
component does, what Canvas has today, the Canvas API, the look, the behaviour, the motion,
the ordered work with every file and registry entry, how the part meets `Chat`, the tests,
the acceptance criteria and the open risks.

shadcn.io is the behaviour reference only. Its components are DOM, Tailwind and Base UI, the
install needs a sign-in and the site states no licence, so nothing is copied. Every component
is written from React Native primitives and existing kit components, runs on iOS, Android
and the web from one codebase, and looks like Canvas v4.

**Building it?** Start with [HANDOFF.md](HANDOFF.md): the debrief, the owner's later
instruction that every component must match shadcn.io visually, and the ordered visual
checklist.

## Read in this order

1. [DECISIONS.md](DECISIONS.md): what all 46 phases share. What "convert" means, the list
   and the fixed names, the API grammar, the foundation, who owns each shared piece, look,
   motion, materials, docs filing, size and verification. Section 12 holds the decisions that
   are the owner's; each has a default the phases already follow, so no phase waits on one.
2. The table below, to pick a phase.
3. The phase file. Its header table gives the kind, the exports, the directory, the docs
   page, what it depends on, its size and any new capability. Then twelve sections, the same
   in every file ([briefs/phase-template.md](briefs/phase-template.md)): 1 what the shadcn
   component does, 2 what Canvas has today, 3 conversion decisions, 4 the Canvas API, 5
   anatomy and look, 6 behaviour, 7 motion, 8 the work breakdown, 9 Chat integration, 10
   tests and verification, 11 acceptance criteria, 12 risks and open questions.
4. A brief, when a phase points to one.

## What is in this folder

| Path | What it is |
|---|---|
| `DECISIONS.md` | The binding cross-phase decisions, and the owner's open decisions (section 12). |
| `phases/NN-<shadcn-slug>.md` | The 46 phases. The file is named for the shadcn.io page it converts. |
| `briefs/phase-template.md` | The structure and the writing rules of a phase file. |
| `briefs/authoring-rules.md` | The rules learned from writing and reconciling the foundation: the API grammar as a checklist, the shared pieces, how a part meets `Chat`, the exact form of every registry entry. |
| `briefs/kit-conventions.md` | How a kit component is built and registered, with the complete checklist (section 14.2) and the focused verification commands (section 16). |
| `briefs/kit-parts.md` | The kit inventory, API cards, glyphs, capabilities, and the v4 hand-off vocabulary and metrics. |
| `briefs/chat-today.md` | The current `Chat`: files, API, behaviour, tests, and how Argus and the Wizard use it. |
| `briefs/foundation-api.md` | Generated: the header and public API (section 4) of phases 01 to 08, verbatim. |
| `briefs/phase-08-obligations.md` | What phases 01 to 07 require of the `Chat` recomposition. |
| `briefs/shadcn/<slug>.md` | One facts file per shadcn.io page, as read on 2026-12-05: parts, states, behaviour rules, keyboard and accessibility, data shapes, browser-only mechanisms, and what the page did not confirm. `_all.json` is the same in one file. |
| `tools/` | Read-only checkers and extractors for the plan (last section). |

## The 46 phases

`Kind`: New is a new kit component; Extension changes an existing one; Recomposition rebuilds
an existing component on the new parts with its public API kept; Gap analysis compares with
an existing component and lists only real gaps. `Size` is S, M or L. The table is generated
from the phase headers (`node plans/ai-chat/tools/build-index.mjs`).

<!-- phases:start -->
| # | shadcn.io component | Canvas | Kind | Size | Depends on | New capability |
|---|---|---|---|---|---|---|
| [01](phases/01-trace.md) | Trace | `Trace`, `TraceLine` | New | L | none |  |
| [02](phases/02-code-block.md) | Code Block | CodeBlock | Extension of `CodeBlock` | L | none |  |
| [03](phases/03-message-scroller.md) | Message Scroller | MessageScroller, MessageScrollerItem | New | L | 02 |  |
| [04](phases/04-bubble.md) | Bubble | Bubble, BubbleGroup | New | M | none |  |
| [05](phases/05-message.md) | Message | Message, MessageGroup | New | M | 02, 04 |  |
| [06](phases/06-attachment.md) | Attachment | Attachment, AttachmentGroup | New | L | 04, 05 |  |
| [07](phases/07-prompt-input.md) | Prompt Input | ChatComposer | Extension of `ChatComposer` | M | 06 |  |
| [08](phases/08-chat.md) | Chat | Chat, ChatThread, ChatMessage | Recomposition of `Chat` | L | 01, 02, 03, 04, 05, 06, 07 |  |
| [09](phases/09-reasoning.md) | Reasoning | Reasoning | New | S | 01 |  |
| [10](phases/10-tool.md) | Tool | ToolCall | New | M | 01, 02 |  |
| [11](phases/11-confirmation.md) | Confirmation | Confirmation | New | M | 10 |  |
| [12](phases/12-chain-of-thought.md) | Chain of Thought | ChainOfThought | New | S | 01, 10 |  |
| [13](phases/13-subagent.md) | Subagent | Subagent | New | S | 01, 10 |  |
| [14](phases/14-task.md) | Task | `Task` | New | S | 01 |  |
| [15](phases/15-plan.md) | Plan | `Plan` | New | S | 01 |  |
| [16](phases/16-queue.md) | Queue | `Queue` | New | M | 01 |  |
| [17](phases/17-checkpoint.md) | Checkpoint | `Checkpoint` | New | S | 04, 05 |  |
| [18](phases/18-sources.md) | Sources | `Sources` | New | S | 01 |  |
| [19](phases/19-inline-citation.md) | Inline Citation | `InlineCitation` | New, with an extension of `Popove… | M | 18 |  |
| [20](phases/20-suggestion.md) | Suggestion | Suggestions, Suggestion | New (with a backward-compatible e… | M | 06 |  |
| [21](phases/21-model-selector.md) | Model Selector | ModelSelector | New (with two backward-compatible… | M | 07 |  |
| [22](phases/22-context.md) | Context | `ContextMeter` | New | S | 07, 19 |  |
| [23](phases/23-message-branch.md) | Message Branch | `MessageBranch` | New | M | 04, 05 |  |
| [24](phases/24-persona.md) | Persona | `Persona` | New | L | none |  |
| [25](phases/25-open-in-chat.md) | Open in Chat | OpenInChat | New (with a backward-compatible e… | M | 02, 21 |  |
| [26](phases/26-terminal.md) | Terminal | `Terminal` | New | M | 01, 02 |  |
| [27](phases/27-stack-trace.md) | Stack Trace | `StackTrace` | New | M | 01, 02, 26 |  |
| [28](phases/28-test-results.md) | Test Results | `TestResults` | New | M | 01, 02, 26 |  |
| [29](phases/29-commit.md) | Commit | `Commit` | New | M | 01, 02 |  |
| [30](phases/30-file-tree.md) | File Tree | `FileTree` | New | M | 29 |  |
| [31](phases/31-package-info.md) | Package Info | `PackageInfo` | New | S | none |  |
| [32](phases/32-environment-variables.md) | Environment Variables | `EnvironmentVariables` | New | M | 02 |  |
| [33](phases/33-sandbox-run.md) | Sandbox Run | `SandboxRun` | New | M | 01, 02 |  |
| [34](phases/34-generated-image.md) | Generated Image | GeneratedImage | New | M | 01 |  |
| [35](phases/35-artifact.md) | Artifact | Artifact | New | M | 02 |  |
| [36](phases/36-agent.md) | Agent | AgentCard | New | M | 02 |  |
| [37](phases/37-schema-display.md) | Schema Display | SchemaDisplay | New | M | 01 |  |
| [38](phases/38-code-editor.md) | Code Editor | CodeEditor | New | L | 02 |  |
| [39](phases/39-canvas.md) | Canvas | `FlowEditor` | Gap analysis of `FlowEditor` | M | 01 |  |
| [40](phases/40-web-preview.md) | Web Preview | WebPreview | New | L | none | iOS and Android: `react-native-webview` as an optional peer behind a… |
| [41](phases/41-sandbox.md) | Sandbox | Sandbox | New | M | 38, 40 |  |
| [42](phases/42-transcription.md) | Transcription | `Transcription` | New | M | none |  |
| [43](phases/43-audio-player.md) | Audio Player | `AudioPlayer` | New | L | 42 | `expo-audio` as a new optional peer, loaded by a guarded require; wit… |
| [44](phases/44-voice-selector.md) | Voice Selector | `VoiceSelector` | New | L | none |  |
| [45](phases/45-speech-input.md) | Speech Input | `SpeechInput` | New | M | 07 |  |
| [46](phases/46-mic-selector.md) | Mic Selector | `MicSelector` | New | M | 44, 45 |  |
<!-- phases:end -->

## Order of work

Phases land in number order. A phase needs only the phases in its `Depends on`, so from 09
on independent phases can be worked side by side.

1. **Foundation, 01 to 08, in order.** Trace, Code Block, Message Scroller, Bubble, Message,
   Attachment, Prompt Input, then Chat rebuilt on them. Phase 08 lands the `body` slot that
   carries every later part into a thread.
2. **The agent's run, 09 to 19.** Reasoning, Tool, Confirmation, Chain of Thought, Subagent,
   Task, Plan, Queue, Checkpoint, Sources, Inline Citation. 10 comes before 11, 12 and 13;
   18 before 19.
3. **Around the conversation, 20 to 25.** Suggestion, Model Selector, Context, Message
   Branch, Persona, Open in Chat. 19 comes before 22; 21 before 25.
4. **What an agent made, 26 to 41.** Terminal, Stack Trace, Test Results, Commit, File Tree,
   Package Info, Environment Variables, Sandbox Run, Generated Image, Artifact, Agent, Schema
   Display, Code Editor, Web Preview, Sandbox. 26 comes before 27 and 28; 29 before 30; 38
   and 40 before 41. Phase 39 (Canvas) is a gap analysis of `FlowEditor` and adds no export.
5. **Voice, 42 to 46.** Transcription, Audio Player, Voice Selector, Speech Input, Mic
   Selector. 42 comes before 43; 44 and 45 before 46.

Sizes: 10 large, 27 medium, 9 small. The large ones are 01, 02, 03, 06, 08, 24, 38, 40, 43
and 44.

## What a finished phase has

Every phase's section 8 spells these out for its own component; this is the common shape
(`briefs/kit-conventions.md` section 14.2 is the full checklist).

- **Source** in `src/<tier>/<dir>/`: the shared shell (`createX(skin, parts)`), the skins,
  three thin entries (web, iOS, Android) that inject the platform's parts, logic in a
  `.logic.ts` file, and the export from the tier's barrel.
- **An API in the kit's grammar**: flat boolean props on axes with a stated precedence, text
  through the component's own props, typed data for fixed shapes, no style prop beyond
  `LayoutStyle`, no width prop.
- **Both surfaces**: the complete solid appearance, and glass only through `GlassSurface` or
  `GlassPane` on the right layer.
- **Behaviour on three platforms**: the keyboard map, focus management, roles, names and live
  regions, pointer and touch, the phone presentation of any overlay, Reduce Motion.
- **A docs page** at `components/<slug>` written in the component's `.md`, filed after `chat`
  in "Surfaces & data", and linked from one of four showcase cards on the Data page.
- **Every registry**: the docs entries and nav, the repository component declaration, the
  platform references row, the API manifest, the materials manifest, the interactions
  registry and state recipes, the audit plan row, the axes, shape and type role registries
  where they apply, the skins smoke test and the anatomy test.
- **Tests** for behaviour, accessibility state, controlled and uncontrolled state, reduced
  motion, solid and glass rendering, and the logic.
- **A changeset** naming only `@nannier/canvas`: a minor with its justification for a new
  component, a patch or a minor for an extension. Size measured on the three builds against
  `JS_MAX_GZIP`.

## Working a phase

1. Read `DECISIONS.md`, the phase file, its facts file, and the phases it depends on.
2. Build it in the order of the phase's section 8.
3. Run the focused checks the phase lists in section 10: `bun run typecheck`, the
   component's own tests, the registry tests it touched, the generators' check modes. No CI
   run and no push during a phase (`DECISIONS.md` section 11).
4. Look at it, with `bun run dev` running in `docs/`: web, iOS and Android; light and dark;
   solid and glass; phone and desktop widths; the docs page and the showcase card. An effect
   judged by eye goes through the tuning harness first.
5. Tick the phase's section 11.
6. Report with the Preview block: `http://localhost:8081/components/<slug>`,
   `http://localhost:8790/ios?route=components/<slug>` and
   `http://localhost:8790/android?route=components/<slug>`.
7. Commit with the repository's author identity, no AI trailer, one changeset per commit.

## Decisions for the owner

`DECISIONS.md` section 12 has all 24, each with the default the phases follow. The ones
that change the most:

- **Size.** About 15 KB of headroom remains under `JS_MAX_GZIP`, and 46 phases will pass it.
  Default: raise the ceiling phase by phase with measured figures.
- **A web frame for `WebPreview` and `Sandbox`.** React Native Web has no web view, and an
  iframe is a web-only mechanism that needs explicit authorization. Default: both render
  their complete fallback on the web until one narrow internal primitive is authorized.
- **Two new optional peers**, `react-native-webview` (40) and `expo-audio` (43), which the
  docs app would also install.
- **Visible changes to the shipped `Chat`** that Argus will see (items 10 and 16): the
  touch floor on interactive activity lines on phones, activity type, where staged files sit.
- **A focus handle on `ChatComposer`** (item 12), which no phase adds yet.
- **The count.** shadcn.io states 44 AI components; this plan has 46.
- **The docs room** grows from 21 entries to 63 under "Surfaces & data".

## How this plan was made, and what it does not prove

- **Sources.** The shadcn.io pages as read on 2026-12-05, the kit's code, and `CLAUDE.md`.
  A facts file marks what a page did not confirm.
- **Writing.** Each phase was written by one agent and then checked by a second that opened
  the cited lines, held the API to the kit's grammar and compared the file with its facts
  file. The verifiers corrected every file; they found wrong citations in most (up to 8 in
  one).
- **Cross-checking.** The foundation was reconciled once on its own. Then five reviewers
  read all 46 files by subject (API vocabulary, Chat integration, dependencies and shared
  work, docs filing, owner decisions) and returned 71 rulings; one editor per group of files
  applied them and checked 616 cross-references between phases, of which 55 were wrong and
  were fixed; three checkers then compared every change with a snapshot.
- **Mechanical state.** `check-phase.mjs` passes on all 46 files, `build-index.mjs --check`
  reports no dependency problem, and `check-plan.mjs` reports no problem. Its remaining
  review lines are known: phases 19, 21, 25, 43 and 44 restate a kit type they extend,
  `AnatomyPart.part` is a kit prop the scan misses, and several phases have no shape or type
  role to register.
- **What this does not prove.** Nothing was built, run or measured. Every size is an
  estimate, every "this test fails" is read from the enforcing code, and behaviour on a
  device is unverified. `DECISIONS.md` has no list of these; each phase's section 12 ends
  with what its author could not verify, and the recurring ones are: what a pressable child
  inside `Text` supports, what a `data:` URI image or audio source accepts, hover on tablets,
  screen reader output for groups, trees and live regions, Liquid Glass under an opacity
  entrance, and `Intl` and `URL` on Hermes. Check these on a device before the phase that
  leans on them.
- **Open items the review left.** `CodeBlockAction` has no `disabled` while
  `AttachmentAction` has one; whether the audit accepts a disabled-only state recipe for 14,
  15, 26, 27 and 28 is unverified; and each phase's section 12 lists work it leaves out.

## Tools

All read-only for the kit. Run from the repository root.

| Command | What it does |
|---|---|
| `node plans/ai-chat/tools/check-phase.mjs [file ...]` | One file at a time: the template's headings and header rows, that every cited `path:line` exists, grammar slips in the API sketch. |
| `node plans/ai-chat/tools/check-plan.mjs [--out report.md]` | The whole plan against `DECISIONS.md`: file names, header, dependencies, the docs filing chain and showcase cards, type names, every JSX prop used in any phase against the props its component declares (in its phase or in the kit), the registry steps. `--explain <Component>` prints the props it reads. |
| `node plans/ai-chat/tools/build-index.mjs [--check]` | Rewrites the phase table above from the headers; `--check` reports the dependency graph only. |
| `node plans/ai-chat/tools/extract-api.mjs <out.md> <NN> ...` | Collects section 4 of the named phases (`briefs/foundation-api.md` is its output for 01 to 08). |
| `node plans/ai-chat/tools/extract-sections.mjs <out.md> <sections> [<NN> ...]` | Collects any sections across phases, for reading one section side by side. |
| `node plans/ai-chat/tools/prop-inventory.mjs <out.md> [<NN> ...]` | Every prop and data field in the API sketches, with its types and owners. |

Line numbers in citations are as of `9f8fa0f0f`. They drift as the kit changes: re-run
`check-phase.mjs` before starting a phase and re-grep a symbol whose line has moved.
