# Phase 35: Artifact → Artifact

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/artifact |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/artifact.md` |
| Kind | New kit component |
| Canvas exports | `Artifact`, `ArtifactProps`, `ArtifactAction` |
| Tier and directory | organism, `src/organisms/artifact/` (a panel that frames app content with a header of actions; it composes the kit `Button` and `Tooltip` as platform parts) |
| Docs page | `components/artifact`, new |
| Depends on | 02 (the Copy action calls `useCopy`, with `COPY_WORDS` and `COPY_FEEDBACK_MS`, from the clipboard module `src/style/clipboard.ts` that phase creates) |
| Unblocks | none |
| Size | M. One panel with a fixed header, a scrolling body, a Copy action on the shared hook, app actions and a close; parts injected per platform; no overlay and no loop |
| New capability needed | none |

## 1. What the shadcn component does

Artifact is a panel that holds something a model made (a code file, a plan, a draft) apart
from the conversation. A header carries a title, a line of status or meta text and a row of
icon actions (copy, download, close); the content below scrolls on its own. It is for output
the reader keeps, not for a reply; a snippet inside a message is a plain Code Block.

Parts:

- Artifact: the root, a bordered column. It needs a height for its content to scroll.
- ArtifactHeader: a row; the title group sits at the start and the actions at the end.
- ArtifactTitle: a paragraph (no heading role by default).
- ArtifactDescription: a paragraph for a status or meta line ("Updated 1 minute ago",
  "Writing...").
- ArtifactActions: the row holding the action buttons.
- ArtifactAction: a small icon button with a tooltip; its name is the label, else the
  tooltip.
- ArtifactClose: an icon button named Close; it changes nothing by itself.
- ArtifactContent: the scrolling body with padding and no type styles; it takes the height
  under the header.

States:

- Streaming (the description says "Writing...", the actions are disabled) versus complete.
- Open versus closed (app-owned; the panel renders only while open).
- Copy: idle versus copied (a check glyph, and the tooltip and name say "Copied" for two
  seconds).

Behaviour rules:

- The component only lays out. The app owns open state, close handling, the copy and
  download handlers and the streaming status.
- The content scrolls inside the panel only when the panel has a height (fixed, or filling a
  bounded parent); otherwise the panel grows and the page scrolls. The header keeps its size.
- The actions stay disabled until the content is complete, so copy or download never hands
  over half a file.
- Copy swaps its glyph to a check and its tooltip and name to "Copied" for two seconds.
- Download (demo only) builds a Blob and a temporary link.
- Close: the app removes the panel and moves focus back to the control that opened it.
- Layout: beside the message list in a row on wide screens, stacked on narrow ones; a
  resizable split or a sheet on phones are options.
- The streaming description is a polite live region, so writing start and end are heard.
- With the AI SDK, a `writeDocument` tool's input `{ title, content }` is rendered as it
  stands, with "Writing..." while the part is `input-streaming`.
- The content may be a Code Block (padding removed so lines run edge to edge), rendered
  Markdown or a Web Preview.

Keyboard and accessibility:

- The root has no role and the title is a paragraph. Beside a chat the app is told to add a
  region role named by the title and to give the title a heading role and level.
- Each action is a button named by its label or tooltip; the tooltip opens on hover and on
  keyboard focus.
- Close is named "Close" unless its children are text.
- Tab and Shift+Tab move between the actions and Close; Enter or Space presses; Escape
  closes the focused action's tooltip.

Composed from: an icon-sized Button and a Base UI Tooltip (no provider); Code Block, Web
Preview, Resizable and Sheet appear as companions in examples. Dependencies: lucide icons
(the API takes an icon component); `navigator.clipboard`, a Blob download and the AI SDK's
`useChat` in examples only.

Data it consumes: a title, a description string, the content as children, and app
handlers; from the SDK, a tool part's `input.title`, `input.content` and `state`.

Unverified:

- The exact border and padding are not given.
- That an action forwards `onClick` and `disabled` is inferred from the demo prose.
- The install command was behind sign-in.

## 2. What Canvas has today

- No panel with a header of icon actions over a scrolling body exists. The nearest pieces:
- `Card`: an outlined surface (`outlined`, `src/molecules/card/card.shared.tsx:142-143`), a
  flush body (`flush` and `padded`, `:165-167`) and a grow mode (`:180-187`). It has no fixed
  header with a hairline over an inner scroller.
- `Dialog`'s workspace layout has a header and sidebar (`workspace`, `workspaceHeader`,
  `workspaceSidebar` at `src/organisms/dialog/dialog.shared.tsx:48`, `:52`, `:56`) and an
  `embedded` mode (`:136`), but it is a modal with a scrim, not a page panel. Its close is the
  model for this header's buttons: a kit `Button icon compactIcon ghost steadyPress` named
  "Close" holding a 16 px `x` (`:450`), in the third ink (`src/organisms/dialog/dialog.styles.ts:244-248`).
- `Drawer` has `embedded`, `right` and `bottom` (`src/organisms/drawer/drawer.shared.tsx:76`,
  `:94`, `:96`); its embedded root is a `region` named by `accessibilityLabel` (`:297`). That
  is the phone container an app puts an Artifact in.
- `Button`: `icon` and `compactIcon` (28 px, `src/atoms/button/button.shared.tsx:131-133`),
  `iconLeft` (`:37`), `accessibilityLabel` required for an icon-only button (`:40-41`), a ref
  to the pressable (`:239-242`), `disabled` (`:180`).
- `Tooltip`: an element trigger through `children` that keeps the child's press and name and
  listens only for hover and focus (`src/atoms/tooltip/tooltip.shared.tsx:48-59`, wiring at
  `:214-232`), Escape through `useEscapeLayer` (`:202`), the bubble a polite live text
  (`:278-279`). Its iOS entry injects the iOS Button (`src/atoms/tooltip/tooltip.ios.tsx:7`).
  Both `Button` and `Tooltip` are divergent builds registered for the three-up
  (`docs/src/core/platform-skins.ts:16-17`, `:36-37`, tables at `:132` and `:152`).
- `Chat`'s thread is the scroller this body copies: the root and thread flex styles
  (`src/organisms/chat/chat.styles.ts:51-52`), the style JSDoc that asks the app for a
  bounded height (`src/organisms/chat/chat.shared.tsx:147`), `useScrollFocus("vertical")`
  and `useFocusFrame` (`:514-515`), a `GlassSurface` frame on the content layer (`:530`), the
  `ScrollView` with `nestedScrollEnabled` and the focus `tabIndex` (`:534-540`), and the inner
  focus ring (`:570`). `useScrollFocus` gives the scrollport a tab stop only while it
  overflows (`src/style/use-scroll-focus.ts:9-25`); `useFocusFrame` draws the ring
  (`src/style/focus-frame.tsx:80`).
- `GlassSurface` takes `layer`, `static`, `role` and `accessibilityLabel`
  (`src/style/glass-surface/glass-surface-props.ts:29`, `:31`, `:94`, `:101`).
- Heading precedent: `AlertDialog`'s title is a `Text` with `role="heading"`
  (`src/molecules/alert-dialog/alert-dialog.shared.tsx:337`). Live pair precedent: Alert
  (`src/molecules/alert/alert.shared.tsx:299-300`).
- An `IconName` item rendered as a glyph: `<Icon {...{ [item.icon]: true }} />`
  (`src/atoms/dropdown/dropdown.shared.tsx:241`).
- Glyphs: `copy` (`src/atoms/icon/icon.glyphs.ts:561`), `check` (`:357`), `x` (`:2091`),
  `download` (`:627`), `share2` (`:1602`), `panelRight` (`:1345`).
- Copy: phase 02 moves the clipboard write into `src/style/clipboard.ts` with `useCopy`.

Missing: the panel, its header anatomy, the action row with copy feedback, the streaming
state, and the region and heading semantics.

## 3. Conversion decisions

| shadcn | Canvas |
|---|---|
| `Artifact` root | `Artifact` root: `GlassSurface layer="content" static`, FILL, the Chat root's flex style, `role="region"` named by the title |
| `ArtifactHeader` | internal header row, not a part the app composes |
| `ArtifactTitle` | `title: string` (required), `role="heading"` |
| `ArtifactDescription` | `description?: string`, a polite live pair |
| `ArtifactActions` | internal row |
| `ArtifactAction` (`icon`, `tooltip`, `label`, `onClick`, `disabled`) | `actions?: readonly ArtifactAction[]`, items `{ icon: IconName, label, onPress?, disabled? }`; `label` is both the tooltip and the name |
| `ArtifactAction.tooltip` differing from `label` | dropped: one `label` is both the tooltip and the name, so the two never disagree |
| `ArtifactAction.focusableWhenDisabled`, `ArtifactClose.focusableWhenDisabled` | dropped: a disabled kit `Button` stays in the platform's own disabled semantics |
| `ArtifactAction.nativeButton`, `render`; `ArtifactClose.nativeButton`, `render` | dropped (DOM render concerns) |
| Base UI button (icon-sm) | kit `Button icon compactIcon ghost steadyPress`, injected per platform |
| `ArtifactClose` | `onClose?: () => void`; Close renders only when given; `closeLabel?: string` (default "Close") |
| `ArtifactClose.container`, `portalOwnerRole` | dropped: no portal; the button is in the header |
| `ArtifactClose.isLoading`, `clickEffect` | dropped: nothing loads on close; press feedback is the kit Button's |
| Close named by text children | `closeLabel` (the kit's `<part>Label` rule, DECISIONS section 3.5) |
| `ArtifactContent` | `children`, inside the internal scroller |
| content padding removed for a Code Block | `flush` boolean |
| `className` on every part | dropped; `style?: LayoutStyle` on the root for composition and a bounded height |
| Copy action in the demo | built in: `copyValue?: string` shows a Copy action; `onCopy?(text, event)`; feedback from `useCopy` (phase 02) |
| Copied for two seconds, name changes | `COPY_WORDS` and `COPY_FEEDBACK_MS` from phase 02; the Button's name and the tooltip both change |
| `navigator.clipboard` | `useCopy`: `expo-clipboard` natively, the browser clipboard on the web (phase 02) |
| Download via Blob and anchor | an app action: `{ icon: "download", label: "Download", onPress }`; the app writes the file |
| streaming: "Writing...", actions disabled | `streaming` boolean: Copy and every action disabled, the body busy; the app passes the words through `description` |
| open/closed | app-owned: the app renders the panel only while open |
| focus return on close | app-owned: the opener is a kit `Button` with a ref (`src/atoms/button/button.shared.tsx:239-242`), focused in the app's close handler |
| region role and heading role (app's job on shadcn) | built in: the root is a region named by the title, the title a heading |
| hover and focus tooltip (Base UI) | kit `Tooltip` with the Button as its `children` trigger |
| flex row to column breakpoint | app layout: a `Row stacks` with two `span` children (CLAUDE.md layout rules) |
| CSS overflow scrolling | kit `ScrollView` with `useScrollFocus` and the focus frame |
| Resizable split | dropped: the kit has no resizable split; recorded in section 12 |
| Sheet on phones | app composition: the Artifact inside a `Drawer bottom` |
| Web Preview content | phase 40's `WebPreview` as `children` |
| Markdown renderer output as content | the kit `Markdown` as `children` |
| AI SDK `useChat` and the `writeDocument` tool part (examples) | app-owned: the app maps `input.title`, `input.content` and `state` to `title`, `children`, `copyValue` and `streaming` (sections 4 and 9); the kit imports no SDK |
| lucide `LucideIcon` | `IconName` (DECISIONS section 3.7) |

Export names: `Artifact` (DECISIONS section 2), its props type, and `ArtifactAction` for the
action items (DECISIONS section 3.12).

One component, not eight parts (DECISIONS section 3.1): the header, title, description,
actions, close and content are props and children of one panel. The shadcn split exists so
an app can arrange the header; the order here is fixed (title group at the start, Copy, the
app's actions, Close at the end), which is the only arrangement the shadcn page shows.

State ownership: the app owns open state, `streaming`, the copied text and every handler.
The component owns only the copy feedback state, through `useCopy`.

Browser-only mechanisms and their replacements: tooltips become the kit `Tooltip`; the
portal is dropped; the Blob download becomes an app action; `navigator.clipboard` becomes
`useCopy`; the breakpoint becomes the app's `Row stacks`; overflow scrolling becomes the
kit `ScrollView`; DOM focus restoration becomes the app focusing its opener's ref.

## 4. Canvas API

```tsx
import type { ReactNode } from "react";
import type { GestureResponderEvent } from "react-native";
import type { IconName } from "../../atoms/icon/icon.js";
import type { LayoutStyle } from "../../style/sizing.js";

/** An icon action in the artifact's header. */
export interface ArtifactAction {
  /** The glyph the action draws. */
  icon: IconName;
  /** The action's accessible name and its tooltip: "Download", "Open in editor". */
  label: string;
  /** Called when the action is pressed. */
  onPress?: (event: GestureResponderEvent) => void;
  /** Makes the action inert. Every action is also disabled while `streaming`. */
  disabled?: boolean;
}

export interface ArtifactProps {
  /** The artifact's name, shown in the header, read as a heading and naming the panel's region. */
  title: string;
  /** One line under the title: a status or meta line ("Updated 1 minute ago", "Writing"). Announced politely when it changes. */
  description?: string;
  /** The artifact itself: text, a CodeBlock or a view of the app's. Scrolls inside the panel when the panel has a bounded height. */
  children?: ReactNode;
  /** The text the Copy action writes. A Copy action shows only when this is given. */
  copyValue?: string;
  /** Called with the copied text when Copy is pressed, before the clipboard write. */
  onCopy?: (text: string, event: GestureResponderEvent) => void;
  /** The Copy action's resting name and tooltip. Default "Copy". */
  copyLabel?: string;
  /** Icon actions after Copy, in order. */
  actions?: readonly ArtifactAction[];
  /** Called when Close is pressed. Close shows only when this is given; the app removes the panel and returns focus. */
  onClose?: () => void;
  /** The Close button's name and tooltip. Default "Close". */
  closeLabel?: string;
  // State
  /** The content is still arriving: Copy and every action are disabled and the body is busy. Close stays enabled. */
  streaming?: boolean;
  // Layout
  /** Drops the body's padding so a CodeBlock or an embedded view runs edge to edge. */
  flush?: boolean;
  /** The region's name, when it should differ from `title`. */
  accessibilityLabel?: string;
  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Parent composition only. Supply a bounded height, or a bounded flex parent, for the body to scroll. */
  style?: LayoutStyle;
}

/** A panel for something a model made, with a header of actions over a body that scrolls on its own. */
export declare function Artifact(props: ArtifactProps): JSX.Element;
```

Axes and precedence:

- State: `streaming` only. It is an app-controlled value and may be passed `false`.
- Layout: `flush` only.
- Action order is fixed: Copy (when `copyValue`), then `actions` in array order, then Close
  (when `onClose`).
- Copy label: during the feedback window `COPY_WORDS.copied` or `COPY_WORDS.failed` win
  over `copyLabel`.

Controlled and uncontrolled: there is no open prop. Open state belongs to the app, which
mounts or unmounts the panel (the shadcn rule). The copy feedback is internal and resets
after `COPY_FEEDBACK_MS`.

Callbacks: `onCopy(text, event)` (the kit's copy signature, phase 02), each action's
`onPress(event)`, and `onClose()` with no arguments (a fixed action, DECISIONS section 3.12).

Sizing: FILL. The root takes `useFillStyle` (`src/style/sizing.ts:244-252`) and the Chat
root's flex style (`flexGrow 1`, `flexShrink 1`, `flexBasis "auto"`, `minHeight 0`), so it
fills a bounded parent and grows with its content in an unbounded one. No measure axis: a
panel's width comes from the layout (a `Row` span, a `Container` step, a `Drawer`).

Examples:

```tsx
// A finished document with Copy, Download and Close.
<Artifact
  title="Release notes"
  description="Updated 1 minute ago"
  copyValue={notes}
  actions={[{ icon: "download", label: "Download", onPress: () => saveNotes(notes) }]}
  onClose={() => { setOpen(false); opener.current?.focus(); }}
>
  <Typography body>{notes}</Typography>
</Artifact>
```

```tsx
// Streaming from an SDK tool part.
<Artifact
  title={part.input?.title ?? "Untitled"}
  description={part.state === "input-streaming" ? "Writing" : "Done"}
  streaming={part.state === "input-streaming"}
  copyValue={part.input?.content}
>
  <Typography body>{part.input?.content}</Typography>
</Artifact>
```

```tsx
// Code, edge to edge.
<Artifact title="ghost.ts" description="TypeScript" flush copyValue={source}>
  <CodeBlock attached language="ts" code={source} />
</Artifact>
```

## 5. Anatomy and look

Anatomy parts, in order: `Panel`, `Header`, `Title`, `Description`, `Actions`, `Close`,
`Content`. The `Actions` and `Close` parts measure the kit Buttons through `AnatomyPart`
with `part` (`src/style/anatomy.tsx:114`) taken before an `AnatomyScope` (`:99-102`), so the
Buttons' own parts do not register; the app's children inside `Content` register nothing.

Geometry follows the rendered reference measured in
`plans/ai-chat/briefs/shadcn/measured/artifact.md`. Canvas supplies the faces, inks and material.

| Part | Reference and Canvas geometry |
|---|---|
| Panel | 14 px corners, 1 px hairline, clipped column, height supplied by the app |
| Header | 12 px vertical and 16 px horizontal padding, 12 px gap, centered row and 1 px bottom border. Two 20 px lines give a 65 px header. |
| Title | 14/20 medium, single line |
| Description | 14/20 regular in the muted ink, single line |
| Actions | 4 px gap, 28 px square buttons, 16 px glyphs |
| Content | 16 px padding for prose, zero with `flush`, scrolls below the fixed header |

Skins: `webSkin` holds the metrics above; `iosSkin` and `androidSkin` alias it. Neither
platform ships an artifact panel, so under design-language rule 4 the native skin is the web
look in the platform's face (DECISIONS section 6). The entries inject the platform `Button`
and `Tooltip` as parts (`createArtifact(skin, { Button, Tooltip })`), so the actions keep
their native press and the three-up shows each platform truthfully; `Artifact` is
registered in both tables of `docs/src/core/platform-skins.ts`.

Solid and glass: the panel is a content pane (DECISIONS section 8): `GlassSurface` with
`layer="content"` and `static`, as Chat's framed thread is (`src/organisms/chat/chat.shared.tsx:530`).
In glass mode the material replaces the `card` fill and the resting border; the header's
hairline is an inner divider and stays `border`, which is already translucent. The header has a neutral inset fill. The ghost
Buttons paint no surface in either mode. In solid mode `GlassSurface` is the plain box and
the tree is the solid tree. Materials roles `["static", "inherited"]` (the FlowEditor row
precedent, `tools/materials/manifest.ts:92`).

Hand-off: the v4 hand-off does not draw an artifact panel (no slug in
`tools/v4/handoff/canvas-docs.js`). It is drawn from the hand-off vocabulary (the
playground card and the Card renderer) and filed as a repository component, which the
parity tooling treats as having no counterpart (`plans/ai-chat/briefs/kit-conventions.md`
section 10.5).

## 6. Behaviour

Rendering rules:

- Copy renders when `copyValue` is a string (an empty string renders it disabled). Press:
  `onCopy?.(copyValue, event)`, then `copy(copyValue, onCopy != null)` from `useCopy("Artifact")`.
  The Button's name and the tooltip read `copyLabel` at rest and the feedback word during
  the window.
- Each `actions` item renders a Button named by `label`, wrapped in a `Tooltip` with the same
  `label`, the glyph `<Icon {...{ [item.icon]: true }} />` as `iconLeft`, `disabled` when
  `item.disabled` or `streaming`.
- Close renders when `onClose` is given; it is never disabled by `streaming`.
- With no Copy, no actions and no Close, the header holds only the title group.

Streaming: `streaming` disables Copy and every action, and sets the body's busy state
(`accessibilityState={{ busy: true }}` and `aria-busy`). The body does not follow its end;
an app that wants the end in view while a document streams passes a `CodeBlock` with
phase 02's `follows` or scrolls its own content. Words go through `description`
(DECISIONS section 3.10: "Writing", then "Updated just now").

Keyboard map (web; Tab order follows the visual order):

- Tab and Shift+Tab: Copy, each action, Close, then the body when it overflows
  (`useScrollFocus` gives it a stop only then).
- Enter and Space: press the focused action.
- Arrow keys, Page Up and Page Down: scroll the focused body (the browser's own scrollport
  keys).
- Escape: hides an open tooltip (`useEscapeLayer` in the Tooltip).

Focus management: the focused body draws the inner ring (`frame.innerRing()`), as Chat's
thread does, because the panel clips an outside ring. Focus return on close is the app's: it
holds a ref to the opener and focuses it in `onClose`. Native focus (VoiceOver, TalkBack)
moves through the header controls and into the body content in reading order.

Roles, labels and live regions:

- Root: `role="region"`, named by `accessibilityLabel ?? title` through `GlassSurface`'s
  `role` and `accessibilityLabel`.
- Title: `role="heading"` (the AlertDialog precedent). The level is the platform's default;
  see section 12.
- Description: the live pair (`accessibilityLiveRegion="polite"` and `aria-live="polite"`)
  on a `View` that wraps the description's text, as Alert puts it on a view
  (`src/molecules/alert/alert.shared.tsx:299-300`); the view stays mounted while a
  description is set, so a change of words is a change inside the region.
  iOS has no live region, so `artifact.accessibility.ts` calls `AccessibilityInfo.announceForAccessibility(description)` on iOS when `streaming` changes and a
  description is set. The file joins `PLATFORM_MECHANISMS` in
  `test/design-rules-shells.test.ts:100-113`.
- Body: the `ScrollView` is named by `accessibilityLabel ?? title` (with the `aria-label`
  alias), as Chat's thread names its scroller (`src/organisms/chat/chat.shared.tsx:538-539`),
  so its keyboard stop is announced with a name.
- Actions: each Button named by its label; the Tooltip's bubble is a polite live text
  (`src/atoms/tooltip/tooltip.shared.tsx:278-279`).
- Copy result: spoken on iOS and Android by `useCopy`, carried on the web by the Button's
  changed name (phase 02).

Pointer versus touch: hover opens a tooltip on a pointer; touch never does (the Tooltip
skips touch pointers, `src/atoms/tooltip/tooltip.shared.tsx:224`), so on a phone the actions
rely on their glyphs and names. Press feedback is the kit Button's.

Phone presentation: the component does not switch on the viewport (CLAUDE.md viewport rule:
only shells and overlays do). The docs show the app composition: beside the chat in a
`Row stacks` on wide screens, and inside a `Drawer bottom` on a phone.

## 7. Motion

None. The panel has no entrance, loop or transition of its own; the app mounts and unmounts
it, and a `Drawer` around it brings its own motion. The Copy glyph swap is an instant state
change, as phase 02's chip is. Under Reduce Motion nothing changes. No tuning-harness
obligation.

## 8. Work breakdown

1. Size baseline (DECISIONS section 10). Run `bun run build` and `bun run check-size` before
   any change and note the three whole-kit gzip figures against `JS_MAX_GZIP`
   (`scripts/check-size.ts:153`).
2. Accessibility mechanism: create `src/organisms/artifact/artifact.accessibility.ts` with
   `announcesDescription`, and add its path to `PLATFORM_MECHANISMS` in
   `test/design-rules-shells.test.ts`.
3. Shell: create `artifact.shared.tsx` with `ArtifactAction`, `ArtifactProps`, the skin
   interface and `createArtifact(skin, parts: { Button, Tooltip })`: the `GlassSurface`
   root (FILL, flex style, region), the header with the title group and the action row, the
   `ScrollView` body with `useScrollFocus("vertical")`, `useFocusFrame`, `nestedScrollEnabled`
   and the busy state, `useCopy` imported by path from `../../style/clipboard.js`, and the
   anatomy parts. Default words in one `ARTIFACT_WORDS` constant (`copy: "Copy"`,
   `close: "Close"`).
4. Styles: create `artifact.styles.ts` with `webSkin`, and `iosSkin = webSkin`,
   `androidSkin = webSkin`.
5. Entries: `artifact.tsx` (web `Button` and `Tooltip`), `artifact.ios.tsx` and
   `artifact.android.tsx` importing `../../atoms/button/button.ios.js`,
   `../../atoms/tooltip/tooltip.ios.js` and their Android twins; each re-exports
   `ArtifactProps` and `ArtifactAction`; JSDoc summary on the web export.
6. Barrel: `src/organisms/index.ts` adds `export * from "./artifact/artifact.js";`.
7. Docs page source: `src/organisms/artifact/artifact.md`. Usage: a finished document
   (Typography body text long enough to overflow, so the body is a keyboard stop) with
   `copyValue`, a Download action and `onClose`, bounded by `style={{ height: 320 }}` as
   Chat's page does (`src/organisms/chat/chat.md:80`). Variants:
   Streaming (`streaming`, description "Writing", and a `copyValue` so the disabled Copy
   shows), Code (`flush` with a `CodeBlock
   attached`), Actions (Download and Share with `share2`), Without close, Beside a chat (a
   `Row stacks` with two `Column` children, `span={7}` holding a `Chat` and `span={5}`
   holding an `Artifact`, both `style={{ height: 320 }}`; `span` is a layout child's prop,
   `src/atoms/layout/layout.shared.tsx:186`). Do and Don't: pass
   `streaming` so Copy waits for the whole file, versus leaving actions live while writing;
   return focus to the opener on close, versus dropping focus to the page.
   The "Beside a chat" example writes two messages, so add `"artifact/example-5"` to the list
   at `test/native-roles.test.ts:71` (Usage is 0, Streaming 1, Code 2, Actions 3, Without
   close 4, Beside a chat 5), as phase 08 does for its own example
   (`plans/ai-chat/phases/08-chat.md:549`). The `Chat` takes a `Stateful` draft for `value`
   and `onChangeText` and a no-op `onSend`.
8. Docs registration: `ENTRIES` row `{ slug: "artifact", name: "Artifact", category:
   "Organisms" }` in `docs/src/core/data/components.ts`, directly after the
   `generated-image` row and before `flow-editor` (`:11`); under Surfaces & data in
   `docs/src/data/nav.config.json`,
   `{ "slug": "artifact", "label": "Artifact", "icon": "panel-right" }` directly after the
   `generated-image` entry and before `board`;
   `Artifact` added to the kit import of `docs/src/core/live-scope.ts` and to `LIVE_SCOPE`
   (`:159`).
9. Three-up: import `Artifact` from `artifact.ios.js` and `artifact.android.js` in
   `docs/src/core/platform-skins.ts` and add it to the `ios` (`:132`) and `android`
   (`:152`) tables; run `bun run --cwd docs check:skins`.
10. Repository filing in `tools/v4/repository-components.ts`: in `REPOSITORY_COMPONENTS`,
   directly after the `generated-image` entry and before `flow-editor` (`:42-50`):
   `artifact: { section: "Surfaces & data", after: "generated-image", props:
   "ArtifactProps", tier: "organism", spec: { k: "title=Release notes;description=Updated 1
   minute ago;streaming?;flush?", an: ["Panel", "Header", "Title", "Description",
   "Actions", "Close", "Content"], kb: "artifact", w: "fill" } }`. In
   `REPOSITORY_KEYBOARD`, after the `sandbox-run` row and before the `flow-editor` row
   (`:53-55`; `generated-image` adds no row): `artifact: [["Tab ·
   Shift+Tab", "Moves between Copy, each action, Close and the scrolling content"],
   ["Enter · Space", "Presses the focused action"], ["Arrow keys", "Scroll the focused
   content"], ["Escape", "Hides the open tooltip"]]`. In `REPOSITORY_CARDS`, on
   `c-agent-output`, append `"artifact"` to `links` and `"Artifact"` to `groupNames`; the
   scene in `docs/src/sections/data.tsx` stays as it is (a second panel in the card's one
   scene would not fit in a line or two). Then `bun run v4:specs` and
   `bun tools/v4/derive-showcase.ts`.
11. Public API: `tools/api/manifest.ts` entries for `Artifact` (component), `ArtifactProps`
    and `ArtifactAction` (types), beside the Chat entries (`:31-35`); `bun run check:api
    --write-snapshot`, then `bun run check:api`.
12. Materials: `tools/materials/manifest.ts` entry in the form of the FlowEditor row
    (`tools/materials/manifest.ts:92`): `{"name": "Artifact", "tier": "organisms",
    "family": "artifact", "docsRoute": "components/artifact", "roles": ["static",
    "inherited"], "target": "G static content panel; header Buttons and Tooltips own their
    treatment; app content inherits", "unpaintedVariants": "The header paints no fill; the
    ghost actions stay unfilled; the body and the app's content inherit the panel.",
    "verification": ["solid-appearance", "glass-appearance", "mode-switch",
    "accessibility-fallback", "runtime-capability", "semantic-state",
    "inherited-composition"]}`; `bun run check:materials`.
13. Interactions: add `"artifact"` to `inventory` in `tools/interactions/registry.ts`
    (`:5`) with three evidence rows in the form of `tools/interactions/registry.ts:17`
    (`layer: "unit-web"`, `file: "test/artifact.test.tsx"`), whose `test` values are the
    literal titles of section 10: `artifact-copy` "shows Copied for two seconds after a
    copy", `artifact-streaming` "disables Copy and every action while streaming, and keeps
    Close enabled", `artifact-close` "shows Close only with onClose, named by closeLabel".
    State recipe in `e2e/support/state-recipes.ts`, in the form of the chat entry (`:2433`):
    `focus` on the Usage example's body (`"default"`, a keyboard stop while its text
    overflows, the tab stop `useScrollFocus` gives), and `disabled` on the Streaming
    example's Copy Button (`"streaming"`; the shell hands `disabled` to an injected Button,
    a disabled-state signal per `tools/audit/interaction-signals.ts:36-46`, so the entry
    cannot be `static`). No hover or pressed recipe: the Buttons' press and the Tooltip's
    hover belong to those kit components, and a recipe on another kit component's control
    answers nothing (`tools/audit/state-recipes.test.ts:383`), while a hover recipe with no
    hover signal in this source fails `tools/audit/state-recipes.test.ts:140`. The shell
    reads no `useHover`.
14. Audit plan: `tools/audit/plan-specifics.ts` row beside chat (`:259`): slug `artifact`,
    families `["data-display"]`, native "DF / DF (neither platform ships an artifact panel;
    the platform Button and Tooltip parts stay)", specifics: actions disabled while
    streaming and Close never; Copy feedback for two seconds through the shared hook; the
    body scrolls only in a bounded panel and is a tab stop only while it overflows; region
    named by the title, title a heading.
15. Shape roles: add `"organisms/artifact": ["card"]` to `COMPONENT_ROLES` in
    `tools/tokens/shape-roles.ts` (`:360`), then `bun run designmd:gen`. No text is under 12 px
    (the description is 12/16), so `tools/tokens/type-roles.ts` takes no entry. Axes: none;
    `streaming` and `flush` are orthogonal booleans with no first-match resolver, so
    `tools/axes/registry.ts` gains no subject.
16. Platform references: a `PLATFORM-REFERENCES.md` row in the form of the chat row
    (`PLATFORM-REFERENCES.md:119`): `| artifact | Shared | Built | (none: iOS has no
    artifact panel; the HIG defines no titled pane of actions over a scrolling document) |
    (none: Material 3 has no artifact or document panel component) | [artifact (Web)](https://www.shadcn.io/ui/artifact)
    (shadcn.io Artifact: a panel with a title, a status line and icon actions over a body
    that scrolls on its own) |`. Treatment stays Shared with the injected parts.
17. Tests: section 10.
18. Generated references: `bun run docs:gen`, `bun run agent-docs:gen`.
19. Size. Build and measure again; report the delta of the three whole-kit figures. Raise
    `JS_MAX_GZIP` in the same commit, in the file's before-and-after comment form, only if the
    kit crosses it. `NAMED_IMPORT_BUDGETS` gains no entry.
20. Changeset `.changeset/artifact.md`, `minor`: "Add Artifact, a new public organism: a
    panel for something a model made, with a title, a status line, Copy and app actions,
    Close, and a body that scrolls on its own; actions wait while the content streams.
    Minor justification: a new public component (Artifact) with its types (ArtifactProps,
    ArtifactAction)."
21. Verify with section 10, and end the report with the Preview block for
    `components/artifact`.

## 9. Chat integration

An artifact usually lives beside the thread, not in it: the app lays out `Chat` and
`Artifact` in a `Row stacks` on wide screens and puts the Artifact in a `Drawer bottom` on a
phone, driven by the `writeDocument` tool part. Where the app wants the document inline in a
turn, it passes it through phase 08's row `body` slot:

```tsx
{ id: part.toolCallId, role: "assistant", content: "", body: (
  <Artifact
    title={part.input?.title ?? "Untitled"}
    description={part.state === "input-streaming" ? "Writing" : "Ready"}
    streaming={part.state === "input-streaming"}
    copyValue={part.input?.content}
  >
    <Typography body>{part.input?.content}</Typography>
  </Artifact>
) }
```

Nothing in Chat changes in this phase.

## 10. Tests and verification

`test/artifact.test.tsx`:

- "renders the title as a heading and names the region by it", and `accessibilityLabel`
  overrides the region name.
- "shows Copy only with copyValue and reports the text to onCopy".
- "shows Copied for two seconds after a copy": the Button's name and the tooltip label
  change and return after `COPY_FEEDBACK_MS` (fake timers).
- "renders actions in order after Copy and before Close", each named by its label, and
  `onPress` fires with the event.
- "disables Copy and every action while streaming, and keeps Close enabled".
- "marks the body busy while streaming".
- "shows Close only with onClose, named by closeLabel".
- "drops the body padding when flush".
- "marks the description as a polite live region".
- "announces the description on iOS when streaming changes", with the mechanism mocked to
  iOS.
- "gives the body a tab stop only while it overflows" (layout and content-size events), and
  the body is named by the title.
- "renders the same tree in solid and glass apart from the pane".

Registry tests: a row in `test/skins-smoke.test.tsx` with `title`, `copyValue`, one action
and `onClose` (beside FlowEditor, `:262`); an anatomy case in
`test/anatomy-parts-data.test.tsx` rendering `title`, `description`, `copyValue` and
`onClose`, expecting the seven parts sorted: `["Actions", "Close", "Content", "Description",
"Header", "Panel", "Title"]`. Edited: `test/native-roles.test.ts` (line 71) gains
`"artifact/example-5"` (section 8, step 7).

Focused commands:

```bash
bun test ./test/artifact.test.tsx ./test/skins-smoke.test.tsx ./test/anatomy-parts-data.test.tsx
bun test ./test/design-rules-shells.test.ts ./test/design-rules-source.test.ts ./test/design-rules-shape.test.ts ./test/touch-target-coverage.test.ts ./test/platform-references.test.ts ./test/native-roles.test.ts
bun test ./tools/audit/state-recipes.test.ts ./tools/audit/checklists.test.ts ./tools/docgen/doc-structure.test.ts
bun test ./test/docs-showcase.test.ts ./test/detail-specs.test.ts ./test/detail-presentation.test.ts ./test/docs-library.test.ts ./test/docs-rooms.test.ts ./test/docs-navigation.test.ts ./test/docs-platform-content.test.ts
bun run check:api && bun run check:materials && bun run check:interactions && bun run v4:specs:check && bun run check:docs-components
bun run typecheck && bun run --cwd docs typecheck
bun run --cwd docs check:nav && bun run --cwd docs check:skins
```

Visual matrix: web, iOS and Android; light and dark; solid and glass; phone and desktop
widths. Check the two-line header's 65 px bar and its hairline, title and description truncation at
a narrow width, the 28 px actions and their tooltips on web hover and keyboard focus, the
inner focus ring on the body, the flush Code variant's edges, and the Beside a chat variant
stacking. Open `components/artifact` and the Agent output card on the Data page.

## 11. Acceptance criteria

- [ ] `Artifact`, `ArtifactProps` and `ArtifactAction` are exported from all three entries
      and the package root.
- [ ] One component with props; no part components are exported.
- [ ] `streaming` disables Copy and every action, sets the body busy, and leaves Close
      enabled.
- [ ] Copy shows only with `copyValue`, calls `onCopy` first, and shows the shared feedback
      for `COPY_FEEDBACK_MS` in its glyph, tooltip and name.
- [ ] Close shows only with `onClose`; its name is `closeLabel`.
- [ ] The root is a region named by the title; the title is a heading; the description is a
      polite live pair and is announced on iOS when streaming changes.
- [ ] The body scrolls inside a bounded panel, has a tab stop only while it overflows, and
      draws the inner focus ring.
- [ ] `flush` removes the body padding.
- [ ] Platform `Button` and `Tooltip` are injected; no `Platform.OS` in the shell; the
      mechanism file is listed; `Artifact` is in both three-up tables.
- [ ] Content-layer `GlassSurface` in glass; plain box in solid; no hand-painted glass.
- [ ] Docs page, nav entry, live scope, repository spec and keyboard row, and the
      `c-agent-output` link and group name are in place, and the generators were run.
- [ ] API manifest, materials, interactions inventory and evidence, state recipe, plan row,
      shape role, platform reference row, skins smoke row and anatomy case are added.
- [ ] The three whole-kit gzip figures are measured before and after and stay under
      `JS_MAX_GZIP`, or the ceiling is raised in the same commit; `NAMED_IMPORT_BUDGETS` is
      unchanged.
- [ ] Changeset `minor` names only `@nannier/canvas`.
- [ ] The report ends with the Preview block for `components/artifact`.

## 12. Risks and open questions

- **No `selected` on `ArtifactAction`.** DECISIONS section 3.12 lists `selected?` in the
  action shape. The shadcn Artifact has no toggle action, and the kit `Button` reports
  `selected` as a selection state with no `aria-pressed` (`src/atoms/button/button.shared.tsx:342-349`),
  which is the wrong meaning for a toggle. Decision: leave it out; a later need adds it
  together with a pressed state on `Button`.
- **Fixed header order.** shadcn lets the app arrange the header. Decision: fix the order
  (title group, Copy, actions, Close), the only arrangement the page shows; a different
  header is a different component.
- **Heading level.** The title is a heading at the platform's default level. Decision: no
  level prop now; a page with several panels can wrap them under its own heading. Add a
  level only when a consumer needs it, as `Typography`'s `level` does.
- **Double edges with a CodeBlock.** A `CodeBlock attached` inside a `flush` Artifact
  squares its top but keeps its own sides and bottom hairline inside the panel's.
  Decision: check it in the visual pass; if the double edge shows, the fix is a `flush`
  modifier on `CodeBlock` in its own patch, the name phase 33 gives it (section 12, item 7).
  It is not in this plan, and this phase does not reach into `CodeBlock`.
- **Unbounded height on native.** In an unbounded parent the `ScrollView` grows with its
  content on the web; native behaviour depends on Yoga measuring the scroll content.
  Decision: copy Chat's thread styles, which already live with the same contract
  (`src/organisms/chat/chat.shared.tsx:147`), and check both cases on iOS and Android.
- **Tooltips absent on touch.** The actions are icon-only, and touch never shows a tooltip.
  Decision: accept it; each action is named for assistive technology, and the glyphs are the
  common ones (copy, download, close).
- **Two live voices.** The description's live region and a Tooltip bubble's polite text may
  both speak on focus. Decision: keep both, since the tooltip speaks only on keyboard focus
  and hover; check with a desktop screen reader.
- **No resizable split.** The kit has no split view. Decision: the docs show the `Row
  stacks` layout; a resizable split is a separate kit component if an app asks for one.
- **Depends on phase 02.** `useCopy` does not exist until phase 02 lands. No local copy
  implementation is written here (DECISIONS section 5).
- **Always on, with no way off.** The region role, the heading role on the title, the
  description's live pair and the header hairline. Decision: keep them; they are what make
  the panel usable beside a chat, and shadcn leaves them to every app to remember.
- **Unsourced metrics.** The header's 8 gap between the title group and the actions, and the
  title's 20 and the description's 16 line heights, have no hand-off source (the playground
  bar spaces its label and button apart and states no line height). Decision: keep them as
  the starting values and settle them in the visual pass against the playground card; no
  other value is invented.
- **Not verified.** shadcn's exact border and padding (the page does not give them); Yoga's
  sizing of the body `ScrollView` in an unbounded native parent; how a desktop screen reader
  speaks the Copy name change on the web; whether TalkBack speaks the description's live
  region inside a `region` root; how `Row stacks` with `span` children behaves around a
  `Chat` at the stack breakpoint in the docs stage.
