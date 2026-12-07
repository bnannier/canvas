# Phase 20: Suggestion → Suggestions, Suggestion

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/suggestion |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/suggestion.md` |
| Kind | New kit component (with a backward-compatible extension of `Chip`: a `suggestion` look) |
| Canvas exports | `Suggestions`, `Suggestion`; types `SuggestionsProps`, `SuggestionProps`. Changed: `ChipProps` gains `suggestion` |
| Tier and directory | `src/molecules/suggestions/`; the Chip change is in `src/atoms/chip/` |
| Docs page | `components/suggestions`, new; `components/chip` gains one variant |
| Depends on | 06 (`Suggestions` scrolls through the kit-internal `FadeScroller` that phase creates in `src/style/fade-scroller.tsx`) |
| Unblocks | none |
| Size | M: a small row and chip over two existing pieces, plus a new Chip look with its Android, hover and accessibility rules |
| New capability needed | none |

## 1. What the shadcn component does

A row of short prompt chips that sits above the message field. Pressing a chip sends its text,
word for word, as the user's next message. It is used on the first turn (starter prompts) and
after a reply (predicted follow-ups). shadcn.io documents it as a pattern: a plain flex row and
one small outline button per prompt.

Parts:

- `Suggestions`: the row. A div that scrolls sideways with hidden scrollbars, contained
  overscroll and faded edges, or wraps.
- `Suggestion`: one chip. An outline `Button` at the small size that does not shrink, whose
  click handler calls the app's send function with its own label.

States:

- Normal: enabled chips.
- Busy: while a reply is submitted or streaming, the app hides the row or disables each chip.
- Empty: the follow-ups demo clears the row while a reply is on its way and refills it after.
- Layout: one scrolling row, or a wrapping row.

Behaviour rules:

- A press sends the chip's label as the message; there is no hidden longer prompt. Owner: the
  app (its send function).
- The list is app state: a starter list on the first turn, replaced when a reply finishes,
  cleared when the user sends. Owner: the app.
- Follow-ups come from the server (asked of the model, or derived) and are read from the last
  message once the reply is ready. Owner: the app.
- The chip is `type="button"`, so a row inside the message form never submits it. Owner: the
  component.
- Scrolling row: labels stay on one line, the row scrolls sideways, overscroll is contained,
  and an edge fades only where more content lies beyond it (both edges in browsers without
  scroll-driven animations); the fades flip in right-to-left layouts. Owner: the component.
- Wrapping row: no scroll and no fade; meant for three or four short prompts in a wide
  composer. Owner: the component.
- Keyboard focus on a chip that is clipped scrolls the row to reveal it. Owner: the component
  (the browser, in the source).
- Nothing is announced on send; the transcript reports the new message. One demo adds a
  polite live line naming the sent suggestion. Owner: the app.

Keyboard and accessibility:

- Each chip is a real button whose name is the prompt it sends.
- The row is a plain div with no role.
- Tab and Shift+Tab move between chips; Enter or Space sends. There is no arrow-key
  navigation, so every chip is a tab stop and the list should stay short.

Data: `suggestions: string[]`, where the label is the message text; the AI SDK's `status`
(`submitted`, `streaming`, `ready`) gates the row; `sendMessage({ text })` sends.

Unverified:

- The exact name and shape of the streamed follow-up data part.

## 2. What Canvas has today

- **`Chip`** is the kit's pill control. A tappable chip takes `onPress(event)`
  (`src/atoms/chip/chip.shared.tsx:142`), a leading `icon` node (`:134`), `disabled` (`:268`),
  `accessibilityLabel` (`:271`) and a `LayoutStyle` (`:275`). It is HUG (`:449`). Its looks are
  an axis resolved by `lookOf`, `token` then `option` then `link` (`:304-310`), each swapping in
  the skin's own geometry where the skin has one (`:412-427`).
- **The web and iOS chip** is the hand-off's 28 px pill with 12 px sides and a 500 13 px label
  (`src/atoms/chip/chip.styles.ts:1-27`, `:40-45`, `:109-113`); iOS ships no chip control, so
  its skin is the web skin (`:131`). A tappable pill on iOS takes 8 px of hit slop on each side
  (`:58`, `:120`), which clears 44 pt.
- **The Android chip** is the Material 3 chip: a 32 dp container at the 8 dp corner, a 1 dp
  outline, 16 dp sides, label-large type (`src/atoms/chip/chip.styles.ts:146-159`), floored to
  a 48 dp touch target when tappable (`:159`). Its comment says it draws the Material 3 chip for
  every look but names only `option`, `token` and `link` (`:164-166`). A bare outlined chip with no selection is Material 3's suggestion
  chip.
- **Hover.** Chip reads `useHover` (`src/atoms/chip/chip.shared.tsx:451`); a hovered chip
  brightens by 1.12 (`src/atoms/chip/chip.styles.ts:123`, applied at
  `src/atoms/chip/chip.shared.tsx:587`), except a link chip, which turns its ink and edge to the
  accent instead (`:515-516`).
- **Pressed semantics.** A tappable chip that is neither a link nor in a group is a
  `button` that always reports `aria-pressed` and a selected state (`:554-558`), from
  `isSelected`, which is the toggle state of a selectable chip and otherwise whether it is
  `primary` (`:484`). So a plain action chip announces itself as an unpressed toggle. A test
  pins that today: `<Chip onPress>` reports `aria-pressed="false"`
  (`test/a11y-state.test.tsx:149-154`).
- **The hand-off draws suggestion chips.** The Templates page's chat draws a row of them under
  the thread: a sideways-scrolling flex row with a 6 px gap, each chip a 30 px pill with 12 px
  sides, a 1 px `--ln2` edge, a 500 12 px label in `--tx2`, no fill, and on hover the `--sf3`
  wash with the `--tx` ink (`tools/v4/handoff/Canvas v4.0.0 Templates.dc.html:177`). The kit
  maps `--ln2` to `field-border` (`src/style/tokens.ts:69-76`), `--tx2` to `muted-foreground`
  (the link chip's mapping, `src/atoms/chip/chip.shared.tsx:505-509`) and `--sf3` to the
  `secondary` wash (`src/molecules/collapsible/collapsible.styles.ts:104`,
  `src/molecules/stats/stats.styles.ts:170`).
- **The docs already hand-compose the row.** The Chat template puts plain chips in a
  horizontal `ScrollView` inside a `Row tight` as `Chat`'s `footer`
  (`docs/src/core/data/templates/chat.tsx:14-18`, `:79-85`). That is the hand-composed form this
  phase replaces with a kit component; it is the template's look today, not the hand-off's 30 px
  chip.
- **Scrolling and lists.** Phase 06 creates `FadeScroller` (`src/style/fade-scroller.tsx`,
  numbers in `src/style/fade-scroller-look.ts`): a horizontal kit `ScrollView` with edge fades,
  reveal on focus, no tab stop while a cell is focusable, RTL flips, and `ROW_AXIS` published to
  its cells. The list pair is `listProps` and `LIST_ITEM` (`src/style/list-semantics.tsx:35-45`).
- **Missing:** a component that owns the row, the one-line chips, the send callback and the
  busy rule; a chip look that matches the hand-off's suggestion chip; and an action chip that
  is not announced as a toggle.

## 3. Conversion decisions

| shadcn.io | Canvas |
|---|---|
| `Suggestions` row | `Suggestions`, the parent of a parent and item pair (DECISIONS 3.1, section 2) |
| `Suggestion` chip | `Suggestion`, which renders the platform `Chip` with the new `suggestion` look |
| Outline `Button` at `sm` | the `Chip` `suggestion` look: the hand-off's 30 px suggestion pill on the web and iOS, the Material 3 suggestion chip on Android |
| `shrink-0`, one-line label | the chip keeps one line and its content width; the scroller publishes `ROW_AXIS` |
| `onClick(suggestion)` | `Suggestions.onSelect(text, event)`, called with the chip's `children` |
| Label equals message | `Suggestion.children` is a `string`: label, accessible name and sent text in one |
| `disabled` on each button | `disabled` on `Suggestions` (every chip) and on `Suggestion` (one chip) |
| Hide the row while busy | the app does not render it; documented in the page's guidance |
| Empty row | no chips renders nothing: no list node, no scroller |
| Scrolling row | default: `FadeScroller` with `interactive` on |
| `scroll-fade-x` mask | `FadeScroller`'s backdrop-coloured `GradientFill` fades (phase 06) |
| `overscroll-x-contain`, hidden scrollbar | `FadeScroller`'s kit `ScrollView` with no indicator and no bounce while the row fits (phase 06) |
| Focus scrolls a clipped chip into view | `FadeScroller`'s reveal with a 24 px peek (phase 06) |
| Wrapping row | `wraps` |
| No fade wanted | `plain` |
| Row has no role | `Suggestions` is a list with `listProps` and `LIST_ITEM`, named by `label` (DECISIONS 3.5): the count helps a screen reader, and the kit names its lists |
| `type="button"` | not applicable: React Native has no form submission; a `Pressable` never submits |
| Tab between chips, Enter or Space sends | each chip is a tab stop through `Chip`'s pressable; Enter and Space press it |
| Polite live line on send | dropped: the component adds no live region. An app's own `MessageScroller` log announces the new row; `Chat`'s thread is a `list` and announces nothing, as today (phase 08, section 6) |
| `useChat`, `status`, `sendMessage` | dropped: app code; the docs example shows a `pending` flag gating the row |
| Follow-ups as a streamed data part | dropped: the app owns the list |
| Leading icon (not in the source) | `Suggestion.icon?: IconName`, the kit's glyph slot (DECISIONS 3.7) |

**Export names.** `Suggestions` and `Suggestion`, as DECISIONS section 2 fixes them. A parent
and item pair is right here because the row is a real list.

**Why a children API and not a `suggestions: string[]` prop.** DECISIONS 3.1 names this pair as
the kit's parent and item form, and DECISIONS 3.2 sends a list with no fixed data shape to
children. The item carries its own `icon` and `disabled`, which a string array cannot.

**Who owns state.** The app owns the list, when it shows and when it is disabled. The
component owns layout, scrolling, fades, focus reveal and the press. It keeps no value.

**Why Chip.** The job is an action chip and Material 3 ships one (the suggestion chip), so
Android keeps the platform's own control (design language rule 4); the web and iOS take the
hand-off's suggestion pill, which differs from the default chip (30 px, a 12 px label, no fill,
a field-border edge, a hover wash in place of the brightening). The kit reuses `Chip` rather
than painting a pill of its own ("Dogfood the kit"), so this phase extends `Chip` with a fourth
look, `suggestion`, in its existing look axis.

**The action chip's semantics.** A `suggestion` chip is an action, never a toggle: its button
reports no pressed and no selected state. This changes nothing for any existing chip: the rule
is scoped to the new look, so `test/a11y-state.test.tsx:149-154` stays as it is. Section 12
recommends extending it to every plain action chip in a later change.

**Browser-only mechanisms and replacements.** The CSS mask fade becomes `FadeScroller`'s
gradient overlays; `overscroll-behavior` and the hidden scrollbar become the kit `ScrollView`
props phase 06 sets; tab-order scroll-into-view becomes `FadeScroller`'s reveal; the
`aria-live` line is dropped as above.

## 4. Canvas API

```tsx
import type { ReactNode } from "react";
import type { GestureResponderEvent } from "react-native";
import type { IconName } from "../../atoms/icon/icon.js";
import type { LayoutStyle } from "../../style/sizing.js";

export interface SuggestionsProps {
  /** `Suggestion` elements, one list item each. A row with none renders nothing. */
  children?: ReactNode;
  /**
   * Called with a chip's text and the press event when a chip is pressed. The text is the
   * chip's `children`, word for word: send it as the user's message.
   */
  onSelect?: (text: string, event: GestureResponderEvent) => void;
  /** Lay the chips out as a wrapping row instead of one scrolling row. */
  wraps?: boolean;
  /** Pack a wrapping row toward the trailing edge. Ignored by the scrolling row. */
  end?: boolean;
  /** Drop the edge fades of the scrolling row. Ignored by the wrapping row. */
  plain?: boolean;
  /** Every chip is inert, as while a reply is on its way. */
  disabled?: boolean;
  /** The list's accessible name ("Suggested prompts"). */
  label?: string;
  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only: never a restyle and never a width. */
  style?: LayoutStyle;
}

export interface SuggestionProps {
  /** The prompt: the chip's label, its accessible name and the text `onSelect` receives. */
  children: string;
  /** A kit glyph before the label, drawn in the chip's leading-icon ink and hidden from assistive technology. */
  icon?: IconName;
  /** This chip is inert. The row's `disabled` wins when it is set. */
  disabled?: boolean;
  /** Overrides the chip's accessible name; the sent text is still `children`. */
  accessibilityLabel?: string;
  /** E2E hook forwarded to the chip. */
  testID?: string;
}
```

The `Chip` extension, added to `ChipProps` in its look group (`src/atoms/chip/chip.shared.tsx:226-258`):

```tsx
/**
 * A suggested prompt, the hand-off's chat suggestion chip: 30 tall at the full round, 12 at
 * the text side, a 500 12 px label in the secondary ink inside the field-border edge, no
 * fill; a hovering pointer lays the secondary wash under the foreground ink. An action, not
 * a toggle: it reports no pressed or selected state. A selectable chip ignores it.
 * <!-- only: web android -->
 * On Android it is the Material 3 suggestion chip.
 * <!-- /only -->
 */
suggestion?: boolean;
```

**Axes and precedence.**

- `Suggestions`: layout is `wraps` (on) or the scrolling row (default). `end` applies only to
  the wrapping row and `plain` only to the scrolling row; each is ignored in the other layout.
  `disabled` is orthogonal.
- `Suggestion`: no style axis. `disabled` is the row's or its own, the row's winning when set.
- `Chip` look: `token`, then `option`, then `link`, then `suggestion` (the order of
  `lookOf`, `src/atoms/chip/chip.shared.tsx:305-310`, with the new member last). A selectable
  chip stays a toggle and ignores `suggestion`, as it ignores `href` (`:439`).

**State.** No controlled or uncontrolled value: the app passes the list and its current
`disabled`, and receives intent through `onSelect`.

**Callbacks.** `onSelect(text, event)` with a required `GestureResponderEvent`
(`briefs/authoring-rules.md` section 1, item 8). Keyboard activation on the web reaches it with
the event react-native-web hands a `Pressable` for a key press. None fires while disabled.

**Names.** `label` names the list, `accessibilityLabel` one chip (DECISIONS 3.5).

**Sizing.** `Suggestions` is FILL through `useFillStyle("Suggestions")`
(`src/style/sizing.ts:244`): the scroller needs its parent's width to know when to scroll, and
the wrapping row wraps against it. Each `Suggestion` is HUG through `Chip`'s own
`useHugStyle` (`src/atoms/chip/chip.shared.tsx:449`), resolved against the `ROW_AXIS` that the
scroller and the wrapping row publish. No measure axis.

**Examples.**

```tsx
// Starter prompts on an empty thread.
<Suggestions label="Suggested prompts" onSelect={(text) => send(text)}>
  <Suggestion>Summarize this thread</Suggestion>
  <Suggestion>Draft a reply</Suggestion>
  <Suggestion>Fix the failing build</Suggestion>
  <Suggestion>Explain the error</Suggestion>
</Suggestions>
```

```tsx
// Follow-ups after a reply, gated while the next reply is on its way.
<Suggestions wraps label="Follow-ups" disabled={pending} onSelect={(text) => send(text)}>
  {followUps.map((text) => <Suggestion key={text}>{text}</Suggestion>)}
</Suggestions>
```

```tsx
// A glyph on a chip.
<Suggestions label="Suggested prompts" onSelect={(text) => send(text)}>
  <Suggestion icon="lightbulb">Ideas for a launch post</Suggestion>
  <Suggestion icon="search">Find similar issues</Suggestion>
</Suggestions>
```

## 5. Anatomy and look

**Anatomy parts:** `Row` (the root, scroller or wrapping row) and `Suggestion` (the first
chip). The shell takes both with `useAnatomyPart` (`src/style/anatomy.tsx:90`) and renders the
rest inside `AnatomyScope` (`:99`), so each `Chip`'s own parts ("Container", "Label") register
nothing, the way `Dropdown` keeps its trigger `Button` out of its anatomy
(`src/atoms/dropdown/dropdown.shared.tsx:327-338`).

**The row, from the hand-off** (`tools/v4/handoff/Canvas v4.0.0 Templates.dc.html:177`):

| Metric | Web and iOS | Android |
|---|---|---|
| Gap between chips | 6 | 8 (Material 3 chips sit 8 dp apart, the gap the Android chip uses inside itself, `src/atoms/chip/chip.styles.ts:139`) |
| Line gap, wrapping row | 6 | 8 |
| Row padding | none: the hand-off's `0 14px 10px` is the template's placement under its thread, which the app's layout supplies | none |
| Fade width, reveal peek | `FADE_SCROLLER.fade`, `FADE_SCROLLER.peek` (24 and 24, phase 06) | the same |

The gap and the chip's glyph size (the chip table below) live in
`src/molecules/suggestions/suggestions.styles.ts`: `webSkin = { gap: 6, iconSize: 13 }`,
`iosSkin = webSkin`, `androidSkin = { gap: 8, iconSize: 18 }`. `Chip` draws whatever icon node
it is given at that node's own size (`src/atoms/chip/chip.shared.tsx:626`), so the size is the
skin's, not the chip's.

**The chip, the `suggestion` look of `Chip`:**

| Metric | Web and iOS | Android |
|---|---|---|
| Height | 30, border box | 32 dp (the Material 3 chip, unchanged) |
| Corner | the full round, `shape.web.pill` | 8 dp, `platformShape.android.chip` (unchanged) |
| Sides | 12 at the text side, 8 beside a glyph (the chip's own icon rule, `src/atoms/chip/chip.styles.ts:112`) | 16, 8 beside a glyph (unchanged) |
| Gap inside | 6 | 8 (unchanged) |
| Label | 500 12 px, line height 16, Instrument Sans | label-large 14/20 500 (unchanged) |
| Glyph | 13 px kit `Icon` (`skin.iconSize`, the size of the chip's own 13 px check, `src/atoms/chip/chip.styles.ts:121`) in the label's ink | 18 dp (`skin.iconSize`, the Material 3 chip icon, `src/atoms/chip/chip.styles.ts:23`), the accent ink (the Android chip's `accentIcon`, `src/atoms/chip/chip.styles.ts:162`, applied at `src/atoms/chip/chip.shared.tsx:613`) |
| Fill at rest | none (`transparent`) | none, the outlined chip |
| Edge | 1 px `field-border` | 1 dp outline (unchanged) |
| Ink | `muted-foreground` | the Android chip's neutral ink (unchanged) |
| Hover | the `secondary` wash and the `foreground` ink; no brightening | none: Android shows the press ripple |
| Press | the chip's resting look dims as a tappable chip does today | the ripple (unchanged) |
| Disabled | the chip's `disabledOpacity`, 0.4 (`src/atoms/chip/chip.styles.ts:124`) | 0.38 (`:163`) |
| Touch target | 8 px hit slop on iOS (46 pt); none on the web | 48 dp floor (unchanged) |

The look is added as `suggestion?: Pick<ChipSkin, "base" | "sidePadding" | "labelType" |
"selectedCheck">` on `ChipSkin`, beside `link` (`src/atoms/chip/chip.shared.tsx:120`); the web
skin declares it, iOS inherits it through `iosSkin = webSkin`, and the Android skin declares
none, so Android keeps its Material 3 chip for this look as for every other
(`src/atoms/chip/chip.styles.ts:164-166`, the shell's rule at
`src/atoms/chip/chip.shared.tsx:410-427`).

**Platforms (design language rule 4).** Web: the hand-off's suggestion pill. iOS: no chip
control exists, so the web look. Android: Material 3 ships the suggestion chip, so the Android
`Chip` draws it. `Suggestion` takes the platform `Chip` as an injected part; `Suggestions`
differs on Android only by its gap and the glyph size it hands each chip.

**Solid and glass.** Neither component paints a surface. The row adds no pane. The suggestion
chip is a bare control, like an outline Button (CLAUDE.md "Glass", controls that stay bare):
step 2 makes the look count as not `surfaced` in `Chip`'s shell (today every chip that is
not `outline` is surfaced, `src/atoms/chip/chip.shared.tsx:479`), so it mounts no `GlassPane` and keeps its edge in both modes. Its hover wash is an inner fill
through `withInnerFill(theme, ..., "soft")`, so under glass it is an ink tint, not an opaque
patch. The scroller's fades follow phase 06: the published backdrop colour, none over a
material. Solid mode is byte-identical to a solid chip row.

**Hand-off record.** The Component page does not draw this component; the Templates page draws
its chip and row (`tools/v4/handoff/Canvas v4.0.0 Templates.dc.html:177`), which is the
measurement source above. The component is filed as a repository component
(`tools/v4/repository-components.ts`), so parity tooling records no hand-off presentation for
`suggestions`; the `chip` page's new variant is an extra example on a hand-off page and renders
only at `components/chip/suggestion`.

## 6. Behaviour

**Rendering.**

- `Suggestions` reads its children with `Children.toArray`. With none it renders `null`.
- Scrolling row (default): `<FadeScroller gap={skin.gap} interactive plain={plain}
  accessibility={listProps({ label })} testID={testID} style={[fill, style]}>`, each chip in a
  `LIST_ITEM` cell as a direct child (phase 06's snap and reveal need direct cells). `snaps` is
  off: chips are narrow and a snap per chip fights a short fling.
- Wrapping row (`wraps`): a `View` with `flexDirection: "row"`, `flexWrap: "wrap"`, the
  skin's `gap` as both gaps, `justifyContent: "flex-end"` with `end`, `listProps({ label })`,
  each chip in a `LIST_ITEM` view. It publishes `ROW_AXIS` as the scroller does.
- A context from `Suggestions` carries `{ onSelect, disabled }` to its chips.

**Press.** A `Suggestion` renders `<Chip suggestion onPress={press} disabled={disabled}
icon={icon && <Icon {...{ [icon]: true }} size={skin.iconSize} decorative />}
accessibilityLabel={accessibilityLabel} testID={testID}>{children}</Chip>`, where `press`
calls the row's `onSelect(children, event)`. `Chip` types its handler's event as optional
(`src/atoms/chip/chip.shared.tsx:142`, `:518`), but a chip outside a `ChipGroup` is pressed only
through its `Pressable`, which always passes the event, so `press` forwards it as the required
`GestureResponderEvent` of `onSelect`; the test of section 10 asserts the event arrives. A `Suggestion` outside a `Suggestions` renders the
same chip with no handler and warns once in development.

**Disabled.** The row's `disabled` sets every chip inert; a chip's own `disabled` sets one.
`Chip` drops the press and reports the disabled state (`aria-disabled` and
`accessibilityState.disabled`). A disabled chip stays visible, so the row keeps its layout while
a reply streams; an app that prefers to hide the row stops rendering it.

**Busy.** The component sets no busy state: the thread carries it (DECISIONS 3.10).

**Keyboard map.**

| Key | Effect |
|---|---|
| Tab, Shift+Tab | Move to the next or previous chip; a clipped chip scrolls into view |
| Enter, Space | Send the focused chip |

This is the hand-off's `button` pattern (`tools/v4/handoff/cv-kit.js:101`), so the spec reuses
the `button` key and adds no keyboard row. The scroller is no tab stop while it holds focusable
chips (phase 06, `interactive`).

**Focus.** The component moves no focus. When the app replaces the list after a send, the
pressed chip unmounts; the focus that remains is the app's (an app with its own input moves it
there; phase 07's `ChatComposer` takes focus only at mount, `autoFocus`, until the focus
handle in DECISIONS section 12 lands). Section 12 records this.

**Roles and names.** The row is a `list` named by `label`; each cell a `listitem`; each chip a
`button` named by its text (or `accessibilityLabel`), with no pressed or selected state (the
`suggestion` look's rule, section 3). No live region.

**Pointer and touch.** Hover lays the wash on the web with a hover-capable pointer, through
`Chip`'s `useHover`. Touch has no hover. The press dims on the web and iOS and ripples on
Android, as every tappable chip does.

**RTL.** The scrolling row starts at the leading edge and its fades flip (phase 06); the
wrapping row follows the layout direction, and `end` packs toward the logical end.

**Phone.** No overlay. On a phone the scrolling row is the expected layout; `wraps` is for wide
composers.

## 7. Motion

Nothing new animates. The scroller's reveal scroll is phase 06's (no animation under Reduce
Motion). The chip's hover wash and press dim are `Chip`'s existing state styles with no
transition. No tuning-harness obligation: the hover wash is a flat token fill taken from the
hand-off line above, measured, not judged by eye; the fades are phase 06's evidence.

## 8. Work breakdown

Follow `briefs/kit-conventions.md` section 14.2; the step numbers there are in brackets.

1. **Size baseline** (DECISIONS section 10). Run `bun run build` and `bun run check-size`;
   record the three whole-kit gzip figures against `JS_MAX_GZIP` (`scripts/check-size.ts:153`)
   and the four named-import figures (`scripts/check-size.ts:381`).
2. **Chip look** [0]. In `src/atoms/chip/`:
   - `chip.shared.tsx`: add `suggestion` to `ChipProps` in the look group with the JSDoc of
     section 4; add `suggestion?: Pick<ChipSkin, "base" | "sidePadding" | "labelType" |
     "selectedCheck">` to `ChipSkin` beside `link` (`:120`); extend `ChipLook` and `lookOf`
     (`:304-310`) with `"suggestion"` last; resolve `suggestionLook` beside `linkLook`
     (`:415`) and merge it into `skin` in the same chain (`:418-427`); in the appearance chain
     (`:489-512`) add `suggestionLook` after `linkLook`: `{ bg: "transparent", border:
     tokens["field-border"] ?? tokens.input, text: tokens["muted-foreground"] }`; after the
     link hover (`:515-516`) add the suggestion hover: when hovered, not disabled and the skin
     brightens (`skin.hoverBrightness != null`), take `withInnerFill(theme, { backgroundColor:
     tokens.secondary }, "soft")` as the fill and `tokens.foreground` as the ink; leave the
     brightness filter off for the look (`:587`, beside `!link`); count the look as not
     `surfaced` (`:479`); and in the button branch (`:554-558`) report no `aria-pressed` and no
     `selected` for a tappable `suggestion` chip that is not selectable. Name `suggestion` in the
     look group comment (`:226`, "Precedence: `token` > `option` > `link` > `suggestion`") and in
     the `lookOf` summary (`:303`), the words the props table and the axes record read.
   - `chip.styles.ts`: declare `const suggestion: NonNullable<ChipSkin["suggestion"]> = {
     base: { ...shell, height: 30, gap: 6, borderRadius: shape.web.pill }, sidePadding: {
     text: 12, icon: 8, remove: 6 }, labelType: { fontSize: 12, lineHeight: 16, fontWeight:
     "500" }, selectedCheck: null };` beside `link` (`:99-105`) with a comment citing
     `Canvas v4.0.0 Templates.dc.html:177`; add it to `webSkin` (`:109-128`); extend the
     Android comment (`:164-166`) with "a suggestion (the Material 3 suggestion chip)".
   - `chip.md`: add `### Suggestion` as the last `###` under `## Variants`, after `### Token`
     (`src/atoms/chip/chip.md:219`) and before `## Do & Don't` (`:237`): three `Chip
     suggestion onPress` elements in a `Row snug wrap`. The Android sentence goes in an
     `<!-- only: web android -->` block. Chip is a hand-off page
     (`docs/src/ui/detail/presentation-data.ts:1234`), so the example renders at
     `components/chip/suggestion`.
   - `tools/axes/registry.ts`: add `"suggestion"` to `Chip.look`'s `members` (`:283`).
3. **Shell** [1]. Create `src/molecules/suggestions/suggestions.shared.tsx`: both props
   types; `SuggestionsSkin { gap: number; iconSize: number }`; `SuggestionParts { Chip }`; the
   internal context `{ onSelect, disabled }`; `createSuggestions(skin)` and
   `createSuggestion(skin, parts)`. Imports:
   `FadeScroller` from `../../style/fade-scroller.js` (phase 06; by path, not a barrel),
   `listProps` and `LIST_ITEM` from `../../style/list-semantics.js`, `useFillStyle` and
   `ROW_AXIS` from the style barrel, `useAnatomyPart`, `AnatomyPart` and `AnatomyScope` from
   `../../style/anatomy.js`, `Icon` from `../../atoms/icon/icon.js`. No `Platform.OS`, no
   window read.
4. **Styles** [1]. Create `src/molecules/suggestions/suggestions.styles.ts` with `webSkin = {
   gap: 6, iconSize: 13 }`, `export const iosSkin = webSkin;`, `androidSkin = { gap: 8, iconSize:
   18 }`, and a header comment citing the hand-off line, the Material 3 chip spacing and its
   18 dp icon.
5. **Entries** [1]. Create `suggestions.tsx`, `suggestions.ios.tsx`, `suggestions.android.tsx`.
   Each builds `Suggestions` from its skin and `Suggestion` from its skin and its platform `Chip`, imported
   by literal path in the native entries (`../../atoms/chip/chip.ios.js`,
   `../../atoms/chip/chip.android.js`), as `src/charts/metric-breakdown/metric-breakdown.android.tsx`
   does. Each exports both props types; the web entry carries a JSDoc summary on both
   components.
6. **Barrel** [2]. Add `export * from "./suggestions/suggestions.js";` to
   `src/molecules/index.ts` in alphabetical place (after `./stats/stats.js`, `:18`).
7. **Docs page** [3]. Create `src/molecules/suggestions/suggestions.md` per
   `briefs/kit-conventions.md` section 10.1 and `.agents/skills/canvas-example-style`:
   - Intro: a row of prompt chips that sends a chip's text as the user's message.
   - `## Usage`: the first example of section 4 inside the docs-only `Stateful` holder
     (`docs/src/core/live-state.tsx:43`; a fence has no `useState`), with a `Typography` line
     showing the last sent text so the press shows, `onSelect={(text) => setSent(text)}`.
   - `## Variants`: `### Wrapping` (`wraps`, four short prompts); `### Trailing` (`wraps end`);
     `### Without fades` (`plain`); `### Icons`; `### Disabled while replying` (a `Switch`
     drives `disabled`); `### Follow-ups` (the list replaced after a simulated reply, a
     `Ticker` or button driving it).
   - `## Do & Don't`: `### Send the label` (a chip that sends its own words against a chip
     whose sent text differs); `### Keep it short` (four short prompts against a row of long
     sentences); `### Use the row` (`Suggestions` against a hand-built `ScrollView` of `Chip`s,
     the Don't fence).
   - `## What the app owns`: the list, when it shows, clearing it on send, disabling it while
     a reply streams, the send itself.
   - No example names the other mobile platform (design language rule 9).
   - A fence that holds state (the sent line, the `Switch`, the follow-up list) uses `Stateful`;
     a fence has no app variables, so `send`, `pending` and `followUps` become literals or
     `Stateful` values.
8. **Docs registration** [4]. Add `{ slug: "suggestions", name: "Suggestions", category:
   "Molecules" },` to `ENTRIES` in `docs/src/core/data/components.ts` directly after phase 19's
   `inline-citation` row and before the `flow-editor` row (`:11`); add `{ "slug":
   "suggestions", "label": "Suggestions", "icon": "sparkles" }` to the "Surfaces & data" group
   of `docs/src/data/nav.config.json` after the `inline-citation` entry (the glyph is
   `sparkles`, `src/atoms/icon/icon.glyphs.ts:1697`, through `docs/src/data/nav.ts:9`); add
   `Suggestions` and `Suggestion` to the import and scope object of
   `docs/src/core/live-scope.ts` (as `Chip` at `:111` and `:283`).
9. **Repository component** [5]. In `tools/v4/repository-components.ts`:
   - In `REPOSITORY_COMPONENTS`, directly after the `"inline-citation"` entry and before
     `"flow-editor"`, declare `suggestions: { section: "Surfaces & data", after:
     "inline-citation", props: "SuggestionsProps", tier: "molecule", spec: { k:
     "label=Suggested prompts;wraps?;end?;plain?;disabled?", an: ["Row", "Suggestion"], kb:
     "button", w: "fill" } },`. The playground renders `Suggestions` with the chips of the
     Usage example (`docs/src/ui/detail/knobs.ts:77-82` picks the component from the props
     name). `kb: "button"` is the hand-off's pattern, so no `REPOSITORY_KEYBOARD` row.
   - In the `c-conversation` entry of `REPOSITORY_CARDS`, append `"suggestions"` to `links`
     and `"Suggestions"` to `groupNames`. In `ConversationCard` in `docs/src/sections/data.tsx`,
     add `Suggestions` and `Suggestion` to the kit import and, on the finished frame (`value
     === 3`), in place of phase 04's suggested reply, one `MessageScrollerItem` holding
     `<Suggestions label="Follow-ups">` with two `Suggestion` chips from a
     `CONVERSATION_FOLLOW_UPS` list in `docs/src/sections/data.data.ts`. Replace phase 04's `end
     outline` suggested-reply Bubble line with this Suggestions item; nothing else changes.
10. **Generators.** `bun run v4:specs`, then `bun tools/v4/derive-showcase.ts`, then `bun run
    docs:gen` [6].
11. **Platform references** [7]. Add beside the chat row of `PLATFORM-REFERENCES.md`: `|
    suggestions | Light | Built | (none: iOS has no suggestion or chip control; the row is the
    web look) | [suggestions (Android)](https://m3.material.io/components/chips/overview)
    (the Material 3 suggestion chip, drawn by the injected Android Chip, with the 8 dp gap
    between chips and the 18 dp chip icon of the Android skin) |
    [suggestions (Web)](https://www.shadcn.io/ui/suggestion) (shadcn.io Suggestion: a
    scrolling or wrapping row of prompt chips that send their own text) |`. The treatment is
    `Light`, not the family's usual `Shared`, because `androidSkin` is an object of its own and
    so an own look on Android (`tools/skins/divergence.ts:103`); a `Shared` tag or a none note in
    the Android cell then fails `test/platform-references.test.ts:145-170`. The Android cell
    cites the chip page, as the `chip` row does (`PLATFORM-REFERENCES.md:106`).
12. **Three-up** [8]. In `docs/src/core/platform-skins.ts` import `Suggestions` and
    `Suggestion` from `src/molecules/suggestions/suggestions.android.js` and add
    `Suggestions: SuggestionsAndroid, Suggestion: SuggestionAndroid` to the android table
    (`:152`). Not the ios table: the iOS `Suggestions` is built from the aliased web skin and
    the iOS `Suggestion` from the iOS `Chip`, which aliases the web skin, so both are the web
    build there (`tools/skins/divergence.ts:24-38`), as `MetricBreakdown` is
    (`docs/src/core/platform-skins.ts:122-125`). Run `bun run --cwd docs check:skins`.
13. **Public API** [9]. In `tools/api/manifest.ts`: `Suggestions` and `Suggestion` as `{
    kind: "component", docs: "components/suggestions" }`, `SuggestionsProps` and
    `SuggestionProps` as `{ kind: "type", docs: "components/suggestions" }`, in the form of
    `Chip` (`:67-70`). `ChipProps` keeps its entry. Run `bun run check:api --write-snapshot`,
    then `bun run check:api`.
14. **Materials** [10]. Add to `tools/materials/manifest.ts`, in the form of `Divider` (`:25`):
    - `{"name": "Suggestions", "tier": "molecules", "family": "suggestions", "docsRoute":
      "components/suggestions", "roles": ["inherited"], "target": "I scrolling or wrapping
      list of prompt chips; each Chip owns its control treatment. The edge fades are phase
      06's backdrop-coloured gradient, dropped over a material.", "unpaintedVariants": "No
      enclosing pane; the suggestion chip is a bare control with no pane in glass.",
      "verification": ["inherited-composition", "semantic-state"]}`
    - `{"name": "Suggestion", "tier": "molecules", "family": "suggestions", "docsRoute":
      "components/suggestions", "roles": ["inherited"], "target": "I the platform Chip in
      its suggestion look; no surface of its own.", "unpaintedVariants": "The chip stays
      bare: an edge and ink, a hover inner fill, no pane.", "verification":
      ["inherited-composition", "semantic-state"]}`
    - Run `bun run check:materials`.
15. **Interactions** [11]. Add `"suggestions"` to `inventory` in
    `tools/interactions/registry.ts` (`:3-5`) and an `evidence` row in the form of `:17`: `{
    id: "suggestions-send", components: ["suggestions"], layer: "unit-web", file:
    "test/suggestions.test.tsx", test: "suggestions sends a chip's own text and nothing while
    disabled" }`. Add to `e2e/support/state-recipes.ts`, in the form of `chip` (`:2057-2061`):
    `suggestions: { hover: hover("default", byRole("button", "Draft a reply")), focus:
    focus("default", byRole("button", "Draft a reply")), pressed: pressed("default",
    byRole("button", "Draft a reply")), disabled: disabled("disabledwhilereplying",
    byRole("button", "Draft a reply")) }`. The `## Usage` example's key is `default`, the label
    the generator gives it (`tools/docgen/parse-md.ts:571`), and the disabled one is the variant
    slug of `### Disabled while replying`. `Suggestions` hands `disabled` to an injected
    `Chip`, a disabled signal, so there is no `static` entry. The shell does not import
    `useHover`, so the hard-coded hover list (`tools/audit/state-recipes.test.ts:152`) does not
    change; the hover recipe is there because the chip hovers. Run `bun run
    check:interactions`, then `bun test ./tools/audit/state-recipes.test.ts`.
16. **Audit plan row** [12]. Add to `tools/audit/plan-specifics.ts`, in the form of `chip`
    (`:192`): `{ slug: "suggestions", families: ["actions"], native: "DF / M3 (iOS ships no
    chip; the platform Chip part stays, the Material 3 suggestion chip on Android)",
    specifics: ["a chip sends its own text, word for word", "an action chip, never a toggle:
    no pressed state", "scrolling row with edge fades and focus reveal, or a wrapping row",
    "the app owns the list and disables it while a reply streams"] }`.
17. **Axes** [13]. The only resolver is `Chip.look`, extended in step 2. `Suggestions` has no
    first-match chain (`wraps` chooses between two layouts and is not a precedence), so nothing
    else is registered. Run `bun run axes:record`.
18. **Design-rule registries** [14]. No radius, no text style and no `Pressable` of its own
    in `src/molecules/suggestions/`; the chip's 12 px label is at the kit's caption step and
    needs no `TEXT_ROLES` entry (that list is for text under 12 px). If
    `test/design-rules-shape.test.ts` asks for the new look's pill corner, it is the pill role
    and needs no declaration.
19. **Template.** Replace the hand-composed row in the Chat template
    (`docs/src/core/data/templates/chat.tsx:79-85`) with `<Suggestions label="Suggested
    questions" onSelect={send}>` holding one `Suggestion` per question, and drop the now unused
    `ScrollView`, `Row` and `Chip` from that file's scope if nothing else uses them.
20. **Tests** [15]. Section 10.
21. **Generated references** [18]. `bun run agent-docs:gen`.
22. **Size** (DECISIONS section 10). `bun run build` and `bun run check-size`; report the
    deltas. Raise `JS_MAX_GZIP` only if crossed, in the file's own comment form. The
    named-import budgets do not move.
23. **Changeset** [19]. Create `.changeset/suggestions.md` with `"@nannier/canvas": minor`:
    "Add `Suggestions` and `Suggestion`: a scrolling or wrapping row of prompt chips that sends
    a chip's own text as the user's message, with faded edges and focus reveal. `Chip` gains a
    `suggestion` look, the hand-off's suggestion pill on the web and iOS and the Material 3
    suggestion chip on Android, announced as an action rather than a toggle. Minor
    justification: two new public components (Suggestions, Suggestion) with their types
    (SuggestionsProps, SuggestionProps), and a new Chip option (`suggestion`), which chat
    screens build on."
24. **Verify** [20] with section 10, and end the report with Preview blocks for
    `components/suggestions` and `components/chip/suggestion`.

## 9. Chat integration

Nothing in Chat changes in this phase.

A row of suggestions is app content. Two placements, both with today's and phase 08's `Chat`:

- **After a reply, inside the thread**, as a `body` row (DECISIONS 4.7):

  ```tsx
  const rows = [
    ...messages,
    ...(followUps.length && !pending
      ? [{ id: "follow-ups", role: "assistant" as const, content: "", body: (
          <Suggestions wraps label="Follow-ups" onSelect={(text) => send(text)}>
            {followUps.map((text) => <Suggestion key={text}>{text}</Suggestion>)}
          </Suggestions>
        ) }]
      : []),
  ];
  <Chat messages={rows} ... />
  ```

  The `body` part takes the row's content column (86 percent of the thread in the default
  layout, the reading column less 4 px in `assistant`, the full width in `terminal`; phase 08,
  section 5), so the FILL row spans that column and the scrolling form has the width it needs.

- **Above the composer**, only when the app composes `ChatThread` and `ChatComposer` itself: a
  `Suggestions` between them in the app's own `Column`.
- **Under the composer**, with the one-piece `Chat`: it has no slot between the thread and the
  composer, and no phase adds one, so the row goes in the composer's `footer`, which renders
  under the well, as the Chat template does today
  (`docs/src/core/data/templates/chat.tsx:79-85`); step 19 moves that template onto
  `Suggestions` in the same place.

`Suggestions` is not a `tools` control: it is a row of content, not a 32 px control
(DECISIONS 4.6).

## 10. Tests and verification

**Create `test/suggestions.test.tsx`** (web render, `ThemeProvider light solid` unless stated):

- "suggestions sends a chip's own text and nothing while disabled": pressing each chip calls
  `onSelect` with its `children` and the event; the row's `disabled`, then one chip's
  `disabled`, sends nothing.
- "suggestions is a named list of buttons": `role="list"` named by `label`, one `listitem` per
  chip, each chip a `button` named by its text, `accessibilityLabel` overriding the name while
  `onSelect` still receives `children`.
- "suggestion chips report no pressed state": no `aria-pressed` and no `aria-selected` on a
  chip.
- "an empty suggestions row renders nothing".
- "wraps renders no scroller and end packs the row": no scroll container under `wraps`; the
  `end` row's `justifyContent`.
- "a suggestion outside a row warns once and sends nothing".
- "suggestions renders the same solid tree with and without a glass request on the web", and
  a render inside `ThemeProvider glass` with no glass pane under a chip.

**Extend `test/chip.test.tsx`:**

- "a suggestion chip takes the hand-off's suggestion pill": 30 tall, 12 px sides, 500 12 px
  label, transparent fill, `field-border` edge, `muted-foreground` ink.
- "a hovered suggestion chip lays the secondary wash under the foreground ink instead of
  brightening" (with `InteractionOverride hovered`, as the link chip's hover test does).
- "a suggestion chip is an action, not a toggle": no `aria-pressed`; a `selectable suggestion`
  chip stays a toggle with `aria-pressed`.
- `test/a11y-state.test.tsx:149-154` stays unchanged and passing.

**Extend:**

- `test/skins-smoke.test.tsx`: a `Suggestions` row in the form of `ChipGroup`'s (`:105-116`),
  `{ name: "Suggestions", dir: "molecules/suggestions", file: "suggestions", props: { label:
  "Prompts", onSelect: noop }, children: (mod) => [createElement(mod.Suggestion as never, {
  key: "a" }, "Draft a reply"), createElement(mod.Suggestion as never, { key: "b" }, "Explain
  the error")] }`, and a `Suggestion` row with `children: "Draft a reply"`.
- `test/anatomy-parts-data.test.tsx`: a `Suggestions` case beside Chat's (`:52-58`) expecting
  `["Row", "Suggestion"]`, which also proves the chips register no "Container" or "Label".
- `tools/axes` snapshot through `bun run axes:record` (step 17).

**Focused commands** (no CI, no full suite):

```sh
bun test ./test/suggestions.test.tsx ./test/chip.test.tsx ./test/chip-group.test.tsx ./test/a11y-state.test.tsx
bun test ./test/skins-smoke.test.tsx ./test/axes.test.ts ./test/touch-target-coverage.test.ts ./test/anatomy-parts-data.test.tsx
bun test ./test/design-rules-shells.test.ts ./test/design-rules-source.test.ts ./test/design-rules-shape.test.ts ./test/design-rules-type-floors.test.ts
bun test ./test/platform-references.test.ts ./test/native-roles.test.ts ./test/docs-platform-content.test.ts
bun test ./test/docs-showcase.test.ts ./test/detail-specs.test.ts ./test/detail-presentation.test.ts ./test/docs-library.test.ts
bun test ./tools/audit/state-recipes.test.ts ./tools/audit/checklists.test.ts ./tools/docgen/doc-structure.test.ts
bun test ./test/glass-controls.test.tsx ./test/fade-scroller.test.tsx
bun run check:api && bun run check:materials && bun run check:interactions && bun run v4:specs:check
bun run check:docs-components
bun run --cwd docs check:skins && bun run --cwd docs check:nav
bun run typecheck && bun run --cwd docs typecheck
```

Once per phase: `bun run docs:gen:check`, `bun run agent-docs:gen:check`.

**By eye**, on `components/suggestions`, `components/chip/suggestion`, the `c-conversation`
card on the Data page and the Chat template:

- Web, iOS and Android; light and dark; solid and glass; a desktop width and a phone width.
- The web chip beside the hand-off's template chip at the same scale: height, corner, sides,
  label, edge, ink, hover wash.
- The Android chip is the Material 3 suggestion chip with its ripple and 48 dp target.
- The scrolling row: no fade when it fits, the trailing fade at rest, both mid-scroll; the
  reveal on Tab; RTL.
- The wrapping row and `end`; a disabled row.
- A screen reader on each platform: the list and its count, each chip named by its text with no
  "toggle" or "not pressed".

## 11. Acceptance criteria

- [ ] `Suggestions`, `Suggestion`, `SuggestionsProps` and `SuggestionProps` are exported, and
      `ChipProps` gains `suggestion`; nothing else new is public.
- [ ] The API is section 4's: flat booleans, no string enum, `children: string` as the sent
      text, `style` typed `LayoutStyle`.
- [ ] Pressing a chip calls `onSelect` with its own `children` and the event; nothing fires
      while the row or the chip is disabled.
- [ ] The component keeps no list state and sends nothing itself.
- [ ] The web and iOS chip matches `Canvas v4.0.0 Templates.dc.html:177` (30 px pill, 12 px
      sides, 500 12 px label, field-border edge, secondary ink, hover wash with foreground ink).
- [ ] The Android chip is the Material 3 chip; `Suggestion` and `Suggestions` are registered in
      the android three-up table only, and `check:skins` passes; the `PLATFORM-REFERENCES.md` row is
      `Light` with the Android cell citing the Material 3 chips page.
- [ ] A suggestion chip reports no pressed or selected state; every existing chip's semantics
      and `test/a11y-state.test.tsx:149-154` are unchanged.
- [ ] The scrolling row uses phase 06's `FadeScroller` with `interactive` and adds no scroller
      of its own; the wrapping row wraps with the skin's gap and `end` packs it.
- [ ] The row is a list named by `label`, each chip a list item and a button.
- [ ] Solid mode paints no pane; glass mounts no pane under a suggestion chip and its hover
      wash is an inner fill.
- [ ] The docs page exists at `components/suggestions`, filed after `inline-citation`, linked
      from `c-conversation`; the chip page has its `Suggestion` variant; no example passes a
      style or names the other mobile platform.
- [ ] The Chat template uses `Suggestions` in place of its hand-built row.
- [ ] Every registry of section 8 has its entry and every focused command of section 10 passes.

## 12. Risks and open questions

1. **A plain action chip still announces as a toggle.** `<Chip onPress>` reports
   `aria-pressed="false"` (`src/atoms/chip/chip.shared.tsx:554-558`), pinned by
   `test/a11y-state.test.tsx:149-154`. Recommended: scope the fix to the `suggestion` look in
   this phase, and propose in a separate patch that a tappable chip which is neither selectable
   nor `primary` reports no pressed state, editing that test. Reason: the general fix changes
   every app's chips and deserves its own changeset; this phase must not move them.
2. **A new Chip look rather than a Suggestion skin.** The hand-off's suggestion chip differs
   from the default pill in height, label size, fill and hover. Recommended: the `suggestion`
   look on `Chip`, so the pill stays one control with one press, hover, glass and touch-target
   implementation. Reason: "Dogfood the kit" forbids a second pill in the molecule.
3. **`FadeScroller` without snapping.** Phase 06 built it around fixed cells and snap points.
   Chips are narrow and hug their text. Recommended: `snaps` off; reveal and fades stay. Not
   verified that the reveal math needs nothing more for cells of uneven width; it reads each
   cell's own frame in phase 06, so it should not.
4. **Focus after a send.** The pressed chip unmounts when the app replaces the list, and focus
   falls to the document. Recommended: leave focus to the app, and say on the docs page that
   the app moves focus to its own input. With `ChatComposer` that waits on the focus handle in
   DECISIONS section 12, so no example moves focus. Reason: the component cannot know where the next input is.
5. **Hiding versus disabling while busy.** shadcn.io allows either. Recommended: document
   `disabled` as the default (the row keeps its place, no layout jump), and hiding as the app's
   choice.
6. **Row gap on Android.** The hand-off draws 6; Material 3 chips sit 8 apart. Recommended: 8
   on Android with the Material 3 chip, which is why `Suggestions` diverges there.
7. **The Chat template's row.** Today it is the default 28 px chip in a `Row tight`
   (`docs/src/core/data/templates/chat.tsx:79-85`); the hand-off's template chip is 30 px with
   a 6 gap. Recommended: move the template onto `Suggestions` in this phase (step 19). Reason:
   it is the hand-off's own drawing of this component.
8. **A named list where the source has none.** shadcn.io's row has no role. Recommended: a
   list named by `label`, the kit's rule for a real list (DECISIONS 3.5); an app may omit
   `label`, which leaves an unnamed list.
9. **Always-on behaviour with no way off.** The chip's label is always one line, and every
   chip is its own tab stop (no roving focus), as in the source. Recommended: keep both;
   prompt lists are short.
10. **Not verified:** that `InteractionOverride hovered` drives the new look's hover as it
    drives the link chip's (`test/chip.test.tsx:278-291`, the same `useHover` read, so it should); that the detail playground renders the Usage
    example's chips under the knobs; that `test/design-rules-shape.test.ts` accepts the new
    look's pill without an entry.
