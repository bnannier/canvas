# Phase 22: Context → `ContextMeter`

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/context |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/context.md` |
| Kind | New kit component |
| Canvas exports | `ContextMeter`, types `ContextMeterProps`, `ContextMeterItem` |
| Tier and directory | molecule, `src/molecules/context-meter/` |
| Docs page | `components/context-meter`, new |
| Depends on | 19 (the card opens through `Popover`'s `opensOnHover` and its element trigger, the shared piece that phase adds); 07 (its docs example, its tests and section 9 place it in the composer's `tools` slot, which that phase adds) |
| Unblocks | none |
| Size | S: one molecule that composes `Button`, `Popover` and `Progress`, three small pure functions, typed data |
| New capability needed | none |

## 1. What the shadcn component does

A small button near the message field that shows how much of the model's context window the conversation has used, for example "8% context". Resting the pointer on it or focusing it opens a card with the tokens used against the limit, a progress bar, and the input, output and reasoning counts. It belongs in chats long enough to fill the window. On shadcn.io it is a pattern built from Hover Card, Button and Progress, not an installable file.

**Parts.**

- The trigger: a small outline button whose text is the percentage and the word "context".
- The card, about 16rem wide: a header row with "Context" and "used / limit", a progress bar, then the rows Input, Output and, indented under Output, Reasoning.

**States.**

- Normal: the outline button, "8% context".
- Nearly full, past 80% in the demo (shown at 92%): the button takes the destructive look with a warning glyph, the text becomes "92% context, nearly full", and the card adds a line suggesting a new chat.
- Card open or closed.
- While a reply streams the value is the previous turn's; it does not drop to 0%.
- At 100% the next request does not fit and the provider rejects it; the app decides whether to drop old messages or end the chat.

**Behaviour rules.**

- `used` is the input plus the output tokens of the latest step that reports usage. Reasoning tokens are already inside output, so they are shown indented under it and are not added to the total.
- The percentage is `used / limit`, rounded to a whole number.
- The app does not sum usage across messages: every request resends the thread, so the latest input already counts the earlier messages.
- The limit is supplied by the app per model. The SDK does not report a context window.
- A count under 1000 is written as it is; from 1000 it is divided by 1000, written with one decimal, a trailing `.0` removed, and followed by `k`: 10.7k, 128k.
- Counts change only when a step finishes. The app owns every number.
- The card opens on pointer hover and on keyboard focus (10 ms to open, 100 ms to close in the demo) and closes when focus moves on. It does not open on touch. The page's advice for phones is a Popover that opens on a press.

**Keyboard and accessibility.**

- The trigger is a button whose text is its name, so the percentage and any warning must be in the text.
- The library does not relate the card to the button, so the breakdown reaches sighted users only.
- Tab focuses the button and opens the card; moving on closes it; Escape closes it with focus staying on the button.
- The progress bar is named "Context used".

**Data.** `{ input, output, reasoning, limit }` in the demo (8420, 2240, 980 and 128000); rows of `{ label, value, inset? }`.

**Browser-only mechanisms.** A hover and focus card with delays; a portal at the end of the page; no touch path for the card.

**Unverified.** The anatomy image shows an output value that differs from the code's; the code is taken as the reference. The warning glyph's name and the exact text of the nearly-full line are not in the page's code.

## 2. What Canvas has today

**The hover card (phase 19).** `plans/ai-chat/phases/19-inline-citation.md` section 4 adds `opensOnHover` to `Popover` and lets its `trigger` be an element that keeps its own press and name. Its section 6 fixes the rules this phase inherits: where `useHoverCapable()` is true the card previews on hover and on focus with no backdrop and no focus move, holds while the pointer or focus is on the trigger or the card, and closes on Escape; a press opens a closed card everywhere in today's form, which is a sheet at the phone form factor; an owner with an element trigger opens the card with `if (!open) setOpen(true)`. The two delays are that phase's `HOVER_OPENING`.

**Popover's card.** `title` is the card's heading (`src/atoms/popover/popover.shared.tsx:124`) in the display face at 15/19 (`src/atoms/popover/popover.styles.tsx:113`); `children` is its body (`:128`), 8 under the heading (`sectionGap`, `src/atoms/popover/popover.styles.tsx:157`), inside 16 of padding (`:152`). The card prefers the side below its trigger and flips above when the room below is short (`src/atoms/popover/popover.shared.tsx:132-134`).

**The trigger's button.** `Button` takes `outline`, `destructive` and `small` (`src/atoms/button/button.shared.tsx:124-129`), a leading element through `iconLeft` (`:37`), `expanded` and `haspopup` for a control that opens a popup (`:194`, `:200`), `disabled` and `accessibilityLabel` (`:41`). When more than one intent is passed `destructive` wins over `outline` (`intentOf`, `:208-216`). `small` is 32 tall on the web and Android (`src/atoms/button/button.styles.ts:262`) and on iOS (`:292`), with the touch target extended to 44 and 48 through hit slop (`:547`, `:581`).

**The bar.** `Progress` is output only and FILL. `value` is a fraction from 0 to 1 (`src/atoms/progress/progress.shared.tsx:33`). It owns its own header: `children` is the title line above the bar (`:56`) and `status` a short word on that line in the percent readout's place (`:70`). Its tone axis is `warning` and `danger`, `danger` first (`:72-73`, `toneOf` at `:95-97`), painted from `statusColors` (`src/style/status.ts:38`). `small` is a 4 px track on the web and 3 on iOS and Android (`src/atoms/progress/progress.styles.ts:26-32`). It announces a progress bar with its name and value (`src/atoms/progress/progress.shared.tsx:397-406`, `accessibilityLabel` at `:78`). Its state-recipe entry is static (`e2e/support/state-recipes.ts:2188`).

**Number formatting.** The kit already writes compact counts without `Intl`: `formatCompact` gives `950`, `1.2k`, `20k`, `3.4M` (`src/charts/shared/chart-math.ts:627-640`, pinned by `test/chart-math.test.ts:344-356`). It is the page's rule for thousands and continues it past a million. Every chart takes an override in the same form, `formatValue?: (v: number) => string`, falling back to it (`src/charts/bullet-chart/bullet-chart.shared.tsx:156`). The module is pure, with no React and no theme (`src/charts/shared/chart-math.ts:1-6`). The one `toLocaleString` call in the kit passes a fixed locale (`src/charts/funnel-chart/funnel-chart.shared.tsx:82`); nothing reads `Intl`.

**Glyphs.** `alertTriangle` and `gauge` exist (`src/atoms/icon/icon.glyphs.ts:36`, `:845`), and `Icon` has a `warning` ink (`src/atoms/icon/icon.shared.tsx:83`).

**The slot.** Phase 07 adds `tools` to `ChatComposerProps`, and so to `Chat`: an action row under the editor (`plans/ai-chat/phases/07-prompt-input.md` section 4). Its section 5 sets what the slot may hold: kit controls no taller than 32 px that add no content pane and no text field, that name themselves, and that take `disabled` from the app. It names `ContextMeter`.

**Lists.** A named list and its items take `listProps` and `LIST_ITEM` (`src/style/list-semantics.tsx:35`, `:45`).

**Missing.** A control that turns two numbers into a percentage with a state, and a card that lays out the breakdown.

## 3. Conversion decisions

| shadcn | Canvas | Note |
|---|---|---|
| Context (pattern, no props) | `ContextMeter`, one component with data props | DECISIONS section 2: "Context" means a React context everywhere else in the kit |
| `used = input + output` in app code | `used: number`, computed by the app | The rule for which usage to read is the app's and is in the docs |
| `limit` | `limit: number` | Supplied per model by the app |
| Rows Input, Output, indented Reasoning | `items: readonly ContextMeterItem[]` with `label`, `value`, `nested` | Typed data; any number of rows (cached input, tools, files) |
| `Math.round(used / limit * 100)` | `contextPercent(used, limit)` | Never 0 once something is used, never 100 before the window is full (below) |
| `formatTokens` | `formatValue`, defaulting to the kit's `formatCompact` | No `Intl`; an app passes its own for a locale |
| Trigger: outline sm Button | the kit `Button outline small` as Popover's element trigger | 32 tall, the `tools` slot's ceiling |
| Nearly full past `WARN_AT` | `warning`, a boolean the app passes | The threshold is the app's policy |
| At 100% | `full`, a boolean the app passes | Precedence `full`, then `warning` |
| Destructive button with a warning glyph | `warning`: outline with a warning-ink `alertTriangle`. `full`: `destructive` with `alertTriangle` | Two states, two looks; the glyph and the name carry the state, not colour alone |
| Text "92% context, nearly full" | visible text stays "92% context"; the accessible name adds ", nearly full" or ", full" | The control stays narrow in the composer |
| Hover Card, delays 10 and 100 | `Popover opensOnHover`, the delays of phase 19 | DECISIONS 4.8 |
| "For phones, use a Popover on press" | built in: a press opens the card, a sheet on a phone | Phase 19 |
| Header "Context" and "used / limit" | Popover's `title`, and the bar's own title line "10.7k of 128k tokens" | Both parts own their label anatomy |
| Progress, `aria-label` "Context used" | `Progress small` named "Context used", toned by the state | |
| Percent in the card | the bar's `status`: the percentage, or "Nearly full", or "Full" | One readout slot |
| Line suggesting a new chat | `children`: the app's own content under the rows | The advice and its action are the app's |
| Value holds while streaming | the app keeps passing the last numbers | The component holds no data |
| AI Elements cost estimate and model id | dropped | Not on this page; an app adds a row or `children` |
| AI Elements parts (`ContextTrigger`, `ContextContent`, its header, body and footer) | the one component | Parts would let the control and the bar disagree (below) |
| Card about 16rem wide (`w-64`), a column with a 12 gap (`gap-3`) | Popover's 280 card; the body column 12 apart | Section 5 |
| Row `inset` | `nested` | A part of the row above it, not an indent amount |
| AI SDK usage (`inputTokens`, `outputTokens`, reasoning inside output) from `messageMetadata` on the finish step | the app reads it and passes `used` and `items` | The kit reads no SDK type; the docs paragraph of section 8 gives the rule |

**Name.** `ContextMeter`, with `ContextMeterItem` for a row.

**One component.** The trigger, the card and the bar always go together and share one percentage, so they are one component with data. Parts would let the button and the bar disagree.

**State.** Three kinds, each with one owner. The numbers are the app's. The status (`warning`, `full`) is the app's, passed as booleans: the kit does not know a product's threshold, and a control that changed look by itself at 80% would surprise an app that warns at 90. The card's open state is the component's unless the app passes `open` (`useControllableState`, `src/style/use-controllable-state.ts:31`).

**The percentage.** `contextPercent(used, limit)` returns 0 when nothing is used or the limit is not a positive number, 100 when `used >= limit`, and otherwise the rounded percentage held between 1 and 99. So the control never reads "0%" in a conversation that has started and never reads "100%" while a request still fits. Counts above the limit show 100% on the control and their true figures in the card.

**Number formatting without `Intl`.** The default is `formatCompact`, imported from the charts' pure math module: one implementation, already tested, no locale data. `formatValue` replaces it for an app that wants its own (a locale's separators, exact counts). The word "tokens" and the percentage sign are composed by the kit in English (section 12).

**Browser-only mechanisms.** The hover and focus card and its missing touch path: phase 19's Popover extension. The portal: the kit's overlay host.

## 4. Canvas API

```ts
import type { ReactNode } from "react";
import type { LayoutStyle } from "../../style/index.js";

/** One row of the breakdown. */
export interface ContextMeterItem {
  /** What is counted: "Input", "Output", "Reasoning". */
  label: string;
  /** The count, in tokens. */
  value: number;
  /** A part of the row above it, drawn indented: reasoning is part of output. */
  nested?: boolean;
}

/** How much of the model's context window the conversation uses. HUG. */
export interface ContextMeterProps {
  /** Tokens in the window now: the input plus the output of the latest step that reported usage. */
  used: number;
  /** The window's size in tokens, for the model in use. */
  limit: number;
  /** The breakdown rows, in order. Without them the card shows the bar alone. */
  items?: readonly ContextMeterItem[];
  /** Content under the rows: a sentence of advice, a Button that starts a new chat. */
  children?: ReactNode;
  /** How a count is written. @default the kit's compact form: 8420 is "8.4k" */
  formatValue?: (value: number) => string;

  // State (pick one; none is the resting meter). Precedence: `full`, then `warning`.
  /** The window is nearly full: a warning glyph on the control, the warning tone on the bar. */
  warning?: boolean;
  /** The window is full: the destructive control, the destructive tone on the bar. */
  full?: boolean;

  /** Controlled open state of the card. */
  open?: boolean;
  /** Initial open state when uncontrolled. @default false */
  defaultOpen?: boolean;
  /** Called when the reader, the pointer or the focus opens or closes the card. */
  onOpenChange?: (open: boolean) => void;
  /** The control ignores input, is skipped by Tab and opens no card. */
  disabled?: boolean;

  /** Replaces the control's composed accessible name ("8% context"). */
  accessibilityLabel?: string;
  /** E2E hook forwarded to the root. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width. */
  style?: LayoutStyle;
}
```

**Axes.**

- State: `full`, then `warning`; none is the resting meter. Resolved by `stateOf(props)` in the shell.
- `disabled` is an orthogonal boolean.

**State.** `open` controlled, `defaultOpen` uncontrolled, `onOpenChange(open)` in both. The numbers and the status are always controlled: the component stores none of them.

**Names.** One element, so `accessibilityLabel` replaces the control's composed name. The bar's name, "Context used", and the list's name, "Context breakdown", are fixed.

**Sizing.** HUG (`useHugStyle`, `src/style/sizing.ts:150`): the control's own width, so it keeps that width in the composer's action row. No `block`, no measure axis. The card is Popover's and takes Popover's width.

**Kit-internal pieces** (not exported from the molecules barrel; the first three in `context-meter.logic.ts`, `stateOf` in the shell, where `tools/axes/registry.ts` reads it):

```ts
/** 0 when nothing is used or the limit is not positive, 100 from the limit up, else 1 to 99. */
export function contextPercent(used: number, limit: number): number;

/** "8% context"; with `named`, the state follows: "92% context, nearly full". */
export function contextLabel(percent: number, state: "default" | "warning" | "full", named: boolean): string;

/** The bar's title line: "10.7k of 128k tokens". */
export function contextTotals(used: number, limit: number, format: (value: number) => string): string;

/** `full`, then `warning`, else the resting meter. */
export function stateOf(p: Pick<ContextMeterProps, "full" | "warning">): "default" | "warning" | "full";
```

**Examples.**

```tsx
<ContextMeter
  used={10660}
  limit={128000}
  items={[
    { label: "Input", value: 8420 },
    { label: "Output", value: 2240 },
    { label: "Reasoning", value: 980, nested: true },
  ]}
/>
```

```tsx
<ContextMeter
  used={used}
  limit={limit}
  items={rows}
  warning={used / limit >= 0.8}
  full={used >= limit}
>
  <Typography small muted>Replies may lose early messages. Start a new chat to free the window.</Typography>
  <Button small secondary onPress={startNewChat}>New chat</Button>
</ContextMeter>
```

```tsx
<ChatComposer
  value={draft}
  onChangeText={setDraft}
  onSend={send}
  tools={<ContextMeter used={used} limit={limit} items={rows} disabled={offline} />}
/>
```

## 5. Anatomy and look

**Anatomy parts.** `ContextMeter` adds no `AnatomyScope`, so the parts an `AnatomyProvider` numbers are Popover's (`src/atoms/popover/popover.shared.tsx:222-227`): `Trigger` (the control), `Panel`, `Title`. `Arrow` registers only where the skin draws a beak.

**Metrics.** The control is the kit Button, the card the kit Popover and the bar the kit Progress. The rows are the only anatomy the molecule draws.

| Part | Metric | Source |
|---|---|---|
| Control, resting | `Button outline small`: 32 tall, 12 at the sides, a 13 px label | `src/atoms/button/button.styles.ts:262`, `:292` |
| Control, `warning` | the same, with a 14 px `alertTriangle` in the warning ink before the label | `src/atoms/icon/icon.glyphs.ts:36`; `src/atoms/icon/icon.shared.tsx:83` |
| Control, `full` | `Button destructive small` with a 14 px `alertTriangle` in the label's ink | `src/atoms/button/button.shared.tsx:124` |
| Control text | "8% context"; the figures are the label's own, no mono face | section 6 |
| Card | Popover's: 280 wide on the web and Android, the iOS popover on iOS, 16 padding | `src/atoms/popover/popover.styles.tsx:141-142`, `:152` |
| Card heading | "Context", Popover's title: the display face at 15/19, weight 600 | `src/atoms/popover/popover.styles.tsx:113` |
| Body | a column under the heading, its children 12 apart | the layout scale's 12 step, `src/atoms/layout/layout.shared.tsx:119` |
| Bar | `Progress small`: its title line "10.7k of 128k tokens", its readout slot holding the percentage or the state word, a 4 px track on the web and 3 on iOS and Android; `warning` or `danger` tone | `src/atoms/progress/progress.shared.tsx:56`, `:70`, `:72-73`; `src/atoms/progress/progress.styles.ts:26-32` |
| Row | a row with the label at the start and the value at the end, rows 4 apart | the layout scale's 4 step, `src/atoms/layout/layout.shared.tsx:117` |
| Row label | the small role, 13/19.5 at weight 400, in `muted-foreground` | `src/style/type-scale.ts:26` |
| Row value | the mono face at 12 on the label's line, weight 500, `foreground`, tabular figures | `MONO_FONT`, `src/style/mono.ts:17`; `tabularNums()`, `src/style/numerals.ts:24`; the form of Progress's own web readout, `src/atoms/progress/progress.styles.ts:84-86` |
| Nested row | 12 further in at the start; label and value in `subtle-foreground` | the tertiary ink, `src/style/tokens.ts:29-30` |
| App content | `children`, under the rows, drawn as given | |

No corner radius of its own and no text under 12 px, so `tools/tokens/shape-roles.ts` and `tools/tokens/type-roles.ts` need no entry. The mono face and the figures come from `MONO_FONT` and `tabularNums()`, never a raw `fontVariant`, which `test/design-rules-source.test.ts` rejects.

**Skins.** The molecule's skin holds the row metrics and the three text styles; `iosSkin` and `androidSkin` are the web skin, as the AI family's are (DECISIONS section 6). The platform shapes come from the injected parts: each platform entry passes its own `Button`, `Popover` and `Progress` to `createContextMeter(skin, parts)`, so the bar is the thin iOS track on iOS and carries the Material stop indicator on Android (`src/atoms/progress/progress.styles.ts:47-73`). Both builds are registered in `docs/src/core/platform-skins.ts:131`.

**Materials.** The component paints nothing of its own. The control is the Button's surface: bare on the web as an outline button, and the brand-tinted destructive fill when `full`. The card is Popover's floating functional-layer surface (`src/atoms/popover/popover.shared.tsx:172`). The bar is Progress's rail. The rows are ink on the card, with no stripe and no inner fill. In the composer the control sits in the action row and adds no pane to it, which the `tools` rule requires.

**Parity.** The hand-off draws no context meter. The component is declared in `tools/v4/repository-components.ts` (section 8).

## 6. Behaviour

**What is computed.**

1. `state = stateOf(props)`.
2. `percent = contextPercent(used, limit)`.
3. Control text: `contextLabel(percent, state, false)`, "8% context". Accessible name: `accessibilityLabel`, or `contextLabel(percent, state, true)`: "8% context", "92% context, nearly full", "100% context, full".
4. Bar: `value = percent / 100`, so the bar, its announced value and the control agree. Title line: `format(used)`, " of ", `format(limit)`, " tokens". Readout: the percentage with its sign when resting, "Nearly full" with `warning`, "Full" with `full`. Tone: `warning` or `danger`.
5. Rows: one per item, `label` and `format(value)`.
6. `format` is `formatValue ?? formatCompact`. A value that is not a finite number is written as an empty string by the default and the row keeps its label.

The component does not check that the numbers agree with the status. `full` with 40% draws the destructive control reading "40% context, full": the app passed both.

**Opening.** The control is Popover's element trigger and Popover is given `opensOnHover`, so phase 19's rules apply unchanged:

| Where | Hover or focus | Press, Enter, Space |
|---|---|---|
| A pointer can hover | previews the card: no backdrop, focus stays on the control | opens the card when it is closed (after Escape); does nothing while it shows |
| No hovering pointer (iOS, Android, a touch browser) | nothing | opens the card: anchored on a tablet, a sheet on a phone; an outside press, Escape or hardware back closes it |

The control's press is `if (!open) setOpen(true)`. It passes `expanded={open}` and `haspopup="dialog"` to the Button. `disabled` disables the Button and holds the card closed.

**Placement.** Popover's default side with its flip: under a control at the bottom of the screen the card opens above it. The card aligns to the control's start edge.

**Streaming.** The component draws its props. While a reply streams the app keeps passing the last finished step's numbers, so the control holds its value; when a step finishes and the numbers change, the control, the bar and the rows change in the same render. The bar eases to its new value by itself and snaps under Reduce Motion (`src/atoms/progress/progress.shared.tsx:21-23`). An open card stays open across updates.

**Keyboard.**

| Key | Effect |
|---|---|
| Tab, Shift+Tab | Reaches the control. Where a pointer hovers, arriving shows the card and leaving hides it. Tab moves on into the card's own controls when `children` holds one |
| Enter, Space | Opens the card when it is closed |
| Escape | Closes the card. Focus stays on the control, or returns to it from the card |

**Roles and names.**

- The control is a button with the popup and expanded states. Its name carries the percentage and the state, so a screen reader hears the status without the card.
- The card's panel is named "Context" by its title: a group while previewing, a dialog when opened by a press (phase 19).
- The bar is a progress bar named "Context used" with its value.
- The rows are a list named "Context breakdown"; each row is a list item read as its label and its value. A nested row is read after its parent with no extra word.
- The warning glyph is hidden from assistive technology; the name carries the state.
- No live region. A meter that announced every finished step would talk over the reply. An app that wants the warning announced once shows its own `Alert` or toast when it sets `warning`.

**Pointer and touch.** Button's own hover and press feedback. Hover opens only for mouse and pen pointers. On a phone the card is Popover's sheet.

## 7. Motion

Nothing of its own. The bar's ease to a new value is `Progress`'s (`src/atoms/progress/progress.shared.tsx:21-23`), the card's entrance is the overlay's, and the hover delays are phase 19's `HOVER_OPENING`. The control's look changes between states without a transition, as a Button's intent does. Reduce Motion is honoured by the parts. No tunable, no harness route and no evidence row.

## 8. Work breakdown

Follow `briefs/kit-conventions.md` section 14.2; the steps below name what is specific to this phase.

1. **Logic.** Create `src/molecules/context-meter/context-meter.logic.ts`: `contextPercent`, `contextLabel` and `contextTotals(used, limit, format)` (the bar's title line). Pure, no React Native import. It imports `formatCompact` from `../../charts/shared/chart-math.js`.
2. **Skin.** Create `src/molecules/context-meter/context-meter.styles.ts`: `ContextMeterSkin` (body gap 12, row gap 4, nested inset 12, `label`, `value` and their nested inks as functions of the tokens), `webSkin`, and `export const iosSkin = webSkin; export const androidSkin = webSkin;`.
3. **Shell.** Create `src/molecules/context-meter/context-meter.shared.tsx`: the two interfaces with the JSDoc of section 4; `stateOf(p)` as an exported first-match chain (`full`, `warning`); `ContextMeterParts { Button?, Popover?, Progress? }` defaulting to the web builds; `createContextMeter(skin, parts)`. It holds `open` with `useControllableState`, and renders `<Popover opensOnHover open onOpenChange title="Context" trigger={<Button small … />}>` with the bar, the list and `children` as the body, inside a `LayoutAxisProvider` with `CELL_AXIS` (`src/style/sizing.ts:79`, `:106`) so the FILL bar spans the card and a HUG child sits at its start. The list is a view with `listProps({ label: "Context breakdown" })` and rows with `LIST_ITEM`. `useHugStyle()` goes on Popover's `style`. No platform import and no window read.
4. **Entries.** Create `context-meter.tsx`, `context-meter.ios.tsx` and `context-meter.android.tsx` in the same directory. The web entry calls `createContextMeter(webSkin)`. The iOS entry injects `Button` from `../../atoms/button/button.ios.js`, `Popover` from `../../atoms/popover/popover.ios.js` and `Progress` from `../../atoms/progress/progress.ios.js`; the Android entry the three `.android.js` builds. Each re-exports the two types; the JSDoc summary sits on the web entry.
5. **Barrel.** Add `export * from "./context-meter/context-meter.js";` to `src/molecules/index.ts`.
6. **Page.** Create `src/molecules/context-meter/context-meter.md`. Usage is the first example of section 4. Variants, one fence each: Nearly full (`warning`, with the advice as children), Full (`full`), Without a breakdown (no `items`), In the composer (the third example, inside `Stateful`), Custom format (`formatValue={(value) => String(value)}`), Disabled. A paragraph gives the app's rules from section 1: which usage to read, why not to sum, where the limit comes from, that the threshold is the app's. Do and Don't: the meter in the composer's `tools` against a meter in every message; `warning` from the app's own threshold against colour with no state; `ContextMeter` against a hand-built `Button` over a `Progress`. No example names a mobile platform.
7. **Docs registration.** `docs/src/core/data/components.ts`: add `{ slug: "context-meter", name: "ContextMeter", category: "Molecules" }` directly after the `model-selector` row and before the `flow-editor` row (`docs/src/core/data/components.ts:11`). `docs/src/data/nav.config.json`: add `{ "slug": "context-meter", "label": "ContextMeter", "icon": "gauge" }` directly after the `model-selector` entry of the "Surfaces & data" group. `docs/src/core/live-scope.ts`: add `ContextMeter` to the import and the scope object (`docs/src/core/live-scope.ts:76`, `:248`). `docs/src/core/platform-skins.ts`: add the two literal imports in the form of Progress's (`docs/src/core/platform-skins.ts:70-71`) and `ContextMeter: ContextMeterIOS` and `ContextMeter: ContextMeterAndroid` to the two tables (`:131`); `bun run --cwd docs check:skins` confirms both diverge.
8. **Repository filing.** In `tools/v4/repository-components.ts`, declared directly after `model-selector` and before `flow-editor`:

   ```ts
   "context-meter": {
     section: "Surfaces & data",
     after: "model-selector",
     props: "ContextMeterProps",
     tier: "molecule",
     spec: {
       k: "used#0..128000=10660;limit#1000..200000=128000;@State:-|warning|full;defaultOpen?;disabled?",
       st: "-|hover|focus|open|disabled",
       an: ["Trigger", "Panel", "Title"],
       kb: "context-meter",
     },
   },
   ```

   The number, axis and boolean tokens are the DSL's (`tools/v4/derive-detail-specs.ts:161-167`). `items` has no knob; the playground takes it from the first example. No `w`: the hand-off writes it only for `fill` components. In `REPOSITORY_KEYBOARD`, before the `flow-editor` row:

   ```ts
   "context-meter": [
     ["Tab · Shift+Tab", "Reaches the meter; where a pointer hovers, arriving shows the breakdown and leaving hides it"],
     ["Enter · Space", "Opens the breakdown when it is closed"],
     ["Escape", "Closes the breakdown and keeps focus on the meter"],
   ],
   ```

9. **Showcase card.** In `REPOSITORY_CARDS`, on the `c-conversation` card phase 03 declares: append `"context-meter"` to `links` and `"ContextMeter"` to `groupNames`. The card's scene is not changed: it is a transcript with no composer, and adding one for a 32 px control is more than a line or two. Then `bun run v4:specs` and `bun tools/v4/derive-showcase.ts`.
10. **Generate.** `bun run docs:gen`.
11. **Platform references.** Add to `PLATFORM-REFERENCES.md`, after the `model-selector` row: `| context-meter | Shared | Built | (none: iOS has no context or quota meter control; the control is the platform button, its card the platform popover and its bar the platform progress view) | (none: Material 3 has no usage meter component; the control is a button, its bar the linear progress indicator) | [context-meter (Web)](https://www.shadcn.io/ui/context) (shadcn.io Context: a small button with the share of the context window used, opening a card with the totals, a bar and the breakdown) |`.
12. **Public API and materials.** `tools/api/manifest.ts` (`:106-107` is the form): `ContextMeter` as a component, `ContextMeterProps` and `ContextMeterItem` as types, all `docs: "components/context-meter"`. `bun run check:api --write-snapshot`, then `bun run check:api`. `tools/materials/manifest.ts`, in the form of `PhoneInput`'s entry (`tools/materials/manifest.ts:80`): `{"name": "ContextMeter", "tier": "molecules", "family": "context-meter", "docsRoute": "components/context-meter", "roles": ["static", "liquid"], "target": "The control is the kit Button (bare outline; brand-tinted when full); L the anchored breakdown card (the kit Popover); G the meter rail (the kit Progress); counts and labels stay sharp.", "unpaintedVariants": "The component paints no surface of its own; the outline control stays bare and the rows are ink on the card.", "verification": ["solid-appearance", "glass-appearance", "mode-switch", "accessibility-fallback", "runtime-capability", "semantic-state", "open-surface"]}`. `bun run check:materials`.
13. **Interactions.** `tools/interactions/registry.ts`: add `"context-meter"` to `inventory` (`:5`) and two `evidence` rows whose `test` strings are exact titles in `test/context-meter.test.tsx`, a file this phase creates: `{ id: "context-meter-preview", components: ["context-meter"], layer: "unit-web", file: "test/context-meter.test.tsx", test: "focus previews the breakdown and Escape closes it with focus on the meter" }` and `{ id: "context-meter-press", components: ["context-meter"], layer: "unit-web", file: "test/context-meter.test.tsx", test: "where no pointer hovers a press opens the breakdown as a dialog" }`. `e2e/support/state-recipes.ts`, `"context-meter"`: the shell renders only kit components, so its source gives it no hover, focus or press signal of its own (those are the `Button`'s and Popover's, and a recipe on a control another kit component renders answers nothing, `tools/audit/state-recipes.test.ts:383`). Its signals are the overlay it opens by handing Popover `open`, and the `disabled` it hands the Button (`tools/audit/interaction-signals.ts:36-46`). So the entry is `open: open("default", CONTEXT_METER_OPEN, ALL_ROWS, "focus on the Default example's meter, which shows its breakdown, in the row")` and `disabled: disabled("disabled", byRole("button", /% context/))` on the Disabled variant. `CONTEXT_METER_OPEN` is a new `OpenSpec` in the form of `AVATAR_MENU_OPEN` (`e2e/support/state-recipes.ts:1934-1942`): `open` focuses `scope.getByRole("button", { name: /% context/ }).last()`, `trigger` is the same button, `role: { shows: /of 128k tokens/ }`, `adds: 1`, and no `pointerHeld`, so the recipe answers no hover and the list of hover openings at `tools/audit/state-recipes.test.ts:158` stays `["tooltip"]`. In `tools/audit/state-recipes.test.ts`, add `"context-meter": "ContextMeter"` to `OPENED_EXPORT` (`:75`). The shell imports no `useHover`, so the list at `:152` is unchanged. `bun run check:interactions`, `bun test ./tools/audit/state-recipes.test.ts`.
14. **Audit plan.** `tools/audit/plan-specifics.ts`, in the form of the `popover` row (`:212`): `{ slug: "context-meter", families: ["menus-overlays"], native: "DF / DF (neither platform ships a context meter; the platform Button, Popover and Progress parts stay)", specifics: ["the percentage is never 0 once used and never 100 before the limit", "state precedence full, warning; the name carries the state", "the bar, its value and the control agree", "previews on hover and focus where the pointer can hover; a press opens it elsewhere", "32 px tall in the composer's tools row"] }`.
15. **Axes.** `tools/axes/registry.ts`: add `import { stateOf as contextMeterStateOf } from "../../src/molecules/context-meter/context-meter.shared.tsx";` beside the `leadOf` import (`tools/axes/registry.ts:76`) and add `subject({ id: "ContextMeter.state", components: ["ContextMeter"], pages: ["context-meter"], resolver: "src/molecules/context-meter/context-meter.shared.tsx#stateOf", members: ["full", "warning"], resolve: contextMeterStateOf })`, in the form of `Feed.lead` (`tools/axes/registry.ts:492`). `bun run axes:record`.
16. **Tests.** Section 10.
17. **Generated references.** `bun run agent-docs:gen`.
18. **Size.** Build and measure the three bundles against `JS_MAX_GZIP` (`scripts/check-size.ts:153`); raise it in the same commit with the measured figures only if the kit crosses it. Confirm in the build output that importing `formatCompact` did not pull chart renderers into a bundle that had none.
19. **Changeset.** Create `.changeset/context-meter.md`, `"@nannier/canvas": minor`: "Add ContextMeter, a new public molecule: a small control that shows how much of the model's context window a conversation uses and opens a card with the totals, a bar and a breakdown. It previews on hover and focus where a pointer can hover and opens on a press elsewhere, a sheet on a phone. `warning` and `full` mark a window that is nearly full or full, and it fits the composer's `tools` row. Minor justification: a new public component (ContextMeter) with its types (ContextMeterProps, ContextMeterItem)."
20. **Verify** (section 10) and commit with the repository's author identity.

## 9. Chat integration

`ContextMeter` is one of the three controls that reach a conversation through the composer's `tools` slot and not through a `body` row (`briefs/authoring-rules.md` section 3; DECISIONS 4.6). Nothing in Chat changes in this phase and `Chat` imports nothing from it: the app passes the element.

```tsx
<Chat
  messages={messages}
  value={draft}
  onChangeText={setDraft}
  onSend={send}
  streaming={streaming}
  onStop={stop}
  tools={
    <ContextMeter
      used={usage.input + usage.output}
      limit={contextWindow}
      items={[
        { label: "Input", value: usage.input },
        { label: "Output", value: usage.output },
        { label: "Reasoning", value: usage.reasoning, nested: true },
      ]}
      warning={(usage.input + usage.output) / contextWindow >= 0.8}
      full={usage.input + usage.output >= contextWindow}
    />
  }
/>
```

How it meets the slot's rule (`plans/ai-chat/phases/07-prompt-input.md` section 5, "What `tools` may hold"):

- 32 px tall on every platform (`src/atoms/button/button.styles.ts:262`, `:292`); the touch target is the Button's own slop.
- No content pane in the row: the outline control is bare, and the card floats above the page.
- No text field.
- It names itself, with the state in the name.
- `disabled` is passed by the app. The composer does not disable it while a reply streams, and it should not be: the reader may want the numbers then.
- It hugs, so it keeps its width when the row wraps at phone widths.

The numbers come from the latest message that carries usage. `usage` above stays the previous step's while the next reply streams, which is the "value holds" rule of section 1 with no code in the component.

## 10. Tests and verification

**`test/context-meter-logic.test.ts`** (a new file this phase creates):

- `contextPercent`: 0 used gives 0; 1 of 128000 gives 1; 10660 of 128000 gives 8; 127900 of 128000 gives 99; 128000 and 140000 of 128000 give 100; a limit of 0, a negative limit and `NaN` give 0.
- `contextLabel`: "8% context"; named with `warning`, "92% context, nearly full"; named with `full`, "100% context, full".
- `contextTotals(10660, 128000, formatCompact)` is "10.7k of 128k tokens".
- `stateOf`: both booleans give `full`.

**`test/context-meter.test.tsx`** (a new file this phase creates; web entry, inside `ThemeProvider` and an `OverlayProvider`, `window.matchMedia` stubbed as `test/pointer.test.tsx:18-22` does):

- The control is a button reading "8% context" with `aria-haspopup="dialog"` and `aria-expanded="false"`.
- The exactly titled case "focus previews the breakdown and Escape closes it with focus on the meter": the card shows "Context", "10.7k of 128k tokens", the rows and their values; no backdrop; focus is still on the control; Escape closes it and it does not reopen.
- The exactly titled case "where no pointer hovers a press opens the breakdown as a dialog": with `(hover: hover)` false, hover and focus open nothing; a press opens a dialog named "Context"; a second press on the control cannot close a card another press did not open.
- A hover opens the card after the open delay and the card survives the pointer crossing onto it (a fake clock).
- The bar is a progress bar named "Context used" with `aria-valuenow="8"`; with `warning` the readout is "Nearly full", with `full` it is "Full".
- `warning`: the accessible name ends ", nearly full" and the visible text does not; `full` with `warning` resolves to full; `accessibilityLabel` replaces the name.
- A nested item is indented and read after its parent; the list is named "Context breakdown" with one list item per row.
- `formatValue` replaces every count in the card; without `items` the card holds the bar and no list.
- `children` render under the rows, and a Button there is the next Tab stop after the control while the card previews.
- Changing `used` while the card is open updates the control, the bar and the title line and keeps the card open.
- `open`, `defaultOpen`, `onOpenChange` controlled and uncontrolled; `disabled` opens nothing.
- In a `ChatComposer` `tools` slot the control is a tab stop between the attach control and Send, and its box is 32 tall.

**Existing suites to extend.** `test/skins-smoke.test.tsx`: `{ name: "ContextMeter", dir: "molecules/context-meter", file: "context-meter", props: { used: 10660, limit: 128000 } }`, in the form of the Popover row (`test/skins-smoke.test.tsx:147`). `test/anatomy-parts-overlays.test.tsx`: a `ContextMeter defaultOpen` registers `Trigger`, `Panel` and `Title`, beside the Popover case (`test/anatomy-parts-overlays.test.tsx:71`).

**Focused commands.**

```bash
bun test ./test/context-meter-logic.test.ts ./test/context-meter.test.tsx ./test/chart-math.test.ts
bun test ./test/popover-hover.test.tsx ./test/popover.test.tsx ./test/pointer.test.tsx
bun test ./test/skins-smoke.test.tsx ./test/anatomy-parts-overlays.test.tsx ./test/axes.test.ts
bun test ./test/design-rules-shells.test.ts ./test/design-rules-source.test.ts ./test/touch-target-coverage.test.ts
bun test ./test/platform-references.test.ts ./test/native-roles.test.ts
bun test ./test/docs-showcase.test.ts ./test/docs-library.test.ts ./test/detail-presentation.test.ts ./test/detail-specs.test.ts ./test/docs-rooms.test.ts ./test/docs-navigation.test.ts ./test/docs-platform-content.test.ts
bun test ./tools/audit/state-recipes.test.ts ./tools/audit/checklists.test.ts ./tools/docgen/doc-structure.test.ts
bun run check:api && bun run check:materials && bun run check:interactions && bun run v4:specs:check
bun run check:docs-components
bun run --cwd docs check:skins && bun run --cwd docs check:nav
bun run typecheck
```

Once per phase: `bun run docs:gen:check`, `bun run agent-docs:gen:check`, `bun run --cwd docs typecheck`, the build and `check-size`.

**By eye.** `/components/context-meter` and `/components/chat/composertools` with the meter in the row:

- Web, iOS, Android; light and dark; solid and glass; 390 and 1440 wide.
- Resting, `warning` and `full` side by side, at 1%, 8%, 92% and 100%.
- In the composer at the bottom of a full-height thread: the card opens above the control and stays inside the window; at 390 wide the row wraps and the control keeps its width.
- On a phone: a press opens the sheet, with the keyboard up and with it down; the sheet's rows read in order with VoiceOver and TalkBack.
- With a mouse: rest on the control, cross onto the card, leave; Tab onto it and off it; Escape.
- A long custom format (exact counts) for the title line wrapping inside the card.
- The bar on each platform, in each tone, and under Reduce Motion while `used` changes.
- The largest system font size on iOS and Android.

The report ends with the Preview block for `components/context-meter`.

## 11. Acceptance criteria

- [ ] `ContextMeter` is exported from `@nannier/canvas` with `ContextMeterProps` and `ContextMeterItem`; the logic functions are not public.
- [ ] No string enum, no `style` restyle and no class hook in the API; state resolves `full`, then `warning`.
- [ ] The control reads the percentage and "context", never 0% once something is used and never 100% before the limit.
- [ ] The control, the bar's value and the card's readout always show the same percentage.
- [ ] Counts are written without `Intl`, by `formatCompact` or by the app's `formatValue`.
- [ ] `warning` and `full` change the control, the bar's tone, the card's readout and the accessible name; the state is never carried by colour alone.
- [ ] Where a pointer can hover the card previews on hover and focus and closes on leaving or Escape; elsewhere a press opens it, a sheet on a phone.
- [ ] `open`, `defaultOpen`, `onOpenChange` and `disabled` work controlled and uncontrolled.
- [ ] The component stores no numbers: new props redraw it, and an open card stays open.
- [ ] The control is 32 px tall on the three platforms, paints no pane in the composer row and names itself.
- [ ] The control is the kit `Button`, the card the kit `Popover` and the bar the kit `Progress`, each platform's own through the entries; the docs registry and `PLATFORM-REFERENCES.md` say so.
- [ ] `components/context-meter` renders with its playground, anatomy, states and keyboard table; `c-conversation` links `context-meter`.
- [ ] `context-meter` is declared directly after `model-selector` and before `flow-editor` in `REPOSITORY_COMPONENTS`, `REPOSITORY_KEYBOARD` and `ENTRIES`.
- [ ] API, materials, interactions, state recipes, audit plan and axes registries each have their entry and their check passes.
- [ ] The focused commands of section 10 pass; the changeset is a minor naming only `@nannier/canvas`.

## 12. Risks and open questions

1. **A dependency DECISIONS does not list.** DECISIONS section 2 gives this phase one dependency, phase 19. The header also names phase 07, because the docs example, the tests and section 9 put the control in the `tools` slot that phase adds, and its own header lists this phase as unblocked. The component itself compiles without it. Recommended: add 07 to this phase's dependency cell in DECISIONS section 2.
2. **The app passes the status.** shadcn.io computes "nearly full" from a constant. Decided: `warning` and `full` are the app's booleans, in the kit's grammar, so a product's threshold is not a kit number. The cost is that an app can pass a status that contradicts its numbers; the component draws both and the docs show the two expressions to copy.
3. **The percentage is held between 1 and 99 inside the window.** Plain rounding shows "0%" for a chat that has started and "100%" for one that still fits. Decided: the clamp, so 0 and 100 mean what they say.
4. **The visible text does not grow with the state.** shadcn.io writes "92% context, nearly full" on the button. Decided: the glyph, the look and the accessible name carry the state and the text stays short, because the control shares a wrapping row with a model menu and the send control.
5. **Two looks for two states.** shadcn.io has one alarmed look. Decided: `warning` keeps the outline with a warning-ink glyph and `full` is destructive, so the destructive fill means the next message will fail. The kit Button has no warning intent, which is why `warning` is not a filled look.
6. **A value import from the charts' math module into a molecule.** `formatCompact` lives in `src/charts/shared/chart-math.ts`. The only import from `src/charts` in the molecules today is a type (`src/molecules/stats/stats.shared.tsx:8`). Decided: import the function rather than copy it. Not checked: whether a tier rule or the per-import size budgets reject the edge. If either does, move `formatCompact` to a new file in `src/style/`, re-export it from the charts module so the charts and `test/chart-math.test.ts` are untouched, and import it from there.
7. **English strings.** "context", "tokens", "Context", "Nearly full", "Full", "Context used" and "Context breakdown" are composed by the kit, as the family's other fixed strings are. `formatValue` covers the numbers and `accessibilityLabel` the control's name; the rest has no override. Recommended if a consumer asks: `<part>Label` props, the form DECISIONS section 3, item 5 gives for localising a built-in word; not in this plan.
8. **Items are flat.** `nested` marks a row as part of the one above; there is one level and the component does not check that a nested value is smaller than its parent or that the rows add up to `used`. Decided: draw what is given. The rule that reasoning is inside output is the provider's, not the kit's.
9. **No cost row and no model name.** AI Elements showed both. Not on this page; `items` takes any row and `children` any content.
10. **No live region.** A reader using a screen reader learns of a nearly full window only on reaching the control. Decided: the app announces it once with its own `Alert` or toast, because only the app knows when the state first became true.
11. **The open delay is phase 19's 150 ms.** For a single control 150 ms is slower than shadcn.io's 10. Kept: one table for every hover card (phase 19, section 12, item 9).
12. **The sheet over the keyboard.** In a composer on a phone the keyboard is usually up when the control is pressed. Not verified: whether the sheet draws above the keyboard or the keyboard dismisses first, on iOS and on Android. It is `AnchoredOverlay`'s behaviour for every sheet and is checked by eye in section 10; a defect there is fixed in the overlay, not here.
13. **Not checked.** Whether the Anatomy figure registers Popover's parts through the molecule; whether `check:skins` counts both platform builds as divergent; whether the detail page's number knobs accept a step as coarse as tokens (the knob is a plain number in the DSL). Each is a failing check with a clear message; fix it where the message points.
14. **Size.** Small. Measure and raise the ceiling with figures only if crossed (DECISIONS section 10).
