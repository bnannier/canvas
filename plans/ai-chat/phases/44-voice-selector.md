# Phase 44: Voice Selector → `VoiceSelector`

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/voice-selector |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/voice-selector.md` |
| Kind | New kit component |
| Canvas exports | `VoiceSelector`, types `VoiceSelectorProps`, `VoiceSelectorVoice`. Changed: `CommandItem` gains `id`, `checked` and `trailing`; `PopoverProps` gains `dense`. Kit-internal, not public: `src/organisms/voice-selector/voice-selector.logic.ts` (`voiceMatches`, `voiceDetail`, `voiceGroups`, `previewName`, `triggerName`) |
| Tier and directory | organism, `src/organisms/voice-selector/` |
| Docs page | `components/voice-selector`, new |
| Depends on | none |
| Unblocks | 46 (`MicSelector` is built on the same `Popover dense` plus embedded `Command` with `checked` rows that this phase adds) |
| Size | L: a new organism composed from three injected platform parts, two backward-compatible extensions of existing components (`Command` rows gain a check and a trailing control, `Popover` gains the dense layer), an app-owned preview contract, and the full docs and registry filing |
| New capability needed | none: the kit plays nothing. The app plays each voice's sample and reports it through `previewing` and `previewPending`; `onPreview` asks it to start or stop (DECISIONS section 10 and section 12, item 3) |

## 1. What the shadcn component does

A searchable list of text-to-speech voices in an overlay, used to pick the voice an assistant speaks with. Each row names a voice, can show its gender, accent and age, and can carry a button that plays a short sample. The component plays no audio: the app supplies playback. For three or four voices the page recommends a plain select instead.

Parts: a root that holds the open and value state; a trigger the app supplies; a dialog panel with a screen-reader title and description; a search field; a list; an empty message; groups with headings; items with a value and extra search keywords; a shortcut hint; separators; gender, accent and age attributes with a bullet between them; a name and a description; a per-row preview button; a context hook.

States: closed or open (controlled or not); the picked voice (a check on its row, `aria-current`); the list filtered by the search text, with an empty message when nothing matches; the highlighted row; per row preview idle (play glyph), loading (spinner, presses ignored, focus kept) or playing (pause glyph).

Behaviour rules:

- The trigger opens a modal dialog with focus in the search field; closing returns focus to where it was. Owner: the component.
- Typing filters the rows by each item's value and keywords. Owner: the component.
- Arrow keys move a highlight while focus stays in the field; Enter picks the highlighted voice, reports its value through `onValueChange`, and closes. Owner: the component, reporting to the app.
- The value is the voice id, not its label; the app sends it to its speech service. Owner: the app.
- The preview button calls `onPlay` only. It never picks the row, by press, Enter or Space. Owner: the app plays and stops the sample.
- The playing and loading state of each preview is the app's; the demo keeps one playing id. Owner: the app.
- Closing the dialog stops the sample, in the demo's app code. Owner: the app.
- Escape, an outside press or a pick closes the dialog and reports through `onOpenChange`; the open state can be controlled so any external button opens it. Owner: the component, reporting to the app.
- The shortcut hint is text only; the app writes any key listener (the demo picks with Alt+1 to Alt+4). Owner: the app.
- Samples should be generated once per voice and cached, not generated on each press. Owner: the app.
- Gender is drawn as a symbol and read as its word; an unknown gender shows a small circle. Accent is drawn as a flag emoji for 35 known accents and read as its name; an unknown accent shows its name as text. Owner: the component.
- The dialog can be opted into sticking to the bottom edge on mobile; a close button is off by default. Owner: the app's choice.

Keyboard and accessibility: a modal dialog titled "Voice Selector" for screen readers, with a description; the search field named by its placeholder; the list a listbox; the picked voice `aria-current`; the preview button named "Play {label}" or "Pause {label}" and reachable by Tab. Keys: ArrowDown and ArrowUp (stop at the ends), Alt+ArrowDown and Alt+ArrowUp (next or previous group), Ctrl+N or Ctrl+J and Ctrl+P or Ctrl+K, Home, End, Enter (pick in the field; play or pause on the button), Space (play or pause on the button), Tab (to the play buttons), Escape (close).

Data: a voice `{ value, label, description, gender, accent }`, search keywords as strings, six gender words, 35 accent names.

Unverified:

- The Group and Item props `heading`, `value` and `keywords` are inferred from the usage example, not the API tables.
- The shortcut and age parts have no documented props; the age text format is shown only in the demo.

## 2. What Canvas has today

- **`Command`** is the searchable list. `CommandItem` has `label`, `description`, `icon` and `shortcut` (`src/organisms/command/command.shared.tsx:52-62`); `CommandGroup` has `heading` and `items` (`src/organisms/command/command.shared.tsx:64-69`). `CommandProps` (`src/organisms/command/command.shared.tsx:71-127`) has a controlled or uncontrolled `query`, `filtered` for rows the owner already filtered (`:89`), `embedded` "for composition inside a Dialog or Drawer" (`:91`), `autoFocus` that waits for the containing overlay to capture its opener (`:93`, implemented at `src/organisms/command/command.shared.tsx:251-256`), `emptyMessage`, controlled `open` and `onSelect(item, index)`. It filters by label substring only (`src/organisms/command/command.shared.tsx:206-212`). The search field drives the highlight with ArrowUp and ArrowDown, clamped, and Enter selects and closes; modified arrows are left to the field (`src/organisms/command/command.shared.tsx:257-301`). Rows are `Pressable` with `role="option"`, `aria-selected` equal to the highlight, and a name of "label. description" (`src/organisms/command/command.shared.tsx:374-406`). There is no chosen mark, no item identity, and nothing beside a row. The embedded form is a plain filling view (`src/organisms/command/command.shared.tsx:435-436`). Web rows are 38 tall with a 15 px glyph, iOS 44, Android 48 with a ripple (`src/organisms/command/command.styles.ts:226-266`, `:271-277`); the results scroll at 340 (`src/organisms/command/command.styles.ts:102`). Tests pin the filter, the highlight, externally filtered rows and focus capture inside a Dialog or Drawer (`test/command.test.tsx:26`, `:157`, `:189`).
- **`Popover`** is the overlay. It anchors to an existing trigger with `anchorRef` (`src/atoms/popover/popover.shared.tsx:106`), takes `accessibilityLabel`, `compact`, `panelWidth`, `maxHeight`, controlled `open` and `onOpenChange` (`src/atoms/popover/popover.shared.tsx:104-150`), and becomes a modal sheet at the phone form factor unless `anchored` is set (`src/atoms/popover/popover.shared.tsx:280-281`). The panel is `role="dialog"`, `aria-modal` when it is a sheet (`src/atoms/popover/popover.shared.tsx:54`). Focus moves into the panel on open and back on close (`src/atoms/popover/popover.shared.tsx:193`, `src/style/use-dialog-focus.ts:203`). Its card is on the functional layer (`src/atoms/popover/popover.shared.tsx:172`), and `test/dense-overlays.test.tsx:316` pins that. `AnchoredOverlay` already offers the dense layer to option lists (`src/style/anchored-overlay.tsx:230`), which `Dropdown` passes (`src/atoms/dropdown/dropdown.shared.tsx:411`). Popover has no `dense`.
- **`Dialog`** has no phone sheet (`src/organisms/dialog/dialog.shared.tsx:44-147`); `useOverlaySheet` is read only by Popover (`src/atoms/popover/popover.shared.tsx:37`).
- **`Select`** is the control for a short list: options with `value`, `label` and a `leading` glyph whose JSDoc names a flag emoji for a country list (`src/atoms/select/select.shared.tsx:50-59`). Its trigger name joins the purpose and the chosen label with a comma (`src/atoms/select/select.shared.tsx:361`). It has no search.
- **`PhoneInput`** draws flags from regional-indicator symbols (`src/molecules/phone-input/phone-input.shared.tsx:39`), on the claim that every platform's emoji font renders them (`src/molecules/phone-input/countries.ts:16-20`).
- **`Button`** has `outline`, `ghost`, the sizes, `compactIcon`, `circle`, `iconLeft`, `iconRight`, `loading`, `expanded` and `haspopup` (`src/atoms/button/button.shared.tsx:37-39`, `:124-143`, `:179`, `:194-200`). A loading button is busy and disabled (`src/atoms/button/button.shared.tsx:336`, `:342`).
- Glyphs: `check` (`src/atoms/icon/icon.glyphs.ts:357`), `chevronsUpDown` (`src/atoms/icon/icon.glyphs.ts:377`), `pause` (`src/atoms/icon/icon.glyphs.ts:1350`), `play` (`src/atoms/icon/icon.glyphs.ts:1405`), `volume2` (`src/atoms/icon/icon.glyphs.ts:2023`). No glyph is missing.
- Hooks: `useControllableState` (`src/style/use-controllable-state.ts:31`), `usePointerCoarse` (`src/style/pointer.ts:38`), `useMeasuredWidth` (`src/style/container.ts:65`), `useAnatomyPart` and `AnatomyScope` (`src/style/anatomy.tsx:90`, `:99`).

Missing: a voice data type, matching across attributes and keywords, a chosen mark on a Command row, a control beside a Command row, the dense layer on a Popover card, and the trigger that names the chosen voice.

## 3. Conversion decisions

| shadcn.io | Canvas |
|---|---|
| `VoiceSelector` root (Command in a Base UI Dialog) | `VoiceSelector`, one component: its own trigger `Button`, a `Popover` anchored to it with `anchorRef`, an embedded `Command` inside |
| `open`, `defaultOpen`, `onOpenChange` | same names, through `useControllableState` |
| `value`, `defaultValue`, `onValueChange` | same names; `onValueChange(value)` |
| `modal` (`true` or `"trap-focus"`) | dropped: the anchored card is non-modal and the phone sheet is modal, the Popover's rule (section 12, item 1) |
| `disablePointerDismissal` | dropped: an outside press always closes, as every kit popover does |
| `actionsRef`, `onOpenChangeComplete`, `handle`, `triggerId`, `defaultTriggerId` | dropped: Base UI plumbing; a controlled `open` covers an external opener |
| `children` (render function or nodes) | dropped: the component draws its rows from `voices` (DECISIONS section 3, rule 1) |
| `VoiceSelectorTrigger` with `render` | the built-in trigger: `Button outline` naming the chosen voice, `chevronsUpDown` trailing; `small`, `large`, `block`, `disabled` pass through |
| `nativeButton` | dropped: render concern |
| `VoiceSelectorContent` `title` "Voice Selector" | `accessibilityLabel` names the panel and the trigger's purpose, default "Voice" |
| `description` "Search for a voice and pick one." | dropped: the search field's name "Search voices" says the same; the panel has no visible text to describe |
| `size` (sm to 6xl, fullscreen) | dropped: the card is 448 wide (`md`), clamped by the overlay outlet; a phone gets the sheet |
| `bottomStickOnMobile` | always: Popover's phone sheet (`src/atoms/popover/popover.shared.tsx:280-281`) |
| `showCloseButton` | dropped: Escape, an outside press, the phone sheet's own dismissal and native back close it (section 12, item 8) |
| `positionerClassName`, `className`, `asChild`, `render`, the trigger's `id` and `payload` | dropped: DOM and Base UI plumbing |
| `VoiceSelectorInput` (named by placeholder) | Command's search field; `searchPlaceholder` (default "Search voices") is its text and its name |
| `VoiceSelectorList` | Command's results list, `role="listbox"` |
| `VoiceSelectorEmpty` | `emptyMessage`, default "No voices found" |
| `VoiceSelectorGroup` `heading` | `VoiceSelectorVoice.group`; groups keep the order of their first voice |
| `VoiceSelectorSeparator` | dropped: Command separates groups by their headings |
| `VoiceSelectorItem` `value` | `VoiceSelectorVoice.value` |
| `keywords` | `VoiceSelectorVoice.keywords`, searched, never shown |
| Item `data-checked`, `aria-current` | `CommandItem.checked` (new): a trailing `check` and `checked` in the row's accessibility state (section 12, item 5) |
| `VoiceSelectorShortcut` | `VoiceSelectorVoice.shortcut`, drawn as Command's shortcut text; the app owns the listener |
| `VoiceSelectorName` | `VoiceSelectorVoice.label`, the row's title and the trigger's text |
| `VoiceSelectorDescription` | `VoiceSelectorVoice.description`, last in the row's detail line |
| `VoiceSelectorAttributes`, `VoiceSelectorBullet` | `voiceDetail(voice)`: gender, accent, age and description joined with " · " as the row's one muted line |
| `VoiceSelectorGender` (symbol, read as word; six values) | `gender?: string`, shown and read as the app's word; no symbol (section 12, item 3) |
| `VoiceSelectorAccent` (flag emoji, 35 accents) | `accent?: string`, shown and read as the app's word; no flag (section 12, item 2) |
| Accent `children` replacing the drawing and the hidden name; an unknown gender's small circle | dropped: the attribute is the app's text, so there is no drawing to replace and no symbol for an unknown value |
| `VoiceSelectorAge` | `age?: string`, shown as given |
| `VoiceSelectorPreview` `onPlay` | `onPreview(value)` to start a voice's sample, `onPreview(null)` to stop; preview buttons render only when `onPreview` is passed |
| `playing` | `previewing`: the value of the voice whose sample plays |
| `loading` | `previewPending`: the `previewing` voice is still loading; its button shows `loading` |
| `label` ("Play Alloy") | the voice's `label`: "Play Alloy", "Pause Alloy" |
| `size`, `variant`, `pill`, `clickEffect`, `isLoading`, `focusableWhenDisabled` | dropped: the preview is always `Button ghost compactIcon circle` |
| Preview never picks the row | `CommandItem.trailing` (new): the button sits beside the option, not inside it, so its press, Enter and Space never reach the row |
| Closing stops the sample (demo code) | the component: closing with `previewing` set calls `onPreview(null)` once |
| `useVoiceSelector` | dropped: there are no parts to share context with |
| Search by value and keywords | `voiceMatches(voice, query)`: label, value, gender, accent, age, description and keywords, case-insensitive substring; the rows reach Command with `filtered` |
| Arrows, Enter, Escape | Command's search keys (`src/organisms/command/command.shared.tsx:257-301`) and the Popover's escape layer |
| Alt+arrows, Ctrl+N/J/P/K, Home, End | dropped: Command has none of them, and Home and End move the caret in a text field (section 12, item 4) |
| Focus returns on close | `usePopoverFocus` restores the opener (`src/style/use-dialog-focus.ts:203`) |
| Modal focus trap, scroll lock, portal (browser-only) | the overlay host's portal and, on a phone, the sheet's modal hold (`src/atoms/popover/popover.shared.tsx:28-55`) |
| Emoji flag rendering differences (browser-only) | gone with the flags |
| `speechSynthesis` preview demo (browser-only) | dropped: the docs example sets `previewing` on a timer and plays nothing (section 8, step 10) |
| Hover and focus styling (browser-only) | Command rows' highlight on hover (`src/organisms/command/command.shared.tsx:393`) and the kit Button's own states |
| Store the value, not the label; generate each sample once and cache it (advice) | the app's: the page's "Wiring a speech service" section (section 8, step 9) and the `value` JSDoc |
| Composed from Command, Dialog, Button | `Command`, `Popover` (in Dialog's place) and the kit `Button` for the trigger and the previews, each an injected part |
| Dependency: Base UI Dialog | `Popover` |
| Dependency: Command | `Command` |
| Dependency: HTML audio element, AI SDK `generateSpeech` | the app's; the page shows the contract, and an app may use `AudioPlayer` (phase 43) or its own player |
| Dependency: emoji flags | dropped |
| "Use a Select for three or four voices" | the page's Do and Don't, and the component's JSDoc (section 12, item 6) |

**Exports.** One component, `VoiceSelector`, and its data type `VoiceSelectorVoice`, per DECISIONS section 2. shadcn.io's eleven visual parts become fields of one voice object, because every part draws a field of the same row and the kit composes text through props.

**Built on Popover and Command.** The task is a searchable list in an overlay that becomes a sheet on a phone. `Popover` is the only kit overlay with a phone sheet (`src/atoms/popover/popover.shared.tsx:280-281`); reading the form factor in a component to switch between `Dialog` and `Drawer` is reserved for window chrome (CLAUDE.md, the responsiveness system). `Command` already is the searchable listbox with an active descendant, and `embedded` is its composition mode (`src/organisms/command/command.shared.tsx:91`).

**State owners.** The component owns the open state, the search text and the highlight; the app may control `open` and `value`. The app owns the voices, the preview playback and its state (`previewing`, `previewPending`), and any shortcut listener.

## 4. Canvas API

```ts
import type { LayoutStyle } from "../../style/sizing.js";

/** One text-to-speech voice. Plain data the app owns. */
export interface VoiceSelectorVoice {
  /** The voice id: what `value` holds, what `onValueChange` reports, and what the app sends to its speech service. */
  value: string;
  /** The voice's name, the row's title and the trigger's text. */
  label: string;
  /** One line about the voice ("Warm and steady"), last in the row's detail line. */
  description?: string;
  /** Gender in the app's words ("Female"), shown, read and searched as text. */
  gender?: string;
  /** Accent in the app's words ("British"), shown, read and searched as text. No flag is drawn. */
  accent?: string;
  /** Age in the app's words ("Middle-aged"), shown as given. */
  age?: string;
  /** Extra search terms that are never shown ("uk", "narrator"). */
  keywords?: readonly string[];
  /** Heading of the group the voice is listed under. Groups keep the order of their first voice. */
  group?: string;
  /** A key hint at the row's end ("Alt+1"). Text only: the app owns any key listener. */
  shortcut?: string;
}

/**
 * A searchable list of text-to-speech voices behind a trigger that names the chosen one.
 * The card is anchored to the trigger and becomes a sheet on a phone. Each row can carry a
 * preview button; the kit plays nothing, the app plays the sample and reports it.
 * For three or four voices use a `Select`.
 */
export interface VoiceSelectorProps {
  /** The voices, in display order. */
  voices: readonly VoiceSelectorVoice[];
  /** The chosen voice's `value` (CONTROLLED). A value matching no voice shows the placeholder and is kept. */
  value?: string;
  /** Initial voice for uncontrolled use. */
  defaultValue?: string;
  /** Called with the picked voice's `value`. Picking the chosen voice again closes without a call. */
  onValueChange?: (value: string) => void;
  /** Whether the list is open (CONTROLLED). */
  open?: boolean;
  /** Initial open state for uncontrolled use. */
  defaultOpen?: boolean;
  /** Called when the list opens or closes: the trigger, a pick, Escape, an outside press, the sheet's dismissal. */
  onOpenChange?: (open: boolean) => void;
  /** The `value` of the voice whose sample the app is playing or loading; null or omitted when none. */
  previewing?: string | null;
  /** The `previewing` voice's sample is still loading: its button shows the loading state and ignores presses. */
  previewPending?: boolean;
  /**
   * Asks the app to play a voice's sample (`value`) or to stop (`null`). Called when a preview
   * button is pressed (null when it is the playing voice's) and with null when the list closes
   * while a sample plays. Omit to show no preview buttons.
   */
  onPreview?: (value: string | null) => void;
  /** Trigger text when no voice is chosen. Default "Select a voice". */
  placeholder?: string;
  /** Search field prompt and name. Default "Search voices". */
  searchPlaceholder?: string;
  /** Shown when the search matches nothing. Default "No voices found". */
  emptyMessage?: string;
  /** The choice's purpose: names the panel and leads the trigger's name ("Voice, Alloy"). Default "Voice". */
  accessibilityLabel?: string;
  /** Dims the trigger and blocks opening. */
  disabled?: boolean;
  /** The small trigger (32). Size precedence: `small` > `large`; pass neither for the medium control. */
  small?: boolean;
  /** The large trigger (48). Loses to `small`. */
  large?: boolean;
  /** The trigger fills its parent instead of hugging its text. */
  block?: boolean;
  /** E2E hook forwarded to the trigger; the embedded Command takes `${testID}-panel`, so its list is `${testID}-panel-results`. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width. */
  style?: LayoutStyle;
}

export declare const VoiceSelector: (props: VoiceSelectorProps) => React.ReactElement;
```

The `Command` extension, backward compatible (rows without the new fields render byte for byte as today):

```ts
export interface CommandItem {
  label: string;
  description?: string;
  icon?: IconName;
  shortcut?: string;
  /** Stable identity across filtering: the row's React key, typed as the kit's other row ids. Rows without one keep their position key. */
  id?: string | number;
  /** The row is the chosen one: a trailing check in the row's glyph ink, and `checked` for assistive tech. */
  checked?: boolean;
  /**
   * A control beside the row, outside its option (a preview button). It takes its own focus
   * and press and never selects the row.
   */
  trailing?: ReactNode;
}
```

The `Popover` extension:

```ts
export interface PopoverProps {
  // ...existing props
  /**
   * Paint the floating card on the dense layer, for a card whose content is an option list.
   * It selects the material layer, not a density step, and changes no spacing. In solid
   * mode it changes nothing.
   */
  dense?: boolean;
}
```

**Axes.** Size: `small` > `large`, resolved by an exported `sizeOf(p)` first-match chain and passed to the trigger `Button`. No intent, density or status axis: the trigger is always `outline`, and the panel has one look. `block` and `disabled` are state booleans.

**Controlled and uncontrolled.** `value` with `defaultValue`, and `open` with `defaultOpen`, through `useControllableState`; each reports in both modes.

**Sizing.** HUG: the trigger is a `Button`, which hugs its label (`useHugStyle` through the Button); `block` makes it FILL. No measure axis: a voice name is short, and a capped trigger would truncate it.

Usage, the first example on the page:

```tsx
<VoiceSelector
  voices={[
    { value: "alloy", label: "Alloy", gender: "Neutral", accent: "American", description: "Balanced and clear" },
    { value: "fable", label: "Fable", gender: "Male", accent: "British", age: "Young", keywords: ["uk", "storyteller"] },
    { value: "nova", label: "Nova", gender: "Female", accent: "American", description: "Bright and quick" },
    { value: "shimmer", label: "Shimmer", gender: "Female", accent: "Australian", age: "Middle-aged" },
  ]}
  defaultValue="alloy"
/>
```

With app-owned previews:

```tsx
<VoiceSelector voices={voices} value={voice} onValueChange={setVoice}
  previewing={playing} previewPending={loading} onPreview={setPlaying} />
```

## 5. Anatomy and look

Anatomy parts, in the order a docs `AnatomyProvider` numbers them: **Trigger**, **Panel**, **Preview**. The shell registers each with `useAnatomyPart` on a node it owns: the trigger's wrapper, the wrapper around the embedded Command (Panel), and an `AnatomyPart` around the first row's `trailing` node (Preview). Command's own parts (Search field, Item, Active item, `src/organisms/command/command.shared.tsx:191-194`) register nothing inside VoiceSelector's `AnatomyScope`, as every composed part does (`src/style/anatomy.tsx:99`); the page's prose names the search field, the rows and the check.

| Piece | Metric | Source |
|---|---|---|
| Trigger | `Button outline`: 40 tall, 32 `small`, 48 `large` (iOS 50, 32, 58); label 14, 13, 16; `chevronsUpDown` 16 through `iconRight` in the label's ink, the size Select's iOS disclosure draws it | `src/atoms/button/button.styles.ts:261-265`, `:291-295`; `src/atoms/select/select.styles.ts:288`; glyph `src/atoms/icon/icon.glyphs.ts:377` |
| Panel card | Popover `compact`: the menu panel, `menu` corner, 1 px outside hairline, `card` fill, 4 inset, shadow `md` | `src/style/menu-look.ts:29-40`, `src/atoms/popover/popover.shared.tsx:204-206` |
| Panel width | `panelWidth` 448 (`md`), clamped inside the overlay outlet | `src/style/tokens.ts:978`, `src/atoms/popover/popover.shared.tsx:117-118` |
| Search field | Command's search row: 48 tall, 16 in, 10 gap, 17 px `search` glyph, 15/19 prompt, hairline turning `ring` on focus | `src/organisms/command/command.styles.ts:213-223` |
| List | Command's results, scrolling past 340 | `src/organisms/command/command.styles.ts:102` |
| Voice row | Command's row: 38 web, 44 iOS, 48 Android (48 with the ripple); label 14/18 in `foreground`; detail line 12/16 in the muted ink; active row `primary-soft` | `src/organisms/command/command.styles.ts:229-250`, `:263`, `:275-276`, `:107-109` |
| Shortcut | Command's 11/14 mono text | `src/organisms/command/command.styles.ts:242` |
| Check | `check` at Command's 15 px glyph size in its glyph ink (`iconColor`), after the shortcut | `src/organisms/command/command.styles.ts:238-239`; glyph `src/atoms/icon/icon.glyphs.ts:357` |
| Preview | `Button ghost compactIcon circle` (28) with `play` or `pause` at 15, the glyph size of the kit's own compact icon button; after the option, at the row's own gap (10) and inset (10) from the row's end | `src/atoms/button/button.shared.tsx:133`, `:143`; `src/atoms/button/button.styles.ts:300`; `src/atoms/button/button.md:122`; `src/organisms/command/command.styles.ts:229-236` |

**Hand-off.** The hand-off draws no voice selector. It is composed from the hand-off's own `popover` (`compact`) and `command` definitions (`tools/v4/handoff/cv-kit-overlays.js:31`, `tools/v4/handoff/cv-kit-overlays.js:42`), and the parity tooling records it as a repository component (`tools/v4/repository-components.ts:42-50`).

**Skin per platform.** Neither iOS nor Material 3 ships a voice picker, so the component is the web look everywhere (design-language rule 4), drawn from injected parts: the iOS and Android entries pass their `Button`, `Popover` and `Command`, whose skins differ per platform (`src/organisms/command/command.styles.ts:259-277`; Popover's platform builds are registered as divergent at `docs/src/core/platform-skins.ts:34-35`). There is no `voice-selector.styles.ts`: everything painted belongs to a part. The row metrics above are Command's per-platform rows.

**Solid and glass.** The trigger is a control: web outline buttons stay bare (CLAUDE.md, the control layer); the native Button takes its own material. The card is a floating surface on the **dense** layer (`Popover dense`, step 2), because it is an option list (CLAUDE.md, the dense layer). Inner fills are Command's own (`rowAccent`), and the preview is a ghost button with no pane. Under Reduce Transparency or Increase Contrast the card falls back to its opaque `card` fill. In solid mode `dense` changes nothing.

**Phone.** At the phone form factor the card is Popover's sheet (`src/atoms/popover/popover.styles.tsx:164-173`), with the Command filling it.

## 6. Behaviour

**State machine.** Closed, open; inside open, the search text, the highlight and the preview state. A press on the trigger (Enter or Space on the web) opens; a pick, Escape, an outside press, the sheet's dismissal or native back closes; each change reports through `onOpenChange`. `disabled` keeps it closed and the trigger out of the tab order.

**Opening.** The shell passes the open state to `Popover` (`open`, `onOpenChange`, `anchorRef` to the trigger's wrapper, `compact`, `dense`, `panelWidth={448}`, `accessibilityLabel`) and renders inside it `Command embedded open` with `filtered`, the controlled `query`, the groups from `voiceGroups`, `placeholder` and `accessibilityLabel` from `searchPlaceholder`, `emptyMessage`, and `autoFocus` when the primary pointer is fine (`usePointerCoarse`, `src/style/pointer.ts:38`). `open` is passed to the Command as `true` so its own close after a select (`src/organisms/command/command.shared.tsx:291-295`) never hides it; the shell closes the Popover itself. On a coarse pointer the search field is not focused, so a phone's soft keyboard does not cover the sheet; the Popover's focus lands on the panel.

**Search.** The shell keeps the query and passes `voiceGroups(voices, query, value, preview)` with `filtered`: a voice matches when the trimmed, lower-cased query is a substring of its `label`, `value`, `gender`, `accent`, `age`, `description` or any keyword (`voiceMatches`). Groups with no match drop out. The highlight resets to the first match on each keystroke (Command's rule, `test/command.test.tsx:64`). The query clears when the panel closes.

**Picking.** Enter on the highlighted row or a press on a row calls `onValueChange(voice.value)` unless it is already the value, sets the value in uncontrolled use, closes, and focus returns to the trigger (`usePopoverFocus`, `src/style/use-dialog-focus.ts:203`). The chosen row carries `checked`.

**Preview.** With `onPreview`, each row's `trailing` is the preview button. Its name is `previewName(voice, playing)`: "Play {label}" or "Pause {label}". The voice equal to `previewing` shows `pause`; with `previewPending` its button is `loading` (busy, presses ignored). A press calls `onPreview(voice.value)`, or `onPreview(null)` on the playing voice's button. Closing the panel while `previewing` is set calls `onPreview(null)` once. The component never plays, never holds a playing state of its own, and never stops a sample by itself otherwise; a `previewing` value naming no voice shows no playing row.

**Live data.** `voices` may change while open: the rows re-render and the highlight clamps (`src/organisms/command/command.shared.tsx:225`). A `value` that names no voice shows the placeholder on the trigger and keeps the value; nothing is reported.

**Keyboard map (web).**

| Keys | Where | Effect |
|---|---|---|
| Enter, Space | trigger | Opens the list, focus in the search field |
| Type | search field | Filters the voices |
| ↓, ↑ | search field | Moves the highlight, stopping at the ends |
| Enter | search field | Picks the highlighted voice and closes |
| Tab, Shift+Tab | panel | Through the search field, then each row and its preview button in order |
| Enter, Space | a row | Picks the voice and closes |
| Enter, Space | a preview button | Plays or pauses that voice's sample; never picks |
| Escape | panel | Closes; focus returns to the trigger; a playing sample is stopped through `onPreview(null)` |

Native has no key handling beyond the platform's: rows and preview buttons are buttons for VoiceOver and TalkBack, and the sheet's escape gesture and Android's back close it.

**Roles and names.** The trigger is a button with `expanded` and `haspopup="dialog"` (the Popover panel is a dialog), named `triggerName(purpose, chosenLabel, placeholder)`: "Voice, Alloy", or "Voice, Select a voice", joined as Select joins them (`src/atoms/select/select.shared.tsx:361`). The panel is the Popover dialog named by `accessibilityLabel`. The search field and the list are named by `searchPlaceholder`. A row is an option named "{label}. {detail}" (Command's form, `src/organisms/command/command.shared.tsx:400-402`), its highlight `aria-selected`, its chosen state `checked`. A preview button is a separate button after its option. No live region: the trigger's new name is read when focus returns to it.

**Pointer and touch.** Command rows take the highlight on hover; the trigger and preview buttons bring their own hover, press and ripple. On touch, the sheet holds the focus while open.

## 7. Motion

None of its own. The card's entrance and exit are the Popover's and the overlay host's; the preview's loading state is the Button's spinner. No loop, no tunable file, no tuning-harness obligation.

## 8. Work breakdown

Follow `briefs/kit-conventions.md` section 14.2; the steps below name what is specific to this phase.

1. **Command extension.** In `src/organisms/command/command.shared.tsx`, add `id`, `checked` and `trailing` to `CommandItem` (`src/organisms/command/command.shared.tsx:52-62`) with the JSDoc of section 4, and `import type { ReactNode }`. In the row map (`src/organisms/command/command.shared.tsx:374-406`): key the row by `item.id ?? \`item-${gi}-${ii}\``; after the shortcut, render `item.checked ? <Icon check color={skin.iconColor(tokens, isActive)} size={skin.iconSize} decorative /> : null`; spread `checked: item.checked` into `accessibilityState` only when it is defined, so rows without it keep their tree. When `item.trailing` is set, wrap the option and the trailing node in a `View` with `role="none"`, `flexDirection: "row"`, `alignItems: "center"`, and the row's own `gap`, trailing inset (`paddingRight` from `paddingHorizontal`) and corner, all read from `skin.rowBase` (`src/organisms/command/command.styles.ts:229-236`), which takes `skin.rowAccent(tokens)` when the row is active so the highlight covers both; the `Pressable` then takes `flex: 1` and no accent of its own. The wrapper carries the row's key. Rows without `trailing` render as today.
2. **Popover extension.** In `src/atoms/popover/popover.shared.tsx`, add `dense?: boolean` to `PopoverProps` (`src/atoms/popover/popover.shared.tsx:104-150`) with the JSDoc of section 4; call `useMaterialTheme({ layer: props.dense ? "dense" : "functional", floating: true })` (`src/atoms/popover/popover.shared.tsx:172`) and pass `dense={props.dense}` to `AnchoredOverlay` (`src/atoms/popover/popover.shared.tsx:270-290`), in the form of Dropdown's (`src/atoms/dropdown/dropdown.shared.tsx:411`). The inline panel's `GlassSurface` takes the same layer. In `src/atoms/popover/popover.md`, add a "Dense" variant after phase 19's `### Element trigger`, the last variant, and before `## Do & Don't` (`src/atoms/popover/popover.md:123` today), so the example numbers phase 19 left hold: a compact panel holding a short option list, with the sentence that option lists take the dense layer. Popover is a hand-off page whose rail lists only the reference variants (`docs/src/ui/detail/presentation-data.ts:5431-5438`), so the new example renders at `components/popover/dense`.
3. **Command page.** In `src/organisms/command/command.md`, add the variant "Chosen row and trailing control" after "Filtering", the last variant, and before `## Do & Don't` (`src/organisms/command/command.md:120`, `:142`); Command is a hand-off page too (`docs/src/ui/detail/presentation-data.ts:5604-5610`), so it renders at `components/command/chosenrowandtrailingcontrol`: an embedded Command whose second row is `checked` and whose rows carry a `Button ghost compactIcon circle` as `trailing`. State in the props section that `trailing` sits outside the option and never selects the row.
4. **Logic.** Create `src/organisms/voice-selector/voice-selector.logic.ts`, pure, no React Native import: `voiceMatches(voice, query)`, `voiceDetail(voice)` (gender, accent, age, description, non-empty, joined with " · "), `voiceGroups(voices, query, value)` returning `CommandGroup[]` with `id`, `label`, `description` from `voiceDetail`, `shortcut` and `checked`, `previewName(voice, playing)` and `triggerName(purpose, chosenLabel, placeholder)`. The shell adds each row's `trailing` node.
5. **Shell.** Create `src/organisms/voice-selector/voice-selector.shared.tsx`: the two public types with the JSDoc of section 4; `sizeOf(p)` exported (`small`, `large`, else `"default"`); `VoiceSelectorParts { Button, Popover, Command, Icon }`, each defaulting to the web build, in the form of `PopoverParts` (`src/atoms/popover/popover.shared.tsx:164-166`); `createVoiceSelector(parts)` returning the component: an `AnatomyScope`, a `View` wrapper with the trigger's ref and the Trigger part, the trigger `Button outline` with `expanded`, `haspopup="dialog"`, `iconRight` chevron, the size, `block`, `disabled` (written as `disabled={props.disabled}` on the tag, so the audit reads which prop disables it) and `testID`, and the `Popover` with the embedded `Command` of section 6, which takes `testID` as `${testID}-panel`. The trailing preview is `Button ghost compactIcon circle` with `iconLeft={<Icon play|pause size={15} decorative />}`, `loading` when pending, and its name. Closing with `previewing` set calls `onPreview(null)` from the open-state setter, not an effect, so it fires once per close.
6. **Entries.** `voice-selector.tsx` (`export const VoiceSelector = createVoiceSelector();` with the JSDoc summary of section 4), `voice-selector.ios.tsx` (`createVoiceSelector({ Button, Popover, Command, Icon })` from `../../atoms/button/button.ios.js`, `../../atoms/popover/popover.ios.js`, `../command/command.ios.js`, `../../atoms/icon/icon.ios.js`), and `voice-selector.android.tsx` likewise with `.android.js`, each re-exporting the two types.
7. **Barrel.** Add `export * from "./voice-selector/voice-selector.js";` to `src/organisms/index.ts` in alphabetical place.
8. **Glyphs.** None new. The organism writes no text style and no corner of its own (Command, Popover and Button draw them), so `tools/tokens/type-roles.ts` and `tools/tokens/shape-roles.ts` take no entry for it.
9. **Page.** Create `src/organisms/voice-selector/voice-selector.md` (`briefs/kit-conventions.md` section 10.1).
   - Intro: what it is; that the kit plays nothing and the app reports the sample through `previewing`; that for three or four voices a `Select` is the control.
   - Usage: the first example of section 4, so the playground and anatomy start from it.
   - Variants, one fence each: "Groups" (voices with `group`), "Preview" (a `Stateful` holding `previewing`, `docs/src/core/live-state.tsx:43`, whose `onPreview` sets it and a timer clears it after three seconds, playing nothing), "Controlled" (`value` and `open` from state), "Small trigger" (`small`), "Disabled" (`disabled`), "Shortcuts" (rows with `shortcut`).
   - A "Wiring a speech service" section with a non-live listing: store `value`, send it as the voice, cache one sample per voice, and stop the sample when `onPreview(null)` arrives; an app with `AudioPlayer` (phase 43) may play the sample through it.
   - Do and Don't: a `Select` for three voices against a VoiceSelector; `gender` and `accent` as words against emoji in `label`; stopping the sample on `onPreview(null)` against leaving it playing after the list closes.
   - No example names a mobile platform. Examples pass no style.
10. **Docs registration.**
    - `docs/src/core/data/components.ts`: `{ slug: "voice-selector", name: "VoiceSelector", category: "Organisms" }` directly after the `audio-player` row and before the `flow-editor` row (`docs/src/core/data/components.ts:11` today).
    - `docs/src/data/nav.config.json`: `{ "slug": "voice-selector", "label": "VoiceSelector", "icon": "volume-2" }` after the `audio-player` entry of "Surfaces & data" (the group's `chat` entry is at `docs/src/data/nav.config.json:494` today; `docs/src/data/nav.ts:9-11` maps the name to `volume2`). `bun run --cwd docs check:nav`.
    - `docs/src/core/live-scope.ts`: add `VoiceSelector` to the kit import (`docs/src/core/live-scope.ts:3-141`) and to `LIVE_SCOPE` (`docs/src/core/live-scope.ts:159`).
11. **Repository filing.** In `tools/v4/repository-components.ts`, written inside the object literal directly after the `audio-player` entry and before `flow-editor` (`tools/v4/repository-components.ts:42-50`); declaration order is rail order (DECISIONS section 9). No `w`: it hugs, and the derivation reads only `w: "fill"` (`tools/v4/derive-detail-specs.ts:290`).

    ```ts
    "voice-selector": {
      section: "Surfaces & data",
      after: "audio-player",
      props: "VoiceSelectorProps",
      tier: "organism",
      spec: {
        k: "accessibilityLabel=Voice;placeholder=Select a voice;@Size:-|small|large;block?;disabled?",
        st: "-|hover|focus|disabled",
        an: ["Trigger", "Panel", "Preview"],
        kb: "voice-selector",
      },
    },
    ```

    And in `REPOSITORY_KEYBOARD`, directly after the `audio-player` row and before `flow-editor` (`tools/v4/repository-components.ts:53-55`):

    ```ts
    "voice-selector": [
      ["Enter · Space", "Opens the list from the trigger, focus in the search"],
      ["Type", "Filters by name, gender, accent, age and keywords"],
      ["ArrowUp · ArrowDown", "Moves the highlighted voice"],
      ["Enter", "Picks the highlighted voice and closes"],
      ["Tab", "Reaches each row's preview button"],
      ["Space · Enter on a preview", "Plays or pauses the sample, never picks"],
      ["Escape", "Closes, focus returns to the trigger"],
    ],
    ```

    Then `bun run v4:specs`.
12. **The card.** The subsection below. Then `bun tools/v4/derive-showcase.ts`.
13. **Generate.** `bun run docs:gen`.
14. **Platform references.** Add to `PLATFORM-REFERENCES.md`, after the `audio-player` row: `| voice-selector | Shared | Built | (none: iOS has no voice picker control; the system's spoken-content voice list is a Settings screen, not a component) | (none: Material 3 has no voice picker component; a searchable list in a sheet is composed from search and list items) | [voice-selector (Web)](https://www.shadcn.io/ui/voice-selector) (shadcn.io Voice Selector: a searchable dialog of text-to-speech voices with gender, accent and age attributes and per-row preview buttons) |`.
15. **Three-up.** `docs/src/core/platform-skins.ts`: import `VoiceSelector as VoiceSelectorIOS` from `../../../src/organisms/voice-selector/voice-selector.ios.js` and the Android twin (the Command imports at `docs/src/core/platform-skins.ts:100-101` are the form), and add both to the two tables (`docs/src/core/platform-skins.ts:145`, and the Android table's matching line). `bun run --cwd docs check:skins`.
16. **Public API.** `tools/api/manifest.ts`: `VoiceSelector: { kind: "component", docs: "components/voice-selector" }`, `VoiceSelectorProps` and `VoiceSelectorVoice` as `{ kind: "type", docs: "components/voice-selector" }`, in the form of the Command entries (`tools/api/manifest.ts:297-300`). `CommandItem` and `PopoverProps` are already registered (`tools/api/manifest.ts:299`, `tools/api/manifest.ts:107`); their snapshots change. `bun run check:api --write-snapshot`, then `bun run check:api`.
17. **Materials.** `tools/materials/manifest.ts`, in the form of the Popover entry (`tools/materials/manifest.ts:41`): `{"name": "VoiceSelector", "tier": "organisms", "family": "voice-selector", "docsRoute": "components/voice-selector", "roles": ["liquid"], "target": "L dense floating option panel through Popover; the trigger and preview buttons are kit controls that own their material; row text stable", "unpaintedVariants": "The outline trigger and the ghost preview buttons stay bare on the web; no pane of the component's own.", "verification": ["solid-appearance", "glass-appearance", "mode-switch", "accessibility-fallback", "runtime-capability", "semantic-state", "open-surface"]}`. `bun run check:materials`.
18. **Interactions and overlays.** `tools/interactions/registry.ts`: add `"voice-selector"` to `inventory` (`tools/interactions/registry.ts:3-5`) and evidence rows `{ id: "voice-selector-pick", components: ["voice-selector"], layer: "unit-web", file: "test/voice-selector.test.tsx", test: "typing filters by attributes and keywords, Enter picks the highlighted voice and closes" }` and `{ id: "voice-selector-preview", components: ["voice-selector"], layer: "unit-web", file: "test/voice-selector.test.tsx", test: "a preview button asks to play or stop and never picks its row" }`. `e2e/support/overlay-recipes.ts`: a `voice-selector` recipe in the form of Popover's (`e2e/support/overlay-recipes.ts:86-94`): `open: clickButton(/^Voice,/)`, `trigger: (_page, stage) => webButton(stage, /^Voice,/)`, `role: "dialog"`, `adds: 1`, `expands: true` (the trigger carries `expanded`), `restoresFocus: true`, `inWindowLayer: true`. `e2e/support/state-recipes.ts`, in the form of the Command and Popover entries (`e2e/support/state-recipes.ts:2441-2457`, `e2e/support/state-recipes.ts:2185-2187`): `"voice-selector": { disabled: disabled("disabled", byRole("button", /^Voice,/)), open: open("default", overlay("voice-selector"), ALL_ROWS, viaRecipe("voice-selector")) }`. No focus or pressed recipe: the trigger is a kit `Button`, and a recipe on a control another kit component renders answers nothing and fails the coverage test (`tools/audit/state-recipes.test.ts:383` onward; `tools/audit/interaction-signals.ts` header). The open recipe needs `"voice-selector": "VoiceSelector"` in `OPENED_EXPORT` (`tools/audit/state-recipes.test.ts:75-94`). The shell does not read `useHover`, so `tools/audit/state-recipes.test.ts:152` is unchanged. `bun run check:interactions`, `bun test ./tools/audit/state-recipes.test.ts`.
19. **Audit plan.** `tools/audit/plan-specifics.ts`, in the form of the command row (`tools/audit/plan-specifics.ts:273`): `{ slug: "voice-selector", families: ["pickers"], native: "DF / DF (neither platform ships a voice picker; the platform Button, Popover and Command parts stay)", specifics: ["search across name, attributes and keywords", "checked row for the chosen voice", "preview beside the option never picks", "onPreview(null) on close", "phone sheet with no autofocus"] }`.
20. **Axes.** `tools/axes/registry.ts`: import `sizeOf as voiceSelectorSize` from `../../src/organisms/voice-selector/voice-selector.shared.tsx` and add `subject({ id: "VoiceSelector.size", components: ["VoiceSelector"], pages: ["voice-selector"], resolver: "src/organisms/voice-selector/voice-selector.shared.tsx#sizeOf", members: SIZES, resolve: voiceSelectorSize })` in the form of `Button.size` (`tools/axes/registry.ts:248`). `bun run axes:record`.
21. **Smoke and anatomy suites.** `test/skins-smoke.test.tsx`: `{ name: "VoiceSelector", dir: "organisms/voice-selector", file: "voice-selector", props: { defaultOpen: true, defaultValue: "a", voices: [{ value: "a", label: "Alloy", gender: "Neutral" }, { value: "b", label: "Nova" }], onPreview: () => {} } }` in the form of the Command row (`test/skins-smoke.test.tsx:354`). `test/anatomy-parts-data.test.tsx`: an open selector with two voices, one chosen, and `onPreview` registers `["Panel", "Preview", "Trigger"]` (the CodeBlock case at `test/anatomy-parts-data.test.tsx:28-29` is the form).
22. **Tests.** Section 10.
23. **Generated references.** `bun run agent-docs:gen`.
24. **Size.** Build and measure the three bundles before and after against `JS_MAX_GZIP` (`scripts/check-size.ts:153`); raise it in the same commit, with the measured figures in the file's comment form, only if the kit crosses it.
25. **Changeset.** Create `.changeset/voice-selector.md`, `"@nannier/canvas": minor`: "Add VoiceSelector, a new public organism: a searchable list of text-to-speech voices behind a trigger that names the chosen one, with gender, accent and age as text, optional per-row preview buttons the app plays, and a sheet on phones. Command items gain id, checked and trailing (a control beside the row that never selects it), and Popover gains dense for option-list cards. Minor justification: a new public component (VoiceSelector) with its types (VoiceSelectorProps, VoiceSelectorVoice), and new options on Command and Popover."
26. **Verify** (section 10) and commit with the repository's author identity. The report ends with the Preview block for `components/voice-selector`, and Preview blocks for `components/popover/dense` and `components/command/chosenrowandtrailingcontrol`.

### Joining the `c-voice` card

Phase 42 created the card and phase 43 joined it (DECISIONS section 9). In `REPOSITORY_CARDS` (`tools/v4/repository-components.ts:82-93`), on `c-voice`, append `"voice-selector"` to `links` and `"VoiceSelector"` to `groupNames`.

The scene in `VoiceCard` (`docs/src/sections/data.tsx`) is left alone: the card plays a reply and follows its transcript, and a closed trigger would add a control with nothing to do in the demo while opening it would cover the card. The card's link takes the reader to the page.

## 9. Chat integration

Nothing in Chat changes in this phase. The voice is a setting of a voice conversation, read by the app when it asks for speech, so the usual place is the app's settings or the header of its voice mode. `VoiceSelector small` also meets phase 07's rule for the composer's `tools` slot (`plans/ai-chat/phases/07-prompt-input.md:473-480`): its trigger is a 32 px `Button`, it adds no content pane and no text field to the composer (the search field is in the overlay), and it names itself.

```tsx
<Chat
  messages={messages}
  value={draft}
  onChangeText={setDraft}
  onSend={() => send(draft, { voice })}
  tools={<VoiceSelector small voices={VOICES} value={voice} onValueChange={setVoice} disabled={streaming} />}
/>
```

- Tab order in the composer: remove buttons, editor, attach, the selector's trigger, send or stop (phase 07's map).
- The composer does not disable it; the app passes `disabled` while a reply streams.
- Nothing in `ChatMessageData` changes. A spoken reply reaches a thread as phase 08's `body` row with phase 43's `AudioPlayer`.

## 10. Tests and verification

Create `test/voice-selector.logic.test.ts`:

- `voiceMatches` finds a voice by label, value, gender, accent, age, description and each keyword, case-insensitively, after trimming; an empty query matches everything.
- `voiceDetail` joins the present attributes in order with " · " and returns undefined when none is present.
- `voiceGroups` keeps the order of each group's first voice, drops empty groups, marks only the chosen voice `checked`, and gives each row the voice's `value` as `id`.
- `previewName` gives "Play Alloy" and "Pause Alloy"; `triggerName` gives "Voice, Alloy" and "Voice, Select a voice", and drops a repeated part.

Create `test/voice-selector.test.tsx` (web):

- "typing filters by attributes and keywords, Enter picks the highlighted voice and closes" (the evidence title in step 18).
- "a preview button asks to play or stop and never picks its row" (the evidence title in step 18): pressing it calls `onPreview("fable")`, then with `previewing="fable"` its name is "Pause Fable" and a press calls `onPreview(null)`; `onValueChange` is never called.
- "closing while a sample plays asks to stop it once".
- "a pending preview is busy and ignores presses".
- "picking the chosen voice closes without reporting".
- "the trigger names the purpose and the chosen voice, and reads expanded while open".
- "a value matching no voice shows the placeholder and is kept".
- "voices that change while open re-render and keep a valid highlight".
- "without onPreview no row has a preview button".
- "the search field is focused on a fine pointer and not on a coarse one".
- "disabled keeps the list closed".

Extend `test/command.test.tsx`:

- "a checked row shows a check and reports checked; rows without it keep their tree".
- "a trailing control sits outside the option, takes its own press, and never selects the row".
- "rows keyed by id keep their nodes across filtering".

Extend `test/dense-overlays.test.tsx` beside the Popover case (`test/dense-overlays.test.tsx:316`): "Popover dense takes the material under the dense tint; solid mode is byte-identical".

Focused commands: `bun test ./test/voice-selector.logic.test.ts ./test/voice-selector.test.tsx ./test/command.test.tsx ./test/command-look.test.ts ./test/popover.test.tsx ./test/popover-look.test.ts ./test/dense-overlays.test.tsx ./test/listbox-a11y.test.tsx ./test/skins-smoke.test.tsx ./test/anatomy-parts-data.test.tsx ./test/docs-showcase.test.ts ./test/docs-library.test.ts ./test/detail-presentation.test.ts ./test/axes.test.ts ./test/platform-references.test.ts ./tools/audit/checklists.test.ts ./tools/docgen/doc-structure.test.ts`, `bun run typecheck`, `bun run --cwd docs typecheck`, `bun run --cwd docs check:nav`, `bun run --cwd docs check:skins`, `bun run check:docs-components`, `bun run v4:specs:check`, `bun run check:api`, `bun run check:materials`, `bun run check:interactions`, `bun run axes:record`, `bun test ./tools/audit/state-recipes.test.ts`.

Visual matrix, by eye, at `components/voice-selector`, `components/command/chosenrowandtrailingcontrol`, `components/popover/dense` and the Data page's Voice card: web, iOS and Android; light and dark; solid and glass; a phone width (390) and a desktop width (1440). Check the anchored card at 448 against the trigger and its flip near the window edge, the sheet on a phone with no keyboard raised, the row highlight covering the preview button, the check and the pause glyph on the right rows, the dense tint behind the rows in glass, the three-up showing each platform's Button, Popover and Command, and VoiceOver and TalkBack reading a row as "Alloy. Neutral · American · Balanced and clear, checked" and the preview as its own button.

## 11. Acceptance criteria

- [ ] `VoiceSelector`, `VoiceSelectorProps` and `VoiceSelectorVoice` are exported from the package root and all three entries; the logic file is exported from neither `src/style/public.ts` nor the root.
- [ ] The kit plays nothing; previews exist only with `onPreview`, and `previewing`, `previewPending` and `onPreview(null)` on close behave as section 6 says.
- [ ] Search matches name, value, gender, accent, age, description and keywords; Enter picks; picking the chosen voice reports nothing.
- [ ] A preview press, Enter or Space never picks its row.
- [ ] The trigger reads "{purpose}, {voice or placeholder}" with `expanded` and `haspopup="dialog"`; focus returns to it on close.
- [ ] No flags and no gender symbols; attributes are the app's words.
- [ ] The card is 448 wide on the dense layer, a sheet on a phone with no autofocus on a coarse pointer.
- [ ] `CommandItem.checked`, `CommandItem.trailing`, `CommandItem.id` and `Popover dense` are backward compatible: existing rows and cards render byte for byte as before.
- [ ] HUG trigger with `block`; size precedence `small` > `large`; `style` is `LayoutStyle`; no string enum.
- [ ] The iOS and Android entries inject their Button, Popover, Command and Icon; the three-up registers both.
- [ ] Docs page, Command and Popover page variants, nav, live scope, repository entry after `audio-player`, keyboard table, `c-voice` joined, platform reference row, three-up, API manifest, materials, interactions, overlay recipe with `expands`, state recipes for `disabled` and `open` only with the `OPENED_EXPORT` entry, audit plan, axes subject, smoke and anatomy rows, changeset.
- [ ] Every test in section 10 passes; the focused commands are clean.

## 12. Risks and open questions

1. **An anchored card, not a centred dialog.** shadcn.io opens a centred modal dialog. Recommended: `Popover` anchored to the trigger, modal as a sheet on a phone. Reason: Popover is the kit's only overlay that becomes a sheet on a phone (CLAUDE.md design-language item 6, "overlays become sheets on phones"), and switching between `Dialog` and `Drawer` by form factor inside a component is reserved for window chrome. The cost is that on a desktop the card is non-modal: Tab can leave it, as with every kit popover. If the owner wants the centred dialog on desktop, a `Dialog` sheet presentation is a separate Dialog extension, not this phase.
2. **Flags dropped.** Recommended: accents are words, no emoji flags. An accent is not a country (an "American" voice is not the United States' flag, and a "Scottish" accent has no regional-indicator flag at all), shadcn.io itself notes that Windows draws no country flags, and a 35-entry accent-to-flag table would be the kit's own data to maintain. PhoneInput keeps its flags because a dialling code is a country (`src/molecules/phone-input/countries.ts:16-20`). An app that wants a flag can put it in `label`, which the Do and Don't discourages.
3. **Gender symbols dropped.** Recommended: the app's word as text. A symbol that is read as a word is decoration around text the row can simply show, and six fixed values would be a closed vocabulary for data the app owns.
4. **Fewer keys than shadcn.io.** Ctrl+N, J, P and K, Alt+arrows, Home and End are not added. Recommended: keep Command's keys. Home and End belong to the caret in a text field, and adding the rest to Command changes every palette. A later Command phase may add them for all.
5. **`checked`, not `aria-current`.** Recommended: the chosen row reports `checked` through `accessibilityState`, which React Native maps on every platform and React Native Web writes as `aria-checked`, matching the `aria-checked` rows of phase 21. `aria-current` has no native mapping, and `aria-selected` is already the highlight in Command's active-descendant pattern.
6. **A control beside an option.** The listbox pattern owns only options and groups; a button beside an option (inside a `role="none"` wrapper) is outside that pattern, as shadcn.io's own button inside its item is. Recommended: accept it, keep the button out of the option so its press never selects, and run the docs page through the accessibility audit in section 10. If the audit flags it, the fallback is to move preview onto a key of the highlighted row (P) with a visible hint, and drop the buttons; that is a decision for the owner, not a silent change.
7. **Select for small lists.** Recommended: say it in the page's Do and Don't and the JSDoc, and do not enforce it in code. A count threshold in the component would surprise an app whose list grows.
8. **No close button.** Recommended: none. The anchored card closes on Escape and an outside press, and the phone sheet has its own dismissal and back gesture. The Base UI note about touch screen readers applies to a modal without them.
9. **Nested scrolling in the compact card.** Popover `compact` wraps its content in a scroll view (`src/atoms/popover/popover.shared.tsx:308`), and Command scrolls its own results at 340. Recommended: keep both; the outer one only scrolls when the window is shorter than the card. If the two fight on a short iOS window, pass Popover a `maxHeight` above the Command's height so only the results scroll.
10. **DECISIONS section 5, "Audio playback capability | 43 | 42, 44".** Recommended: this phase imports nothing from phase 43, in line with DECISIONS section 12, item 3 (voice preview stays app-owned) and phase 43's own item 8 (`plans/ai-chat/phases/43-audio-player.md:540`). The page mentions `AudioPlayer` as one way an app can play the sample.
11. **Names in English.** The trigger, search, empty and preview texts are English defaults; `placeholder`, `searchPlaceholder`, `emptyMessage` and `accessibilityLabel` override four of them. Recommended: compose "Play" and "Pause" in English as Video and AudioPlayer do, and leave a preview label prop to the localisation pass that covers those.
12. **`dense` on Popover beside the density axis.** `dense` names the option-list material layer, not a density step, yet it sits near the `compact` and `comfortable` words. Recommended: keep the name, which `AnchoredOverlay` and Dropdown already use for the same layer (`src/atoms/dropdown/dropdown.shared.tsx:411`), and say in its JSDoc that it selects the dense glass layer and changes no spacing.

Not verified while planning:

- That Command's deferred `autoFocus` wins over Popover's panel focus inside an anchored card (the Dialog and Drawer cases are tested, `test/command.test.tsx:189`; Popover is not).
- That `role="none"` on a React Native Web `View` is written as the attribute and that axe accepts a button beside an option in a listbox.
- That Popover's compact card on iOS (where `compactCard` may be absent, `src/atoms/popover/popover.shared.tsx:204`) still frames the Command well.
- Bundle size; nothing was built or measured.
