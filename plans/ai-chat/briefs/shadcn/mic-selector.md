# shadcn.io facts: Mic Selector

Behaviour reference only. Source page: https://www.shadcn.io/ui/mic-selector (read 2026-12-05; fetched: true). Kind on shadcn.io: **component**.
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

A trigger button showing the chosen microphone that opens a searchable popover of all audio inputs the browser sees, kept live as hardware comes and goes. It returns the chosen deviceId; recording from it is the app's job. Use before recording when multiple mics may be present.

## Parts and props

### MicSelector

Root: Popover containing a Command; owns device list, permission state and selection.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `open` | `boolean` |  | Controlled open. |
| `defaultOpen` | `boolean` | false | Initial open. |
| `onOpenChange` | `(open: boolean) => void` |  | Open/close callback. |
| `value` | `string` |  | Selected deviceId, controlled. |
| `defaultValue` | `string` |  | Initial deviceId. |
| `onValueChange` | `(value: string) => void` |  | Called with deviceId picked. |
| `devices` | `MicSelectorDevice[] ({deviceId,label})` |  | Replace the browser's list (tests/previews); skips the Allow microphone access row. |
| `unknownLabel` | `string` | "Unknown microphone" | Name for unlabeled devices (list, trigger, search). |
| `modal` | `boolean \| "trap-focus"` | false | Popover modality. |
| `actionsRef, children, defaultTriggerId, triggerId, handle, onOpenChangeComplete` | `Base UI popover props` |  | Standard popover plumbing. |

### MicSelectorTrigger

Button naming the current mic or the placeholder; opens popover.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `openOnHover, delay (300), closeDelay (0)` | `boolean/number` |  | Hover-open options. |
| `render, nativeButton, handle, id, payload, className` | `misc` |  | Standard. |

### MicSelectorValue

Text showing selected mic label.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `placeholder` | `string` | "Select microphone..." | Shown before selection. |
| `className` | `string` |  | Classes. |

### MicSelectorContent

Popover popup matching trigger width (via --anchor-width).

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` | `string` | "Microphone" | Screen-reader popover name. |
| `initialFocus / finalFocus` | `boolean \| ref \| function` |  | Focus management on open/close. |
| `lang` | `string` |  | Language for popover rendered outside the page wrapper (used in Labels demo). |
| `render, className` | `misc` |  | Standard. |

### MicSelectorInput

Search field.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `placeholder` | `string` |  | Customizable (Labels demo). |
| `asChild` | `boolean` |  | Merge onto child. |

### MicSelectorList

Renders one item per microphone itself, plus the permission/error row.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `permissionLabel` | `string` | "Allow microphone access" | Row asking for permission, shown until allowed. |
| `errorLabel` | `string` | "Couldn't access the microphone" | Row text after asking failed; picking asks again. |
| `asChild, className` | `misc` |  | Standard. |

### MicSelectorEmpty

Child of list shown when search matches nothing.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `asChild` | `boolean` |  | Merge onto child. |

### MicSelectorItem

One microphone row; data-checked when selected.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` | `string` |  | The device's deviceId. |
| `asChild` | `boolean` |  | Merge onto child. |

### MicSelectorLabel

Names a device; strips and mutes a trailing USB vendor:product id like (046d:0ab7).

| Prop | Type | Default | Notes |
|---|---|---|---|
| `device` | `{ deviceId: string; label: string }` |  | Device to name. |
| `unknownLabel` | `string` | "Unknown microphone" | Fallback name. |
| `className` | `string` |  | Classes. |

### useAudioDevices

Hook, called inside MicSelector, returning the browser's microphones even when a devices prop overrides the list.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `devices` | `MediaDeviceInfo[]` |  | Audio inputs, re-listed on each devicechange. |
| `hasPermission` | `boolean` |  | Whether page may use mic so names are available. |
| `loadDevices` | `() => Promise` |  | Asks for mic then re-lists with names. |
| `loading` | `boolean` |  | Whether listing is in progress. |
| `error` | `Error \| null` |  | Why listing failed or access refused. |

## States

- Popover open/closed
- Permission not yet granted: first row Allow microphone access
- Permission refused/failed: row becomes Couldn't access the microphone, picking asks again (browser may refuse silently)
- Loading device list
- Devices listed with names (permission granted)
- Selected device row: check and aria-current
- Selected mic unplugged: trigger shows placeholder but value keeps deviceId; plugging back in names it again; onValueChange not called
- Unnamed device: shows Unknown microphone
- Search empty: MicSelectorEmpty
- Custom devices prop: skips permission row

## Behaviour rules

- Listing devices asks for nothing, but browsers hide names (and often the devices) until the page has mic permission; until then the list starts with the Allow microphone access row; picking it triggers the permission prompt and the list refills with names.
- Neither page load nor opening the list prompts for the mic.
- Re-lists on browser devicechange events so plugging/unplugging updates live (component owns).
- Only devices with an id are listed; Chrome adds a 'default' entry (and Communications on Windows) so the same mic may appear twice; no option to hide entries (filter via enumerateDevices and pass devices).
- Picking a device calls onValueChange(deviceId) and closes the popover, returning focus to the trigger.
- Enter on the permission row requests access and keeps the list open.
- Recording is the app's job: getUserMedia({ audio: { deviceId: { exact } } }); exact fails when unplugged; Input level demo stops tracks when picking another or leaving.
- Device ids are stable per site so app can persist and restore as value.
- Popover matches trigger width via --anchor-width, no ResizeObserver.
- App owns selected value (controlled or default); component owns device list/permission.

## Keyboard and accessibility

- Trigger is a button named by the selected mic or placeholder; popover opens with focus in search; popover named Microphone (title)
- Arrow keys move highlight while focus stays in input; selected item aria-current
- Keys: Enter/Space on trigger opens; ArrowDown/Up (stay at ends), Ctrl+N/J, Ctrl+P/K, Home, End, Enter picks or requests access, Escape closes and returns focus to trigger
- Page advises a visible label (e.g. Microphone) beside the trigger
- Labels demo shows localized strings for all text including screen-reader-only ones

## Composed from

- Popover
- Command
- Button
- Input Group, Tooltip, Field (with-other-components)

## Dependencies

- navigator.mediaDevices.enumerateDevices and devicechange event (component)
- getUserMedia for permission (component) and recording (app/example)
- MediaDeviceInfo
- Base UI Popover (component)
- Web Audio analyser for the input-level bar (Input level demo only; inferred)

## Browser-only mechanisms

- navigator.mediaDevices enumeration, devicechange event and permission prompt
- MediaDeviceInfo label hiding until permission
- Chrome default/communications duplicate entries
- Popover portal and anchor-width CSS variable
- Hover-open trigger
- HTTPS secure-context requirement

## Data shapes

- MicSelectorDevice: { deviceId: string; label: string } (MediaDeviceInfo compatible)
- useAudioDevices return: { devices, hasPermission, loadDevices, loading, error }
- Value: deviceId string

## Examples on the page

- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]

## AI Elements equivalent

AI SDK Elements Mic Selector (components/ai-elements/mic-selector). Same parts and value/open props. Differences: MicSelectorList takes no function (renders items itself; keep MicSelectorEmpty child); opening does not request mic, the permission row does; useAudioDevices reads the surrounding MicSelector; popoverOptions removed and width matches trigger without ResizeObserver.

## Notes

Speech Input page confirms Speech Input does not use the selected device without editing its getUserMedia call.

## Unverified

- The Input level demo's loudness measurement mechanism (likely Web Audio) is inferred; page only says a bar follows loudness
- Exact formatting of the muted USB id beyond the example
- Install command not visible (requires sign-in)
