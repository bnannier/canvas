# Phase 17: Checkpoint → `Checkpoint`

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/checkpoint |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/checkpoint.md` |
| Kind | New kit component |
| Canvas exports | `Checkpoint`, type `CheckpointProps` |
| Tier and directory | molecule, `src/molecules/checkpoint/` (it composes the atoms `Divider`, `Button` and `Icon`) |
| Docs page | `components/checkpoint`, new |
| Depends on | 04 (the docs examples draw each turn as a `Bubble`); 05 (the docs examples place the checkpoint between `Message` rows) |
| Unblocks | none |
| Size | S: one labelled rule over the existing `Divider`, one injected `Button`, one focus rule, no state of its own, no overlay, no motion |
| New capability needed | none |

## 1. What the shadcn component does

A checkpoint is a labelled rule placed after an agent turn (for example "Button renamed") with
a Restore button. Pressing Restore asks the app to cut the thread back to that turn. On
shadcn.io it is a recipe, not an installable file: the page composes its Marker separator with
a Button in the label. A note with nothing to restore is the Marker alone.

**Parts.**

- The wrapper the page writes itself, taking a label and a restore handler, rendered after the
  message it marks.
- Marker in its separator form: a row with a rule on each side of the label, a plain element
  with no role.
- Marker content: the label and the button lined up in one row with a gap.
- The Restore button: extra small, outline, named "Restore to <label>".
- In the AI Elements mapping: a leading icon (a Marker icon) and a trigger that can carry a
  tooltip.

**States.**

- Restore visible: there is at least one later message after the checkpoint.
- Restore hidden: the checkpoint now marks the last turn (right after a restore). The label
  stays to mark the point; Restore returns when the thread moves on.
- Restore pressed while a reply streams: the stream must stop before the cut.

**Behaviour rules.**

- Restore replaces the thread with the messages up to and including the turn the checkpoint
  follows; every later message is removed; the reader's next message continues from there. The
  app owns the messages.
- Restore changes only the thread. Files, commits and other side effects of the agent stay;
  the app pairs Restore with its own undo or words the label to say so. The app owns this.
- Restore changes the client's message list only. A history stored on a server must be trimmed
  by the app.
- While a reply streams, the app stops the stream first and then sets the messages, or the
  stream writes chunks back after the cut. The app owns this.
- Checkpoints arrive from the agent as a data part on its turn (`data-checkpoint` with an id
  and a label); reusing an id updates that checkpoint's label. The app owns this.
- The app renders a checkpoint after every message that carries such a part.
- Whether Restore shows is the app's decision (a later message exists).
- When Restore disappears while it holds focus, focus moves to the next sensible control (the
  demo focuses a Continue button; a real app focuses its message input). The page leaves this
  to the app.

**Keyboard and accessibility.**

- The separator row has no role. The label is read as text between the messages; the rules
  are drawn and not announced.
- Restore is a native button: Enter or Space restores.
- Each Restore button carries a name that includes its checkpoint ("Restore to Button
  renamed").
- Focus is managed when the focused button is removed.

**Data.** The data part `{ type: "data-checkpoint", id, data: { label } }`; a restore handler
taking the message id; a message list of `{ id, parts }`. All of it is app data.

**Unverified**

- The Marker API (its other variants, the Marker icon) was not read.
- The Continue demo is described only in a sentence.
- Whether the trigger's tooltip is shown by default in AI Elements.

## 2. What Canvas has today

**A rule with a node in its middle.** `Divider` draws a horizontal rule split by a centred node
(`src/atoms/divider/divider.shared.tsx:151-189`): two flanking hairlines that grow equally
(`src/atoms/divider/divider.shared.tsx:154-159`) around the child, in a FILL row with the
skin's 12 px gap (`src/atoms/divider/divider.shared.tsx:177`). A string child becomes the
uppercase mono caption and the row takes the `separator` role named by that label
(`src/atoms/divider/divider.shared.tsx:169-175`, `:180-181`); a node child (a Button) drops the
role, because a separator must not hold a control (`src/atoms/divider/divider.shared.tsx:163-169`).
Its skin is the hand-off's: a 1 px rule, a 12 gap, the label at mono 500 11/14, uppercase,
tracked 0.88 (`src/atoms/divider/divider.styles.ts:15-29`), in the subtle ink
(`src/atoms/divider/divider.shared.tsx:103-105`); the hand-off renderer draws the same row
(`tools/v4/handoff/cv-kit-code.js:55-57`, `K.def('divider')` at
`tools/v4/handoff/cv-kit-controls.js:38`). The iOS and Android skins are the web skin
(`src/atoms/divider/divider.styles.ts:32-33`), so a shell may import it directly, as the Navbar
shell does (`src/organisms/navbars/navbars.shared.tsx:16`). The Divider page documents the
"Action" pattern, a `Button ghost small` in the middle (`src/atoms/divider/divider.md:75-81`).
Its anatomy parts are `Rule` and `Label` (`src/atoms/divider/divider.shared.tsx:112-113`).

**The button.** `Button` takes `ghost`, `small`, `disabled`, `accessibilityLabel`, `onFocus` and
`onBlur` (`src/atoms/button/button.shared.tsx:41`, `:72-74`, `:126`, `:129`, `:180`) and forwards
its ref to the host view (`src/atoms/button/button.shared.tsx:242`). `small` is 32 tall with a
13/18 label (`src/atoms/button/button.styles.ts:262`). Its platform builds differ, so a shell
takes it as a part, as `EmptyState` does (`src/molecules/empty-state/empty-state.tsx:8`,
`src/molecules/empty-state/empty-state.ios.tsx:9`).

**Showing a control only when its handler is given.** `ChatComposer` draws its attach button
only when `onAttach` is passed (`src/organisms/chat/chat.shared.tsx:610`).

**Confirming a destructive action.** `AlertDialog` takes `destructive`, `onConfirm`, `onCancel`,
`open` and `onOpenChange` (`src/molecules/alert-dialog/alert-dialog.shared.tsx:51-71`).

**Moving focus.** `focusInto(node)` moves DOM focus on the web without scrolling and the screen
reader's focus on iOS and Android (`src/style/accessibility-focus.ts:87-93`); on Android the
target must itself be an accessibility element (`src/style/accessibility-focus.ts:8-9`). A view
that takes focus from script but is no tab stop carries `tabIndex={-1}`
(`src/molecules/alert-dialog/alert-dialog.shared.tsx:326`,
`src/atoms/popover/popover.shared.tsx:54`). The composer's field can take focus on mount
(`autoFocus`, `src/organisms/chat/chat.shared.tsx:155`).

**Missing.** No kit component pairs a turn label with a restore action, and nothing moves focus
when a control in a rule leaves under the reader's focus. `briefs/kit-parts.md` section 1 lists
no candidate for Checkpoint.

## 3. Conversion decisions

**Parts and props**

| shadcn.io | Canvas |
|---|---|
| The page's own `Checkpoint` wrapper | `Checkpoint`, a kit component (DECISIONS 1.5: a recipe becomes a component) |
| `label` | `title`, a string, because it also names the Restore button |
| `onRestore()` | `onRestore()`; passing it shows the Restore button |
| Marker `variant="separator"` | the kit `Divider` with a node in its middle |
| MarkerContent (label and button in one row) | the label group Checkpoint passes to `Divider`: glyph, title and Restore, 8 apart |
| Button `size="xs"` `variant="outline"` | the kit `Button` `small ghost`, the Divider page's own action form |
| Button `aria-label` "Restore to <label>" | composed: `restoreLabel`, a comma, then `title` ("Restore, Button renamed") |
| Button `onClick` | `onRestore` |
| CheckpointIcon (Marker icon) | `icon?: IconName`, before the title |
| CheckpointTrigger `tooltip` | dropped: the button shows its word, so no tooltip is needed, and a tooltip has no touch behaviour |
| `className` | dropped: no styling escape hatch |

**States**

| shadcn.io | Canvas |
|---|---|
| Restore visible while a later message exists | `onRestore` passed; the app decides |
| Restore hidden on the last turn, label kept | `onRestore` left out; the rule and title stay |
| Restore pressed during streaming | the app stops the stream inside `onRestore`, then cuts (docs guidance) |
| (none) | `disabled`: Restore shows but ignores presses, for an app that cannot cut yet |

**Behaviour, keyboard and accessibility**

| shadcn.io rule | Canvas |
|---|---|
| Restore cuts the thread to this turn | app-owned; the component reports intent through `onRestore` (DECISIONS 3.9) |
| Side effects stay; pair with an undo | docs guidance and a Do and Don't on the page |
| Server-stored history is trimmed by the app; the default transport sends the whole client list on the next request | docs guidance; the component sends nothing |
| Stop the stream before the cut | docs guidance; `ChatComposer`'s stop control is the app's |
| Checkpoints arrive as a data part; an id updates the label | app-owned; the app maps a part to `title` and keys the element by the part id |
| Render after every message with the part | app-owned; in `Chat` a `body` row (section 9) |
| Focus moves when Restore leaves under focus | the component moves focus to its own title (section 6); the app may move it on to its own message input |
| No role on the row; label read as text | the same: `Divider`'s node form has no role |
| Rules not announced | the same: `Divider`'s flank views carry no role or name |
| Enter or Space restores | the kit `Button`'s keys |
| A name per button that names the checkpoint | the composed name above |

**Composed from, dependencies and browser-only mechanisms**

| shadcn.io | Canvas |
|---|---|
| Marker | `Divider` (section 2) |
| Button (Base UI) | the kit `Button`, injected per platform |
| Message, Bubble, Message Scroller, Chat | not composed: they are the thread around a checkpoint (phases 03, 04, 05, 08); the docs examples place one between `Message` rows |
| Tooltip (AI Elements migration only) | dropped, as above |
| `@ai-sdk/react` `useChat` (`messages`, `setMessages`, `stop`) | app-owned; the docs examples hold the thread in `Stateful` |
| `createUIMessageStream` with `data-checkpoint` | app-owned |
| CSS-drawn rules either side of the label | `Divider`'s two flank views, plain React Native views |
| Native button focus handling | the kit `Button` (`Pressable` with the kit focus ring) |
| DOM focus management when the button unmounts | a focus flag from the Button's `onFocus` and `onBlur` and `focusInto` on the title node (section 6) |
| Data part `{ type, id, data: { label } }` | not consumed: the app passes `title` |
| Restore handler with a message id; messages `{ id, parts }` | not consumed: `onRestore()` takes no argument; the app's closure knows the id |

**One component.** The wrapper, the separator, its content and the trigger become one
component with props (DECISIONS 3.1). The title goes through the component, never beside it
(CLAUDE.md "Components own their label anatomy").

**Compose `Divider`, do not redraw it.** The rule's ink, thickness, the 12 px gap and the
right-to-left order already live in `Divider` and match the hand-off. Checkpoint passes its
label group as `Divider`'s child and owns only what is new: the title's type, the glyph, the
Restore button, its name, and the focus rule. It does not extend `Divider`, because a rule
does not own a restore action.

**No built-in confirmation.** A restore deletes later messages, so an app may want to confirm
it. The component does not open a dialog: that would put `AlertDialog`, its overlay and its
phone sheet into a one-line rule and decide a policy that belongs to the app. The page shows
the app composing an `AlertDialog destructive` from `onRestore` (section 8). Recorded in
section 12.

**State.** The component holds no state of its own besides the focus flag. The app owns the
messages, whether Restore shows, whether it is disabled, the stop of a streaming reply and any
confirmation.

## 4. Canvas API

```tsx
import type { ReactNode } from "react";
import type { IconName } from "../../atoms/icon/icon.glyphs.js";
import type { LayoutStyle } from "../../style/index.js";

/**
 * A labelled rule after a turn, with a Restore action that asks the app to cut the
 * thread back to this point. FILL: the rule spans the column it is given.
 */
export interface CheckpointProps {
  /**
   * What the turn did, on one line: "Button renamed". It truncates when the column is
   * narrow and it is the second half of the Restore button's accessible name.
   */
  title: string;
  /** A kit glyph before the title, in the title's ink and hidden from assistive technology. */
  icon?: IconName;

  // Restore.
  /**
   * Shows the Restore button. Called once per press. The app stops a streaming reply,
   * then removes every message after this checkpoint. Leave it out while the checkpoint
   * marks the last turn: the rule and the title stay.
   */
  onRestore?: () => void;
  /**
   * The Restore button's word. The button's accessible name is this word, a comma, then
   * `title` ("Restore, Button renamed"). Pass it to translate the word.
   * @default "Restore"
   */
  restoreLabel?: string;
  /** The Restore button shows but ignores presses and is announced as disabled. */
  disabled?: boolean;

  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width: the parent layout container provides the bounds. */
  style?: LayoutStyle;
}

/** A labelled rule after a turn, with a Restore action. */
export declare function Checkpoint(props: CheckpointProps): ReactNode;
```

**Axes.** None. Checkpoint has no intent, size, density or status. `disabled` is a state
boolean that applies only when `onRestore` is passed; with no `onRestore` it is ignored with a
development warning.

**State.** Nothing is controlled or uncontrolled: whether Restore shows is the presence of
`onRestore`, a value the app owns, in the form of `ChatComposer`'s `onAttach`
(`src/organisms/chat/chat.shared.tsx:610`).

**Callbacks.** `onRestore()` takes no argument: an intent with nothing to report
(`briefs/authoring-rules.md` section 1, rule 10). The app's closure knows which message the
checkpoint follows.

**Names.** `title` is the label, typed `string` because it is composed into the button's name
(DECISIONS 3.5). `restoreLabel` follows the kit's `<part>Label` form for a control inside a
component (`sendLabel`, `src/organisms/chat/chat.shared.tsx:579`); here it is the visible word
as well, because the button shows text. There is no `accessibilityLabel`: the root is a rule,
not one element, and the only control already has its composed name.

**Sizing.** FILL. The root is the `Divider`, whose row is `FILL`
(`src/atoms/divider/divider.shared.tsx:177`); Checkpoint passes its `style` to it. No measure
axis: the column around the thread sets the width.

**Examples.**

```tsx
// After an agent turn, while a later message exists.
<Checkpoint title="Button renamed" onRestore={() => restoreTo(turn.id)} />

// The last turn after a restore: the mark stays, Restore is gone.
<Checkpoint icon="history" title="Button renamed" />

// Translated, and inert while the app cannot cut the thread.
<Checkpoint title="Botón renombrado" restoreLabel="Restaurar" disabled={saving} onRestore={restore} />
```

## 5. Anatomy and look

**Anatomy parts**, in this order: `Row` (the whole rule), `Label` (the glyph and the title),
`Restore` (the button). Checkpoint takes the three handlers with `useAnatomyPart` and renders
its tree inside `AnatomyScope` (`src/style/anatomy.tsx:99-102`), so `Divider` and `Button`
register none of theirs, the rule the anatomy test states for composed pieces
(`test/anatomy-parts-data.test.tsx:19`). `Row` wraps the `Divider` in
`<AnatomyPart part={rowPart}>` and `Restore` wraps the `Button` (`src/style/anatomy.tsx:107-118`),
and `Label` is spread on the label view's own host node, its ref and `onLayout`
(`src/style/anatomy.tsx:9-11`).

**Structure.** `Divider` (FILL row: flank rule, label group, flank rule). The label group is a
row: the optional glyph, the title, then the Restore button. It hugs its content and may
shrink, so a long title truncates before the button does; the flank rules take the rest of
the width equally.

| Part | Metric | Source |
|---|---|---|
| Rules | 1 px in `border`, each taking half the free width, 12 from the label group | `Divider` (`src/atoms/divider/divider.styles.ts:16-17`, `src/atoms/divider/divider.shared.tsx:94`, `:154-159`); hand-off `cv-kit-code.js:57` |
| Label group | row, centred, 8 apart, `flexShrink: 1`, `minWidth: 0` | hand-off trigger gap 8 (`tools/v4/handoff/cv-kit-data.js:42`) |
| Glyph | 12 px, `subtle-foreground` (falling back to `muted-foreground`), decorative | Chat's 12 px glyph beside an activity label (`src/organisms/chat/chat.shared.tsx:424`); the Divider label ink (`src/atoms/divider/divider.shared.tsx:103-105`) |
| Title | JetBrains Mono 500 11/14, uppercase, tracking 0.88, `subtle-foreground`, one line with an ellipsis | the Divider label type (`src/atoms/divider/divider.styles.ts:18-25`) and ink (`src/atoms/divider/divider.shared.tsx:103-105`); hand-off `K.def('divider')` (`tools/v4/handoff/cv-kit-controls.js:38`) |
| Restore | kit `Button small ghost`, the word `restoreLabel`, 32 tall | `src/atoms/button/button.styles.ts:262`; the Divider page's action form (`src/atoms/divider/divider.md:77-81`) |

The title type is written in `checkpoint.styles.ts` as `webSkin.titleType`, with the values
above; it is not imported from the Divider's skin module, which is that component's own. It is
under 12 px, so `tools/tokens/type-roles.ts` gains the `caption` role for it, as the Divider's
label has (`tools/tokens/type-roles.ts:121`). No corner is drawn, so `tools/tokens/shape-roles.ts` needs no entry.

**Skins.** No platform ships a checkpoint or a restore-point control, so the iOS and Android
skins alias the web skin (design-language rule 4; DECISIONS section 6) and each platform's own
face comes from the kit `Text`. The shell is `createCheckpoint(skin, parts)` with
`parts.Button`; each entry injects its platform's `Button` build, as `EmptyState` does
(`src/molecules/empty-state/empty-state.ios.tsx:9`). On iOS that is the iOS Button's ghost look,
on Android the Material one. `Divider` and `Icon` are the web build on every platform and are
imported directly (`src/organisms/navbars/navbars.shared.tsx:16` is the precedent for
`Divider`). Because an entry injects a divergent part, `Checkpoint` is a divergent build and is
registered for the docs three-up (section 8, step 9). Its `PLATFORM-REFERENCES.md` treatment
stays `Shared`.

**Solid and glass.** A checkpoint is ink in content (DECISIONS section 8): the rule, the glyph
and the title paint no pane in either mode, and the tree is the same in both. The Restore
`Button` owns its own treatment; a ghost button stays unfilled in both modes
(`tools/materials/manifest.ts:20`). Materials role: `inherited`.

**Parity.** The hand-off has no checkpoint (`briefs/kit-parts.md` section 1, the Checkpoint
row). It is drawn from the hand-off's Divider and Button and declared in
`tools/v4/repository-components.ts` (section 8, step 6); `check-parity` never iterates a
kit-only component (`briefs/kit-conventions.md` section 10.6).

## 6. Behaviour

**States.**

| Given | Drawn | Restore |
|---|---|---|
| `title` only | rule, glyph if any, title | none |
| `title`, `onRestore` | rule, glyph, title, Restore | enabled |
| `title`, `onRestore`, `disabled` | the same | disabled |

**Restore.** A press calls `onRestore()` once. The component does not remove itself, hide its
button or wait for anything: the app's next render decides. The kit `Button` drops presses
while `disabled`.

**What the app does in `onRestore`** (documented on the page, never done by the component):
stop a streaming reply first (`ChatComposer`'s `onStop`, phase 07), then keep the messages up
to and including the turn the checkpoint follows, then render this checkpoint without
`onRestore` because it now marks the last turn. Side effects of the agent are not undone; an
app that can undo them does so in the same handler or words the title to say what stays.

**Focus.** The rule is not a stop. The Restore button is the only stop and keeps the kit
`Button`'s focus ring and keys.

1. The shell keeps a ref flag, `restoreFocused`, set from the Button's `onFocus` and cleared
   from its `onBlur` (`src/atoms/button/button.shared.tsx:72-74`).
2. The label view carries `tabIndex={-1}`, so script can focus it and Tab passes it by, the
   form of `src/molecules/alert-dialog/alert-dialog.shared.tsx:326`. It is also one
   accessibility element (`accessible`) whose name is the title, so TalkBack can land on it
   (`src/style/accessibility-focus.ts:8-9`).
3. In a layout effect (`useIsomorphicLayoutEffect`, `src/style/use-isomorphic-layout-effect.ts:6`)
   on the change of "Restore is shown": when it changes from shown to not shown and the flag
   is set, the shell calls `focusInto(labelRef.current)` (`src/style/accessibility-focus.ts:87-93`)
   and clears the flag.
4. If the app moved focus elsewhere first (its own message input, from `onRestore`), the Button's
   `onBlur` cleared the flag and the component moves nothing.
5. On iOS and Android a view takes no key focus by default, so the flag stays clear and the
   screen reader moves its own focus off a removed node, the rule phase 01 states for the same
   case (`plans/ai-chat/phases/01-trace.md`, section 6, "Focus").

So keyboard focus never falls to the page body after a restore, and an app that wants focus in
its own message input moves it there itself (a `ChatComposer` cannot take focus after mount
until the focus handle in DECISIONS section 12 lands).

**Keyboard.**

| Key | On | Effect |
|---|---|---|
| Tab, Shift+Tab | the checkpoint | reaches the Restore button; passes the rule and the title |
| Enter, Space | Restore | restores (the kit `Button`'s keys, `tools/v4/handoff/cv-kit.js:101`) |

**Roles, names and live regions,** the same on the web, iOS and Android:

| Node | Role and name |
|---|---|
| Root (the `Divider` row) | none: the node form of `Divider` sets no role (`src/atoms/divider/divider.shared.tsx:169`) |
| Rules | none, not announced |
| Label view | text: the title. The glyph is hidden (`aria-hidden`, `accessibilityElementsHidden`, `importantForAccessibility="no-hide-descendants"`, the set at `src/organisms/chat/chat.shared.tsx:240`) |
| Restore | button named `${restoreLabel}, ${title}`; `disabled` both ways through the kit `Button` |

No live region: a checkpoint arriving is not announced, as a message row is announced by the
thread (phase 03), not by its parts. The result of a restore is the app's to announce.

**Pointer and touch.** Hover, press feedback and the touch target are the kit `Button`'s,
including its floor on iOS and Android. The shell contains no `Pressable` of its own, so it
declares no `minTarget` (`test/touch-target-coverage.test.ts:152`). There is no overlay, so
there is no phone presentation.

**Right to left.** `Divider`'s row and the label group follow the writing direction; the
title and button order mirrors with no `isRTL()` read.

## 7. Motion

None. The component draws no transition and no loop; the Restore button's press feedback is
the kit `Button`'s. When the app removes the later messages the thread changes in one commit;
any easing of that is the transcript's (phase 03). Nothing to hold under Reduce Motion, no
timing table and no tuning-harness obligation.

## 8. Work breakdown

Follow `briefs/kit-conventions.md` section 14.2; the steps below name what is specific to this
phase.

1. **Skin.** Create `src/molecules/checkpoint/checkpoint.styles.ts`: `CheckpointSkin` with
   `labelGap: number` (8), `iconSize: number` (12) and `titleType: TextStyle` (`MONO_FONT`, 11,
   14, `"500"`, 0.88, `"uppercase"`, from `src/style/mono.ts:17` and section 5); `webSkin`;
   `export const iosSkin = webSkin; export const androidSkin = webSkin;` with the comment form
   of `src/atoms/divider/divider.styles.ts:31-33`.
2. **Shell.** Create `src/molecules/checkpoint/checkpoint.shared.tsx`:
   - `CheckpointProps` with the JSDoc of section 4; `CheckpointParts = { Button: typeof Button }`
     with `Button` typed from `../../atoms/button/button.js`.
   - `createCheckpoint(skin, parts)`. It takes `useAnatomyPart("Row")`, `("Label")`,
     `("Restore")` first, then renders inside `AnatomyScope`:
     `<AnatomyPart part={rowPart}><Divider testID={testID} style={style}>{group}</Divider></AnatomyPart>`,
     where `group` is a `View` (row, centred, `gap: skin.labelGap`, `flexShrink: 1`,
     `minWidth: 0`) holding the label view (a row of glyph and title, `gap: skin.labelGap`,
     `flexShrink: 1` and `minWidth: 0` so the title truncates, `tabIndex={-1}`, `accessible`,
     ref composed with `labelPart?.ref` through `useComposedRefs`, `src/style/use-composed-refs.ts:4`,
     and `onLayout={labelPart?.onLayout}`)
     and, when `onRestore` is passed, `<AnatomyPart part={restorePart}><parts.Button ghost small
     disabled={disabled} accessibilityLabel={name} onPress={() => onRestore()} onFocus={...}
     onBlur={...}>{restoreLabel}</parts.Button></AnatomyPart>`.
   - The title is the kit `Text` with `numberOfLines={1}`, `[skin.titleType, ink]`, the ink
     `tokens["subtle-foreground"] ?? tokens["muted-foreground"]` as `Divider` reads it
     (`src/atoms/divider/divider.shared.tsx:103-105`). The glyph is `<Icon {...{ [icon]: true }}
     size={skin.iconSize} color={ink} decorative />`.
   - The focus rule of section 6 with `focusInto` from `../../style/accessibility-focus.js`.
   - `devWarn(disabled && !onRestore, ...)` and `devWarn(title.trim() === "", ...)`
     (`src/style/dev-warn.ts:37`).
   - Import `Divider` from `../../atoms/divider/divider.js` and `Icon` from
     `../../atoms/icon/icon.js` directly; never import a platform file.
3. **Entries.** Create `checkpoint.tsx`, `checkpoint.ios.tsx`, `checkpoint.android.tsx` in the
   form of `src/molecules/empty-state/empty-state.tsx:1-9` and
   `src/molecules/empty-state/empty-state.ios.tsx:1-10`:
   `export const Checkpoint = createCheckpoint(webSkin, { Button });` with the web Button, and
   `ButtonIOS` from `../../atoms/button/button.ios.js` and `ButtonAndroid` from
   `../../atoms/button/button.android.js` in the other two. A JSDoc summary on the web export
   ("A labelled rule after a turn, with a Restore action that asks the app to cut the thread
   back to it."); `export type { CheckpointProps }` from all three.
4. **Barrel.** Add `export * from "./checkpoint/checkpoint.js";` to `src/molecules/index.ts`
   in alphabetical order, directly after the `card` line (`src/molecules/index.ts:6`) and
   before `code-block`, as phases 14 to 16 place theirs.
5. **Page.** Create `src/molecules/checkpoint/checkpoint.md` (`briefs/kit-conventions.md`
   section 10.1). Intro: "A labelled rule after a turn, with a Restore button that cuts the
   thread back to it." Then one paragraph: the app owns the thread; Restore only reports
   intent; stop a streaming reply before cutting; side effects stay.
   - **Usage**, one fence (the detail page's playground, anatomy and specimens start from the
     first `Checkpoint` in it, `docs/src/ui/detail/frame.tsx:111-118`):

     ```tsx
     <Stateful initial={2}>
       {(turns, setTurns) => (
         <Column cozy>
           <Message author="Assistant">
             <Bubble>I renamed the button to Save changes.</Bubble>
           </Message>
           <Checkpoint title="Button renamed" onRestore={turns > 1 ? () => setTurns(1) : undefined} />
           {turns > 1 ? (
             <Message end accessibilityLabel="You said">
               <Bubble>Now make it the primary action.</Bubble>
             </Message>
           ) : (
             <Button small outline onPress={() => setTurns(2)}>Continue</Button>
           )}
         </Column>
       )}
     </Stateful>
     ```

   - **Variants**, one fence each: "Last turn" (`<Checkpoint icon="history" title="Button
     renamed" />`); "With a glyph" (`icon="history"` with `onRestore`); "Disabled"
     (`<Checkpoint disabled title="Tests added" onRestore={() => {}} />`, the variant the
     state recipe in step 11 names); "Translated" (`restoreLabel="Restaurar"`, a Spanish
     title); "Confirm first": a `Stateful` holding `confirming`, a `Checkpoint` whose
     `onRestore` sets it, and an `AlertDialog destructive open={confirming}
     onOpenChange={setConfirming} title="Restore to this point?" description="Later
     messages are removed. Files the agent changed stay as they are." confirmLabel="Restore"
     onConfirm={...}`, with a sentence saying the app moves focus to its own message input in
     `onConfirm`; the example calls no focus (section 12, item 5).
   - **Do and Don't**: a `Checkpoint` against a `Divider` holding a hand-placed `Typography`
     and `Button` (the label anatomy rule); a title that says what the turn did ("Button
     renamed") against one that says nothing ("Checkpoint 3").
   - Examples follow `.agents/skills/canvas-example-style`, pass no style and name no mobile
     platform.
6. **Repository filing.** In `tools/v4/repository-components.ts`:
   - In `REPOSITORY_COMPONENTS`, directly after the `queue` entry and before the
     `"flow-editor"` entry (`tools/v4/repository-components.ts:43`), written inside the object
     literal:

     ```ts
     checkpoint: {
       section: "Surfaces & data",
       after: "queue",
       props: "CheckpointProps",
       tier: "molecule",
       spec: { k: "title=Button renamed;restoreLabel=Restore;disabled?", an: ["Row", "Label", "Restore"], kb: "button", w: "fill" },
     },
     ```

     `onRestore` is not a knob: the specimens take it from the Usage example
     (`docs/src/ui/detail/frame.tsx:182-183`). `kb: "button"` is the hand-off's own pattern
     (`tools/v4/handoff/cv-kit.js:101`), so no `REPOSITORY_KEYBOARD` row is added; a row under
     a hand-off key throws (`tools/v4/derive-detail-specs.ts:304-305`).
   - In the `c-agent-trace` entry of `REPOSITORY_CARDS` (created by phase 01), append
     `"checkpoint"` to `links` after `"queue"` and `"Checkpoint"` to `groupNames` after
     `"Queue"`. The card's scene is one
     agent run, and a checkpoint marks the point between two turns, so it does not fit the
     scene in a line or two: `docs/src/sections/data.tsx` is not changed (DECISIONS section 9).
   - Then `bun run v4:specs` and `bun tools/v4/derive-showcase.ts`.
7. **Docs registration.** In `docs/src/core/data/components.ts`, add
   `{ slug: "checkpoint", name: "Checkpoint", category: "Molecules" },` directly after the
   `queue` row and before the `flow-editor` row (`docs/src/core/data/components.ts:11`). In
   `docs/src/data/nav.config.json`, in the "Surfaces & data" group
   (`docs/src/data/nav.config.json:402`), add `{ "slug": "checkpoint", "label": "Checkpoint",
   "icon": "history" }` after the `queue` entry; `history` is a kit glyph
   (`src/atoms/icon/icon.glyphs.ts:972`). In `docs/src/core/live-scope.ts`, add `Checkpoint` to
   the kit import and to the scope object (the form of `FlowEditor` at
   `docs/src/core/live-scope.ts:49` and `:221`).
8. **Generate.** `bun run docs:gen`.
9. **Three-up.** In `docs/src/core/platform-skins.ts`, add the literal imports
   `import { Checkpoint as CheckpointIOS } from "../../../src/molecules/checkpoint/checkpoint.ios.js";`
   and the Android one beside the EmptyState pair (`docs/src/core/platform-skins.ts:84-85`),
   and `Checkpoint: CheckpointIOS` and `Checkpoint: CheckpointAndroid` in the `ios` (`:132`) and
   `android` (`:152`) tables. `bun run --cwd docs check:skins`.
10. **Platform reference.** Add beside the chat row (`PLATFORM-REFERENCES.md:119`):
    `| checkpoint | Shared | Built | (none: iOS has no conversation checkpoint or restore-point control; a labelled separator with a button is an app composition) | (none: Material 3 has no checkpoint component; a divider with an inline text button is composed) | [checkpoint (Web)](https://www.shadcn.io/ui/checkpoint) (shadcn.io Checkpoint: a labelled rule after an agent turn with a Restore button that cuts the thread back to it) |`.
11. **Registries.**
    - `tools/api/manifest.ts`: `Checkpoint: { kind: "component", docs: "components/checkpoint" }`
      and `CheckpointProps: { kind: "type", docs: "components/checkpoint" }`, in the form of
      `tools/api/manifest.ts:73-74`. `bun run check:api --write-snapshot`, then
      `bun run check:api`.
    - `tools/materials/manifest.ts`, in the form of the Divider entry
      (`tools/materials/manifest.ts:25`):
      `{"name": "Checkpoint", "tier": "molecules", "family": "checkpoint", "docsRoute": "components/checkpoint", "roles": ["inherited"], "target": "I labelled rule: the Divider's ink, the glyph and the title; the Restore Button owns its control treatment.", "unpaintedVariants": "No pane, wash or rim in any state; a ghost Restore stays unfilled.", "verification": ["inherited-composition", "semantic-state"]}`.
      `bun run check:materials`.
    - `tools/interactions/registry.ts`: add `"checkpoint"` to `inventory`
      (`tools/interactions/registry.ts:3-5`) and the evidence row
      `{ id: "checkpoint-restore", components: ["checkpoint"], layer: "unit-web", file: "test/checkpoint.test.tsx", test: "restore reports intent once and hands focus to the title when its button leaves" }`
      (the form of `tools/interactions/registry.ts:17`). `bun run check:interactions`.
    - `e2e/support/state-recipes.ts`: `checkpoint: { disabled: disabled("disabled", byRole("button", "Restore, Tests added")) }`.
      No `static` entry: `disabled` handed to the injected Button is a disabled-state signal
      (`tools/audit/interaction-signals.ts:36-46`; the AlertDialog precedent,
      `e2e/support/state-recipes.ts:2302`). The shell imports no `useHover`, so the hover list at
      `tools/audit/state-recipes.test.ts:152` does not change. The key `disabled` is the slug
      the generator derives from the heading "Disabled" (`docs/src/lib/variant.ts:9-11`), as
      Collapsible's "Disabled" variant gives (`e2e/support/state-recipes.ts:2320`).
      `bun test ./tools/audit/state-recipes.test.ts`.
    - `tools/audit/plan-specifics.ts`, in the form of `tools/audit/plan-specifics.ts:243`:
      `{ slug: "checkpoint", families: ["actions"], native: "DF / DF (neither platform ships a checkpoint control; the platform Button part stays)", specifics: ["composes Divider; the rule has no role and the title is read as text", "Restore shows only with onRestore and is named by its word and the title", "focus moves to the title when Restore leaves under focus", "no built-in confirmation; the app owns the thread"] }`.
    - `tools/tokens/type-roles.ts`: `"src/molecules/checkpoint/checkpoint.styles.ts": { "webSkin.titleType": "caption" }`,
      beside the Divider entry (`tools/tokens/type-roles.ts:121`).
    - No `tools/axes/registry.ts` entry: the shell has no first-match chain. Run
      `bun test ./test/axes.test.ts` to confirm the resolver scan reports nothing.
12. **Tests.** Section 10; add the `Checkpoint` row to `test/skins-smoke.test.tsx` in the form
    of the EmptyState row (`test/skins-smoke.test.tsx:218`):
    `{ name: "Checkpoint", dir: "molecules/checkpoint", file: "checkpoint", props: { title: "Button renamed", onRestore: () => {} } }`,
    so the injected Button mounts; add a `Checkpoint` case to
    `test/anatomy-parts-data.test.tsx` beside the Collapsible case
    (`test/anatomy-parts-data.test.tsx:24-25`), expecting `["Label", "Restore", "Row"]`.
13. **Generated references.** `bun run agent-docs:gen`.
14. **Size.** Build and measure the three bundles before and after against `JS_MAX_GZIP`
    (`scripts/check-size.ts:153`); raise it in the same commit, with the measured figures in
    the file's own comment form, only if the kit crosses it. `NAMED_IMPORT_BUDGETS` do not move.
15. **Changeset.** Create `.changeset/checkpoint.md`:

    ```md
    ---
    "@nannier/canvas": minor
    ---

    Add Checkpoint, a new public molecule: a labelled rule after an assistant turn with a Restore button that asks the app to cut the thread back to that point. The app keeps the thread; the component reports the intent, names the button after its checkpoint, and keeps keyboard focus on the checkpoint when its Restore button goes away. Minor justification: a new public component (Checkpoint) with its type (CheckpointProps), which assistant conversations place between turns.
    ```

16. **Verify** (section 10) and commit with the repository's author identity.

## 9. Chat integration

A checkpoint is a `body` row after the turn it marks (DECISIONS 4.7):

```tsx
const messages: ChatMessageData[] = [
  { id: "u1", role: "user", content: "Rename the button to Save changes." },
  { id: "a1", role: "assistant", content: "Renamed it in `form.tsx`." },
  { id: "cp-a1", role: "assistant", content: "", body: (
    <Checkpoint
      title="Button renamed"
      onRestore={isLast("cp-a1") ? undefined : () => { stop(); setMessages(upTo("cp-a1")); }}
    />
  ) },
  { id: "u2", role: "user", content: "Now make it primary." },
];
```

The app keys the row by the agent's checkpoint id, so a later part with the same id updates the
title in place. `body` renders under `content`, outside any bubble, in the row's content
column (86 percent of the thread in the default layout, the reading column less 4 px in
`assistant`, the full width in `terminal`; phase 08, section 5), so the rule spans that
column, not the whole thread, in the default layout (section 12, item 11). The
restore keeps the checkpoint row (it is the new last turn) and drops every row after it.
`stop()` is the app's stream stop, the same handler it gives `ChatComposer`'s `onStop`.

Nothing in Chat changes in this phase.

## 10. Tests and verification

**`test/checkpoint.test.tsx`** (web entry, inside `ThemeProvider`, state read through `aria-*`):

- Without `onRestore`: no button; the title renders; the root has no `separator` role.
- With `onRestore`: one button named "Restore, Button renamed"; `restoreLabel="Restaurar"`
  gives "Restaurar, Button renamed" and the visible word "Restaurar".
- A press calls `onRestore` once with no argument; `disabled` gives `aria-disabled="true"` and
  a press calls nothing.
- The focus case, titled exactly "restore reports intent once and hands focus to the title
  when its button leaves": focus the button, press it, re-render without `onRestore`, and
  expect the label view to be the document's active element; a second case re-renders after
  the button was blurred and expects focus to stay where it went.
- `disabled` without `onRestore` warns in development.
- The glyph is hidden from assistive technology; the title is read once.
- Materials: the tree under `<ThemeProvider glass>` holds no material node of the checkpoint's
  own and equals the solid tree apart from the Button.
- iOS and Android entries: each renders its platform Button (import the entries explicitly,
  `briefs/kit-conventions.md` section 13.1).

**Existing suites extended.** `test/skins-smoke.test.tsx` and
`test/anatomy-parts-data.test.tsx` (section 8, step 12).

**Focused commands.**

```bash
bun test ./test/checkpoint.test.tsx ./test/skins-smoke.test.tsx ./test/anatomy-parts-data.test.tsx ./test/axes.test.ts
bun test ./test/design-rules-shells.test.ts ./test/design-rules-source.test.ts ./test/design-rules-shape.test.ts ./test/design-rules-type-floors.test.ts
bun test ./test/touch-target-coverage.test.ts ./test/platform-references.test.ts ./test/native-roles.test.ts
bun test ./test/docs-showcase.test.ts ./test/docs-library.test.ts ./test/detail-presentation.test.ts ./test/detail-specs.test.ts ./test/docs-rooms.test.ts ./test/docs-platform-content.test.ts
bun test ./tools/audit/state-recipes.test.ts ./tools/audit/checklists.test.ts ./tools/docgen/doc-structure.test.ts
bun run check:api && bun run check:materials && bun run check:interactions && bun run v4:specs:check
bun run check:docs-components
bun run --cwd docs check:skins && bun run --cwd docs check:nav
bun run typecheck
```

Once per phase: `bun run docs:gen:check`, `bun run agent-docs:gen:check`,
`bun run --cwd docs typecheck`, the build and `check-size`.

**By eye.** `/components/checkpoint` and the `c-agent-trace` card's chip on the Data page:

- Web, iOS, Android; light and dark; solid and glass (identical apart from the Button's own
  treatment); 390 and 1440 wide.
- A long title truncating before the Restore button at 320 wide; the rules still visible.
- The Usage example: Restore, then Continue, then Restore again; with a keyboard on the web,
  confirm focus lands on the title after Restore and the focus ring of the next Tab is on
  Continue.
- VoiceOver and TalkBack: the title is read as text, the button with its composed name; after
  a restore the screen reader is not left on a removed node.
- Right-to-left: the button sits before the title on the reading side.
- The largest system font size on iOS and Android.

The report ends with the Preview block for `components/checkpoint`.

## 11. Acceptance criteria

- [ ] `Checkpoint` and `CheckpointProps` are exported from `@nannier/canvas`; the shell takes
      `Button` as a part and imports `Divider` and `Icon` directly.
- [ ] No string enum, no style beyond `LayoutStyle`, no width; `title` is a string and the
      button's name is `${restoreLabel}, ${title}`.
- [ ] Restore shows only with `onRestore`, calls it once per press with no argument, and is
      inert with `disabled`.
- [ ] When Restore leaves while it holds keyboard focus, focus moves to the title; when focus
      left first, nothing moves.
- [ ] The row has no role; the glyph is hidden; nothing is a live region.
- [ ] One look on the web, iOS and Android, each with its own Button; registered for the
      three-up; `PLATFORM-REFERENCES.md` has the `Shared` row.
- [ ] No material node of its own in solid or glass.
- [ ] The title's 11 px type has the `caption` role.
- [ ] `components/checkpoint` renders with its playground, anatomy (Row, Label, Restore) and the
      button keyboard table; `checkpoint` is declared after `queue` and before `flow-editor` in
      `REPOSITORY_COMPONENTS` and in `ENTRIES`; `c-agent-trace` links it.
- [ ] API, materials, interactions, state recipe, audit plan and type-role entries exist and
      their checks pass.
- [ ] The focused commands of section 10 pass; the changeset is a minor naming only
      `@nannier/canvas`.

## 12. Risks and open questions

1. **No built-in confirmation.** A restore removes later messages and cannot be undone by the
   kit. Recommended: keep the component free of a dialog and document the `AlertDialog`
   composition. Reason: the policy (confirm, offer undo, or neither) is the app's, and a
   dialog would bring an overlay and a phone sheet into a one-line rule. If the owner wants
   one, a `confirm` boolean that opens `AlertDialog` (taken as a part) is a backward-compatible
   addition.
2. **The button's name differs from shadcn.io's.** shadcn.io names it "Restore to <label>",
   which cannot be translated by swapping one word. Recommended: `${restoreLabel}, ${title}`,
   the comma form the kit uses to join a label and a value (`TraceLine`, phase 01, section 6).
3. **`restoreLabel` is both the visible word and the start of the name.** The kit's
   `<part>Label` props name icon-only controls today. Recommended: keep one prop, because this
   button shows its word and the name must begin with what is shown (WCAG 2.5.3, label in
   name).
4. **Focus lands on the title, not the composer.** shadcn.io suggests the message input. The
   component cannot know the app's composer. Recommended: the title as the fallback, so focus
   never drops to the page body, and the docs tell the app to move it on to its own message
   input from `onRestore` (which then wins, section 6).
5. **After a confirmation dialog.** An `AlertDialog` returns focus to the control that opened
   it; if that control is the Restore button the app just removed, the dialog's return has no
   target. Recommended: the "Confirm first" example's prose says the app moves focus to its
   own message input in `onConfirm`. A `ChatComposer` cannot take focus after mount until the
   focus handle in DECISIONS section 12 lands, so the example calls no focus. Not verified on
   devices.
6. **The title is uppercase mono.** It takes the hand-off Divider label's type, so a checkpoint
   reads like the kit's other labelled rules. A sentence-case 13 px label is the alternative;
   it would need a type source the hand-off does not draw for a rule. Recommended: the
   Divider's type.
7. **Ghost, not outline.** shadcn.io uses an outline button. Recommended: `ghost`, the
   Divider page's own action form, so the rule does not draw a second box around its middle.
8. **TalkBack landing on the title view.** The label view is made one accessibility element so
   that `focusInto` has a target on Android (`src/style/accessibility-focus.ts:8-9`). Not
   verified on a device; check with TalkBack during the by-eye pass.
9. **Anatomy registration through `Divider`.** `Row` measures the `Divider` from an
   `AnatomyPart` wrapper and `Label` is a view inside `Divider`'s own scope, measured through
   handlers taken above it (`src/style/anatomy.tsx:107-118`). Not run; if the figure misplaces
   a marker, register `Row` on a plain `View` around the `Divider`.
10. **Not checked.** Whether `test/detail-specs.test.ts` accepts a text knob for `restoreLabel`
    (it requires each knob to map to a real prop, which it does). It fails with a message
    that names the fix.
11. **The rule spans the row's column, not the thread.** shadcn.io's separator crosses the
    whole conversation. In `Chat` a `body` row's content column is 86 percent of the thread in
    the default layout and the reading column less 4 px in `assistant`; only `terminal` gives
    the full width (phase 08, section 5). Accepted: the checkpoint is a row like any other
    part, and widening one kind of row would be a change to Chat outside phases 07 and 08.
12. **`Depends on` differs from DECISIONS section 2.** The table lists none; this phase names
    04 and 05, because its docs examples lay out the turns as `Message` rows holding a
    `Bubble`, the precedent phase 05 sets for a dependency through its docs and tests.
    Recommended: the same correction in the section 2 table.
