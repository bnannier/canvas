# Phase 40: Web Preview → WebPreview

> The owner selected the open-in-browser fallback on web on 2026-12-06. Show the framed URL and accessible open action. This resolves the iframe decision below.

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/web-preview |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/web-preview.md` |
| Kind | New kit component |
| Canvas exports | `WebPreview`; types `WebPreviewProps`, `WebPreviewLog`, `WebPreviewAction`. Kit-internal, not public: `WebFrame` (`src/style/web-frame/`), the web view capability |
| Tier and directory | organism, `src/organisms/web-preview/` |
| Docs page | `components/web-preview`, new |
| Depends on | none |
| Unblocks | 41 (composes `WebPreview` as its preview pane and uses its console capture) |
| Size | L: a browser bar, a history and address module, a console, a page surface behind an optional peer on two platforms, a complete fallback, and an owner-gated web step; plus the full docs and registry filing of a new organism |
| New capability needed | iOS and Android: `react-native-webview` as an optional peer behind a guarded require (DECISIONS section 12, item 3). Web: the complete fallback by default; one kit-internal web-frame primitive only if the owner authorizes it (DECISIONS section 12, item 2), written here as the separate step B |

## 1. What the shadcn component does

A small browser inside the app for a page an agent built: back, forward and reload buttons, an
address field, the page itself in a sandboxed frame, and a console that folds open to list the
page's log lines. It sits beside a chat so a reader can click through generated HTML or a dev
server and read its errors.

**Parts.**

- **Root.** A column that owns the address and a navigation history. The toolbar and the console
  keep their own height and the frame takes what is left, so the root needs a height from the app.
  The app may hold the address (`url` with `onUrlChange`) or leave it to the component
  (`defaultUrl`).
- **Navigation.** The toolbar row.
- **Navigation button.** A toolbar button with a tooltip that is also its name. Given an action
  (back, forward or reload) it binds to the history: back and forward disable themselves at either
  end, reload loads the open page again. Without an action it only runs its press handler; the
  demos use that for "open in new tab" and "maximize".
- **Address field.** A text input named "Address", always left to right, that holds a draft while
  the reader types.
- **Body.** The frame, titled "Preview" unless the app names the page. It can take its own address,
  or an HTML document to render in place of an address, a loading overlay that covers the frame
  for as long as the app passes it, and custom sandbox flags.
- **Console.** A disclosure whose toggle shows the label and a count ("Console 3") over a list of
  log lines, oldest first. Each line has a level (log, warn, error), a message and a time. It
  starts closed, can be controlled, and can be disabled.

**States, and who owns each.**

| State | Owner |
|---|---|
| The open address and the history (a list with a current index) | the component, or the app for the address when controlled |
| The address draft while typing | the component |
| Back and forward enabled or not | derived from the history |
| Page source: an address or an HTML document | the app |
| Loading overlay | the app |
| Console open or closed | the component, or the app when controlled |
| Log lines | the app |

**Rules.**

- An address set from outside counts as a visit that Back returns from.
- The history records only what the preview itself opened: typed addresses and addresses set
  through `url`. Navigation inside the frame is not recorded and cannot be read across origins; a
  page that wants it recorded posts its address to the parent and the app sets `url`.
- `onUrlChange` fires on every navigation the reader makes, back and forward included.
- Enter in the field opens the typed address, or reloads when it is unchanged. Escape puts the open
  address back over the typed text.
- A scheme is added as a browser would: a bare host gets `https://`; `localhost:port` or an IP
  address gets `http://`; a path starting with `/` goes to the frame unchanged, where it resolves
  against the host app's origin.
- An HTML document is sandboxed with an opaque origin: it cannot read the host's cookies or
  storage. The default sandbox allows scripts, forms and popups; a page loaded by address keeps
  its own origin.
- Log lines come from the app: for HTML it controls, the app injects a script that posts console
  calls and uncaught errors to the parent; for a dev server, the app streams the server's logs.
- A site that forbids framing renders blank, so the demos keep an open-in-new-tab button.
- Times are drawn as hh:mm:ss on a 24-hour clock in every locale.
- Warnings and errors are marked in words as well as by icon and colour. Lines sit in a log region.
- Tab order: toolbar buttons, the address field, the page, the console toggle.
- With an AI tool call, the app shows the loading overlay while the tool's input streams and passes
  the tool's HTML output as the document once it is available.

**Unverified** (from the facts file): the Body's `title` and `sandbox` props appear in prose and
not in the props table; the exact type of a log's timestamp; the maximize and open-in-new-tab
buttons are demo wiring only; the install command.

## 2. What Canvas has today

**No page surface.** Nothing in the kit renders a web page, on any platform, and
`react-native-webview` is installed nowhere in this repository: it is absent from the peers
(`package.json:141-151`), from `node_modules`, and from the docs app's dependencies, which do
install the kit's other native optional peers (`docs/package.json:9`, `:11`, `:14`, `:20`, `:25`:
`expo-blur`, `expo-clipboard`, `expo-glass-effect`, `expo-video`, `react-native-qrcode-svg`).

**How an optional peer is carried today.**

- The require sits directly inside a `try` with a `catch`, at module scope:
  `src/atoms/qrcode/qrcode.shared.tsx:13-22`, `src/atoms/video/video.shared.tsx:18-31`. The reason
  is written at `src/style/glass-surface/material-runtime.ts:14-34` (Metro's first-block rule), and
  `scripts/verify-package.ts:90-99` fails a build whose optional-peer require has any other shape.
  `verify-package` reads the optional peers from `peerDependenciesMeta`
  (`scripts/verify-package.ts:52-53`), so a new peer is checked as soon as it is listed.
- A missing peer keeps the component's frame and warns once in development:
  `src/atoms/video/video.shared.tsx:378-384` keeps the labelled frame at its aspect ratio,
  `src/atoms/qrcode/qrcode.shared.tsx:147-156` does the same for a code. `devWarn` is the call
  (`src/style/dev-warn.ts:37`).
- A peer the tests must load is stubbed in the preload: `tools/rnw-preload.ts:29` begins the
  scriptable `expo-video` fake, `:23-24` are the empty stubs.
- A platform's own machinery behind one API is a `src/style` module with `.ios` and `.android`
  forks whose base file is the web runtime and the fallback
  (`src/style/glass-surface/material-runtime.ts:49-52`). The native build must not request such a
  module with an explicit extension (`scripts/verify-package.ts:89`). An entry that imports such a
  module by its base path is read as an unknown look by the divergence reader
  (`tools/skins/divergence.ts:427`), so only a shell imports one, as phase 38's shell imports its
  `CodeInput`.

**Parts the component can compose.**

- `Button` with `ghost` and the 28 px `compactIcon` box (`src/atoms/button/button.shared.tsx:126`,
  `:132-133`), named through `accessibilityLabel` (`:41`); an `external` link button already calls
  `Linking.openURL` (`:331`).
- `Input`: `value`, `onChangeText` (`src/atoms/input/input.shared.tsx:158-160`), `compact`
  (`:217`), a leading glyph through `leadingIcon` with `icon` (`:236`, `:240`), `accessibilityLabel` for a field with no visible label
  (`:273`), an `error` state, and the forwarded behaviours `onSubmitEditing`, `onKeyPress`,
  `onBlur`, `keyboardType`, `inputMode`, `autoCapitalize`, `autoCorrect`, `returnKeyType`
  (`:137-154`). It has no prop that pins its text left to right.
- `Tooltip`: `label` over a `children` trigger (`src/atoms/tooltip/tooltip.shared.tsx:59`, `:61`).
- `EmptyState`: `icon`, `title`, `description`, `actionLabel`, `onAction`, `compact`
  (`src/molecules/empty-state/empty-state.shared.tsx:48-64`). Its `icon` is an `<Icon />` element
  or an emoji string, not a glyph name (`:42-48`), so a glyph arrives as `<Icon globe />`.
- `Spinner`, and `Icon`, whose glyph is a boolean prop or `{...{ [name]: true }}` for a name held
  as data (`src/atoms/icon/icon.shared.tsx:117-118`).
- `Collapsible` exists but is an inset-grouped card on iOS by default
  (`src/molecules/collapsible/collapsible.shared.tsx:140-156`), which does not fit a console foot
  inside a frame.
- Precedents for height: `Video` takes `aspectRatio` (`src/atoms/video/video.shared.tsx:90`) and
  `Card` takes `grow` (`src/molecules/card/card.shared.tsx:187`).
- The glyphs exist: `arrowLeft`, `arrowRight`, `refreshCw`, `globe`, `externalLink`,
  `chevronDown`, `alertTriangle`, `circleAlert`, `trash2` (`src/atoms/icon/icon.glyphs.ts:75`,
  `:79`, `:1487`, `:882`, `:679`, `:362`, `:36`, `:383`, `:1878`).

**Docs and registries.** Each is cited at its step in section 8.

## 3. Conversion decisions

**Kind: new kit component.** The kit must own the mechanism (DECISIONS section 10): a browser bar
without a page is not the component.

**Fallback first.** The complete fallback is a working browser bar over a notice. It is what the
web draws by default and what iOS and Android draw without the peer:

- The frame, the toolbar, the address field, the history and the console are all live. Typing an
  address and pressing Enter commits it, `onUrlChange` fires, Back and Forward move through the
  history. Reload is disabled: there is nothing to load.
- The page area keeps its footprint (the same ratio, or the same grown height) on the sunken fill
  and centres the `EmptyState` part, `compact`: `icon={<Icon globe />}`, the title "Preview unavailable"
  (`unavailableLabel`), and the open address as its description.
- When the open address is `http` or `https`, the notice carries the action "Open in browser"
  (`openLabel`), which calls `Linking.openURL(address)`. An HTML document with no address has no
  action.
- `streaming` still covers the page area. The console draws the app's `logs`; nothing is captured.
- An app that has its own surface passes it as `children`, which replaces the notice (a screenshot
  `Image`, the app's own web view).
- iOS and Android warn once in development that the peer is missing. The web does not warn: the
  fallback is the web's expected state on the default path.

**Two paths, one shell.** The shell renders a page surface when the platform has one and the
fallback when it has none. The shell (not the entries) imports `WebFrame` from the kit-internal
`src/style/web-frame/web-frame.js` by its base path, which Metro resolves per platform: the base
file exports `null` (step A) or the authorized web frame (step B); the `.ios` and `.android` forks
export the peer-backed frame or `null`. This is phase 38's `CodeInput` layout: an entry that
imported the module by its base path would be read as an unknown look (section 2), and one that
imported a fork by its platform path would pull the peer into the web docs bundle. The docs'
three-up therefore draws the web build's page area in all three columns. `WebPreviewParts` takes
an optional `Frame` that the entries never pass and the tests use to drive the live path
(`parts.Frame === undefined ? WebFrame : parts.Frame`). No `Platform` check anywhere.

**Console contract.** Messages travel from the page to the host as JSON text of one shape on every
path: `{ "token": string, "level": "log" | "warn" | "error", "message": string }`.

- The kit's bridge script wraps `console.log`, `info`, `debug` (level `log`), `warn` and `error`,
  and listens for uncaught errors and unhandled rejections (level `error`, the error's name and
  message). String arguments pass as they are; anything else is `JSON.stringify`'d, or `String()`
  where that throws; arguments are joined by a space and cut at 2,000 characters. The originals
  still run.
- `token` is a random string minted per mount. The host drops a message whose token differs, so a
  page cannot forge a line for another preview, and the app's own messages to the page are never
  mistaken for console lines.
- iOS and Android: the script is injected before the page's own scripts on every page, address or
  document, and posts through the web view's message channel.
- Web, step B: the script is inlined at the top of an `html` document and posts to the parent
  window; the host accepts a message only when its source is the frame's own window. A page loaded
  by address is cross-origin and cannot be instrumented, so it captures nothing.
- The fallback captures nothing.
- Every captured line calls `onLog`. When `logs` is not passed the component keeps its own list,
  capped at `CONSOLE_LIMIT = 200` lines (oldest dropped) and emptied on reload, on a new address or
  document, and on Clear. When `logs` is passed the console draws exactly that list.

**Security.**

| Rule | iOS and Android (peer) | Web, step B |
|---|---|---|
| Top-level navigation is `http` or `https` only; every other scheme is refused and reported through `onBlocked` | the frame's request gate asks `allows(url)` | not enforceable inside a cross-origin frame; the gate applies to what the bar opens |
| `origins`, when given, limits navigation to those origins | the same gate | applies to what the bar opens |
| An `html` document has an opaque origin | loaded with an `about:blank` base | sandboxed without same-origin |
| The page cannot read the app's cookies or storage | no shared cookies, no file access | the sandbox |
| Scripts, forms and popups allowed by default; `scriptless` turns scripts off | script execution off | the scripts flag left out |
| A page on the host's own origin cannot lift its sandbox | not applicable | same-origin is withheld when the address shares the host's origin |
| New windows | opened in place, never a second web view | popups allowed, as the source |
| Address typed into the bar | `normalizeAddress`, then `allows`; a refused address stays in the field, which shows its error state | the same |

**Mapping.**

| shadcn | Canvas | Note |
|---|---|---|
| `WebPreview` root | `WebPreview` | one component; the parts are props |
| `url`, `defaultUrl`, `onUrlChange` | the same three names | `onUrlChange` fires on commit, Back and Forward |
| `className` (every part) | dropped | no class hook |
| Height class on the root (`h-96`) | `aspectRatio` (default 16 / 10) or `grow` | Video's and Card's names |
| `WebPreviewNavigation` | the toolbar; `headerless` removes it | |
| `WebPreviewNavigationButton` with `action` | the three built-in buttons | back, forward, reload |
| Button without `action` | `actions`, an array of `WebPreviewAction` | drawn after the address |
| `tooltip` | each button's label prop (`backLabel` and the rest), also its `Tooltip` | |
| `focusableWhenDisabled`, `nativeButton`, `render` | dropped | Base UI concerns |
| `WebPreviewUrl` | the `Input` part | named by `addressLabel` |
| Url `value`, `defaultValue`, `onValueChange` | dropped | the draft is the component's; the committed address is `url` |
| Always left to right | not met in this phase | Input has no such prop; section 12, item 6 |
| `WebPreviewBody` | the page area | |
| Body `src` | dropped | one address: `url` |
| Body `srcDoc` | `html` | wins over `url` for what is drawn |
| Body `loading` (a node) | `streaming` (a boolean) | the overlay and its `Spinner` are the kit's; the family's word for content still arriving (DECISIONS section 3.3), never `loading` |
| Body `title` | `accessibilityLabel`, default "Preview" | the name of one element (DECISIONS section 3.5) |
| Body `sandbox` (a flag string) | `scriptless`, `origins` | a flag string is a browser detail; the policy is the table above |
| `WebPreviewConsole` | `console`, with `consoleOpen`, `defaultConsoleOpen`, `onConsoleOpenChange` | drawn here, not through Collapsible |
| Console `disabled` | dropped | no demo disables it; the whole preview has no disabled state |
| Console `logs` | `logs` | plus built-in capture when `logs` is omitted |
| `WebPreviewLog.level` | `warning`, `error` booleans on the item | no level is a plain line |
| `WebPreviewLog.message`, `timestamp` | `message`, `timestamp` | the same names; a `Date` or epoch milliseconds |
| `data-level`, `data-slot` | dropped | DOM hooks |
| Count in the toggle | drawn after the label, and in the toggle's name | |
| History of typed and `url`-set addresses | `web-preview.logic.ts` history | iOS and Android also record navigation inside the page |
| Enter opens or reloads; Escape restores | `onSubmitEditing`; `onKeyPress` (web) and blur | |
| Scheme inference | `normalizeAddress` | a leading `/` is kept and not loaded |
| Loading overlay | `streaming`, or the frame's own load | |
| AI tool states | app mapping | `streaming` while input streams, `html` when output arrives |
| hh:mm:ss, 24-hour | `clock(timestamp)` | |
| Open in new tab | `openInBrowser`, and the fallback's action | `Linking.openURL` |
| Maximize | an entry in `actions` | the app owns what maximize means |
| iframe, sandbox flags, srcDoc | the kit-internal `WebFrame` | peer on native; step B on the web |
| Same-origin policy, X-Frame-Options, frame-ancestors | not applicable on native; on the web step B a refused page is blank | `openInBrowser` is the way out |
| `window.postMessage` for logs | the console contract | |
| `postMessage` for navigation | dropped | native reads navigation; on the web the app sets `url` |
| Hover and focus tooltips | the `Tooltip` part | |
| Flex column with the frame filling the rest | `grow` | |
| (not in the source) | `flush` | Card's and Chat's word (`src/molecules/card/card.shared.tsx:167`, `src/organisms/chat/chat.shared.tsx:138`); phases 35 and 41 embed the preview in their own frames |
| Composed from Button, Tooltip, Input, Spinner | parts | |
| Composed from Collapsible | dropped | the console toggle is drawn in the shell |
| Artifact (companion) | none here | phase 35 takes a `WebPreview` as its `children` |
| Base UI, lucide, AI SDK | dropped | kit parts, kit glyphs, app code |

## 4. Canvas API

```ts
import type { ReactNode } from "react";
import type { GestureResponderEvent } from "react-native";
import type { IconName } from "../../atoms/icon/icon.js";
import type { LayoutStyle } from "../../style/index.js";

/** One console line. */
export interface WebPreviewLog {
  /** A stable key. Defaults to the line's index. */
  id?: string | number;
  /** The line's text. */
  message: string;
  /** When it was logged: a Date or epoch milliseconds. Drawn as hh:mm:ss on a 24-hour clock. */
  timestamp?: Date | number;
  // Level (pick one; none is a plain line). Precedence: error, then warning.
  /** An error: the error ink and glyph, and "Error" in the line's name. */
  error?: boolean;
  /** A warning: the warning ink and glyph, and "Warning" in the line's name. */
  warning?: boolean;
}

/** One extra toolbar button, drawn after the address field. */
export interface WebPreviewAction {
  /** The glyph. */
  icon: IconName;
  /** The button's name and tooltip. */
  label: string;
  /** Called when the button is pressed. */
  onPress?: (event: GestureResponderEvent) => void;
  /** Takes the button out of use. */
  disabled?: boolean;
  /** Draws the button as on (a maximize toggle). */
  selected?: boolean;
}

export interface WebPreviewProps {
  // Address.
  /** The open address. Omit for uncontrolled use. A new value is a visit Back returns from. */
  url?: string;
  /** The address the preview starts on, uncontrolled. */
  defaultUrl?: string;
  /** Called with the address after every navigation: a typed address, Back, Forward. */
  onUrlChange?: (url: string) => void;

  // Content.
  /** An HTML document to draw in place of loading the address. It runs in an opaque origin. */
  html?: string;
  /** The page's name for assistive technology. Default "Preview". */
  accessibilityLabel?: string;
  /** The app's own page surface (a screenshot, its own web view), in place of the kit's. */
  children?: ReactNode;
  /**
   * The page is still arriving (a tool call writing the document): covers the page area with
   * the spinner and reports it busy.
   */
  streaming?: boolean;

  // Height (default is the ratio).
  /** Width over height of the page area. Default 16 / 10. */
  aspectRatio?: number;
  /** Takes the height its parent gives it (a pane of a split, a Dialog body); wins over `aspectRatio`. */
  grow?: boolean;

  // Chrome.
  /** Removes the toolbar. */
  headerless?: boolean;
  /**
   * Drops the frame's border, corner and pane so the preview runs edge to edge inside a parent
   * surface that already draws them (an Artifact body or a parent panel).
   */
  flush?: boolean;
  /** Draws an "Open in browser" button at the end of the toolbar while the address is http or https. */
  openInBrowser?: boolean;
  /** Extra toolbar buttons, drawn after the address field. */
  actions?: ReadonlyArray<WebPreviewAction>;
  /** Called when the reader reloads the page. */
  onReload?: () => void;

  // Policy.
  /** Runs no scripts in the page. */
  scriptless?: boolean;
  /** The only origins the page may be on ("https://example.com"). Omit to allow any http or https origin. */
  origins?: ReadonlyArray<string>;
  /** Called with an address the policy refused. */
  onBlocked?: (url: string) => void;

  // Console.
  /** Draws the console under the page. */
  console?: boolean;
  /** Whether the console is open. Omit for uncontrolled use. */
  consoleOpen?: boolean;
  /** Whether the console starts open, uncontrolled. Default false. */
  defaultConsoleOpen?: boolean;
  /** Called with the new open state when the toggle is pressed, in both modes. */
  onConsoleOpenChange?: (open: boolean) => void;
  /** The lines to draw, oldest first. Omit to let the preview keep the lines it captures. */
  logs?: ReadonlyArray<WebPreviewLog>;
  /** Called with each line the preview captures from the page. */
  onLog?: (log: WebPreviewLog) => void;
  /** Called when Clear is pressed. With `logs`, the Clear button is drawn only when this is given. */
  onClearLogs?: () => void;

  // Words.
  /** Default "Address". */
  addressLabel?: string;
  /** Default "Back". */
  backLabel?: string;
  /** Default "Forward". */
  forwardLabel?: string;
  /** Default "Reload". */
  reloadLabel?: string;
  /** Default "Open in browser". */
  openLabel?: string;
  /** Default "Console". */
  consoleLabel?: string;
  /** Default "Clear console". */
  clearLabel?: string;
  /** Default "Warning". */
  warningLabel?: string;
  /** Default "Error". */
  errorLabel?: string;
  /** The notice's title where no page surface exists. Default "Preview unavailable". */
  unavailableLabel?: string;

  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width: the parent layout container provides the bounds. */
  style?: LayoutStyle;
}
```

**Precedence.** `html` wins over `url` for what is drawn; the address field still shows `url`.
`children` wins over both. `grow` wins over `aspectRatio`. On a log, `error` wins over `warning`.
Status: `streaming` is the preview's one status word (DECISIONS section 3.3; `loading` is not a
family word, `briefs/authoring-rules.md` section 1, item 4); a failed load is the frame's own
page state (section 6), not a prop.

**Controlled and uncontrolled.** Address: `useControllableState(url, defaultUrl ?? "",
onUrlChange)`, with the history kept beside it. Console: `consoleOpen`, `defaultConsoleOpen`,
`onConsoleOpenChange`. Lines: `logs`, or the component's own captured list.

**Sizing.** FILL: `useFillStyle("WebPreview")`. Height from `aspectRatio` or `grow`; never a
height prop.

**Examples.**

```tsx
<WebPreview defaultUrl="https://example.com" openInBrowser console />
```

```tsx
<WebPreview html={page} accessibilityLabel="Pricing page" streaming={building} console
  onLog={(line) => report(line)} />
```

```tsx
<WebPreview url={address} onUrlChange={setAddress} origins={["http://localhost:5173"]}
  actions={[{ icon: "maximize", label: "Maximize", selected: wide, onPress: toggleWide }]} grow />
```

## 5. Anatomy and look

The hand-off draws no browser frame. The look is assembled from metrics the kit already holds; the
toolbar's own spacing is this repository's and is marked so.

| Part | Metric | Source |
|---|---|---|
| Frame | `tokens.card` fill, 1 px `tokens.border`, the `mediaFrame` corner (14), `overflow: "hidden"` | `src/style/tokens.ts:32`, `:67`; `src/style/platform-shape.ts:92` |
| Toolbar | a row, `spacing["2"]` (8) inset, `spacing["1.5"]` (6) gap, hairline `tokens.border` under | `src/style/tokens.ts:791-792`; the hand-off draws no browser toolbar, so the steps are the spacing scale's (section 12, item 11) |
| Back, Forward, Reload, actions, Open in browser | `Button ghost compactIcon` (28 px box), 16 px glyph in the muted ink; `selected` for an action that is on | `src/atoms/button/button.shared.tsx:100`, `:126`, `:132-133` |
| Address | `Input compact leadingIcon icon="globe"`; fills the row between the buttons | `src/atoms/input/input.shared.tsx:217`, `:236`, `:240` |
| Page area | sunken fill, `aspectRatio` 16 / 10 or `flexGrow: 1` with `minHeight: 0` | `src/style/tokens.ts:26` |
| Streaming overlay | absolute fill in the page area's own opaque sunken fill, `Spinner` centred | `src/style/tokens.ts:26`; the `Spinner` part |
| Notice | `EmptyState compact` centred in the page area | `src/molecules/empty-state/empty-state.shared.tsx:64` |
| Console toggle | a row, 36 px floor, 14 start and 12 end, hairline over; label in mono 12 / 16 subtle ink; count after it; `chevronDown`, turned when open | the code card header, `src/molecules/code-block/code-block.styles.ts:141`, `:167` |
| Console list | sunken fill, capped at 8 line heights, scrolls inside | `src/style/tokens.ts:26` |
| Console line | time then message, mono `caption` 12 / 17.4; 14 start and 12 end (the code card header's insets), `spacing["0.5"]` (2) between lines | `src/style/type-scale.ts:27`; `code-block.styles.ts:155-156`; `src/style/tokens.ts:789` |
| Line inks | plain: `foreground`; time: `muted-foreground`; warning: `statusColors(tokens, "warning").ink` with `alertTriangle`; error: `statusColors(tokens, "error").ink` with `circleAlert` (DECISIONS section 6) | `src/style/tokens.ts:52`; `src/style/status.ts:38`, `:43`, `:45` |
| Clear | `Button ghost compactIcon`, `trash2`, at the end of the toggle row while open | `src/atoms/icon/icon.glyphs.ts:1878` |
| Touch floor | `minTarget: platformMinTarget()` on the toggle row | `src/style/touch-target.ts:64` |

**Skins.** One look: `iosSkin` and `androidSkin` are `webSkin`. Design-language rule 4: iOS ships
a page surface with no chrome and a full-screen system browser that cannot be embedded, and
Android the same pair, so neither ships this control. The page pixels are the platform's own web
view; the buttons, field, tooltip, spinner and notice are the platform's kit parts.

**Solid and glass.** The frame is a content pane: `GlassSurface layer="content"` with the frame
style as its shape. The toolbar band, the console band and the list fill go through `innerFill`.
The page area keeps its pixels and takes no material, as a video picture does
(`tools/materials/manifest.ts:30`). In solid mode the tree holds no material node. With `flush`
the frame is a plain `View` with no border, corner or pane in either mode.

**Docs tooling.** A `REPOSITORY_COMPONENTS` entry (section 8, step 11) records the page, its
knobs and its anatomy parts for a component the hand-off does not draw.

## 6. Behaviour

**Address and history** (`web-preview.logic.ts`, pure):

- `normalizeAddress(text)`: trims. Empty stays empty. A leading `/` is returned unchanged.
  `localhost`, with or without a port or path, an IPv4 address and a bracketed IPv6 address get
  `http://`. Text that already starts with a scheme and `//` is unchanged. Anything else gets
  `https://`.
- `allows(url, origins)`: true for `http` and `https` addresses whose origin is in `origins` when
  that is given; true for the document's own `about:blank`. False for every other scheme.
- `loads(url)`: `allows` and not a bare path. A committed address that does not load draws the
  notice with no action.
- History is `{ entries, index }`: `createHistory(url)`, `visit(history, url)` (drops the forward
  entries and appends, or does nothing when `url` is the current entry), `settle(history, url)`
  (replaces the current entry), `back`, `forward`, `canGoBack`, `canGoForward`.

| Event | Effect |
|---|---|
| Enter in the field, draft differs | `normalizeAddress`; refused by `allows`: the field shows `error`, `onBlocked`. Otherwise `visit`, `onUrlChange`, captured lines emptied |
| Enter in the field, draft unchanged | reload |
| Escape in the field (web), or blur | the draft returns to the open address; the error state clears |
| `url` prop changes | `visit`; no `onUrlChange` |
| Back, Forward | move the index; `onUrlChange` with the entry |
| Reload | the frame remounts under a new key; captured lines emptied; `onReload` |
| The page navigates itself (iOS, Android) | during the first load of a committed address: `settle` (a redirect replaces the entry). After it: `visit`. Both call `onUrlChange`. A refused request does not load and calls `onBlocked` |
| The page navigates itself (web, step B) | not observable; the address and history do not change |

**Page states.** `idle` (no address and no document: the page area is empty), `loading` (the frame
reported a load start, or `streaming` is passed: the overlay shows and the page area reports busy),
`shown`, `failed` (the frame reported an error: the notice with the `circleAlert` glyph, the
frame's description, and "Reload" as its action), `unavailable` (no `Frame`: the fallback of
section 3).

**Console.** The toggle opens and closes the list. The list follows its end while open: a new line
scrolls it to the bottom unless the reader scrolled up. A line's time is `clock(timestamp)`; a
line with no `timestamp` draws none.

**Keyboard.**

| Key | Where | Effect |
|---|---|---|
| Tab, Shift+Tab | anywhere | toolbar buttons, the field, the page, the console toggle, Clear |
| Enter | the field | opens the typed address, or reloads when unchanged |
| Escape | the field, web | restores the open address |
| Enter, Space | a button, the console toggle | presses it |
| Escape | a focused toolbar button | closes its tooltip |
| Arrow keys | the open console list, focused | scroll it |

**Focus.** Disabled Back and Forward leave the tab order. Committing an address keeps focus in the
field. A reload does not move focus.

**Accessibility.**

- Root: a group named by `accessibilityLabel`.
- Buttons: named by their label props; the tooltip repeats the name on hover and focus.
- Field: named by `addressLabel`; `keyboardType="url"`, `inputMode="url"`,
  `autoCapitalize="none"`, `autoCorrect={false}`, `returnKeyType="go"`.
- Page: the frame is named by `accessibilityLabel`. The fallback notice is read as its title, the address and
  its action.
- `streaming` or the page state `loading`: `aria-busy` and `accessibilityState.busy` on the page area; the spinner is decorative.
- Console toggle: a button named "Console, 3 lines" from `consoleLabel` and the count, with the
  expanded state.
- Console list: `role="log"` on the web, a polite live region on Android
  (`accessibilityLiveRegion`); iOS reads lines when the reader moves to them. A warning's name is
  "Warning: " and the message, an error's "Error: " and the message, from `warningLabel` and
  `errorLabel`; the time is read after the message.

**Pointer and touch.** Buttons and the toggle keep the platform touch floor. The toggle row takes
the hover wash on a pointer device (`useHover`, `src/style/hover.tsx:82`). The page takes all
gestures inside its bounds; on a phone a vertical drag that starts on the page scrolls the page,
not the screen behind it.

**Phones.** No overlay of its own. The toolbar never wraps: the field shrinks, and when the
component's own measured width is under `widths.xs` (320, `src/style/tokens.ts:976`) the `actions`
and the open-in-browser button are not drawn (`useMeasuredWidth`, `src/style/container.ts:65`;
`useContainerBreakpoint` cannot be used, because its smallest step is `sm`, 640,
`src/style/tokens.ts:950`). The unmeasured first frame draws them (the desktop base).

## 7. Motion

The overlay (for `streaming` or a frame load) shows and hides at once; its `Spinner` is the kit's and already honours Reduce
Motion. The console opens and closes at once and its chevron turns at once. No numbers of this
component's own, nothing judged by eye as motion, so no tunable table and no `tuning-harness` row.

## 8. Work breakdown

Follow `briefs/kit-conventions.md` section 14.2; its step numbers are in brackets. Steps 1 to 24
are **step A**, the default path, and ship a complete component on their own. **Step B** is step
25 and is done only with the owner's written authorization.

1. **Size baseline** (DECISIONS section 10). `bun run build` and `bun run check-size`; record the
   whole-kit figures against `JS_MAX_GZIP` (`scripts/check-size.ts:153`).
2. **Peer.** In `package.json` add `"react-native-webview": ">=13"` to `peerDependencies` after
   `react-native-svg` (`:151`, alphabetical) and `"react-native-webview": { "optional": true }`
   at the end of `peerDependenciesMeta` (after `:172-174`), and the version the docs app's Expo
   SDK pins to `devDependencies` after `react-native-svg` (`:207`), as `expo-video` is carried in
   all three places (`:146`, `:166`, `:197`). Add the same version to `docs/package.json` after
   `react-native-svg` (`docs/package.json:29`). The docs iOS and Android apps need a native
   rebuild to show the live path.
3. **Test stub.** In `tools/rnw-preload.ts`, after the `expo-video` stub (which begins at `:29`), add
   `build.module("react-native-webview", ...)`: a fake `WebView` that renders a kit-free `View`
   with `testID="webview"`, records its props in `globalThis.__webViews`, and exposes `emit(name,
   payload)` to fire `onMessage`, `onLoadStart`, `onLoadEnd`, `onError`, the navigation callback
   and the request gate.
4. **Logic.** Create `src/organisms/web-preview/web-preview.logic.ts`, pure, no React Native
   import: `CONSOLE_LIMIT`; `normalizeAddress`; `originOf`; `allows`; `loads`; the history
   functions of section 6; `bridgeScript(token)` (the source text of the console bridge, posting
   through the web view channel when it exists and to the parent window otherwise);
   `withBridge(html, token)` (inlines the script at the top of the document's head, or before
   everything when there is no head); `parseBridge(text, token)` (a `WebPreviewLog` without `id`,
   or `null`); `appendLog(logs, log)`; `levelOf(log)`; `clock(timestamp)`; `logName(log, words)`;
   `consoleName(label, count)`.
5. **Capability module.** Create, kit-internal and in neither `src/style/index.ts` nor
   `src/style/public.ts`:
   - `src/style/web-frame/web-frame-props.ts`: `WebFrameProps { uri?: string; html?: string;
     label: string; script: string; scriptless: boolean; allows(url: string): boolean;
     onMessage(text: string): void; onLoadStart(): void; onLoadEnd(): void;
     onError(description: string): void; onNavigate(url: string): void;
     onBlocked(url: string): void }`.
   - `src/style/web-frame/web-frame.tsx`: the web build and the fallback for any platform without
     its own. Step A body: `export const WebFrame: ComponentType<WebFrameProps> | null = null;`
     and `export const WEB_FRAME_EXPECTED = false;`.
   - `src/style/web-frame/web-frame-webview.tsx`: the guarded `require("react-native-webview")`
     directly inside a `try` with a `catch`, and `WebFrame`, a component that maps
     `WebFrameProps` onto the peer's `WebView` (the table below), or `null` when the peer is
     missing. It is imported only by the two forks.
   - `src/style/web-frame/web-frame.ios.tsx` and `web-frame.android.tsx`: each re-exports
     `WebFrame` from `./web-frame-webview.js` and exports `WEB_FRAME_EXPECTED = true`.

   | `WebFrameProps` | The peer's `WebView`, names to confirm against the installed version |
   |---|---|
   | `uri`, `html` | `source`: `{ uri }`, or `{ html, baseUrl: "about:blank" }` |
   | `script` | the script injected before content loads; main frame only |
   | `onMessage` | `onMessage`, the event's data string |
   | `scriptless` | JavaScript disabled |
   | `allows`, `onBlocked` | the should-start-load request gate, for top-level requests |
   | `onNavigate` | the navigation state callback's `url` |
   | `onLoadStart`, `onLoadEnd`, `onError` | the peer's callbacks of those names; an HTTP error counts as an error |
   | fixed | origin whitelist of `http`, `https` and `about`; no shared or third-party cookies; no file access; no multiple windows; no geolocation; inline media allowed, playback needing a gesture |
   | `label` | `accessibilityLabel` on the wrapping `View` |

6. **Shell** [1]. Create `src/organisms/web-preview/web-preview.shared.tsx`: the three public
   types; `WebPreviewSkin`; `WebPreviewParts { Button; Input; Tooltip; Spinner; EmptyState;
   Frame?: ComponentType<WebFrameProps> | null }` (`Frame` is the test seam of section 3, never
   passed by an entry); `createWebPreview(skin, parts)`. It imports `WebFrame` and
   `WEB_FRAME_EXPECTED` from `../../style/web-frame/web-frame.js` by the base path,
   `Icon` directly, `GlassSurface`, `Pressable`, `ScrollView`, `Text`, `View`, `useFillStyle`,
   `useTheme`, `innerFill`, `useControllableState`, `useMeasuredWidth`, `devWarn`,
   `statusColors`, `spacing`, `widths` from
   `../../style/index.js`, `useHover` from `../../style/hover.js`, and `Linking` from
   `react-native`. The token is minted once per mount with `useRef`. The frame is keyed by the
   reload count. The surface is `parts.Frame === undefined ? WebFrame : parts.Frame`. The
   missing-peer warning is issued when that surface is `null` and `WEB_FRAME_EXPECTED` is true
   (false in the base file until step B, true in both forks), so the skins stay one object. The
   shell takes the anatomy parts of step 11's `an` list with `useAnatomyPart` before one
   `AnatomyScope`, as CodeBlock does (`src/molecules/code-block/code-block.shared.tsx:633-637`),
   so the composed kit parts register none of theirs.
7. **Styles** [1]. Create `src/organisms/web-preview/web-preview.styles.ts`: `webSkin` with the
   section 5 table, each number commented with its source, and `minTarget: platformMinTarget()`;
   `export const iosSkin = webSkin;` and `export const androidSkin = webSkin;`.
8. **Entries** [1]. Create `web-preview.tsx`, `web-preview.ios.tsx`, `web-preview.android.tsx`:
   each calls `createWebPreview(skin, { Button, Input, Tooltip, Spinner, EmptyState })` with the
   platform parts imported by literal path (`src/organisms/flow-editor/flow-editor.ios.tsx:3-4`),
   imports nothing from `src/style/web-frame/`, and exports `WebPreview` with a JSDoc summary and
   the three types.
9. **Barrel** [2]. Add `export * from "./web-preview/web-preview.js";` to
   `src/organisms/index.ts` after the `wizard` line (`src/organisms/index.ts:24`).
10. **Docs page** [3]. Create `src/organisms/web-preview/web-preview.md`:
    - Intro: a small browser for a page an agent built; what it draws where no page surface
      exists.
    - `## Usage`: section 4's first example.
    - `## Variants`: `### A document` (`html`); `### Streaming`; `### Console` (app `logs` with a
      plain line, a warning and an error); `### Captured console` (an `html` document that logs
      on a button press, no `logs`); `### Controlled address`; `### Actions`; `### Allowed
      origins`; `### Without a toolbar`; `### Your own surface` (`children` holding an `Image`).
    - `## Installing the page surface`: `react-native-webview` in the native apps, in a
      `<!-- only: ios android -->` block, with the web paragraph (what the web draws) in a
      `<!-- only: web -->` block (`src/atoms/video/video.md:4-9`).
    - `## Do & Don't`: `html` for content the app generated against a data address in `url`;
      `origins` for a dev server against an open preview of untrusted input.
    - Every live example uses `html`, so no docs build shows a third-party site.
11. **Docs registration and repository component** [4] [5]. In
    `docs/src/core/data/components.ts` add
    `{ slug: "web-preview", name: "WebPreview", category: "Organisms", stageAlign: "start" },`
    after the `code-editor` row and before the `flow-editor` row
    (`docs/src/core/data/components.ts:11`). In `docs/src/data/nav.config.json` add
    `{ "slug": "web-preview", "label": "WebPreview", "icon": "globe" }` after `code-editor` and
    before `board` (`docs/src/data/nav.config.json:499`). Add `WebPreview` to
    `docs/src/core/live-scope.ts` (as `:49` and `:221`). In `tools/v4/repository-components.ts`:
    - `REPOSITORY_COMPONENTS`, after `"code-editor"` and before `"flow-editor"`
      (`tools/v4/repository-components.ts:43`):
      `"web-preview": { section: "Surfaces & data", after: "code-editor", props: "WebPreviewProps", tier: "organism", spec: { k: "defaultUrl=https://example.com;accessibilityLabel=Preview;console?1;openInBrowser?1;streaming?;headerless?;flush?;scriptless?", an: ["Frame", "Toolbar", "Back", "Forward", "Reload", "Address", "Page", "Console toggle", "Console line"], kb: "web-preview", w: "fill" } },`.
    - `REPOSITORY_KEYBOARD`, after `"code-editor"` (`tools/v4/repository-components.ts:54`):
      `"web-preview": [["Tab · Shift+Tab", "Moves through the toolbar, the address, the page and the console"], ["Enter", "Opens the typed address, or reloads when it is unchanged"], ["Esc", "Restores the open address in the field"], ["Enter · Space", "Presses a button or the console toggle"]],`.
    - `REPOSITORY_CARDS`, the `c-agent-output` entry: append `"web-preview"` to `links` (after
      `"code-editor"`) and `"WebPreview"` to `groupNames`. A browser frame does not fit the scene
      in a line or two and would draw the fallback on the web; the scene in
      `docs/src/sections/data.tsx` is left alone (DECISIONS section 9).
12. **Generators.** `bun run v4:specs`, `bun tools/v4/derive-showcase.ts`, `bun run docs:gen` [6].
13. **Platform references** [7]. Add beside the `video` row (`PLATFORM-REFERENCES.md:109`):
    `| web-preview | Shared | Built | (none: iOS ships a page surface with no chrome and a full-screen system browser that cannot be embedded; the page area is the platform web view) | (none: Material 3 has no in-app browser component; the page area is the platform web view) | [web-preview (Web)](https://www.shadcn.io/ui/web-preview) (shadcn.io Web Preview: back, forward, reload, an address field, a sandboxed page and a console; drawn in the Canvas v4 vocabulary) |`.
    The iOS-only and Android-only docs copy names its own platform only.
14. **Three-up** [8]. Add `WebPreview: WebPreviewIOS` and `WebPreview: WebPreviewAndroid` to
    `docs/src/core/platform-skins.ts` (`:136`, `:156`). Run `bun run --cwd docs check:skins`.
15. **Public API** [9]. Add to `tools/api/manifest.ts` beside `:310-316`: `WebPreview`
    (`kind: "component"`), `WebPreviewProps`, `WebPreviewLog`, `WebPreviewAction`
    (`kind: "type"`), all with `docs: "components/web-preview"`. Run
    `bun run check:api --write-snapshot`, then `bun run check:api`.
16. **Materials** [10]. Add to `tools/materials/manifest.ts`, in the form of `:30`:
    `{"name": "WebPreview", "tier": "organisms", "family": "web-preview", "docsRoute": "components/web-preview", "roles": ["static", "inherited"], "target": "G browser frame with its toolbar and console bands; I page pixels; Buttons, Input and the notice own their treatments.", "unpaintedVariants": "The page area keeps its pixels and paints no pane; console lines are ink.", "verification": ["solid-appearance", "glass-appearance", "mode-switch", "accessibility-fallback", "runtime-capability", "semantic-state"]}`.
    Run `bun run check:materials`.
17. **Interactions** [11]. Add `"web-preview"` to `inventory` in `tools/interactions/registry.ts`
    (`:3-5`) and one evidence row in the form of `:17`:
    `{ id: "web-preview-navigation", components: ["web-preview"], layer: "unit-web", file: "test/web-preview.test.tsx", test: "web preview keeps a history of committed addresses and disables back and forward at its ends" }`.
    Add to `e2e/support/state-recipes.ts`, in the form of `:2315-2321`:
    `"web-preview": { hover: hover("console", byRole("button", /^Console/)), focus: focus("default", byRole("textbox", "Address")), pressed: pressed("default", byRole("button", "Reload")), disabled: disabled("default", byRole("button", "Back")) },`.
    Add `"web-preview"` in slug order to the pinned hover list at
    `tools/audit/state-recipes.test.ts:152`. Run `bun run check:interactions` and
    `bun test ./tools/audit/state-recipes.test.ts`.
18. **Audit plan row** [12]. Add to `tools/audit/plan-specifics.ts`, in the form of `:232`:
    `{ slug: "web-preview", families: ["media-identity", "navigation"], native: "DF / DF (neither platform ships an embeddable browser control; the platform web view draws the page and the platform Button, Input, Tooltip, Spinner and EmptyState parts stay)", specifics: ["complete fallback where no page surface exists", "history of committed addresses; back and forward disable at its ends", "http and https only, optional origin list, refused addresses reported", "console lines marked in words, in a log region", "optional peer behind a guarded require"] }`.
19. **Axes** [13]. No component prop axis. A log's level is a data item's fields, resolved by one
    function `levelOf(log)` in `web-preview.logic.ts` (`error`, then `warning`, else plain); an
    if-chain or a two-link ternary there is a resolver site (`tools/axes/resolver-sites.ts`), so
    add `"src/organisms/web-preview/web-preview.logic.ts#levelOf": "A console line's level from its
    own data fields (error over warning), not a choice between component props."` to `NOT_AXES` in
    `tools/axes/not-axes.ts`, in the form of the row-menu entry (`tools/axes/not-axes.ts:13`), and
    run `bun run axes:record`.
20. **Design-rule registries** [14]. Add `"organisms/web-preview": ["mediaFrame"]` to
    `COMPONENT_ROLES` in `tools/tokens/shape-roles.ts` (after `"organisms/toast"`, `:439`, in alphabetical place; its skin reads `platformShape.web.mediaFrame` itself, `src/style/platform-shape.ts:92`). The skin declares
    `minTarget`, which `test/touch-target-coverage.test.ts:152` requires of a shell holding
    `<Pressable`. No text under 12 px, so no entry in `tools/tokens/type-roles.ts`.
21. **Tests** [15]. Section 10.
22. **Generated references** [18]. `bun run agent-docs:gen`; `bun run designmd:gen` for the shape
    role.
23. **Size and changeset** [19]. `bun run check-size`; estimate 4 to 6 KB gzip per build. Create
    `.changeset/web-preview.md` with `"@nannier/canvas": minor` and: "Add WebPreview, a new public
    organism: a small browser for a page an agent built, with back, forward, reload, an address
    field, a loading state and a console. On iOS and Android the page is drawn by the new optional
    peer react-native-webview; without it, and on the web, the preview keeps its bar and console
    and shows a notice with an open-in-browser action. Minor justification: 1 new public
    component (WebPreview) with its types (WebPreviewProps, WebPreviewLog, WebPreviewAction) and
    1 new optional peer dependency."
24. **Verify** [20] with section 10, and end the report with the Preview block for
    `components/web-preview`.
25. **Step B, only with the owner's authorization** (DECISIONS section 12, item 2). Replace the
    body of `src/style/web-frame/web-frame.tsx` with the one authorized web-only primitive: a
    frame element created through React Native Web, taking `WebFrameProps`. It sets the document
    through the frame's `srcdoc` after `withBridge`, or the address; the sandbox flags of section
    3's table; a window `message` listener that accepts only its own frame's window and hands the
    data to `onMessage`; the frame's load event to `onLoadEnd`. It never calls `onNavigate` or
    `onError`, which a cross-origin frame cannot report. Nothing outside this file changes: the
    shell, the entries and the public API are the same. Then: record the exception where the
    owner's authorization names it; add a `test/web-frame-web.test.tsx` that mounts the file
    under happy-dom and checks the flags, the same-origin rule and the message filter; set the web
    docs examples' expected look to the live page; add the sentence "On the web the page is drawn
    in a sandboxed frame" to the changeset.

## 9. Chat integration

WebPreview reaches a thread only as a `body` row (phase 08): `{ id, role: "assistant", content: "I
built the pricing page.", body: <WebPreview html={page} accessibilityLabel="Pricing page" console /> }`. It is
FILL, spans the row's stretching content column (86 percent of the thread in the default layout, the reading column less the 4 px inset in `assistant`, the full width in `terminal`; phase 08, section 5), and takes its height from `aspectRatio`. Nothing in Chat
changes in this phase.

## 10. Tests and verification

**`test/web-preview-logic.test.ts`** (new file):

- `normalizeAddress`: `example.com`, `example.com/a?b=1`, `localhost:5173`, `127.0.0.1:8080`,
  `[::1]:3000`, `http://a.test`, `/docs`, padded text, the empty string.
- `allows`: `https` and `http` pass; `javascript:`, `data:`, `file:`, `tel:` and `intent:` fail;
  with `origins`, a listed origin passes and a sibling port fails.
- History: `visit` appends and drops forward entries; `visit` of the current address changes
  nothing; `settle` replaces; `back` and `forward` stop at the ends.
- `parseBridge`: a valid message with each level; a wrong token; text that is not JSON; a message
  over the cut length.
- `withBridge`: with a head, without a head, with a doctype.
- `appendLog` keeps the newest 200. `clock` pads and uses the 24-hour clock. `logName` and
  `consoleName` wording.

**`test/web-preview.test.tsx`** (new file), web entry inside `ThemeProvider` unless stated:

- "web preview draws its notice where no page surface exists": the title, the address, the "Open
  in browser" action for an `https` address, and no action for `html` alone.
- "web preview keeps a history of committed addresses and disables back and forward at its ends".
- "web preview opens a typed address on Enter and restores it on Escape".
- "web preview refuses a script address": the field reports invalid and `onBlocked` is called.
- "web preview treats a new url as a visit" without calling `onUrlChange`.
- "web preview draws app logs with their level in words".
- "web preview names its console toggle with the count and reports expanded".
- Live path, built with `createWebPreview(webSkin, { ...parts, Frame: FakeFrame })`: a bridge
  message with the mount's token becomes a line and calls `onLog`; a message with another token
  is dropped; reload remounts the frame and empties captured lines; a navigation during the first
  load settles and one after it visits; a load start shows the overlay and busy; an error shows
  the failed notice.
- `children` replaces the notice and the frame.
- "web preview flush draws no frame": no border, no corner, and no material node under glass.
- Solid: under `<ThemeProvider solid>` the tree holds no material node.

**`test/web-frame.test.tsx`** (new file): imports `src/style/web-frame/web-frame-webview.tsx`
against the preload stub and checks the prop mapping of step 5: source for an address and for a
document, the injected script, the request gate calling `allows` and `onBlocked`, and
`onMessage` receiving the data string.

**Registry tests.** A `test/skins-smoke.test.tsx` row in the form of `:150`:
`{ name: "WebPreview", dir: "organisms/web-preview", file: "web-preview", props: { defaultUrl: "https://example.com", console: true, logs: [{ message: "ready" }, { message: "slow", warning: true }] } }`.
A case in `test/anatomy-parts-data.test.tsx` beside Chat's (`:52-57`):
`<WebPreview defaultUrl="https://example.com" console defaultConsoleOpen logs={[{ message: "ready" }]} />`
expecting `["Address", "Back", "Console line", "Console toggle", "Forward", "Frame", "Page", "Reload", "Toolbar"]`
(a console line registers only when one is drawn, so the case opens the console on one line).

**Commands.**

- `bun test ./test/web-preview.test.tsx ./test/web-preview-logic.test.ts ./test/web-frame.test.tsx`
- `bun test ./test/skins-smoke.test.tsx ./test/anatomy-parts-data.test.tsx ./test/docs-showcase.test.ts ./test/docs-library.test.ts ./test/detail-presentation.test.ts ./test/platform-references.test.ts ./test/docs-platform-content.test.ts ./test/design-rules-shells.test.ts ./test/design-rules-shape.test.ts ./test/touch-target-coverage.test.ts ./test/axes.test.ts`
- `bun test ./tools/audit/state-recipes.test.ts ./tools/audit/checklists.test.ts ./tools/docgen/doc-structure.test.ts`
- `bun run typecheck`, `bun run --cwd docs typecheck`, `bun run --cwd docs check:nav`,
  `bun run --cwd docs check:skins`, `bun run check:docs-components`, `bun run check:api`,
  `bun run check:materials`, `bun run check:interactions`, `bun run v4:specs:check`
- `bun run build` and `bun scripts/verify-package.ts`, for the guarded-require shape of the new
  peer.

**By eye and by hand.** `components/web-preview`: web, iOS, Android; light and dark; solid and
glass; phone and desktop widths.

- Web (step A): every example draws the notice at the page's footprint; the bar and console work.
- iOS and Android with the peer: an `html` document renders; a button in it logs and the line
  appears with its time; an uncaught error appears as an error line; a link to a `tel:` address
  does not open and `onBlocked` fires; a redirecting address leaves one history entry; Back and
  Forward load; Reload empties the console; a vertical drag on the page scrolls the page; the
  keyboard does not cover the address field.
- iOS and Android without the peer (a build that omits it): the notice, and one development
  warning.
- Screen readers: the toggle's name and state, a warning read with its word, the page's name.

## 11. Acceptance criteria

- [ ] `WebPreview` and its three types are exported from the package root and all three entries;
      `WebFrame` is not.
- [ ] Every prop has a JSDoc line; no string enum in a public type; no `style` beyond
      `LayoutStyle`; no height prop.
- [ ] `react-native-webview` is an optional peer, required only inside a `try` with a `catch`, in
      a file only the iOS and Android forks import; `verify-package` passes.
- [ ] Without a page surface the preview draws the notice at the same footprint, with a working
      bar and console, and the open-in-browser action only for an `http` or `https` address.
- [ ] The history holds committed addresses; Back and Forward disable at its ends; a new `url` is
      a visit; `onUrlChange` fires on commit, Back and Forward.
- [ ] Only `http` and `https` addresses load; `origins` narrows them; a refused address is
      reported.
- [ ] An `html` document runs in an opaque origin and shares no cookies or storage with the app.
- [ ] Captured lines carry the mount's token, are capped at 200, and empty on reload and on a new
      page.
- [ ] Warnings and errors are named in words; the list is a log region on the web.
- [ ] The shell imports no platform file and no `Platform`; every divergent kit part arrives as a
      part; the page surface comes from `src/style/web-frame/web-frame.js` by its base path, which
      no entry imports; the look is the web skin on every platform.
- [ ] Solid mode renders no material node; the page area paints no material in either mode;
      `flush` draws no frame and no pane.
- [ ] `components/web-preview` exists after `code-editor` in the rail; `c-agent-output` links it.
- [ ] Every registry in section 8 holds its entry and its check passes.
- [ ] The changeset is a minor naming only `@nannier/canvas` and the new optional peer.
- [ ] Step B is either absent, or present with the owner's authorization quoted in the report.
- [ ] The report ends with the Preview block for `components/web-preview`.

## 12. Risks and open questions

1. **Web frame authorization (DECISIONS section 12, item 2).** Without it the web docs show the
   notice in every example and in all three columns of the three-up. Recommended: authorize step
   B. The primitive is one file, used by this component and phase 41 only, and the fallback stays
   as the path for an app that forbids frames. If the owner declines, ship step A as written; the
   component is complete and honest about it.
2. **The peer's prop names are not verified.** The package is not installed in this checkout, so
   step 5's table names intents. Recommended: install it in step 2, confirm each row against its
   type declarations before writing the wrapper, and record any setting it cannot express in the
   report.
3. **Back and Forward reload the entry.** The component owns one history on every path and sets
   the frame's address, so a page's scroll position and form state are lost on Back. The web
   view's own back stack would keep them on iOS and Android only. Recommended: one history;
   uniform behaviour matters more here than a preserved scroll position.
4. **Level as booleans, not a `level` string.** The source's log has `level`. The kit grammar
   spells a status as a boolean, and an item with `error` reads as the kit's other items do.
   Recommended: booleans. The bridge's wire format keeps `level`, which is not public.
5. **Built-in console capture goes beyond the source,** where logs always come from the app.
   Without it every caller would write the same bridge script, and phase 41 needs it. Recommended:
   keep it, with `logs` as the controlled override.
6. **The address field is not pinned left to right.** `Input` has no direction prop. Recommended:
   ship without it and add a boolean to `Input` (for addresses, codes and paths) in its own
   change when an RTL review asks; a URL's letters are strongly left to right, so the visible
   fault is punctuation order in an RTL app.
7. **Store builds of the docs app gain a web view.** Recommended: add the peer to the docs app so
   the native pages show the live path, and keep every example on `html` documents the docs
   author, so no store build loads a third-party site.
8. **A refused embed is blank on the web (step B)** and cannot be detected. Recommended: document
   it and point to `openInBrowser`.
9. **Platform shape.** The row is `Shared` on the judgment that a system browser sheet is not an
   embeddable control. If the owner reads rule 4 otherwise, the toolbar would take platform
   navigation-bar metrics; recommended: keep `Shared`.
10. **`children` and `html` on one component.** `children` is an escape for apps with their own
    surface. Recommended: keep; it is the only way a web app gets a live page on the default path.
11. **Toolbar spacing has no hand-off source.** Recommended: accept `spacing["2"]` and
    `spacing["1.5"]` (8 and 6) from the spacing scale and judge it by eye beside the code card
    header.
12. **`streaming`, not the source's `loading`.** The family's status words are `running`,
    `streaming`, `error` and `pending`; `loading` is not one. The overlay shows while the page is
    still arriving, which is `streaming`'s meaning, and it sets busy as `streaming` does.
    Recommended: `streaming`.
13. **The page surface is not an injected part.** The shell imports `WebFrame` by its base path, as
    phase 38's shell imports its editing surface, because an entry that imported the module would
    be read as an unknown look and an entry that imported a fork would put the peer into the web
    docs bundle. `Frame` stays on `WebPreviewParts` as an optional seam the tests use. Recommended:
    keep the seam; it costs one optional member and lets the live path be tested without the peer.

Not verified while planning: every `react-native-webview` prop name and its behaviour on the
installed version; that an `about:blank` base gives an opaque origin on both platforms; that the
injected script runs before page scripts on Android for an `html` source; whether `Tooltip`
forwards the button's disabled state; the `EmptyState` layout inside a short page area on a phone; whether the smoke app needs
the peer; the bundle growth.
