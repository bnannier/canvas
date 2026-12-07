# Phase 46: Mic Selector → `MicSelector`

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/mic-selector |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/mic-selector.md` |
| Kind | New kit component |
| Canvas exports | `MicSelector`, types `MicSelectorProps`, `MicSelectorDevice`. Kit-internal, not public: `src/organisms/mic-selector/mic-selector.logic.ts` (`splitUsbId`, `deviceName`, `deviceMatches`, `micGroups`, `micTriggerName`, and `MIC_SELECTOR_TEXT`, its English defaults) |
| Tier and directory | organism, `src/organisms/mic-selector/` |
| Docs page | `components/mic-selector`, new |
| Depends on | 44 (the trigger, `Popover dense` and embedded `Command` composition, and the `CommandItem` fields `id` and `checked` it adds); 45 (the capture contract: `denied`, `unsupported` and a request callback with the same meanings, and `MIC_TEXT`, imported by path from `src/molecules/speech-input/speech-input.logic.ts`) |
| Unblocks | none |
| Size | M: a picker over phase 44's composition with a live device list, a permission row, a refused state, an optional level bar, and the docs and registry filing; no new extension of an existing component |
| New capability needed | none: the device list, its changes, the permission request and the input level are the app's data and callbacks (DECISIONS section 10 and section 12, item 3). The page shows how a web app lists inputs with the browser's media devices API; the kit calls no device API |

## 1. What the shadcn component does

A trigger that names the chosen microphone and opens a searchable list of every audio input the browser sees, kept current as hardware comes and goes. It returns the chosen device id; recording from that device is the app's job. It is meant for the moment before recording, when more than one microphone may be connected.

Parts: a root (a popover holding a command list) that owns the device list, the permission state and the selection; a trigger button with hover-open options; a value text with a placeholder; the popover content, as wide as the trigger, with a screen-reader title "Microphone"; a search field; a list that renders one row per microphone plus a permission or error row; an empty message; an item per device; a label that names a device and mutes a trailing USB vendor and product id such as "(046d:0ab7)"; a hook that lists the devices, reports permission, loading and errors, and re-lists on request.

States: closed or open; permission not yet granted (the first row is "Allow microphone access"); permission refused or failed (the row becomes "Couldn't access the microphone", and choosing it asks again); listing in progress; devices listed with names; the chosen row with a check and `aria-current`; the chosen microphone unplugged (the trigger shows the placeholder, the value keeps the id, and plugging it back names it again, with no `onValueChange`); an unnamed device shown as "Unknown microphone"; no search match; a `devices` override that skips the permission row.

Behaviour rules:

- Listing asks for nothing, but browsers hide names (and often the devices) until the page has microphone access, so until then the list starts with the permission row; choosing it raises the prompt and the list refills with names. Owner: the component (shadcn.io); in Canvas the app.
- Neither loading the page nor opening the list asks for the microphone. Owner: the component.
- The list re-reads devices on the browser's `devicechange` event, so plugging and unplugging update it live. Owner: the component (shadcn.io); in Canvas the app.
- Only devices with an id are listed; Chrome adds a "default" entry (and "Communications" on Windows), so one microphone can appear twice; the app filters by passing `devices`. Owner: the app.
- Picking a device calls `onValueChange(deviceId)`, closes, and returns focus to the trigger. Owner: the component, reporting to the app.
- Enter on the permission row asks for access and keeps the list open. Owner: the component.
- Recording uses the chosen id with an exact constraint, which fails when the device is unplugged; the input-level demo stops its tracks on a new pick or on leaving. Owner: the app.
- Device ids are stable per site, so the app can store and restore the value. Owner: the app.
- The list is as wide as its trigger. Owner: the component.
- The selection is the app's (controlled or default); the device list and permission are the component's. Owner: split.

Keyboard and accessibility: the trigger is a button named by the chosen microphone or the placeholder; the popover opens with focus in the search field and is named "Microphone"; arrows move a highlight while focus stays in the field; the chosen row is `aria-current`. Keys: Enter or Space on the trigger opens; ArrowDown and ArrowUp (stop at the ends), Ctrl+N or Ctrl+J, Ctrl+P or Ctrl+K, Home, End, Enter (picks, or asks for access on the permission row), Escape (closes, focus to the trigger). The page advises a visible label such as "Microphone" beside the trigger, and every string, screen-reader ones included, can be localised.

Data: a device `{ deviceId, label }`, compatible with the browser's `MediaDeviceInfo`; the hook's `{ devices, hasPermission, loadDevices, loading, error }`; the value, a device id string.

Unverified:

- The input-level demo's measurement (most likely the Web Audio analyser) is inferred; the page says only that a bar follows loudness.
- The exact format of the muted USB id beyond the one example.
- The install command (behind sign-in).

## 2. What Canvas has today

- **Phase 44's composition.** `VoiceSelector` builds the same shape: its own `Button outline` trigger with `expanded` and `haspopup="dialog"`, a `Popover` anchored to it through `anchorRef` (`src/atoms/popover/popover.shared.tsx:106`) with `compact` and the new `dense`, and an embedded `Command` with `filtered` rows, a controlled query, `autoFocus` on a fine pointer, and `open` held true so the shell closes the Popover itself (`plans/ai-chat/phases/44-voice-selector.md`, sections 4 and 6). Phase 44 adds `CommandItem.id` and `CommandItem.checked` (a trailing check, `checked` for assistive tech) and `PopoverProps.dense`.
- **`Command`** filters by label only unless `filtered` (`src/organisms/command/command.shared.tsx:89`, `:206-212`), clamps its highlight when rows shrink (`src/organisms/command/command.shared.tsx:225`), and selects on Enter and press through `onSelect(item, index)` (`src/organisms/command/command.shared.tsx:288-295`, `:394-398`). A row's `shortcut` is trailing mono text in the subtle ink (`src/organisms/command/command.shared.tsx:61`, `src/organisms/command/command.styles.ts:242`), and a row's `icon` is a leading glyph (`src/organisms/command/command.shared.tsx:57-59`).
- **`Popover`** becomes a modal sheet on a phone (`src/atoms/popover/popover.shared.tsx:280-281`), restores focus on close (`src/style/use-dialog-focus.ts:203`), and takes `panelWidth` (`src/atoms/popover/popover.shared.tsx:117-118`). In `anchorRef` mode the trigger's width is not measured by the Popover (`src/atoms/popover/popover.shared.tsx:202-206`, `:283`), so the shell passes the width.
- **`Select`** is a picker for a fixed list with no search (`src/atoms/select/select.shared.tsx:61-149`); its trigger name joins the purpose and the chosen label (`src/atoms/select/select.shared.tsx:361`). **`Autocomplete`** is a text field with suggestions, not a trigger that names a choice.
- **`Progress`** draws a determinate bar from a 0 to 1 `value` (`src/atoms/progress/progress.shared.tsx:31-33`), `small` 4 px on the web and 3 on iOS and Android (`src/atoms/progress/progress.styles.ts:26-32`), and eases each change over 450 ms, snapping under Reduce Motion (`src/atoms/progress/progress.shared.tsx:271-286`). It is a `progressbar` (`src/atoms/progress/progress.shared.tsx:396-397`). It has platform entries (`docs/src/core/platform-skins.ts:70-71`).
- **Phase 45's capture contract**: the app owns the device API and its permission; the control asks through callbacks; `denied` and `unsupported` keep fixed meanings; the kit never asks on mount or open; `MIC_TEXT` holds the English strings (`plans/ai-chat/phases/45-speech-input.md`, section 3).
- **`Field`** gives a visible row label (`src/molecules/field/field.shared.tsx:38`).
- Glyphs: `mic` (`src/atoms/icon/icon.glyphs.ts:1235`), `micOff` (`src/atoms/icon/icon.glyphs.ts:1240`), `circleAlert` (`src/atoms/icon/icon.glyphs.ts:383`), `check` (`src/atoms/icon/icon.glyphs.ts:357`), `chevronsUpDown` (`src/atoms/icon/icon.glyphs.ts:377`), `usb` (`src/atoms/icon/icon.glyphs.ts:1950`). None is missing.
- Widths: `xxs` 256 (`src/style/tokens.ts:975`); `useMeasuredWidth` (`src/style/container.ts:65`).

Missing: the device data type, the USB id split, the permission and refused rows, the trigger naming a device, a list as wide as its trigger in `anchorRef` mode, and a level bar fed by the app.

## 3. Conversion decisions

| shadcn.io | Canvas |
|---|---|
| `MicSelector` root (Popover holding a Command) | `MicSelector`, one component: a `Button` trigger, an optional level bar, a `Popover dense compact` anchored to the trigger, an embedded `Command` inside (phase 44's composition) |
| `open`, `defaultOpen`, `onOpenChange` | same names, through `useControllableState` |
| `value`, `defaultValue`, `onValueChange` | same names; the value is a `deviceId` |
| `devices` (overrides the browser list, skips the permission row) | `devices` is the only list: the app always supplies it; the permission row shows only when the app sets `askPermission` |
| `unknownLabel` "Unknown microphone" | `unknownLabel`, same default |
| `modal`, `actionsRef`, `children`, `handle`, `triggerId`, `defaultTriggerId`, `onOpenChangeComplete` | dropped (the parts are built in, so there are no children to compose): Base UI plumbing; the anchored card is non-modal and the phone sheet is modal (Popover's rule) |
| `MicSelectorTrigger` | the built-in trigger: `Button outline` with `mic` leading and `chevronsUpDown` trailing; `small`, `large`, `block`, `disabled` pass through |
| `openOnHover`, `delay`, `closeDelay` | dropped (section 12, item 6) |
| `MicSelectorValue` `placeholder` "Select microphone..." | `placeholder`, default "Select microphone" |
| `MicSelectorContent` `title` "Microphone" | `accessibilityLabel`, default "Microphone": names the panel and leads the trigger's name |
| Content as wide as the trigger (`--anchor-width`, browser-only) | `panelWidth` from the trigger's measured width, at least 256 (`xxs`) |
| `initialFocus`, `finalFocus` | dropped: focus enters the search field on a fine pointer and returns to the trigger (`src/style/use-dialog-focus.ts:203`) |
| Content `lang` | dropped: the panel renders in the app's tree through the overlay host |
| `render`, `className`, `asChild`, `nativeButton`, `payload`, `id` | dropped |
| `MicSelectorInput` `placeholder` | `searchPlaceholder`, default "Search microphones"; it names the field |
| `MicSelectorList` | Command's results, `role="listbox"` |
| `permissionLabel` "Allow microphone access" | `permissionLabel`, default `MIC_TEXT.allow` (phase 45) |
| `errorLabel` "Couldn't access the microphone" | `deniedLabel`, same default, shown with `denied` (the `<part>Label` names the state it belongs to; the component has no `error` prop) |
| `MicSelectorEmpty` | `emptyMessage`, default "No microphones found" |
| `MicSelectorItem` `value`, `data-checked`, `aria-current` | a Command row with `id` the device id and `checked` on the chosen one (phase 44; `checked` in place of `aria-current`, phase 44, section 12, item 5) |
| `MicSelectorLabel` with the muted USB id | `splitUsbId(label)`: the name is the row's label, the id goes to the row's trailing mono text (`shortcut`), searchable |
| `useAudioDevices` `devices` | the `devices` prop |
| `hasPermission` | `askPermission` (the app does not yet have access, so names may be hidden) |
| `loadDevices` (asks, then re-lists) | `onRequestPermission()`, called by the permission row; the app asks and passes the new list |
| `loading` | `pending` (authoring rule 1.4 keeps `loading` off new components): the empty message reads "Looking for microphones" while no device is listed |
| `error` | `denied` (phase 45's contract); the permission row shows `deniedLabel` and still asks again |
| `devicechange` re-listing (browser-only) | the app's listener; a new `devices` array re-renders an open list |
| `enumerateDevices`, `getUserMedia` permission (browser-only) | the app's; the page shows them in a non-live listing |
| `MediaDeviceInfo` | `MicSelectorDevice { deviceId, label }`, which a `MediaDeviceInfo` satisfies |
| Only devices with an id; duplicate "default" and "communications" entries | the app's filter, shown in the page's listing |
| Recording with an exact device constraint, which fails when unplugged; the level demo stops its tracks on a new pick or on leaving | the app's, shown in the page's listing |
| Chosen device unplugged: placeholder, value kept, no report | the same |
| Input-level bar (demo, Web Audio) | `level` (0 to 1) from the app: a `Progress small` under the trigger, as wide as it, hidden from assistive tech (section 12, item 4) |
| HTTPS requirement, Web Audio analyser (browser-only) | the app's |
| Base UI Popover | `Popover` |
| A visible label beside the trigger (advice); composed with Input Group, Tooltip and Field in the demos | the page's Do: `Field label="Microphone"` around it; Input Group and Tooltip are the app's own composition |
| Localised strings | every visible and spoken string is a prop or `MIC_TEXT` (section 12, item 8) |
| Unsupported (no such state on shadcn.io) | `unsupported` (phase 45's contract): the trigger is disabled and named "Microphone, not available" |

**Built on phase 44's composition, not Select or Autocomplete.** `Select` has no search and no non-option row for permission; `Autocomplete` is a text field, and the job is a trigger that names a device. `Popover` plus an embedded `Command` gives the anchored card, the phone sheet, the search field, the active-descendant keys and Enter to pick, and phase 44 has already added the chosen mark and stable row ids. This phase extends no existing component.

**State owners.** The component owns the open state, the search text and the highlight. The app owns the device list and its changes, the permission and its prompt, the refusal, the pending listing, the input level, the recording, and (if it wants) the value and the open state. This is phase 45's capture contract, applied: `onRequestPermission` is the request, `denied` and `unsupported` the outcomes, and the kit asks for nothing when it mounts or opens.

## 4. Canvas API

```ts
import type { LayoutStyle } from "../../style/sizing.js";

/** One audio input. A browser `MediaDeviceInfo` satisfies it. */
export interface MicSelectorDevice {
  /** The device id: what `value` holds and `onValueChange` reports. Stable per site, so it can be stored. */
  deviceId: string;
  /** The device's name; empty until the app has microphone access on the web. A trailing USB id ("(046d:0ab7)") is shown apart, muted. */
  label: string;
}

/**
 * A trigger that names the chosen microphone and opens a searchable list of inputs. The app
 * lists the devices, asks for access and records; the list follows the `devices` it passes,
 * also while open.
 */
export interface MicSelectorProps {
  /** The audio inputs, in display order. Pass a new array when hardware changes; an open list updates. */
  devices: readonly MicSelectorDevice[];
  /** The chosen `deviceId` (CONTROLLED). An id matching no device shows the placeholder and is kept. */
  value?: string;
  /** Initial device for uncontrolled use. */
  defaultValue?: string;
  /** Called with the picked device's id. Picking the chosen device again closes without a call. */
  onValueChange?: (deviceId: string) => void;
  /** Whether the list is open (CONTROLLED). */
  open?: boolean;
  /** Initial open state for uncontrolled use. */
  defaultOpen?: boolean;
  /** Called when the list opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** The app does not have microphone access yet, so names may be hidden: the list starts with the permission row. */
  askPermission?: boolean;
  /** Called when the permission row is chosen. Ask for access here, then pass the named devices. The list stays open. */
  onRequestPermission?: () => void;
  /** Access was refused or failed: the permission row reads `deniedLabel` and choosing it asks again. */
  denied?: boolean;
  /** This platform or build cannot list inputs: the trigger is disabled and says so. */
  unsupported?: boolean;
  /** The app is still listing devices: the empty list reads "Looking for microphones". */
  pending?: boolean;
  /** The chosen input's loudness, 0 to 1. When set, a level bar as wide as the trigger shows under it. */
  level?: number;
  /** Name for a device with an empty label. Default "Unknown microphone". */
  unknownLabel?: string;
  /** Trigger text when no device is chosen or the chosen one is unplugged. Default "Select microphone". */
  placeholder?: string;
  /** Search field prompt and name. Default "Search microphones". */
  searchPlaceholder?: string;
  /** Shown when the search matches nothing. Default "No microphones found". */
  emptyMessage?: string;
  /** The permission row's text. Default "Allow microphone access". */
  permissionLabel?: string;
  /** The permission row's text with `denied`, after a refusal. Default "Couldn't access the microphone". */
  deniedLabel?: string;
  /** Names the panel and leads the trigger's name ("Microphone, Studio Mic"). Default "Microphone". */
  accessibilityLabel?: string;
  /** Dims the trigger and blocks opening. */
  disabled?: boolean;
  /** Size of the trigger (pick one; default is the medium control). The small trigger (32). Precedence: `small` > `large`. */
  small?: boolean;
  /** The large trigger (48). Loses to `small`. */
  large?: boolean;
  /** The trigger (and the level bar) fill the parent instead of hugging the device name. */
  block?: boolean;
  /** E2E hook forwarded to the trigger; the embedded Command takes `${testID}-panel`, so its list is `${testID}-panel-results`. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width. */
  style?: LayoutStyle;
}

export declare const MicSelector: (props: MicSelectorProps) => React.ReactElement;
```

**Axes.** Size: `small` > `large`, an exported `sizeOf(p)` passed to the trigger `Button`. No intent axis: the trigger is always `outline`. The permission states are not a style axis: `askPermission`, `denied`, `unsupported` and `pending` each change content (a row, a message, the trigger's name), resolved inline. Where they meet, `unsupported` wins (the trigger is disabled, so the list cannot open), then `denied` (the refused row), then `askPermission`, then `pending` (the empty message only). `block` and `disabled` are state booleans.

**Controlled and uncontrolled.** `value` with `defaultValue` and `open` with `defaultOpen`, through `useControllableState` (`src/style/use-controllable-state.ts:31`); each reports in both modes.

**Sizing.** HUG through the trigger `Button`; `block` makes the root FILL. The level bar takes the trigger's measured width. No measure axis.

Usage, the first example on the page:

```tsx
<MicSelector
  devices={[
    { deviceId: "a1", label: "Built-in Microphone" },
    { deviceId: "b2", label: "Studio Condenser (046d:0ab7)" },
    { deviceId: "c3", label: "Wireless Headset" },
  ]}
  defaultValue="b2"
/>
```

With the app's device list and permission:

```tsx
<MicSelector devices={inputs} value={deviceId} onValueChange={setDeviceId}
  askPermission={!granted} denied={refused} onRequestPermission={askForMicrophone} level={level} />
```

## 5. Anatomy and look

Anatomy parts, in the order a docs `AnatomyProvider` numbers them: **Trigger**, **Level**, **Panel**. The shell takes them before its `AnatomyScope`: the trigger's wrapper, the level bar's wrapper (when `level` is set), and the wrapper around the embedded Command. Command's own parts register nothing inside the scope (`src/style/anatomy.tsx:95-99`); the page's prose names the search field, the rows and the permission row.

| Piece | Metric | Source |
|---|---|---|
| Trigger | `Button outline`: 40 tall, 32 `small`, 48 `large` (iOS 50, 32, 58); `mic` 16 leading, `chevronsUpDown` 16 trailing; the label one line, truncated | `src/atoms/button/button.styles.ts:261-265`, `:291-295`; glyphs `src/atoms/icon/icon.glyphs.ts:1235`, `:377`; the 16 mic as the composer's tool glyph (`plans/ai-chat/phases/07-prompt-input.md:460`) and the 16 chevron as Select's disclosure (`src/atoms/select/select.styles.ts:288`) |
| Level bar | `Progress small` (4 web, 3 iOS and Android), `spacing["1.5"]` (6) below the trigger, the trigger's measured width | `src/atoms/progress/progress.styles.ts:26-32`; `src/style/tokens.ts:791` |
| Panel card | Popover `compact dense`, the menu panel | `src/style/menu-look.ts:29-40`; phase 44, step 2 |
| Panel width | the trigger's width, at least 256 (`xxs`) | `src/style/tokens.ts:975` |
| Search field, list, rows | Command's: search row 48; rows 38 web, 44 iOS, 48 Android; results scroll past 340 | `src/organisms/command/command.styles.ts:213-236`, `:263`, `:275`, `:102` |
| USB id | Command's `shortcut` text, 11/14 mono in the subtle ink | `src/organisms/command/command.styles.ts:242` |
| Chosen row | phase 44's trailing `check` in the row's glyph ink | phase 44, step 1 |
| Permission row | first, alone in its group: `mic` leading, `permissionLabel`; with `denied`, `circleAlert` leading and `deniedLabel` | `src/atoms/icon/icon.glyphs.ts:383` |

**Hand-off.** The hand-off draws no microphone picker. It is composed from the hand-off's `popover` and `command` definitions (`tools/v4/handoff/cv-kit-overlays.js:31`, `tools/v4/handoff/cv-kit-overlays.js:42`), and the parity tooling records it as a repository component (`tools/v4/repository-components.ts:42-50`).

**Skin per platform.** Neither iOS nor Material 3 ships an input picker control for apps, so it is the web look everywhere (design-language rule 4), drawn from the injected `Button`, `Popover`, `Command`, `Progress` and `Icon` of each platform (`docs/src/core/platform-skins.ts:34-35`, `:70-71`, `:100-101`). No `mic-selector.styles.ts`.

**Solid and glass.** The outline trigger stays bare on the web and the native Button takes its own material; the card is the dense floating layer; the level bar is a Progress rail on the control layer (CLAUDE.md, the control layer). In solid mode everything is each part's solid skin.

**Phone.** At the phone form factor the card is Popover's sheet. Phones usually have one built-in input; section 12, item 5 says when to show the component there.

## 6. Behaviour

**Opening.** As phase 44: a press on the trigger (Enter or Space on the web) opens a `Popover` anchored to the trigger with `compact`, `dense`, `panelWidth`, `accessibilityLabel`, `open` and `onOpenChange`, holding `Command embedded open filtered` with the controlled query, `searchPlaceholder` as prompt and name, `emptyMessage` (or `MIC_SELECTOR_TEXT.looking`, "Looking for microphones", while `pending` and no device is listed), and `autoFocus` on a fine pointer (`src/style/pointer.ts:38`). Opening asks for nothing.

**Rows.** `micGroups(devices, query, value, flags)` returns the Command groups: with `askPermission`, a first group of one row, `id` `"__permission"`, `icon` `mic` and `permissionLabel` (or `circleAlert` and `deniedLabel` with `denied`), shown whatever the query; then one group of devices, each row with `id` its `deviceId`, label `deviceName(device, unknownLabel)` (the label without its USB id, or `unknownLabel` when empty), `shortcut` the USB id, and `checked` on the chosen one. `deviceMatches` searches the shown name and the USB id, case-insensitively.

**Picking.** Choosing a device row calls `onValueChange(deviceId)` unless it is already the value, sets the value in uncontrolled use, closes the Popover, and focus returns to the trigger. Choosing the permission row calls `onRequestPermission()` and keeps the list open, focus in the search field; the app asks, then passes `askPermission={false}` and a named list, or `denied`.

**Live list.** A new `devices` array re-renders the open list; the highlight clamps to a visible row (`src/organisms/command/command.shared.tsx:225`) and focus stays in the field. A chosen id that leaves the list shows the placeholder on the trigger and stays the value; when it returns it is named again. Nothing is reported for either.

**Unsupported, disabled.** `unsupported` disables the trigger, sets `micOff` as its leading glyph, and names it "{accessibilityLabel}, not available". `disabled` disables it with its usual name.

**Level.** With `level` set, a `Progress small` with `value={level}` (clamped by Progress) renders `spacing["1.5"]` (6, `src/style/tokens.ts:791`) below the trigger, in a wrapper as wide as the trigger's measured width (nothing before the first measurement), with the decorative props `aria-hidden`, `accessibilityElementsHidden` and `importantForAccessibility="no-hide-descendants"`, as `src/atoms/button/button-attention.tsx:35` writes them. Progress eases each new level over 450 ms and snaps under Reduce Motion (`src/atoms/progress/progress.shared.tsx:271-286`).

**Keyboard map (web).**

| Keys | Where | Effect |
|---|---|---|
| Enter, Space | trigger | Opens the list, focus in the search field |
| Type | search field | Filters by name and USB id |
| ↓, ↑ | search field | Moves the highlight, stopping at the ends |
| Enter | search field | Picks the highlighted device and closes; on the permission row, asks for access and stays open |
| Tab, Shift+Tab | panel | Through the search field and the rows |
| Escape | panel | Closes; focus returns to the trigger |

Native: the rows are buttons for VoiceOver and TalkBack; the sheet's escape gesture and Android's back close it.

**Roles and names.** The trigger is a button with `expanded` and `haspopup="dialog"`, named `micTriggerName`: "Microphone, Studio Condenser", "Microphone, Select microphone", "Microphone, Select microphone, microphone access is blocked" (with `denied`, `MIC_TEXT.blocked`), or "Microphone, not available", joined as Select joins its name (`src/atoms/select/select.shared.tsx:361`). The panel is the Popover dialog named by `accessibilityLabel`; the field and list by `searchPlaceholder`; a device row is an option named by its text ("Studio Condenser 046d:0ab7"), chosen `checked`. The permission row is an option named by its text. The level bar is hidden. No live region: a list that changes while open is read as it is reached.

**Pointer and touch.** As phase 44: rows highlight on hover; the trigger brings its own states; the phone sheet holds the focus.

## 7. Motion

None of its own. The card's entrance and exit are the Popover's; the level bar's easing is Progress's existing 450 ms transition with its Reduce Motion snap. No loop, no tunable file, no tuning-harness obligation.

## 8. Work breakdown

Follow `briefs/kit-conventions.md` section 14.2; the steps below name what is specific to this phase. Phases 44 and 45 have landed, so `CommandItem.id`, `CommandItem.checked`, `PopoverProps.dense` and `MIC_TEXT` exist.

1. **Logic.** Create `src/organisms/mic-selector/mic-selector.logic.ts`, pure, no React Native import: `splitUsbId(label)` returning `{ name, usbId }` for a trailing parenthesised `xxxx:xxxx` of hex digits and `{ name: label, usbId: undefined }` otherwise; `deviceName(device, unknownLabel)`; `deviceMatches(device, query, unknownLabel)`; `micGroups(devices, query, value, { askPermission, denied, permissionLabel, deniedLabel, unknownLabel })` returning `CommandGroup[]`; `micTriggerName({ purpose, chosen, placeholder, denied, unsupported })`; and `MIC_SELECTOR_TEXT`, the component's English defaults in one place: `{ purpose: "Microphone", placeholder: "Select microphone", search: "Search microphones", empty: "No microphones found", looking: "Looking for microphones", denied: "Couldn't access the microphone", unknown: "Unknown microphone", unavailable: "not available" } as const`. It imports `MIC_TEXT` (`allow`, `blocked`) from `../../molecules/speech-input/speech-input.logic.js`.
2. **Shell.** Create `src/organisms/mic-selector/mic-selector.shared.tsx`: the two public types with the JSDoc of section 4; `sizeOf(p)` exported; `MicSelectorParts { Button, Popover, Command, Progress, Icon }`, each defaulting to the web build, in the form of `PopoverParts` (`src/atoms/popover/popover.shared.tsx:164-166`); `createMicSelector(parts)` returning the component: an `AnatomyScope`; a root `View` with the HUG style (FILL with `block`); the trigger wrapper with its ref, `useMeasuredWidth` and the Trigger part; the trigger `Button outline` with `iconLeft` `mic` or `micOff`, `iconRight` chevron, the label (the chosen name or the placeholder, one line), `expanded`, `haspopup="dialog"`, the size, `block`, `disabled={props.disabled || props.unsupported}`, the name and `testID`; the level wrapper of section 6; and the `Popover` with the embedded `Command` and the row routing of section 6, the permission row keeping the Popover open. The Command takes `testID` as `${testID}-panel`, so its list is `${testID}-panel-results`.
3. **Entries.** `mic-selector.tsx` (`export const MicSelector = createMicSelector();` with the JSDoc summary), `mic-selector.ios.tsx` (`createMicSelector({ Button, Popover, Command, Progress, Icon })` from `../../atoms/button/button.ios.js`, `../../atoms/popover/popover.ios.js`, `../command/command.ios.js`, `../../atoms/progress/progress.ios.js`, `../../atoms/icon/icon.ios.js`), and `mic-selector.android.tsx` likewise with `.android.js`, each re-exporting the two types.
4. **Barrel.** Add `export * from "./mic-selector/mic-selector.js";` to `src/organisms/index.ts` in alphabetical place.
5. **Glyphs.** None new. The organism writes no text style and no corner of its own (Button, Popover, Command and Progress draw them), so `tools/tokens/type-roles.ts` and `tools/tokens/shape-roles.ts` take no entry for it.
6. **Page.** Create `src/organisms/mic-selector/mic-selector.md` (`briefs/kit-conventions.md` section 10.1).
   - Intro: what it is; that the app lists devices, asks for access and records, following SpeechInput's capture contract (link `components/speech-input`); that the kit asks for nothing.
   - Usage: the first example of section 4.
   - Variants, one fence each: "Asking for access" (a `Stateful`, `docs/src/core/live-state.tsx:43`, holding the list with empty labels and `askPermission`; `onRequestPermission` fills the labels and clears `askPermission`), "Access refused" (`askPermission denied`), "Input level" (`level={0.45}`), "Unknown names" (devices with empty labels and `unknownLabel`), "Small trigger" (`small`), "Unavailable" (`unsupported`), "With a label" (inside `Field label="Microphone"`, `src/molecules/field/field.shared.tsx:38`).
   - A "Listing devices" section with non-live listings for the web: `navigator.mediaDevices.enumerateDevices()` filtered to `kind === "audioinput"` and to a non-empty `deviceId`, the "default" and "communications" duplicates dropped, a `devicechange` listener that re-lists, `getUserMedia({ audio: true })` in `onRequestPermission` with its tracks stopped once names are listed, a refusal setting `denied`, recording with `{ deviceId: { exact: value } }`, and a level from an analyser node. A sentence in an `<!-- only: ios android -->` block: list inputs through the app's audio module where it offers them, and pass `unsupported` where it does not.
   - Do and Don't: a visible `Field` label against a bare trigger; filtering duplicates in the app against showing "Default - Studio Condenser" and "Studio Condenser"; asking for access from the permission row against asking on page load.
   - No example names a mobile platform or a vendor's device (DECISIONS section 9): device labels are generic ("Built-in Microphone", "Wireless Headset"). Examples pass no style.
7. **Docs registration.**
   - `docs/src/core/data/components.ts`: `{ slug: "mic-selector", name: "MicSelector", category: "Organisms" }` directly after the `speech-input` row and before the `flow-editor` row (`docs/src/core/data/components.ts:11` today).
   - `docs/src/data/nav.config.json`: `{ "slug": "mic-selector", "label": "MicSelector", "icon": "usb" }` after the `speech-input` entry of "Surfaces & data" (the group's `chat` entry is at `docs/src/data/nav.config.json:494` today; `docs/src/data/nav.ts:9-11` maps the name). `bun run --cwd docs check:nav`.
   - `docs/src/core/live-scope.ts`: add `MicSelector` to the kit import (`docs/src/core/live-scope.ts:3-141`) and to `LIVE_SCOPE` (`docs/src/core/live-scope.ts:159`).
8. **Repository filing.** In `tools/v4/repository-components.ts`, written inside the object literal directly after the `speech-input` entry and before `flow-editor` (`tools/v4/repository-components.ts:42-50`). No `w`: it hugs, and the derivation reads only `w: "fill"` (`tools/v4/derive-detail-specs.ts:290`).

    ```ts
    "mic-selector": {
      section: "Surfaces & data",
      after: "speech-input",
      props: "MicSelectorProps",
      tier: "organism",
      spec: {
        k: "accessibilityLabel=Microphone;placeholder=Select microphone;@Size:-|small|large;askPermission?;denied?;unsupported?;block?;disabled?",
        st: "-|hover|focus|disabled",
        an: ["Trigger", "Level", "Panel"],
        kb: "mic-selector",
      },
    },
    ```

    And in `REPOSITORY_KEYBOARD`, directly after the `speech-input` place (phase 45 adds no row, so after the `voice-selector` row) and before `flow-editor` (`tools/v4/repository-components.ts:53-55`):

    ```ts
    "mic-selector": [
      ["Enter · Space", "Opens the list from the trigger, focus in the search"],
      ["Type", "Filters by device name and USB id"],
      ["ArrowUp · ArrowDown", "Moves the highlighted device"],
      ["Enter", "Picks the device and closes; on the permission row, asks for access and stays open"],
      ["Escape", "Closes, focus returns to the trigger"],
    ],
    ```

    Then `bun run v4:specs`.
9. **The card.** The subsection below. Then `bun tools/v4/derive-showcase.ts`.
10. **Generate.** `bun run docs:gen`.
11. **Platform references.** Add to `PLATFORM-REFERENCES.md`, after the `speech-input` row: `| mic-selector | Shared | Built | (none: iOS has no input picker control for apps; the audio session's preferred input is an API, and the microphone mode is a Control Center setting) | (none: Material 3 has no input device picker component; a device list is composed from list items in a dialog or sheet) | [mic-selector (Web)](https://www.shadcn.io/ui/mic-selector) (shadcn.io Mic Selector: a trigger naming the chosen microphone that opens a searchable, live list of audio inputs, with a permission row) |`.
12. **Three-up.** `docs/src/core/platform-skins.ts`: import `MicSelector as MicSelectorIOS` from `../../../src/organisms/mic-selector/mic-selector.ios.js` and the Android twin (the Progress imports at `docs/src/core/platform-skins.ts:70-71` are the form), and add both to the two tables (`docs/src/core/platform-skins.ts:140`, and the Android table's matching line). `bun run --cwd docs check:skins`.
13. **Public API.** `tools/api/manifest.ts`: `MicSelector: { kind: "component", docs: "components/mic-selector" }`, `MicSelectorProps` and `MicSelectorDevice` as `{ kind: "type", docs: "components/mic-selector" }`, in the form of the Command entries (`tools/api/manifest.ts:297-300`). `bun run check:api --write-snapshot`, then `bun run check:api`.
14. **Materials.** `tools/materials/manifest.ts`, in the form of the Popover entry (`tools/materials/manifest.ts:41`): `{"name": "MicSelector", "tier": "organisms", "family": "mic-selector", "docsRoute": "components/mic-selector", "roles": ["liquid"], "target": "L dense floating option panel through Popover; the trigger and the level rail are kit controls that own their material; row text stable", "unpaintedVariants": "The outline trigger stays bare on the web; no pane of the component's own.", "verification": ["solid-appearance", "glass-appearance", "mode-switch", "accessibility-fallback", "runtime-capability", "semantic-state", "open-surface"]}`. `bun run check:materials`.
15. **Interactions and overlays.** `tools/interactions/registry.ts`: add `"mic-selector"` to `inventory` (`tools/interactions/registry.ts:3-5`) and evidence rows `{ id: "mic-selector-pick", components: ["mic-selector"], layer: "unit-web", file: "test/mic-selector.test.tsx", test: "picking a device reports its id, closes and returns focus to the trigger" }` and `{ id: "mic-selector-permission", components: ["mic-selector"], layer: "unit-web", file: "test/mic-selector.test.tsx", test: "the permission row asks the app for access and keeps the list open" }`. `e2e/support/overlay-recipes.ts`: a `mic-selector` recipe in the form of Popover's (`e2e/support/overlay-recipes.ts:86-94`): `open: clickButton(/^Microphone,/)`, `trigger: (_page, stage) => webButton(stage, /^Microphone,/)`, `role: "dialog"`, `adds: 1`, `expands: true` (the trigger carries `expanded`), `restoresFocus: true`, `inWindowLayer: true`. `e2e/support/state-recipes.ts`, in the form of the Popover entry (`e2e/support/state-recipes.ts:2185-2187`): `"mic-selector": { disabled: disabled("unavailable", byRole("button", "Microphone, not available")), open: open("default", overlay("mic-selector"), ALL_ROWS, viaRecipe("mic-selector")) }`. No focus or pressed recipe: the trigger is a kit `Button`, and a recipe on a control another kit component renders answers nothing and fails the coverage test (`tools/audit/state-recipes.test.ts:383` onward). The shell writes `disabled={props.disabled || props.unsupported}` on the trigger tag, so the signal reader sees which props disable it. The open recipe needs `"mic-selector": "MicSelector"` in `OPENED_EXPORT` (`tools/audit/state-recipes.test.ts:75-94`). The shell does not read `useHover`, so `tools/audit/state-recipes.test.ts:152` is unchanged. `bun run check:interactions`, `bun test ./tools/audit/state-recipes.test.ts`.
16. **Audit plan.** `tools/audit/plan-specifics.ts`, in the form of the command row (`tools/audit/plan-specifics.ts:273`): `{ slug: "mic-selector", families: ["pickers"], native: "DF / DF (neither platform ships an input picker; the platform Button, Popover, Command and Progress parts stay)", specifics: ["the app's live device list re-renders an open list", "permission row asks and stays open; denied asks again", "unplugged choice shows the placeholder and keeps the value", "USB id split off and muted", "level bar hidden from assistive tech"] }`.
17. **Axes.** `tools/axes/registry.ts`: import `sizeOf as micSelectorSize` from `../../src/organisms/mic-selector/mic-selector.shared.tsx` and add `subject({ id: "MicSelector.size", components: ["MicSelector"], pages: ["mic-selector"], resolver: "src/organisms/mic-selector/mic-selector.shared.tsx#sizeOf", members: SIZES, resolve: micSelectorSize })` in the form of `Button.size` (`tools/axes/registry.ts:248`). `bun run axes:record`.
18. **Smoke and anatomy suites.** `test/skins-smoke.test.tsx`: `{ name: "MicSelector", dir: "organisms/mic-selector", file: "mic-selector", props: { defaultOpen: true, askPermission: true, level: 0.4, devices: [{ deviceId: "a", label: "Studio (046d:0ab7)" }, { deviceId: "b", label: "" }] } }` in the form of the Command row (`test/skins-smoke.test.tsx:354`). `test/anatomy-parts-data.test.tsx`: an open selector with `level` registers `["Level", "Panel", "Trigger"]` (the CodeBlock case at `test/anatomy-parts-data.test.tsx:28-29` is the form).
19. **Tests.** Section 10.
20. **Generated references.** `bun run agent-docs:gen`.
21. **Size.** Build and measure the three bundles before and after against `JS_MAX_GZIP` (`scripts/check-size.ts:153`); raise it in the same commit, with the measured figures in the file's comment form, only if the kit crosses it.
22. **Changeset.** Create `.changeset/mic-selector.md`, `"@nannier/canvas": minor`: "Add MicSelector, a new public organism: a trigger naming the chosen microphone that opens a searchable list of the audio inputs the app passes, updated live, with a permission row the app answers, a refused state, unknown-name and USB id handling, an optional input level bar, and a sheet on phones. The app lists devices, asks for access and records. Minor justification: a new public component (MicSelector) with its types (MicSelectorProps, MicSelectorDevice)."
23. **Verify** (section 10) and commit with the repository's author identity. The report ends with the Preview block for `components/mic-selector`.

### Joining the `c-voice` card

Phase 42 created the card (DECISIONS section 9). In `REPOSITORY_CARDS` (`tools/v4/repository-components.ts:82-93`), on `c-voice`, append `"mic-selector"` to `links` and `"MicSelector"` to `groupNames`. The card's links are then transcription, audio-player, voice-selector, speech-input and mic-selector, the list DECISIONS section 9 gives.

The scene in `VoiceCard` (`docs/src/sections/data.tsx`) is left alone: the card plays a spoken reply and follows its transcript, and a device picker has no part in that demo. The card's link takes the reader to the page.

## 9. Chat integration

Nothing in Chat changes in this phase. The microphone is a device setting, so its usual place is the app's settings or a voice mode's setup, read by the app when `SpeechInput`'s `onStart` starts recognition (phase 45): the app passes the chosen `deviceId` to its recognizer or recorder.

`MicSelector small` also meets phase 07's rule for the `tools` slot (`plans/ai-chat/phases/07-prompt-input.md:473-480`): a 32 px `Button` trigger, no content pane and no text field in the composer (the search field is in the overlay), named by itself. An app that lets the user switch microphones mid-conversation may put it beside the microphone:

```tsx
<Chat
  messages={messages}
  value={draft}
  onChangeText={setDraft}
  onSend={() => send(draft)}
  tools={
    <>
      <MicSelector small devices={inputs} value={deviceId} onValueChange={setDeviceId} disabled={listening} />
      <SpeechInput ghost listening={listening} onListeningChange={setListening}
        onStart={() => recognizer.start({ deviceId })} onStop={recognizer.stop} />
    </>
  }
/>
```

- The tools region packs its children from the leading edge and wraps them (phase 07), so the two sit side by side with no wrapper of the app's.
- Tab order: remove buttons, editor, attach, the microphone picker, the microphone, send or stop.
- The app disables the picker while listening, because a recognizer bound to one device does not move to another mid-phrase.

## 10. Tests and verification

Create `test/mic-selector.logic.test.ts`:

- `splitUsbId` splits "Studio Condenser (046d:0ab7)" into "Studio Condenser" and "046d:0ab7", and leaves "Headset (USB)", "Mic (1)" and a label with no parentheses whole.
- `deviceName` falls back to `unknownLabel` for an empty label and drops the USB id.
- `deviceMatches` finds a device by its shown name and by its USB id, case-insensitively, and an unnamed device by `unknownLabel`.
- `micGroups` puts the permission row first only with `askPermission`, shows it whatever the query, uses `deniedLabel` and `circleAlert` with `denied`, marks only the chosen device `checked`, and keys each row by its `deviceId`.
- `micTriggerName` gives "Microphone, Studio Condenser", "Microphone, Select microphone", the blocked clause with `denied`, and "Microphone, not available".

Create `test/mic-selector.test.tsx` (web):

- "picking a device reports its id, closes and returns focus to the trigger" (the evidence title in step 15).
- "the permission row asks the app for access and keeps the list open" (the evidence title in step 15).
- "a refused permission row asks again".
- "a new device list re-renders the open list and keeps a valid highlight and the focus".
- "an unplugged choice shows the placeholder, keeps the value and is named again when it returns, with no report".
- "picking the chosen device closes without reporting".
- "opening asks for nothing".
- "the level bar is as wide as the trigger and hidden from assistive tech".
- "unsupported disables the trigger and names why".
- "pending with no devices shows Looking for microphones".
- "the list is at least 256 wide and as wide as a wider trigger".
- "accepts device objects with extra fields": devices carrying `kind` and `groupId` beside `deviceId` and `label`, as a browser's `MediaDeviceInfo` does, list and pick by `deviceId`. (That `MediaDeviceInfo` is assignable at the type level is not checked by a test: no tsconfig covers `test/`; see Not verified.)

Focused commands: `bun test ./test/mic-selector.logic.test.ts ./test/mic-selector.test.tsx ./test/command.test.tsx ./test/popover.test.tsx ./test/dense-overlays.test.tsx ./test/skins-smoke.test.tsx ./test/anatomy-parts-data.test.tsx ./test/docs-showcase.test.ts ./test/docs-library.test.ts ./test/detail-presentation.test.ts ./test/axes.test.ts ./test/platform-references.test.ts ./test/docs-platform-content.test.ts ./tools/audit/checklists.test.ts ./tools/docgen/doc-structure.test.ts`, `bun run typecheck`, `bun run --cwd docs typecheck`, `bun run --cwd docs check:nav`, `bun run --cwd docs check:skins`, `bun run check:docs-components`, `bun run v4:specs:check`, `bun run check:api`, `bun run check:materials`, `bun run check:interactions`, `bun run axes:record`, `bun test ./tools/audit/state-recipes.test.ts`.

Visual matrix, by eye, at `components/mic-selector` and the Data page's Voice card: web, iOS and Android; light and dark; solid and glass; a phone width (390) and a desktop width (1440). Check the trigger truncating a long device name, the list matching a wide trigger and holding 256 under a narrow one, the permission and refused rows, the muted USB id, the check on the chosen row, the level bar's width and its easing, the sheet on a phone with no keyboard raised, the three-up with each platform's parts, and VoiceOver and TalkBack reading the trigger and the permission row. In a real browser on localhost, wire the page's listing once: plug and unplug a USB microphone with the list open, and refuse then allow the permission.

## 11. Acceptance criteria

- [ ] `MicSelector`, `MicSelectorProps` and `MicSelectorDevice` are exported from the package root and all three entries; the logic file is exported from neither `src/style/public.ts` nor the root.
- [ ] The kit calls no device API and asks for nothing on mount or open; `onRequestPermission`, `askPermission`, `denied`, `unsupported` and `pending` behave as section 6 says, with phase 45's meanings.
- [ ] Picking reports the device id once, closes and returns focus; the permission row keeps the list open.
- [ ] A changing `devices` array updates an open list without losing focus; an unplugged choice keeps its value with no report.
- [ ] Unnamed devices read `unknownLabel`; a trailing USB id is shown apart, muted and searchable.
- [ ] The list is as wide as the trigger and at least 256; a sheet on a phone with no autofocus on a coarse pointer.
- [ ] The level bar appears only with `level`, as wide as the trigger, hidden from assistive tech.
- [ ] HUG trigger with `block`; size precedence `small` > `large`; `style` is `LayoutStyle`; no string enum.
- [ ] The iOS and Android entries inject their Button, Popover, Command, Progress and Icon; the three-up registers both.
- [ ] No existing component changes in this phase.
- [ ] Docs page with its listing, nav, live scope, repository entry after `speech-input`, keyboard table, `c-voice` joined, platform reference row, three-up, API manifest, materials, interactions, overlay recipe with `expands`, state recipes for `disabled` and `open` only with the `OPENED_EXPORT` entry, audit plan, axes subject, smoke and anatomy rows, changeset.
- [ ] Every test in section 10 passes; the focused commands are clean.

## 12. Risks and open questions

1. **The app owns the device list.** shadcn.io's component lists devices, listens for changes and asks for permission itself. Recommended: Canvas takes them as data and callbacks, per DECISIONS section 10 and section 12, item 3: `navigator.mediaDevices` exists only in browsers, React Native has no device-listing API, and a kit hook around it would be a web-only escape hatch (CLAUDE.md, the React-Native-everywhere principle). The page's listing gives web apps the dozen lines shadcn.io's hook held.
2. **Depends on 44 as well as 45.** DECISIONS section 2 lists 46 depending on 45 only. Recommended: depend on both. The composition and the `CommandItem` `id` and `checked` fields are phase 44's, and building a second copy here is what DECISIONS section 5's closing rule forbids ("it does not build a private copy"). Phases land in number order, so the order is unchanged.
3. **Fewer keys than shadcn.io.** Ctrl+N, J, P and K, Home and End are not added, as in phase 44, section 12, item 4: Command has none of them and Home and End belong to the text field's caret.
4. **The level bar's semantics and easing.** A `Progress` is a `progressbar`, and a loudness meter is not progress. Recommended: hide it from assistive tech, because a value read many times a second is noise and the app's own recording state is what a screen reader needs; and keep Progress's 450 ms easing, which smooths a level updated ten or twenty times a second, snapping under Reduce Motion. If the owner wants a real meter role or a faster response, that is a `Progress` extension (a `meter` boolean with its own role and no easing) in its own patch.
5. **On phones.** A phone usually has one built-in input, and its headset routes are chosen by the system. Recommended: the page says to show the component where the app's audio module lists more than one input, and to pass `unsupported` or leave it out otherwise; the component itself behaves the same on every platform.
6. **No hover opening.** Recommended: dropped. A picker that opens on hover moves the reader's place unasked, and DECISIONS section 5 gives hover opening on `Popover` to phase 19 for previews; if an app needs it, a later patch can pass that option through.
7. **The USB id in the shortcut slot.** Command's trailing mono `shortcut` text is the muted, trailing text shadcn.io draws, so no new row field is added. Its name joins the row's text ("Studio Condenser 046d:0ab7"). Recommended: accept; a separate `detail` field on `CommandItem` would draw the same thing.
8. **Strings.** Every visible string is a prop except "Looking for microphones" and "not available", and the blocked clause from phase 45's `MIC_TEXT`. All the English defaults live in `MIC_SELECTOR_TEXT` (step 1) and `MIC_TEXT`, so none is written inline in the shell. Recommended: as phases 43 to 45, leave label props for those three to the localisation pass; the props cover the strings shadcn.io's Labels demo localises.
9. **The panel's width in anchor mode.** Popover measures a trigger only when it renders its own (`src/atoms/popover/popover.shared.tsx:283`). Recommended: the shell measures its trigger and passes `panelWidth`, at least 256 so short device names still give a usable search field; no Popover change.
10. **An organism, not a molecule.** DECISIONS section 2 files 46 under `src/molecules/mic-selector/`; the tier is provisional and confirmed by composition (`briefs/kit-conventions.md` section 1.1). Recommended: `src/organisms/mic-selector/`, because the component is phase 44's composition (a `Button` trigger, `Popover dense` and an embedded `Command`), which phase 44 files as an organism (`plans/ai-chat/phases/44-voice-selector.md:9`), and it injects the organism `Command`.

Not verified while planning:

- That every browser the docs support reports `devicechange` while a page has no microphone access (the listing's re-list).
- Which React Native audio modules list input devices on iOS and Android, and with what API.
- That the Command row's accessible name includes its `shortcut` text on every platform.
- That Command's deferred `autoFocus` wins over Popover's panel focus in an anchored card (shared with phase 44).
- Bundle size; nothing was built or measured.
- That the DOM library's `MediaDeviceInfo` type is assignable to `MicSelectorDevice` under the kit's `bun run typecheck` (the shape matches by its two string fields).
