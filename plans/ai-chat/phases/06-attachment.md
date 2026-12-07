# Phase 06: Attachment → Attachment, AttachmentGroup

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/attachment |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/attachment.md` |
| Kind | New kit component |
| Canvas exports | `Attachment`, `AttachmentGroup`; types `AttachmentProps`, `AttachmentGroupProps`, `AttachmentAction` |
| Tier and directory | `src/molecules/attachment/`; the shared scroller is a new file, `src/style/fade-scroller.tsx`, and its number table a second new file, `src/style/fade-scroller-look.ts`; both are kit-internal and imported by path |
| Docs page | `components/attachment`, new |
| Depends on | 04 (the `### Attachments` variant this phase appends to `message.md` puts a `Bubble` in the row); 05 (that variant is a `Message` row on the page that phase creates) |
| Unblocks | 07 (staged files in `ChatComposer`), 08 (files on a message), 20 (`Suggestions` reuses the fading scroller) |
| Size | L: a card with three sizes, five states and an actions cluster, plus a shared scroller with snap, edge fades and a backdrop publish that touches two shared style modules |
| New capability needed | none |

## 1. What the shadcn component does

A compact card for one file: a preview (a type glyph or an image thumbnail), the file name, a
second line such as "PDF · 2.4 MB", and small icon buttons such as remove or retry. An upload
state changes how it looks. It draws a file and never uploads one. A group lays several cards
out in one row that scrolls sideways. It is used in composers and on messages.

Parts:

- `Attachment`: the root. It carries the orientation, the size and the state.
- `AttachmentMedia`: the leading preview, either a glyph in a small container or a square image cropped to cover.
- `AttachmentContent`: the wrapper around the two text lines.
- `AttachmentTitle`: the file name, one line, cut with an ellipsis.
- `AttachmentDescription`: the second line (type, size, progress words, state words), one line, cut with an ellipsis.
- `AttachmentActions`: the container of the action buttons. It stacks above the trigger.
- `AttachmentAction`: one small ghost icon button. Its label is its only accessible name.
- `AttachmentTrigger`: an invisible button over the whole card, for a preview or a link.
- `AttachmentGroup`: a horizontal row of cards.

States (one at a time, set by the app):

- idle: picked, not sent. The card has a dashed border.
- uploading: the title shimmers. The demo puts a spinner in the media, "Uploading · 64%" in the description, and renames the action "Cancel uploading <name>".
- processing: the title shimmers. The description reads like "Processing document".
- error: the media glyph and the description turn red, and a retry button appears beside remove. The description reads like "Upload failed".
- done: the default, a plain finished card.

Behaviour rules:

- The app owns the state. The component only draws the state it is given and adds no accessibility state for it.
- The app owns the upload: the request, the progress number and the result. Progress is text the app writes into the description. There is no built-in progress bar.
- The app owns the thumbnail source: it shows a local object URL at once and revokes it when the card is removed or the real URL arrives.
- Remove is the app's: on press the app deletes the file from its list and cancels a running upload. The component reports the press.
- The trigger covers the whole card. Pressing it opens a preview dialog or follows a link (the image demo opens a new tab). The app owns the dialog's open state and the destination. The action buttons sit above the trigger and stay pressable.
- A long name is cut with an ellipsis only once the card has a width: the card sizes to its content up to its container, so the app gives it a width or stretches it.
- The group scrolls sideways, snaps to each card and fades at its edges. The app gives each card a fixed width. The scroll position is the browser's.
- Three sizes: the default suits a composer, the small one sits beside message text, the smallest shows the name alone.
- Two orientations: a row, or a column that makes a tall image card.
- An action button accepts the page's Button props (size, style, loading, pill, click effect, focusable while disabled, a replacement host element).
- The upload demo is the app's code: picking files creates cards that go from uploading to done while a timer counts the description up.

Keyboard and accessibility:

- Tab and Shift+Tab move between the trigger and the actions. Enter activates either. Space presses a button.
- Focus on the trigger or on an action draws the focus ring around the whole card.
- Every icon button needs a label that names the file ("Remove report.pdf", "Cancel uploading design-system.zip").
- The trigger needs a label ("Preview research-summary.pdf").
- A thumbnail needs real alternative text, or an empty one when the title already names the file.
- The state must be written into the description, because the state adds no ARIA.
- The demo spinner is a status element named "Loading". The app announces completion or failure, with the file name, in a live region of its own.

Data it consumes: a state word; a file's name, size and type, formatted by the app into the
description; for a model file part, a URL, a media type and an optional file name.

Unverified:

- Exact dimensions, which glyphs and which spinner the demos use, and the shimmer timing.
- Whether the shimmer covers the description as well as the title.
- The list of examples on the page (the facts file holds seven unreadable entries).
- Whether an AI Elements equivalent exists (the page does not say).

## 2. What Canvas has today

- **The data shape.** `ChatAttachmentData` is `id`, `name`, `uploading?`, `error?`, `notice?` (`src/organisms/chat/chat.shared.tsx:26-33`). A message carries `attachments` (`src/organisms/chat/chat.shared.tsx:81`), and the composer takes `onAttach`, `attachments`, `onRemoveAttachment` and `attaching` (`src/organisms/chat/chat.shared.tsx:171-175`). A message reports an opened file through `onOpenAttachment` (`src/organisms/chat/chat.shared.tsx:109`).
- **The drawing.** An internal `Attachments` function draws each file as a kit `Chip` with a 14 px paperclip (`src/organisms/chat/chat.shared.tsx:248-266`): destructive when `error` (`:255`), pressable only while it is neither uploading nor failed (`:256`), removable (`:257`), named `Open <name>` when it opens (`:258`), disabled with the composer (`:259`). Under the chip it stacks a `Spinner small muted` labelled "Uploading <name>…" (`:261`), a polite live "Upload failed" (`:262`) and the `notice` (`:263`).
- **Where it is used.** On a message row (`src/organisms/chat/chat.shared.tsx:486`, `:492`) and inside the composer well (`src/organisms/chat/chat.shared.tsx:607`), above the row that holds the attach button (`:608-610`). Send is blocked while a file uploads or has failed (`src/organisms/chat/chat.shared.tsx:586-587`).
- **Layout today is a wrapping row**, never a scroller: `src/organisms/chat/chat.styles.ts:65`, `:66` and `:80`. The muted line under a chip is 11/14 (`src/organisms/chat/chat.styles.ts:151`). The iOS and Android chat skins alias the web skin (`src/organisms/chat/chat.styles.ts:157-158`).
- **Parts.** Chat takes `Spinner` and `Chip` as injected platform parts (`src/organisms/chat/chat.shared.tsx:212-213`, `:222`; `src/organisms/chat/chat.ios.tsx:7-8`, `:18`).
- **Tests that pin it.** A button named `Remove notes.txt` and the visible text "Upload failed" (`test/chat.test.tsx:79`, `:90`).
- **A press target with inner buttons.** The kit never nests a button in a button. A tappable and removable `Chip` is a plain shell holding two sibling buttons (`src/atoms/chip/chip.shared.tsx:698-711`); its remove control is a `Pressable` named `Remove <label>` (`src/atoms/chip/chip.shared.tsx:673-696`, name at `:685`) whose 18 px box reaches the platform target through hit slop (`src/atoms/chip/chip.styles.ts:50-55`). `StackedList` states the same rule for a row with a trailing control (`src/molecules/stacked-lists/stacked-lists.shared.tsx:399-406`, `:108-112`).
- **A ring around a frame.** `useFocusFrame` lets a focused inner node draw its ring on an outer frame (`src/style/focus-frame.tsx:57-74`, `:80`); `StackedList` spreads `target` on the inner node and puts `ring()` on its `GlassSurface` (`src/molecules/stacked-lists/stacked-lists.shared.tsx:269`, `:542-547`, `:565`).
- **Links.** `Chip` takes `href` and `hrefAttrs` (`src/atoms/chip/chip.shared.tsx:143-157`) and renders a real anchor on the web (`src/atoms/chip/chip.shared.tsx:523-526`).
- **Pieces to compose.** `Image` with a `cover` fit and `alt` (`src/atoms/image/image.shared.tsx:56-98`), used for a card cover as `src/molecules/card/card.shared.tsx:757-767` shows. `Spinner` at 14, 20 and 32 px (`src/atoms/spinner/spinner.shared.tsx:21-56`, `:76`), a `progressbar` to assistive tech (`test/spinner-accessibility.test.tsx:27`). `Progress` with `value` as a 0 to 1 fraction and a `small` track (`src/atoms/progress/progress.shared.tsx:31-33`, `:75`). `Button` with the 28 px `compactIcon` box (`src/atoms/button/button.shared.tsx:133`, `src/atoms/button/button.styles.ts:300`). The glyphs `fileText`, `image`, `x`, `refreshCw` and `paperclip` (`src/atoms/icon/icon.glyphs.ts:760`, `:994`, `:2091`, `:1487`, `:1349`), named by `IconName` (`src/atoms/icon/icon.glyphs.ts:2994`).
- **The nearest molecule.** `MediaObject` is the model for the shell: its factory (`src/molecules/media-objects/media-objects.shared.tsx:198`), its anatomy parts taken before the scope (`:205-210`), its static material theme (`:212`), its pressable pane host (`:288`) and its content-layer `GlassSurface` (`:331`), which is static material by default for that layer (`src/style/glass-surface/glass-surface-props.ts:30-31`).
- **Horizontal scrolling.** The kit `ScrollView` (`src/style/scroll-view.tsx:31`) with `useHorizontalScrollFocus` (`src/style/use-scroll-focus.ts:93-97`), which gives a scrollport a tab stop only while it overflows (`src/style/use-scroll-focus.ts:9-25`). `Tabs` scrolls a row this way, spreading only the drag gating (`scrollEnabled`, `src/organisms/tabs/tabs.shared.tsx:592-605`) and no tab stop, so its triggers are the stops; it brings the active trigger into view with a 24 px peek, animated unless Reduce Motion is on (`src/organisms/tabs/tabs.shared.tsx:228`, `:237-250`, `:541-566`). `Carousel` pages with `pagingEnabled` (`src/organisms/carousel/carousel.shared.tsx:473`), and the kit scroller keeps each child a direct child so a paging scroller on the web gives each one its own snap cell (`src/style/scroll-ancestry.tsx:62-66`).
- **A faded scroll edge.** One exists: the mobile navbar paints the page colour over a strip and fades it out with `GradientFill` (`src/organisms/navbars/navbars.shared.tsx:583-590`, `src/style/gradient-fill.tsx:31`, geometry at `src/organisms/navbars/navbars.styles.ts:76-80`). The `Tabs` and `Navbar` scrolling rows have no fade.
- **What is behind a node.** The kit publishes only whether a glass material renders behind a node (`src/style/glass-surface/material-behind.tsx:23`, `:32`). Nothing publishes the opaque colour of the surface behind it.
- **The hand-off.** It draws a file chip on a message (`tools/v4/handoff/cv-kit-code3.js:128`) and a staged, removable chip in the composer (`tools/v4/handoff/cv-kit-code3.js:133`). Its default chat preview shows neither (`tools/v4/handoff/cv-kit-data.js:60`). It draws no two-line file card and no scroll-edge fade.

Missing: a public file component; a second line; a thumbnail; a tall image card; a processing or
a pending state; a progress bar; a retry action or any action beside remove; a scrolling group;
a horizontal scroller with faded edges; any way for a scroller to learn the colour behind it.

## 3. Conversion decisions

| shadcn.io | Canvas |
|---|---|
| `Attachment` (root) | `Attachment`, one component (DECISIONS 3.1) |
| `Attachment.orientation` horizontal, vertical | boolean `stacked` for the column; the row is the default. Ignored at `tiny` |
| `Attachment.size` default, sm, xs | size axis `small`, `tiny`; none is the default card |
| `Attachment.state` | state axis `error`, `uploading`, `processing`, `pending`; none is done |
| `className` on every part | dropped: the kit has no styling escape hatch |
| `AttachmentMedia` | the Media part, drawn by the component from `media`, `src` or `icon` |
| `AttachmentMedia.variant` icon, image | no prop: an image when `src` is passed, a glyph otherwise, an app node when `media` is passed |
| `AttachmentContent` | internal text column |
| `AttachmentTitle` | `name: string` |
| `AttachmentDescription` | `description?: string`: the card truncates it, so it is text, as `MediaObject`'s is (`src/molecules/media-objects/media-objects.shared.tsx:111`) |
| `AttachmentActions` | the Actions part, built from `onRemove`, `onRetry` and `actions` |
| `AttachmentAction` | `onRemove`, `onRetry`, or one item of the Canvas type `AttachmentAction` in `actions` |
| `AttachmentAction.size` | dropped: the component picks the action box from its own size |
| `AttachmentAction.variant` | dropped: actions are ghost icon buttons; a destructive or filled action is not a file-card action |
| `AttachmentAction.clickEffect` | dropped: press feedback is the platform Button's |
| `AttachmentAction.focusableWhenDisabled` | dropped: a disabled kit button leaves the tab order |
| `AttachmentAction.isLoading` | dropped: the running signal is the card's state, drawn once in the media |
| `AttachmentAction.nativeButton`, `render` | dropped: Base UI host replacement has no React Native meaning |
| `AttachmentAction.pill` | dropped: the action box shape is the hand-off's utility box |
| `AttachmentTrigger` | `onPress` and `href` on `Attachment`; its label is `openLabel` |
| `AttachmentTrigger.render` (dialog trigger or link) | dropped: the app opens its own `Dialog` from `onPress`, or passes `href` |
| `AttachmentGroup` | `AttachmentGroup` |
| State idle (dashed border) | `pending`: a dashed hairline |
| State uploading (title shimmer, spinner, cancel label) | `uploading`: the `Spinner` part in the media, an optional bar from `progress`, remove renamed "Cancel uploading <name>". No shimmer (see below) |
| State processing | `processing`: the `Spinner` part in the media. No shimmer |
| State error (red glyph and line, retry) | `error`: destructive ink on the glyph and the second line, `onRetry` shown, the words announced politely |
| State done | no prop |
| State adds no ARIA | changed: the card sets `busy` while uploading or processing and announces the failure words (DECISIONS 3.10) |
| The app owns state and the upload | kept (DECISIONS 3.9) |
| Progress is description text, no bar | kept as text, and `progress` adds a thin bar (DECISIONS 4.5) |
| Thumbnail from an object URL | dropped as a mechanism: the app passes any image source as `src`, or its own node as `media` |
| Remove cancels the upload | the app's, from `onRemove` |
| Trigger covers the card, actions above | the body is one `Pressable`, the actions are its siblings |
| Link opens a new tab | `external` with `href`: a new tab on the web, the system browser natively (DECISIONS 3.11); an in-app link navigates from `onPress` |
| Preview in a Dialog | the app's `Dialog`, opened from `onPress` |
| Truncation needs a width | the card hugs up to its container and truncates; `block` stretches it; a scrolling group gives it a fixed cell |
| Group scrolls, snaps, fades | the shared `FadeScroller` |
| Fixed card width in a group | the group's cell width from the width scale, never an app width |
| Upload demo with a timer | a docs example only |
| Write the state into the description | built in: default state words, overridable with `statusLabel`, and `description` wins when passed |
| Action labels name the file | defaults `Remove <name>`, `Cancel uploading <name>`, `Retry <name>`; `label` on a custom action |
| Trigger label | `openLabel`, default `Open <name>` (today's name, `src/organisms/chat/chat.shared.tsx:258`) |
| Thumbnail alt, or empty | `alt`; without it the thumbnail is hidden from assistive tech |
| Spinner named "Loading" | the busy indicator is named with the state words and the file name |
| App live region for completion and failure | failure is announced by the component; completion stays the app's |
| Ring around the whole card | the body's ring is drawn on the card through `useFocusFrame`; an action keeps its own ring |
| Tab, Enter, Space | the platform's own, through `Pressable` and `Button` |
| Composed from Button | the injected `Button` part |
| Composed from Spinner, Progress | injected parts |
| Composed from Dialog, Input, Message | not part of this component: the app's dialog, `ChatComposer` (phase 07), `Message` (phase 05) |
| Base UI render prop | dropped |
| lucide-react icons | kit glyphs by `IconName` |
| File input, `URL.createObjectURL` | the app's |
| CSS shimmer on the title | dropped |
| CSS dashed border | `borderStyle: "dashed"`, a React Native style on every platform |
| CSS scroll-snap | the scroller's `pagingEnabled` on the web and measured snap offsets natively |
| CSS mask fade | two gradient overlays in the backdrop's colour |
| Invisible overlay button with z-index | sibling press targets |
| Dialog portal | the app's kit `Dialog` |
| `data-*` attribute styling | the skin reads resolved props |
| File name, size, type | `name`; the app formats size and type into `description` |
| AI SDK file part (`url`, `mediaType`, `filename`) | the app maps it: `filename` to `name`, an image `url` to `src`, `mediaType` to `icon` and `description` |
| Chips stretch in a column, fixed in a group | `block`, and the group's cells |
| Sits in the composer at size sm | phase 07's choice; Chat uses `tiny` (section 9) |

**Names.** `Attachment` and `AttachmentGroup` are DECISIONS section 2's. The item type is
`AttachmentAction`, the name DECISIONS sections 3.12 and 4.5 give it: a companion type takes
its component's name and a plain suffix, and only Chat's types end in `Data`. shadcn.io's part
of the same name is a component; the Canvas name is a type, and Canvas has no such component.

**One component.** The seven inner parts have one fixed arrangement, so they are props of
`Attachment` (DECISIONS 3.1). The group is a real list and stays a parent.

**State.** The app owns everything: which state, the progress number, the list, the preview. The
component holds only pointer and focus state, and the scroller holds its scroll geometry.

**Browser-only mechanisms.**

- *Title shimmer.* Dropped. The running signal is the `Spinner` part in the media plus the state words. Phase 01 owns the family's running treatment for a status line's title, and this phase imports nothing from it (its two dependencies are the phases whose components its docs variant renders). A card is small, a group can show ten of them, and ten loops for one signal the spinner already gives is not worth it.
- *Overlay trigger with z-index.* Replaced by the kit's sibling rule (`src/atoms/chip/chip.shared.tsx:698-703`): the card shell is a plain surface that holds a body `Pressable` (media and text) and, beside it, the action buttons. Nothing nests, on any platform.
- *Scroll-snap.* The scroller passes `pagingEnabled`, which react-native-web turns into a mandatory horizontal snap with one snap cell per direct child (the kit keeps children direct for that, `src/style/scroll-ancestry.tsx:62-66`), together with `snapToOffsets` measured from the cells and a fast deceleration for iOS and Android.
- *Mask fade.* React Native has no alpha mask for views. The kit's one scroll-edge fade is an overlay gradient in the backdrop's colour (`src/organisms/navbars/navbars.shared.tsx:583-590`), and the scroller reuses that mechanism. It therefore needs the backdrop's colour, which section 5 settles.
- *New-tab link.* `external`: the anchor's new-tab attributes on the web and `Linking.openURL` on every platform, as `Button` opens an external link (`src/atoms/button/button.shared.tsx:116-117`, `:331`). The card does not expose `hrefAttrs`, which `Chip` forwards for the web alone (`src/atoms/chip/chip.shared.tsx:153-157`).
- *Object URLs, file input, Dialog portal, `data-*` styling.* The app's, the kit `Dialog`'s, and the skin's.

## 4. Canvas API

```tsx
/** One extra icon action on a file card. Remove and retry have their own props. */
export interface AttachmentAction {
  /** The glyph the button draws. */
  icon: IconName;
  /** The whole accessible name, since the button shows no text. Write the file name into it: "Copy link to report.pdf". */
  label: string;
  /** Called when the button is pressed. */
  onPress?: (event: GestureResponderEvent) => void;
  /** The action cannot be pressed: dimmed and out of the tab order. */
  disabled?: boolean;
}

export interface AttachmentProps {
  /** The file name: the card's title, one line, cut with an ellipsis. `ChatAttachmentData.name`. */
  name: string;
  /**
   * The muted second line, one line, cut with an ellipsis: type and size, or progress words
   * ("PDF · 2.4 MB", "Uploading · 64%"). Without it an active state shows its own words
   * (`statusLabel`). Not drawn at `tiny`.
   */
  description?: string;
  /**
   * A short line under the card, at every size: what happened or what to do next ("Try
   * attaching the file again."). Destructive ink while `error`. `ChatAttachmentData.notice`.
   */
  notice?: string;

  // State (pick one; none is a finished file). Precedence: `error` > `uploading` >
  // `processing` > `pending`.
  /** The upload or the processing failed: destructive ink, the failure words, and `onRetry`. */
  error?: boolean;
  /** Bytes are moving: a busy indicator in the media, and the bar when `progress` is passed. */
  uploading?: boolean;
  /** Uploaded and being read by the service: a busy indicator in the media. */
  processing?: boolean;
  /** Picked and not sent: a dashed edge. */
  pending?: boolean;
  /** Upload completion as a fraction from 0 to 1, the scale of `Progress.value`. Draws a thin bar while `uploading`. Ignored otherwise. */
  progress?: number;
  /**
   * The words for the active state. Defaults: "Uploading", "Processing", "Upload failed";
   * `pending` has none. Shown as the second line when no `description` is passed, announced
   * politely while `error`, and joined with the name to label the busy indicator
   * ("Uploading report.pdf").
   */
  statusLabel?: string;

  // Size (pick one; none is the two-line card). Precedence: `tiny` > `small`.
  /** The name-only chip of a conversation row. */
  tiny?: boolean;
  /** A smaller two-line card, for beside message text. */
  small?: boolean;

  // Layout and state booleans, each orthogonal.
  /** Media above the text: a tall image card. Ignored at `tiny`. */
  stacked?: boolean;
  /** Fill the parent instead of hugging the content. */
  block?: boolean;
  /** Dims the card and makes its body and every action inert. */
  disabled?: boolean;

  // Media. Precedence: `media` > `src` > `icon`.
  /** An app-owned node for the media box: the app's own image component or file-type badge. */
  media?: ReactNode;
  /** A thumbnail the kit draws: a URI or a bundled asset, square, cropped to cover. */
  src?: string | number;
  /** Alternative text for `src`. Omit it when the name already says what the image is. */
  alt?: string;
  /** The type glyph. Default `fileText`. */
  icon?: IconName;

  // Whole-card press.
  /**
   * Press handler. Alone it makes the body (media and text) one press target: open a
   * preview, select the file. With `href` it receives the link's press first and may call
   * `event.preventDefault()` to route in the app.
   */
  onPress?: (event: GestureResponderEvent) => void;
  /** Makes the body a link, a real anchor on the web. Natively pair it with `onPress`, or pass `external`. */
  href?: string;
  /** With `href`: open in the system browser on every platform, and say so in the accessible name. */
  external?: boolean;
  /**
   * The body's accessible name. Default `Open <name>`, then "opens in the browser" for an
   * external link. Passing it replaces both.
   */
  openLabel?: string;

  // Actions, drawn after the text in this order: `actions`, retry, remove.
  /** Shows the remove button. The app removes the file and cancels its upload. */
  onRemove?: () => void;
  /** Default `Remove <name>`, and `Cancel uploading <name>` while `uploading`. */
  removeLabel?: string;
  /** Shows the retry button, only while `error`. */
  onRetry?: () => void;
  /** Default `Retry <name>`. */
  retryLabel?: string;
  /** Extra icon actions (download, copy link), each with its own `onPress`. */
  actions?: readonly AttachmentAction[];

  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only: never a restyle and never a width. */
  style?: LayoutStyle;
}

export interface AttachmentGroupProps {
  /** `Attachment` elements, one list item each. */
  children?: ReactNode;
  /** Lay the files out as a wrapping row instead of one scrolling row. */
  wraps?: boolean;
  /** Pack a wrapping group toward the trailing edge: a sender's own files. */
  end?: boolean;
  /** Drop the edge fades of the scrolling row. */
  plain?: boolean;

  // Size for every file in the group that passes none. Precedence: `tiny` > `small`.
  /** Every file that passes no size is the name-only chip. */
  tiny?: boolean;
  /** Every file that passes no size is the smaller two-line card. */
  small?: boolean;

  /** The list's accessible name ("Attached files"). */
  label?: string;
  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only: never a restyle and never a width. */
  style?: LayoutStyle;
}
```

**Axes and precedence.**

- State: `error`, then `uploading`, then `processing`, then `pending`. The four states and this order are DECISIONS 4.5's as amended (section 12, item 1). `progress` draws only when the resolved state is `uploading`. It is a fraction from 0 to 1 and goes to the `Progress` part's `value` as it is, which holds it to that range (`src/atoms/progress/progress.shared.tsx:111-116`).
- Size: `tiny`, then `small`. A file's own size prop wins over its group's. `tiny` is not on the kit's general size axis (`small`, `large`); it is the kit's existing word for the step under `small`, with this precedence on `Avatar` (`src/atoms/avatar/avatar.shared.tsx:118-119`) and the same word on `Badge` and `Swatch` (`src/atoms/badge/badge.shared.tsx:98`, `src/atoms/swatch/swatch.shared.tsx:72`).
- Media: `media`, then `src`, then `icon`. This is a rule, not a boolean axis.
- `stacked` is ignored at `tiny`. `block`, `disabled`, `wraps`, `end` and `plain` are orthogonal; `end` and `plain` each apply to one of the group's two layouts and are ignored in the other.

**State ownership.** Nothing is controlled or uncontrolled: the component keeps no value. Every
prop is the app's current truth, and every callback is an intent.

**Callbacks.** `onPress(event)`, `onRemove()`, `onRetry()`, and each extra action's own
`onPress(event)`. An action item carries its handler, as the kit's action types do
(`ToastAction`, `src/organisms/toast/toast.shared.tsx:79-84`; `ActionSheetAction`,
`src/organisms/action-sheet/action-sheet.shared.tsx:63-65`) and as phase 02's `CodeBlockAction`
does; there is no `id` and no `onAction(id)`. None fires while
`disabled`. `onPress` is not gated by the state: Chat's rule that a file opens only when it is
neither uploading nor failed (`src/organisms/chat/chat.shared.tsx:256`) stays in Chat.

**Links and press.** `href`, `external` and `onPress` are the three props of DECISIONS 3.11,
with phase 01's rule for `TraceLine`: `href` is a link, `onPress` alone a button, both a link
whose press the app handles first and may prevent. `external` without `href` is ignored with a
development warning.

**Names.** A group is a list, so it takes `label`, the kit's word for a list's accessible name
(`Feed`, `src/molecules/feeds/feeds.shared.tsx:119`; `listProps`, `src/style/list-semantics.tsx:35`).
The controls inside a card are named by `openLabel`, `removeLabel` and `retryLabel`, the kit's
`<part>Label` form (`sendLabel`, `src/organisms/chat/chat.shared.tsx:162`).

**Sizing.** `Attachment` is HUG through `useSizing({ block })` (`src/style/sizing.ts:222`), with
the shrink rule today's chip wrapper has, so it never outgrows its parent and its name truncates
(`src/organisms/chat/chat.styles.ts:66`); `block` makes it FILL (`src/style/sizing.ts:46`). Inside
a scrolling group it fills its fixed cell. It takes no measure axis and no width.
`AttachmentGroup` is FILL through `useFillStyle("AttachmentGroup")` (`src/style/sizing.ts:244`).

**Examples.**

```tsx
<AttachmentGroup label="Attached files">
  <Attachment name="report.pdf" description="PDF · 2.4 MB" uploading progress={0.4} onRemove={cancel} />
  <Attachment name="diagram.png" description="PNG · 880 KB" src={diagramUri} onPress={preview} onRemove={remove} />
  <Attachment name="notes.txt" error onRetry={retry} onRemove={remove} />
</AttachmentGroup>
```

```tsx
<AttachmentGroup tiny wraps end>
  {message.attachments.map(({ id, ...file }) => (
    <Attachment key={id} {...file} onPress={() => open(id)} />
  ))}
</AttachmentGroup>
```

```tsx
<Attachment
  stacked
  name="whiteboard.jpg"
  description="JPG · 1.1 MB"
  src={photoUri}
  alt="Whiteboard after the planning session"
  href={photoUrl}
  external
  actions={[{ icon: "download", label: "Download whiteboard.jpg", onPress: download }]}
/>
```

## 5. Anatomy and look

**Anatomy parts** (`Attachment`): `Card` (the shell), `Media`, `Name`, `Description`, `Actions`.
They are taken with `useAnatomyPart` before the tree's `AnatomyScope`, so the injected parts
register nothing of their own, as `src/molecules/media-objects/media-objects.shared.tsx:205-210`
does. `AttachmentGroup` has one part, `Group`.

**Does the hand-off draw it.** The `tiny` chip, yes: its two chat chips are the measurement
source (`tools/v4/handoff/cv-kit-code3.js:128`, `:133`). The two-line card, the stacked card, the
states and the group fades, no: they are drawn from the hand-off's vocabulary, named per row
below. No `K.def` exists for `attachment`, so the docs file it as a repository component and the
parity check never iterates it (`briefs/kit-conventions.md` sections 10.5 and 10.6).

**Measured geometry, 2026-12-06.** The later visual direction in HANDOFF supersedes
the proposed dimensions. Chromium at 1280 and 390 px gave the same intrinsic
metrics. See `briefs/shadcn/measured/attachment.md` for all seven previews.
A standalone file takes these values. The kit's named compact icon button
keeps its 28 px footprint beside the reference's 24 px action.

| Measurement in CSS px | Default | Small | Tiny |
|---|---|---|---|
| Card height / radius | 58 / 14 | 47 / 14 | 38 / 10 |
| Padding inside 1 px border | 8 | 6 | 4 |
| Gap between preview and text | 8 | 10 | 6 |
| Media box / corner / glyph | 40 / 10 / 16 | 32 / 10 / 16 | 28 / 8 / 16 |
| Title, weight 500 | 14 / 17.5 | 12 / 15 | 12 / 15 |
| Description, 2 px below title | 12 / 16 | 12 / 16 | Hidden |

The stacked preview is square. On a 120 px cell the 102 px media comes
before the text, which has 4 px horizontal insets. Stacked actions occupy the
upper trailing corner. Groups use 12 px gaps, 4 px vertical padding and 256 px
file cells (120 px for stacked thumbnails). Inside Chat, its internal context
retains the hand-off's 26 px removable chip or 28 px bordered chip, 8 px
corner, 6 px gap, bare file glyph and 12 / 16 regular text.

- `pending`: the hairline is dashed (`borderStyle: "dashed"`, as `src/atoms/badge/badge.shared.tsx:473`). A removable `tiny` chip, which has no hairline, gains the 1 px dashed one inside its 26.
- `error`: the glyph and the second line take `destructiveText(tokens)` (`src/style/destructive-text.ts:5`). The name keeps its ink. At `tiny` the failure words are drawn under the chip.
- A thumbnail under a busy state dims to 0.5 with the spinner centred over it (by eye).
- `disabled`: the shell takes `platformDisabledDim()` (`src/style/ripple.ts:43`).
- Hover, web only and only on a pressable card: the Chip's brightening, read with `useHover` (`src/style/hover.tsx:82`, as `src/atoms/chip/chip.shared.tsx:451` does), its amount the skin's `hoverBrightness` (`src/atoms/chip/chip.styles.ts:123`), applied as `src/atoms/chip/chip.shared.tsx:587`. Importing `useHover` makes the component a hover declarer for the state-recipe audit (section 8, step 16).
- Press: `pressDim` on iOS and the web, `surfaceRipple` inside a `RippleClip` on Android (`src/style/ripple.ts:16`, `:33`, `src/style/ripple-clip.tsx:97`).
- Touch target: the skin declares `minTarget: platformMinTarget()` (`src/style/touch-target.ts:64`). A bare `tiny` action reaches it through hit slop that is split where two glyphs face each other, the Chip's way (`src/atoms/chip/chip.styles.ts:50-55`). The `compactIcon` Button brings its own target.

**Group metrics.** See the measured table above. The wrapping chat row keeps the 6 px gap. The edge overlay is 24 px wide.

**Skins.** Neither iOS nor Material 3 ships a file-card control, so under design-language rule 4
the iOS and Android skins are the web skin: `iosSkin = webSkin` and `androidSkin = webSkin`, as
Chat's are (`src/organisms/chat/chat.styles.ts:157-158`). The platform entries still inject the
platform `Button`, `Spinner` and `Progress`, so `Attachment` is a divergent build by its parts
(`briefs/kit-conventions.md` section 10.7). `AttachmentGroup` takes no part and is one build.

**Solid and glass.** The shell is a content pane: `GlassSurface static layer="content"` with
`useMaterialTheme({ static: true })`, as `MediaObject` takes its theme
(`src/molecules/media-objects/media-objects.shared.tsx:212`) and `Card` its surface
(`src/molecules/card/card.shared.tsx:340`, `:591`). In solid mode it is the plain box with the fill and
hairline above. Where a material renders, it replaces the fill and the resting hairline, the
dashed one included, so `pending` is then told by its words alone; the focus ring stays over it.
The media box's `secondary` fill goes through `innerFill` so it is an ink tint over a material.
The thumbnail, the glyph, the text, the notice line and the group paint no material. On the web
an in-page pane keeps its solid skin in glass mode.

**The fade's colour.** Each fade is a `GradientFill` from the backdrop's opaque colour at the
edge to the same colour at opacity 0, 24 px in. The backdrop is resolved in this order:

1. A glass material renders behind the scroller (`useMaterialBehind()`, `src/style/glass-surface/material-behind.tsx:23`): no fade. There is no single colour to paint.
2. The nearest kit surface published an opaque fill: that colour.
3. A kit surface is above but published none: no fade.
4. No kit surface is above: the page `background` token, as the navbar does.

For rule 2 this phase extends `MaterialBehind` with an optional `fill` and publishes it from the
one box every `GlassSurface` renders through and from Card's pane host (section 8, step 2).
`plain` on the group drops the fades for a backdrop the kit cannot know, such as an image.

## 6. Behaviour

**State machine.** None inside the component. The app moves a file through pending, uploading,
processing, done or error by changing props. Per resolved state the card shows:

| State | Media | Second line | Actions | Accessibility |
|---|---|---|---|---|
| done | thumbnail or glyph | `description` | `actions`, remove | none added |
| `pending` | same | `description` | same | none added: the app's words carry it |
| `uploading` | busy indicator | `description` as given, else the state words with the whole percent of the fraction appended when `progress` is passed (`progress={0.4}` gives "Uploading · 40%") | `actions`, remove named "Cancel uploading <name>" | card `busy`; the indicator, or the bar when drawn, is the `progressbar` named "Uploading <name>" |
| `processing` | busy indicator | `description`, else "Processing" | `actions`, remove | card `busy`; indicator named "Processing <name>" |
| `error` | glyph in destructive ink | `description`, else "Upload failed", destructive, a polite live region | `actions`, retry, remove | the words are announced once when the state is entered |

Only one `progressbar` is exposed: when the bar is drawn, the spinner is hidden from assistive
tech with the props `GradientFill` uses (`src/style/gradient-fill.tsx:25`). "Card `busy`" means
the body node (the press target, or the plain view that holds media and text) sets
`accessibilityState.busy` with its `aria-busy` alias, as Chat's indicator does
(`src/organisms/chat/chat.shared.tsx:239`): the shell is a `GlassSurface`, which takes no
accessibility state (its props stop at `role` and `accessibilityLabel`,
`src/style/glass-surface/glass-surface-props.ts:94`, `:101`).

**Press structure.** The shell is never a button. With `onPress` or `href` the body (media and
text) is one `Pressable`, role `link` with `href` and `button` otherwise, the split Chip makes
(`src/atoms/chip/chip.shared.tsx:523-526`). The actions are siblings after it. Without either the
body is a plain view and the card has no tab stop of its own.

**Links.** The body follows phase 01's rule for `TraceLine` (DECISIONS 3.11). With `href` and
`onPress`, the handler receives the press event first and `event.preventDefault()` keeps the
browser from following the anchor, which is how an app routes on the client. `external` puts the
new-tab attributes on the web anchor and, after any `onPress`, prevents the anchor and calls
`Linking.openURL(href)`, as `Button` does (`src/atoms/button/button.shared.tsx:331`). An internal
`href` without `onPress` does nothing on iOS and Android and warns in development. `disabled`
drops the anchor with the press.

**Keyboard.**

| Keys | Effect |
|---|---|
| Tab, Shift+Tab | Moves through a card in reading order: the body when pressable, then each action; then the next card |
| Enter | Activates the focused body or action; follows a link body |
| Space | Presses the focused body or action when it is a button |
| Arrow keys, on a focused group | Scroll it. The group is a tab stop only while it overflows and holds no focusable child |

No roving focus and no custom key handler: every stop is a native button or link.

**Focus.** The body spreads `useFocusFrame().target` with `FOCUS_RESET`, and the shell draws
`ring()`, so keyboard focus on the body rings the whole card
(`src/molecules/stacked-lists/stacked-lists.shared.tsx:542-547`, `:565`). A focused action keeps
the Button's own ring. That differs from shadcn.io, where an action's focus also rings the card
(section 12, item 7). Removing a file moves no focus: the app decides where focus goes after its
list changes.

**Roles and names.** A group is a `list` named by `label` and each child sits in a
`listitem` cell (`src/style/list-semantics.tsx:35`, `:45`). The body's name is `Open <name>`, then
"opens in the browser" for an external link (phase 01's words); `openLabel` replaces both. The
state words are appended while a state is active ("Open report.pdf, Uploading"). Each action is a
button with the names in section 4. A thumbnail without `alt` is hidden from assistive tech; with
`alt` it is named through `Image` (`src/atoms/image/image.shared.tsx:98`). The glyph is
decorative. The notice is plain text.

**Pointer and touch.** Hover exists on the web only. Touch gets the platform target on the body
and on every action. A drag that starts on a card scrolls the group; the kit's Android rule for a
horizontal scroller that does not overflow applies (`src/style/use-scroll-focus.ts:93-97`).

**The scrolling group** (`FadeScroller`):

- One horizontal kit `ScrollView`, no scroll indicator, no bounce when the row fits, each cell a direct child.
- Snap: each cell's leading edge is a snap point. A fling settles on the nearest one.
- Edges: the leading fade shows while content is scrolled past the leading edge by more than 1 px, the trailing fade while more than 1 px remains. A row that fits shows neither. Both are recomputed from scroll, layout and content-size events, and only the two booleans are state.
- Reveal: when a cell or anything inside it takes keyboard focus, the row scrolls it fully into view with a 24 px peek of its neighbour, the math of `tabScrollTarget` (`src/organisms/tabs/tabs.shared.tsx:237-250`). With `snaps` on, the target is the nearest snap offset that shows the cell whole (`revealOffset` chooses among `snapOffsets`), because the web's mandatory snap re-snaps any programmatic offset and would otherwise move the row a second time; the peek applies only with `snaps` off (section 12, item 18).
- Tab stop: none while a file in it is focusable; otherwise the `useHorizontalScrollFocus` stop while it overflows. Each `Attachment` tells its group whether it holds a focusable node.
- Right to left: the fades use logical start and end and the gradient angle flips with `isRTL()`.
- The fades take no touches and are hidden from assistive tech (`src/style/gradient-fill.tsx:25`).

**The wrapping group.** A wrap row with the same gap and list semantics, no scroller, no fade.
`end` packs it toward the trailing edge, the hand-off's own-message row
(`tools/v4/handoff/cv-kit-code3.js:128`).

No overlay is involved, so there is no phone presentation.

## 7. Motion

- **No loop of its own.** The busy indicator is the platform `Spinner` part and the bar is the platform `Progress` part. Each owns its loop and its Reduce Motion behaviour.
- **Reveal scroll.** `scrollTo({ x, animated })` with `animated` false under Reduce Motion (`useReducedMotion`, as `src/organisms/tabs/tabs.shared.tsx:548-557`). The first positioning is a jump.
- **Edge fades.** They appear and disappear with no transition: both overlays stay mounted and their opacity is 0 or 1. Nothing to reduce.
- **Snap.** The platform's scroll physics.
- **Numbers.** Fade width 24, peek 24, edge threshold 1, in one table, `FADE_SCROLLER`, in a new file of its own, `src/style/fade-scroller-look.ts`, which this phase will create and which holds nothing else (DECISIONS section 7; the kit's `src/style/selected-card.ts` and `src/style/identity-hue.ts` hold theirs the same way). The scroller module `src/style/fade-scroller.tsx`, also new, reads the table and keeps no number of its own. No public prop carries them.
- **Tuning harness.** The edge fade is a gradient judged by eye, so it carries the obligation: add the new table file `src/style/fade-scroller-look.ts` to `sources` in `.tuning-harness.json`, and not the scroller module, so a later edit to the scroller's logic meets no evidence gate; record a reference card `scroll-edge-fade` under `## References` in `tools/native/liquid-motion.md`, taken from the mobile navbar's scroll edge (the paint) and from the shadcn.io group (which edge shows when); tune on a harness route; then compare on the shipped surface, the `components/attachment` page, in light and dark, solid and glass, and log each run with its `Surface` and `Versus reference` cells. The row of record is the shipped-surface row.

## 8. Work breakdown

Follow `briefs/kit-conventions.md` section 14.2; the step numbers there are in brackets.

1. **Size baseline** (DECISIONS section 10). Before any change run `bun run build` and `bun run check-size`, and record the three whole-kit gzip figures (web, iOS, Android) against `JS_MAX_GZIP` (`scripts/check-size.ts:153`) and the four named-import figures (`scripts/check-size.ts:381`), which step 2 can move because every surface renders through `GlassBox`.
2. **Backdrop publish.** In `src/style/glass-surface/material-behind.tsx` add an optional `fill?: string` to `MaterialBehind` and a second context beside the existing one (`:20-34`), with a reader `useBackdropFill()` that returns a colour, `null` for "a surface is above and its colour is unknown", or `undefined` for "no surface above". Omitted, `fill` publishes unknown, which is right for every caller today because each one is a surface that paints. Pass `fill` from `GlassBox`, where every `GlassSurface` publishes today (`src/style/glass-surface/glass-surface.shared.tsx:532`): the flattened `backgroundColor` of its style when it is opaque and no material renders; the value it read from above when its style paints no fill; nothing when the fill is translucent or a material renders. Pass Card's resolved opaque fill the same way from its pane host (`src/molecules/card/card.shared.tsx:581`). A provider renders no node, so the solid tree stays byte-identical.
3. **Scroller.** Create `src/style/fade-scroller-look.ts` and `src/style/fade-scroller.tsx`. Both are imported by path, as `src/style/gradient-fill.tsx` and `src/style/selected-card.ts` are; add neither to `src/style/index.ts` nor to `src/style/public.ts`, and nothing of them reaches the package root. The same holds for `useBackdropFill` of step 2: `src/style/glass-surface/material-behind.tsx` is in neither barrel today.
   - `src/style/fade-scroller-look.ts` holds only `export const FADE_SCROLLER = { fade: 24, peek: 24, edge: 1 } as const;`. The scroller imports it from `./fade-scroller-look.js`.
   - `FadeScroller({ children, gap, snaps, plain, interactive, accessibility, testID, style })`: `children` are the cells; `gap` is the skin's number; `snaps` turns the snap on; `plain` drops the fades; `interactive` says a cell is focusable; `accessibility` is the `ViewProps` from `listProps`; `style` is a `LayoutStyle`.
   - Pure helpers, exported for tests: `scrollEdges(offset, viewport, content, edge)` returning `{ start, end }`; `snapOffsets(cells, viewport, content)`; `revealOffset(cell, viewport, content, offset, peek, snaps?)`, which with `snaps` (the offsets from `snapOffsets`) returns the nearest snap offset that shows the cell whole.
   - It composes the kit `ScrollView`, `useHorizontalScrollFocus`, `useReducedMotion`, `isRTL`, `useMaterialBehind`, `useBackdropFill`, `useTheme` and two `GradientFill` overlays. It publishes `ROW_AXIS` to its cells (`src/style/sizing.ts:103`).
4. **Shell** [1]. Create `src/molecules/attachment/attachment.shared.tsx`: the three public types; `AttachmentSkin` (per-size shell, media, glyph, name, description, notice, action and gap values, `cell`, `hoverBrightness`, `disabledOpacity`, `minTarget`; the two text styles under 12 px are named `smallDescription` and `notice`, the keys step 19 declares); `AttachmentParts { Button, Spinner, Progress }`; the resolvers `stateOf` and `sizeOf`, the media rule `mediaOf` (`media` > `src` > `icon`) and the pure `statusWords(state, statusLabel, progress)`; an internal group context `{ size, cell, register }`; `createAttachment(skin, parts)` and `createAttachmentGroup(skin)`. Import `Image` from its shared module, as `src/molecules/card/card.shared.tsx:10` does, and `Icon` from `../../atoms/icon/icon.js`, as `src/molecules/alert/alert.shared.tsx:7` does; both are one build on every platform. Hover comes from `useHover` (`src/style/hover.tsx:82`).
5. **Styles** [1]. Create `src/molecules/attachment/attachment.styles.ts` with `webSkin`, `export const iosSkin = webSkin;` and `export const androidSkin = webSkin;`. Add `attachment: 8` to `platformShape.web` (`src/style/platform-shape.ts:92`) with one sentence in the comment block above it naming the hand-off chat chip.
6. **Entries** [1]. Create `attachment.tsx`, `attachment.ios.tsx` and `attachment.android.tsx` in the same directory. Each calls both factories with its skin, the web entry with the web `Button`, `Spinner` and `Progress`, the other two with the parts imported by literal `.ios.js` and `.android.js` paths, as `src/organisms/chat/chat.ios.tsx:5-18` does. Each exports the three types and carries a JSDoc summary on both components.
7. **Barrel** [2]. Add `export * from "./attachment/attachment.js";` to `src/molecules/index.ts`, in alphabetical place after `src/molecules/index.ts:5`.
8. **Docs page** [3]. Create `src/molecules/attachment/attachment.md` per `briefs/kit-conventions.md` section 10.1 and `.agents/skills/canvas-example-style`:
   - Intro paragraph: a file card that draws a file and never uploads one.
   - `## Usage`: the first example of section 4.
   - `## Variants`: `### States` (done, pending, uploading with progress, processing, error with retry); `### Sizes`; `### Thumbnail`; `### Stacked`; `### Pressable` (a done card named `research-summary.pdf` that opens a kit `Dialog` preview; step 16's state recipes target it by the name `Open research-summary.pdf`); `### Link`; `### Actions`; `### Group` (the scrolling row, six cards); `### Wrapping group`; `### Live upload` (a `Ticker` drives `progress`, as the Progress page's live example does).
   - `## Do & Don't`: write the state in words against colour alone; one `Attachment` with props against a hand-built chip and spinner; `AttachmentGroup` against a hand-rolled row.
   - A short prose section on what the app owns (the picker, the upload, the preview, object URLs).
   - No example names the other mobile platform (design-language rule 9).
   - Append `### Attachments` to the Variants of `src/molecules/message/message.md` (phase 05 leaves it to this phase): an `end` `Message` holding a `Bubble` and, after it, an `AttachmentGroup` of two files, the attachments beside the bubble as phase 05's section 3 maps them.
9. **Docs registration** [4]. Add `{ slug: "attachment", name: "Attachment", category: "Molecules", stageAlign: "start" }` to `ENTRIES` in `docs/src/core/data/components.ts` (the form at `:524-529`) directly after phase 05's `message` row and before the `flow-editor` row (`:11`), the order DECISIONS section 9 requires; add `{ "slug": "attachment", "label": "Attachment", "icon": "paperclip" }` to the "Surfaces & data" group of `docs/src/data/nav.config.json` (`:402`) after phase 05's entry; add `Attachment` and `AttachmentGroup` to the import and the scope object of `docs/src/core/live-scope.ts` (as `:72` and `:244`).
10. **Repository component** [5]. In `tools/v4/repository-components.ts`:
    - In `REPOSITORY_COMPONENTS`, directly after phase 05's `message` entry and before the `"flow-editor"` entry, declare `attachment: { section: "Surfaces & data", after: "message", props: "AttachmentProps", tier: "molecule", spec: { k: "name=research-summary.pdf;description=PDF · 2.4 MB;@State:-|pending|processing|uploading|error;@Size:-|small|tiny;stacked?;icon:fileText|fileImage|fileCode|archive=fileText", an: ["Card", "Media", "Name", "Description", "Actions"], kb: "attachment" } },`. The glyph is an enum knob, not `icon^=`: an `^=` knob hands the prop an `Icon` element (`docs/src/ui/detail/knobs.ts:105-106`, `docs/src/ui/detail/frame.tsx:83`), and `Attachment.icon` takes an `IconName` string. No `st`: the detail stage passes no `onPress`, so there is no interaction state to show. No `w`: the card hugs (`tools/v4/derive-detail-specs.ts:290`).
    - In `REPOSITORY_KEYBOARD`, directly after phase 03's `"message-scroller"` row (phases 04 and 05 use hand-off patterns and add none) and before the `"flow-editor"` row, declare `attachment: [["Tab · Shift+Tab", "Moves through a card's body and actions, then to the next card"], ["Enter", "Opens a pressable card, follows a link card, or presses the focused action"], ["Space", "Presses the focused action or a pressable card"], ["Arrow keys", "Scroll a focused group that holds no focusable card"]],`.
    - In the `c-conversation` entry of `REPOSITORY_CARDS` that phase 03 declares, append `"attachment"` to `links` and `"Attachment"` to `groupNames`. In `ConversationCard` in `docs/src/sections/data.tsx`, add `Attachment` and `AttachmentGroup` to the kit import and, in the anchored question's `Message` (phase 05), put a scrolling `AttachmentGroup` of three `tiny` files after its `Bubble`; give that row of `CONVERSATION_TURN` in `docs/src/sections/data.data.ts` a `files` list of `{ id, name, description }` for them.
11. **Generators.** `bun run v4:specs`, then `bun tools/v4/derive-showcase.ts`, then `bun run docs:gen` [6].
12. **Platform references** [7]. Add a row to `PLATFORM-REFERENCES.md` in the form of the `chat` row: `| attachment | Shared | Built | (none: iOS has no file card control; apps compose one from an image view, labels and buttons) | (none: Material 3 has no attachment component; its input chip names a short entity, not a file with a state) | [attachment (Web)](https://www.shadcn.io/ui/attachment) (shadcn.io Attachment: a file card with a preview, a name, a second line, actions and upload states; drawn in the Canvas v4 vocabulary) |`, beside the chat row. `Shared`: the platform `Button`, `Spinner` and `Progress` it injects are parts, whose looks their own rows record.
13. **Three-up** [8]. In `docs/src/core/platform-skins.ts` import `Attachment` from the two platform entries and add `Attachment: AttachmentIOS` and `Attachment: AttachmentAndroid` to the tables (`:132`, `:152`). Do not register `AttachmentGroup`: the divergence reader judges each export of an entry on its own (`tools/skins/divergence.ts:15-22`), and `createAttachmentGroup(iosSkin)` with `iosSkin = webSkin` passed directly is the web build (`:24-29`). Run `bun run --cwd docs check:skins`.
14. **Public API** [9]. Add to `tools/api/manifest.ts`, in the molecules block near `:267`: `Attachment: { kind: "component", docs: "components/attachment" }`, `AttachmentGroup: { kind: "component", docs: "components/attachment" }`, and `AttachmentProps`, `AttachmentGroupProps`, `AttachmentAction` (the action type's name in DECISIONS sections 3.12 and 4.5), each `{ kind: "type", docs: "components/attachment" }`. Run `bun run check:api --write-snapshot`, then `bun run check:api`.
15. **Materials** [10]. Add to `tools/materials/manifest.ts`, in the forms of `:79` and `:17`:
    - `{"name": "Attachment", "tier": "molecules", "family": "attachment", "docsRoute": "components/attachment", "roles": ["static", "inherited"], "target": "G file card and chip shell; I thumbnail pixels, glyph and text; the platform Button, Spinner and Progress parts own their treatment.", "unpaintedVariants": "The notice line and the thumbnail paint no pane.", "verification": ["solid-appearance", "glass-appearance", "mode-switch", "accessibility-fallback", "runtime-capability", "semantic-state"]}`
    - `{"name": "AttachmentGroup", "tier": "molecules", "family": "attachment", "docsRoute": "components/attachment", "roles": ["inherited"], "target": "I scrolling or wrapping arrangement; each Attachment owns its static material. The edge fades are a backdrop-coloured gradient, never material, and are dropped where a material renders behind.", "unpaintedVariants": "No enclosing group pane.", "verification": ["inherited-composition", "semantic-state"]}`
    - Run `bun run check:materials`.
16. **Interactions** [11]. Add `"attachment"` to `inventory` in `tools/interactions/registry.ts` (`:3`) and two `evidence` rows in the form of `:17`, both `components: ["attachment"]`, `layer: "unit-web"`, `file: "test/attachment.test.tsx"`: `{ id: "attachment-press", test: "attachment body and actions are sibling buttons and report their own presses" }` and `{ id: "attachment-actions", test: "attachment names its controls after the file" }`. Add to `e2e/support/state-recipes.ts`, in the form of `:2360-2363` and of Chip's hover row (`:2058`, the `hover` helper at `:507`): `attachment: { hover: hover("pressable", byRole("button", "Open research-summary.pdf")), focus: focus("pressable", byRole("button", "Open research-summary.pdf")), pressed: pressed("pressable", byRole("button", "Open research-summary.pdf")) }`. The hover recipe is required because the shell imports `useHover`, and for the same reason add `"attachment"` to the hard-coded `hoverDeclarers()` list in `tools/audit/state-recipes.test.ts:152`, in alphabetical place before `"autocomplete"`. Run `bun run check:interactions`, then `bun test ./tools/audit/state-recipes.test.ts`.
17. **Audit plan row** [12]. Add to `tools/audit/plan-specifics.ts`, in the form of `:281`: `{ slug: "attachment", families: ["data-display"], native: "DF / DF (neither platform ships a file card; the platform Button, Spinner and Progress parts stay)", specifics: ["the app owns the upload, the list and the preview; the card draws the state it is given", "the body and each action are sibling press targets and the body's focus rings the whole card", "the state is in words: the failure words are a polite live region and an uploading or processing card is busy with one named progressbar", "the scrolling group snaps per card, fades only an edge with more content and drops the fades over a material", "a group is a tab stop only while it overflows and holds no focusable card"] }`.
18. **Axes** [13]. Add to `tools/axes/registry.ts`, in the form of `:213` (`subject({ id, components, pages, resolver, members, resolve })`, the resolver imported at the top): `Attachment.state` (components `["Attachment"]`, pages `["attachment"]`, resolver `src/molecules/attachment/attachment.shared.tsx#stateOf`, members `["error", "uploading", "processing", "pending"]`, `resolve: stateOf`) and `Attachment.size` (components `["Attachment", "AttachmentGroup"]`, pages `["attachment"]`, resolver `#sizeOf`, members `["tiny", "small"]`, `resolve: sizeOf`, with the note that a file's own size wins over its group's, as `:286` notes for ChipGroup). The media rule `mediaOf` chooses between content slots, not style props, so it goes in `NOT_AXES` (`tools/axes/not-axes.ts`) under `src/molecules/attachment/attachment.shared.tsx#mediaOf` with that reason; any other first-match chain the shell grows is either a subject or a `NOT_AXES` entry (`tools/axes/resolver-sites.ts:9-15`). Run `bun run axes:record`.
19. **Design-rule registries** [14]. Add `"molecules/attachment": ["tile", "control", "attachment"]` to `COMPONENT_ROLES` in `tools/tokens/shape-roles.ts` (`:360`); declare the media box's corners (6 and 5, each size's shell corner less its inset, the stacked media included) in `CONCENTRIC_CORNERS` in the same file (`:282`, the form of its first entry: `name`, `site` naming the styles file and the corner's path, `module: "molecules/attachment/attachment"`, `corners` computed from the skin's shell style as `borderRadius` less `padding`, `on: ["web", "ios", "android"]`), which `test/design-rules-shape.test.ts` requires of a corner that is neither a role, the pill nor square; add `"src/molecules/attachment/attachment.styles.ts": { "webSkin.smallDescription": "small", "webSkin.notice": "small" }` to `TEXT_ROLES` in `tools/tokens/type-roles.ts` (`:30`, the form of `:100`). Run `bun run designmd:gen`.
20. **Harness and evidence** [16, 17]. Create the fixture `smoke/src/testing/fade-scroller.tsx` (a group on the page, on a `Card`, on a sunken `Card`, in a `Dialog`, and one that fits) and its two routes, `docs/src/app/(home)/testing/fade-scroller.tsx` and `smoke/src/app/testing/fade-scroller.tsx`, and add its journey to `smoke/src/catalog/journeys.ts`. Then section 7's tuning-harness steps.
21. **Tests** [15]. Section 10.
22. **Generated references** [18]. `bun run agent-docs:gen`.
23. **Size** (DECISIONS section 10). `bun run build` and `bun run check-size` again; report the delta of the three whole-kit figures and the four named-import figures. If the whole kit crosses `JS_MAX_GZIP`, raise it in the same commit with a comment in the file's before-and-after form. The named-import budgets do not move (DECISIONS section 10): if step 2 pushes one over, shrink the publish instead.
24. **Changeset** [19]. Create `.changeset/attachment.md` with the frontmatter `"@nannier/canvas": minor` and this text: "Add `Attachment` and `AttachmentGroup`: a file card with a thumbnail or type glyph, a name, a second line, remove, retry and custom actions, and `pending`, `uploading`, `processing` and `error` states, plus a group that scrolls with snapping and faded edges or wraps. Minor justification: two new public components (`Attachment`, `AttachmentGroup`) with their types (`AttachmentProps`, `AttachmentGroupProps`, `AttachmentAction`). Chat is unchanged."
25. **Verify** [20] with section 10, and end the report with the Preview block for `components/attachment`.

## 9. Chat integration

This phase changes nothing under `src/organisms/chat/`. It ships what phases 07 and 08 swap in.

**The mapping** is a spread, because the prop names are the data's:
`const { id, ...file } = attachment` gives `name`, `uploading`, `error` and `notice`, and
`<Attachment key={id} {...file} />` draws it. Chat uses `tiny`: it is the hand-off's chat chip.

**Phase 07 (`ChatComposer`) must:**

- Replace the composer's use of the internal `Attachments` (`src/organisms/chat/chat.shared.tsx:607`) with `<AttachmentGroup tiny wraps label="Attached files">` holding one `<Attachment key={id} {...file} onRemove={onRemoveAttachment ? () => onRemoveAttachment(id) : undefined} disabled={disabled || pending} />` per file (phase 07, section 8, step 5, writes it so). `wraps` keeps today's layout (`src/organisms/chat/chat.styles.ts:80`) and the hand-off's (`tools/v4/handoff/cv-kit-code3.js:133`).
- Take `Attachment` as an injected part in `createChat` and the three chat entries, because it is a divergent build (`src/organisms/chat/chat.shared.tsx:222`, `src/organisms/chat/chat.ios.tsx:18`). `AttachmentGroup` is imported directly.
- Keep `filesPending` as it is (`src/organisms/chat/chat.shared.tsx:586`). Phase 07 replaces the `canSend` expression (`src/organisms/chat/chat.shared.tsx:587`) with its `chatComposerControl` in `src/organisms/chat/chat.logic.ts`, which takes `filesPending` unchanged and adds `streaming` as a blocker; that move is phase 07's and no part of this component.
- Delete the `composerAttachments` style (`src/organisms/chat/chat.styles.ts:80`) in the same change, because the swap above removes its only reader. Phase 07 deletes it in the step that deletes `editorHeight` (`src/organisms/chat/chat.styles.ts:82`), so phase 08 does not delete it again.
- Place the staged row: the hand-off draws it above the composer well (`tools/v4/handoff/cv-kit-code3.js:133`), the kit draws it inside today (`src/organisms/chat/chat.shared.tsx:607`). Phase 07 has decided this (DECISIONS 4.6; phase 07, section 8, step 5, and section 12, item 6): before the well in the default layout, and as the well's first child in `assistant` and `terminal`.
- Publish the composer well's fill through `MaterialBehind` if it ever uses the scrolling group.

**Phase 08 (`ChatMessage`) must:**

- Replace the two message uses (`src/organisms/chat/chat.shared.tsx:486`, `:492`) with `<AttachmentGroup tiny wraps>`, adding `end` on the user's side, and pass `onPress` only when the file is neither uploading nor failed, which keeps today's rule (`src/organisms/chat/chat.shared.tsx:256`).
- Delete the internal `Attachments` (`src/organisms/chat/chat.shared.tsx:248-266`) and the `attachments`, `attachment` and `messageAttachments` styles once both message call sites are gone (`src/organisms/chat/chat.styles.ts:65`, `:66`, `:69`); `composerAttachments` is already gone by then, deleted by phase 07. Also drop `Chip` and `Spinner` from `ChatParts` (`src/organisms/chat/chat.shared.tsx:212-213`), from the `createChat` defaults (`:222`) and from the three entries: their only readers in Chat are inside `Attachments` (`:253`, `:261`).
- Keep the names tests and consumers rely on: `Open <name>` and `Remove <name>` are this component's defaults, and "Upload failed" stays visible text under a failed chip (`test/chat.test.tsx:79`, `:90`).

**What changes for a Chat user**, to be accepted in phases 07 and 08: the glyph becomes
`fileText` (the hand-off's) in place of the paperclip; an uploading chip shows the spinner in the
glyph's place, named "Uploading <name>", and the visible "Uploading <name>…" line under it goes
(`src/organisms/chat/chat.shared.tsx:261`); a failed chip is the neutral chip with a destructive
glyph instead of a destructive Chip (`:255`). Phase 08 only: on a message in the `assistant`
and terminal layouts the files sit 6 apart, the `tiny` group gap, where today they are 8
(`src/organisms/chat/chat.styles.ts:65`; the default layout's 6 is `:69`).

**Phase 20 (`Suggestions`)** imports `FadeScroller` from `src/style/fade-scroller.tsx` with
`interactive` always on, and publishes nothing new.

## 10. Tests and verification

**Create `test/attachment.test.tsx`** (web render, `ThemeProvider light solid` unless stated):

- "attachment resolves one state and one size": `stateOf` and `sizeOf` for none, each member and each pair.
- "attachment writes the state in words": `statusWords` defaults, the `statusLabel` override, the percent suffix from the fraction (`0.4` gives " · 40%"); `description` wins on screen.
- "attachment draws a static card with no button": name and description as text, no role `button`.
- "attachment body and actions are sibling buttons and report their own presses": `onPress`, `onRemove`, `onRetry` and an extra action's own `onPress`; pressing an action never fires the body's `onPress`; no button is inside another.
- "attachment names its controls after the file": `Open report.pdf`, `Remove report.pdf`, `Cancel uploading report.pdf` while uploading, `Retry report.pdf`, and the three label overrides.
- "attachment shows retry only in error and a bar only while uploading with progress".
- "attachment is busy while uploading or processing and exposes one progressbar": with and without `progress`.
- "attachment announces the failure politely and inks the notice".
- "attachment link is an anchor and an external link opens outside the app": `href` gives a `link` anchor; with `onPress` the handler receives the event first and a prevented default stops the anchor; `external` adds the new-tab attributes, calls `Linking.openURL` after the handler and ends the default name in "opens in the browser".
- "disabled attachment fires nothing".
- "attachment thumbnail is hidden without alt and named with it".
- "attachment spreads chat data": `{ id, name, uploading, error, notice }` spreads with no extra prop.
- "attachment group is a named list of items", "a group size reaches a file that passes none", "wraps renders no scroller".
- "attachment renders the same solid tree with and without a glass request on the web", and a render inside `ThemeProvider glass`.

**Create `test/fade-scroller.test.tsx`:**

- `scrollEdges`: fits, at start, mid, at end, within the 1 px threshold.
- `snapOffsets`: cell starts, clamped to the scrollable range, empty when the row fits.
- `revealOffset`: already visible, past the trailing edge, past the leading edge, clamped; with snap offsets, the nearest snap offset that shows the cell whole.
- Backdrop resolution: no surface gives `background`; inside a solid `Card` gives its fill; a surface that publishes none gives no fade; `MaterialBehind rendered` gives no fade; `plain` gives no fade.
- Tab stop: none while `interactive`; present only while overflowing otherwise.
- Reduce Motion: the reveal calls `scrollTo` with `animated: false`.

**Extend:**

- `test/skins-smoke.test.tsx`: two rows in the forms of `:224` and `:107-116`: `{ name: "Attachment", dir: "molecules/attachment", file: "attachment", props: { name: "report.pdf", description: "PDF · 2.4 MB", uploading: true, progress: 0.4, onRemove: () => {} } }` (`progress` is the 0 to 1 fraction of DECISIONS section 4.5), and an `AttachmentGroup` row whose children are two `mod.Attachment` elements.
- `test/anatomy-parts-data.test.tsx`, where phases 01, 03, 04 and 05 add the family's cases: an `Attachment` case beside Chat's (`test/anatomy-parts-data.test.tsx:52-58`) expecting the five parts sorted, `["Actions", "Card", "Description", "Media", "Name"]`. The `anatomyParts` helper (`test/fixtures/anatomy-parts.tsx:22`) needs no change.
- `test/no-console-violations.test.tsx`: add `Attachment` to its representative spread (its imports at `:5-25`), rendered with `onPress`, `onRemove`, `onRetry` while `error`, and one `actions` item, so a button nested in the body fails as a DOM-nesting console error.
- `tools/audit/state-recipes.test.ts:152`: the `hoverDeclarers()` list gains `"attachment"` (section 8, step 16).

**Focused commands** (no CI, no full suite):

```sh
bun test ./test/attachment.test.tsx ./test/fade-scroller.test.tsx
bun test ./test/skins-smoke.test.tsx ./test/axes.test.ts ./test/touch-target-coverage.test.ts
bun test ./test/design-rules-shells.test.ts ./test/design-rules-source.test.ts ./test/design-rules-shape.test.ts ./test/design-rules-type-floors.test.ts
bun test ./test/anatomy-parts-data.test.tsx ./test/no-console-violations.test.tsx
bun test ./test/platform-references.test.ts ./test/native-roles.test.ts ./test/docs-platform-content.test.ts
bun test ./test/docs-showcase.test.ts ./test/detail-specs.test.ts ./test/detail-presentation.test.ts ./test/docs-library.test.ts ./test/docs-rooms.test.ts ./test/docs-navigation.test.ts
bun test ./tools/audit/state-recipes.test.ts ./tools/audit/checklists.test.ts ./tools/docgen/doc-structure.test.ts
bun test ./test/glass-tint.test.tsx ./test/glass-controls.test.tsx ./test/chat.test.tsx ./test/tabs-overflow.test.tsx
bun run check:api && bun run check:materials && bun run check:interactions && bun run v4:specs:check
bun run check:docs-components
bun run --cwd docs check:skins && bun run --cwd docs check:nav
bun run typecheck
```

The glass and chat tests are in the list because step 2 touches a shared style module and Chat
must be unchanged. `bun run typecheck` covers the kit, `tools/axes` and `tools/tokens`; once per
phase also run `bun run docs:gen:check`, `bun run agent-docs:gen:check`,
`bun run designmd:gen:check` and `bun run --cwd docs typecheck` (`docs/src/sections/data.tsx`,
the live scope, the three-up registry and the harness route).

**By eye**, on `components/attachment` and on `/testing/fade-scroller`:

- Web, iOS and Android; light and dark; solid and glass; a desktop width and a phone width.
- Each state at each size; a long name truncating; `stacked` with a thumbnail; a `tiny` chip beside the hand-off's chat chip at the same scale (`tools/v4/handoff/cv-kit-code3.js:128`, `:133`).
- The group: neither fade when it fits; only the trailing fade at rest; both mid-scroll; only the leading fade at the end; the fade's colour on the page, on a `Card` and on a sunken `Card`; no fade over a material.
- Snap on a fling on each platform; the reveal on Tab; Reduce Motion on.
- A screen reader on each platform: the list, a pressable card's name, the actions, the failure announcement, the busy card.

## 11. Acceptance criteria

- [ ] `Attachment` and `AttachmentGroup` are exported from the package with the three types, and nothing else new is public; `FadeScroller`, `FADE_SCROLLER` and `useBackdropFill` are in neither `src/style/index.ts` nor `src/style/public.ts`.
- [ ] The API is section 4's: boolean state and size axes with the stated precedence, no string enum, no width prop, `style` typed `LayoutStyle`, all text through props.
- [ ] The component keeps no file state and performs no upload, pick or preview.
- [ ] `ChatAttachmentData` minus `id` spreads into `Attachment` with no type error.
- [ ] A pressable card has sibling press targets on the web, iOS and Android: no button inside a button, and an action press never opens the card.
- [ ] Every control is named after the file by default, and each label prop overrides its name.
- [ ] Each state is in words; `error` announces politely; an uploading or processing card is `busy` and exposes exactly one `progressbar`.
- [ ] Keyboard focus on the body rings the whole card; every action is reachable by Tab and has the platform touch target.
- [ ] The `tiny` chip matches the hand-off's two chat chips in height, corner, padding, gap, glyph size, type and inks.
- [ ] iOS and Android skins alias the web skin; the platform `Button`, `Spinner` and `Progress` are injected; `Attachment` is registered in the three-up and `check:skins` passes.
- [ ] Solid mode is a complete opaque card; glass renders the shell as a static content pane; switching modes keeps the tree, focus and scroll position.
- [ ] The scrolling group snaps per card, shows a fade only on an edge with more content, paints it in the published backdrop colour, and draws none over a material or an undeclared surface.
- [ ] The group is a tab stop only while it overflows and holds no focusable card; focus moving into a clipped card reveals it, without animation under Reduce Motion.
- [ ] `wraps` gives the wrapping row and `end` packs it to the trailing edge.
- [ ] No Chat source changed and `test/chat.test.tsx` passes unchanged.
- [ ] The docs page exists at `components/attachment` with the variants of step 8, is filed after `message`, and is linked from the `c-conversation` card; no example passes a style or names the other mobile platform.
- [ ] Every registry of section 8 has its entry and every focused command of section 10 passes.
- [ ] `FADE_SCROLLER` in `src/style/fade-scroller-look.ts` is the only place the scroller's numbers live, and that file, not the scroller module, is the tuning source.
- [ ] The tuning-harness evidence has a shipped-surface row for the fade with no open difference, or the open differences lead the report.
- [ ] The size delta is reported and under budget, and the changeset is a minor that names only `@nannier/canvas`.

## 12. Risks and open questions

1. **`pending`. Settled.** DECISIONS 4.5 as amended lists four states, `uploading`, `processing`, `error` and `pending`, with the precedence `error`, `uploading`, `processing`, `pending`, which is section 4's. shadcn.io's fourth state, idle, is a file picked and not sent; `pending` is the family's shared word for it (DECISIONS 3.3). Without it a staged file and a sent file look the same.
2. **The scale of `progress`, and the action type's name. Settled.** DECISIONS 4.5 as amended takes this phase's objection: `progress` is a fraction from 0 to 1, the contract of `Progress.value` (`src/atoms/progress/progress.shared.tsx:31-33`, held to the range at `src/atoms/progress/progress.shared.tsx:111-116`), so the kit has one scale for the idea and the bar takes the number as it is. Only the words multiply by 100 ("Uploading · 40%" from `0.4`). The same amendment names the action type `AttachmentAction` (DECISIONS 3.12: only Chat's types end in `Data`). Phases 07 and 08 pass no progress (`ChatAttachmentData` has none), so neither changes.
3. **Built-in state words.** shadcn.io leaves every word to the app. This phase gives defaults ("Uploading", "Processing", "Upload failed") because DECISIONS 3.10 wants the state in words, a `tiny` chip has no description to write them in, and Chat shows "Upload failed" today. Recommended: keep the defaults and the single `statusLabel` override. The cost is three English strings in the kit, like `Remove <name>` on Chip.
4. **Both `src` and `media`.** DECISIONS 3.7 says an app-owned file thumbnail is a `ReactNode` slot. `media` is that slot. `src` is added because a square, cover-cropped, correctly hidden thumbnail from one prop is what `MediaObject` and `CardMedia` already offer, and a slot alone makes every app size and clip its own image. Recommended: keep both, `media` first.
5. **The fade needs the backdrop's colour.** React Native has no alpha mask for views, so the fade is the navbar's overlay gradient and must know what is behind it. Recommended: the publish in step 2, with "unknown means no fade" so a wrong colour is never painted. Risk: step 2 edits `MaterialBehind` and `GlassBox`, which every surface uses; it adds a context and no node, and the glass tests are in the focused set for that reason. Rejected: a public backdrop prop on the group (a new axis with no kit precedent) and a web-only CSS mask (banned).
6. **No fade over a material.** Under a rendered glass material there is no single colour to fade to, so the group shows hard edges there. Recommended: accept it, and record it on the reference card. On the web an in-page surface stays solid in glass mode, so this bites inside floating surfaces and on native glass.
7. **An action's focus rings the action, not the card.** shadcn.io rings the card for both. Recommended: keep the Button's own ring; it shows which control has focus, and the kit's focus frame serves one framed node.
8. **The two-line card is drawn from vocabulary, not from a hand-off drawing.** Heights 48 and 40, insets 6 and 5, the `card` fill, the 4:3 stacked media and the 0.5 thumbnail dim are by eye. Recommended: review them on the docs page against the hand-off's bordered tile and list row before sign-off; they live in one skin table.
9. **A removable `tiny` chip is 26 px with no hairline, a plain one 28 px with one.** That is the hand-off, pixel for pixel, and it ties the staged look to `onRemove`. Recommended: keep it; the alternative is one 28 px metric and a recorded parity difference in phase 07.
10. **`platformShape.web.attachment` is a new role name** for a radius the hand-off already draws (8). Recommended: add it; reusing `optionTile` (also 8) would claim a role this component does not play.
11. **Native snap is not used anywhere in the kit yet.** `snapToOffsets` with a fast deceleration is React Native's documented way and is said to override `pagingEnabled`; passing both keeps the shell free of a platform branch. Not verified at runtime. Recommended: verify on both simulators first; if `pagingEnabled` still pages by viewport natively, move the snap props into the skin so each entry passes its own.
12. **Reveal on focus natively.** The reveal listens for focus reaching a cell. The web delivers that for every Tab. On iOS and Android it fires only with a hardware keyboard or switch control, and a screen reader scrolls on its own. Not verified. Recommended: treat native reveal as best effort and test with a hardware keyboard.
13. **Right-to-left scroll offsets** differ by platform. Recommended: compute the edges from the absolute offset and check an RTL run on each platform before calling the fades done.
14. **The description of a pressable card and assistive tech.** The body's name is `openLabel`, so on native the second line is not read as part of the button. Recommended: pass `description`, which is a string, as `accessibilityHint` natively and confirm what react-native-web exposes; if nothing, append it to the name. Not verified.
15. **`check:skins` and `AttachmentGroup`.** The group has no parts, but it lives in a module whose other factory takes divergent parts. The divergence reader judges each export separately (`tools/skins/divergence.ts:15-22`, the Avatar and AvatarMenu precedent it names), so the group built from the aliased skin is the web build. Recommended: register only `Attachment`; keep the group's factory call taking `iosSkin` / `androidSkin` directly so the reader can prove the alias.
16. **`tabScrollTarget` is not moved.** The scroller carries its own `revealOffset` with the same math, because moving the Tabs helper would change Tabs and `test/tabs-overflow.test.tsx:11` in a phase that should not touch them. Recommended: leave it; fold the two together when Tabs is next edited.
17. **Chat's visible changes** (the `fileText` glyph, no "Uploading <name>…" line, a neutral failed chip) arrive only in phases 07 and 08. Recommended: those phases list them as accepted differences against the hand-off, which draws `fileText` and no upload state.
18. **Snap and the reveal disagree on the web.** react-native-web's `pagingEnabled` is a mandatory scroll snap, and a browser re-snaps a programmatic `scrollTo` to the nearest snap position, so a reveal offset with a 24 px peek would land and then jump to a cell's leading edge. Recommended: with `snaps` on, `revealOffset` chooses among the snap offsets (section 6), so the web and native land in the same place and the peek is dropped for a snapping row; Phase 20 passes `snaps` as it needs. Not verified at runtime; confirm on the web and both simulators with the harness fixture.
19. **No `hrefAttrs` on the card.** The family's links take `href`, `external` and `onPress` (DECISIONS 3.11), so a link card cannot set the web anchor's `download` or a custom `rel`. Recommended: keep the one rule; a download is an `actions` entry whose `onPress` the app handles, which also works on iOS and Android.
20. **An extra action carries its own `onPress`.** The first draft keyed actions by `id` and reported them through `onAction(id)`, the shape `ChatMessageData.actions` has (`src/organisms/chat/chat.shared.tsx:83`). The kit's action types and phase 02's `CodeBlockAction` carry the handler on the item, and one family needs one shape. Recommended: the handler on the item. Chat's own `actions` and `onAction(messageId, actionId)` are data in a message array and do not change.
21. **`Depends on` differs from the DECISIONS section 2 table.** The table says none; the header lists 04 and 05. The kit source of `Attachment` and `AttachmentGroup` imports neither phase's module. The dependency is the docs: the `### Attachments` variant this phase appends to `src/molecules/message/message.md` (section 8) is an `end` `Message` holding a `Bubble`, and the `c-conversation` scene puts the files in phase 05's `Message` after phase 04's `Bubble`, so both must exist when this phase's docs are generated. The plan counts a docs or test use as a dependency (phase 05 lists 04 for the same reason). Recommended: the table's row for this phase lists 04 and 05.
