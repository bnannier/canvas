# shadcn.io facts: Message Branch

Behaviour reference only. Source page: https://www.shadcn.io/ui/message-branch (read 2026-12-05; fetched: true). Kind on shadcn.io: **component**.
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

Keeps every version of one message (a regenerated AI reply or edited prompt) and shows one at a time, with previous/next arrows and a '2 of 3' count. Each version wraps a whole Message so it keeps its own layout and actions. To roll back the conversation dropping later turns use Checkpoint instead.

## Parts and props

### MessageBranch

Root provider/container holding the current index and registered versions.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `branch` | `number` |  | Version shown (from 0) when controlled. |
| `defaultBranch` | `number` | 0 | Version shown at first when uncontrolled. |
| `onBranchChange` | `(branch: number) => void` |  | Called with the index (from 0) when the reader moves to it. |
| `className` | `string` |  | Merged classes. |

### MessageBranchContent

Container (data-slot message-branch-content) for the version items.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged classes. |

### MessageBranchItem

One version; registers itself with the branch on mount and is counted in DOM order; hidden when inactive. Can come from a list, fragment or custom component.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged classes. |
| `data-pending` | `attribute` |  | Present when pending is true. |
| `data-state` | `attribute` |  | "active" when active, otherwise "inactive". |

### MessageBranchSelector

Group named Versions containing the controls; renders only when there are two or more versions; may sit anywhere inside MessageBranch (e.g. a MessageFooter).

| Prop | Type | Default | Notes |
|---|---|---|---|
| `from` | `"assistant" \| "system" \| "user"` |  | Whose message it is, as in AI SDK Elements; user places the selector at the end. Optional. |
| `className` | `string` |  | Merged classes. |
| `data-from` | `attribute` |  | Mirrors from. |

### MessageBranchPrevious

Ghost button going to the previous version (wraps from first to last). Named Previous version.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `clickEffect` | `boolean` | true | Apply click effect. |
| `focusableWhenDisabled` | `boolean` | false | Stay focusable when disabled. |
| `isLoading` | `boolean` | false | Show loading indicator. |
| `nativeButton` | `boolean` | true | Whether the render target is a native button. |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | Replace host element. |
| `className` | `string` |  | Merged classes. |
| `disabled (mentioned in FAQ)` | `boolean` |  | App value overrides component's own. |

### MessageBranchNext

Ghost button going to the next version (wraps from last to first). Named Next version.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `clickEffect` | `boolean` | true | Apply click effect. |
| `focusableWhenDisabled` | `boolean` | false | Stay focusable when disabled. |
| `isLoading` | `boolean` | false | Show loading indicator. |
| `nativeButton` | `boolean` | true | Whether the render target is a native button. |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | Replace host element. |
| `className` | `string` |  | Merged classes. |
| `disabled (mentioned in FAQ)` | `boolean` |  | App value overrides component's own. |

### MessageBranchPage

Polite live-region span showing 'N of M'.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `(page: number, count: number) => ReactNode` | pageOf (renders `${page} of ${count}`) | Custom text from the 1-based page and the count; use to translate. |
| `className` | `string` |  | Merged classes. |

## States

- controlled vs uncontrolled current index (branch / defaultBranch)
- item active vs inactive (data-state), hidden attribute on inactive
- item pending (data-pending)
- selector hidden when fewer than two versions; shown from two
- single version: looks like a normal message (no '1 of 1')
- Next/Previous wrap around by default; can be disabled at ends by the app

## Behaviour rules

- Only the current version is shown; others stay mounted with the hidden attribute so switching is instant and each keeps its own state.
- Each MessageBranchItem registers with the branch when it mounts; the selector counts registered items in DOM order. Content inside MessageBranchContent not wrapped in an item is not counted or hidden, so it shows under every version.
- Selector renders only with two or more versions; a selector outside MessageBranch throws an error.
- Previous/Next wrap: Next from last goes to first, Previous from first to last; both stay enabled with 2+ versions. To stop at ends, control branch and set disabled on Previous when first and on Next when last (app value wins).
- Controlled mode: app keeps index in state, passes branch, updates in onBranchChange, and sets it to the new version's index when adding one (the list length before adding). Uncontrolled: stays on the version the reader was viewing.
- AI SDK: regenerate drops the old reply, so the app must save the reply under the prompt's id before regenerating; versions = saved ones plus current; key the branch on the newest reply's id with defaultBranch = last index to remount at newest.
- Edited-prompt use: each item holds the prompt and its reply as a pair; selector in the prompt's MessageFooter (end side); defaultBranch opens on last index; a hidden version hides its own selector.
- SSR: first version shown with no selector until hydration, then defaultBranch applies; CSS hides non-first versions in server HTML. In client-only apps the chosen version shows from the first frame since registration happens before paint.

## Keyboard and accessibility

- Selector is a group named Versions; buttons named Previous version and Next version; names are English, override with aria-label.
- Page text is a polite live region read after each press; translate with the label function (e.g. '2 de 3').
- Hidden inactive versions carry the hidden attribute so assistive tech skips them.
- Tab moves between Previous and Next; Shift+Tab reverses; Enter or Space activates and updates count.

## Composed from

- Message
- Bubble
- Button (ghost buttons)
- Checkpoint (alternative, related)

## Dependencies

- Base UI Button (component)
- React context for registration (component)
- @ai-sdk/react useChat regenerate - AI SDK example only
- Clipboard - Regenerate demo Copy only

## Browser-only mechanisms

- hidden attribute plus CSS to hide inactive versions
- SSR hydration ordering and registration before paint (useLayoutEffect-style)
- aria live region polite on count
- Base UI render prop and nativeButton
- DOM-order item counting

## Data shapes

- versions: Array<{ id: string; text: string }>
- replaced: Record<promptId, UIMessage[]> of saved earlier replies
- Branch index number (0-based); page label (page 1-based, count)

## Examples on the page

- [object Object]
- [object Object]
- [object Object]

## AI Elements equivalent

AI SDK Elements Branch parts (in message.tsx, older projects in branch.tsx: Branch, BranchMessages, BranchSelector, BranchPrevious, BranchNext, BranchPage). Differences: each version needs its own MessageBranchItem (Elements counted children); from is optional; selector is a group of ghost buttons rather than ButtonGroup; buttons named Previous/Next version; page is a live region. defaultBranch, onBranchChange work as before and branch makes it controlled.

## Notes

Default branch 0; page text format '${page} of ${count}'. No animation timings stated.

## Unverified

- Exact visual layout of the selector (icons used for arrows)
- Meaning of the 'pending' prop that data-pending mirrors (it is not documented as a prop on this page)
