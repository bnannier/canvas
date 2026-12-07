# Phase 33: Sandbox Run → `SandboxRun`

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/sandbox-run |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/sandbox-run.md` |
| Kind | New kit component |
| Canvas exports | `SandboxRun`, type `SandboxRunProps` |
| Tier and directory | organism, `src/organisms/sandbox-run/` |
| Docs page | `components/sandbox-run`, new |
| Depends on | 01 (imports `RunningText` from `src/molecules/trace/trace.running.tsx` for the running badge's pulse); 02 (the output props `maxLines`, `follows`, `streaming`, `ansi`, `error` and `actions` of `CodeBlock`, and the `CodeBlockAction` type) |
| Unblocks | none |
| Size | M: a disclosure card over a tab strip and three code panels, all composed from kit parts, with a status axis, two selection modes and the shared running pulse |
| New capability needed | none |

## 1. What the shadcn component does

Sandbox Run shows code an AI agent already ran in a sandbox, as a card that folds: a header with what ran and a status badge (Running, Completed, Error) over tabs for the code, its console output and the files it wrote. Nothing runs in the page. Folding lets a finished run step aside for the reply under it.

**Parts.** `SandboxRun` (the root, a Collapsible that starts open), `SandboxRunHeader` (the trigger button: `title` and a badge for `state`), `SandboxRunContent` (the panel: `disableAnimation`, `hiddenUntilFound`, `keepMounted`), `SandboxRunTabs` (the tabs root: `value`, `defaultValue`, `onValueChange`, `orientation`), `SandboxRunTabsBar` (the row of the tab list and trailing buttons such as copy or download), `SandboxRunTabsList` (`activateOnFocus`, `loopFocus`, `variant`), `SandboxRunTabsTrigger` (one tab: `value`, `disabled`), `SandboxRunTabContent` (one panel: `value`, `keepMounted`).

**States.** The badge: running (a pulsing dot), completed (a check), error (a cross). The AI SDK tool states map onto it: input-streaming to Pending, running or input-available to Running, approval-requested to Awaiting approval, approval-responded to Responded, completed or output-available to Completed, error or output-error to Error, output-denied to Denied. Open or folded, open at first. One selected tab. A failed run shows its traceback in a destructive code block.

**Behaviour rules.**

- The header folds and unfolds the whole card. Owner: the component, or the app through `open` and `onOpenChange`.
- Folding a finished run when the reply starts keeps the answer in view; the header still shows the result; failed runs stay open. Owner: the app.
- The header takes a tool part's state directly. While output is preliminary, the app passes running, so the badge does not say Completed over a console still streaming. Owner: the app.
- A run whose chat stopped mid-call stays input-available and keeps saying Running, so the app passes error. Owner: the app.
- The state changes only when the run ends; console lines stream into the output tab as they arrive. Owner: the app.
- Only tabs the run has content for are included, and the card opens on the tab that answers the question, through `defaultValue`. Owner: the app.
- The code tab is a Code Block sitting flush in the panel; the component does not highlight. Owner: the component.
- The pulsing dot stops under reduced motion. Owner: the component.

**Keyboard and accessibility.** The header is a button with `aria-expanded`, named by the title then the badge word ("analyze.py Completed"); the badge's icon and dot are hidden. Nothing is announced when the state changes; a reader returns to the header. Tablist, tab and tabpanel roles; only the selected tab is in the tab order. Tab order: the header, the selected tab, the bar's buttons, then the panel. Left and Right move and activate with wrap; Home and End jump; Enter or Space toggles the header or shows a tab. A code block in a panel is a tab stop so the arrows scroll long code. Icon buttons in the bar carry labels.

**Data.** The AI SDK `runCode` tool part: input `{ filename, code, ... }`, output with the printed text, the tool state, and a `preliminary` flag on streamed output. The files tab lists written files (`summary.csv`, `chart.png`) in the demo.

**Unverified.**

- The badge colour per state is not stated, except destructive for the error traceback.
- The state union is inferred from the state table.
- The output and files tabs' markup is demo code, not documented parts.

## 2. What Canvas has today

- **Collapsible.** `title`, `description`, `trigger` (a node rendered in place of the title text, the chevron still beside it), `card`, `open`, `onOpenChange`, `defaultOpen`, `disabled`, `testID`, `style` (`src/molecules/collapsible/collapsible.shared.tsx:129-188`). The header is a `Pressable` with the button role, `aria-expanded`, and the name `title ?? "Toggle section"` even when `trigger` is given (`src/molecules/collapsible/collapsible.shared.tsx:265-283`). The trigger node sits in its own slot (`src/molecules/collapsible/collapsible.shared.tsx:289-290`). Closed content is unmounted (`src/molecules/collapsible/collapsible.shared.tsx:321`); the card variant insets it 16 (`src/molecules/collapsible/collapsible.styles.ts:63`). The reveal is a native `LayoutAnimation`, skipped under Reduce Motion (`src/molecules/collapsible/collapsible.shared.tsx:236-238`); the chevron turns over 180 ms, 0 under Reduce Motion (`src/molecules/collapsible/collapsible.shared.tsx:225-233`). A surfaced root is `GlassSurface` on the content layer (`src/molecules/collapsible/collapsible.shared.tsx:249`, `src/molecules/collapsible/collapsible.shared.tsx:268`). FILL (`src/molecules/collapsible/collapsible.shared.tsx:213`). Own iOS and Android skins (`src/molecules/collapsible/collapsible.styles.ts:145`, `src/molecules/collapsible/collapsible.styles.ts:199`), so it is a part.
- **Tabs.** `TabItem` is a string or `{ label, badge, disabled, icon }` (`src/organisms/tabs/tabs.shared.tsx:125-131`); `tabs`, `active`, `defaultActive`, `onSelect(index)` (`src/organisms/tabs/tabs.shared.tsx:135-142`); looks `pills`, `vertical`, `underline` (`src/organisms/tabs/tabs.shared.tsx:148-150`); `disabled` (`src/organisms/tabs/tabs.shared.tsx:171`). It renders a `tablist` of `tab` roles with `aria-selected` (`src/organisms/tabs/tabs.shared.tsx:355-357`, `src/organisms/tabs/tabs.shared.tsx:684`) and a roving tab stop: the arrows move and activate, Home and End take the first and last enabled tab, right to left flips the arrows on the web (`src/organisms/tabs/tabs.shared.tsx:510-520`), and the arrows wrap at the ends, because Tabs passes no `loop` and the hook's default is `true` (`src/style/use-roving-focus.ts:75`). It renders no panel. Its iOS skin is the segmented control (`src/organisms/tabs/tabs.styles.ts:281`), its Android skin Material's (`src/organisms/tabs/tabs.styles.ts:347`), so it is a part.
- **CodeBlock.** `code`, `filename`, `language` (`src/molecules/code-block/code-block.shared.tsx:170-183`); variants first match `transcript`, `terminal`, `numbered`, `inline`, else plain (`src/molecules/code-block/code-block.shared.tsx:301-307`); density `compact` first (`src/molecules/code-block/code-block.shared.tsx:313-319`); `copy` (`src/molecules/code-block/code-block.shared.tsx:221`); `attached` (`src/molecules/code-block/code-block.shared.tsx:232`); `onCopy` (`src/molecules/code-block/code-block.shared.tsx:291`). Web skin on every platform (`src/molecules/code-block/code-block.styles.ts:509-510`), imported directly. Phase 02 adds `maxLines`, `follows`, `streaming`, `ansi`, `error`, `actions: ReadonlyArray<CodeBlockAction>`, `footer` and `copyValue`; `streaming` holds the copy control and reports busy, and announces nothing (`plans/ai-chat/briefs/foundation-api.md:198-264`).
- **Badge.** Status tones `success`, `error`, `info`, `neutral` with a tone dot (`src/atoms/badge/badge.shared.tsx:196-200`, `src/atoms/badge/badge.shared.tsx:456`); default size 22 under 12/16 (`src/atoms/badge/badge.styles.ts:39`). Web skin everywhere (`src/atoms/badge/badge.styles.ts:84-85`).
- **Running treatment.** Phase 01 creates `RunningText({ running, style?, children })`, the family's one running treatment: an opacity loop on one shared channel, `TRACE_RUNNING = { period: 1400, floor: 0.6 }` in `src/molecules/trace/trace.motion.ts` (`plans/ai-chat/phases/01-trace.md:442`), still under Reduce Motion (`plans/ai-chat/phases/01-trace.md:427`; its signature at `plans/ai-chat/briefs/foundation-api.md:119-120`; DECISIONS section 7). It runs on `LoopView` and `createLoopChannel` (`src/style/loop.tsx:98`, `src/style/loop.tsx:432`).
- **Selection state.** `useControllableState` (`src/style/use-controllable-state.ts:25-38`).
- **Roles.** React Native types `role="tabpanel"` (`ViewAccessibility.d.ts`, line 412, in the installed `react-native`) and its native role parser accepts it, the set `test/native-roles.test.ts:15-17` reads; no kit source uses it yet.
- **Type.** `pageRoles.variantTitle` 500 14/18.2 (`src/style/type-scale.ts:104`), `MONO_FONT` (`src/style/mono.ts:17`).

Missing: a panel under `Tabs`, a status header, the composition, the docs page.

## 3. Conversion decisions

| shadcn | Canvas | Reason |
|---|---|---|
| `SandboxRun` root (Collapsible) | `SandboxRun`, a kit `Collapsible` part with `card` | the kit's disclosure card |
| `open`, `onOpenChange` | same names, passed to the Collapsible part | the family's disclosure grammar (rule 7) |
| `defaultOpen` (true) | `collapsed`, the named off word; the card is open without it. `defaultOpen?: boolean` stays the uncontrolled seed, with no default of its own | a boolean defaults off (rule 15); section 12 item 5 |
| `onOpenChange` `eventDetails` | dropped | `onOpenChange(open)` only |
| `disabled` | `disabled?: boolean`, passed to the Collapsible and Tabs parts | the header and the tabs stop reacting |
| `render`, `className`, `nativeButton` | dropped | no escape hatch; the kit's own buttons |
| `SandboxRunHeader` | the Collapsible's `trigger`: the title and the status badge | one header, fixed anatomy |
| Header `title` | `title: string` | typed `string`: it truncates and is composed into the name |
| Header `data-state` | dropped | a styling hook; the status booleans are the API and the word is in the name |
| Header `state` | booleans `error`, `running`, `pending`, first match in that order; none is a completed run | rule 4's status words; no string enum |
| States Awaiting approval, Responded, Denied | dropped | approval belongs to `Confirmation` (section 12 item 3) |
| Badge words | Running, Error, Pending, Completed; `statusLabel?: string` replaces the word | `<part>Label` for a built-in word |
| Running pulsing dot | the badge wrapped in `RunningText` | the family's one running treatment (DECISIONS section 7) |
| Completed check, Error cross icons | dropped; the badge's tone dot | Badge has no icon slot (`src/atoms/badge/badge.shared.tsx:499`) |
| `SandboxRunContent` | the Collapsible's content | the kit's |
| Content `disableAnimation` | dropped; Reduce Motion skips the reveal | one rule for every disclosure |
| Content `hiddenUntilFound` | dropped | browser find-in-page; no React Native equivalent |
| Content `keepMounted` | dropped; folded content unmounts, as Collapsible does | Collapsible's behaviour (`src/molecules/collapsible/collapsible.shared.tsx:321`) |
| `SandboxRunTabs` `value`, `defaultValue`, `onValueChange` | same names, keys `"code"`, `"output"`, `"files"` | the selection grammar (rule 7); a key survives hidden tabs, an index does not |
| Tabs `orientation` | dropped; horizontal | a run card is a column |
| `SandboxRunTabsBar` | the Tabs part over the panel | the kit tab strip |
| Bar trailing copy and download buttons | `copy` and `actions` on the panel's `CodeBlock`, drawn in its header | the code block owns copy and its actions (phase 02); section 12 item 6 |
| `SandboxRunTabsList` `activateOnFocus`, `loopFocus` | dropped; the Tabs part's roving focus, which activates on arrow | Tabs' own keyboard |
| TabsList `variant` (default, line) | dropped; Tabs' default underline look | one look |
| `SandboxRunTabsTrigger` `value`, `disabled` | derived: a tab per panel with content | the app passes content, not tabs |
| `SandboxRunTabContent` | internal: a view with `role="tabpanel"` holding one `CodeBlock` | Tabs renders no panel |
| TabContent `keepMounted` | dropped; only the selected panel mounts | output can be long |
| Code tab: flush Code Block | `code`, `language`: `CodeBlock numbered compact attached` | data, not children (section 12 item 1) |
| Output tab | `output`: `CodeBlock terminal compact attached ansi`, `streaming` while running, `error` on failure, `follows` with `maxLines` | phase 02's output props |
| Files tab | `files: readonly string[]`: `CodeBlock compact attached`, one path per line; the tab shows the count | the source's files demo is a list of names |
| Tab labels | `codeLabel`, `outputLabel`, `filesLabel` | `<part>Label` |
| State: error traceback destructive | `error` turns the output block's edge and ink to the error colour | phase 02's `error` |
| Behaviour: header folds the card | Collapsible | above |
| Behaviour: fold when the reply starts | the app, through `open` | as the source |
| Behaviour: pass running while preliminary | the app | as the source |
| Behaviour: stopped chat passes error | the app | as the source |
| Behaviour: stream console lines | the app appends to `output`; `follows` keeps the end in view with `maxLines` | phase 02 |
| Behaviour: only tabs with content | derived from which of `code`, `output`, `files` are non-empty | above |
| Behaviour: open on the answering tab | `defaultValue`; default the first present tab | above |
| Behaviour: no highlighting in the component | `CodeBlock`'s own grammar from `language` | the kit's highlighter |
| Behaviour: pulse stops under reduced motion | `RunningText` holds still | phase 01 |
| A11y: header name, title then word | the Collapsible's `title` set to "<title>, <word>" | the name rule at `src/molecules/collapsible/collapsible.shared.tsx:265` |
| A11y: badge icon and dot hidden | inside the named header button, the badge adds no stop of its own | the button's name replaces its children's |
| A11y: no announcement on state change | none | as the source; section 12 item 4 |
| A11y: tablist, tab, tabpanel | Tabs' roles and the panel's `tabpanel` | above |
| A11y: panel code block is a tab stop | phase 02's capped area when `maxLines` is set | phase 02 |
| A11y: bar icon buttons labelled | `CodeBlockAction.label` | phase 02 |
| Composed from: Collapsible, Tabs, Badge, Code Block, Button | `Collapsible` part, `Tabs` part, `Badge`, `CodeBlock`; Button through `CodeBlock` | the kit's |
| Related: Message, Agent | not composed | related pages only |
| Dependency: Base UI Collapsible and Tabs | the kit's `Collapsible` and `Tabs` | one implementation each |
| Dependency: Badge | `Badge` | the kit's |
| Dependency: `useHighlightedCode` | `CodeBlock`'s highlighter | the kit's |
| Dependency: AI SDK tool part types | docs example data only | the kit imports nothing from the AI SDK |
| Dependency: clipboard for the files demo | phase 02's copy on `CodeBlock` | one copy path |
| Browser-only: CSS pulsing dot with `prefers-reduced-motion` | `RunningText` on `LoopView`, Reduce Motion from the theme | phase 01 |
| Browser-only: height animation | Collapsible's `LayoutAnimation` | the kit's |
| Browser-only: `hiddenUntilFound` | dropped | above |
| Browser-only: native `pre` scroll focus | phase 02's capped scroll area | phase 02 |
| Browser-only: DOM tab order and `aria-expanded` | Collapsible's `aria-expanded` alias and the platform focus order | the kit's |

**Data, not children.** Each panel is always a `CodeBlock` with a fixed treatment: the code numbered in its language, the output as terminal text with ANSI colour that follows its end, the files as a list. Taking the strings lets the component own those treatments, hide a tab with no content, and set `streaming` and `error` from its own status. Children would let an app put anything in a panel, and the component could no longer tell which tabs exist. An app that needs a different panel composes `Collapsible` and `Tabs` itself.

**State.** Open: the Collapsible part's, or the app's through `open`. Selected tab: the component's, or the app's through `value`. Status: always the app's.

**Export names.** `SandboxRun` (DECISIONS section 2) and `SandboxRunProps`. The tab key is an inline union, not an exported type; the action items reuse phase 02's `CodeBlockAction`.

## 4. Canvas API

```ts
import type { GestureResponderEvent } from "react-native";
import type { CodeBlockAction } from "../../molecules/code-block/code-block.js";
import type { LayoutStyle } from "../../style/index.js";

export interface SandboxRunProps {
  /** What ran: a file name ("analyze.py") or a task ("Code execution"). One line; truncates. */
  title: string;

  // Status (pick one; none is a completed run). Precedence when more than one is
  // passed: error, running, pending.
  /** The run failed: the error badge, "Error", and the output in the error colour. */
  error?: boolean;
  /** The run is in progress: the info badge, "Running", pulsing; the output streams. */
  running?: boolean;
  /** The run has not started: the neutral badge, "Pending". */
  pending?: boolean;
  /** Replaces the status word on the badge and in the header's name, to localise it. */
  statusLabel?: string;

  // Disclosure.
  /** Whether the card is open. Omit for uncontrolled use. */
  open?: boolean;
  /** Whether the card starts open, uncontrolled. */
  defaultOpen?: boolean;
  /** The card starts folded. Ignored when `open` or `defaultOpen` is given. */
  collapsed?: boolean;
  /** Called with the new open state when the header is pressed, in both modes. */
  onOpenChange?: (open: boolean) => void;
  /** The header and the tabs stop responding; the card keeps its open state. */
  disabled?: boolean;

  // Panels: a tab is shown only for content that is present, in this order.
  /** The code that ran. Shown numbered in the Code tab. */
  code?: string;
  /** The code's grammar ("python", "ts"). */
  language?: string;
  /** The console output, ANSI colours included. Append to it as lines arrive. */
  output?: string;
  /** The paths of the files the run wrote, one per line in the Files tab. */
  files?: readonly string[];
  /** Caps each panel at this many lines; taller content scrolls, and the output follows its end. */
  maxLines?: number;

  // Selection.
  /** The selected tab. Omit for uncontrolled use. */
  value?: "code" | "output" | "files";
  /** The tab selected first, uncontrolled. Default: the first tab with content. */
  defaultValue?: "code" | "output" | "files";
  /** Called with the tab the reader selected, in both modes. */
  onValueChange?: (value: "code" | "output" | "files") => void;

  // Panel controls.
  /** Draws the copy control on each panel. */
  copy?: boolean;
  /** Called with the copied text when a panel's copy control is pressed. */
  onCopy?: (text: string, event: GestureResponderEvent) => void;
  /** Icon actions drawn in each panel's header before the copy control ("Download"). */
  actions?: ReadonlyArray<CodeBlockAction>;

  // Words.
  /** The Code tab's label. Default "Code". */
  codeLabel?: string;
  /** The Output tab's label. Default "Output". */
  outputLabel?: string;
  /** The Files tab's label. Default "Files". */
  filesLabel?: string;

  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width: the parent layout container provides the bounds. */
  style?: LayoutStyle;
}
```

**Status axis.** `statusOf(p)` returns `"error" | "running" | "pending" | null`, first match, exported for the axes registry; more than one passed warns in development. `null` is a completed run, "Completed".

**Controlled and uncontrolled.** Open: `open` with `onOpenChange`, or `defaultOpen`; with neither, open unless `collapsed`. The resolved seed (`defaultOpen ?? !collapsed`) is handed to the Collapsible part as its `defaultOpen`. Selection: `useControllableState(value, defaultValue ?? firstPresent, onValueChange)`. A selected key whose panel is absent shows the first present panel and warns in development; no callback fires.

**Sizing.** FILL through the Collapsible part (`src/molecules/collapsible/collapsible.shared.tsx:213`); `style` is forwarded to it. No measure axis.

**Examples.**

```tsx
<SandboxRun title="analyze.py" language="python" code={source} output={printed}
  files={["summary.csv", "chart.png"]} copy />
```

```tsx
<SandboxRun title="analyze.py" running language="python" code={source}
  output={printedSoFar} maxLines={12} defaultValue="output" />
```

```tsx
<SandboxRun title="migrate.py" error language="python" code={source}
  output={traceback} defaultValue="output" open={open} onOpenChange={setOpen} />
```

## 5. Anatomy and look

The measured resting web preview takes precedence over the initial kit estimates below. The default source fixture is “Code execution”, a six-line Fibonacci function and its Console tab. Values come from `briefs/shadcn/measured/sandbox-run.md`.

| Part | Measured web geometry |
|---|---|
| Card | 512 px in the wide preview and 316 px in the narrow preview, 1 px edge and 10 px corner |
| Header | 44 px, 12 px inset, 16 px leading glyph and trailing chevron |
| Title and badge | 8 px apart, title 500 14/20 in the UI face, then a 20 px status pill with 12/16 label |
| Tab bar | 42 px, 12 px inline inset, 8 px gap and 33 px triggers |
| Code | 24 px separation from the strip, 10 px inset, 12/19.5 mono |

**Anatomy parts** (`useAnatomyPart` in an `AnatomyScope`, `src/style/anatomy.tsx:90`, `src/style/anatomy.tsx:99`, so the Collapsible's and Tabs' own parts stay inside them): Header, Title, Status, Tabs, Panel.

**Layout.** The Collapsible part, `card`:

1. Header (the `trigger` node): a row, `alignItems: "center"`, gap 8, the title filling and truncating, then the status badge hugging. The Collapsible draws its chevron after the trigger slot.
2. Content, inset by the Collapsible card (16 at the sides and bottom on the web, `src/molecules/collapsible/collapsible.styles.ts:63`): the Tabs part, then the panel directly under it. With one present panel there is no tab strip, only the panel. With none, the content is empty.

**Metrics.**

| Piece | Value | Source |
|---|---|---|
| Frame | Collapsible `card`: its outlined card and inset header | `src/molecules/collapsible/collapsible.shared.tsx:154` |
| Title | `pageRoles.variantTitle` 500 14/18.2 in `MONO_FONT`, `foreground`, one line | `src/style/type-scale.ts:104`; `src/style/mono.ts:17` |
| Header gap | 8, the gap of Card's header between its icon and title | `src/molecules/card/card.shared.tsx:79` |
| Status badge | Badge default size, 22 tall, 12/16 label, tone dot | `src/atoms/badge/badge.styles.ts:39` |
| Tab strip | Tabs, default underline look | `src/organisms/tabs/tabs.shared.tsx:146-150` |
| Files count | the Tabs item `badge` | `src/organisms/tabs/tabs.shared.tsx:127` |
| Panels | `CodeBlock compact attached`, its own frame, type and copy chip | `src/molecules/code-block/code-block.shared.tsx:313-319`, `src/molecules/code-block/code-block.shared.tsx:232` |

The shell sets one text, the 14 px title, so no `tools/tokens/type-roles.ts` entry and no `tools/tokens/shape-roles.ts` role.

**Tones.** running `info`, completed `success`, error `error`, pending `neutral` (`src/atoms/badge/badge.shared.tsx:196-200`). The word is always on the pill, and in the header's name.

**Skins.** `sandbox-run.styles.ts` with `webSkin` and the two aliases. No platform ships a code-run viewer, so the card is the web look in the platform's face. The Collapsible part is the platform disclosure (the inset card with a right chevron on iOS, `src/molecules/collapsible/collapsible.styles.ts:145`; Material's on Android, `src/molecules/collapsible/collapsible.styles.ts:199`), and the Tabs part is the segmented control on iOS and Material tabs on Android (`src/organisms/tabs/tabs.styles.ts:281`, `src/organisms/tabs/tabs.styles.ts:347`).

**Materials.** The Collapsible card is the content pane (`GlassSurface` on the content layer when surfaced, `src/molecules/collapsible/collapsible.shared.tsx:249`). Each panel's `CodeBlock` is its own content pane inside it, as a code block in a card is everywhere in the kit; the Tabs track takes its own layer. The shell paints nothing. Solid mode holds no material node of the shell's own.

**Hand-off.** Not drawn by the hand-off. Drawn from its vocabulary (the disclosure card, the variant title, the status pill, the underline tabs, the code block) and recorded as a repository component (section 8).

## 6. Behaviour

**Open state.**

| From | Event | To | Callback |
|---|---|---|---|
| open | header pressed | folded | `onOpenChange(false)` |
| folded | header pressed | open | `onOpenChange(true)` |
| any | `disabled` | unchanged; presses do nothing | none |
| any | a controlled `open` changes | that state | none |

The card starts open unless `collapsed`. Folding unmounts the panel (Collapsible's rule), so a reopened card mounts the selected panel again; the selection is held by the shell and survives.

**Tabs.**

- Present panels: Code when `code` is non-empty, Output when `output` is a string (an empty string is present while `running`, so the Output tab appears as the run starts), Files when `files` has an entry. Order: Code, Output, Files.
- Selection: `value`, or the internal value, or the first present tab. Pressing or arrowing to a tab calls `onValueChange(key)`.
- One present panel: no tab strip, the panel alone, with no `tabpanel` role.

**Status rules.**

- `running`: the badge pulses through `RunningText`; the output panel's `CodeBlock` takes `streaming` (its copy control is held and it reports busy); the panel view sets `accessibilityState.busy` and `aria-busy`.
- `error`: the output panel's `CodeBlock` takes `error`.
- `pending` and completed: no motion, no busy state.
- The status changes only when the app changes it. The component never infers it from the output.

**Streaming.** The app appends to `output`. With `maxLines`, the output block follows its end until the reader scrolls up and resumes at the end (phase 02's `follows`). Without `maxLines` the block grows and the page owns the scroll. Selecting another tab while running is allowed; the busy state stays on the panel view.

**Keyboard.**

| Key | Effect |
|---|---|
| Tab · Shift+Tab | Moves to the header, the selected tab, the panel's actions and copy control, then the panel's scroll area when it is capped |
| Enter · Space | On the header, opens or folds the run; on a tab, shows its panel |
| Arrow Left · Arrow Right | Moves between tabs and shows each, wrapping at the ends; reversed in a right-to-left layout on the web |
| Home · End | Shows the first or last tab |

**Focus.** Folding while focus is inside the panel leaves focus on nothing the reader can see; Collapsible's own behaviour applies and the reader returns to the header with Shift+Tab. Section 12 item 8.

**Accessibility.**

- Header: Collapsible's button, `aria-expanded`, named by its `title` prop, which the shell sets to "<title>, <word>" ("analyze.py, Completed"). The trigger node's texts are inside the named button and add no stop.
- No announcement when the status changes. The header's name updates; the reader hears it on returning.
- Tab strip: Tabs' `tablist` and `tab` roles with `aria-selected`.
- Panel: a `View` with `role="tabpanel"`, `accessibilityLabel` and `aria-label` set to the selected tab's label. React Native Web maps the role to the DOM; on iOS and Android the role has no native trait and the label alone names the region.
- Busy: on the panel view while `running`, and on the output block through `streaming`.

**Pointer and touch.** The Collapsible header and the Tabs own their hover, press and ripple; the code blocks own their chips.

## 7. Motion

| What | Machinery | Numbers | Where they live |
|---|---|---|---|
| Running badge pulse | `RunningText`, an opacity loop on one shared `LoopView` channel | period 1400, floor 0.6 | `TRACE_RUNNING` in `src/molecules/trace/trace.motion.ts` (phase 01) |
| Reveal | Collapsible's native `LayoutAnimation` | its preset | `src/molecules/collapsible/collapsible.shared.tsx:238` |
| Chevron | Collapsible's `Animated` turn | 180 ms | `src/molecules/collapsible/collapsible.shared.tsx:229` |
| Tab indicator | Tabs' own | unchanged | the Tabs part |

Every running badge in the kit pulses in phase with every running trace line, because the channel is shared. Under Reduce Motion the badge holds at full opacity, the reveal lands at once and the chevron snaps (the code above). The state stays readable in the word.

**Tuning.** This phase adds no tunable file and changes no number, so it owes no card, route or evidence row. The pulse is judged on a filled pill here for the first time; the by-eye pass (section 10) records how it reads. If it reads wrong on a pill, that is a decision for the owner (section 12 item 2), never a local number.

## 8. Work breakdown

Follow `briefs/kit-conventions.md` section 14.2; the steps below name what is specific to this phase.

1. **Logic.** Create `src/organisms/sandbox-run/sandbox-run.logic.ts`: `STATUS_WORDS` (`{ error: "Error", running: "Running", pending: "Pending", done: "Completed" }`), `statusTone(status)`, `presentTabs({ code, output, files, running })` returning the ordered keys, and `resolveTab(value, present)`. Pure.
2. **Skin.** Create `src/organisms/sandbox-run/sandbox-run.styles.ts`: `SandboxRunSkin` (the title type, the header gap) and the two aliases.
3. **Shell.** Create `src/organisms/sandbox-run/sandbox-run.shared.tsx`: the props interface with section 4's JSDoc, `statusOf(p)` as an exported first-match chain, and `createSandboxRun(skin, parts: { Collapsible, Tabs })`. Import `Badge` and `CodeBlock` directly (both alias the web skin), and `RunningText` by path from `../../molecules/trace/trace.running.js`. Selection through `useControllableState`; the panel `View` carries the role, label and busy state of section 6.
4. **Entries.** `sandbox-run.tsx`, `.ios.tsx`, `.android.tsx`: `export const SandboxRun = createSandboxRun(webSkin, { Collapsible, Tabs });` with `Collapsible` from `../../molecules/collapsible/collapsible.js` and `Tabs` from `../tabs/tabs.js`, the literal `.ios.js` and `.android.js` builds in the other two, and FlowEditor's comment (`src/organisms/flow-editor/flow-editor.ios.tsx:6-8`). JSDoc on the web export: "Code an agent ran in a sandbox: a card that folds, with its status, over tabs for the code, the output and the files it wrote." Re-export `SandboxRunProps` from all three.
5. **Barrel.** `export * from "./sandbox-run/sandbox-run.js";` in `src/organisms/index.ts`.
6. **Page.** Create `src/organisms/sandbox-run/sandbox-run.md`. Usage is the first example of section 4. Variants, one fence each: Status (four cards: running, completed, error, pending), Streaming (running with `maxLines` and `defaultValue="output"`), Error (the third example), Files, Folded (`<SandboxRun collapsed title="analyze.py" language="python" code={"print(1)"} output="1" />`), Disabled (`<SandboxRun disabled title="migrate.py" code={"…"} />`, the state recipe's target). Do and Don't: fold a finished run when the reply starts against leaving every run open; pass `running` while output is preliminary against letting the badge say Completed over streaming output; `SandboxRun` against a hand-built `Collapsible` holding `Tabs` and code blocks. No example names a mobile platform.
7. **Docs registration.** `docs/src/core/data/components.ts`: `{ slug: "sandbox-run", name: "SandboxRun", category: "Organisms" },` directly after the `environment-variables` row, before the `flow-editor` row (`docs/src/core/data/components.ts:11`). `docs/src/data/nav.config.json`: `{ "slug": "sandbox-run", "label": "SandboxRun", "icon": "square-terminal" }` directly after the `environment-variables` entry (the group's `flow-editor` entry is at `docs/src/data/nav.config.json:504`). `docs/src/core/live-scope.ts`: add `SandboxRun` to the kit import and the scope object (`docs/src/core/live-scope.ts:49`, `docs/src/core/live-scope.ts:221` are FlowEditor's).
8. **Repository filing.** In `REPOSITORY_COMPONENTS` (`tools/v4/repository-components.ts`), directly after `"environment-variables"` and before `"flow-editor"`:

   ```ts
   "sandbox-run": {
     section: "Surfaces & data",
     after: "environment-variables",
     props: "SandboxRunProps",
     tier: "organism",
     spec: {
       k: "title=analyze.py;@Status:-|running|error|pending;collapsed?;copy?;disabled?",
       st: "-|focus|disabled",
       an: ["Header", "Title", "Status", "Tabs", "Panel"],
       kb: "sandbox-run",
       w: "fill",
     },
   },
   ```

   In `REPOSITORY_KEYBOARD`, directly after `"environment-variables"` and before `"flow-editor"`:

   ```ts
   "sandbox-run": [
     ["Tab · Shift+Tab", "Moves to the header, the selected tab, the panel's controls, then a capped panel's scroll area"],
     ["Enter · Space", "Opens or folds the run on the header; shows a tab's panel on a tab"],
     ["Arrow Left · Arrow Right", "Moves between tabs and shows each"],
     ["Home · End", "Shows the first or last tab"],
   ],
   ```

   In `REPOSITORY_CARDS`, the `c-agent-output` card: append `"sandbox-run"` to `links` and `"SandboxRun"` to `groupNames`. The scene in `docs/src/sections/data.tsx` is left alone: a run needs its code and output strings, more than two lines. Then `bun run v4:specs` and `bun tools/v4/derive-showcase.ts`.
9. **Generate.** `bun run docs:gen`.
10. **Platform references.** After the `environment-variables` row: `| sandbox-run | Shared | Built | (none: iOS has no code run or console viewer control; the platform Collapsible and Tabs parts stay) | (none: Material 3 has no code run or console viewer component; the platform Collapsible and Tabs parts stay) | [sandbox-run (Web)](https://www.shadcn.io/ui/sandbox-run) (shadcn.io Sandbox Run: a folding card for code an agent ran, its status, and tabs for the code, the console output and the files it wrote) |`.
11. **Three-up.** Register in `docs/src/core/platform-skins.ts`: literal imports `import { SandboxRun as SandboxRunIOS } from "../../../src/organisms/sandbox-run/sandbox-run.ios.js";` and its Android twin beside FlowEditor's (`docs/src/core/platform-skins.ts:3-4`), `SandboxRun: SandboxRunIOS` in the ios table (`docs/src/core/platform-skins.ts:136`), `SandboxRun: SandboxRunAndroid` in the android table (`docs/src/core/platform-skins.ts:156`). `bun run --cwd docs check:skins`.
12. **Public API.** `tools/api/manifest.ts` beside FlowEditor's (`tools/api/manifest.ts:310-311`): `SandboxRun: { kind: "component", docs: "components/sandbox-run" }`, `SandboxRunProps: { kind: "type", docs: "components/sandbox-run" }`. `bun run check:api --write-snapshot`, then `bun run check:api`.
13. **Materials.** `tools/materials/manifest.ts`, in the `Collapsible` entry's form (`tools/materials/manifest.ts:71`): `{"name": "SandboxRun", "tier": "organisms", "family": "sandbox-run", "docsRoute": "components/sandbox-run", "roles": ["static", "inherited"], "target": "G on the Collapsible card part; I on the header's title; the Tabs track and the panels' CodeBlocks own their material", "unpaintedVariants": "The shell paints no fill; the status badge keeps its control pane and the running pulse animates opacity only.", "verification": ["solid-appearance", "glass-appearance", "mode-switch", "accessibility-fallback", "runtime-capability", "semantic-state"]}`. `bun run check:materials`.
14. **Interactions.** `tools/interactions/registry.ts`: add `"sandbox-run"` to `inventory` after `"environment-variables"`, and two evidence rows: `{ id: "sandbox-run-disclosure", components: ["sandbox-run"], layer: "unit-web", file: "test/sandbox-run.test.tsx", test: "the header folds and unfolds the run, starts open, and reports the reader's choice" }` and `{ id: "sandbox-run-tabs", components: ["sandbox-run"], layer: "unit-web", file: "test/sandbox-run.test.tsx", test: "only tabs with content show, and the selection follows value, defaultValue and onValueChange" }`. `e2e/support/state-recipes.ts`, a disabled recipe in the form of `collapsible`'s (`e2e/support/state-recipes.ts:2320`): `"sandbox-run": { disabled: disabled("disabled", byRole("button", /^migrate\.py/)) },`. The `disabled` handed to the Collapsible and Tabs parts is a disabled signal (`tools/audit/interaction-signals.ts:36-46`), which rules out a `static` entry and which this recipe answers, as `alert-dialog`'s answers the `disabled` it hands its kit Button (`e2e/support/state-recipes.ts:2300-2302`). No focus, press or hover recipe: the header button and the tabs are the Collapsible's and the Tabs' controls, whose own recipes capture those states, and the audit holds every recipe to the component's own controls (`tools/audit/state-coverage.ts:398-406`); the shell renders no `Pressable` and no tab stop of its own. The shell reads no `useHover`, so `tools/audit/state-recipes.test.ts:152` is unchanged. `bun run check:interactions`, `bun test ./tools/audit/state-recipes.test.ts`.
15. **Audit plan.** `tools/audit/plan-specifics.ts`: `{ slug: "sandbox-run", families: ["data-display"], native: "DF / DF (neither platform ships a code run viewer; the platform Collapsible and Tabs parts stay)", specifics: ["starts open, folds from the header, controlled and uncontrolled", "status precedence error, running, pending, with the word in the header's name", "only tabs with content show; a key selection survives a missing tab", "the running badge shares the trace pulse and holds still under Reduce Motion", "running output streams busy and follows its end with maxLines"] }`. The family is Collapsible's (`tools/audit/plan-specifics.ts:241`).
16. **Axes.** `tools/axes/registry.ts`: `import { statusOf as sandboxRunStatusOf } from "../../src/organisms/sandbox-run/sandbox-run.shared.tsx";` beside the `leadOf` import (`tools/axes/registry.ts:76`) and `subject({ id: "SandboxRun.status", components: ["SandboxRun"], pages: ["sandbox-run"], resolver: "src/organisms/sandbox-run/sandbox-run.shared.tsx#statusOf", members: ["error", "running", "pending"], resolve: sandboxRunStatusOf })` (the `Feed.lead` form, `tools/axes/registry.ts:492`). `bun run axes:record`.
17. **Tests.** Section 10.
18. **Generated references.** `bun run agent-docs:gen`.
19. **Size.** Measure the three bundles before and after against `JS_MAX_GZIP` (`scripts/check-size.ts:153`); raise it in the same commit only if crossed, in the file's comment form.
20. **Changeset.** `.changeset/sandbox-run.md`, `"@nannier/canvas": minor`: "Add SandboxRun, a folding card for code an agent ran in a sandbox: what ran and its status (running, error, pending or completed) in the header, over tabs for the code, the console output and the files it wrote, each a CodeBlock. Only tabs with content show; running output streams and follows its end; the running badge shares the trace pulse and holds still under Reduce Motion. Minor justification: one new public component (SandboxRun) with its type (SandboxRunProps), which agent output in a chat builds on."
21. **Verify** (section 10) and commit with the repository's author identity.

## 9. Chat integration

A run reaches a thread as a `body` row of its own; the reply is the next row of the same turn, because `body` renders under `content` (phase 08, section 5). The app holds the open state and folds the run when the reply starts, as the source advises:

```tsx
{ id: "a5-run", role: "assistant", content: "", body: (
  <SandboxRun title="analyze.py" running={!done} language="python" code={source} output={printed} files={written} maxLines={12} open={runOpen} onOpenChange={setRunOpen} />
) },
...(replyStarted ? [{ id: "a5", role: "assistant" as const, content: "The mean order value rose 12% in March.", streaming: replying }] : []),
```

The app calls `setRunOpen(false)` when the reply starts.

It is FILL and spans the row's content column (86 percent of the thread in the default layout, the reading column less 4 px in `assistant`, the full width in `terminal`; phase 08, section 5). Nothing in Chat changes in this phase.

## 10. Tests and verification

**`test/sandbox-run.test.tsx`** (web entry, inside `ThemeProvider`):

- "the header folds and unfolds the run, starts open, and reports the reader's choice": open at mount; a press folds and calls `onOpenChange(false)`; `collapsed` starts folded; `defaultOpen` wins over `collapsed`; a controlled `open` ignores presses until the parent changes it; `disabled` ignores presses.
- "the header is named by the title and the status word": "analyze.py, Completed", "analyze.py, Running", "analyze.py, Error", "analyze.py, Pending"; `statusLabel` replaces the word; `aria-expanded` follows the open state.
- "status precedence is error, running, pending": all three passed reads Error and warns once.
- "only tabs with content show, and the selection follows value, defaultValue and onValueChange": no `files` gives two tabs; the default selection is the first present tab; `defaultValue="output"` starts there; pressing a tab calls `onValueChange` with its key; a controlled `value` holds until changed.
- "a selected tab with no content falls back to the first tab and warns".
- "one panel shows without a tab strip": only `code` gives no `tablist` and no `tabpanel` role.
- "the panel is a tabpanel named by its tab": `role="tabpanel"`, named "Output" when Output is selected.
- "running sets busy and streams the output": the panel has `aria-busy="true"`; the output block's copy control is held.
- "error turns the output block to the error colour": the output block receives `error`.
- "the files tab lists paths and shows their count": the panel text holds one path per line; the tab's badge reads the count.
- "folding unmounts the panel and reopening keeps the selected tab".
- "the running badge holds still under Reduce Motion" (the spy in `test/reduced-motion.test.tsx:20`).
- "the running badge shares the trace channel": a running `SandboxRun` and a running `TraceLine` carry the same animated value.
- "copy and actions reach every panel": `copy` draws a copy control in the selected panel; an `actions` item is drawn with its label.

**`test/sandbox-run.logic.test.ts`**: `presentTabs` for every combination, including an empty `output` while running; `resolveTab` fallbacks; `statusTone`.

**Existing suites to extend.** `test/skins-smoke.test.tsx` (the form of `test/skins-smoke.test.tsx:259-270`): `{ name: "SandboxRun", dir: "organisms/sandbox-run", file: "sandbox-run", props: { title: "analyze.py", running: true, code: "print(1)", language: "python", output: "1", files: ["out.csv"] } }`, so the injected Collapsible and Tabs mount on all three entries. `test/anatomy-parts-data.test.tsx`, beside Chat's case (`test/anatomy-parts-data.test.tsx:52-57`): `it("SandboxRun", ...)` with those props, expecting `["Header", "Panel", "Status", "Tabs", "Title"]`.

**Focused commands.**

```bash
bun test ./test/sandbox-run.test.tsx ./test/sandbox-run.logic.test.ts ./test/trace.test.tsx
bun test ./test/skins-smoke.test.tsx ./test/anatomy-parts-data.test.tsx ./test/axes.test.ts ./test/reduced-motion.test.tsx
bun test ./test/design-rules-shells.test.ts ./test/design-rules-source.test.ts ./test/design-rules-type-floors.test.ts
bun test ./test/touch-target-coverage.test.ts ./test/platform-references.test.ts ./test/native-roles.test.ts
bun test ./test/docs-showcase.test.ts ./test/docs-library.test.ts ./test/detail-presentation.test.ts ./test/detail-specs.test.ts ./test/docs-platform-content.test.ts
bun test ./tools/audit/state-recipes.test.ts
bun run check:api && bun run check:materials && bun run check:interactions && bun run v4:specs:check
bun run check:docs-components
bun run --cwd docs check:skins && bun run --cwd docs check:nav
bun run typecheck && bun run --cwd docs typecheck
```

Once per phase: `bun run docs:gen:check`, `bun run agent-docs:gen:check`, the build and `check-size`.

**By eye.** `/components/sandbox-run`:

- Web, iOS, Android; light and dark; solid and glass; 390 and 1440 wide.
- The four statuses side by side; a long title truncating before its badge.
- The running pulse on the pill for three full cycles beside a running trace line on the same screen, then with Reduce Motion toggled while it runs.
- Streaming: output appended every 700 ms with `maxLines`, scrolling up to stop following and back down to resume.
- The error output in both schemes.
- The segmented control on iOS and Material tabs on Android in the three-up, with one, two and three tabs.
- Fold and unfold with Reduce Motion on and off.
- VoiceOver, TalkBack and a desktop screen reader: the header's name with the word; the tab panel's name; nothing spoken when the status changes.
- A right-to-left run for the header order and the arrow keys.

The report ends with the Preview block for `components/sandbox-run`.

## 11. Acceptance criteria

- [ ] `SandboxRun` and `SandboxRunProps` are exported; `RunningText` stays kit-internal and is imported by path.
- [ ] No string enum for a style or status, no `style` restyle; status resolves error, running, pending, else completed, and a conflict warns.
- [ ] The card starts open unless `collapsed`, folds from its header, and works controlled and uncontrolled; `defaultOpen`, when given, wins over `collapsed`; `disabled` stops the header and the tabs.
- [ ] The header is a button named "<title>, <word>" with its expanded state; no status change is announced.
- [ ] Only tabs with content show, in the order Code, Output, Files; one panel shows without a strip; the selection keys follow `value`, `defaultValue` and `onValueChange`.
- [ ] The panel is a `tabpanel` named by its tab; running sets busy and streams the output; error turns the output to the error colour.
- [ ] The running badge shares the trace pulse's channel and holds still under Reduce Motion; no new tunable number exists.
- [ ] The Collapsible and Tabs are platform parts registered in `docs/src/core/platform-skins.ts`; `PLATFORM-REFERENCES.md` has the `Shared` row.
- [ ] The shell paints no material; glass and solid follow the Collapsible card, Tabs and CodeBlock.
- [ ] `components/sandbox-run` renders with playground, anatomy, states and keyboard table; the entry follows `environment-variables` in `REPOSITORY_COMPONENTS`, `REPOSITORY_KEYBOARD` and `ENTRIES`, before `flow-editor`; `c-agent-output` links it.
- [ ] API, materials, interactions (inventory, two evidence rows), state recipes (with `disabled`), audit plan and axes registries pass their checks.
- [ ] The focused commands of section 10 pass; the changeset is a minor naming only `@nannier/canvas`.

## 12. Risks and open questions

1. **Data, not children, for the panels.** Recommended: `code`, `output` and `files` strings (section 3). Reason: the component sets each panel's treatment and its status-driven props, and decides which tabs exist; with children it could do neither. The cost: a run that produced an image or a table cannot show it here. An app that needs that composes `Collapsible`, `Tabs` and its own panel, which the Don't fence on the page names.
2. **The whole badge pulses.** The source pulses only the badge's dot; Badge draws its dot internally with no hook. Recommended: wrap the whole badge in `RunningText`, the family's one running treatment, so every running thing in the kit moves the same way. Check the pill's contrast at the 0.6 floor in the by-eye pass; if the owner wants the dot alone, that is an extension of Badge (a `running` dot) in its own phase, not a second treatment here.
3. **No approval states.** The AI SDK's Awaiting approval, Responded and Denied map onto the source's badge. Recommended: drop them. Reason: approval is `Confirmation`'s job (DECISIONS section 2), and a run waiting for approval has not run; the app shows `pending` with a `Confirmation` beside it.
4. **No announcement of the status change.** As the source. Recommended: keep. Reason: a thread can hold several runs, and a live region per card would talk over the reply; the word is in the header's name for a reader who returns.
5. **The card starts open; `collapsed` folds it.** Closed by the cross-plan review: every other `defaultOpen` in the family and `Collapsible` itself (`src/molecules/collapsible/collapsible.shared.tsx:204`) default false, and the state-value exemption of rule 15 covers passing `false` to an app-controlled value, not a boolean whose default is on. So `defaultOpen` no longer defaults true and the docs never fold a card with `defaultOpen={false}` (it still works, as the uncontrolled seed); the source's open default is kept, and the named off word `collapsed`, the family's word (phases 30 and 37), folds it. A run is shown to be read and the app folds it when the reply starts. What would settle it the other way: an owner line in DECISIONS section 3, item 4 that `defaultOpen` may default true where the source does.
6. **Copy and actions live in the panel, not the tab bar.** The source draws copy and download at the end of the tab bar. Recommended: pass them to the panel's `CodeBlock`, which owns copy and its action chips after phase 02. Reason: Tabs has no trailing slot, and copy belongs to the text it copies. On a phone the chips sit in the code block's header, under the strip.
7. **Code blocks keep their frame.** The source sits its code block flush in the panel; `CodeBlock` has no unframed variant, only `attached`, which squares its top edge (`src/molecules/code-block/code-block.shared.tsx:232`). Recommended: accept a framed block inside the card's inset. If the nested frame reads heavy in glass, the fix is a `flush` modifier on `CodeBlock` in its own patch, not a local restyle.
8. **Focus inside a folding panel.** Collapsible unmounts content on fold, so focus inside the panel is lost. Recommended: accept Collapsible's behaviour here and raise it for Collapsible as a whole, since every Collapsible has it; this phase does not patch the part.
9. **An exception to DECISIONS: phase 01.** DECISIONS lists only phase 02 as this phase's dependency. The running badge must use phase 01's `RunningText` (DECISIONS section 7: every running line uses the one treatment), so the header names 01 too. Recommended: record 01 in the dependency index; phases land in number order, so nothing moves.
10. **Selection keys as a string union.** `value` takes `"code" | "output" | "files"`. Rule 13 bans string enums for style and status; this is a selection value under rule 7, and an index would point at a different tab when one is hidden. Recommended: keep the union, inline and not exported.
11. **`ansi` always on for output.** Recommended: always parse ANSI in the output panel. Reason: console output is where escape codes appear, and plain text parses as plain text. Confirm in phase 02's parser tests that text with no escape sequences renders unchanged.
12. **Folding a running card.** The output panel unmounts and its follow state is lost; on reopening it starts at the end, which is what following would show. Recommended: accept.

**Not verified.**

- The bundle size after this phase; nothing was built.
- How VoiceOver and TalkBack treat a `tabpanel` role, which has no native trait.
- That `RunningText` accepts a `Badge` child with no layout shift.
- The exact lines of the `environment-variables` entries in each registry: phase 32 adds them.
