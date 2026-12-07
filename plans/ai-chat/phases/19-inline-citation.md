# Phase 19: Inline Citation → `InlineCitation`

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/inline-citation |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/inline-citation.md` |
| Kind | New kit component, with an extension of `Popover` |
| Canvas exports | `InlineCitation`, type `InlineCitationProps`. Changed: `PopoverProps` gains `opensOnHover`, and its `trigger` accepts an element as well as a string. Kit-internal, not public: `useHoverOpening`, `HOVER_OPENING` |
| Tier and directory | molecule, `src/molecules/inline-citation/`; the extension in `src/atoms/popover/`; the hook in `src/style/` |
| Docs page | `components/inline-citation`, new; `components/popover`, existing, gains two variants |
| Depends on | 18 (the chip shows the host that `urlHost` returns, the function that phase creates in `src/style/url-host.ts`) |
| Unblocks | 22 (`ContextMeter` opens its card through `opensOnHover` and the element trigger) |
| Size | M: a small molecule, plus a behaviour change in a shipped overlay with timers, two presentations of one card and focus rules, on three platforms |
| New capability needed | none |

## 1. What the shadcn component does

A small chip at the end of a sentence in an assistant answer. It names the site that backs the claim (the host, such as `react.dev`), links to the page, and shows the page's title and description in a card when the pointer rests on it or keyboard focus reaches it. On shadcn.io it is a pattern built from a Button-styled anchor and Hover Card, not an installable file. Sources lists every page under a reply; this ties one sentence to one page.

**Parts.**

- The chip: an anchor styled as the smallest secondary button, whose text is the host with a leading `www` removed.
- The card: the page's title in medium weight, a muted description, and a second small underlined link showing the host. About 16rem wide.

**States.**

- Card closed or open.
- On a phone or any touch: the card stays closed and a tap follows the link.

**Behaviour rules.**

- The chip is the link. Enter or a press opens the page in a new tab.
- The card opens on pointer hover and on keyboard focus. It ignores touch and the focus a tap gives. The Hover Card owns that state.
- The card closes as soon as focus leaves the chip, so the link inside the card can be reached only with a pointer.
- Escape closes the card and focus stays on the chip.
- Open and close are delayed: the library defaults are 600 and 300 ms; the demo uses 10 and 100 ms.
- The chip's text is the host, not a number or the title, so the origin is known before the card opens.
- The app owns where each chip sits in the text. The suggested way: have the model mark claims with bracketed source numbers such as `[2]`, split the text on those marks and render the matching chip in place. Sources with no mark belong in a Sources list.

**Keyboard and accessibility.**

- The chip is an anchor in the tab order; a screen reader hears the host and that it opens in a new tab.
- The library adds no ARIA relation between the chip and the card, so the title and description reach sighted users only, and the host must be meaningful alone.
- Tab and Shift+Tab move between citations and open each card.
- A Badge was rejected as the chip because it cannot take focus or navigate.

**Data.** `{ description: string; title: string; url: string }`. With the AI SDK the pages arrive as `source-url` parts (`sourceId`, `url`, optional `title`).

**Browser-only mechanisms.** Hover-only and focus-only disclosure; the library's own pointer against touch distinction; an anchor with a new-tab target; visually hidden text; chips flowing inline inside a paragraph's text.

**Unverified.** The internals of shadcn.io's Hover Card and Button (not fetched). The install command (behind sign-in).

## 2. What Canvas has today

**Popover opens on press only.** `PopoverProps` is at `src/atoms/popover/popover.shared.tsx:104-150`. Its trigger is a string that labels a built-in `Button outline small` (`trigger?: string`, `:122`; the button at `:332`, which toggles with `setOpen(!open)`), or the app anchors the card to its own node with `anchorRef`, which "omits the built-in trigger and wrapper" (`:106`, `:313`). State is `open` and `onOpenChange` (`:143`, `:145`), uncontrolled without `open` (`:176-180`). `title` and `description` are strings (`:124`, `:126`) and `children` is the body between them and the action (`:128`). Nothing in the file listens for a pointer or for focus on the trigger.

**What an open Popover does.** Escape closes it through the kit's one Escape owner (`useEscapeLayer`, `src/atoms/popover/popover.shared.tsx:184`). A card that can close is `dismissable` (`:187`): focus moves into its panel and returns on close (`usePopoverFocus`, `:193`; `src/style/use-dialog-focus.ts:203`), the panel is a dialog named by its title (`:54`), and `AnchoredOverlay` gives it an outside-press backdrop and, at the phone form factor, a sheet (`:271-290`, `sheetStyle` at `:281`). The sheet needs a card that can close: `useFormFactor() === "phone" && sheetStyle != null && dismissable` (`src/style/anchored-overlay.tsx:736`).

**A pinned card is already page content.** With `dismissable={false}` `AnchoredOverlay` takes no hardware back (`src/style/anchored-overlay.tsx:333`), moves no focus in (`:335`), is not modal (`:375`), draws no backdrop (`:1072`) and is never a sheet (`:736`). Its controls still take their place in the tab order directly after the trigger on the web, because `useAnchoredCardFocus` runs for every shown card (`src/style/use-dialog-focus.ts:432`).

**Tooltip is the kit's hover and focus precedent.** It opens on hover and focus and closes after a grace so the pointer can cross onto the bubble (`src/atoms/tooltip/tooltip.shared.tsx:176-195`; `HOVER_GRACE_MS = 100`, `src/atoms/tooltip/tooltip.styles.ts:47`). It accepts an element as its trigger through `children`: the element renders as it is, the root view around it takes no role, no tab stop and no press, and listens for the pointer on a plain `View`, because a `Pressable` wrapper would lose its hover the moment the pointer reached the control inside (`:49-59`, `:221-234`). Touch pointers are skipped (`:223-225`). Its bubble is a pinned card (`dismissable={false}`, `:254-257`) that keeps the tip open while the pointer is over it (`:280-281`). Escape closes it (`:202`). Its bubble holds one line of text and no control.

**Hover capability.** `useHoverCapable()` is false on iOS and Android, follows `(hover: hover)` live on the web, and is true on the server and the first frame (`src/style/pointer.ts:42-46`). It is public (`src/style/public.ts:89`) and no kit component reads it yet. The shell rules restrict viewport reads, not this hook (`test/design-rules-shells.test.ts:148`).

**The chip.** `Chip` with `href` is a real anchor on the web, pressable everywhere, and its `onPress` receives the event so an app can call `preventDefault()` and route (`src/atoms/chip/chip.shared.tsx:142`, `:152`, `:157`). Its `link` look is the hand-off's link pill: 26 tall at the full round, 10 at both sides, a 500 12 px label, the accent ink and edge under a pointer (`src/atoms/chip/chip.shared.tsx:258`; `src/atoms/chip/chip.styles.ts:99-102`). It takes a leading element through `icon` (`:134`), `disabled` (`:268`) and `accessibilityLabel` (`:271`). It has no `external`, no `expanded` and no forwarded ref. The Android build is the Material 3 chip, and the iOS build aliases the web skin (`docs/src/core/platform-skins.ts:122-125`).

**Opening a page.** `Button external` prevents the press and calls `Linking.openURL(href)` (`src/atoms/button/button.shared.tsx:117`, `:331`); `inlineLink` is the underlined text link (`:104`).

**Inline text.** `Markdown` takes one string (`children: string`, `src/organisms/chat/markdown.shared.tsx:9-18`). A paragraph is one selectable `Text` whose runs are nested `Text` nodes (`:20-23`, `:58-59`), and the run parser knows code, strong and emphasis only (`src/organisms/chat/markdown.logic.ts:77-92`). There is no slot for a node inside a paragraph.

**Missing.** A Popover that opens on hover and focus. A Popover trigger the app or the kit draws itself while Popover still owns the card's opening. A citation chip.

## 3. Conversion decisions

| shadcn | Canvas | Note |
|---|---|---|
| Citation (demo component, one `source`) | `InlineCitation` with `href`, `title`, `description` | Flat props: one citation is one page |
| Chip: anchor in the xs secondary button look | the kit `Chip` in its `link` look | The hand-off's own link pill; `kit-parts.md` names Chip with `href` as the nearest part |
| Chip text: the host without `www` | `urlHost(href)` | Phase 18's function |
| (none) | `mark`: a leading node the app owns | A favicon, DECISIONS 3.7 |
| Hover Card | `Popover opensOnHover` with an element `trigger` | DECISIONS 4.8; this phase owns the extension |
| Card: title, muted description | Popover's `title` and `description` | Its own anatomy and type |
| Card: second small host link | the host as a line of text where the chip is the link; a link where the chip opens the card | One link per citation in either mode (below) |
| Open on hover and focus | the same, where `useHoverCapable()` is true | |
| Touch: card never opens, tap follows the link | a press opens the card, a sheet on a phone; the link is in the card | DECISIONS 4.8: the preview must be reachable on touch |
| Card's link reachable by pointer only | the card holds no second link while the chip is one | Nothing in the card to reach |
| `delay`, `closeDelay` props | `HOVER_OPENING`, one internal table | A tuned number is never a public prop |
| Escape closes, focus stays | the same, through `useEscapeLayer` | |
| No ARIA relation, host must stand alone | the chip's name is the host, then the title | The title reaches a screen reader without the card |
| Hidden "(opens in a new tab)" | the name ends "opens in the browser" | Phase 01's wording |
| `target _blank`, `rel noreferrer` | a new-tab anchor on the web, `Linking.openURL` on a plain press | |
| Chips inline inside paragraph text | the chip follows the paragraph, in a wrapping row | Inline flow is not promised (below, and section 12) |
| `[2]` markers split by the app | the app's job, unchanged | The component is one chip |
| AI Elements carousel of sources in one card | dropped | One citation, one page; several pages are several chips or `Sources` |
| AI Elements `InlineCitationText`, `InlineCitationQuote` (kept by the migration prompt) | dropped | The text is the app's `Typography` or `Markdown`; a quote is not this page's job |
| Card about 16rem wide (`w-64`) | Popover's card width, 280 (`src/atoms/popover/popover.styles.tsx:142`) | The kit card's own measure |
| A Badge rejected as the chip (it cannot take focus) | the kit `Chip`, a link or a button and a tab stop in both modes | |
| AI SDK `source-url` parts (`sourceId`, `url`, optional `title`) | the app maps them to `href`, `title` and a `key` (section 9) | The kit reads no SDK type; a description is the app's to supply |

**Name.** `InlineCitation`, the DECISIONS section 2 name. One component with data props: a trigger part and a card part would let the two drift apart, and the card has one shape.

**The Popover extension.** DECISIONS 4.8 puts hover opening on `Popover`. Two additions make it usable by the kit and by apps alike:

1. `opensOnHover`: where the pointer can hover, the card opens while the pointer rests on the trigger or keyboard focus is on it, and closes when both have left the trigger and the card. A card opened that way is a preview: it takes no backdrop, moves no focus, is not modal and is never a sheet, which is exactly `AnchoredOverlay`'s pinned card. A press still opens a closed card everywhere, in today's form: focus moves in, an outside press closes it, and it is a sheet on a phone. Where the pointer cannot hover the prop changes nothing.
2. An element `trigger`: `trigger` accepts a React element as well as a string. The element renders as it is and stays the one interactive, named control; Popover's wrapper around it takes no role, no tab stop and no press and listens only for the pointer and for focus, which is Tooltip's element contract. Because the element owns its press, the app opens the card from it through `open` and `onOpenChange`.

A trigger the caller draws is needed here and in phase 22: this chip is a link, and the context meter's button changes look with its state. The alternative, `anchorRef`, omits Popover's wrapper, so Popover would have nothing to listen on and each owner would rebuild the timers.

**Link where the pointer hovers, button where it cannot.** Where `useHoverCapable()` is true the chip is the link, as on shadcn.io: a press or Enter opens the page, and hover or focus previews it. Where it is false (iOS, Android, a touch-only browser) hover does not exist, so the chip is a button that opens the card, and the card's host line is the link. Each mode has exactly one link per citation and one tab stop.

**Layout: after the paragraph.** `InlineCitation` is a HUG control whose root is a view. The supported placement is after the text it supports: several chips sit in a `Row wrap tight` under the paragraph (`src/atoms/layout/layout.shared.tsx:117`, `:139`). Flowing a chip inside a sentence would need three things this phase could not verify and does not build: a view nested in the kit `Text` on the three platforms (baseline alignment, selection, the press area), an overlay anchored to that nested view, and a slot in `Markdown` for a node inside a paragraph, which today has none. Section 12 states what that slot would have to be.

**State.** The card's open state is the app's when it passes `open`, and the component's otherwise (`useControllableState`, `src/style/use-controllable-state.ts:31`), reported through `onOpenChange` in both. Popover asks for the hover and focus openings through the same callback. Whether an open card is a preview is Popover's own knowledge and not public.

**Browser-only mechanisms.** Hover and focus disclosure: `useHoverOpening`, which gates on `useHoverCapable()` and skips touch pointers. The anchor: the kit `Chip` with `href`, a real anchor on the web and a pressable elsewhere. Hidden text: the composed accessible name. Inline flow: replaced by the row after the paragraph.

## 4. Canvas API

```ts
import type { ReactNode } from "react";
import type { GestureResponderEvent } from "react-native";
import type { LayoutStyle } from "../../style/index.js";

/** A chip that names the page behind a claim, links to it and previews it. HUG. */
export interface InlineCitationProps {
  /** The cited page's address. The chip shows its host. */
  href: string;
  /** The page's title: the card's heading, and part of the chip's accessible name. */
  title?: string;
  /** A line or two about the page, under the title. */
  description?: string;
  /** A leading mark the app owns (a favicon). The kit fetches none. */
  mark?: ReactNode;

  /** Called with the press that follows the link, before the page opens in the system browser. The page still opens (DECISIONS 3.11). */
  onPress?: (event: GestureResponderEvent) => void;

  /** Controlled open state of the card. */
  open?: boolean;
  /** Initial open state when uncontrolled. @default false */
  defaultOpen?: boolean;
  /** Called when the reader, the pointer or the focus opens or closes the card. */
  onOpenChange?: (open: boolean) => void;
  /** The chip ignores input, is skipped by Tab and opens no card. */
  disabled?: boolean;

  /** Replaces the chip's composed accessible name (host, title, the browser note). */
  accessibilityLabel?: string;
  /** E2E hook forwarded to the root. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width. */
  style?: LayoutStyle;
}
```

The additions to `PopoverProps` (`src/atoms/popover/popover.shared.tsx:104-150`); every other prop is unchanged:

```ts
export interface PopoverProps {
  /**
   * The trigger. A string labels the built-in outline Button. An element (a Button, a Chip,
   * a link you already have) renders as it is and stays the one interactive, named control:
   * the view around it takes no role, no tab stop and no press, so open the card from the
   * element's own press through `open` and `onOpenChange`.
   */
  trigger?: string | ReactElement;
  /**
   * Where the pointer can hover: open the card while the pointer rests on the trigger or
   * keyboard focus is on it, and close it when both have left the trigger and the card.
   * A card opened that way takes no backdrop and no focus and is never a sheet. A press
   * opens a closed card everywhere, as without this prop.
   */
  opensOnHover?: boolean;
}
```

**Axes.** None on `InlineCitation`. On `Popover`, `opensOnHover` is an orthogonal boolean; it is ignored with `inline` (the card is always shown) and, with a development warning, with `anchorRef` (Popover renders no trigger to listen on).

**State.** `open` controlled, `defaultOpen` uncontrolled, `onOpenChange(open)` in both, on `InlineCitation`. On `Popover` the existing `open` and `onOpenChange` are unchanged; an uncontrolled Popover with an element trigger and without `opensOnHover` can never open, and warns in development.

**Names.** One element, so `accessibilityLabel` replaces the composed name (DECISIONS 3, names).

**Sizing.** HUG (`useHugStyle`, `src/style/sizing.ts:150`): the chip's own width, at the start of a stretching column and content-sized in a row. No `block`, no measure axis.

**Kit-internal pieces** (exported from the kit's internal style hub, not from `src/style/public.ts`):

```ts
/** The two delays of a hover opening, in ms. The one place they live. */
export const HOVER_OPENING = { openDelay: 150, closeDelay: 100 } as const;

export interface HoverOpeningOptions {
  /** Hover and focus open the card: the owner's prop, and a pointer that can hover. */
  enabled: boolean;
  /** The card's open state, whoever owns it. */
  open: boolean;
  /** Ask the owner to open or close the card. */
  onRequest: (open: boolean) => void;
}

export interface HoverOpening {
  /** The open card was opened by the pointer or the focus: draw it as a pinned card. */
  previewing: boolean;
  /** For the plain View around the trigger. */
  trigger: Pick<ViewProps, "onPointerEnter" | "onPointerLeave" | "onFocus" | "onBlur">;
  /** For the card's panel, so the card holds itself open. */
  card: Pick<ViewProps, "onPointerEnter" | "onPointerLeave" | "onFocus" | "onBlur">;
}

export function useHoverOpening(options: HoverOpeningOptions): HoverOpening;
```

**Examples.**

```tsx
<InlineCitation
  href="https://react.dev/reference/rsc/server-components"
  title="Server Components"
  description="Components that render ahead of time, before bundling, in an environment separate from the client."
/>
```

```tsx
<Column tight>
  <Typography>Server Components render ahead of time and send no code to the client.</Typography>
  <Row wrap tight>
    <InlineCitation href="https://react.dev/reference/rsc/server-components" title="Server Components" />
    <InlineCitation href="https://nextjs.org/docs/app/getting-started/server-and-client-components" title="Server and Client Components" />
  </Row>
</Column>
```

```tsx
<Popover opensOnHover trigger="Plan limits" title="Plan limits" description="Five projects and three seats on the free plan." />
```

```tsx
<Stateful initial={false}>
  {(open, setOpen) => (
    <Popover
      opensOnHover
      open={open}
      onOpenChange={setOpen}
      title="Ada Lovelace"
      description="Wrote the first published program."
      trigger={<Chip onPress={() => { if (!open) setOpen(true); }}>Ada</Chip>}
    />
  )}
</Stateful>
```

## 5. Anatomy and look

**Anatomy parts.** `InlineCitation` adds no `AnatomyScope`, so the parts an `AnatomyProvider` numbers are Popover's own, taken at `src/atoms/popover/popover.shared.tsx:222-227`: `Trigger` (the chip), `Panel`, `Title`, `Description`. `Arrow` registers only where the skin draws a beak, and `Action` never, since the card has no action.

**Metrics.** Nothing is invented: the chip is the kit Chip's `link` look and the card is the kit Popover's.

| Part | Metric | Source |
|---|---|---|
| Chip, web and iOS | 26 tall at the full round, 10 at both sides, 6 between the mark and the label, a 500 12 px label; fill, edge and ink are the link chip's own | `src/atoms/chip/chip.styles.ts:99-102`; `src/atoms/chip/chip.shared.tsx:258` |
| Chip, Android | the Material 3 chip, as every `link` chip is there | `src/atoms/chip/chip.shared.tsx:258` |
| Chip under a pointer | the label and the edge in the accent | `src/atoms/chip/chip.shared.tsx:258` |
| Mark | the Chip's leading element; a kit `Icon` is tinted to the label, anything else is drawn as given | `src/atoms/chip/chip.shared.tsx:134` |
| No trailing arrow | the chip carries no `arrowUpRight`: at 12 px in a row of chips it adds width and no information the name does not give | decided here |
| Card, web and Android | 280 wide, the panel material at the menu corner, 16 padding | `src/atoms/popover/popover.styles.tsx:141-142` |
| Card, iOS | the iOS popover with its beak | `src/atoms/popover/popover.ios.tsx:1-7` |
| Card title | the display face at 15/19, weight 600 | `src/atoms/popover/popover.styles.tsx:113` |
| Card description | 14/21, weight 400, 8 under the title | `src/atoms/popover/popover.styles.tsx:114` |
| Host line, the chip is the link | the host as text in the caption role, 12/17.4 at weight 400, in `subtle-foreground`, in the card's body slot | `src/style/type-scale.ts:27` |
| Host line, the chip opens the card | `Button inlineLink small` with the host as its label, `href`, a new-tab `hrefAttrs` and the shell's own press (not `external`, which drops `onPress`, `src/atoms/button/button.shared.tsx:331`) | `src/atoms/button/button.shared.tsx:104` |
| Gap between chip and card | Popover's own | `src/atoms/popover/popover.shared.tsx:282` |
| Touch | the Chip's own slop and minimum target | `src/atoms/chip/chip.shared.tsx:456`, `:600` |

The component draws no corner of its own and no text under 12 px (the host line is 12), so `tools/tokens/shape-roles.ts` and `tools/tokens/type-roles.ts` need no entry.

A card with no `title` and no `description` shows the host line only; its dialog is then named "Source: " and the host through Popover's `accessibilityLabel` (`src/atoms/popover/popover.shared.tsx:108`).

**Skins.** The molecule's skin holds one text style, the host line; `iosSkin` and `androidSkin` are the web skin, as the AI family's are (DECISIONS section 6). The platform shapes come from the injected parts: each platform entry passes its own `Chip`, `Popover` and `Button` to `createInlineCitation(skin, parts)`. Because the Android chip and the iOS popover differ from the web's, both builds are registered in `docs/src/core/platform-skins.ts:131`.

**Materials.** The component paints nothing itself. The chip is the Chip's control-layer surface and the card is Popover's floating functional-layer surface (`src/atoms/popover/popover.shared.tsx:172`), in solid and in glass, with their own fallbacks. The host line is ink on the card. Manifest roles: `static` for the chip and `liquid` for the card, as `PhoneInput` records a field with a popup (`tools/materials/manifest.ts:80`).

**Parity.** The hand-off draws no citation chip. `Popover` is a hand-off component (`K.def('popover')`, `tools/v4/handoff/cv-kit-overlays.js:31`); its spec has no knob for `opensOnHover` and none is added, since the hand-off stays verbatim. `InlineCitation` is declared in `tools/v4/repository-components.ts` (section 8).

## 6. Behaviour

### Hover opening on Popover (the shared piece)

`enabled` is `opensOnHover && useHoverCapable() && !inline && anchorRef == null`. While it is false every handler is inert and `previewing` is false, so Popover is byte for byte today's.

| # | Rule |
|---|---|
| 1 | A pointer that is not touch enters the trigger's view: cancel any pending close; if the card is closed, start the open delay (`openDelay`). Touch pointers are skipped, as in Tooltip (`src/atoms/tooltip/tooltip.shared.tsx:223-225`) |
| 2 | The pointer leaves the trigger's view: cancel a pending open; if the card is a preview, start the close delay (`closeDelay`) |
| 3 | Focus reaches the trigger: open at once, with no delay, unless rule 8 holds it back |
| 4 | Focus leaves the trigger: start the close delay |
| 5 | The pointer enters the card, or focus moves into it: cancel the pending close. Leaving the card, or focus leaving it, starts the close delay again |
| 6 | When the close delay ends and neither the pointer nor the focus is on the trigger or the card, ask the owner to close |
| 7 | The hook closes only what it opened. A card opened by a press or by the app is never closed by the pointer leaving or by a blur |
| 8 | After any close, focus on the trigger opens nothing until the trigger has lost focus once. So Escape, and the focus that returns to the trigger when a pressed-open card closes, do not reopen it |
| 9 | Escape closes the card through `useEscapeLayer` and leaves focus where it is (`src/atoms/popover/popover.shared.tsx:184`). The pointer still resting on the trigger reopens nothing: only an enter starts a delay |
| 10 | `enabled` turning false while a preview is open (a mouse is unplugged) asks the owner to close. Timers are cleared on unmount |

A request goes through Popover's `setOpen` (`src/atoms/popover/popover.shared.tsx:177-180`), so `onOpenChange` fires in controlled and uncontrolled use. `previewing` turns true when the hook's request opens a closed card and false when `open` turns false.

**The two presentations.**

| | Preview (opened by hover or focus) | Opened by a press, or by the app |
|---|---|---|
| `AnchoredOverlay dismissable` | false | today's value (`src/atoms/popover/popover.shared.tsx:187`) |
| Backdrop, outside press | none; the page stays live | closes the card |
| Focus | stays on the trigger; Tab moves into the card's controls, which follow the trigger in the tab order | moves into the panel and returns on close |
| Panel role | `group`, named as today | `dialog`, as today (`:54`) |
| Phone form factor | the anchored card (a hovering pointer on a narrow window) | the sheet |
| Screen readers on iOS and Android | does not occur: there is no hover | modal, as today |
| Closes on | pointer and focus both gone, Escape | outside press, Escape, hardware back, the action |

**The trigger's press.**

- Built-in string trigger: a press opens a closed card (pressed-open form), does nothing while a preview is showing, and closes a pressed-open card. Without `opensOnHover` there is never a preview, so this is today's toggle.
- Element trigger: Popover takes no press. The owner opens the card from the element's press, and the two kit owners use one rule: `if (!open) setOpen(true)`.

**Element trigger.** The element is rendered in place of the built-in button inside the trigger wrap (`src/atoms/popover/popover.shared.tsx:331`). The card anchors to Popover's wrapper, which hugs the element (`:326-330`). Focus returns to the first tab stop inside the wrapper, which is the element (`returnFocusRef` is passed only for the built-in button, `:289`). The dialog's fallback name uses a string trigger only (`:304`); an element trigger with neither `title` nor `accessibilityLabel` warns in development and is named "Popover".

### InlineCitation

**Modes.** `link = useHoverCapable()`.

| | The chip is the link (`link` true) | The chip opens the card (`link` false) |
|---|---|---|
| Chip | `Chip link` with `href` and a new-tab `hrefAttrs`; role link | `Chip link` with `onPress`; role button |
| Press, Enter | `onPress(event)`, then prevent the anchor and `Linking.openURL(href)`, phase 01's rule for an external line with a handler. A modifier or auxiliary click is left to the browser (`browserOwnsClick`, `src/style/link-press.ts:4`) and calls nothing | opens the card if it is closed |
| Hover, focus | previews the card (rules 1 to 10) | nothing: there is no hover, and focus opens nothing |
| Card's host line | text | `Button inlineLink small` with `href` and a new-tab `hrefAttrs`; its press calls `onPress(event)`, then prevents the anchor and calls `Linking.openURL(href)`; named by the host and "opens in the browser" |
| Card presentation | preview: anchored, no backdrop | anchored with a backdrop on a tablet, a sheet on a phone |
| Accessible name | host, then title, then "opens in the browser" | host, then title |

- The mode follows the capability live: plugging a mouse into a tablet browser turns the chip into a link at the next render. On the server and the first frame it is a link (`src/style/pointer.ts:42-46`).
- On a device with both a hovering pointer and a touch screen, the chip is a link and a touch follows it; the card then opens only by focus. This is shadcn.io's touch behaviour and is accepted for that one class of device (section 12).
- A controlled `open` works in both modes; a card the app opens is the pressed-open form.
- `disabled`: the chip is disabled, the anchor is dropped, and Popover is given `open={false}`.
- `title` empty: the name is the host and the browser note; the card shows what it has.

**Streaming.** None. The chip is drawn from its props; an app adds chips when a reply's sources are known.

**Keyboard.**

| Key | Effect |
|---|---|
| Tab, Shift+Tab | Moves between citations. Where the chip is the link, arriving opens its preview and leaving closes it |
| Enter | Where the chip is the link: opens the page. Space does nothing on a link |
| Enter, Space | Where the chip opens the card: opens it, and focus moves into the card |
| Tab, inside a pressed-open card | Reaches the host link, then the control after the chip; Shift+Tab returns to the chip |
| Escape | Closes the card. Focus stays on the chip, or returns to it from the card |

**Roles and names.** The chip is a link or a button as above. The preview panel is a group and the pressed-open panel a dialog, both named by the title. The mark is hidden from assistive technology. No live region: a preview is not announced, because the chip's name already carries the title.

**Pointer and touch.** Hover exists only for mouse and pen pointers (rule 1). A touch never previews. On a phone a pressed-open card is the Popover sheet with its scrim and drag-free dismissal, unchanged.

## 7. Motion

Nothing new animates. The card's entrance is `AnchoredOverlay`'s, the sheet's is the sheet's, the chip's hover ink switches without a transition as every link chip's does, and none of them is changed. Reduce Motion needs nothing of this phase.

The two delays are intervals, not motion. They live in one table, `HOVER_OPENING`, in `src/style/hover-opening.ts`, the file this phase will create for the hook.

| Constant | Value | Why |
|---|---|---|
| `openDelay` | 150 | A card covers the text under it, so a pointer crossing a row of chips must not flash one card per chip. shadcn.io's demo uses 10 and its library default 600; 150 is the kit's hover interval (`HOVER.button.duration`, `src/style/motion.ts:97`) |
| `closeDelay` | 100 | Long enough to cross the gap onto the card; the value Tooltip already uses (`src/atoms/tooltip/tooltip.styles.ts:47`) and shadcn.io's demo value |

They are judged by tests with a fake clock, not by eye, so the table is not a tuning source, needs no file of its own, sits in `src/style/hover-opening.ts` with the hook, and `.tuning-harness.json` is unchanged. The keys are `openDelay` and `closeDelay`, never `duration`, so the transition-length rule in `test/design-rules-source.test.ts` does not read them.

## 8. Work breakdown

Follow `briefs/kit-conventions.md` section 14.2; the steps below name what is specific to this phase.

1. **Hook.** Create `src/style/hover-opening.ts`: `HOVER_OPENING`, the two interfaces and `useHoverOpening` as sections 4 and 6 define them. State: `previewing` in `useState`; the pointer and focus flags, the suppress flag of rule 8 and the two timers in refs. Export it from `src/style/index.ts` beside the pointer hooks (`src/style/index.ts:45`). Do not add it to `src/style/public.ts`.
2. **Popover shell** (`src/atoms/popover/popover.shared.tsx`).
   - Widen `trigger` to `string | ReactElement` and add `opensOnHover`, with the JSDoc of section 4 (`:122`).
   - After `setOpen` (`:177-180`): read `useHoverCapable()`, call `useHoverOpening({ enabled, open, onRequest: setOpen })`.
   - Derive `const closes = dismissable && !hover.previewing` and use it where `dismissable` is used for focus and for the overlay: `usePopoverFocus(open && !inline && closes)` (`:193`) and `dismissable={closes}` (`:287`). `dismissable` itself keeps its meaning (`:187`).
   - Spread `hover.trigger` on the wrapper view (`:326-330`) and `hover.card` on `PopoverFocusPanel`'s root (`:54`), which also takes `role={previewing ? "group" : "dialog"}`. Write each handler as a conditional prop at the JSX site (`onPointerEnter={enabled ? hover.trigger.onPointerEnter : undefined}`), so the state audit can read the gate and places the signal only on the examples that pass `opensOnHover` (step 9).
   - Built-in trigger press (`:332`): open when closed, nothing while previewing, close otherwise.
   - Element trigger: when `trigger` is an element, render it in the trigger wrap in place of the Button (`:331-335`), pass no `returnFocusRef` (`:289`), and use the string form only for the panel's fallback name (`:304`). Add the two development warnings of section 4.
   - No change to the skins, to `popover.tsx`, `popover.ios.tsx` or `popover.android.tsx`.
3. **Popover page** (`src/atoms/popover/popover.md`). Append two variants after "Controlled" (`:103`) and before `## Do & Don't` (`:123`): `### On hover` (the third example of section 4) and `### Element trigger` (the fourth). Neither is in Popover's reference list (`docs/src/ui/detail/presentation-data.ts:5431-5438`), so they render only at `components/popover/onhover` and `components/popover/elementtrigger` (`docs/src/lib/variant.ts:9-11`). In `## Accessibility` (`:193`), extend the first paragraph, keeping its opening words, with: a card opened by hover or focus takes no focus and no backdrop, stays while the pointer or the focus is on it, and closes on Escape; an element trigger keeps its own role and name. Add no paragraph, since the detail page matches the section's paragraphs by count. The platform blocks need no change: the behaviour does not exist on iOS or Android.
4. **Molecule logic.** Create `src/molecules/inline-citation/inline-citation.logic.ts`: `citationName(host, title, link)` (the composed accessible name) and `citationPanelName(host)`. Pure.
5. **Molecule skin.** Create `src/molecules/inline-citation/inline-citation.styles.ts`: `InlineCitationSkin { host(tokens): TextStyle }`, `webSkin` with the host line of section 5, `export const iosSkin = webSkin; export const androidSkin = webSkin;`.
6. **Molecule shell.** Create `src/molecules/inline-citation/inline-citation.shared.tsx`: the props interface with the JSDoc of section 4, `InlineCitationParts { Chip?, Popover?, Button? }` defaulting to the web builds, and `createInlineCitation(skin, parts)`. It reads `useHoverCapable()`, holds `open` with `useControllableState`, imports `urlHost` from the internal style hub, and renders `<Popover opensOnHover open onOpenChange title description accessibilityLabel trigger={<Chip link …>{host}</Chip>}>` with the host line as children. It applies `useHugStyle()` through Popover's `style`, passes `testID` to Popover, and imports nothing from `react-native` but `Linking` and types.
7. **Entries.** Create `inline-citation.tsx`, `inline-citation.ios.tsx` and `inline-citation.android.tsx` in the same directory. The web entry calls `createInlineCitation(webSkin)`. The iOS entry injects `Chip` from `../../atoms/chip/chip.ios.js`, `Popover` from `../../atoms/popover/popover.ios.js` and `Button` from `../../atoms/button/button.ios.js`; the Android entry the three `.android.js` builds. Each re-exports `InlineCitationProps`; the JSDoc summary sits on the web entry.
8. **Barrel, page, registration.**
   - Add `export * from "./inline-citation/inline-citation.js";` to `src/molecules/index.ts`.
   - Create `src/molecules/inline-citation/inline-citation.md`. Usage is the first example of section 4. Variants, one fence each: After a paragraph (the second example), With a mark, Without a description, Controlled (inside `Stateful`), Disabled. Do and Don't: a chip after the sentence it supports against a row of chips with no text; `InlineCitation` against a hand-built `Chip` inside a `Tooltip`; `Sources` for the whole list against twenty chips. A paragraph states that the chip is a link where a pointer hovers and opens the card elsewhere. No example names a mobile platform.
   - `docs/src/core/data/components.ts`: add `{ slug: "inline-citation", name: "InlineCitation", category: "Molecules" }` directly after the `sources` row and before the `flow-editor` row (`docs/src/core/data/components.ts:11`). No `stageAlign`: a hugging chip sits at the stage's default.
   - `docs/src/data/nav.config.json`: add `{ "slug": "inline-citation", "label": "InlineCitation", "icon": "link" }` directly after the `sources` entry of the "Surfaces & data" group.
   - `docs/src/core/live-scope.ts`: add `InlineCitation` to the import and the scope object (`docs/src/core/live-scope.ts:76`, `:248`).
   - `docs/src/core/platform-skins.ts`: add the two literal imports in the form of Popover's (`docs/src/core/platform-skins.ts:34-35`) and `InlineCitation: InlineCitationIOS` and `InlineCitation: InlineCitationAndroid` to the two tables (`:131`). Run `bun run --cwd docs check:skins`; if it reports the iOS build as the web build, as it does for `MetricBreakdown` (`:122-125`), drop the iOS row as its message says.
9. **Repository filing and registries.**
   - `tools/v4/repository-components.ts`, declared directly after `sources` and before `flow-editor`:

     ```ts
     "inline-citation": {
       section: "Surfaces & data",
       after: "sources",
       props: "InlineCitationProps",
       tier: "molecule",
       spec: {
         k: "href=https://react.dev/reference/rsc/server-components;title=Server Components;description=Components that render ahead of time, on the server.;defaultOpen?;disabled?",
         st: "-|hover|focus|open|disabled",
         an: ["Trigger", "Panel", "Title", "Description"],
         kb: "inline-citation",
       },
     },
     ```

     No `w`: the hand-off writes `w` only for `fill` components. A knob value holds no `;`, the DSL's separator (`tools/v4/derive-detail-specs.ts:161-167`).
   - `REPOSITORY_KEYBOARD`, before the `flow-editor` row:

     ```ts
     "inline-citation": [
       ["Tab · Shift+Tab", "Moves between citations; where a pointer hovers, arriving previews the page and leaving closes the preview"],
       ["Enter", "Opens the page, or opens the card where the chip is a button"],
       ["Escape", "Closes the card and keeps focus on the chip"],
     ],
     ```

   - `REPOSITORY_CARDS`: on `c-agent-trace`, append `"inline-citation"` to `links` and `"InlineCitation"` to `groupNames`. The card's scene in `docs/src/sections/data.tsx` is not changed: a citation belongs to prose, which that card does not show. Then `bun run v4:specs` and `bun tools/v4/derive-showcase.ts`.
   - `tools/api/manifest.ts` (`:106-107` is the form): `InlineCitation` as a component and `InlineCitationProps` as a type, both `docs: "components/inline-citation"`. `PopoverProps` is already listed; the snapshot holds names only. `bun run check:api --write-snapshot`, then `bun run check:api`.
   - `tools/materials/manifest.ts`, in the form of `PhoneInput`'s entry (`:80`): `{"name": "InlineCitation", "tier": "molecules", "family": "inline-citation", "docsRoute": "components/inline-citation", "roles": ["static", "liquid"], "target": "G the citation chip (the kit Chip's link pill); L the anchored source card (the kit Popover); title, description and host ink stay sharp.", "unpaintedVariants": "The component paints no surface of its own; do not materialize label, icon or data ink.", "verification": ["solid-appearance", "glass-appearance", "mode-switch", "accessibility-fallback", "runtime-capability", "semantic-state", "open-surface"]}`. Popover's entry (`:41`) is unchanged. `bun run check:materials`.
   - `tools/interactions/registry.ts`: add `"inline-citation"` to `inventory` (`:5`) and three `evidence` rows whose `test` strings are exact titles: `{ id: "popover-hover-opening", components: ["popover"], layer: "unit-web", file: "test/popover-hover.test.tsx", test: "a hover or a focus opens a preview that takes no focus and closes when both leave" }`, `{ id: "inline-citation-link", components: ["inline-citation"], layer: "unit-web", file: "test/inline-citation.test.tsx", test: "where a pointer hovers the chip is a link that previews its page on focus and opens it on Enter" }` and `{ id: "inline-citation-press", components: ["inline-citation"], layer: "unit-web", file: "test/inline-citation.test.tsx", test: "where no pointer hovers the chip opens the card and the card holds the link" }` (both files are ones this phase creates).
   - `e2e/support/state-recipes.ts`, `"inline-citation"`: the shell renders only kit components, so its source gives it no hover, focus or press signal of its own (those are the `Chip`'s and Popover's, and a recipe on a control another kit component renders answers nothing, `tools/audit/state-recipes.test.ts:383`). Its signals are the overlay it opens by handing Popover `open`, and the `disabled` it hands the Chip (`tools/audit/interaction-signals.ts:36-46`). So the entry is `open: open("default", INLINE_CITATION_OPEN, ALL_ROWS, "focus on the Default example's chip, which shows its source card, in the row")` and `disabled: disabled("disabled", byLabel(/^react\.dev/))` on the Disabled variant (found by its name, since a disabled chip drops its anchor and its role is the Chip's, `src/atoms/chip/chip.shared.tsx:149`). `INLINE_CITATION_OPEN` is a new `OpenSpec` in the form of `AVATAR_MENU_OPEN` (`e2e/support/state-recipes.ts:1934-1942`): `open` focuses `scope.getByRole("link", { name: /^react\.dev/ }).last()`, `trigger` is the same link, `role: { shows: /render ahead of time/ }` (the Default example's description), `adds: 1`, and no `pointerHeld`, so the recipe answers no hover and the list of hover openings at `tools/audit/state-recipes.test.ts:158` stays `["tooltip"]`. A press cannot open it on the web rows: there the chip is a link and a press follows it. In `tools/audit/state-recipes.test.ts`, add `"inline-citation": "InlineCitation"` to `OPENED_EXPORT` (`:75`).
   - Popover's own entry (`e2e/support/state-recipes.ts:2185-2187`): the new `onPointerEnter` and `onPointerLeave` on the trigger wrapper are a hover signal (`tools/audit/interaction-signals.ts:293`), and the On hover example of step 3 is a rail example that passes `opensOnHover` (the audit reads every fence of the page, `tools/audit/state-coverage.ts:189-195`), so an `unpassed` exemption would fail. Add `hover: hoverOpen("onhover", POPOVER_HOVER_CARD, "the pointer rests on the On hover example's Plan limits trigger, which floats its card")` (the helper at `e2e/support/state-recipes.ts:1663`), where `POPOVER_HOVER_CARD` is a new `OpenSpec & { control: ControlSpec }` in the form of `CALENDAR_HOVER_CARD` (`e2e/support/state-recipes.ts:1971-1985`, used at `:2417`): `open` rests the pointer on the "Plan limits" button, `role: { shows: /Five projects and three seats/ }`, `adds: 1`, `pointerHeld: true`, `close` moves the pointer to `NEUTRAL_POINT`, and `control` names the trigger wrapper Popover's own function renders. A `hoverOpen` recipe is a hover recipe, not an opening that also answers hover, so the `:158` list is unchanged. Neither shell imports `useHover`, so the list at `:152` is unchanged. `bun run check:interactions`, `bun test ./tools/audit/state-recipes.test.ts`.
   - `tools/audit/plan-specifics.ts`: append `"opens on hover and focus where the pointer can hover"` to the `popover` row's specifics (`:212`), and add `{ slug: "inline-citation", families: ["menus-overlays"], native: "DF / DF (neither platform ships a citation control; the platform Chip, Popover and Button parts stay)", specifics: ["a link where the pointer can hover, a button that opens the card elsewhere", "one link per citation in either mode", "the preview takes no focus and no backdrop; WCAG 1.4.13", "the name carries host and title", "a sheet on a phone"] }`.
   - Axes: no resolver is added, since neither shell gains a first-match chain. If `bun test ./test/axes.test.ts` reports one, record it in `tools/axes/not-axes.ts` with its reason.
10. **Platform references.** Add to `PLATFORM-REFERENCES.md`, after the `sources` row: `| inline-citation | Shared | Built | (none: iOS has no citation or hover card control; the chip opens the platform popover, a sheet on a phone) | (none: Material 3 has no citation component; the chip is the Material 3 chip and its card the kit popover) | [inline-citation (Web)](https://www.shadcn.io/ui/inline-citation) (shadcn.io Inline Citation: a host chip that links to the page and previews its title and description) |`.
11. **Generate.** `bun run docs:gen`, `bun run agent-docs:gen`.
12. **Tests.** Section 10.
13. **Size.** Build and measure the three bundles against `JS_MAX_GZIP` (`scripts/check-size.ts:153`); raise it in the same commit with the measured figures only if the kit crosses it.
14. **Changeset.** Create `.changeset/inline-citation.md`, `"@nannier/canvas": minor`: "Add InlineCitation, a new public molecule: a chip that names the page behind a claim, links to it and previews its title and description. Where a pointer can hover the chip is the link and the card previews on hover and focus; elsewhere a press opens the card, a sheet on a phone. Popover gains `opensOnHover`, and its `trigger` now also accepts an element that keeps its own press and name. Minor justification: a new public component (InlineCitation) with its type (InlineCitationProps), and two backward-compatible additions to PopoverProps."
15. **Verify** (section 10) and commit with the repository's author identity.

## 9. Chat integration

Nothing in Chat changes in this phase. `Chat` imports nothing from it, `ChatMessageData` gets no field, and `Markdown` is not changed. Citations reach a thread as a `body` row after the text row they support (DECISIONS 4.7):

```tsx
const messages: ChatMessageData[] = [
  { id: "m3", role: "assistant", content: "Server Components render ahead of time and send no code to the client." },
  {
    id: "m3-citations",
    role: "assistant",
    content: "",
    body: (
      <Row wrap tight>
        {cited.map((source) => (
          <InlineCitation key={source.id} href={source.href} title={source.title} description={source.description} />
        ))}
      </Row>
    ),
  },
];
```

- The granularity is the row: an app that wants a citation after each paragraph splits the reply into one text row per paragraph, each followed by its citations row. The `[2]` markers a model emits are removed from the text by the app when it splits.
- A reply whose sources carry no position gets one `Sources` row (phase 18) and no chips.
- The row hugs: `Row` is a layout container, so the chips keep their own width inside the stretching content column a `body` row gets.
- The preview card portals through the app's `OverlayProvider` (`src/style/portal.tsx:159`; `Chat` mounts none, before or after phase 08) like every anchored overlay; inside a scrolling thread it follows `AnchoredOverlay`'s placement, which this phase does not change.

## 10. Tests and verification

**`test/use-hover-opening.test.tsx`** (a new file this phase creates; a fake clock): the ten rules of section 6, one case each, including a pointer that crosses from trigger to card inside the close delay, a touch pointer that opens nothing, focus arriving with no delay, the suppress rule after Escape and after a pressed-open card returns focus, a pressed-open card that survives the pointer leaving, and `enabled` turning false with a preview open.

**`test/popover-hover.test.tsx`** (a new file this phase creates; web entry, inside `ThemeProvider` and an `OverlayProvider`, `window.matchMedia` stubbed as `test/pointer.test.tsx:18-22` does):

- The exactly titled case "a hover or a focus opens a preview that takes no focus and closes when both leave".
- A preview has no backdrop, its panel is a group, and `document.activeElement` is still the trigger; a pressed-open card is a dialog that holds focus, as `test/popover.test.tsx:31` pins today.
- Tab from the trigger of a preview reaches an action button in the card, and the card stays open while it holds focus.
- Escape closes a preview and leaves focus on the trigger; the card does not reopen.
- A press on the built-in trigger while a preview shows changes nothing; after Escape it opens the pressed-open form.
- With `(hover: hover)` false, `opensOnHover` renders today's tree and hover and focus open nothing.
- At the phone form factor a preview is an anchored card and a pressed-open card is the sheet.
- An element trigger renders once, keeps its role and name, and is not wrapped in a second button; an uncontrolled Popover with an element trigger and no `opensOnHover` warns; `opensOnHover` with `anchorRef` warns.
- `onOpenChange` receives `true` and `false` for hover openings in controlled use.
- Without `opensOnHover`, the five existing cases of `test/popover.test.tsx:12-48` pass unchanged.

**`test/inline-citation.test.tsx`** (a new file this phase creates):

- The exactly titled case "where a pointer hovers the chip is a link that previews its page on focus and opens it on Enter": an anchor with the address and a new-tab target, named "react.dev, Server Components, opens in the browser"; focus shows the title and description; Enter calls `Linking.openURL` once.
- The exactly titled case "where no pointer hovers the chip opens the card and the card holds the link": a button named "react.dev, Server Components"; a press opens a dialog; the host inside it is a link that calls `Linking.openURL`.
- `onPress` receives the event before `Linking.openURL` is called, and the page still opens, from the chip in link mode and from the card's host link in button mode.
- A modifier click calls neither `onPress` nor `Linking.openURL`.
- The card in link mode holds no link; the page has one link per citation.
- `www.` is removed from the chip; `mark` renders before the host.
- `open`, `defaultOpen`, `onOpenChange` controlled and uncontrolled; `disabled` drops the anchor and opens nothing.
- No `title`: the name is "react.dev, opens in the browser" and the card's panel is named "Source: react.dev".
- Flipping the stubbed capability turns the link into a button in place.

**Existing suites to extend.** `test/skins-smoke.test.tsx`: `{ name: "InlineCitation", dir: "molecules/inline-citation", file: "inline-citation", props: { href: "https://react.dev", title: "React" } }`, in the form of the Popover row (`test/skins-smoke.test.tsx:147`). `test/anatomy-parts-overlays.test.tsx`: an `InlineCitation defaultOpen` registers `Trigger`, `Panel`, `Title` and `Description`, beside the Popover case (`test/anatomy-parts-overlays.test.tsx:71`).

**Focused commands.**

```bash
bun test ./test/use-hover-opening.test.tsx ./test/popover-hover.test.tsx ./test/inline-citation.test.tsx
bun test ./test/popover.test.tsx ./test/popover-anchor.test.tsx ./test/popover-look.test.ts ./test/pointer.test.tsx
bun test ./test/anchored-overlay-focus.test.tsx ./test/anchored-overlay-dismissal.test.tsx ./test/anchored-overlay-sheet.test.tsx ./test/overlay-escape.test.tsx
bun test ./test/skins-smoke.test.tsx ./test/anatomy-parts-overlays.test.tsx ./test/axes.test.ts
bun test ./test/design-rules-shells.test.ts ./test/design-rules-source.test.ts ./test/touch-target-coverage.test.ts
bun test ./test/platform-references.test.ts ./test/native-roles.test.ts ./test/no-console-violations.test.tsx
bun test ./test/docs-showcase.test.ts ./test/docs-library.test.ts ./test/detail-presentation.test.ts ./test/detail-specs.test.ts ./test/docs-rooms.test.ts ./test/docs-navigation.test.ts ./test/docs-platform-content.test.ts
bun test ./tools/audit/state-recipes.test.ts ./tools/audit/checklists.test.ts ./tools/docgen/doc-structure.test.ts
bun run check:api && bun run check:materials && bun run check:interactions && bun run v4:specs:check
bun run check:docs-components
bun run --cwd docs check:skins && bun run --cwd docs check:nav
bun run typecheck
```

Once per phase: `bun run docs:gen:check`, `bun run agent-docs:gen:check`, `bun run --cwd docs typecheck`, the build and `check-size`.

**By eye.** `/components/inline-citation`, `/components/popover/onhover`, `/components/popover/elementtrigger`, and every other Popover example for no change:

- Web with a mouse: rest on a chip, cross onto the card, leave; sweep across a row of chips and confirm no card flashes; Tab through the row; Escape; a middle click and a modifier click on a chip.
- Web in a touch emulation with `(hover: none)`: a tap opens the card, a tap outside closes it, the host link opens the page; at 390 wide the card is the sheet.
- iOS and Android: a press opens the popover or, on a phone, the sheet; the host link opens the system browser; VoiceOver and TalkBack read the chip's name with the title and enter the card.
- Light and dark; solid and glass; 390 and 1440 wide; a chip row that wraps; the largest system font size.
- A chip inside a scrolling thread and inside a `Dialog`: Escape closes the card first and the dialog second.

The report ends with the Preview blocks for `components/inline-citation`, `components/popover/onhover` and `components/popover/elementtrigger`.

## 11. Acceptance criteria

- [ ] `InlineCitation` is exported from `@nannier/canvas` with `InlineCitationProps`; `useHoverOpening` and `HOVER_OPENING` are not public.
- [ ] `Popover` takes `opensOnHover` and an element `trigger`; without either, its tree and behaviour are unchanged and its existing tests pass untouched.
- [ ] Where the pointer can hover, a `Popover opensOnHover` previews on hover and on focus, holds while the pointer or the focus is on the trigger or the card, and closes on leaving both or on Escape, without moving focus or drawing a backdrop.
- [ ] A press opens a closed card on every platform in today's form, and that form is a sheet on a phone.
- [ ] Focus returning to the trigger after a close does not reopen the card.
- [ ] The two delays live only in `HOVER_OPENING`; no public prop carries a delay.
- [ ] Where a pointer hovers, the chip is a real anchor that opens the system browser and previews its page; elsewhere it is a button that opens the card, and the card holds the link. Each mode has one link per citation.
- [ ] The chip's accessible name carries the host and the title, and the browser note when it is a link.
- [ ] `onPress` is called first, then the page opens in the system browser.
- [ ] The chip is the kit `Chip` and the card the kit `Popover`; the component paints nothing of its own, in solid and in glass.
- [ ] Each platform entry injects its own `Chip`, `Popover` and `Button`; the docs registry and `PLATFORM-REFERENCES.md` say so.
- [ ] `components/inline-citation` renders with its playground, anatomy, states and keyboard table; Popover's page has the two new variants; `c-agent-trace` links `inline-citation`.
- [ ] `inline-citation` is declared directly after `sources` and before `flow-editor` in `REPOSITORY_COMPONENTS`, `REPOSITORY_KEYBOARD` and `ENTRIES`.
- [ ] API, materials, interactions, state recipes and audit plan each have their entry and their check passes.
- [ ] The focused commands of section 10 pass; the changeset is a minor naming only `@nannier/canvas`.

## 12. Risks and open questions

1. **Inline flow inside a sentence is not built.** The name says inline and shadcn.io's chip sits in the text. Decided: the chip follows the paragraph. Not verified, and each must hold on the web, iOS and Android before the kit promises more: a pressable view nested in the kit `Text` aligns to the baseline, keeps its press area and does not break the paragraph's selection (`src/organisms/chat/markdown.shared.tsx:58-59` sets `selectable`); an overlay can be anchored to that nested view; the no-provider fallback, which positions the card inside the trigger's wrapper, works inside a text run. What `Markdown` would need is a prop that maps a marker in the string to a node, for example `references?: ReactNode[]` with `[n]` in the text rendering `references[n - 1]`, parsed in `markdownRuns` (`src/organisms/chat/markdown.logic.ts:77-92`). That is a change to a shipped organism and to how `Chat` renders text, so it is the owner's decision and a phase of its own; recommended only after the three checks pass in a harness route.
2. **An element trigger on Popover.** DECISIONS 4.8 names hover and focus opening only. The element trigger is added because both owners draw their own trigger and `anchorRef` leaves Popover nothing to listen on. It widens a public type. The alternative keeps `trigger` a string and gives the two kit owners a private channel; that was rejected because an app that wants a hover card off its own link has the same need. Recommended: record the element trigger in DECISIONS 4.8.
3. **The chip changes role with the pointer.** It is a link where a pointer hovers and a button elsewhere, and the capability can change while the page is open. Decided: accept it. The alternative, a button everywhere, costs a mouse user a second click for every citation and removes the real anchor (no middle click, no copy link).
4. **Hybrid devices.** A laptop with a touch screen reports a hovering pointer, so a touch follows the link and never shows the card. That is shadcn.io's behaviour for every touch; here it is left for hybrids only, because the capability is per device and not per press. Not fixed in this phase.
5. **No link in the preview card.** shadcn.io keeps a pointer-only link there. Decided: text, so the page has one link and one tab stop per citation.
6. **The chip in button mode announces no popup.** `Chip` has no `expanded` or `haspopup`, which `Button` has (`src/atoms/button/button.shared.tsx:194`, `:200`). The dialog is announced when focus enters it. Recommended follow-up, not in this phase: add the two props to `Chip` in the same form.
7. **Chip, not Button.** shadcn.io styles the anchor as its smallest secondary button. The kit's smallest button is 32 tall (`src/atoms/button/button.styles.ts:262`), too heavy beside 15 px text; the link chip is 26 and is the hand-off's own link pill. On Android it is the 32 dp Material 3 chip.
8. **A dependency DECISIONS does not list.** This phase imports `urlHost` from phase 18 (its section 12, item 7). Recommended: add 18 to this phase's dependency cell in DECISIONS section 2.
9. **The open delay is 150 ms, not shadcn.io's 10.** Chosen so a pointer crossing a row of chips opens nothing. It applies to every `opensOnHover` Popover, including phase 22's meter, where a single control would tolerate less. One table is kept; revisit only with a reason seen in use.
10. **Tooltip keeps its own timers.** Its grace and handlers predate the hook and are not moved onto it here: its bubble opens with no delay and holds no control, and changing a shipped tooltip is outside this phase. The two share the 100 ms close value by copy. Recommended follow-up: move Tooltip onto `useHoverOpening` with `openDelay: 0`.
11. **A preview panel is a group, not a dialog.** A card that takes no focus is not a dialog, and it is not a tooltip because it may hold a control. Not verified with screen readers on the web; the chip's name carries the title either way.
12. **Popover's accessibility text.** Step 3 extends an existing paragraph because the detail page appears to match that section by paragraph count (`docs/src/ui/detail/presentation-data.ts:5431-5438` and the lines after it). Not checked how the match is made; if `bun test ./test/detail-presentation.test.ts` or the page at `/components/popover` shows a difference, follow the message.
13. **Not checked.** Whether the state audit reads the gate on the new Popover handlers as written in step 2, so that the reference examples without `opensOnHover` render no hover signal; whether `check:skins` counts the iOS build as divergent; whether the Anatomy figure registers Popover's parts through the molecule; whether the `hoverOpen` capture on Popover's On hover example also answers the hover signal the card's own hold handlers give inside the overlay (step 9). Each is a failing check or test with a clear message.
14. **Size.** The hook and the molecule are small, and the ceiling has little room left (DECISIONS section 10). Measure and raise with figures if crossed.
