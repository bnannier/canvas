# shadcn.io facts: Voice Selector

Behaviour reference only. Source page: https://www.shadcn.io/ui/voice-selector (read 2026-12-05; fetched: true). Kind on shadcn.io: **component**.
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

A searchable dialog of text-to-speech voices where users pick the assistant's voice. Each row can have a play-preview button plus gender, accent and age attributes. It plays no audio itself; app supplies playback. For three or four voices the page suggests a Select.

## Parts and props

### VoiceSelector

Root: a Command inside a Base UI Dialog; holds open and value state.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `open` | `boolean` |  | Controlled open. |
| `defaultOpen` | `boolean` | false | Initial open. |
| `onOpenChange` | `(open: boolean) => void` |  | Open/close callback (Escape, outside click, pick). |
| `value` | `string` |  | Picked voice value, controlled. |
| `defaultValue` | `string` |  | Initial voice. |
| `onValueChange` | `(value: string) => void` |  | Called with picked voice value; dialog closes. |
| `modal` | `boolean \| "trap-focus"` | true | Base UI dialog modality. |
| `disablePointerDismissal` | `boolean` | false | Prevent outside-press close. |
| `actionsRef` | `RefObject<DialogRoot.Actions>` |  | Imperative unmount/close. |
| `onOpenChangeComplete` | `(open: boolean) => void` |  | After animations. |
| `children` | `ReactNode \| render function` |  | Dialog content. |
| `defaultTriggerId / triggerId / handle` | `string \| DialogHandle` |  | Base UI trigger association (external triggers). |

### VoiceSelectorTrigger

Opens the dialog; takes your button through render.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `render` | `ReactElement \| function` |  | Replace host element (e.g. a Button). |
| `nativeButton` | `boolean` | true | Render concern. |
| `handle / id / payload` | `misc` |  | Base UI trigger association. |

### VoiceSelectorContent

Dialog popup with title/description for screen readers.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` | `string` | "Voice Selector" | Dialog title (screen-reader only). |
| `description` | `string` | "Search for a voice and pick one." | Dialog description. |
| `size` | `sm\|md\|lg\|xl\|2xl...6xl\|fullscreen` | lg | Dialog size. |
| `bottomStickOnMobile` | `boolean` | false | Stick to bottom on mobile. |
| `showCloseButton` | `boolean` | false | Close button top-right. |
| `positionerClassName` | `string` |  | Positioner classes. |
| `render / className` | `misc` |  | Standard. |

### VoiceSelectorInput

Search field; accessible name from placeholder.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `asChild` | `boolean` |  | Merge onto child. |

### VoiceSelectorList

Scrollable listbox.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `asChild` | `boolean` |  | Merge onto child. |
| `className` | `string` |  | Classes. |

### VoiceSelectorEmpty

Shown when search matches nothing.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `asChild` | `boolean` |  | Merge onto child. |

### VoiceSelectorGroup

Group of items with heading.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `heading` | `string` |  | Group heading (used in demo). |
| `asChild` | `boolean` |  | Merge onto child. |

### VoiceSelectorItem

One voice row; picks the voice on select; shows a check when picked (data-checked).

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` | `string` |  | Voice value (used in demo, searched). |
| `keywords` | `string[]` |  | Extra search terms (used in demo). |
| `asChild` | `boolean` |  | Merge onto child. |
| `className` | `string` |  | Classes. |

### VoiceSelectorShortcut

Text hint like Alt+1 on a row; purely visual, listener is app's.

### VoiceSelectorSeparator

Separator between groups.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `asChild` | `boolean` |  | Merge onto child. |

### VoiceSelectorGender

Symbol for gender, read aloud as its word.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` | `VoiceSelectorGenderValue (male, female, transgender, androgyne, non-binary, intersex)` |  | Unknown/missing shows a small circle; word still read to screen readers. |
| `className` | `string` |  | Classes. |

### VoiceSelectorAccent

Flag emoji for accent (35 accents, american to vietnamese); unknown accent shows its name as text; children replace drawing and hidden name.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` | `string` |  | Accent such as british. |
| `className` | `string` |  | Classes. |

### VoiceSelectorAge

Age text span.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Classes. |

### VoiceSelectorName

Voice name span.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Classes. |

### VoiceSelectorDescription

Voice description span.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Classes. |

### VoiceSelectorAttributes

Row of attribute chips (gender, accent, age, tone).

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Classes. |

### VoiceSelectorBullet

Bullet separator between attributes.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Classes. |

### VoiceSelectorPreview

Play/pause button per row; calls onPlay; does not pick the voice.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `onPlay` | `() => void` |  | Called on press; app plays or pauses sample. |
| `playing` | `boolean` |  | Shows pause icon instead of play. |
| `loading` | `boolean` |  | Shows spinner; keeps focus and ignores presses. |
| `label` | `string` | "preview" | Voice name: button label becomes Play Alloy / Pause Alloy. |
| `size` | `Button sizes` | md | Button size. |
| `variant` | `Button variants` | default | Button variant. |
| `clickEffect, focusableWhenDisabled, isLoading, nativeButton, pill, render, className` | `misc` |  | Button passthroughs. |

### useVoiceSelector

Hook exposing the selector's context (no props documented).

## States

- Dialog open/closed (controlled or not)
- Voice picked: row shows a check (data-checked), aria-current
- Search filtering: items matched by value and keywords; Empty shown when none
- Preview: idle (play icon), loading (spinner, presses ignored, keeps focus), playing (pause icon)
- Highlighted row via arrow keys while focus stays in input
- Closing the dialog stops the sample (app code in demo)

## Behaviour rules

- Trigger opens a modal dialog with focus in the search field; focus returns to previous element on close.
- Typing filters the list by each item's value and keywords (e.g. 'british' finds a voice via keywords).
- Arrow keys move a highlight while focus stays in the field; Enter picks the highlighted voice, calls onValueChange with the value string, and closes the dialog.
- Preview button calls onPlay only; app plays the sample and sets loading/playing; press never picks the voice (also not via Enter/Space).
- App owns playing state: demo toggles a single playing id; closing dialog stops sample.
- Escape, outside click or a pick closes the dialog and reports through onOpenChange; open can be controlled so any external button opens it.
- Shortcuts: VoiceSelectorShortcut only displays a hint; app writes key listener (demo: Alt+1..4 picks voice while open).
- Store the value not the label; send value to generateSpeech as the voice.
- Previews should be pre-generated per voice and cached, not generated each press.

## Keyboard and accessibility

- Modal dialog titled Voice Selector (screen-reader only) with description
- Search input named from placeholder; list is a listbox; picked voice aria-current
- Gender and accent read as words; play button label Play {label} / Pause {label}, read as part of row name, reachable by Tab
- Keys: ArrowDown/Up (stay at ends), Alt+ArrowDown/Up (next/previous group), Ctrl+N/J and Ctrl+P/K, Home, End, Enter (pick in field; play/pause on play button), Space (play/pause on button), Tab (to play buttons), Escape (close)
- Close button recommended for touch screen readers when modal (Base UI note)

## Composed from

- Command
- Dialog
- Button (preview and trigger)

## Dependencies

- Base UI Dialog (component)
- Command (component)
- Browser speechSynthesis (Preview demo only)
- HTML audio element (suggested for real samples, app side)
- AI SDK generateSpeech + @ai-sdk/openai (example only)
- Emoji flags (component; Windows lacks country flags)

## Browser-only mechanisms

- Modal dialog with focus trap, scroll lock, portal
- Keyboard navigation shortcuts (Ctrl+N/P, Alt+arrows)
- Emoji flag rendering differences per OS
- speechSynthesis preview demo
- Hover/focus styling
- bottomStickOnMobile CSS positioning

## Data shapes

- Voice: { value: string, label: string, description: string, gender: 'male'|'female'|..., accent: string }
- Search keywords string[]
- Gender values: male, female, transgender, androgyne, non-binary, intersex
- Accent: 35 known accent names (american, british, australian ... vietnamese)
- generateSpeech returns audio.uint8Array and mediaType

## Examples on the page

- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]

## AI Elements equivalent

AI SDK Elements Voice Selector (components/ai-elements/voice-selector). Same parts and props (value, defaultValue, onValueChange, open, defaultOpen, onOpenChange, preview playing/loading/onPlay). Differences: Content title is a string and has description; Accent knows 35 accents and reads names; picked voice shows check and preview doesn't pick with Enter/Space; Preview takes label; trigger uses render not asChild.

## Notes

Default content size lg; dialog can stick to bottom on mobile (opt-in). Close button off by default.

## Unverified

- Group/Item props heading/value/keywords are inferred from the usage example rather than the API tables
- VoiceSelectorShortcut and VoiceSelectorAge API props not documented
- Age text format not stated beyond demo
