# Phase 25: Open in Chat → OpenInChat

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/open-in-chat |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/open-in-chat.md` |
| Kind | New kit component (with a backward-compatible extension of `Dropdown`: an `external` item) |
| Canvas exports | `OpenInChat`; types `OpenInChatProps`, `OpenInChatItem`. Changed: `DropdownItem` gains `external` |
| Tier and directory | `src/molecules/open-in-chat/`; the Dropdown change is in `src/atoms/dropdown/` |
| Docs page | `components/open-in-chat`, new; `components/dropdown` gains one variant |
| Depends on | 21 (`DropdownItem.mark` draws the app marks, and the widened `triggerLabel` names the trigger); 02 (the Copy prompt row calls `useCopy`, `COPY_FEEDBACK_MS` and `COPY_WORDS` from the clipboard module phase 02 creates) |
| Unblocks | none |
| Size | M: a menu button over the platform `Dropdown`, a pure URL builder with a default app table, an external-link row added to `Dropdown`, and a copy row |
| New capability needed | none |

## 1. What the shadcn component does

A button that drops down a menu of AI apps (ChatGPT, Claude, T3 Chat, Scira, v0, Cursor). Each
item is a link that opens a new chat in that app, in a new tab, with the query prefilled. It
sits under a docs page, beside search results or after an answer, so a reader can continue in
their own assistant. Nothing is sent until the user picks an app.

Parts: `OpenIn` (the root, holding the query in a context), `OpenInTrigger` (with no children
an outline "Open in chat" button with a chevron), `OpenInContent` (the menu, aligned to the
trigger's start), one link item per app (`OpenInChatGPT`, `OpenInClaude`, `OpenInT3`,
`OpenInScira`, `OpenInv0`, `OpenInCursor`), a generic `OpenInItem` for the app's own entries,
`OpenInGroup`, `OpenInLabel`, `OpenInSeparator`, and a `useOpenInContext` hook for custom
items.

States: menu open or closed; item disabled; item default or destructive; trigger disabled; a
custom "Copy prompt" item that reads "Copied" for about 1.5 s while the menu stays open.

Behaviour rules:

- Picking an app opens its URL in a new tab (`target="_blank"`, `rel="noopener noreferrer"`)
  and closes the menu; the page stays open. Owner: the component.
- The query travels in the URL, built with `URLSearchParams` so spaces and quotes survive.
  Owner: the component.
- The provider table: ChatGPT `https://chatgpt.com/` with `prompt` (and a search hint);
  Claude `https://claude.ai/new` with `q`; T3 Chat `https://t3.chat/new` with `q`; Scira
  `https://scira.ai/` with `q`; v0 `https://v0.app` with `q`; Cursor
  `https://cursor.com/link/prompt` with `text`. Owner: the component.
- An item reads "Open in" plus the app's name; `label` replaces it (and is the typeahead
  text). Owner: the component, with the app's override.
- Items can be grouped with a label and separators. Owner: the app's composition.
- A custom item for another app renders a link with an icon, a name, an arrow and a visually
  hidden "(opens in a new tab)". Owner: the app.
- `closeOnClick={false}` keeps the menu open for an action such as Copy prompt. Owner: the
  app's item.
- Keep the query short because it is placed in a URL; for a long page, put the page's URL in
  the query. Owner: the app.
- Apps may change their URL parameters. Owner: the component's table, kept current.
- The open state is the component's or controlled; the query is the app's.

Keyboard and accessibility:

- The trigger is a button with `aria-haspopup="menu"` and `aria-expanded`; the list is a
  `menu` labelled by the trigger; items are links with the menu item role.
- App marks and the arrow are hidden; each item is named by its text plus a hidden note,
  "Open in Claude (opens in a new tab)".
- Typing a letter moves to the next item starting with it.
- Enter or Space on the trigger opens; ArrowDown opens on the first item, ArrowUp on the last.
  In the menu the arrows move with wrap, Home and End jump, Enter or Space opens the app and
  closes; Escape closes and returns focus to the trigger.
- An icon-only trigger needs its own name.

Data: `query: string`; the provider table (name, base URL, query parameter); a custom item's
URL built from the query.

Unverified:

- The exact query strings, in particular how ChatGPT's "search on" is encoded.

## 2. What Canvas has today

- **`Dropdown`** draws a menu button and its menu (`src/atoms/dropdown/dropdown.shared.tsx:262-500`).
  - An item with `href` is a real anchor on the web (`:208`, spread at `:212`); the row's
    keyboard Enter is left to the browser's anchor and Space clicks it (`:380`,
    `src/style/use-row-focus.ts:63-68`); a modified or middle click is left to the browser
    (`src/atoms/dropdown/dropdown.shared.tsx:376`, `src/style/link-press.ts:4-7`). Native
    platforms have no anchor and navigate through `onSelect` (`:46`).
  - There is no external item: no new-tab attributes, no `Linking` call, no spoken note and no
    trailing arrow. A row's name is its label, joined with `detail` and `description` when
    present (`:197`).
  - `keepOpen` keeps the menu open after a row (`:58-59`, `:378`); `sectionBefore` draws a
    heading (`:56-57`); `separatorBefore` a hairline (`:70-71`); `icon` a leading kit glyph
    (`:60-63`); the trailing chevron of a `submenu` row sits after the text in the shortcut
    ink (`:257`).
  - The default trigger is the platform `Button small` (`:483-496`), anchored menus on every
    form factor (`src/style/anchored-overlay.tsx:272-281`; Dropdown passes no `sheetStyle`).
- **Phase 21** adds `DropdownItem.mark` (a hidden, untinted 20 px app-owned node before the
  label) and widens `triggerLabel` to name the default trigger when it contains the trigger's
  text.
- **`Button`** opens an `external` link through `Linking.openURL` after preventing the anchor
  (`src/atoms/button/button.shared.tsx:116-117`, `:331`). React Native Web's `Linking.openURL`
  opens a new window with `noopener` (`node_modules/react-native-web/dist/exports/Linking/index.js:76-99`).
  `test/button-inline-link.test.tsx:23-33` pins that path with a `Linking.openURL` spy.
- **Phase 02** creates the clipboard module (`src/style/clipboard.ts`): `useCopy(owner)`
  returning `{ state, copy(text, handled) }`, `COPY_FEEDBACK_MS = 2000` and `COPY_WORDS = {
  copied: "Copied", failed: "Copy failed" }`.
- **Glyphs:** `arrowUpRight` (`src/atoms/icon/icon.glyphs.ts:88`), `externalLink` (`:679`),
  `copy` (`:561`), `check` (`:357`).
- **Missing:** a menu that builds a prefilled chat URL per app, opens it outside the app on
  every platform, says so to a screen reader, and offers a Copy prompt row.

## 3. Conversion decisions

| shadcn.io | Canvas |
|---|---|
| `OpenIn` root with `query` | `OpenInChat` with `prompt` |
| `OpenInTrigger` default outline button with chevron | Dropdown's default trigger, the platform `Button small`; its text is `children` ("Open in chat") |
| `OpenInTrigger render` (own button) | dropped: the trigger is the kit's; an icon-only trigger is out of scope (section 12) |
| `OpenInContent` aligned to start | Dropdown's menu; `end` aligns the trailing edges |
| `OpenInChatGPT`, `OpenInClaude`, `OpenInT3`, `OpenInScira`, `OpenInv0`, `OpenInCursor` | the default `items`: one `OpenInChatItem` per app, in that order |
| Provider table (name, URL, parameter) | `OpenInChatItem { name, url, param }`; the default table lives in `open-in-chat.logic.ts` |
| Item `label` override | `OpenInChatItem.label` |
| `OpenInItem` for your own app | an `OpenInChatItem` in `items` with the app's URL and parameter |
| `OpenInGroup`, `OpenInLabel` | `OpenInChatItem.group`: a heading wherever the group changes |
| `OpenInSeparator` | dropped: headings separate the groups, as in phase 21 |
| App mark and arrow, hidden | `OpenInChatItem.mark` (phase 21's `DropdownItem.mark`); the arrow is the external row's trailing `arrowUpRight`, decorative |
| Hidden "(opens in a new tab)" | the row's name ends ", opens in the browser" (DECISIONS 3.11) |
| `target="_blank"`, `rel="noopener noreferrer"` | the new `DropdownItem.external`: on the web the anchor carries both; every press opens through `Linking.openURL` |
| `URLSearchParams` | `openInChatUrl(item, prompt)` with `encodeURIComponent`, pure and cross-platform |
| `closeOnClick` default true | Dropdown's default: a row closes the menu |
| `closeOnClick={false}` Copy prompt item | `copy`: a last row "Copy prompt" that keeps the menu open and flips to "Copied" |
| `navigator.clipboard` in the demo | phase 02's `useCopy` (the optional `expo-clipboard` peer, the web clipboard) |
| Copied for 1.5 s | `COPY_FEEDBACK_MS`, 2000 (phase 02's number, not restated) |
| `open`, `defaultOpen`, `onOpenChange` | the same three (DECISIONS 3.6) |
| `disabled` on root or trigger | `disabled` |
| `disabled` on an item | `OpenInChatItem.disabled` |
| Item `variant="destructive"` | dropped: opening an app is never destructive |
| `onOpenChangeComplete`, `actionsRef`, `handle`, `payload`, `triggerId`, `closeParentOnEsc`, `orientation`, `loopFocus`, `highlightItemOnHover`, `onItemHighlighted`, `modal`, `finalFocus`, `nativeButton`, `render`, `id`, `className`, `inset` | dropped: Base UI internals, DOM hooks or styling; Dropdown owns focus return, looping and dismissal |
| `openOnHover`, `delay`, `closeDelay` | dropped: a menu that opens on hover has no touch equivalent, and no kit menu does it |
| `useOpenInContext` | dropped: there are no child items to read it; items are data |
| lucide-react icons (demos) | the kit's glyphs: `arrowUpRight` on external rows, `copy` and `check` on the copy row; app logos are the app's `mark` nodes |
| Item `label` as typeahead text | `label` is the row text only; typeahead is dropped (row below) |
| Item `onClick` | `OpenInChat.onSelect(item, url)`, called before the app opens |
| Typeahead | dropped, as for every kit menu (phase 21, section 12, item 1) |
| ArrowDown or ArrowUp opens | Dropdown's trigger opens on Enter and Space (phase 21, section 12, item 2) |
| Modal page-scroll lock | dropped: Dropdown's backdrop dismisses an outside tap; the page is not locked |

**Export names.** `OpenInChat`, as DECISIONS section 2 fixes it, with `OpenInChatItem` for a
row the app passes (DECISIONS 3.12).

**One component with data, not a family of parts.** DECISIONS 3.1 and 3.2: the rows have a fixed
shape (name, address, parameter), so they are a typed array; the default array covers the six
apps of the source.

**`prompt`, not `query`.** In the kit `query` is a search field's text (`Command`,
`src/organisms/command/command.shared.tsx:82-86`). This text is a prompt the app hands to
another assistant, so the prop says that (section 12).

**Who owns state.** The prompt and the list are the app's; the open state is controlled or
uncontrolled; the copy feedback is internal (`useCopy`); the opened tab or app is the
platform's.

**Opening outside the app.** The source uses a new browser tab. React Native has no tabs: an
external link opens through `Linking.openURL` on every platform, which is a new tab with no
opener on the web and the system browser (or the app that claims the URL) on iOS and Android.
This is DECISIONS 3.11's rule, added to `Dropdown` as `DropdownItem.external` so every kit menu
can open a link outside the app the same way.

**Building the address.** `URLSearchParams` is replaced by `encodeURIComponent` in a pure helper:
it encodes spaces, quotes, `&`, `#` and non-ASCII text on every engine, needs no polyfill, and is
unit-testable without a DOM.

## 4. Canvas API

```tsx
import type { ReactNode } from "react";
import type { LayoutStyle } from "../../style/sizing.js";

/** One app the prompt can be opened in. */
export interface OpenInChatItem {
  /** The app's name, as the row writes it: "Open in <name>". */
  name: string;
  /** The address a new chat starts at, such as "https://claude.ai/new". */
  url: string;
  /** The query parameter that carries the prompt, such as "q" or "prompt". */
  param: string;
  /** Replaces the row's text ("Claude" in place of "Open in Claude"). */
  label?: string;
  /** A small app-owned logo before the text: hidden from assistive technology, never tinted. */
  mark?: ReactNode;
  /** The heading of this app's group ("Chat", "Code"); a heading is drawn where it changes. */
  group?: string;
  /** The row cannot be picked. */
  disabled?: boolean;
}

export interface OpenInChatProps {
  /** The text each app opens with: a question, a prompt, or a page's address with a request. */
  prompt: string;
  /**
   * The apps, top to bottom. Defaults to ChatGPT, Claude, T3 Chat, Scira, v0 and Cursor with
   * their current addresses (documented on the page).
   */
  items?: readonly OpenInChatItem[];
  /** The trigger's text. Defaults to "Open in chat". */
  children?: string;
  /** Overrides the trigger's accessible name. It must contain the trigger's text; one that does not is ignored and the trigger is named by its text (Dropdown's `triggerLabel` rule). */
  accessibilityLabel?: string;
  /** Called with the app and the address it opens, before it opens. It cannot stop the open. */
  onSelect?: (item: OpenInChatItem, url: string) => void;

  // Copy row
  /** Add a last row that copies the prompt and keeps the menu open. */
  copy?: boolean;
  /** The copy row's text. Defaults to "Copy prompt". */
  copyLabel?: string;
  /** Called with the prompt when the copy row is pressed, before the kit writes it to the clipboard. */
  onCopy?: (text: string) => void;

  // Menu
  /** Controlled open state. Omit for uncontrolled use. */
  open?: boolean;
  /** The initial open state for uncontrolled use. */
  defaultOpen?: boolean;
  /** Called with the next open state on every open and close. */
  onOpenChange?: (open: boolean) => void;
  /** Align the menu's trailing edge with the trigger's. */
  end?: boolean;
  /** The trigger is inert and the menu never opens. */
  disabled?: boolean;

  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only: never a restyle and never a width. */
  style?: LayoutStyle;
}
```

The `Dropdown` extension (`src/atoms/dropdown/dropdown.shared.tsx`):

```tsx
export interface DropdownItem {
  // ...every existing field unchanged, and phase 21's `mark`...
  /**
   * With `href`, open the address outside the app on every platform: a new tab without an
   * opener on the web, the system browser on iOS and Android. `onSelect` runs first and
   * cannot stop it. The row's name ends ", opens in the browser" and a trailing arrow marks
   * it. Ignored without `href`.
   */
  external?: boolean;
}
```

**Axes.** No style axis. `copy`, `end` and `disabled` are orthogonal and default off.

**Controlled and uncontrolled.** `open` with `onOpenChange`, or `defaultOpen`, through
`useControllableState` (`src/style/use-controllable-state.ts:31`), passed to Dropdown as a
controlled `open` with `onOpenChange`. The prompt and the items are props; nothing else is
kept.

**Callbacks.** `onSelect(item, url)` and `onCopy(text)` report what happened; `onOpenChange(open)`
the open state. Neither of the first two takes a press event: the external open happens
regardless (DECISIONS 3.11), and a menu row's keyboard activation has no press event to give
(`src/atoms/dropdown/dropdown.shared.tsx:380`), so the event would be missing exactly when a
keyboard user copies (section 12).

**Names.** The trigger is named by its text, or by `accessibilityLabel` through Dropdown's
`triggerLabel` (phase 21). The menu is named by the trigger's text. Each row is "Open in
<name>, opens in the browser", or "<label>, opens in the browser".

**Sizing.** HUG through Dropdown (`src/atoms/dropdown/dropdown.shared.tsx:267`). No measure axis.

**The default table** (`src/molecules/open-in-chat/open-in-chat.logic.ts`, internal, not
exported from the package):

| `name` | `url` | `param` |
|---|---|---|
| ChatGPT | `https://chatgpt.com/` | `prompt` |
| Claude | `https://claude.ai/new` | `q` |
| T3 Chat | `https://t3.chat/new` | `q` |
| Scira | `https://scira.ai/` | `q` |
| v0 | `https://v0.app` | `q` |
| Cursor | `https://cursor.com/link/prompt` | `text` |

`openInChatUrl(item, prompt)` returns `url` unchanged for an empty or blank prompt, and
otherwise `url` plus `?` (or `&` when `url` already has a query) plus `param=` plus
`encodeURIComponent(prompt)`. ChatGPT's search hint is left out (section 12).

**Examples.**

```tsx
<OpenInChat prompt="How do I rebrand Canvas with one hue?" />
```

```tsx
// A chosen list with the app's own marks, grouped, and a copy row.
<OpenInChat
  prompt={`Read ${pageUrl} and answer my questions about it`}
  copy
  items={[
    { name: "ChatGPT", url: "https://chatgpt.com/", param: "prompt", group: "Chat", mark: <Avatar tiny initials="C" /> },
    { name: "Claude", url: "https://claude.ai/new", param: "q", group: "Chat", mark: <Avatar tiny initials="A" /> },
    { name: "v0", url: "https://v0.app", param: "q", group: "Code", mark: <Avatar tiny initials="V" /> },
    { name: "Cursor", url: "https://cursor.com/link/prompt", param: "text", group: "Code", mark: <Avatar tiny initials="Cu" /> },
  ]}
/>
```

```tsx
// After an answer, aligned to the end of its row, with the app told what was opened.
<Row end>
  <OpenInChat end prompt={question} onSelect={(item) => track("open-in-chat", item.name)}>
    Ask another assistant
  </OpenInChat>
</Row>
```

## 5. Anatomy and look

**Anatomy parts:** Dropdown's, which reach the docs provider because `OpenInChat` adds no
`AnatomyScope`: `Trigger`, `Menu`, `Item`, and `Section label` when the items are grouped
(`src/atoms/dropdown/dropdown.shared.tsx:327-338`).

**Look.** Everything is the platform Dropdown's; `OpenInChat` paints nothing and has no styles
file.

- Trigger: the platform `Button small` with Dropdown's per-platform trigger look
  (`src/atoms/dropdown/dropdown.styles.ts:170`, `:248`, `:312`), text "Open in chat".
- Rows: Dropdown's rows on each platform (web 36, iOS 44, Android 48;
  `src/atoms/dropdown/dropdown.styles.ts:133`, `:222`, `:288`), phase 21's 20 px mark box before
  the text when an item has a `mark`.
- External row (the Dropdown change): a trailing `arrowUpRight` glyph after the text, in the
  shortcut ink and at the submenu chevron's size (`skin.submenuSize`), where a `submenu` row
  draws its chevron (`src/atoms/dropdown/dropdown.shared.tsx:257`). It is decorative. The
  hand-off draws the same arrow on its link pills (`src/atoms/chip/chip.shared.tsx:251`
  documents `arrowUpRight` as the link chip's trailing glyph).
- Copy row: `icon: "copy"` at rest, `icon: "check"` while copied, with Dropdown's
  `separatorBefore` above it when other rows exist.

**Platforms (design language rule 4).** iOS and Android ship real menus, which `Dropdown` draws;
`OpenInChat` injects the platform `Dropdown`, so it is a divergent build on both platforms.

**Solid and glass.** Dropdown's: the dense menu layer, the trigger's control treatment, inner
fills through `withInnerFill`. Marks and the arrow are content and take no pane. Solid mode is
unchanged.

**Hand-off record.** The hand-off does not draw this component. It is a repository component;
the `dropdown` page's new example renders only at `components/dropdown/externallinks`.

## 6. Behaviour

**State machine.** Closed, open. Pressing the trigger opens. Picking an app row calls
`onSelect(item, url)`, opens `url` outside the app and closes the menu. Picking the copy row
calls `onCopy(prompt)`, copies through `useCopy`, flips the row to "Copied" (or "Copy failed")
for `COPY_FEEDBACK_MS`, and keeps the menu open. Escape, an outside tap, Tab out or hardware
back closes.

**Mapping to Dropdown.**

- Each item: `{ label: item.label ?? "Open in " + item.name, href: openInChatUrl(item,
  prompt), external: true, mark: item.mark, disabled: item.disabled, sectionBefore }`, where
  `sectionBefore` is the item's `group` when it differs from the item before.
- With `copy`, a last item `{ label, icon, keepOpen: true, separatorBefore: items.length
  > 0 }`, where `label` is `COPY_WORDS.copied` while copied, `COPY_WORDS.failed` after a
  failure, and `copyLabel ?? "Copy prompt"` otherwise.
- `trigger`: `children ?? "Open in chat"`. `triggerLabel`: `accessibilityLabel`. The menu's
  `accessibilityLabel`: the trigger text.
- `onSelect(row, index)`: an app row calls `props.onSelect(items[index], row.href)`; the copy
  row calls `onCopy` then `useCopy`'s `copy(prompt, onCopy != null)`, which the shell takes
  as `copyText` (`const { state, copy: copyText } = useCopy(...)`), since `copy` is the prop.
- `alignEnd`: `end`. `open`, `onOpenChange`, `disabled`, `testID`, `style`: passed through.

**The external row, in `Dropdown`** (the shared change):

- Web anchor: the row's anchor carries `href` and the internal `hrefAttrs` `{ target: "_blank",
  rel: "noopener noreferrer" }`, so the browser's own context menu, middle click and
  modified click open it in a new tab (Dropdown already leaves those to the browser,
  `src/atoms/dropdown/dropdown.shared.tsx:376`). DECISIONS 3.11 forbids `hrefAttrs` as a public
  prop; this is an internal value.
- A plain press, a tap, Enter or Space: Dropdown's `selectItem` calls `onSelect` first, then,
  for an external row, `event?.preventDefault()` and `Linking.openURL(href)` (with or without
  an event), then closes. Enter on the web reaches the anchor's click and so the same path
  (`src/style/use-row-focus.ts:64`); Space clicks the anchor (`:66-68`).
- Native: there is no anchor; the press calls `Linking.openURL(href)` after `onSelect`.
- Disabled: no anchor and no press (Dropdown's rule, `src/atoms/dropdown/dropdown.shared.tsx:208`).
- Name: the row's name gains ", opens in the browser", after its detail and description when
  those are composed in (`:197`).

**Empty prompt.** A blank prompt opens each app's start page with no parameter; the copy row
copies an empty string, so the component hides the copy row while the prompt is blank.

**Keyboard map** (Dropdown's, the hand-off's `menu` pattern, `tools/v4/handoff/cv-kit.js:107`):

| Key | Where | Effect |
|---|---|---|
| Enter, Space | trigger | Opens; focus enters the first enabled row |
| ArrowUp, ArrowDown, Home, End | menu | Move between rows |
| Enter, Space | app row | Opens the app outside and closes the menu |
| Enter, Space | copy row | Copies; the menu stays open and the row reads "Copied" |
| Escape | menu | Closes; focus returns to the trigger |
| Tab | menu | Closes and moves on |

**Focus.** Dropdown's. After an app opens, focus returns to the trigger when the page keeps
focus (on the web the new tab takes it; coming back, the trigger has it). The copy row keeps
focus on itself while its text flips.

**Roles and names.** Trigger `button` with `aria-haspopup="menu"` and `aria-expanded`; menu
`menu`; app rows `menuitem` anchors on the web named "... , opens in the browser"; the copy row a
`menuitem`. On the web the copy result is carried by the row's changed name, which not every
reader speaks (DECISIONS 12, item 11; phase 02, section 12, item 14). Marks and the arrow are
hidden.

**Pointer and touch.** Dropdown's row hover on the web; native press feedback and the ripple.

**Phone.** An anchored menu, as every Dropdown on a phone today.

## 7. Motion

Nothing new animates. The copy row's text flip is an instant change for `COPY_FEEDBACK_MS`, the
timer phase 02 owns. Dropdown's and Button's existing feedback is unchanged. No tuning-harness
obligation.

## 8. Work breakdown

Follow `briefs/kit-conventions.md` section 14.2; the step numbers there are in brackets.

1. **Size baseline** (DECISIONS section 10). `bun run build` and `bun run check-size`; record
   the three whole-kit figures against `JS_MAX_GZIP` (`scripts/check-size.ts:153`) and the four
   named-import figures (`scripts/check-size.ts:381`).
2. **Dropdown external item** [0]. In `src/atoms/dropdown/dropdown.shared.tsx`:
   - Add `external?: boolean` to `DropdownItem` with the JSDoc of section 4.
   - In `MenuRow`, spread `hrefAttrs: { target: "_blank", rel: "noopener noreferrer" }` with
     the anchor when `item.external` (`:208`); append ", opens in the browser" to the row's
     name, composing a name for an external row even without detail or description (`:197`);
     after the text, draw `<Icon arrowUpRight ... size={skin.submenuSize} decorative />` in the
     shortcut ink, as the submenu chevron is drawn (`:257`).
   - In `selectItem` (`:375-379`), after `onSelect`, when `item.external && item.href`, call
     `event?.preventDefault()` (the anchor's own navigation, on the web) and then
     `void Linking.openURL(item.href)` whether or not an event came: a row activated with no
     event (`:380`) has no anchor click to fall back on. The modified-click return at `:376`
     stays first, so the browser keeps those. Import
     `Linking` from `react-native` (`:6`), as `Button` does
     (`src/atoms/button/button.shared.tsx:4`).
   - `src/atoms/dropdown/dropdown.md`: add `### External links` after phase 21's `### Item
     marks` and before `## Do & Don't` (`:209` today): a menu of two documentation links with
     `external`, one sentence on the browser note.
3. **Logic** [1]. Create `src/molecules/open-in-chat/open-in-chat.logic.ts`: the default table
   `OPEN_IN_CHAT_APPS` (section 4, internal), `openInChatUrl(item, prompt)`, and
   `itemsOf(items, prompt)` returning the Dropdown items with group headings. Pure, no React.
4. **Shell** [1]. Create `src/molecules/open-in-chat/open-in-chat.shared.tsx`: both types;
   `OpenInChatParts { Dropdown: typeof WebDropdown }`; `createOpenInChat(parts)`. Imports:
   `useCopy` and `COPY_WORDS` from `../../style/clipboard.js` (phase 02; by path, in neither
   barrel), `useControllableState` from `../../style/use-controllable-state.js`, the logic
   module. No `Platform.OS`, no styles import.
5. **Entries** [1]. Create `open-in-chat.tsx`, `open-in-chat.ios.tsx` and
   `open-in-chat.android.tsx`, each `export const OpenInChat = createOpenInChat({ Dropdown });`
   with `Dropdown` from `../../atoms/dropdown/dropdown.js`, `.ios.js` and `.android.js`, and both
   types exported. JSDoc summary on the web export.
6. **Barrel** [2]. Add `export * from "./open-in-chat/open-in-chat.js";` to
   `src/molecules/index.ts` in alphabetical place (before `./phone-input/phone-input.js`, `:16`).
7. **Docs page** [3]. Create `src/molecules/open-in-chat/open-in-chat.md` per
   `briefs/kit-conventions.md` section 10.1 and `.agents/skills/canvas-example-style`:
   - Intro: a menu button that opens the prompt in another AI app, outside this one.
   - `## Usage`: the first example of section 4.
   - `## Variants`: `### Chosen apps` (three items); `### Groups and marks` (the second
     example without `copy`, with a literal page address in place of `pageUrl`, since a
     fence has no app variables); `### Copy prompt` (`copy`); `### Custom label` (an item
     `label`); `### Custom trigger text` (children); `### End aligned` (`Row end` and `end`,
     with a literal prompt and no `onSelect`); `### Disabled`.
   - `## Do & Don't`: `### Keep the prompt short` (a one-line question against a pasted page;
     the Do puts the page's address in the prompt); `### Only the apps your readers use` (three
     items against all six on a side path); `### Logos come from the app` (a `mark` against a
     kit glyph standing in for a brand).
   - `## App addresses`: the default table of section 4, the date it was checked, and a
     sentence that apps change their parameters, so an app passes its own `items` to correct
     one.
   - No example names the other mobile platform or its vendor (design language rule 9).
   - A fence has no app variables: the second and third sketches of section 4 take literal
     prompts and items, and a fence that holds state uses `Stateful`.
8. **Docs registration** [4]. Add `{ slug: "open-in-chat", name: "OpenInChat", category:
   "Molecules", stageAlign: "start" },` to `ENTRIES` in `docs/src/core/data/components.ts`
   directly after phase 24's `persona` row and before the `flow-editor` row (`:11`); add `{
   "slug": "open-in-chat", "label": "OpenInChat", "icon": "external-link" }` to the "Surfaces &
   data" group of `docs/src/data/nav.config.json` after the `persona` entry (`externalLink`,
   `src/atoms/icon/icon.glyphs.ts:679`, through `docs/src/data/nav.ts:9`); add `OpenInChat` to
   the import and scope object of `docs/src/core/live-scope.ts` (as `Dropdown` at `:59` and
   `:231`).
9. **Repository component** [5]. In `tools/v4/repository-components.ts`:
   - In `REPOSITORY_COMPONENTS`, directly after the `persona` entry and before `"flow-editor"`,
     declare `"open-in-chat": { section: "Surfaces & data", after: "persona", props:
     "OpenInChatProps", tier: "molecule", spec: { k: "children=Open in chat;prompt=How do I
     rebrand Canvas with one hue?;copy?;defaultOpen?;end?;disabled?", an: ["Trigger",
     "Menu", "Item"], kb: "menu" } },`. `kb: "menu"` is the hand-off's key, as Dropdown's spec
     uses (`docs/src/core/data/detail-specs.ts:1450`), so no `REPOSITORY_KEYBOARD` row. No `w`:
     it hugs.
   - In the `c-conversation` entry of `REPOSITORY_CARDS`, append `"open-in-chat"` to `links`
     and `"OpenInChat"` to `groupNames`. The scene is a scrolling transcript, and a menu button
     inside it would open over the card, so the demo is left alone (DECISIONS section 9).
10. **Generators.** `bun run v4:specs`, then `bun tools/v4/derive-showcase.ts`, then `bun run
    docs:gen` [6].
11. **Platform references** [7]. Add beside the chat row of `PLATFORM-REFERENCES.md`: `|
    open-in-chat | Shared | Built | (none: iOS has no open-in-app menu control; the injected
    Dropdown is the iOS pull-down menu, whose own row records it) | (none: Material 3 has no
    open-in-app control; the injected Dropdown is the Material 3 menu, whose own row records
    it) | [open-in-chat (Web)](https://www.shadcn.io/ui/open-in-chat) (shadcn.io Open in Chat:
    a menu button whose items open the prompt in another AI app in a new tab) |`.
12. **Three-up** [8]. In `docs/src/core/platform-skins.ts` import `OpenInChat` from the two
    platform entries and add `OpenInChat: OpenInChatIOS` and `OpenInChat: OpenInChatAndroid`
    to the tables (`:132`, `:152`): each entry injects its platform's `Dropdown` (`:135`,
    `:155`). Run `bun run --cwd docs check:skins`.
13. **Public API** [9]. In `tools/api/manifest.ts`: `OpenInChat: { kind: "component", docs:
    "components/open-in-chat" }`, `OpenInChatItem` and `OpenInChatProps` as `{ kind: "type",
    docs: "components/open-in-chat" }`, in the form of `Dropdown` (`:75-77`). `openInChatUrl`
    and `OPEN_IN_CHAT_APPS` are not exported. Run `bun run check:api --write-snapshot`, then
    `bun run check:api`.
14. **Materials** [10]. Add to `tools/materials/manifest.ts`, in the inherited form of `:25`:
    `{"name": "OpenInChat", "tier": "molecules", "family": "open-in-chat", "docsRoute":
    "components/open-in-chat", "roles": ["inherited"], "target": "I the platform Dropdown owns
    the trigger's control treatment and the dense menu; app marks and the external arrow are
    content and stay sharp.", "unpaintedVariants": "No surface of its own; marks take no pane
    and no tint.", "verification": ["inherited-composition", "semantic-state",
    "open-surface"]}`. Run `bun run check:materials`.
15. **Interactions** [11]. Add `"open-in-chat"` to `inventory` in
    `tools/interactions/registry.ts` (`:3-5`) and two `evidence` rows in the form of `:17`,
    both `layer: "unit-web"`, `file: "test/open-in-chat.test.tsx"`: `{ id:
    "open-in-chat-open", components: ["open-in-chat", "dropdown"], test: "open in chat opens
    each app with the prompt in its address, outside the app" }` and `{ id:
    "open-in-chat-copy", components: ["open-in-chat"], test: "open in chat copies the prompt
    and keeps the menu open" }`. In `e2e/support/state-recipes.ts`, beside `AVATAR_MENU_OPEN`
    (`:1934-1942`), add `OPEN_IN_CHAT_OPEN: OpenSpec` that clicks and finds
    `scope.getByRole("button", { name: "Open in chat", exact: true }).last()` with `role:
    "menu"`, `adds: 1`, `expands: true`; then `"open-in-chat": { open: open("default",
    OPEN_IN_CHAT_OPEN, ALL_ROWS, "a click on the Open in chat trigger, from the row"), focus:
    focus("default", byRole("menuitem", "Open in Claude, opens in the browser"), { within:
    OPEN_IN_CHAT_OPEN, keys: ["ArrowDown"] }), disabled: disabled("disabled", byRole("button",
    "Open in chat")) }`. The `## Usage` example's key is `default`, the label the generator
    gives it (`tools/docgen/parse-md.ts:571`), and `disabled` is the variant slug of
    `### Disabled`. `OpenInChat` hands `disabled` to the injected `Dropdown`, a disabled
    signal (`tools/audit/interaction-signals.ts:36-46`), so there is no `static` entry. The
    shell reads no `useHover`; the hover list
    (`tools/audit/state-recipes.test.ts:152`) is unchanged. Run `bun run check:interactions`,
    then `bun test ./tools/audit/state-recipes.test.ts`.
16. **Audit plan row** [12]. Add to `tools/audit/plan-specifics.ts`, in the form of `dropdown`
    (`:196`): `{ slug: "open-in-chat", families: ["menus-overlays"], native: "DF / DF (neither
    platform ships an open-in-app menu; the platform Dropdown part stays)", specifics: ["each
    row opens its app's address with the prompt encoded, outside the app", "row names end
    'opens in the browser'", "copy row keeps the menu open and flips to Copied", "app marks
    come from the app"] }`. Add `"external rows open through Linking and say so"` to the
    `dropdown` row's specifics.
17. **Axes** [13]. No first-match chain: the label fallback (`label ?? "Open in " + name`) is a
    nullish default, not the if-chain or ternary chain `tools/axes/resolver-sites.ts:9-15`
    detects, so nothing is registered. Run `bun test ./test/axes.test.ts`.
18. **Design-rule registries** [14]. No radius, text style or `Pressable` of its own; no entry.
19. **Tests** [15]. Section 10.
20. **Generated references** [18]. `bun run agent-docs:gen`.
21. **Size** (DECISIONS section 10). `bun run build` and `bun run check-size`; report the
    deltas; raise `JS_MAX_GZIP` only if crossed. The named-import budgets do not move.
22. **Changeset** [19]. Create `.changeset/open-in-chat.md` with `"@nannier/canvas": minor`:
    "Add `OpenInChat`: a menu button that opens a prompt in another AI app (ChatGPT, Claude, T3
    Chat, Scira, v0, Cursor, or the app's own list) outside the app, with an optional Copy
    prompt row. `Dropdown` items take `external`, which opens the address in the browser on every
    platform and says so to screen readers. Minor justification: a new public component
    (OpenInChat) with its types (OpenInChatProps, OpenInChatItem), and a new Dropdown item
    option (`external`), which answer and docs screens build on."
23. **Verify** [20] with section 10, and end the report with Preview blocks for
    `components/open-in-chat` and `components/dropdown/externallinks`.

## 9. Chat integration

Nothing in Chat changes in this phase.

`OpenInChat` sits after an answer as a `body` row (DECISIONS 4.7), with the question the reader
asked as its prompt:

```tsx
const rows = [
  ...messages,
  { id: "open-elsewhere", role: "assistant" as const, content: "", body: (
    <OpenInChat prompt={lastQuestion} copy>Ask another assistant</OpenInChat>
  ) },
];
<Chat messages={rows} ... />
```

The `body` part takes the row's content column (86 percent of the thread in the default layout,
the reading column less 4 px in `assistant`, the full width in `terminal`; phase 08, section 5);
`OpenInChat` hugs inside it at the leading edge. It is not a `tools` control: it opens other apps, it does not set how this one answers.
Its usual home is outside a chat entirely, under a docs page or beside search results.

## 10. Tests and verification

**Create `test/open-in-chat.test.tsx`** (web render with an `OverlayProvider`, `ThemeProvider
light solid` unless stated; `Linking.openURL` spied as `test/button-inline-link.test.tsx:24`
does):

- "open in chat builds each app's address with the prompt encoded": `openInChatUrl` for each
  default app with a prompt holding spaces, quotes, `&`, `#`, `?` and non-ASCII text; an
  address that already has a query takes `&`; a blank prompt returns the address unchanged.
- "open in chat opens each app with the prompt in its address, outside the app": pressing a row
  calls `onSelect(item, url)` first, then `Linking.openURL(url)` once, and closes the menu; the
  web row is an anchor with that `href`, `target="_blank"` and `rel="noopener noreferrer"`.
- "open in chat names each row as opening in the browser": "Open in Claude, opens in the
  browser"; a `label` override; marks and the arrow hidden.
- "open in chat copies the prompt and keeps the menu open": `onCopy(prompt)`, the menu stays
  open, the row reads "Copied", then its own text after `COPY_FEEDBACK_MS` (fake timers); the
  copy row is absent without `copy` and while the prompt is blank.
- "open in chat groups apps under headings where the group changes".
- "a disabled open in chat never opens and a disabled row opens nothing".
- "open in chat opens from defaultOpen and reports open changes in both modes".

**Extend `test/dropdown-projects.test.tsx`** (Dropdown's behaviour file):

- "an external dropdown item opens through Linking after onSelect and says so in its name":
  `onSelect` before `Linking.openURL`; a modified click opens nothing through `Linking`; a
  disabled external row has no anchor.

**Extend:**

- `test/skins-smoke.test.tsx`: `{ name: "OpenInChat", dir: "molecules/open-in-chat", file:
  "open-in-chat", props: { prompt: "Hello" } }`, in the form of `Dropdown`'s row (`:119`).
- `test/anatomy-parts-overlays.test.tsx`: an `OpenInChat open` case beside Dropdown's
  (`:83-90`) expecting `["Item", "Menu", "Trigger"]`.
- `test/no-console-violations.test.tsx`: an `OpenInChat copy` with marks.
- `test/docs-platform-content.test.ts` runs over the new page (the app names are not banned
  words; the page names no mobile platform).

**Focused commands:**

```sh
bun test ./test/open-in-chat.test.tsx ./test/dropdown-projects.test.tsx ./test/button-inline-link.test.tsx ./test/keyboard-nav.test.tsx
bun test ./test/skins-smoke.test.tsx ./test/axes.test.ts ./test/anatomy-parts-overlays.test.tsx ./test/no-console-violations.test.tsx
bun test ./test/dense-overlays.test.tsx ./test/menu-look.test.tsx ./test/a11y-state.test.tsx
bun test ./test/design-rules-shells.test.ts ./test/design-rules-source.test.ts
bun test ./test/platform-references.test.ts ./test/native-roles.test.ts ./test/docs-platform-content.test.ts
bun test ./test/docs-showcase.test.ts ./test/detail-specs.test.ts ./test/detail-presentation.test.ts ./test/docs-library.test.ts
bun test ./tools/audit/state-recipes.test.ts ./tools/audit/checklists.test.ts ./tools/docgen/doc-structure.test.ts
bun run check:api && bun run check:materials && bun run check:interactions && bun run v4:specs:check
bun run check:docs-components
bun run --cwd docs check:skins && bun run --cwd docs check:nav
bun run typecheck && bun run --cwd docs typecheck
```

Once per phase: `bun run docs:gen:check`, `bun run agent-docs:gen:check`.

**By eye**, on `components/open-in-chat` and `components/dropdown/externallinks`:

- Web, iOS and Android; light and dark; solid and glass; a desktop width and a phone width.
- The trigger, the menu with and without marks, group headings, the trailing arrow, the copy
  row flipping to "Copied".
- Each default app opens on the web in a new tab with the prompt prefilled, and on iOS and
  Android in the browser or the installed app; record which apps prefill today.
- A screen reader on each platform: "Open in Claude, opens in the browser"; the copy result.

## 11. Acceptance criteria

- [ ] `OpenInChat`, `OpenInChatProps` and `OpenInChatItem` are exported; `DropdownItem` gains
      `external`; `openInChatUrl` and the default table are not public.
- [ ] The API is section 4's: no string enum, `open` / `defaultOpen` / `onOpenChange`, `end`,
      `disabled`, `style` typed `LayoutStyle`, the trigger text through `children`.
- [ ] Each row opens its address with the prompt encoded by `encodeURIComponent`, through
      `Linking.openURL` on every platform, after `onSelect`; on the web the row is an anchor
      with `target="_blank"` and `rel="noopener noreferrer"`.
- [ ] Each app row is named "..., opens in the browser"; marks and the arrow are hidden.
- [ ] The copy row copies through phase 02's `useCopy`, keeps the menu open and reads "Copied"
      for `COPY_FEEDBACK_MS`; it is absent without `copy` or with a blank prompt.
- [ ] Groups draw headings where the group changes.
- [ ] `OpenInChat` injects the platform Dropdown and is registered in both three-up tables;
      `check:skins` passes.
- [ ] Every existing Dropdown keeps its rows, names and behaviour: `external` is off unless
      set.
- [ ] Solid and glass are Dropdown's; the component paints nothing of its own.
- [ ] The docs page exists at `components/open-in-chat`, filed after `persona`, linked from
      `c-conversation`, with the app address table; the Dropdown page has its `External links`
      variant.
- [ ] Every registry of section 8 has its entry and every focused command of section 10 passes.

## 12. Risks and open questions

1. **Dependencies beyond DECISIONS.** DECISIONS section 2 lists phase 25 with no dependency.
   This plan imports phase 21's `DropdownItem.mark` and widened `triggerLabel`, and phase 02's
   `useCopy`. Recommended: change the row to "02, 21". Reason: marks and the trigger name are
   one Dropdown change that phase 21 owns, and the copy feedback is phase 02's shared rule
   (DECISIONS section 5); restating either here would duplicate them.
2. **Third-party addresses change.** The default table is the source's, read 2026-12-05.
   ChatGPT's search hint is unverified (facts file, "Unverified"). Recommended: ship the table
   without the search hint, print the table on the docs page with its date, and check each
   address by eye in this phase (section 10). An app corrects one by passing `items`.
3. **Third-party names in the kit.** The default table names six products. DECISIONS 3.7 bans
   shipped logos, not names. Recommended: ship the names and addresses as text, with no logo,
   no colour and no product glyph; an app passes `mark`s. Not checked against any trademark
   guidance; the owner may prefer an empty default that forces `items`.
4. **`prompt` against the source's `query`.** Recommended: `prompt`. Reason: `query` is
   Command's search text in this kit (`src/organisms/command/command.shared.tsx:82-86`), and a
   second meaning for one word misleads.
5. **`onCopy(text)` without an event.** `briefs/authoring-rules.md` section 1, item 10 writes
   `onCopy(text, event)`. A Dropdown row activated by the keyboard has no press event
   (`src/atoms/dropdown/dropdown.shared.tsx:380` calls `selectItem()` with none), so the event
   would be absent exactly on the keyboard path. Recommended: `onCopy(text)`, documented as a
   report. Alternative: change Dropdown to pass the key event, which is not a
   `GestureResponderEvent` either.
6. **`onSelect` cannot stop the open.** shadcn.io's item `onClick` could. Recommended: follow
   DECISIONS 3.11, where an external link opens even when the handler prevents the default.
   An app that wants to route in-app instead uses `Dropdown` with plain `href` rows.
7. **No icon-only trigger.** shadcn.io allows a custom trigger element. Recommended: the
   default text trigger only; an icon trigger needs Dropdown's custom trigger path and its own
   name, which can be added when an app needs it.
8. **No hover opening, no typeahead, no ArrowDown opening.** As phase 21, section 12, items 1
   and 2: Dropdown changes for every menu, not this component.
9. **A blank prompt.** Recommended: the rows open each app's start page and the copy row hides.
   Reason: a prefilled empty chat is the app's own start page, and copying nothing is a dead
   control.
10. **Popup blocking on the web.** `Linking.openURL` calls `window.open` inside the click
    handler, which browsers allow as a user gesture. Not verified for the keyboard path, where
    Enter reaches the anchor's click first; the by-eye pass in section 10 checks it in two
    browsers.
11. **Not verified:** that React Native's built-in `URLSearchParams` is incomplete on the
    current engine (the reason given for `encodeURIComponent` stands on its own: it is a
    language built-in with no polyfill); that the anatomy fixture renders the menu's parts for
    an open `OpenInChat`; how each app treats a long prompt in its address.
