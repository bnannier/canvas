# Phase 36: Agent → AgentCard

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/agent |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/agent.md` |
| Kind | New kit component |
| Canvas exports | `AgentCard`; types `AgentCardProps`, `AgentCardItem`, `AgentCardAction` |
| Tier and directory | `src/organisms/agent-card/` |
| Docs page | `components/agent-card`, new |
| Depends on | 02 (the tool and output schemas are `CodeBlock`s capped with its `maxLines`) |
| Unblocks | none |
| Size | M: one card composed from four kit components (Card, Accordion, Badge, CodeBlock) plus Button actions, with one controllable open set and the full docs and registry filing of a new organism |
| New capability needed | none |

## 1. What the shadcn component does

A card that describes an agent before it runs: its name and model, its instructions (the system
prompt), the tools it may call, each opening into the tool's input schema, and the schema of its
output. It belongs on a settings page, in an agent picker or in documentation. A run that already
happened is shown by other components (`Subagent`, `ToolCall`), not by this one. Every part except
the header is optional, and the card draws only the parts it is given.

Parts:

- `Agent`: the root card.
- `AgentHeader`: one row with the agent's name, the model as a badge after it, and any children
  (an "Expand all" button, a tool-count badge) pushed to the far end. The name and the model badge
  shrink and end with an ellipsis when the row is narrow; the children keep their full width.
- `AgentContent`: the body that holds the three sections below.
- `AgentInstructions`: the system prompt in a box under a heading ("Instructions" by default). It
  keeps line breaks, wraps, grows with its text with no height cap and no scroll, and shows plain
  text (Markdown is not parsed).
- `AgentTools`: an accordion of tool rows under a heading ("Tools" by default). The rows form a
  group named by the heading. Several rows may be open at once by default (`multiple` true).
- `AgentTool`: one accordion item. The row's label is the tool's description, or "No description"
  when it has none. The panel prints the tool's input schema as pretty JSON in a code block with a
  copy button. It reads `jsonSchema` first, then `inputSchema`, and unwraps the AI SDK's
  `jsonSchema()` and `zodSchema()` wrappers; a bare Zod schema is not converted.
- `AgentOutput`: the output schema in a highlighted code block with copy, under a heading
  ("Output Schema" by default), `language` defaulting to "typescript". It is capped at 18rem and
  scrolls inside past that. It is omitted when the agent answers in free text.

States:

- A tool row is open or closed; several may be open, or only one with `multiple` false.
- A tool row, or the whole list, is disabled.
- A tool with no description reads "No description".
- With controlled state, an "Expand all" header button turns into "Collapse all" once every row is
  open (a demo, built by the app).
- A card with only some parts: header only, or header and instructions only.
- The copy button shows "Copied" for a moment.

Behaviour rules, with the owner of each:

- The open set belongs to the accordion: uncontrolled through `defaultValue`, or owned by the app
  through `value` and `onValueChange`, which receives the new array of open values.
- An app opens a tool on load (a deep link, the tool that last failed) by putting its value in
  `defaultValue` or `value`.
- Header children sit after the name and the model badge at the far end of the row.
- The name and the model truncate; badge and button children do not shrink.
- Schema blocks scroll inside; the block takes focus so arrow keys scroll it. The copy button
  appears on hover and on focus and copies the whole schema.
- The instructions box grows with its text.

Keyboard and accessibility:

- Each tool row is a button inside an `h3`, so rows are heading outline entries.
- The rows are a group named by the tools heading; each row reports `aria-expanded`.
- Space and Enter toggle a row. Tab moves to the next row or, inside an open tool, to the copy
  button and then the schema block. Shift+Tab goes back.
- The schema block is focusable for keyboard scrolling; the copy button is visible on focus and
  announces "Copied".
- The bot icon is hidden from assistive technology.
- Every part carries a `data-slot`.

Data it consumes: the agent's name and model as strings; the instructions as a string; each tool
as `{ description?, inputSchema?, jsonSchema? }`; the output schema as a string (TypeScript source,
JSON Schema text or Zod source); the open values as an array of strings.

Unverified (from the facts file):

- The card's own borders and spacing.
- The code block's own props.
- Whether a long tool description truncates in its row.

## 2. What Canvas has today

- **No agent card.** Nothing in `src/` describes an agent's configuration. `Chat` draws a provider
  mark for a message (`ChatMessageData.providerIcon`), not an agent definition.
- **The disclosure list.** `Accordion` takes `items: AccordionItem[]` with `key`, `title`, an
  optional `description` and a `content` node (`src/molecules/accordion/accordion.shared.tsx:115-127`).
  It is uncontrolled or controlled through `value`, `defaultValue` and `onValueChange`, single-open
  by default with `multiple` to allow several, and takes `disabled` for the whole group
  (`src/molecules/accordion/accordion.shared.tsx:129-170`). With no `items` it falls back to
  demonstration rows (`src/molecules/accordion/accordion.shared.tsx:176-180`), so a caller must
  always pass an array. A row is a `Pressable` button named by the item's `title`, with
  `aria-expanded` (`src/molecules/accordion/accordion.shared.tsx:265-283`); the description is a
  muted line under the title and is not part of the name (`:288-296`); a string `content` renders
  in the skin's panel type (`:309-313`); content mounts only while open (`:308`). The chevron turns
  over 180 ms, 0 under Reduce Motion (`:243-250`), and the panel reveal uses `LayoutAnimation`
  (`:346`). A disabled row dims to 0.4 (`:392`). The anatomy parts are Item, Header, Chevron and
  Panel (`:329-332`).
- **Accordion's platforms.** On iOS the default Accordion is the inset-grouped card
  (`src/molecules/accordion/accordion.styles.ts:122-128`), its own skin object
  (`src/molecules/accordion/accordion.styles.ts:112`), and the iOS entry injects the iOS `Card`
  (`src/molecules/accordion/accordion.ios.tsx:1-7`). It is therefore a divergent build that a shell
  takes as a part. The web rows are 14 px tall in padding, 500 14 in the foreground, parted by a 1 px
  `border` hairline, with a 16 px chevron in the subtle ink turning 180 degrees
  (`src/molecules/accordion/accordion.styles.ts:33-89`), the hand-off's accordion
  (`tools/v4/handoff/cv-kit-data.js:39-40`). The hand-off names its keyboard model `disclosure`
  (`tools/v4/handoff/cv-kit-data.js:39`), whose rows claim arrow keys between headers
  (`tools/v4/handoff/cv-kit.js:111`); Canvas's Accordion handles no arrow keys today (no key handler
  in `src/molecules/accordion/`).
- **The card.** `Card` takes `children`, `title`, an `icon` node, a `description` and an `actions`
  node for the trailing header content (`src/molecules/card/card.shared.tsx:114-130`). Its web look
  is the `card` fill under a 1 px `border` hairline with the small shadow and a 20 px inset
  (`src/molecules/card/card.styles.ts:18-28`), the hand-off's card padding 14 / 20 / 28
  (`tools/v4/handoff/cv-kit-data.js:9`). It fills its parent (`src/molecules/card/card.shared.tsx:357`).
  Under glass it is a content-layer pane through `GlassSurface`, and a plain `View` in solid mode
  (`src/molecules/card/card.shared.tsx:340-344`).
  iOS and Android build their own card skins (`src/molecules/card/card.styles.ts:29-35`, `:190`, `:223`), so it is
  divergent and is taken as a part (Chat does so, `src/organisms/chat/chat.ios.tsx:13`, `:18`).
- **Badges.** `Badge` takes `mono` (the code face), `small` (18 px), `secondary` (the quiet surface
  pill), `truncate` (one line that shrinks with an ellipsis) and `accessibilityLabel`
  (`src/atoms/badge/badge.shared.tsx:93`, `:172`, `:178`, `:194`, `:216`). Its iOS and Android skins are
  the web skin (`src/atoms/badge/badge.styles.ts:84-85`), so a shell imports it directly.
- **Code blocks.** `CodeBlock` takes `code`, `language`, `compact`, `copy` and `headerless`, which
  draws no header and floats the copy chip over the top end corner
  (`src/molecules/code-block/code-block.shared.tsx:183`, `:193`, `:221`, `:233-240`). Its copy chip
  is named "Copy code" and then "Copied" (`src/molecules/code-block/code-block.shared.tsx:499`). The
  compact ramp is 12 / 20.4 (`src/molecules/code-block/code-block.styles.ts:63`). Its iOS and
  Android skins are the web skin (`src/molecules/code-block/code-block.styles.ts:509-510`). A
  language the tokenizer does not know renders monochrome (`src/molecules/code-block/code-block.shared.tsx:60`);
  "typescript" is a known alias (`src/molecules/code-block/tokenize.ts:278`). Phase 02 adds
  `maxLines` (a height cap in lines; `plans/ai-chat/briefs/foundation-api.md`, its Phase 02
  section), makes the capped vertical viewport a tab stop only while it overflows
  (`plans/ai-chat/phases/02-code-block.md:600`), keeps CodeBlock free of injected parts
  (`plans/ai-chat/phases/02-code-block.md:96`), and names the chip "Copied" or "Copy failed" after
  a press (`plans/ai-chat/phases/02-code-block.md:615`).
- **Buttons.** An icon-only `Button` is `iconLeft` with an icon size such as `compactIcon` (the
  28 px box) and an `accessibilityLabel` (`src/atoms/button/button.shared.tsx:37`, `:41`, `:133`);
  `ghost` is the bare intent (`:126`). It reports `selected` as `accessibilityState.selected`
  (`src/atoms/button/button.shared.tsx:342`). Button is a divergent build.
- **Glyphs.** `bot` (`src/atoms/icon/icon.glyphs.ts:198`) and `chevronsUpDown` (`:377`) exist. A
  glyph named by an `IconName` string is drawn as `<Icon {...{ [name]: true }} />`
  (`src/organisms/tabs/tabs.shared.tsx:271`). `Icon`'s `subtle` is the second ink
  (`src/atoms/icon/icon.shared.tsx:86-87`).
- **Inner fills.** `withInnerFill(theme, style)` turns an opaque `muted` fill into an ink tint under
  glass and returns the style unchanged in solid mode (`src/style/glass-fill.ts:55`).
- **Type and space.** The type roles are in `src/style/type-scale.ts:15-33` (`subheading` 17 / 500,
  `small` 13, `caption` 12, the 11 px `eyebrow`). The spacing steps are in `src/style/tokens.ts:786-800`;
  the layout gap names are `snug` 8, `cozy` 12, `relaxed` 16 (`styles/tokens/spacing.css:12`). The
  web tile corner is 12 (`src/style/tokens.ts:873`). `MONO_FONT` is the kit's code face
  (`src/style/mono.ts:17`).
- **A group name.** A `role="group"` wrapper named with `accessibilityLabel` and `aria-label` is how
  Form names a section (`src/molecules/form/form.shared.tsx:174`).

Missing: a component that describes an agent; a heading per section inside a card; a tool list that
opens to a schema; an output schema block. Every piece to build it exists.

## 3. Conversion decisions

| shadcn part, prop, state or behaviour | Canvas form |
|---|---|
| `Agent` root card | the kit `Card` as an injected part, holding one column |
| `Agent.className` | dropped: no style restyling; `style?: LayoutStyle` places the card |
| `className` on `AgentHeader`, `AgentContent`, `AgentInstructions`, `AgentTools`, `AgentTool`, `AgentOutput` | dropped: no restyling, and none of these is a public part |
| Card fills its container's width | FILL through the composed `Card` (`card.shared.tsx:357`) |
| `AgentHeader` | the header row the component draws; not a public part |
| `AgentHeader.name` (required) | `title: string`, required (DECISIONS section 3.5: the main text is `title`) |
| `AgentHeader.model` | `model?: string`, a `Badge secondary mono small truncate` after the title |
| `AgentHeader` children at the far end | `detail?: string \| number` (a short trailing value: "3 tools") and `actions?: readonly AgentCardAction[]` (icon buttons) |
| "Expand all" header button | an `AgentCardAction` the app passes with controlled `expanded` (the Controlled example) |
| Tool-count Badge in the header | `detail` |
| Name and model truncate; children keep their width | the name is one line with an ellipsis and shrinks; the model badge `truncate`; the detail and actions never shrink |
| Bot icon, hidden from assistive technology | `icon?: IconName`, default `bot`, decorative; `avatar?: ReactNode` (an agent's picture) wins over it |
| `AgentContent` | dropped as a part: the column under the header |
| `AgentInstructions.children` | `instructions?: string` |
| `AgentInstructions.label` | `instructionsLabel?: string`, default "Instructions" |
| Instructions keep line breaks, grow, no cap, plain text | a `Text` with the string as given; no `numberOfLines`; no Markdown |
| `AgentTools` (Base UI Accordion) | the kit `Accordion` as an injected part |
| `AgentTools.label` | `toolsLabel?: string`, default "Tools": the visible heading and the group's name |
| `AgentTools.value` / `defaultValue` / `onValueChange` | `expanded?: readonly string[]`, `defaultExpanded?: readonly string[]`, `onExpandedChange?: (expanded: string[]) => void`, the open tool names, in phase 30's open-set words (DECISIONS section 3.6 keeps `value` for selection); the source's second `eventDetails` argument is dropped (Base UI plumbing) |
| `AgentTools.multiple` (default true) | on by default; the off word is `single` |
| `AgentTools.disabled` | `disabled?: boolean`, passed to the Accordion |
| `AgentTools.hiddenUntilFound` | dropped: browser find-in-page has no counterpart on native; closed panels are not mounted |
| `AgentTools.keepMounted` | dropped: Accordion mounts a panel only while open (`accordion.shared.tsx:308`) |
| `AgentTools.loopFocus`, `orientation` | dropped: deprecated with no effect in the source |
| `AgentTools.render`, `AgentTool.render` | dropped: host replacement is a DOM mechanism |
| `AgentTool.tool` | `AgentCardItem`: `{ name, description?, schema?, disabled? }` |
| `AgentTool.value` (auto-generated when missing) | `AgentCardItem.name`, required and unique; it is the Accordion key |
| `AgentTool.disabled` | `AgentCardItem.disabled` |
| `AgentTool.onOpenChange` | dropped: `onExpandedChange` reports the whole open set, the Accordion form |
| Row label is the description, else "No description" | the row's title is the tool `name` and its muted second line is the `description`; a tool with no description draws no second line |
| Panel: input schema as pretty JSON in a code block with copy | `CodeBlock compact copy headerless language="json"` with `maxLines`; an object `schema` is `JSON.stringify(schema, null, 2)`, a string is shown as given |
| Reads `jsonSchema`, then `inputSchema`; unwraps AI SDK wrappers | dropped: the app passes the JSON Schema (`schema`); the kit imports no AI SDK and no Zod |
| A tool with no schema | its panel is the words `noInputLabel` (default "Takes no input") in the Accordion's panel type |
| `AgentOutput.schema` | `outputSchema?: string` (`output` is a run's result elsewhere in the family) |
| `AgentOutput.label` | `outputSchemaLabel?: string`, default "Output schema" |
| `AgentOutput.language` (default "typescript") | `outputSchemaLanguage?: string`, default "typescript"; an unknown grammar draws monochrome text, as CodeBlock does (`code-block.shared.tsx:60`) |
| Output capped at 18rem, scrolls inside | `maxLines` 14 at the compact 20.4 px line, 285.6 px (section 5) |
| Card shows only the parts given | each section renders only when its data is present; an absent section leaves no node and no gap |
| Open or closed state, `aria-expanded` | Accordion's row (`accordion.shared.tsx:265-283`) |
| Single or several open | `single` |
| Disabled row or list | `AgentCardItem.disabled`, `disabled` |
| "Copied" feedback | CodeBlock's copy chip (`code-block.shared.tsx:499`), "Copied" or "Copy failed" after phase 02 |
| Row button inside an `h3` | dropped: React Native has no heading inside a button; each section heading is `role="heading"` instead |
| Rows grouped and named by the label | a `role="group"` wrapper named `toolsLabel` |
| Schema block focusable for scrolling | phase 02's capped viewport, a tab stop only while it overflows |
| Copy button shown on hover or focus | the CodeBlock chip as drawn; the hover reveal is a web mechanism and is dropped |
| `data-slot` on every part | dropped: CSS targeting; the docs number parts through anatomy (section 5) |
| CSS truncate and `shrink-0` | `numberOfLines={1}` with `flexShrink` on the name; Badge `truncate` |
| Syntax highlighter in Code Block | CodeBlock's own grammars |
| Clipboard API | CodeBlock's copy (phase 02's clipboard module) |
| `tabIndex` on the scrollable `pre` | phase 02's capped viewport |
| Composed from Accordion | the kit `Accordion` part |
| Composed from Badge | the kit `Badge` |
| Composed from Code Block | the kit `CodeBlock` |
| Composed from Button (listed) | the kit `Button` part for `actions` |
| Composed from Card (related) | the kit `Card` part |
| Composed from Tabs, Dialog (listed) | dropped: page demos (an agent switcher, a details dialog) that the app composes from the kit `Tabs` and `Dialog` |
| Dependency: Base UI Accordion | the kit `Accordion` |
| Dependency: AI SDK `tool()`, `jsonSchema()`, `zodSchema()` | dropped: demo-only; the docs show the app passing a JSON Schema object |
| Dependency: Zod `z.toJSONSchema` | dropped: the app converts before it passes `schema` |
| Team demo (several cards, instructions only) | the "Team" example: a `Column` of header-and-instructions cards |

**One export.** The shadcn parts become props and data on one component (DECISIONS section 3.1).
The tools are a typed array of plain objects (section 3.2). The name `AgentCard` is DECISIONS
section 2's.

**State.** The open set is the only state. It is the app's when `expanded` is passed and the
Accordion's otherwise (`accordion.shared.tsx:337-341`); AgentCard keeps no copy of its own. Copy
feedback is CodeBlock's.

**Why `single` and not `multiple`.** The source opens several rows by default; the kit's Accordion
opens one by default. AgentCard keeps the source's behaviour, so the boolean names the change from
it: `single`, a named off word (authoring rule 1.15).

**Browser-only mechanisms.** The `h3` around each row becomes a `role="heading"` on each section's
label. `hiddenUntilFound` and `data-slot` are dropped. The hover reveal of the copy chip is dropped:
the chip is always drawn, as CodeBlock draws it. CSS truncation is `numberOfLines` and Badge
`truncate`.

## 4. Canvas API

```ts
import type { ReactNode } from "react";
import type { GestureResponderEvent } from "react-native";
import type { IconName } from "../../atoms/icon/icon.js";
import type { LayoutStyle } from "../../style/index.js";

/** One tool the agent may call: a row that opens into its input schema. */
export interface AgentCardItem {
  /** The tool's name, as the model calls it: "search_web". The row's title and its accessible name; unique in the card. */
  name: string;
  /** What the tool does, drawn as the row's muted second line. */
  description?: string;
  /**
   * The tool's input schema. An object is printed as JSON with two-space indents; a string is
   * shown as given. Pass JSON Schema: convert a Zod schema or an AI SDK wrapper before passing it.
   */
  schema?: string | object;
  /** The row does not open and reads dimmed. */
  disabled?: boolean;
}

/** One icon action at the end of the header: "Expand all", "Edit agent". */
export interface AgentCardAction {
  /** The glyph the button draws. */
  icon: IconName;
  /** The button's accessible name, since it shows no text. */
  label: string;
  /** Called when the button is pressed. */
  onPress?: (event: GestureResponderEvent) => void;
  /** The button does not respond and reads dimmed. */
  disabled?: boolean;
  /** Reports the button as a selected toggle. Pass `false` for a toggle that is off; omit it for a plain action. */
  selected?: boolean;
}

export interface AgentCardProps {
  // Header
  /** The agent's name. One line, cut with an ellipsis when the row is narrow. */
  title: string;
  /** The model the agent runs on, drawn as a badge after the title: "claude-sonnet-4". */
  model?: string;
  /** The leading glyph. Default `bot`. Hidden from assistive technology. */
  icon?: IconName;
  /** The agent's picture, in the place of the glyph; wins over `icon`. */
  avatar?: ReactNode;
  /** A short trailing value at the end of the header: "3 tools". */
  detail?: string | number;
  /** Icon buttons at the end of the header, after `detail`. */
  actions?: readonly AgentCardAction[];

  // Sections
  /** The system prompt. Line breaks are kept; the text is plain, never Markdown. */
  instructions?: string;
  /** The tools the agent may call, top to bottom. */
  tools?: readonly AgentCardItem[];
  /** The schema of the agent's output, as text: a TypeScript type, JSON Schema or Zod source. */
  outputSchema?: string;
  /** The grammar `outputSchema` is highlighted in. Default "typescript". */
  outputSchemaLanguage?: string;

  // Open tools
  /** The names of the open tools, controlled. Pair with `onExpandedChange`. */
  expanded?: readonly string[];
  /** The names of the tools open at first, uncontrolled. Read once. */
  defaultExpanded?: readonly string[];
  /** Called with the names of the open tools whenever a row opens or closes. */
  onExpandedChange?: (expanded: string[]) => void;
  /** Open one tool at a time: opening a row closes the others. Several may be open by default. */
  single?: boolean;
  /** Every tool row stops opening and reads dimmed. */
  disabled?: boolean;

  // Words
  /** The instructions heading. Default "Instructions". */
  instructionsLabel?: string;
  /** The tools heading and the accessible name of the tool group. Default "Tools". */
  toolsLabel?: string;
  /** The output schema heading. Default "Output schema". */
  outputSchemaLabel?: string;
  /** The panel of a tool with no `schema`. Default "Takes no input". */
  noInputLabel?: string;

  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width: the parent layout container provides the bounds. */
  style?: LayoutStyle;
}
```

Rules:

- **Axes.** No style axis. `single` is the open mode; `disabled` is a state. Neither conflicts with
  the other.
- **Leading visual.** `avatar`, then `icon`, then `bot`. A glyph is always drawn; there is no way to
  draw none (section 12).
- **Sections.** Instructions, then tools, then output, each only when present: `instructions` is a
  non-empty string, `tools` has at least one item, `outputSchema` is a non-empty string. A card
  given only `title` is the header alone.
- **Open state.** `expanded` given: controlled, and AgentCard passes it through as the Accordion's
  `value`. Otherwise the Accordion's own store, seeded from `defaultExpanded`. Under `single`,
  AgentCard hands the Accordion the first name of the set (or nothing) and reports a set of zero or
  one name. A name in the open set that matches no tool opens nothing.
- **Callbacks.** `onExpandedChange` always receives a fresh `string[]`.
- **Sizing.** FILL: the composed `Card` fills its parent (`card.shared.tsx:357`). No measure axis.
- **Tool names.** Duplicate `name`s are a caller error; development builds warn through `devWarn`
  (the kit's warning helper, imported by `card.shared.tsx:3`).

```tsx
<AgentCard
  title="Research agent"
  model="claude-sonnet-4"
  detail="2 tools"
  instructions={"You research a topic and cite every claim.\nAnswer in under 200 words."}
  tools={[
    { name: "search_web", description: "Search the web and return the top results.", schema: searchSchema },
    { name: "read_page", description: "Fetch a page and return its text.", schema: readSchema },
  ]}
  outputSchema={"interface Answer {\n  summary: string;\n  sources: string[];\n}"}
/>

<AgentCard
  title="Triage agent"
  tools={tools}
  expanded={open}
  onExpandedChange={setOpen}
  actions={[
    {
      icon: "chevronsUpDown",
      label: open.length === tools.length ? "Collapse all" : "Expand all",
      onPress: () => setOpen(open.length === tools.length ? [] : tools.map((tool) => tool.name)),
    },
  ]}
/>
```

## 5. Anatomy and look

**Anatomy parts**, taken with `useAnatomyPart` before the tree's `AnatomyScope` so the composed
Card, Accordion and CodeBlock register none of theirs, as Accordion does
(`src/molecules/accordion/accordion.shared.tsx:325-332`): Card (the root box), Header, Name, Model,
Instructions, Tools, Output. Instructions, Tools and Output are each the section column with its
heading. A part that is absent is not registered.

**Structure.**

```
Card (kit part, default look)
└─ Column, gap relaxed 16
   ├─ Header row, gap snug 8, items centred
   │  ├─ avatar node, or Icon <icon> 16 subtle
   │  ├─ Name (one line, shrinks)
   │  ├─ Badge secondary mono small truncate  (model)
   │  ├─ (flex spacer)
   │  ├─ detail text
   │  └─ Button ghost compactIcon × actions
   ├─ Instructions section: heading, then the well
   ├─ Tools section: heading, then the group with the Accordion
   └─ Output section: heading, then the CodeBlock
```

**Metrics.** Every number below lives in the skin (`agent-card.styles.ts`), never in a prop.

| Element | Value | Source |
|---|---|---|
| Card | the kit `Card` default: `card` fill, 1 px `border`, small shadow, 20 inset, web card corner 16 | `src/molecules/card/card.styles.ts:18-28`; `src/style/tokens.ts:873`; `tools/v4/handoff/cv-kit-data.js:9` |
| Column gap between header and sections | 16 (`relaxed`, `spacing["4"]`) | `styles/tokens/spacing.css:12`; `src/style/tokens.ts:796` |
| Header gap | 8 (`snug`, `spacing["2"]`) | `src/style/tokens.ts:792` |
| Leading glyph | 16, `subtle` (the second ink, `muted-foreground`) | `src/atoms/icon/icon.shared.tsx:86-87`; the hand-off accordion chevron size, `tools/v4/handoff/cv-kit-data.js:39-40` |
| Name | `typeRoles.subheading` 17 / 22.1 / 500, `foreground` | `src/style/type-scale.ts:22` |
| Model | `Badge secondary mono small truncate`: 18 px pill, 11 px code face | `src/atoms/badge/badge.shared.tsx:93`; `src/atoms/badge/badge.styles.ts:38`; `tools/v4/handoff/cv-kit-controls.js:93` |
| Detail | `typeRoles.caption` 12 / 17.4 in `MONO_FONT`, `subtle-foreground` | `src/style/type-scale.ts:27`; `src/style/mono.ts:17` |
| Action button | `Button ghost compactIcon`, 28 px box, 16 px glyph | `src/atoms/button/button.shared.tsx:126`, `:133` |
| Section heading | `typeRoles.eyebrow` 11 / 11 / 500, tracking 1.1, uppercase, in `MONO_FONT`, `subtle-foreground` | `src/style/type-scale.ts:30`; the hand-off's 11 px mono section label (`plans/ai-chat/briefs/kit-parts.md`, section 5.4, Dropdown row) |
| Heading to its content | 8 (`snug`) | `src/style/tokens.ts:792` |
| Instructions well | `muted` fill through `withInnerFill`, web tile corner 12, padding 12 (`spacing["3"]`) | `src/style/glass-fill.ts:55`; `src/style/tokens.ts:873`, `:794` |
| Instructions text | `typeRoles.small` 13 / 19.5, `foreground` | `src/style/type-scale.ts:26` |
| Tool rows | the kit `Accordion` default (no `card`): 14 vertical padding, 500 14 title, 400 12 description, 1 px hairline between rows | `src/molecules/accordion/accordion.styles.ts:58-89` |
| Schema blocks | `CodeBlock compact copy headerless`, `maxLines` 14: 14 lines of 20.4 px is 285.6 px, the source's 18rem (288 px) rounded down to whole lines | `src/molecules/code-block/code-block.styles.ts:63` |

The section heading's 11 px is under the 12 px body floor. The skin's `sectionLabel` spreads
`typeRoles.eyebrow` and adds only the mono face and the ink, so its size is written in
`src/style/type-scale.ts`, whose `typeRoles.eyebrow` is already declared a `caption`
(`tools/tokens/type-roles.ts:60`), as Typography's spread is (`tools/tokens/type-roles.ts:76`). No
`TEXT_ROLES` row is added: a row that covers no text under 12 fails
`test/design-rules-type-floors.test.ts` (section 8, step 18). The well's corner is the tile role,
declared in `tools/tokens/shape-roles.ts`.

**Platforms.** Neither platform ships an agent card (DECISIONS section 6), so `iosSkin` and
`androidSkin` are the web skin. The look still differs per platform through the injected parts: the
iOS and Android `Card` (`src/molecules/card/card.styles.ts:29-35`), the iOS inset-grouped Accordion
(`src/molecules/accordion/accordion.styles.ts:122-128`) and the Android Accordion's ripple, and the
platform `Button`. Text takes each platform's own face through the kit `Text`.

**Solid and glass.** AgentCard paints no pane of its own. The composed `Card` is the content pane
and resolves its own material; the iOS Accordion's inset group is a second content pane inside it
(section 12); `CodeBlock` resolves its own. The instructions well is an inner fill: in solid mode the
opaque `muted` token, under glass an ink tint (`src/style/glass-fill.ts:55`). Badges are control
pucks of their own. In solid mode no material node renders anywhere in the tree.

**Hand-off.** The hand-off does not draw an agent card. It is drawn from the hand-off's card,
accordion, badge and code vocabulary above and filed as a repository component
(`tools/v4/repository-components.ts:42-50`), which the parity tooling treats as having no reference
presentation (`test/detail-presentation.test.ts:51`).

## 6. Behaviour

**State machine.** One open set of tool names. A row press asks the Accordion to toggle; the
Accordion computes the next set and calls back (`accordion.shared.tsx:342-356`); AgentCard
normalises the value to `string[]` and calls `onExpandedChange`. Under `single`, opening a row closes
the open one.

**Keyboard.**

| Keys | Effect |
|---|---|
| Tab · Shift+Tab | Moves through the header actions, then each tool row; inside an open tool, its copy button and, while it overflows, the schema viewport; then the output block |
| Enter · Space | Opens or closes the focused tool row, or presses the focused action |
| Arrow keys | Scroll a focused schema or output viewport |

No arrow key moves between rows: the kit Accordion has no key handler, and AgentCard does not add
one (section 12).

**Focus.** Nothing moves focus. Opening a row keeps focus on the row.

**Roles and names.**

- The title is `role="heading"`; its text is the agent's name, so the model badge is read after it.
- Each section heading is `role="heading"` (as `alert-dialog.shared.tsx:337` marks its title).
- The tools section is a `role="group"` named `toolsLabel` (`accessibilityLabel` and `aria-label`,
  the Form form at `form.shared.tsx:174`).
- Each tool row is a button named by the tool `name` with its expanded and disabled state, from the
  Accordion (`accordion.shared.tsx:270-279`). The description is read as the next text.
- An action is a button named by its `label`, with `selected` reported as
  `accessibilityState.selected` through Button (`button.shared.tsx:342`).
- The leading glyph is `decorative`; an `avatar` node keeps whatever name the app gave it.
- The copy chip is "Copy code", then "Copied" or "Copy failed" (`code-block.shared.tsx:499`;
  phase 02, `plans/ai-chat/phases/02-code-block.md:615`).

**Pointer and touch.** Accordion and Button own hover, press dims and the Android ripple. AgentCard
reads no hover itself.

**No overlay**, so no phone presentation.

## 7. Motion

AgentCard adds no motion. The Accordion's chevron turns over 180 ms on the native driver and its
panel reveal runs through `LayoutAnimation`, both skipped under Reduce Motion
(`accordion.shared.tsx:243-250`, `:346`). Both stay inside the 100 to 700 ms rule. No effect is judged
by eye, so there is no tuning-harness card, route or evidence row.

## 8. Work breakdown

Follow `briefs/kit-conventions.md` section 14.2; its step numbers are in brackets.

1. **Size baseline** (DECISIONS section 10). Before any change run `bun run build` and
   `bun run check-size`, and record the three whole-kit gzip figures against `JS_MAX_GZIP`
   (`scripts/check-size.ts:153`).
2. **Logic.** Create `src/organisms/agent-card/agent-card.logic.ts`, pure and with no React Native
   import: `schemaText(schema)` (a string as given, an object through `JSON.stringify(schema, null, 2)`,
   `undefined` for none); `openNames(value)` (an Accordion value, a string or an array, to `string[]`
   with empty strings removed); `accordionValue(names, single)` (a set to the Accordion's shape: the
   first name or `""` under `single`, the array otherwise); `hasText(text)`.
3. **Shell** [1]. Create `src/organisms/agent-card/agent-card.shared.tsx`: the three public types;
   `AgentCardSkin` (gaps, the leading glyph size, the `name`, `detail`, `sectionLabel` and
   `instructions` text styles, the well style function, `schemaLines`); `AgentCardParts { Card,
   Accordion, Button }`; `createAgentCard(skin, parts)`. Import `Badge` from
   `../../atoms/badge/badge.js`, `CodeBlock` from `../../molecules/code-block/code-block.js` and
   `Icon` from `../../atoms/icon/icon.js` directly: each is one build on every platform. Import
   `View`, `Text`, `useTheme`, `useFillStyle`, `withInnerFill`, `devWarn` and `type LayoutStyle`
   from `../../style/index.js`, and `useAnatomyPart` and `AnatomyScope` from
   `../../style/anatomy.js` (Accordion's imports, `accordion.shared.tsx:2-21`). The shell:
   - takes its seven anatomy parts before an `AnatomyScope`, as `accordion.shared.tsx:325-332` does,
     and puts the Card part on a `View` that wraps the `Card` (the root carries `testID`, `style` and
     the FILL style from `useFillStyle("AgentCard")`);
   - renders each section only when its data is present (section 4);
   - builds the Accordion `items` from `tools` (`key` and `title` the tool `name`, `description`,
     `disabled`, and `content` a `CodeBlock` or `noInputLabel`), passes `multiple={!single}`,
     `disabled`, and `expanded` or `defaultExpanded` converted by `accordionValue` and passed to
     Accordion's own `value` or `defaultValue`, and wraps it in the named group;
   - draws each action as `<Button ghost compactIcon iconLeft={...} accessibilityLabel={label} />`.
4. **Styles** [1]. Create `src/organisms/agent-card/agent-card.styles.ts` with `webSkin` (the table
   in section 5, each number commented with its source), `export const iosSkin = webSkin;` and
   `export const androidSkin = webSkin;`.
5. **Entries** [1]. Create `agent-card.tsx`, `agent-card.ios.tsx` and `agent-card.android.tsx`. The
   web entry calls `createAgentCard(webSkin, { Card, Accordion, Button })` with the web builds; the
   other two import `Card`, `Accordion` and `Button` by literal `.ios.js` and `.android.js` paths, as
   `src/organisms/flow-editor/flow-editor.ios.tsx:3-9` does. Each exports `AgentCard` with a JSDoc
   summary and the three types.
6. **Barrel** [2]. Add `export * from "./agent-card/agent-card.js";` to `src/organisms/index.ts` in
   alphabetical place, after `src/organisms/index.ts:2` (`action-sheet`).
7. **Docs page** [3]. Create `src/organisms/agent-card/agent-card.md` per
   `briefs/kit-conventions.md` section 10.1 and `.agents/skills/canvas-example-style`:
   - Intro paragraph: a card that describes an agent before it runs; a run is shown by `Subagent`
     and `ToolCall`.
   - `## Usage`: the full specimen of section 4's first example, with the two schema objects written
     out. The detail page's specimen takes its base props from this first example
     (`docs/src/ui/detail/frame.tsx:111-112`, `:174-181`), so it carries every part.
   - `## Variants`: `### Header only`; `### Team` (a `Column` of three cards with name, model and
     instructions only); `### Controlled` (section 4's second example, Expand all and Collapse all);
     `### One tool at a time` (`single`); `### Disabled` (the tools of the Usage card with
     `disabled`); `### With an avatar` (an `Avatar` in `avatar`); `### JSON output` (`outputSchema` as
     JSON Schema text with `outputSchemaLanguage="json"`).
   - `## Do & Don't`: one `AgentCard` against a hand-built `Card` holding an `Accordion` and
     `CodeBlock`s; a tool `description` that says what the tool does against one that repeats its
     name.
   - A short section on what the app owns: converting Zod or AI SDK schemas to JSON Schema, and the
     open set when it deep-links a tool.
   - No example names the other mobile platform (design-language rule 9).
8. **Docs registration** [4]. In `docs/src/core/data/components.ts` add
   `{ slug: "agent-card", name: "AgentCard", category: "Organisms", stageAlign: "start" },` to
   `ENTRIES` directly after phase 35's `artifact` row and before the `flow-editor` row
   (`docs/src/core/data/components.ts:11`). In the "Surfaces & data" group of
   `docs/src/data/nav.config.json` add `{ "slug": "agent-card", "label": "AgentCard", "icon": "bot" }`
   after phase 35's entry and before `board` (`docs/src/data/nav.config.json:499`); `bot` maps
   to the glyph through `docs/src/data/nav.ts:9`. Add `AgentCard` to the kit import and the scope
   object of `docs/src/core/live-scope.ts` (as `:49` and `:221` do for FlowEditor).
9. **Repository component** [5]. In `tools/v4/repository-components.ts`:
   - In `REPOSITORY_COMPONENTS`, directly after phase 35's `artifact` entry and before the
     `"flow-editor"` entry (`tools/v4/repository-components.ts:43`), write
     `"agent-card": { section: "Surfaces & data", after: "artifact", props: "AgentCardProps", tier: "organism", spec: { k: "title=Research agent;model=claude-sonnet-4;detail=2 tools;single?;disabled?", an: ["Card", "Header", "Name", "Model", "Instructions", "Tools", "Output"], kb: "agent-card", w: "fill" } },`.
   - In `REPOSITORY_KEYBOARD`, after the last AI row declared before it and before the
     `"flow-editor"` row (`tools/v4/repository-components.ts:54`), write
     `"agent-card": [["Tab · Shift+Tab", "Moves through the header actions, the tool rows, an open tool's copy button and the output block"], ["Enter · Space", "Opens or closes the focused tool"], ["Arrow keys", "Scroll a focused schema that overflows"]],`.
     The hand-off's `disclosure` table claims arrow keys between headers
     (`tools/v4/handoff/cv-kit.js:111`), which the kit Accordion does not handle, so this phase
     writes its own rows rather than reuse that key (section 12).
   - In the `c-agent-output` entry of `REPOSITORY_CARDS` that phase 26 declares, append
     `"agent-card"` to `links` (after `"artifact"`) and `"AgentCard"` to `groupNames`. The card's
     scene (`AgentOutputCard` in `docs/src/sections/data.tsx`) shows what an agent made; an agent's
     definition does not fit it in a line or two, so the scene is left alone (DECISIONS section 9).
10. **Generators.** `bun run v4:specs`, then `bun tools/v4/derive-showcase.ts`, then
    `bun run docs:gen` [6].
11. **Platform references** [7]. Add beside the `chat` row of `PLATFORM-REFERENCES.md`:
    `| agent-card | Shared | Built | (none: iOS has no control that describes an agent; an app composes one from a grouped list and text) | (none: Material 3 has no agent or assistant configuration component; it is a card composed by the app) | [agent-card (Web)](https://www.shadcn.io/ui/agent) (shadcn.io Agent: a card with an agent's name, model, instructions, tools that open into their input schemas, and an output schema; drawn in the Canvas v4 vocabulary) |`.
    `Shared`: the card's own skin is the web skin; its Card, Accordion and Button parts carry their
    own rows.
12. **Three-up** [8]. In `docs/src/core/platform-skins.ts` import `AgentCard` from the two platform
    entries and add `AgentCard: AgentCardIOS` and `AgentCard: AgentCardAndroid` to the tables
    (`docs/src/core/platform-skins.ts:136`, `:156`). It is divergent through its parts. Run
    `bun run --cwd docs check:skins`.
13. **Public API** [9]. Add to `tools/api/manifest.ts`, beside the FlowEditor block
    (`tools/api/manifest.ts:310-316`): `AgentCard: { kind: "component", docs: "components/agent-card" }`,
    and `AgentCardProps`, `AgentCardItem`, `AgentCardAction`, each `{ kind: "type", docs: "components/agent-card" }`.
    Run `bun run check:api --write-snapshot`, then `bun run check:api`.
14. **Materials** [10]. Add to `tools/materials/manifest.ts`, in the form of
    `tools/materials/manifest.ts:92`:
    `{"name": "AgentCard", "tier": "organisms", "family": "agent-card", "docsRoute": "components/agent-card", "roles": ["static", "inherited"], "target": "G on the composed Card part, which owns the static content pane; I agent description inside it; the Accordion, Badges, Buttons and CodeBlocks own their treatments; the instructions well is an inner fill through withInnerFill.", "unpaintedVariants": "The header, the headings and the tool rows paint no pane.", "verification": ["solid-appearance", "glass-appearance", "mode-switch", "accessibility-fallback", "runtime-capability", "semantic-state"]}`.
    Run `bun run check:materials`.
15. **Interactions** [11]. Add `"agent-card"` to `inventory` in `tools/interactions/registry.ts`
    (`:3-5`) and one `evidence` row in the form of `tools/interactions/registry.ts:17`:
    `{ id: "agent-card-tools", components: ["agent-card"], layer: "unit-web", file: "test/agent-card.test.tsx", test: "agent card opens tools through its own rows and reports the open names" }`.
    Add to `e2e/support/state-recipes.ts`, in the form of the accordion entry
    (`e2e/support/state-recipes.ts:2278-2283`):
    `"agent-card": { focus: focus("default", byRole("button", "search_web")), pressed: pressed("default", byRole("button", "search_web")), disabled: disabled("disabled", byRole("button", "search_web")) },`.
    AgentCard hands `disabled` to the injected Accordion, which is a disabled-state signal
    (`tools/audit/interaction-signals.ts:36-46`), so the entry is not `static`. The shell does not
    import `useHover`, so the hover list at `tools/audit/state-recipes.test.ts:152` is unchanged.
    Run `bun run check:interactions` and `bun test ./tools/audit/state-recipes.test.ts`.
16. **Audit plan row** [12]. Add to `tools/audit/plan-specifics.ts`, in the form of `:281`:
    `{ slug: "agent-card", families: ["data-display"], native: "DF / DF (neither platform ships an agent card; the platform Card, Accordion and Button parts stay)", specifics: ["every part but the header is optional and an absent part leaves no gap", "tools open into their input schema, several at once unless single", "the open set is the app's when expanded is passed", "schemas scroll inside a capped block with copy", "section headings are headings and the tools are a named group"] }`.
17. **Axes** [13]. None: AgentCard has no style axis and no first-match resolver. If the
    implementation grows one, `test/axes.test.ts` names it; register it then in
    `tools/axes/registry.ts` or `tools/axes/not-axes.ts`.
18. **Design-rule registries** [14]. Add `"organisms/agent-card": ["tile"]` to `COMPONENT_ROLES` in
    `tools/tokens/shape-roles.ts` (beside `:433`). Add no `TEXT_ROLES` row: `sectionLabel` spreads
    `typeRoles.eyebrow`, which `tools/tokens/type-roles.ts:60` already declares (section 5); write
    no literal 11 in the skin. If `bun test ./test/design-rules-type-floors.test.ts` still reports a
    text in `agent-card.styles.ts`, declare that name as a `caption` in the form of the FlowEditor
    entry (`tools/tokens/type-roles.ts:37-39`). The shell holds no `<Pressable`, so
    `test/touch-target-coverage.test.ts:152` does not apply. Run `bun run designmd:gen`.
19. **Tests** [15]. Section 10. Add the skins-smoke row and the anatomy case.
20. **Generated references** [18]. `bun run agent-docs:gen`.
21. **Size** (DECISIONS section 10). `bun run build` and `bun run check-size` again; report the
    three deltas. If the whole kit crosses `JS_MAX_GZIP`, raise it in the same commit with a comment
    in the file's before-and-after form. `NAMED_IMPORT_BUDGETS` does not move.
22. **Changeset** [19]. Create `.changeset/agent-card.md` with `"@nannier/canvas": minor` and:
    "Add AgentCard, a new public organism that describes an agent before it runs: its name and
    model, its instructions, the tools it may call, each opening into its input schema, and the
    schema of its output. Every part but the header is optional. Minor justification: 1 new public
    component (AgentCard) with its types (AgentCardProps, AgentCardItem, AgentCardAction), which
    agent settings and pickers build on."
23. **Verify** [20] with section 10, and end the report with the Preview block for
    `components/agent-card`.

## 9. Chat integration

AgentCard reaches a thread only as a `body` row (phase 08): `{ id, role: "assistant", content:
"Here is the agent I set up.", body: <AgentCard title="Research agent" model="claude-sonnet-4" tools={tools} /> }`.
It is FILL, so it spans the row's stretching content column (86 percent of the thread in the default layout, the reading column less the 4 px inset in `assistant`, the full width in `terminal`; phase 08, section 5). Nothing in Chat changes in this phase.

## 10. Tests and verification

**`test/agent-card.test.tsx`** (new file), importing the web entry and rendering inside
`ThemeProvider`:

- "agent card opens tools through its own rows and reports the open names": press the
  `search_web` row; `aria-expanded` is true, a "Copy code" button appears, and `onExpandedChange`
  received `["search_web"]`; press `read_page`; both are open and the callback received both
  names in order.
- "agent card opens one tool at a time when single": with `single`, opening the second row closes
  the first, and the callback receives one name.
- "agent card follows a controlled open set": with `expanded={["read_page"]}` only that row is open;
  a press calls back and changes nothing until the prop changes.
- "agent card leaves no gap for an absent part": a card with only `title` renders one heading and
  no group, no well and no code block; a card with `instructions` only renders that section and no
  tools group.
- "agent card names its tool group and its headings": the group has the `toolsLabel` name; each
  section label has `role="heading"`; a custom `toolsLabel` renames both.
- "agent card prints an object schema as indented JSON": the code text equals
  `JSON.stringify(schema, null, 2)`; a string schema is shown as given; a tool with no schema shows
  "Takes no input".
- "agent card disables its tool rows": with `disabled`, a row press does not open it and the row
  reports `aria-disabled`; a single item's `disabled` disables only that row.
- "agent card draws its actions as named buttons": an action is a button named by its `label`,
  pressing it calls `onPress`; `selected` reports `aria-selected`.
- "agent card keeps line breaks in its instructions": the instructions text contains the newline.
- Solid and glass: under `<ThemeProvider solid>` the tree holds no material node; under
  `<ThemeProvider glass>` the instructions well's fill differs from the solid `muted` token.

**`test/agent-card-logic.test.ts`** (new file): `schemaText`, `openNames` (a string, an array,
`""`, `undefined`), `accordionValue` for both modes.

**Registry tests.** A row in `test/skins-smoke.test.tsx` in the form of `:259-270`:
`{ name: "AgentCard", dir: "organisms/agent-card", file: "agent-card", props: { title: "Agent", instructions: "Help.", tools: [{ name: "search_web", schema: { type: "object" } }] } }`.
A case in `test/anatomy-parts-data.test.tsx` beside Chat's (`:52-57`), expecting
`["Card", "Header", "Instructions", "Model", "Name", "Output", "Tools"]` for the Usage props.

**Commands.**

- `bun test ./test/agent-card.test.tsx ./test/agent-card-logic.test.ts`
- `bun test ./test/skins-smoke.test.tsx ./test/anatomy-parts-data.test.tsx ./test/docs-showcase.test.ts ./test/docs-library.test.ts ./test/detail-presentation.test.ts ./test/platform-references.test.ts ./test/design-rules-shells.test.ts ./test/design-rules-shape.test.ts ./test/design-rules-type-floors.test.ts`
- `bun test ./tools/audit/state-recipes.test.ts ./tools/audit/checklists.test.ts ./tools/docgen/doc-structure.test.ts`
- `bun run typecheck`, `bun run --cwd docs typecheck`, `bun run --cwd docs check:nav`,
  `bun run --cwd docs check:skins`, `bun run check:docs-components`, `bun run check:api`,
  `bun run check:materials`, `bun run check:interactions`, `bun run v4:specs:check`

**By eye.** `components/agent-card` and the `c-agent-output` card on the Data page: web, iOS and
Android; light and dark; solid and glass; a phone width and a desktop width. Check: a long name and
model truncate while the detail and actions keep their width; the header-only and team cards have
no trailing gap; an open schema caps and scrolls; the iOS inset-grouped tool list inside the card
under glass (section 12).

## 11. Acceptance criteria

- [ ] `AgentCard`, `AgentCardProps`, `AgentCardItem` and `AgentCardAction` are exported from the
      package root and from all three entries; nothing else is.
- [ ] Every prop has a JSDoc line; no string enum, no `style` beyond `LayoutStyle`.
- [ ] Instructions, tools and output each render only when given; an absent one leaves no node and
      no gap; a title-only card is the header alone.
- [ ] Several tools open at once by default; `single` allows one.
- [ ] `expanded` controls the open set; `defaultExpanded` seeds it; `onExpandedChange` gets a
      `string[]`.
- [ ] `disabled` and `AgentCardItem.disabled` stop rows from opening and dim them.
- [ ] An object schema prints as two-space JSON; a string prints as given; no schema shows
      `noInputLabel`.
- [ ] Schema and output blocks cap at 14 lines and scroll inside, with copy.
- [ ] The title and the section labels are headings; the tools are a group named `toolsLabel`; each
      row reports its expanded and disabled state; actions are named by `label`; the glyph is
      decorative.
- [ ] The shell imports no platform file; Card, Accordion and Button arrive as parts from the three
      entries; `iosSkin` and `androidSkin` are the web skin.
- [ ] Solid mode renders no material node; the instructions well goes through `withInnerFill`.
- [ ] No motion of its own; Reduce Motion leaves the Accordion's reveal instant.
- [ ] `components/agent-card` exists, sits after `artifact` in the rail, and `c-agent-output` links
      it and lists `AgentCard`.
- [ ] The API, materials, interactions, state recipes, plan specifics, platform references,
      platform skins, shape roles, skins smoke and anatomy registries hold their entries; the type
      floors pass with no new `TEXT_ROLES` row; and their checks pass.
- [ ] The changeset is a minor naming only `@nannier/canvas`.
- [ ] The report ends with the Preview block for `components/agent-card`.

## 12. Risks and open questions

1. **The iOS tool list is a card inside a card.** The kit Accordion's default iOS look is the
   inset-grouped card (`accordion.styles.ts:122-128`), so on iOS the tools sit in a grouped list
   inside the agent's Card, and under glass that is a content pane inside a content pane.
   Recommended: keep it. It is the platform's own disclosure group, the injected part decides its
   look, and the source draws its tools as a bordered list inside the card. Check it by eye under
   glass; if the nested frost reads muddy, the fix belongs in Accordion's material, not here.
2. **No arrow keys between tool rows.** The hand-off's `disclosure` pattern lists them
   (`tools/v4/handoff/cv-kit.js:111`), and the kit Accordion does not implement them. Recommended:
   AgentCard declares its own keyboard rows, describing only what works, rather than reuse
   `disclosure` and document keys that do nothing. Adding arrow keys to Accordion is a change to
   Accordion with its own phase.
3. **The leading glyph is always drawn.** There is no off word: a card always shows `avatar`, the
   `icon` or `bot`. Recommended: keep it; the source always draws its bot icon, and the glyph marks
   the card as an agent in a list of cards.
4. **"No description" is not drawn.** The source writes "No description" in a row whose label is the
   description. Here the row's title is the tool name, which is always present, so a missing
   description draws nothing. Recommended: keep; a placeholder sentence under a name adds no
   information.
5. **Schema conversion is the app's.** The source unwraps AI SDK `jsonSchema()` and `zodSchema()`
   objects. The kit imports neither library. Recommended: `schema` takes JSON Schema (an object or
   text); the docs show the one-line conversion.
6. **`schemaLines` is a skin constant, 14.** The source caps the output at 18rem and says nothing of
   the tool schemas. Recommended: one constant for both, 14 compact lines, the nearest whole-line
   height under 18rem (section 5). It is not a public prop.
7. **Repeated copy names.** With several tools open, each copy chip is named "Copy code"
   (`code-block.shared.tsx:499`). Recommended: accept for now; each chip follows its own row in
   reading order. A per-block copy name is a CodeBlock change for a later phase.
8. **`<part>Label` for headings.** `instructionsLabel`, `toolsLabel`, `outputSchemaLabel` and
   `noInputLabel` follow DECISIONS section 3.5: a `<part>Label` is how an app localises a built-in
   word (`sendLabel`, `removeLabel`, `jumpLabel` in phases 06 and 07). The source's per-part `label`
   props become these names.
9. **`AgentCardItem` for a tool.** Authoring rule 1.11 allows `<Component>Item` for a row the app
   passes, as `AccordionItem` (`accordion.shared.tsx:115`) and `DropdownItem` are; the prop that takes
   them keeps the domain word, `tools`.
10. **The model badge.** `Badge secondary mono small truncate` is a quiet code-face pill. The source
    uses its default Badge. Recommended: the quiet pill, because the accent pill is the kit's call
    to attention and a model name is metadata.
11. **The content pane is the composed Card.** DECISIONS section 8 names `AgentCard` a content pane
    through `GlassSurface` or `GlassPane` with `layer="content"`. Here the kit `Card` part is that
    pane: it renders a content-layer `GlassSurface` under glass and a plain `View` in solid mode
    (`card.shared.tsx:340-344`), and on Android it keeps the M3 card. AgentCard paints no pane of its
    own; its materials entry is `static` and `inherited` with the six verification recipes, as
    phase 31's Card-composing entry is, because the static pane it shows is the Card part's.
    Recommended: keep; painting a second pane around the
    Card would hand-paint glass the Card already resolves.

Not verified while planning: the `Card` part's padding when it holds one column child and no title
(read from the styles comment, not rendered); that Accordion's `description` line wraps rather than
truncates for a long tool description (no `numberOfLines` at `accordion.shared.tsx:293`, not
rendered); that `selected` on a ghost icon Button draws no themeChoice look; the `c-agent-output`
card's exact scene, which phase 26 writes; the bundle growth, which is not measured.
