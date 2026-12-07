# Phase 21: Model Selector → ModelSelector

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/model-selector |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/model-selector.md` |
| Kind | New kit component (with two backward-compatible extensions of `Dropdown`: an item `mark` and a named default trigger) |
| Canvas exports | `ModelSelector`; types `ModelSelectorProps`, `ModelSelectorOption`. Changed: `DropdownItem` gains `mark`; `DropdownProps.triggerLabel` also names the default trigger |
| Tier and directory | `src/molecules/model-selector/`; the Dropdown changes are in `src/atoms/dropdown/` |
| Docs page | `components/model-selector`, new; `components/dropdown` gains one variant |
| Depends on | 07 (its `### In the composer` docs example and section 9 place the control in the composer's `tools` slot, which that phase adds) |
| Unblocks | 25 (`OpenInChat` draws app marks through `DropdownItem.mark`) |
| Size | M: a thin single-choice wrapper over the platform `Dropdown`, plus two small Dropdown extensions with their tests and docs |
| New capability needed | none |

## 1. What the shadcn component does

A pair of small menus in the chat composer that choose the model and the reasoning effort for
the next message. Each trigger shows the current value so the setting stays visible. Each menu
is a single-choice list; the model list is grouped by provider. shadcn.io documents it as a
pattern composed from Dropdown Menu and Input Group, with no props of its own.

Parts: a trigger button (an `InputGroupButton`, outline, small) with the value and a chevron;
the menu content (aligned to the trigger's start); groups with a label per provider; radio
items; separators between groups.

States: each menu closed or open; the chosen item shows a check (`aria-checked`); a disabled
item is dimmed and cannot be picked by pointer or keyboard; the demo's send button is disabled
while the message is empty (the composer's rule, not this component's).

Behaviour rules:

- The model defaults to the first model and the effort to "medium". Both are app state, read
  when the message is sent. Owner: the app.
- The model trigger shows the current model's name with a chevron; the effort trigger shows a
  muted word "Effort" followed by the value. Owner: the component.
- The model menu is grouped by provider with a label per group and separators between groups;
  the effort menu is one labelled group (low, medium, high). Owner: the app's data, drawn by
  the component.
- Picking an item sets the value and closes the menu. Picking the item already checked keeps
  it checked, so there is always a selection. Owner: the component, reporting to the app.
- Persistence between visits is the app's (local storage or user settings), validated against
  the current list. Owner: the app.
- The server receives the model id and effort with each message, looks the id up in an
  allow-list with a default and maps effort to provider options. A disabled item does not stop
  a forged request. Owner: the server.
- Provider logos sit before the name inside items, hidden from assistive technology, or once
  beside the provider label. Owner: the app supplies them.

Keyboard and accessibility:

- The trigger is a button with `aria-haspopup` and `aria-expanded`; the menu takes its name
  from the trigger.
- Each trigger carries a name with the setting and the value ("Model: GPT-5", "Effort:
  Medium").
- Items are radio items reporting `aria-checked`; provider labels name their groups.
- Enter or Space on the trigger opens with focus on the first item; ArrowDown opens on the
  first, ArrowUp on the last. In the menu, the arrows move with wrap, Home and End jump, Enter
  or Space picks and closes, Escape closes without a change and returns focus to the trigger.
- Typing a letter moves to the next item starting with it.

Data: `providers: [{ name, models: [{ id, name }] }]`; `efforts: [{ id, name }]`; the request
body `{ messages, model, effort }`.

Unverified:

- The menu's side offsets beyond `align="start"`.

## 2. What Canvas has today

- **`Dropdown`** is the kit's menu button and already does most of this job.
  - Items are plain objects (`src/atoms/dropdown/dropdown.shared.tsx:44-74`): `label`,
    `value`, `description`, `detail`, `selected` (a single-choice row, `:54-55`),
    `sectionBefore` (a heading before the row, `:56-57`), `icon` (a kit glyph, `:60-63`),
    `disabled` (`:68-69`) and `separatorBefore` (`:70-71`).
  - A row with `selected` defined is a `radio` with `aria-checked` (`:230-234`); on the web the
    checked row takes the accent's soft wash and a leading 14 px check that replaces its icon
    (`:199-200`, `:238-244`; `src/atoms/dropdown/dropdown.styles.ts:169`), and the menu keeps
    the check's column on its glyphless rows (`src/atoms/dropdown/dropdown.shared.tsx:350`).
    iOS and Android declare no check, so the chosen row's label takes the accent ink instead
    (`:247`).
  - The default trigger is the platform `Button`, `small` (32 px,
    `src/atoms/button/button.styles.ts:262`, `:292`), `secondary` with a chevron on the web
    and `outline` without one on iOS and Android (`src/atoms/dropdown/dropdown.styles.ts:170`,
    `:248`, `:312`), with `expanded` and `haspopup="menu"`
    (`src/atoms/dropdown/dropdown.shared.tsx:483-496`). Its accessible name is its own text:
    `triggerLabel` names only a custom trigger and is "Ignored by the default `trigger`
    button" (`:98-103`, `:471-472`).
  - The menu is named by `accessibilityLabel`, then the header title, then the section `label`
    (`:291`). Open state is controlled through `open` and `onOpenChange`, or kept inside
    (`:270-279`); there is no `defaultOpen`. `alignEnd` aligns the trailing edges (`:114-118`).
    `onSelect(item, index, event?)` fires and the menu closes unless the item `keepOpen`s
    (`:134`, `:375-379`).
  - Keyboard: the rows are one tab stop with roving arrows, Home and End; Enter and Space
    activate; focus enters at the first enabled row when the card mounts; Tab out closes; focus
    returns to the trigger (`src/style/use-row-focus.ts:1-13`;
    `src/atoms/dropdown/dropdown.shared.tsx:297-309`, `:419-424`). No kit menu has typeahead
    (no match for it under `src/`), although the audit row claims "APG menu with typeahead"
    (`tools/audit/plan-specifics.ts:196`).
  - Phones: the menu stays an anchored card; only a card that offers `sheetStyle` becomes a
    sheet (`src/style/anchored-overlay.tsx:272-281`), and Dropdown passes none.
  - Glass: the menu is on the dense layer (`src/atoms/dropdown/dropdown.shared.tsx:411`).
  - It is HUG (`:267`), and its iOS and Android entries inject the platform `Button`.
- **`AvatarMenu`** composes the platform `Dropdown` as an injected part with a custom trigger
  and a `triggerLabel` (`src/atoms/avatar/avatar-menu.shared.tsx:149`, `:200`): the precedent
  for a molecule built on `Dropdown`.
- **`Select`** is a FILL field with a persistent label, `SelectOption { value, label, leading
  }` and no groups or app-owned marks (`src/atoms/select/select.shared.tsx:50-59`, `:61-148`);
  it is a form field, not a 32 px composer control.
- **`Chat`'s composer** has a `meta` line "naming the model or mode that will answer"
  (`src/organisms/chat/chat.shared.tsx:179`), text only. Phase 07 adds the `tools` slot this
  component sits in.
- **Missing:** a single-choice model control that keeps a value and shows it on its trigger,
  derives groups from data, names its trigger with the setting and the value, and draws a
  provider mark the app supplies. `Dropdown` has no slot for an app-owned node in a row and no
  way to name its default trigger.

## 3. Conversion decisions

| shadcn.io | Canvas |
|---|---|
| `DropdownMenu` root | `ModelSelector` renders the platform `Dropdown`, injected per platform |
| `DropdownMenuTrigger` as `InputGroupButton` outline `sm` with chevron | `Dropdown`'s default trigger: the platform `Button small` with the per-platform look and chevron |
| Trigger `aria-haspopup`, `aria-expanded` | Dropdown's default trigger passes `haspopup="menu"` and `expanded` to `Button` (`src/atoms/dropdown/dropdown.shared.tsx:490-491`) |
| Menu named from its trigger | the menu is named by `label` ("Model"), through Dropdown's `accessibilityLabel` (`:291`); the trigger carries the value |
| `InputGroup` / `InputGroupAddon` block-end placement | the composer's `tools` slot (phase 07, DECISIONS 4.6); `ModelSelector` brings no group of its own |
| `providers: [{ name, models }]` nested data | a flat `options` list with `group` per option (DECISIONS 3.2: a typed array of plain objects) |
| Trigger shows the value | trigger text: the chosen option's `label` |
| Effort trigger "Effort Medium", muted word | `labeled`: the text is `"<label>: <option label>"`; the muted ink on the word is dropped (a `Button` label is one ink) |
| Trigger `aria-label` "Model: GPT-5" | the trigger's name is `"<label>: <option label>"` by default, through `triggerLabel`; `accessibilityLabel` overrides |
| `DropdownMenuContent align="start"` | Dropdown's default alignment; `end` aligns the trailing edges (`alignEnd`) |
| Content width `w-48` / `w-36` | Dropdown's 200 px floor (`src/atoms/dropdown/dropdown.shared.tsx:143`) |
| `DropdownMenuRadioGroup value / onValueChange` | `value`, `defaultValue`, `onValueChange(value)` (DECISIONS 3.6) |
| `DropdownMenuRadioItem` | an option: `ModelSelectorOption { value, label }`, drawn as a Dropdown row with `selected` |
| `DropdownMenuGroup` + `DropdownMenuLabel` | `ModelSelectorOption.group`: a heading wherever the group changes (`sectionBefore`) |
| `DropdownMenuSeparator` between groups | dropped: the kit menu separates groups by their headings; a separator before a heading would draw above it (`:383-387` draws the heading first) |
| `closeOnClick` | Dropdown's default: a row closes the menu |
| Checked item stays checked | picking the chosen option calls nothing and keeps it |
| Disabled item | `ModelSelectorOption.disabled` |
| Default to the first model | with no `value` or `defaultValue`, the first enabled option |
| Provider logo before the name | `ModelSelectorOption.mark`, drawn through the new `DropdownItem.mark` |
| Provider logo beside the provider label | dropped: a heading is text in the kit menu; put the mark on the rows |
| Model id and display name | `value` and `label` (the `SelectOption` words, `src/atoms/select/select.shared.tsx:50-52`) |
| Muted second line, trailing detail (not in the source) | `description`, `detail`: Dropdown's own row text |
| Enter, Space, arrows, Home, End, Escape, focus return | Dropdown's menu keyboard (`src/style/use-row-focus.ts`) |
| ArrowDown or ArrowUp on the trigger opens | dropped here: Dropdown's trigger opens on Enter and Space; adding the arrows belongs to Dropdown for every menu (section 12) |
| Typeahead | dropped here: no kit menu has it; it belongs to `useRowFocus` for every menu (section 12) |
| Provider labels name their groups | dropped: Dropdown's heading is a text row, not a `group` wrapper (section 12) |
| Portal, roving focus | Dropdown's `AnchoredOverlay` and `useRowFocus` |
| Hover highlight | Dropdown's row hover |
| `form.requestSubmit` in the demo | not applicable: the composer sends (phase 07) |
| `localStorage` persistence | dropped: the app's; the docs say so |
| Server allow-list and effort mapping | dropped: the server's; the docs say so |
| AI Elements search parts (Input, Empty, Dialog) | dropped: the shadcn.io pattern has no search field (section 12) |
| lucide-react `ChevronDownIcon` (demo) | the kit's `chevronDown` glyph that Dropdown's web trigger already draws (`:489`); `PlusIcon` and `ArrowUpIcon` are the composer's (phase 07) |
| `ai`, `@ai-sdk/anthropic`, `@ai-sdk/openai` (example route) | dropped: server code; the docs' "What the app owns" says so |
| Effort defaults to "medium" | the app passes `defaultValue="medium"` (section 4's second example) |

**Export names.** `ModelSelector` and its two types (DECISIONS sections 2 and 3.12: `Option`
for a choice, as `SelectOption`).

**One component, used twice.** The reference is two menus that share one shape. The effort
control is a second `ModelSelector` with `label="Effort"` and `labeled`, not a second
component: one job, one component.

**Who owns state.** The value is controlled or uncontrolled (`value` or `defaultValue`), the
open state likewise (`open` or `defaultOpen`); the component reports through `onValueChange`
and `onOpenChange`. The app owns the option list, persistence and what the server does with
the value.

**Built on `Dropdown`.** `briefs/kit-conventions.md` section 9 names a model selector as a
`Dropdown`. Two capabilities are missing, and this phase adds both to `Dropdown`
backward-compatibly ("Dogfood the kit": extend the component that almost fits):

1. **`DropdownItem.mark?: ReactNode`**, the family's slot for a small app-owned node in the
   icon's place (DECISIONS 3.7; `briefs/authoring-rules.md` section 1, item 2). It wins over
   `icon`, is hidden from assistive technology and is never tinted. Unlike `icon`, the web's
   check does not replace it: a checked row keeps its provider mark beside the check.
2. **`triggerLabel` names the default trigger** when it contains the trigger's visible text
   (case-insensitively), so "Model: GPT-5" names a trigger that reads "GPT-5". A name that does
   not contain the visible text breaks the label-in-name rule (WCAG 2.5.3), so the default
   trigger ignores such a `triggerLabel` as it does today. This keeps the Dropdown detail page
   as it is: its hand-off knob passes `triggerLabel="Project"` over the example's "Actions"
   trigger (`docs/src/core/data/detail-specs.ts:1440`), which stays ignored.

**Browser-only mechanisms.** The portal, roving focus and typeahead of Base UI become Dropdown's
`AnchoredOverlay` and `useRowFocus`, minus typeahead (section 12). `localStorage` and the
request submit are app code.

## 4. Canvas API

```tsx
import type { ReactNode } from "react";
import type { LayoutStyle } from "../../style/sizing.js";

/** One choice in a ModelSelector: a model, an effort level, a mode. */
export interface ModelSelectorOption {
  /** The stored value the app reads and sends: a model id, an effort level. */
  value: string;
  /** The text on the row and, while it is chosen, on the trigger. */
  label: string;
  /**
   * The heading of the group this option belongs to, such as its provider. A heading is drawn
   * wherever the group changes from the option before, so list each group's options together.
   */
  group?: string;
  /** A muted second line under the label, such as "Best for long reasoning". */
  description?: string;
  /** A short muted trailing value, such as "200k" or "Preview". */
  detail?: string;
  /**
   * A small app-owned node before the label, such as a provider logo: hidden from assistive
   * technology, never tinted, drawn in a 20 px box. The kit ships no logo.
   */
  mark?: ReactNode;
  /** The option cannot be picked, as for a model the plan does not include. */
  disabled?: boolean;
}

export interface ModelSelectorProps {
  /** The choices, top to bottom. */
  options: readonly ModelSelectorOption[];

  // Selection
  /** The chosen option's `value` (CONTROLLED). Omit for uncontrolled use. */
  value?: string;
  /** The initially chosen `value`. Without it and without `value`, the first enabled option. */
  defaultValue?: string;
  /** Called with the newly chosen `value`. Picking the chosen option again calls nothing. */
  onValueChange?: (value: string) => void;

  // Text
  /**
   * The setting's name ("Model", "Effort"): it names the menu, and with the chosen option's
   * label names the trigger ("Model: GPT-5"). Defaults to "Model".
   */
  label?: string;
  /** Write the setting's name on the trigger too: "Effort: Medium" in place of "Medium". */
  labeled?: boolean;
  /** Trigger text while no option is chosen (a `value` that matches none). Defaults to `label`. */
  placeholder?: string;
  /** Overrides the trigger's accessible name. It must contain the trigger's visible text; one that does not is ignored and the trigger is named by its text (Dropdown's `triggerLabel` rule). */
  accessibilityLabel?: string;

  // Menu
  /** Controlled open state. Omit for uncontrolled use. */
  open?: boolean;
  /** The initial open state for uncontrolled use. */
  defaultOpen?: boolean;
  /** Called with the next open state on every open and close. */
  onOpenChange?: (open: boolean) => void;
  /** Align the menu's trailing edge with the trigger's, for a trigger at the end of a row. */
  end?: boolean;
  /** The trigger is inert and the menu never opens, as while a reply streams. */
  disabled?: boolean;

  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only: never a restyle and never a width. */
  style?: LayoutStyle;
}
```

The `Dropdown` extensions (`src/atoms/dropdown/dropdown.shared.tsx`):

```tsx
export interface DropdownItem {
  // ...every existing field unchanged...
  /**
   * A small app-owned node before the label, such as a provider or app logo. It wins over
   * `icon`, is hidden from assistive technology, is never tinted and sits in a 20 px
   * box. A chosen row's check, where the platform draws one, comes before it and never
   * replaces it.
   */
  mark?: ReactNode;
}

export interface DropdownProps {
  // ...every existing field unchanged...
  /**
   * The trigger's accessible name. For a custom trigger (`children`) it is the name, as
   * before. For the default `trigger` button it is the name only when it contains the
   * button's visible text (case ignored), so the spoken name always includes what is on
   * screen ("Model: GPT-5" for a button reading "GPT-5"); otherwise the button keeps its
   * own text as its name.
   */
  triggerLabel?: string;
}
```

**Axes.** No style axis. `labeled`, `end` and `disabled` are orthogonal booleans that default
off. The trigger's look is the platform Dropdown trigger's; no prop restyles it.

**Controlled and uncontrolled.** `value` with `onValueChange`, or `defaultValue`; `open` with
`onOpenChange`, or `defaultOpen`. Both through `useControllableState`
(`src/style/use-controllable-state.ts:31`). The component always passes Dropdown a controlled
`open` and an `onOpenChange`, so the hosted dismiss backdrop stays on
(`src/atoms/dropdown/dropdown.shared.tsx:418`).

**Callbacks.** `onValueChange(value)` and `onOpenChange(open)`, the kit's change callbacks
(DECISIONS 3.6). There is no `onSelect`: picking is a value change.

**Sizing.** HUG, through Dropdown's `useHugStyle` (`src/atoms/dropdown/dropdown.shared.tsx:267`);
the trigger keeps its text width. No measure axis: it is a 32 px toolbar control. `style` is a
`LayoutStyle` passed to Dropdown's `style`.

**Examples.**

```tsx
const [model, setModel] = useState("gpt-5");
<ModelSelector
  value={model}
  onValueChange={setModel}
  options={[
    { value: "gpt-5", label: "GPT-5", group: "OpenAI", mark: <Avatar tiny initials="O" /> },
    { value: "gpt-5-mini", label: "GPT-5 mini", group: "OpenAI", mark: <Avatar tiny initials="O" /> },
    { value: "claude-opus", label: "Claude Opus", group: "Anthropic", mark: <Avatar tiny initials="A" /> },
    { value: "claude-sonnet", label: "Claude Sonnet", group: "Anthropic", mark: <Avatar tiny initials="A" /> },
    { value: "claude-haiku", label: "Claude Haiku", group: "Anthropic", disabled: true, detail: "Pro" },
  ]}
/>
```

```tsx
// The effort control: the same component, named and labelled on its trigger.
<ModelSelector
  label="Effort"
  labeled
  defaultValue="medium"
  options={[
    { value: "low", label: "Low" },
    { value: "medium", label: "Medium" },
    { value: "high", label: "High" },
  ]}
/>
```

```tsx
// In the composer's tools row (phase 07).
<ChatComposer
  value={draft}
  onChangeText={setDraft}
  onSend={send}
  tools={
    <>
      <ModelSelector value={model} onValueChange={setModel} options={MODELS} disabled={streaming} />
      <ModelSelector label="Effort" labeled value={effort} onValueChange={setEffort} options={EFFORTS} disabled={streaming} />
    </>
  }
/>
```

## 5. Anatomy and look

**Anatomy parts:** the ones `Dropdown` registers (`src/atoms/dropdown/dropdown.shared.tsx:327-338`):
`Trigger`, `Menu`, `Section label`, `Item`. `ModelSelector` adds no part and no
`AnatomyScope` of its own, so Dropdown's parts reach the docs provider.

**Look.** Everything is Dropdown's, per platform; `ModelSelector` paints nothing and has no
styles file (`briefs/kit-conventions.md` section 1.2: a component with no surface of its own
needs none).

- Trigger: the platform `Button small`: 32 px, 12 px sides, 13/18 label on the web and iOS
  (`src/atoms/button/button.styles.ts:262`, `:292`); the web's `secondary` well with a 14 px
  chevron that turns while open, iOS and Android `outline` without one
  (`src/atoms/dropdown/dropdown.styles.ts:170`, `:248`, `:312`). 32 px satisfies the `tools`
  rule (DECISIONS 4.6).
- Menu: Dropdown's card on the dense layer, its rows (web 36 px, iOS 44 pt, Android 48 dp;
  `src/atoms/dropdown/dropdown.styles.ts:133`, `:222`, `:288`), its section headings and its
  disabled look.
- Chosen row: on the web the accent's soft wash and the 14 px check
  (`src/atoms/dropdown/dropdown.styles.ts:169`); on iOS and Android the accent label ink
  (`src/atoms/dropdown/dropdown.shared.tsx:247`).

**The new mark box** (Dropdown's change). In a row, after the leading slot (the check, the
check column's spacer, or nothing) and in place of `icon`, a 20 px square `View` on every
platform, the `Avatar tiny` disc (`src/atoms/avatar/avatar.shared.tsx:118`) and the native menus'
icon box (`src/atoms/dropdown/dropdown.styles.ts:227`, `:293`); the web's glyph box is 15
(`:159`, `src/style/menu-look.ts:57`), which a logo outgrows. It centres the node, with
`importantForAccessibility="no-hide-descendants"`, `accessibilityElementsHidden` and
`aria-hidden`. The row's existing gap separates it from the check and the label. The mark is
never tinted: the row's ink does not reach it (the kit's ink provider is not set around it).
A row with a mark and no check on a menu that holds a choice keeps the check column on the
web, as glyphless rows do today (`src/atoms/dropdown/dropdown.shared.tsx:242-243`).

**Platforms (design language rule 4).** iOS and Android ship a real menu for this job (the
pull-down button and the Material 3 menu), and `Dropdown` already draws each platform's
(`PLATFORM-REFERENCES.md:90`). `ModelSelector` injects the platform `Dropdown`, so it is a
divergent build on both platforms.

**Solid and glass.** Dropdown's: the menu on the dense layer, the trigger's control-layer
surface where the web's secondary trigger paints one, inner fills through `withInnerFill`.
The mark is content: no pane, no tint, no liquid motion. Solid mode is unchanged.

**Hand-off record.** The hand-off does not draw this component. It is filed as a repository
component; the `dropdown` page's new variant is an extra example on a hand-off page
(`docs/src/ui/detail/presentation-data.ts:5540`) and renders only at
`components/dropdown/itemmarks`.

## 6. Behaviour

**State machine.** Closed, open. Pressing the trigger opens; picking an enabled row sets the
value when it differs, calls `onValueChange`, and closes; Escape, an outside tap, Tab out or
hardware back closes without a change (Dropdown's rules). `disabled` keeps it closed and the
trigger inert; a controlled `open` cannot force the menu out of a disabled control
(`src/atoms/dropdown/dropdown.shared.tsx:270-274`).

**Mapping to Dropdown.**

- `items`: each option becomes `{ label, value, description, detail, mark, disabled,
  selected: option.value === current, sectionBefore }`, where `sectionBefore` is the option's
  `group` when it differs from the option before (or it is first). Every row has `selected`
  defined, so every row is a radio and the menu keeps the check column.
- `trigger`: `labeled ? "<label>: <chosen label>" : <chosen label>`; with no chosen option,
  `placeholder ?? label`.
- `triggerLabel`: `accessibilityLabel ?? "<label>: <chosen label>"`, or `label` with no
  chosen option. It contains the visible text in every default case, so Dropdown applies it.
- `accessibilityLabel` (the menu's name): `label`.
- `onSelect(item, index)`: `options[index].value`; when it differs from the current value, set
  it (uncontrolled) and call `onValueChange`.
- `alignEnd`: `end`. `disabled`, `testID`, `style`: passed through.

**Default value.** Without `value` and `defaultValue`, the first option that is not disabled.
A controlled `value` that matches no option shows the placeholder and checks no row; the
component does not correct it (the app validates a saved id, section 1).

**Keyboard map** (Dropdown's, the hand-off's `menu` pattern,
`tools/v4/handoff/cv-kit.js:107`):

| Key | Where | Effect |
|---|---|---|
| Enter, Space | trigger | Opens; focus enters the first enabled row |
| ArrowUp, ArrowDown | menu | Move between rows |
| Home, End | menu | First, last row |
| Enter, Space | row | Chooses the row and closes |
| Escape | menu | Closes; focus returns to the trigger |
| Tab | menu | Closes and moves on |

The hand-off's `menu` row says ArrowDown also opens; the kit's Dropdown does not today. That is
a Dropdown gap, recorded in section 12, not a ModelSelector one.

**Focus.** Dropdown's: focus enters the first enabled row on mount (the chosen row when that
gap is closed, section 12), and returns to the trigger on close.

**Roles and names.** Trigger: `button`, `aria-haspopup="menu"`, `aria-expanded`, named
"Model: GPT-5". Menu: `menu` named by `label`. Rows: `radio` (`MENU_CHOICE` on the web) with
`aria-checked`, named by their label (with detail and description when present,
`src/atoms/dropdown/dropdown.shared.tsx:197`). Group headings are text. Marks are hidden.
Disabled rows report `aria-disabled`.

**Pointer and touch.** Dropdown's row hover on the web; native press feedback on iOS and the
ripple on Android. The trigger takes the platform touch target through `Button`.

**Phone.** The menu stays an anchored card under the trigger, as every Dropdown does on a phone
today (section 2). In the composer, near the bottom of the screen, Dropdown's placement opens
it above the trigger when there is no room below (`AnchoredOverlay`'s collision rule).

## 7. Motion

Nothing new animates. The trigger's chevron turn on the web, the menu's entrance and the row
feedback are Dropdown's and Button's, unchanged. Reduce Motion is honoured where they honour
it. No tuning-harness obligation.

## 8. Work breakdown

Follow `briefs/kit-conventions.md` section 14.2; the step numbers there are in brackets.

1. **Size baseline** (DECISIONS section 10). `bun run build` and `bun run check-size`; record
   the three whole-kit figures against `JS_MAX_GZIP` (`scripts/check-size.ts:153`) and the four
   named-import figures (`scripts/check-size.ts:381`).
2. **Dropdown extensions** [0]. In `src/atoms/dropdown/dropdown.shared.tsx`:
   - Add `mark?: ReactNode` to `DropdownItem` with the JSDoc of section 4.
   - In `MenuRow` (`:192-260`), keep the leading slot as it is for `icon` and the check, but
     when `item.mark` is set draw no `Icon` (the mark wins over `icon`) and, after the check or
     the check column's spacer, draw the hidden mark box of section 5. `MenuRow` already has a
     local `mark`, the skin's selected check (`:199`); name the new value `itemMark` or read
     `item.mark` directly so the two are not confused. On the web the check no
     longer replaces a mark; it still replaces an `icon` (`:238-244`, unchanged for icons).
   - Widen `triggerLabel`'s JSDoc (`:98-103`) to section 4's and pass it to the default
     trigger `Button` as `accessibilityLabel` when `triggerLabel` is set and
     `triggerLabel.toLowerCase().includes(trigger.toLowerCase())` (`:483-496`). The custom
     trigger keeps its use (`:471-472`).
   - `src/atoms/dropdown/dropdown.md`: add `### Item marks` as the last `###` under
     `## Variants`, after `### Inline specimen` (`:193`) and before `## Do & Don't` (`:209`): a
     single-choice menu whose rows carry `mark` nodes (`Avatar tiny` initials) beside the
     check. One sentence says the kit ships no logos. The page does not mention `triggerLabel`
     today, so its new rule reaches the docs through the regenerated props table (the JSDoc of
     section 4) only.
3. **Shell** [1]. Create `src/molecules/model-selector/model-selector.shared.tsx`: both types;
   `ModelSelectorParts { Dropdown: typeof WebDropdown }`; the pure helpers, exported for tests,
   `firstEnabled(options)`, `itemsOf(options, current)` (the row mapping with group headings)
   and `triggerText(options, current, label, labeled, placeholder)`; and
   `createModelSelector(parts)`. `useControllableState` from
   `../../style/use-controllable-state.js`. No `Platform.OS`, no styles import.
4. **Entries** [1]. Create `model-selector.tsx`, `model-selector.ios.tsx` and
   `model-selector.android.tsx`. Each is `export const ModelSelector =
   createModelSelector({ Dropdown });` with `Dropdown` imported from `../../atoms/dropdown/dropdown.js`,
   `../../atoms/dropdown/dropdown.ios.js` and `../../atoms/dropdown/dropdown.android.js`
   respectively, and exports both types. JSDoc summary on the web export.
5. **Barrel** [2]. Add `export * from "./model-selector/model-selector.js";` to
   `src/molecules/index.ts` in alphabetical place (after `./media-objects/media-objects.js`,
   `:15`).
6. **Docs page** [3]. Create `src/molecules/model-selector/model-selector.md` per
   `briefs/kit-conventions.md` section 10.1 and `.agents/skills/canvas-example-style`:
   - Intro: a small menu that chooses the model, or another setting such as effort, for the
     next message, and keeps the choice on its trigger.
   - `## Usage`: the first example of section 4, with `mark` as `Avatar tiny` initials and
     the docs-only `Stateful` holder (`docs/src/core/live-state.tsx:43`) in place of
     `useState`, which a fence cannot call.
   - `## Variants`: `### Effort` (the second example); `### Groups` (two providers);
     `### Descriptions and details` (a muted line and a trailing value per option);
     `### Disabled option` (the Usage options, whose Claude Haiku row is `disabled` with
     `detail: "Pro"`); `### Disabled control` (the Usage control with `disabled`);
     `### End aligned` (in a `Row end`);
     `### In the composer` (the third example in a `ChatComposer`).
   - `## Do & Don't`: `### Name the setting` (a `label` that names the setting against a
     trigger whose name is only the value); `### One component` (two `ModelSelector`s against a
     hand-built `Dropdown` with `selected` flags kept in sync by hand); `### Logos come from the
     app` (a `mark` node against an `icon` glyph standing in for a brand).
   - `## What the app owns`: the option list, persisting the choice and validating a saved id,
     sending the value with each message, enforcing allowed models on the server.
   - Provider names in examples: OpenAI and Anthropic only. No example names the other mobile
     platform or its vendor (design language rule 9).
   - A fence has no app variables: `### In the composer` holds the draft, the model and the
     effort in `Stateful` and writes the option lists out in place of `MODELS` and `EFFORTS`.
7. **Docs registration** [4]. Add `{ slug: "model-selector", name: "ModelSelector", category:
   "Molecules", stageAlign: "start" },` to `ENTRIES` in `docs/src/core/data/components.ts`
   directly after phase 20's `suggestions` row and before the `flow-editor` row (`:11`)
   (`stageAlign: "start"` leaves room under the trigger for the menu, as Chat's row does,
   `:14`); add `{ "slug": "model-selector", "label": "ModelSelector", "icon": "cpu" }` to the
   "Surfaces & data" group of `docs/src/data/nav.config.json` after the `suggestions` entry
   (`cpu`, `src/atoms/icon/icon.glyphs.ts:569`, through `docs/src/data/nav.ts:9`); add
   `ModelSelector` to the import and scope object of `docs/src/core/live-scope.ts` (as
   `Dropdown` at `:59` and `:231`).
8. **Repository component** [5]. In `tools/v4/repository-components.ts`:
   - In `REPOSITORY_COMPONENTS`, directly after the `suggestions` entry and before
     `"flow-editor"`, declare `"model-selector": { section: "Surfaces & data", after:
     "suggestions", props: "ModelSelectorProps", tier: "molecule", spec: { k:
     "label=Model;labeled?;defaultOpen?;end?;disabled?", an: ["Trigger", "Menu", "Section
     label", "Item"], kb: "menu" } },`. The options come from the Usage example
     (`docs/src/ui/detail/knobs.ts:77-82`). `kb: "menu"` is the hand-off's key, as Dropdown's
     own spec uses (`docs/src/core/data/detail-specs.ts:1450`), so no `REPOSITORY_KEYBOARD`
     row. No `w`: it hugs.
   - In the `c-conversation` entry of `REPOSITORY_CARDS`, append `"model-selector"` to `links`
     and `"ModelSelector"` to `groupNames`. The scene is a transcript with no composer, so the
     demo is left alone (DECISIONS section 9).
9. **Generators.** `bun run v4:specs`, then `bun tools/v4/derive-showcase.ts`, then `bun run
   docs:gen` [6].
10. **Platform references** [7]. Add beside the chat row of `PLATFORM-REFERENCES.md`: `|
    model-selector | Shared | Built | (none: iOS has no model picker; the injected Dropdown is
    the iOS pull-down menu, whose own row records it) | (none: Material 3 has no model picker;
    the injected Dropdown is the Material 3 menu, whose own row records it) |
    [model-selector (Web)](https://www.shadcn.io/ui/model-selector) (shadcn.io Model Selector:
    small menus in the composer that choose the model and the effort for the next message,
    each trigger showing its value) |`.
11. **Three-up** [8]. In `docs/src/core/platform-skins.ts` import `ModelSelector` from the two
    platform entries and add `ModelSelector: ModelSelectorIOS` and `ModelSelector:
    ModelSelectorAndroid` to the tables (`:132`, `:152`): each entry injects its platform's
    `Dropdown`, which diverges (`:135`, `:155`). Run `bun run --cwd docs check:skins`.
12. **Public API** [9]. In `tools/api/manifest.ts`: `ModelSelector: { kind: "component", docs:
    "components/model-selector" }`, `ModelSelectorOption` and `ModelSelectorProps` as `{ kind:
    "type", docs: "components/model-selector" }`, in the form of `Dropdown` (`:75-77`). Run
    `bun run check:api --write-snapshot`, then `bun run check:api`.
13. **Materials** [10]. Add to `tools/materials/manifest.ts`, in the inherited form of `:25`:
    `{"name": "ModelSelector", "tier": "molecules", "family": "model-selector", "docsRoute":
    "components/model-selector", "roles": ["inherited"], "target": "I the platform Dropdown
    owns the trigger's control treatment and the dense menu; provider marks are app content
    and stay sharp.", "unpaintedVariants": "No surface of its own; marks take no pane and no
    tint.", "verification": ["inherited-composition", "semantic-state", "open-surface"]}`. Run
    `bun run check:materials`.
14. **Interactions** [11]. Add `"model-selector"` to `inventory` in
    `tools/interactions/registry.ts` (`:3-5`) and an `evidence` row in the form of `:17`: `{
    id: "model-selector-choose", components: ["model-selector", "dropdown"], layer:
    "unit-web", file: "test/model-selector.test.tsx", test: "model selector chooses one option,
    keeps the chosen one and names its trigger with the setting" }`. In
    `e2e/support/state-recipes.ts`, beside `AVATAR_MENU_OPEN` (`:1934-1942`), add
    `MODEL_SELECTOR_OPEN: OpenSpec` that clicks and finds `scope.getByRole("button", { name:
    /^Model: / }).last()` with `role: "menu"`, `adds: 1`, `expands: true`; then the entry
    `"model-selector": { open: open("default", MODEL_SELECTOR_OPEN, ALL_ROWS, "a click on the
    model trigger, from the row"), focus: focus("default", byRole("menuitemradio", "GPT-5 mini"),
    { within: MODEL_SELECTOR_OPEN, keys: ["ArrowDown"] }), disabled: [disabled("disabledcontrol",
    byRole("button", /^Model: /)), disabled("disabledoption", byRole("menuitemradio", "Claude
    Haiku, Pro"), { within: MODEL_SELECTOR_OPEN })] }`. The `## Usage` example's key is
    `default`, the label the generator gives it (`tools/docgen/parse-md.ts:571`); the other two
    are the variant slugs of `### Disabled control` and `### Disabled option`. A web choice row's
    role is `menuitemradio` (`MENU_CHOICE_ROLES.web`, `src/style/menu-choice-role.ts:5`), and its
    name joins label, detail and description (`src/atoms/dropdown/dropdown.shared.tsx:197`),
    hence "Claude Haiku, Pro". The
    shell reads no `useHover`, so the hover list (`tools/audit/state-recipes.test.ts:152`) is
    unchanged. Run `bun run check:interactions`, then `bun test
    ./tools/audit/state-recipes.test.ts`.
15. **Audit plan row** [12]. Add to `tools/audit/plan-specifics.ts`, in the form of `dropdown`
    (`:196`): `{ slug: "model-selector", families: ["menus-overlays"], native: "DF / DF
    (neither platform ships a model picker; the platform Dropdown part stays)", specifics:
    ["single choice: picking the chosen option keeps it", "trigger shows the value and is named
    with the setting", "groups from data", "app-owned marks hidden and untinted", "32 px in the
    composer tools row"] }`. Add `"item marks never replaced by the check"` to the `dropdown`
    row's specifics.
16. **Axes** [13]. No first-match chain in `ModelSelector`. Dropdown's mark-over-icon choice is
    a branch of `MenuRow`'s leading-slot conditional, which renders elements, and a chain with
    JSX in a branch is not a resolver site (`tools/axes/resolver-sites.ts:9-15`), so nothing
    goes in the registry or `NOT_AXES`. Run `bun test ./test/axes.test.ts` and `bun run
    axes:record`.
17. **Design-rule registries** [14]. No radius, text style or `Pressable` of its own; no entry.
18. **Tests** [15]. Section 10.
19. **Generated references** [18]. `bun run agent-docs:gen`.
20. **Size** (DECISIONS section 10). `bun run build` and `bun run check-size`; report the
    deltas; raise `JS_MAX_GZIP` only if crossed. The named-import budgets do not move.
21. **Changeset** [19]. Create `.changeset/model-selector.md` with `"@nannier/canvas": minor`:
    "Add `ModelSelector`: a small single-choice menu for the model, effort or mode of the next
    message, grouped from data, with the value on its trigger and a trigger named with the
    setting. `Dropdown` items take a `mark` node for an app-owned logo, and `triggerLabel` now
    also names the default trigger when it contains the trigger's text. Minor justification: a
    new public component (ModelSelector) with its types (ModelSelectorProps,
    ModelSelectorOption), and a new Dropdown item option (`mark`), which the chat composer's
    tools row builds on."
22. **Verify** [20] with section 10, and end the report with Preview blocks for
    `components/model-selector` and `components/dropdown/itemmarks`.

## 9. Chat integration

`ModelSelector` is one of the three controls (`ModelSelector`, `ContextMeter`, `SpeechInput`)
that reach a conversation through the composer's `tools` slot and not through a `body` row
(phase 07, section 5, "What `tools` may hold", `plans/ai-chat/phases/07-prompt-input.md:473-481`; DECISIONS
section 4.6; `briefs/authoring-rules.md` section 3).

```tsx
<Chat
  messages={messages}
  value={draft}
  onChangeText={setDraft}
  onSend={() => send(draft, { model, effort })}
  streaming={streaming}
  onStop={stop}
  tools={
    <>
      <ModelSelector value={model} onValueChange={setModel} options={MODELS} disabled={streaming} />
      <ModelSelector label="Effort" labeled value={effort} onValueChange={setEffort} options={EFFORTS} disabled={streaming} />
    </>
  }
/>
```

How it meets the slot rule:

- 32 px on every platform (`Button small`, `src/atoms/button/button.styles.ts:262`, `:292`).
- No content pane: the trigger's own control-layer surface is what phase 07 allows.
- No text field of its own and no search.
- It names itself ("Model: GPT-5") through its label.
- `disabled` is passed by the app.

In the composer:

- The tools region packs its children from the leading edge on a row axis (phase 07, section
  12, item 9) and wraps them at narrow widths (phase 07's `tools` JSDoc), so two selectors sit side by side after the attach
  control with no wrapper of the app's. No second slot is needed.
- Tab order in the composer: remove buttons, editor, attach, each selector, send or stop (phase
  07's map).
- The composer does not disable the selectors; the app passes `disabled` while a reply streams.
- The value is read by the app when it sends; nothing in `ChatMessageData` changes.

Nothing in Chat changes in this phase.

## 10. Tests and verification

**Create `test/model-selector.test.tsx`** (web render with an `OverlayProvider`, `ThemeProvider
light solid` unless stated):

- "model selector chooses one option, keeps the chosen one and names its trigger with the
  setting": the trigger reads "GPT-5" and is named "Model: GPT-5"; opening and picking "GPT-5
  mini" calls `onValueChange("gpt-5-mini")` once and closes; reopening and picking the chosen
  row calls nothing; `accessibilityLabel` overrides the name.
- "model selector defaults to the first enabled option": a first disabled option is skipped;
  `defaultValue` wins; a controlled `value` matching none shows the placeholder and checks no
  row.
- "model selector draws group headings where the group changes": the headings and their order
  for interleaved and contiguous groups (`itemsOf`).
- "labeled writes the setting on the trigger": "Effort: Medium".
- "model selector rows are radios with one checked": `aria-checked` on exactly the chosen row.
- "a disabled option cannot be chosen and a disabled control never opens".
- "model selector opens from defaultOpen and reports open changes in both modes".
- "end aligns the menu's trailing edge": Dropdown receives `alignEnd`.

**Extend `test/dropdown-projects.test.tsx`** (Dropdown's behaviour file, its first test at `:11`):

- "a dropdown item mark is hidden, untinted and kept beside the check": the node renders, its
  box is `aria-hidden`, a checked row on the web shows both the check and the mark, `icon` is
  not drawn when `mark` is set.
- "triggerLabel names the default trigger only when it contains the trigger's text": "Model:
  GPT-5" over "GPT-5" names it; "Project" over "Actions" leaves the name "Actions"; a custom
  trigger still takes `triggerLabel` as before.

**Extend:**

- `test/skins-smoke.test.tsx`: `{ name: "ModelSelector", dir: "molecules/model-selector",
  file: "model-selector", props: { options: [{ value: "a", label: "Alpha" }, { value: "b",
  label: "Beta" }] } }`, in the form of `Dropdown`'s row (`:119`).
- `test/anatomy-parts-overlays.test.tsx` (where Dropdown's anatomy is pinned): a
  `ModelSelector open` case expecting Dropdown's parts with a group heading, `["Item", "Menu",
  "Section label", "Trigger"]`.
- `test/no-console-violations.test.tsx`: a `ModelSelector` with marks, so a nested
  interactive node in a row fails as a console error.

**Focused commands:**

```sh
bun test ./test/model-selector.test.tsx ./test/dropdown-projects.test.tsx ./test/avatar-menu.test.tsx ./test/keyboard-nav.test.tsx
bun test ./test/skins-smoke.test.tsx ./test/axes.test.ts ./test/anatomy-parts-overlays.test.tsx ./test/no-console-violations.test.tsx
bun test ./test/dense-overlays.test.tsx ./test/menu-look.test.tsx ./test/a11y-state.test.tsx
bun test ./test/design-rules-shells.test.ts ./test/design-rules-source.test.ts
bun test ./test/platform-references.test.ts ./test/native-roles.test.ts ./test/docs-platform-content.test.ts
bun test ./test/docs-showcase.test.ts ./test/detail-specs.test.ts ./test/detail-presentation.test.ts ./test/docs-library.test.ts
bun test ./tools/audit/state-recipes.test.ts ./tools/audit/checklists.test.ts ./tools/docgen/doc-structure.test.ts
bun run check:api && bun run check:materials && bun run check:interactions && bun run v4:specs:check
bun run check:docs-components
bun run --cwd docs check:skins && bun run --cwd docs check:nav
bun run typecheck && bun run --cwd docs typecheck
```

Once per phase: `bun run docs:gen:check`, `bun run agent-docs:gen:check`.

**By eye**, on `components/model-selector`, `components/model-selector/inthecomposer` (the
`### In the composer` variant), `components/dropdown/itemmarks` and the Dropdown detail page:

- Web, iOS and Android; light and dark; solid and glass; a desktop width and a phone width.
- The trigger at 32 px in the composer's tools row beside the attach control; the effort
  trigger's text; two selectors wrapping at phone width.
- The menu: group headings, the web check beside a mark, the accent ink on native, a disabled
  option, the menu opening above the trigger near the bottom of a phone screen.
- A screen reader on each platform: "Model: GPT-5, menu button", the menu's name, each radio's
  checked state, no mark announced. The Dropdown detail page's trigger still reads and is
  named "Actions".

## 11. Acceptance criteria

- [ ] `ModelSelector`, `ModelSelectorProps` and `ModelSelectorOption` are exported;
      `DropdownItem` gains `mark`; nothing else new is public.
- [ ] The API is section 4's: no string enum, `value` / `defaultValue` / `onValueChange`,
      `open` / `defaultOpen` / `onOpenChange`, `end`, `disabled`, `style` typed `LayoutStyle`.
- [ ] Exactly one option is chosen; picking the chosen option changes nothing; the default is
      the first enabled option.
- [ ] The trigger shows the chosen label (with the setting under `labeled`) and is named
      "<label>: <option label>"; the menu is named by `label`.
- [ ] Group headings appear where the group changes.
- [ ] Marks are hidden from assistive technology, untinted, and never replaced by the web check.
- [ ] `triggerLabel` names a default trigger only when it contains the visible text; every
      existing Dropdown, AvatarMenu and the Dropdown detail page keep their names.
- [ ] The control is 32 px and sits in the composer's `tools` row with no wrapper.
- [ ] `ModelSelector` injects the platform Dropdown and is registered in both three-up tables;
      `check:skins` passes.
- [ ] Solid and glass are Dropdown's; the component paints nothing of its own.
- [ ] The docs page exists at `components/model-selector`, filed after `suggestions`, linked
      from `c-conversation`; the Dropdown page has its `Item marks` variant; no example names a
      vendor of the other mobile platform.
- [ ] Every registry of section 8 has its entry and every focused command of section 10 passes.

## 12. Risks and open questions

1. **No typeahead.** shadcn.io moves to the next item by a typed letter. No kit menu does
   (`src/style/use-row-focus.ts` has no letter handling), while
   `tools/audit/plan-specifics.ts:196` claims it for Dropdown. Recommended: leave it out here
   and add letter navigation to `useRowFocus` in its own change, for every kit menu at once,
   correcting the audit row then. Reason: one menu with typeahead and the rest without is
   inconsistent, and the change belongs to the shared hook.
2. **ArrowDown and ArrowUp on the trigger.** The hand-off's `menu` keyboard table and shadcn.io
   both open a menu with ArrowDown (and ArrowUp on the last item); Dropdown's trigger opens on
   Enter and Space only. Recommended: a Dropdown change for every menu, not a ModelSelector
   special case, in the same change as item 1.
3. **Focus enters the first row, not the chosen one.** In a single-choice menu the APG pattern
   focuses the checked item. Dropdown enters at the first enabled row
   (`src/atoms/dropdown/dropdown.shared.tsx:305-309`). Recommended: a Dropdown change, entering
   at the `selected: true` row when one exists, in the same change as items 1 and 2. Not in
   this phase, to keep Dropdown's behaviour unchanged for its other users here.
4. **No group role.** shadcn.io's provider labels name `group` wrappers; Dropdown's heading is a
   text row before an item (`:383-387`). Recommended: accept; the headings are read in order.
   A grouped menu structure would change Dropdown's roving focus and every menu's tree.
5. **No search.** AI Elements' model selector had a search field; shadcn.io's pattern has none
   and points long lists to a searchable combobox. Recommended: no search in this phase. When
   an app needs dozens of models, extend Dropdown with a search row (Command's search row
   metrics, `src/organisms/command/command.styles.ts:213-223`) in its own phase, so every menu
   can take it.
6. **The muted "Effort" word.** shadcn.io draws the setting's word in a muted ink on the
   trigger. A `Button` label is one ink. Recommended: `labeled` writes "Effort: Medium" in the
   label's ink. Reason: a two-ink label needs a Button text slot for one control; the colon
   keeps the two words apart.
7. **Widening `triggerLabel`.** The prop's JSDoc says the default trigger ignores it. No kit
   or docs caller passes it with a default trigger, except the Dropdown detail stage's hand-off
   knob (`docs/src/core/data/detail-specs.ts:1440`), which the containment rule leaves as it
   is. Recommended: widen it with that rule. The alternative, a second name prop, adds a word
   for the same thing.
8. **The mark's size.** The web's menu icon box is 15 px (`src/style/menu-look.ts:57`), too
   small for a logo or the 20 px `Avatar tiny` disc. Recommended: a 20 px mark box on every
   platform, the native menus' icon box and the kit's smallest identity disc. On the web a row
   with a mark is then 5 px wider at its start than a row with a glyph; a menu mixes the two
   rarely. Check it by eye on the web row height (36 holds a 20 box).
9. **Effort is a second instance, not a prop.** shadcn.io draws two menus. Recommended: two
   `ModelSelector`s. Reason: an `efforts` prop would make one component own two values and two
   menus.
10. **Not verified:** that the anatomy fixture renders the menu's parts for an open
    `ModelSelector` without a hosted overlay; that the composer's
    tools region lays out two `ModelSelector`s on one line at desktop width (phase 07 states
    it, its tests will show it).
11. **A dependency DECISIONS does not list.** DECISIONS section 2 gives this phase none. Depends
    on names 07 because the page's `### In the composer` docs example and section 9 place the
    control in the composer's `tools` slot, which that phase adds; the component source
    imports nothing from it. Recommended: add 07 to this phase's dependency cell in DECISIONS
    section 2.
