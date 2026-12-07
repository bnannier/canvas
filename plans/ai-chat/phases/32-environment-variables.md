# Phase 32: Environment Variables → `EnvironmentVariables`

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/environment-variables |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/environment-variables.md` |
| Kind | New kit component |
| Canvas exports | `EnvironmentVariables`, types `EnvironmentVariablesProps`, `EnvironmentVariablesItem` |
| Tier and directory | molecule, `src/molecules/environment-variables/` |
| Docs page | `components/environment-variables`, new |
| Depends on | 02 (imports `useCopy` and `COPY_WORDS` from the clipboard module `src/style/clipboard.ts`) |
| Unblocks | none |
| Size | M: one card with a shared reveal state, masked values whose secrecy rules must hold on three platforms, and a copy control per row on the shared copy hook |
| New capability needed | none. The clipboard backend is phase 02's optional `expo-clipboard` peer |

## 1. What the shadcn component does

Environment Variables is a card of the variables a project needs, one row each: the name, an optional Required badge, the value masked as dots until a switch in the header shows every value, and a copy button per row. An agent uses it to hand over configuration, such as keys a setup step created or variables a deploy is missing. A whole `.env` file belongs in a Code Block instead.

**Parts.** `EnvironmentVariables` (root card, owns the show-values state), `EnvironmentVariablesHeader` (title and toggle row), `EnvironmentVariablesTitle` (an `h3`, "Environment variables" by default), `EnvironmentVariablesToggle` (a switch named "Show values"), `EnvironmentVariablesContent` (the list of rows), `EnvironmentVariable` (one row with `name` and `value`), `EnvironmentVariableGroup` (a flex group inside a row: name and badge, or value and copy), `EnvironmentVariableName` (forced left to right), `EnvironmentVariableRequired` (a secondary badge reading Required), `EnvironmentVariableValue` (dots with a hidden word "Hidden" while masked; children replace both), `EnvironmentVariableCopyButton` (an icon button with `copyFormat`, `onCopy`, `onError`, `timeout`).

**States.** Masked (the default) or shown. Required or optional per row. Copy idle or copied (a check icon for `timeout` ms). Show-values controlled or uncontrolled.

**Behaviour rules.**

- The toggle shows or hides every value in the card at once; a row has no reveal state of its own. Owner: the component, or the app through `showValues` and `onShowValuesChange`.
- `onShowValuesChange` receives `true` when values are shown and `false` when hidden. Owner: the app.
- The controlled demo hides production keys again five seconds after they are shown. Owner: the app.
- The copy button copies the value by default, even while it is masked. Owner: the component.
- `copyFormat="name"` copies the name; `copyFormat="export"` copies `export NAME='value'` with inner single quotes escaped. The button's name changes to say which. Owner: the component, configured by the app.
- After a copy the icon turns to a check for `timeout` ms (2000 by default), `onCopy` runs, and a polite live region says "Copied". Owner: the component.
- A missing or refusing clipboard calls `onError` and copies nothing. Owner: the component reports, the app reacts.
- Children of the value part replace the value and the dots, so an app can show a placeholder such as "Set on the server". Owner: the app.
- The mask is only visual: the real values are in props and in the DOM. Secrets the reader must not see are sent empty or as placeholders by the server. Owner: the app.
- Rows start at the inline start; names and values are forced left to right. Owner: the component.
- Values under 20 characters mask with one dot per character. Owner: the component.

**Keyboard and accessibility.** The toggle is a switch named "Show values". Tab goes to the toggle, then to each copy button. Space or Enter flips the toggle; Space or Enter on a copy button copies. Each copy button is named for its variable ("Copy the value of DATABASE_URL"), and the name follows `copyFormat`. The dots are hidden and a visually hidden "Hidden" stands in. A polite live region says "Copied". The title is an `h3`.

**Data.** A row `{ name: string, value: string, required?: boolean }`. Copy output is the value, the name, or the export line.

**Unverified.**

- The mask length for values of 20 or more characters is not stated.
- The toggle's placement and the card's styling appear only in demo images.
- How inner single quotes are escaped in the export line is not stated.

## 2. What Canvas has today

- **Card.** The frame: `outlined` (`src/molecules/card/card.shared.tsx:142`), `compact` (`src/molecules/card/card.shared.tsx:190`), `testID` and `style?: LayoutStyle` (`src/molecules/card/card.shared.tsx:251-254`); plain children render inside the padded surface (`src/molecules/card/card.shared.tsx:522-534`), a static content pane in glass (`src/molecules/card/card.shared.tsx:591`). The web compact density is padding 14, gap 8 (`src/molecules/card/card.styles.ts:130`). Card's `title` is 500 21/25 in the display face (`src/molecules/card/card.styles.ts:349`) and its `actions` slot (`src/molecules/card/card.shared.tsx:127`) sits beside that title, so the header here is drawn by the shell. Card ships its own iOS and Android skins (`src/molecules/card/card.styles.ts:190`, `src/molecules/card/card.styles.ts:223`), so it is a part.
- **Switch.** `checked`, `defaultChecked`, `onValueChange` (`src/atoms/switch/switch.shared.tsx:21-27`), `small` (`src/atoms/switch/switch.shared.tsx:41`), `children` as its decorative icon before the track (`src/atoms/switch/switch.shared.tsx:56`), `accessibilityLabel` (`src/atoms/switch/switch.shared.tsx:64`). The row is the `switch` role with `aria-checked` (`src/atoms/switch/switch.shared.tsx:177-180`), laid out space-between with a 24 gap (`src/atoms/switch/switch.shared.tsx:183-185`). Own iOS and Android skins (`src/atoms/switch/switch.styles.ts:92`, `src/atoms/switch/switch.styles.ts:111`), so it is a part.
- **Button.** `iconLeft` (`src/atoms/button/button.shared.tsx:37`), `accessibilityLabel` "required for an icon-only button" (`src/atoms/button/button.shared.tsx:40-41`), `ghost` (`src/atoms/button/button.shared.tsx:126`), `icon` (`src/atoms/button/button.shared.tsx:131`) with `compactIcon`, the 28 px utility box (`src/atoms/button/button.shared.tsx:133`, `src/atoms/button/button.styles.ts:299-300`); the page's utility example passes the glyph through `iconLeft` with the two together (`src/atoms/button/button.md:122`). A small box reaches the touch floor through measured hit slop (`src/atoms/button/button.shared.tsx:283-288`). Own iOS and Android skins (`src/atoms/button/button.styles.ts:533`, `src/atoms/button/button.styles.ts:559`), so it is a part.
- **Badge.** `secondary` (`src/atoms/badge/badge.shared.tsx:178`), `small`, 18 tall under an 11/14 label (`src/atoms/badge/badge.shared.tsx:93`, `src/atoms/badge/badge.styles.ts:38`). Web skin everywhere (`src/atoms/badge/badge.styles.ts:84-85`), imported directly.
- **Copy.** Phase 02 creates `src/style/clipboard.ts` with `useCopy(owner)` returning `{ state, copy(text, handled) }`, `COPY_FEEDBACK_MS = 2000` and `COPY_WORDS = { copied: "Copied", failed: "Copy failed" }`; the hook owns the timer, the announcement on iOS and Android and the development warning, and on the web the result is carried by the control's changed name (`plans/ai-chat/phases/02-code-block.md:311-312`). CodeBlock's copy chip draws the `copy` and `check` glyphs at 13 (`src/molecules/code-block/code-block.shared.tsx:502-504`). Glyphs: `copy` (`src/atoms/icon/icon.glyphs.ts:561`), `check` (`src/atoms/icon/icon.glyphs.ts:357`), `x` (`src/atoms/icon/icon.glyphs.ts:2091`), `variable` (`src/atoms/icon/icon.glyphs.ts:2008`).
- **DescriptionList.** A copy button per row exists (`DescriptionListItem.copyValue`), but it is a ghost "Copy" that calls the list's `onCopy` and writes no clipboard, and the header band has no slot for a switch. It is not composed here; its ruled row metrics are reused: a 1 px top rule in `border`, 9 above and below, a 14 gap, a 120 term floor (`src/molecules/description-lists/description-lists.styles.ts:155-160`, `src/molecules/description-lists/description-lists.styles.ts:299`).
- **State.** `useControllableState(controlled, default, onChange)` latches the mode at mount and fires the callback in both modes (`src/style/use-controllable-state.ts:25-38`).
- **Semantics.** `listProps` and `LIST_ITEM` (`src/style/list-semantics.tsx:35-45`); a heading on a `Text` with `role="heading"` (`src/organisms/dialog/dialog.shared.tsx:444`); a named group of glyphs as `role="img"` (`src/atoms/kbd/kbd.shared.tsx:176-184`); a left-to-right pin with `direction: "ltr"` (`src/charts/shared/status-strip.tsx:72`).
- **Type.** `pageRoles.variantTitle` 500 14/18.2 (`src/style/type-scale.ts:104`), `typeRoles.mono` 13/19.5 (`src/style/type-scale.ts:29`), `MONO_FONT` (`src/style/mono.ts:17`).

Missing: the card, the masked value, the export line, the docs page.

## 3. Conversion decisions

| shadcn | Canvas | Reason |
|---|---|---|
| `EnvironmentVariables` root | `EnvironmentVariables`, a kit `Card` part, `outlined compact` | the card frame is the kit's |
| `showValues`, `defaultShowValues`, `onShowValuesChange` | same names, through `useControllableState` | the source's names fit the kit's controlled grammar |
| `className` (every part) | dropped | `style?: LayoutStyle` places the card |
| `EnvironmentVariablesHeader` | internal row: title, then the switch at the end | a fixed row needs no part |
| `EnvironmentVariablesTitle` | `title?: string`, default "Environment variables", a `Text` with `role="heading"` | the family's text prop; the source's `h3` |
| `EnvironmentVariablesToggle` | internal `Switch` part, `small`, its label `showValuesLabel` | the kit switch; its label is its children |
| Toggle `checked`, `defaultChecked`, `onCheckedChange` | the root's `showValues` trio drives it | one state owner |
| Toggle `disabled`, `readOnly`, `required`, `size`, form props, `render` | dropped | no form participation; no disabled card (section 12 item 9) |
| `EnvironmentVariablesContent` | internal list, `listProps({ label: title })` | the kit's list semantics |
| `EnvironmentVariable` `name`, `value` | `items: readonly EnvironmentVariablesItem[]`, `{ name, value }` | data the app owns arrives as typed objects |
| `EnvironmentVariableGroup` | internal: a name group and a value group per row | fixed layout |
| `EnvironmentVariableName` (ltr) | the name `Text` in a view pinned `direction: "ltr"` | status-strip's precedent |
| `EnvironmentVariableRequired` | `required?: boolean` on the item draws `Badge secondary small` with `requiredLabel` | the source's secondary badge |
| Required `variant`, `size`, `pill`, other words | dropped | one meaning, one look |
| `EnvironmentVariableValue` | internal: the value text when shown, a fixed mask named `maskedLabel` when masked | section 6 |
| Value children (placeholder) | dropped; the app sends the placeholder as `value` | a placeholder is a value the server chose; it is masked like any other until shown |
| Dots aria-hidden plus sr-only "Hidden" | the mask is one `role="img"` node named `maskedLabel`, default "Hidden" | no visually hidden text in React Native; Kbd's precedent |
| One dot per character under 20 | a fixed mask of 8 dots | section 12 item 2 |
| `data-masked` | dropped | a styling hook |
| `EnvironmentVariableCopyButton` | `copy?: boolean` draws a `Button` part per row, `icon compactIcon ghost` with its glyph in `iconLeft` | opt in (section 12 item 1); the kit button |
| `copyFormat` value, name, export | `copiesExport`, `copiesName` booleans, first match in that order; none copies the value | no string enum (rule 13) |
| `onCopy()` | `onCopy?: (text, event) => void` | the family's copy callback (rule 10) |
| `onError(error)` | dropped; a failure shows "Copy failed" on the control | phase 02's hook owns the failure state (section 12 item 5) |
| `timeout` | dropped; `COPY_FEEDBACK_MS` | one feedback length for every copy in the kit |
| `focusableWhenDisabled`, `nativeButton`, `render` | dropped | the kit Button's behaviour |
| Copy button `data-copied` | dropped | a styling hook; the glyph and the name carry the state |
| Copy check icon | `check` glyph while copied, `x` while failed, `copy` at rest | the glyphs CodeBlock and Message use |
| Copy name per variable and format | composed per row: "Copy the value of NAME", "Copy NAME", "Copy the export line for NAME"; `copyLabel` on the item replaces it | the source's labels; a per-row override localises |
| Polite live region "Copied" | phase 02's hook: announced on iOS and Android, the button's changed name on the web | `plans/ai-chat/phases/02-code-block.md:312` |
| Per-row override of the copied text | `copyValue?: string` on the item, wins over the axis | the family's copy prop name |
| State: masked or shown | `showValues` | above |
| State: required or optional | `required` | above |
| State: copy idle, copied | internal, per row, from `useCopy` | never a prop |
| Behaviour: toggle affects every row | one state on the root | as the source |
| Behaviour: auto-hide after five seconds | the app's, shown in a docs example with `onShowValuesChange` | the component keeps no timer of its own |
| Behaviour: copy while masked | kept | the point of the button |
| Behaviour: missing clipboard | "Copy failed" | phase 02's contract |
| Behaviour: mask is only visual | kept, and stated in the JSDoc and the docs page | section 6 |
| Behaviour: start alignment, LTR values | rows start at the start edge; name and value views pinned left to right | above |
| Keyboard: Tab order toggle then copy buttons | the same order | section 6 |
| Composed from: Switch, Badge, Button | `Switch` part, `Badge`, `Button` part | the kit's controls |
| Related: Agent, Artifact, Attachment, Password Input, Sandbox Run | not composed | related pages only |
| Alternative: Code Block | not composed; the docs page points to `CodeBlock` for a `.env` file | as the source |
| Dependency: Base UI Switch | the kit `Switch` | one switch |
| Dependency: `navigator.clipboard` | phase 02's `writeClipboard` | the shared backend |
| Dependency: live region element | phase 02's hook | above |
| Browser-only: secure-context clipboard | phase 02's backend, which returns `null` with no backend | one rule for the kit |
| Browser-only: sr-only "Hidden" | the named mask node | above |
| Browser-only: `dir="ltr"` | `direction: "ltr"` on a view | a style both platforms read |
| Browser-only: hidden form input behind the switch | dropped | no form participation |
| Browser-only: polite `aria-live` | phase 02's hook | above |
| Browser-only: logical start alignment | React Native's start-relative flex | the default on every platform |

**One component, not parts.** The parts are fixed regions fed by one list of rows and one reveal state. A data array keeps the masked value out of the app's markup: the shell alone decides whether a value reaches a node.

**State.** The reveal state is the component's or the app's (`showValues`). Each row's copy feedback is that row's, from `useCopy`. Nothing else.

**Export names.** `EnvironmentVariables` (DECISIONS section 2), `EnvironmentVariablesProps`, `EnvironmentVariablesItem` (the `<Component>Item` rule).

## 4. Canvas API

```ts
import type { GestureResponderEvent } from "react-native";
import type { LayoutStyle } from "../../style/index.js";

/** One variable: its name, its value and whether the project needs it. */
export interface EnvironmentVariablesItem {
  /** The variable's name, shown left to right in the code face. Unique within the card. */
  name: string;
  /**
   * The value. Masked until the card shows values, but the mask is only visual: the value
   * is in your app's memory. Send a placeholder for a secret the reader must not have.
   */
  value: string;
  /** Marks the variable as needed with a Required badge. */
  required?: boolean;
  /** The exact text this row's copy button writes, in place of the one the card derives. */
  copyValue?: string;
  /** Replaces this row's copy button name ("Copy the value of DATABASE_URL"), to localise it. */
  copyLabel?: string;
}

export interface EnvironmentVariablesProps {
  /** The variables, one row each, in order. */
  items: readonly EnvironmentVariablesItem[];
  /** The card's heading. Default "Environment variables". Also names the list of rows. */
  title?: string;

  // Reveal.
  /** Whether every value is shown. Omit for uncontrolled use. */
  showValues?: boolean;
  /** Whether values start shown, uncontrolled. Default false. */
  defaultShowValues?: boolean;
  /** Called with true when values are shown and false when hidden, in both modes. */
  onShowValuesChange?: (show: boolean) => void;

  // Copy.
  /** Draws a copy button on every row. Off by default. */
  copy?: boolean;
  // What a copy button writes (pick one; default is the value). Precedence when more
  // than one is passed: copiesExport, then copiesName.
  /** Copies a shell line, export NAME='value', with single quotes in the value escaped. */
  copiesExport?: boolean;
  /** Copies the variable's name. */
  copiesName?: boolean;
  /** Called with the copied text when a copy button is pressed, before the clipboard write. */
  onCopy?: (text: string, event: GestureResponderEvent) => void;

  // Words.
  /** The switch's label. Default "Show values". */
  showValuesLabel?: string;
  /** The badge on a required row. Default "Required". */
  requiredLabel?: string;
  /** What a screen reader hears for a masked value. Default "Hidden". */
  maskedLabel?: string;

  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width: the parent layout container provides the bounds. */
  style?: LayoutStyle;
}
```

**Copy axis.** `copiesOf(p)` returns `"copiesExport"`, `"copiesName"` or `null` (the value), first match, exported from the shell for the axes registry. Both passed is a development warning. An item's `copyValue` wins over the axis for that row; it changes the text, not the button's name.

**Controlled and uncontrolled.** `showValues` with `onShowValuesChange` is controlled; `defaultShowValues` alone is uncontrolled. The callback fires in both modes. The mode is latched at mount (`src/style/use-controllable-state.ts:25-30`).

**Sizing.** FILL through the Card part, which is FILL; `style` is forwarded to it. No measure axis.

**Examples.**

```tsx
<EnvironmentVariables
  copy
  items={[
    { name: "DATABASE_URL", value: "postgres://app:s3cret@db:5432/app", required: true },
    { name: "STRIPE_SECRET_KEY", value: "sk_test_51H...", required: true },
    { name: "LOG_LEVEL", value: "info" },
  ]}
/>
```

```tsx
<EnvironmentVariables
  title="Missing on production"
  copy
  copiesExport
  showValues={shown}
  onShowValuesChange={setShown}
  items={[{ name: "SENTRY_DSN", value: "Set on the server", required: true }]}
/>
```

## 5. Anatomy and look

**Anatomy parts** (`useAnatomyPart` inside an `AnatomyScope`, `src/style/anatomy.tsx:90`, `src/style/anatomy.tsx:99`; the first row carries the row-level parts): Title, Show values, Row, Name, Required, Value, Copy.

**Rendered geometry.** The owner’s subsequent visual instruction takes precedence. Reference measurements for the four authored examples at 1280 and 390 px are in `briefs/shadcn/measured/environment-variables.md`.

| Piece | Web geometry |
|---|---|
| Card | 10 px radius, 1 px outline, no outer content inset or gap |
| Header and rows | 12 px vertical and 16 px horizontal padding, space between groups, 16 px minimum gap, 1 px divider |
| Title | 500 14/20, one line with trailing ellipsis |
| Reveal | Decorative 14 px eye or eye-off glyph, 8 px gap, 24 × 14 switch with 12 px thumb. The switch’s accessible name is “Show values”. |
| Name and required badge | 500 14/20 monospace, 8 px gap, 20 px high pill with 8 px horizontal inset and 500 12/16 label |
| Value and copy | 400 14/20 monospace, 8 px gap, 24 px ghost icon Button with 12 px glyph. Long values truncate and both groups stay within the frame. |
| Three-row default | 193 px tall at reference width 512. Native parts use their platform switch size. |

The fixed eight-bullet mask deliberately conceals length. The recorded reference displayed four to twenty bullets depending on the value. Colour, font families and material follow Canvas tokens. Title and groups take their bounds from the card’s parent. Each platform entry injects its Card, Button and Switch. The web Switch uses a component-scoped track and thumb at the measured size. Native entry points retain platform control metrics.

**Materials.** A content pane through the Card part (`src/molecules/card/card.shared.tsx:591` in glass, its fill and hairline in solid). Rows draw hairlines and no fill, so no `innerFill`. The Switch draws its solid look on every platform; the ghost Button is bare; the Badge is its own control pane. Solid mode holds no material node.

**Hand-off.** Not drawn by the hand-off. Drawn from its vocabulary (the outlined card, the variant title, the ruled row, the switch, the ghost icon button) and recorded as a repository component (section 8).

## 6. Behaviour

**Reveal.**

| From | Event | To | Callback |
|---|---|---|---|
| masked | the switch turns on | shown | `onShowValuesChange(true)` |
| shown | the switch turns off | masked | `onShowValuesChange(false)` |
| any | a controlled `showValues` changes | that state | none |

One state for the whole card. A row has none.

**What is never exposed while masked.** While a row is masked its `value`, and its `copyValue`, are:

- never rendered into any `Text`, so the value is in no text node of the tree on any platform and no web DOM text;
- never set as an `accessibilityLabel`, `aria-label`, `accessibilityHint`, `accessibilityValue`, `testID`, `nativeID` or React `key`; the mask node's name is `maskedLabel` and the row's key is the name and its index;
- never placed in a live region, an announcement or the copy button's name;
- never written to a development warning or a log: the shell's warnings (duplicate names, both copy booleans) name the variable, never its value, and `useCopy("EnvironmentVariables")` warns with the owner's name only.

The value leaves the component only when the reader presses a copy button: it goes to `onCopy` and the clipboard, which is the request. The mask is not a security boundary: the values are in the app's memory and props, and in the shown state in the tree. The JSDoc on `value` and the docs page say so, and say to send placeholders for secrets the reader must not have.

**What a screen reader hears.**

- At rest, masked: the heading "Environment variables"; the switch "Show values, switch, off"; then per row "DATABASE_URL", "Required", "Hidden, image", "Copy the value of DATABASE_URL, button".
- When the mask changes: only the switch's own state change ("on" or "off"), spoken by the platform for the focused switch. The rows change silently: no live region, no announcement. The reader moves to a row to hear its value.
- Shown: the value text in place of "Hidden, image".
- After a copy: on iOS and Android the hook announces "Copied" or "Copy failed"; on the web the focused button's name becomes "Copied" or "Copy failed" for `COPY_FEEDBACK_MS` (`plans/ai-chat/phases/02-code-block.md:311-312`). The copied text is never spoken.

**Copy.** Pressing a row's button computes the text: `copyValue` if the item has one, else the export line, the name or the value by the axis. It calls `onCopy(text, event)` first, then `copy(text, onCopy != null)` from `useCopy`, as phase 02's contract orders. Feedback is that row's own: the glyph turns `check` (copied) or `x` (failed) and the name follows `COPY_WORDS`, for `COPY_FEEDBACK_MS`, then back. A second press restarts the window (the hook's rule). Copy works masked or shown.

**Export line.** `export NAME='VALUE'`, where every `'` in the value becomes `'\''` (close the quote, an escaped quote, reopen), the POSIX shell rule; the name is written as given.

**Keyboard.**

| Key | Effect |
|---|---|
| Tab · Shift+Tab | Moves to the Show values switch, then to each row's copy button in order |
| Space · Enter | On the switch, shows or hides every value |
| Enter · Space | On a copy button, copies that row's value, name or export line |

**Focus.** Nothing moves focus. The masked node and the value text are not focusable; the value text is selectable when shown.

**Validation.** Duplicate names warn once in development, naming the duplicated name. An empty `items` draws the header and no list.

**Right to left.** Rows run from the start edge. The name and value groups are pinned `direction: "ltr"` (`src/charts/shared/status-strip.tsx:72`), so `DATABASE_URL` and a URL never reorder.

**Pointer and touch.** The Switch and Button own their hover, press and ripple. The 28 px copy box reaches 44 on iOS and 48 on Android through Button's hit slop (`src/atoms/button/button.shared.tsx:283-288`); a row with a copy button is 1 + 9 + 28 + 9 = 47 tall, so iOS's 44 fits inside one row and Android's 48 overlaps the next row's by about 1 px, where the nearer target wins; the touch-target tests measure it.

## 7. Motion

None of the shell's own. The Switch's thumb motion and the Button's press feedback are theirs and unchanged; the copy glyph swaps with no transition, as CodeBlock's chip does (`src/molecules/code-block/code-block.shared.tsx:502-504`). The reveal swaps text with no transition. Reduce Motion changes nothing here. No tuning-harness obligation.

## 8. Work breakdown

Follow `briefs/kit-conventions.md` section 14.2; the steps below name what is specific to this phase.

1. **Logic.** Create `src/molecules/environment-variables/environment-variables.logic.ts`: `MASK = "•".repeat(8)`, `exportLine(name, value)`, `copyText(item, copies)`, `copyName(name, copies)` returning "Copy the value of NAME", "Copy NAME" or "Copy the export line for NAME", and `duplicateNames(items)`. Pure, no React Native import.
2. **Skin.** Create `src/molecules/environment-variables/environment-variables.styles.ts`: `EnvironmentVariablesSkin` with section 5's metrics read from `typeRoles`, `pageRoles` and `MONO_FONT`, `webSkin`, and the two aliases.
3. **Shell.** Create `src/molecules/environment-variables/environment-variables.shared.tsx`: the interfaces with section 4's JSDoc, `copiesOf(p)` as an exported first-match chain, and `createEnvironmentVariables(skin, parts: { Card, Switch, Button })`. The row is an internal component so each row calls `useCopy("EnvironmentVariables")` (imported by path from `../../style/clipboard.js`) and keeps its own feedback. Its copy control is `<Button icon compactIcon ghost accessibilityLabel={name} iconLeft={<Icon copy size={13} decorative />} onPress={press} />` from the injected part, the glyph `check` while copied and `x` while failed, and the name of section 6. Badge and Icon are imported directly. The value cell renders the value only when shown; the masked branch renders `MASK` inside a `View` with `accessible`, `accessibilityRole="image"`, `role="img"`, `accessibilityLabel` and `aria-label` set to `maskedLabel`, as Kbd does (`src/atoms/kbd/kbd.shared.tsx:176-184`).
4. **Entries.** `environment-variables.tsx`, `.ios.tsx`, `.android.tsx`: `export const EnvironmentVariables = createEnvironmentVariables(webSkin, { Card, Switch, Button });` with the platform builds imported by literal `.ios.js` and `.android.js` paths in the other two, and FlowEditor's comment (`src/organisms/flow-editor/flow-editor.ios.tsx:6-8`). JSDoc on the web export: "A card of a project's environment variables: masked values revealed together, a copy button per row." Re-export both types from all three.
5. **Barrel.** `export * from "./environment-variables/environment-variables.js";` in `src/molecules/index.ts`.
6. **Page.** Create `src/molecules/environment-variables/environment-variables.md`. Usage is the first example of section 4. Variants, one fence each: Shown (`defaultShowValues`), Copy formats (three cards: value, `copiesName`, `copiesExport`), Required, Controlled (an app state that hides values again after five seconds, the timer in the example's own code), Placeholder values ("Set on the server"). Do and Don't: placeholders for secrets the reader must not have against real production secrets sent to the client; this card for a handful of variables against it for a whole `.env` file (point to `CodeBlock`); `items` data against a hand-composed row of `Typography`, `Badge` and `Button`. No example names a mobile platform.
7. **Docs registration.** `docs/src/core/data/components.ts`: `{ slug: "environment-variables", name: "EnvironmentVariables", category: "Molecules" },` directly after the `package-info` row, before the `flow-editor` row (`docs/src/core/data/components.ts:11`). `docs/src/data/nav.config.json`: `{ "slug": "environment-variables", "label": "EnvironmentVariables", "icon": "variable" }` directly after the `package-info` entry (the group's `flow-editor` entry is at `docs/src/data/nav.config.json:504`). `docs/src/core/live-scope.ts`: add `EnvironmentVariables` to the kit import and the scope object (`docs/src/core/live-scope.ts:49`, `docs/src/core/live-scope.ts:221` are FlowEditor's).
8. **Repository filing.** In `REPOSITORY_COMPONENTS` (`tools/v4/repository-components.ts`), directly after `"package-info"` and before `"flow-editor"`:

   ```ts
   "environment-variables": {
     section: "Surfaces & data",
     after: "package-info",
     props: "EnvironmentVariablesProps",
     tier: "molecule",
     spec: {
       k: "title=Environment variables;defaultShowValues?;copy?1;@Copies:-|copiesExport|copiesName",
       st: "-|focus",
       an: ["Title", "Show values", "Row", "Name", "Required", "Value", "Copy"],
       kb: "environment-variables",
       w: "fill",
     },
   },
   ```

   In `REPOSITORY_KEYBOARD`, directly after the last AI row declared before it (the `file-tree` row; `package-info` uses the hand-off's `none` key and has no row) and before `"flow-editor"`:

   ```ts
   "environment-variables": [
     ["Tab · Shift+Tab", "Moves to the Show values switch, then to each row's copy button"],
     ["Space · Enter", "Shows or hides every value"],
     ["Enter · Space", "Copies the focused row's value, name or export line"],
   ],
   ```

   In `REPOSITORY_CARDS`, the `c-agent-output` card: append `"environment-variables"` to `links` and `"EnvironmentVariables"` to `groupNames`. The scene in `docs/src/sections/data.tsx` is left alone: a card needs its `items` array, more than two lines. Then `bun run v4:specs` and `bun tools/v4/derive-showcase.ts`.
9. **Generate.** `bun run docs:gen`.
10. **Platform references.** After the `package-info` row of `PLATFORM-REFERENCES.md`: `| environment-variables | Shared | Built | (none: iOS has no environment or configuration variables control; the platform Switch and Button parts stay) | (none: Material 3 has no environment or configuration variables component; the platform Switch and Button parts stay) | [environment-variables (Web)](https://www.shadcn.io/ui/environment-variables) (shadcn.io Environment Variables: a card of variables, masked until one switch shows every value, with a copy button per row) |`.
11. **Three-up.** Register in `docs/src/core/platform-skins.ts`: literal imports `import { EnvironmentVariables as EnvironmentVariablesIOS } from "../../../src/molecules/environment-variables/environment-variables.ios.js";` and its Android twin beside FlowEditor's (`docs/src/core/platform-skins.ts:3-4`), `EnvironmentVariables: EnvironmentVariablesIOS` in the ios table (`docs/src/core/platform-skins.ts:136`) and `EnvironmentVariables: EnvironmentVariablesAndroid` in the android table (`docs/src/core/platform-skins.ts:156`). `bun run --cwd docs check:skins`.
12. **Public API.** `tools/api/manifest.ts` beside FlowEditor's (`tools/api/manifest.ts:310-311`): `EnvironmentVariables: { kind: "component", docs: "components/environment-variables" }`, `EnvironmentVariablesProps` and `EnvironmentVariablesItem` as `{ kind: "type", docs: "components/environment-variables" }`. `bun run check:api --write-snapshot`, then `bun run check:api`.
13. **Materials.** `tools/materials/manifest.ts`, in the `Card` entry's form (`tools/materials/manifest.ts:62`): `{"name": "EnvironmentVariables", "tier": "molecules", "family": "environment-variables", "docsRoute": "components/environment-variables", "roles": ["static", "inherited"], "target": "G on the Card part; I on the title, ruled rows, names and values", "unpaintedVariants": "Rows draw a hairline and no fill; the Switch keeps its solid look, the ghost copy Button stays bare, the Required badge keeps its own pane.", "verification": ["solid-appearance", "glass-appearance", "mode-switch", "accessibility-fallback", "runtime-capability", "semantic-state"]}`. `bun run check:materials`.
14. **Interactions.** `tools/interactions/registry.ts`: add `"environment-variables"` to `inventory` after `"package-info"`, and two evidence rows: `{ id: "environment-variables-reveal", components: ["environment-variables"], layer: "unit-web", file: "test/environment-variables.test.tsx", test: "the switch shows and hides every value at once and reports it, controlled and uncontrolled" }` and `{ id: "environment-variables-copy", components: ["environment-variables"], layer: "unit-web", file: "test/environment-variables.test.tsx", test: "a copy button writes the value, the name or the export line and reports the copied text" }`. `e2e/support/state-recipes.ts`, in the form of the static entries with a kit control in their examples (`e2e/support/state-recipes.ts:2330`): `"environment-variables": { static: true, reason: "A card of rows: its only controls are the Switch and the copy Buttons it renders, whose hover, focus and press the switch and button recipes capture." },`. A focus or press recipe is not possible here: the audit holds every recipe to the component's own controls, and a control another kit component renders is that component's (`tools/audit/state-coverage.ts:398-406`); the shell itself renders no `Pressable`, no tab stop and no hover target. The shell reads no `useHover` and hands no `disabled` to a part, so the static entry stands and `tools/audit/state-recipes.test.ts:152` is unchanged. `bun run check:interactions`, `bun test ./tools/audit/state-recipes.test.ts`.
15. **Audit plan.** `tools/audit/plan-specifics.ts`: `{ slug: "environment-variables", families: ["data-display"], native: "DF / DF (neither platform ships an environment variables control; the platform Card, Switch and Button parts stay)", specifics: ["one switch shows or hides every value, controlled and uncontrolled", "a masked value is in no text node, accessible name, test id or log", "a mask change announces only the switch's own state", "copy writes the value, the name or the export line with quotes escaped, and works while masked", "names and values stay left to right in a right-to-left layout"] }`.
16. **Axes.** `tools/axes/registry.ts`: `import { copiesOf as environmentVariablesCopiesOf } from "../../src/molecules/environment-variables/environment-variables.shared.tsx";` beside the `leadOf` import (`tools/axes/registry.ts:76`) and `subject({ id: "EnvironmentVariables.copies", components: ["EnvironmentVariables"], pages: ["environment-variables"], resolver: "src/molecules/environment-variables/environment-variables.shared.tsx#copiesOf", members: ["copiesExport", "copiesName"], resolve: environmentVariablesCopiesOf })` (the `Feed.lead` form, `tools/axes/registry.ts:492`). `bun run axes:record`.
17. **Tests.** Section 10.
18. **Generated references.** `bun run agent-docs:gen`.
19. **Size.** Measure the three bundles before and after against `JS_MAX_GZIP` (`scripts/check-size.ts:153`); raise it in the same commit only if crossed, in the file's comment form.
20. **Changeset.** `.changeset/environment-variables.md`, `"@nannier/canvas": minor`: "Add EnvironmentVariables, a card of a project's environment variables: names with a Required badge, values masked until one switch shows them all (controlled or uncontrolled), and an optional copy button per row that writes the value, the name or an export line. A masked value is never rendered, named or announced. Minor justification: one new public component (EnvironmentVariables) with its types (EnvironmentVariablesProps, EnvironmentVariablesItem), which agent output in a chat builds on."
21. **Verify** (section 10) and commit with the repository's author identity.

## 9. Chat integration

The card reaches a thread as a `body` row under the reply's text:

```tsx
{
  id: "a3",
  role: "assistant",
  content: "Deploy needs these two variables before it can start.",
  body: (
    <EnvironmentVariables
      copy
      items={[
        { name: "DATABASE_URL", value: "Set on the server", required: true },
        { name: "REDIS_URL", value: "redis://cache:6379", required: true },
      ]}
    />
  ),
}
```

It is FILL and spans the row's content column (86 percent of the thread in the default layout, the reading column less 4 px in `assistant`, the full width in `terminal`; phase 08, section 5). A thread holding several cards keeps each card's reveal state separate. Nothing in Chat changes in this phase.

## 10. Tests and verification

**`test/environment-variables.test.tsx`** (web entry, inside `ThemeProvider`, the clipboard backend mocked as phase 02's tests do):

- "the switch shows and hides every value at once and reports it, controlled and uncontrolled": uncontrolled toggling swaps every row; `defaultShowValues` starts shown; controlled `showValues` ignores presses until the parent changes it; `onShowValuesChange` receives true then false in both modes.
- "a masked value never reaches the rendered tree or an accessible name": with a value of `"sk_live_SENTINEL"`, the container's text content, every `aria-label`, every `data-testid` and every `id` hold no `SENTINEL`; each masked row has one `img` named "Hidden"; `maskedLabel` renames it.
- "a mask change announces nothing but the switch": `AccessibilityInfo.announceForAccessibility` is not called and no element has `aria-live` after toggling.
- "a copy button writes the value, the name or the export line and reports the copied text": default writes the value; `copiesName` the name; `copiesExport` writes `export A='it'\''s'` for the value `it's`; `copyValue` wins over the axis; `onCopy` receives the text and the event before the write; copy works while masked.
- "copy buttons are named for their variable and format": "Copy the value of A", "Copy A", "Copy the export line for A"; `copyLabel` replaces it; during feedback the name is "Copied", after `COPY_FEEDBACK_MS` it returns (fake timers).
- "a failed copy reads Copy failed": with no backend and no `onCopy`.
- "each row keeps its own copy feedback": copying row one leaves row two's name unchanged.
- "without copy no button renders".
- "required rows show the badge": "Required", renamed by `requiredLabel`.
- "rows form a list named by the title, under a heading": one `heading`, one `list` named "Environment variables", one `listitem` per item.
- "duplicate names warn without the value": the development warning names the variable and holds no value.
- "both copy booleans warn and copiesExport wins".
- "names and values are pinned left to right": the name and value groups carry `direction: ltr`.
- "the solid and glass trees match outside the card frame".

**`test/environment-variables.logic.test.ts`**: `exportLine` escaping (no quote, one quote, several quotes, an empty value); `copyText` precedence; `copyName` for each format; `duplicateNames`.

**Existing suites to extend.** `test/skins-smoke.test.tsx` (the form of `test/skins-smoke.test.tsx:216`): `{ name: "EnvironmentVariables", dir: "molecules/environment-variables", file: "environment-variables", props: { copy: true, items: [{ name: "A", value: "1", required: true }] } }`, so the injected Card, Switch and Button mount. `test/anatomy-parts-data.test.tsx`, beside Chat's case (`test/anatomy-parts-data.test.tsx:52-57`): `it("EnvironmentVariables", ...)` with the same props, expecting `["Copy", "Name", "Required", "Row", "Show values", "Title", "Value"]`.

**Focused commands.**

```bash
bun test ./test/environment-variables.test.tsx ./test/environment-variables.logic.test.ts ./test/clipboard.test.tsx
bun test ./test/skins-smoke.test.tsx ./test/anatomy-parts-data.test.tsx ./test/axes.test.ts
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

**By eye.** `/components/environment-variables`:

- Web, iOS, Android; light and dark; solid and glass; 390 and 1440 wide.
- Masked and shown; a 120-character connection string wrapping under its name and truncating; a short value staying beside its name; a 40-character name.
- The three copy formats, the copied and failed glyphs, two rows copied in a row.
- The platform switch and button on iOS and Android in the three-up.
- A right-to-left run: rows start at the right, names and values still read left to right.
- VoiceOver, TalkBack and a desktop screen reader: the masked row reads "Hidden"; toggling speaks only the switch; a copy speaks or names the result; no value is spoken while masked.
- The largest system font size on iOS and Android.

The report ends with the Preview block for `components/environment-variables`.

## 11. Acceptance criteria

- [ ] `EnvironmentVariables`, `EnvironmentVariablesProps` and `EnvironmentVariablesItem` are exported; `useCopy` stays kit-internal and is imported by path, in neither `src/style/index.ts` nor `src/style/public.ts`.
- [ ] No string enum, no `style` restyle; the copy axis resolves `copiesExport`, `copiesName`, else the value, and a conflict warns.
- [ ] One switch reveals every value, controlled and uncontrolled, and reports true or false in both modes.
- [ ] A masked value is in no text node, accessible name, test id, key, live region, warning or log; the mask reads `maskedLabel`.
- [ ] A mask change announces only the switch's own state.
- [ ] Copy writes the value, the name or the escaped export line, works while masked, calls `onCopy` first, and shows its result for `COPY_FEEDBACK_MS` per row on phase 02's hook.
- [ ] Copy buttons are named for their variable and format; `copyLabel` replaces the name.
- [ ] Tab reaches the switch, then each copy button; Space and Enter work on both.
- [ ] Names and values stay left to right in a right-to-left layout.
- [ ] The Card, Switch and Button are platform parts registered in `docs/src/core/platform-skins.ts`; `PLATFORM-REFERENCES.md` has the `Shared` row.
- [ ] Glass shows only the Card's content pane and the badge's own; solid mode holds no material node.
- [ ] Every metric traces to section 5's sources; every text this shell sets is 13 px or larger.
- [ ] `components/environment-variables` renders with playground, anatomy, states and keyboard table; the entry follows `package-info` in `REPOSITORY_COMPONENTS` and `ENTRIES`, its `REPOSITORY_KEYBOARD` row follows `file-tree`'s, all before `flow-editor`; `c-agent-output` links it; the state recipe is a `static` entry with its reason.
- [ ] API, materials, interactions (inventory, two evidence rows), state recipes, audit plan and axes registries pass their checks.
- [ ] The focused commands of section 10 pass; the changeset is a minor naming only `@nannier/canvas`.

## 12. Risks and open questions

1. **Copy is opt in.** The source draws a copy button wherever the part is placed. Recommended: `copy` turns the buttons on, off by default. Reason: a card of secrets should not offer a one-press path to the clipboard unless the app chose it, and `CodeBlock` spells the same choice `copy` (`src/molecules/code-block/code-block.shared.tsx:221`).
2. **A fixed mask length.** The source masks a short value with one dot per character. Recommended: always 8 dots. Reason: the length of a secret is information (a 4-character value is a PIN), a fixed mask keeps row heights and wraps stable across rows, and the source does not state its rule for long values. The figure is a content constant in the logic module, not a metric.
3. **The mask is not a boundary.** Values live in the app's JavaScript and in React's props; React DevTools and a memory read show them. Recommended: say it in the `value` JSDoc, the docs page's Do and Don't, and the changeset. Reason: the source says the same, and a kit card cannot keep a secret the app already sent to the client.
4. **Copy while masked.** Recommended: keep, as the source does. Reason: copying a key without showing it on screen is the safer path for a reader in a shared room.
5. **No `onError`, no `timeout`.** Recommended: drop both. Reason: phase 02's `useCopy` owns the failure state and the one feedback length for every copy in the kit (`plans/ai-chat/phases/02-code-block.md:312`); a per-component timeout would make two copy controls on one screen behave differently. A failure is visible and named ("Copy failed"); an app that must react to failure has no hook for it, which matches `CodeBlock` and `Message`.
6. **The list named by the title.** A reader hears the heading and then the list with the same name. Recommended: keep. Reason: a reader who jumps by list or by heading lands on a named target either way, and rule 3 names a list with `label`; the alternative, an unnamed list, loses the name in list navigation.
7. **Copy names are composed in English.** "Copy the value of NAME", as Chip composes "Remove" (`src/atoms/chip/chip.shared.tsx:685`). Recommended: the item's `copyLabel` replaces the name per row. Reason: a format string prop would invent a template grammar the kit has nowhere else.
8. **The Card part's platform frame.** On iOS and Android the frame is the platform Card, so its corner differs from the web. Recommended: keep the platform Card. Reason: DECISIONS section 6 injects the platform's parts, and Card is the kit's content pane; a `GlassSurface` of the shell's own would draw a second card look.
9. **No disabled card.** The source's switch has `disabled` and `readOnly`. Recommended: none. Reason: a card whose values cannot be shown has no job; an app that must forbid reveal passes placeholders. Adding `disabled` later would hand it to the Switch and Button parts and need a disabled state recipe.
10. **Value placeholders through children are dropped.** Recommended: the app sends the placeholder as `value`. Reason: a ReactNode per row would let an app put the real value in markup the shell cannot mask.
11. **Touch slop between rows.** Rows with a copy button are 47 px apart, so Android's 48 px slops overlap by about 1 px. Recommended: accept the nearer-target rule Button already uses rather than pad the ruled row past the hand-off's 9 px; confirm in the by-eye pass.

**Not verified.**

- The bundle size after this phase; nothing was built.
- That `tools/axes/resolver-sites.ts` reads `copiesOf` alone as the shell's axis and accepts members named after props, as `Feed.lead` appears to.
- That the web build's text content, attributes and ids hold no masked value under React Native Web; the test in section 10 is the check.
- How VoiceOver and TalkBack speak a `role="img"` node named "Hidden".
- That `bun tools/v4/derive-showcase.ts` accepts the joined card unchanged.
- The exact lines of the `package-info` entries in each registry: phase 31 adds them.
