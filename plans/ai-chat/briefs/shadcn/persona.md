# shadcn.io facts: Persona

Behaviour reference only. Source page: https://www.shadcn.io/ui/persona (read 2026-12-05; fetched: true). Kind on shadcn.io: **component**.
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

An animated avatar that shows what an assistant is doing right now: it breathes when idle, draws ripples in while listening, churns while thinking, pulses like a voice while speaking and dims when asleep. Use it in a voice chat, at the top of a chat panel or beside the assistant's replies, and drive its state from the chat. It is drawn entirely in CSS from theme tokens, with no animation library, canvas or download.

## Parts and props

### Persona

Single element (data-slot persona) with img role; internal layers are ripples and body, all hidden from assistive tech. Fills its box.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `state` | `PersonaState (idle \| listening \| thinking \| speaking \| asleep)` | "idle" | What the assistant is doing; changes ease from one state to the next. |
| `variant` | `PersonaVariant (obsidian \| halo \| glint \| command \| mana \| opal)` | "obsidian" | The look. obsidian (cut stone), halo (ring of light), glint (sparkle), command (terminal key) drawn in theme foreground; mana (drop of fluid) and opal (glass orb) drawn in theme primary. |
| `onReady` | `() => void` |  | Called once when the persona is on the page (mount); nothing to load. |
| `className` | `string` |  | Merged classes; a size class sizes it (size-16 default). |
| `data-state / data-variant` | `attributes` |  | Mirror state and variant. |
| `--persona-ink` | `CSS variable` |  | Colour for ripples and glow (foreground; primary for mana and opal). |
| `aria-label` | `string` |  | Overrides default name like 'Assistant is thinking'; once passed it stays the same in every state. |

## States

- idle: breathes
- listening: draws ripples inward (three listening rings with their own keyframe animation)
- thinking: churns (sparks or the command variant's cursor cells shift)
- speaking: pulses like a voice
- asleep: smaller, dimmer, slower
- reduced motion: clock stops and each state holds a still pose (ripples as rings when listening, sparks/cursor cells fixed when thinking, asleep smaller and dimmer); state changes switch immediately
- AI SDK mapping: status submitted -> thinking, streaming -> speaking, otherwise idle

## Behaviour rules

- A change of state eases over 0.7 seconds, or 1.4 seconds into asleep, so setting state on every chat step never jumps. Owner: component.
- Variant change needs no key to remount.
- Body fills 72% of the box, but 86% when the box is under 56 px so small shapes stay readable and ripples get less room.
- Colours: obsidian, halo, glint, command use --foreground (shade with --background); mana and opal mix --primary with background and foreground and take two neighbouring hues 40 and 80 degrees around the colour wheel via relative colour syntax; gray primary yields gray shades. Override --primary on one persona for a custom accent (only mana and opal change).
- Motion: a 24-second looping CSS animation moves one registered custom property that every layer derives motion from; listening rings have an own keyframe. No JavaScript per frame. State is set by the app each time the chat changes.
- Off-screen personas are not drawn (content-visibility auto on the scene); recommended: show a static avatar beside old replies and keep Persona for the live turn.
- onReady fires once on mount.
- App-owned state mapping: idle when waiting for input, listening while the person talks or mic records, thinking from send to first token (or while transcribing/generating in voice), speaking while reply streams or audio plays, asleep when session paused or closed.

## Keyboard and accessibility

- Single element with role img named for its state, e.g. 'Assistant is thinking'; all drawing layers are aria-hidden.
- Name is English; pass aria-label to localise or use the assistant's name.
- A new accessible name on an image is not announced; when change matters, write the state into a polite live region beside it (Voice chat demo does).
- Honors prefers-reduced-motion by stopping the animation clock and holding still poses; transitions drop to zero.
- Not focusable or interactive.

## Composed from

- Self-contained (Spinner, Avatar related); demos use Button, Select, Badge; voice chat idea relates to Speech Input and Audio Player

## Dependencies

- No animation library, canvas or downloaded file (component)
- CSS written into the stylesheet at install: two keyframes, five registered custom properties (@property) and a utility class per drawing layer (component)
- @ai-sdk/react useChat for status - AI SDK example only
- Speech Input / recorder - Voice chat demo suggestion only

## Browser-only mechanisms

- CSS @property registered custom properties animated on the main thread
- CSS keyframes and 24 s loop
- relative colour syntax (hue offsets 40 and 80 degrees)
- content-visibility: auto
- prefers-reduced-motion media query
- CSS theme variables --foreground, --background, --primary
- Fallback without @property: drawing holds still and state cuts instead of easing

## Data shapes

- type PersonaState = 'idle' | 'listening' | 'thinking' | 'speaking' | 'asleep'
- type PersonaVariant = 'obsidian' | 'halo' | 'glint' | 'command' | 'mana' | 'opal'
- useChat status: submitted | streaming | ready | error mapped to state

## Examples on the page

- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]

## AI Elements equivalent

AI SDK Elements Persona (components/ai-elements/persona.tsx) which plays Rive files. Same state and variant values and six variant names; no Rive (@rive-app/react-webgl2 and .riv files not needed); onReady called once on mount; onLoad, onLoadError, onPlay, onPause, onStop removed; state optional default idle; no key remount needed on variant change; state change eases; mana and opal follow theme primary instead of fixed colours.

## Notes

Default size size-16 (64 px); suggested size-8 beside a message, size-16 heading a chat panel, size-24 to size-32 for voice chat. Fills its box. Ease times: 0.7 s normal, 1.4 s into asleep. Loop 24 s. Body 72% of box (86% under 56 px).

## Unverified

- Per-variant drawing details (layers and shapes) are not described beyond names and short descriptions
- The names of the two keyframes and five custom properties are not listed on the page
