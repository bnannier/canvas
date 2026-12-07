# Canvas usage guide

For installation and a first component, start with the [README](./README.md).
This guide covers the platform setup and API details.

- [Installation and optional dependencies](#install)
- [Overlay hosting](#overlay-hosting)
- [Semantic props](#styling-with-semantic-boolean-props)
- [Platforms](#platforms)
- [Consumer tools and AI guidance](#consumer-tools-and-ai-guidance)
- [Theming](#theming)

## Install

Install Canvas into an existing Expo, React Native, or React Native Web application.
For an Expo app, let Expo select the SVG version compatible with its SDK:

```bash
npx expo install @nannier/canvas react-native-svg
```

Keep the React and React Native versions supplied by your Expo SDK. For web support,
also install Expo's web dependencies if the app does not already have them:

```bash
npx expo install react-dom react-native-web
```

In an existing bare React Native or React Native Web app:

```bash
npm install @nannier/canvas react-native-svg
```

Canvas ships compiled (no Canvas build step in your app). Its **required** peer
dependencies are React 18 or later, React Native 0.74 or later, and
react-native-svg 15.8.0 or later. Use a React version compatible with your React
Native version. Web applications also need React DOM, React Native Web, and their
bundler's RNW configuration; see [Platforms](#platforms).

### Package and documentation versions

The published package is `@nannier/canvas`; use that name for both installation
and imports. The [Expo starter](./examples/starter/README.md) pins a released
version in its own manifest and lockfile. Check the registry and your installed
version when following an example:

```bash
npm view @nannier/canvas version
npm ls @nannier/canvas
```

The repository's documentation describes its current source revision. A design
preview label or a change on `main` does not establish what npm has published.
For an installed release, its package declarations and changelog describe the
available API. The compiled npm package is MIT-licensed; the repository and
starter have separate [source terms](#license).

### Optional peers

Install the optional peers needed by your app's features. The package remains usable without them, with the following fallbacks:

| Package | Install only if | Without it |
| --- | --- | --- |
| `react-native-qrcode-svg` | you render QR codes with `QRCode` | the accessible, sized frame remains empty and warns once in development |
| `expo-glass-effect` | you want native Liquid Glass on supported iOS 26+ devices | forced glass uses `expo-blur` when available, otherwise the skin's solid fill; automatic surface mode remains solid |
| `expo-blur` | you want static frost on iOS, including content beneath iOS 26 Liquid Glass, or supported legacy Android frost | surfaces use their solid fill when no other material is available; browser frost/lenses, native Liquid Glass and the Android capture module remain independent |
| `expo-modules-core` | never by hand: every Expo app already provides it | Canvas's Android capture module is not linked (a React Native app without Expo), and surfaces use another supported material or the complete solid appearance |
| `react-native-webview` | you display a page inline in a native `WebPreview` | the frame displays its address and an Open in browser action for allowed HTTP or HTTPS URLs |
| `expo-audio` | you play recordings with `AudioPlayer` | the complete transport stays disabled for a source, and app-owned playback works through callbacks |
| `expo-video` | you play clips with `Video` | the frame keeps its size and poster, labeled, and warns once in development |
| `expo-clipboard` | you want `CodeBlock` to copy text on native | web can use `navigator.clipboard`; native copying needs a supplied `onCopy` handler |
| `react-native-safe-area-context` | you want safe-area insets in Canvas shells, with your app's `SafeAreaProvider` | safe-area wrappers render as plain views without insets |

```bash
# add any subset you actually use
npm install react-native-qrcode-svg expo-video expo-audio expo-glass-effect expo-blur expo-clipboard react-native-safe-area-context
```

### Android capture module

Canvas includes a native Android module (`android/`) that captures the backdrop behind
glass surfaces and frosts it on Android 12 and later. Expo links it into your app's
Android build automatically: rebuild the native app after installing or upgrading
Canvas (Expo Go cannot load it). It is built and verified with Expo SDK 57 and React
Native 0.86. An app on an older SDK, or one that does not want it, leaves the module out
of its native build with one line in its `package.json`:

```json
{ "expo": { "autolinking": { "exclude": ["@nannier/canvas"] } } }
```

Excluding it removes only this module, the only native code Canvas ships. Surfaces then
use `expo-blur`'s frost or their complete solid appearance, exactly as on a device where
the module is unavailable. iOS and the web are unaffected either way.

## Quick start

Wrap your app once in `ThemeProvider`, then compose components imported from `@nannier/canvas`. The provider supplies the active color scheme, surface, and token map to every component below it.

```jsx
import { ThemeProvider, Card, CardHeader, CardTitle, CardContent, Button } from "@nannier/canvas";

export default function App() {
  return (
    <ThemeProvider>
      <Card padded>
        <CardHeader>
          <CardTitle>Welcome to Canvas</CardTitle>
        </CardHeader>
        <CardContent>
          <Button primary large onPress={() => console.log("saved")}>
            Save
          </Button>
        </CardContent>
      </Card>
    </ThemeProvider>
  );
}
```

That exact tree renders natively on iOS and Android and, through React Native Web, in the browser. There is no separate web component set to learn.

For a complete runnable application, see the [Expo starter](./examples/starter/README.md). It independently installs the published Canvas package and includes workspace editing, validation, theme preferences, and nested overlays on web, iOS, and Android. Its source follows the repository's all-rights-reserved terms.

### Overlay hosting

Mount an `OverlayProvider` inside `ThemeProvider`, outside scrolling page content,
and let it fill the app window. Dropdowns, selects, autocompletes and popovers then
share measured viewport bounds, move above their triggers when needed, and scroll
long content within the available height. Opening a hosted menu preserves the
trigger's native view hierarchy and focus.

Nested providers can scope where cards are placed without restricting them to the
height of a short form. They inherit the root's visible bounds. A card that closes
on an outside tap still paints in the window's outermost provider, at the place
its nearest provider gives it, so a tap anywhere off it closes it, and the page
under it takes no touches until it closes. Use
`<OverlayProvider viewport>` for a deliberately bounded nested panel, whose size
must come from its viewport rather than its content.

Inside a custom React Native `Modal`, wrap the content in `GlassModalBlurTarget`,
then `<OverlayProvider separateWindow>`, in that order:

```jsx
<Modal visible={open} transparent onRequestClose={onClose} accessibilityViewIsModal>
  <GlassModalBlurTarget>
    <OverlayProvider separateWindow>{content}</OverlayProvider>
  </GlassModalBlurTarget>
</Modal>
```

The `separateWindow` provider gives the Modal's own cards a host in its window: its
measurements must not inherit bounds from a different native window, and without
it a card that closes on an outside tap paints in the main window's outermost
provider, behind the `Modal`. `GlassModalBlurTarget` hands the Modal's glass the
root provider's page on Android, so it frosts the page behind the Modal (see
Theming below); it renders no view and does nothing on iOS and the web. It belongs
only inside a `Modal`: in the main window, a react-native-screens or expo-router
modal screen included, its surfaces keep their solid skin. Canvas `Drawer` supplies
both automatically, and `ActionSheet` its bridge.

When page content scrolls under a header, declare the header's measured height as
`viewportInsets={{ top: headerHeight }}` on the root or a nested `viewport` host.
The optional `bottom` inset similarly reserves an overlapping footer. Insets are
relative to that host's own box and are intersected with the keyboard boundary;
changing them updates open cards without remounting their content.

Android keyboard avoidance supports full-screen edge-to-edge windows through
native keyboard events, and legacy resize-mode windows through their measured
root bounds. Legacy pan/nothing modes and multi-window coordinates are not
supported. iOS uses the keyboard frame; at the RN 0.74 support floor,
this requires a full-screen window because that RN version reports screen
coordinates. Current RN converts the frame to window coordinates. Web fitting
uses the layout viewport; RNW does not expose the mobile keyboard's visual
viewport. Clipping ancestors that are not viewport hosts do not contribute
additional bounds. With no provider, the legacy inline overlay remains available,
but has no viewport fitting or outside-tap backdrop.

### Styling with semantic boolean props

Every visual variation is a flat boolean prop named for its meaning; passing the prop turns it on, so the call site reads like natural language.

```jsx
<Button primary large>Save</Button>
<Button destructive>Delete</Button>
<Button ghost small>Cancel</Button>
<Badge success>Active</Badge>
<Card raised selected>...</Card>
```

Props are grouped into orthogonal axes (intent, size, density, plus stacking state and layout flags). Props on different axes combine freely; within one axis they are mutually exclusive, so you pass at most one and the component resolves any conflict by a fixed precedence.

```jsx
// Four props from four axes, all applied together.
<Button primary large loading block>Save</Button>
```

String-valued enum props such as `variant="primary"`, `size="lg"`, or `tone="destructive"` are not part of the API and are not accepted. The boolean form is the only styling surface, and there is no `style`-override escape hatch.

## Platforms

Canvas targets all three platforms from one install. The only thing that changes is which peers your app already provides.

- **Expo** apps use the required peers and any optional modules needed by their features. The docs app in this repository is a working Expo example, including native glass and blur modules.
- **Bare React Native** works the same way once the required peers are installed and linked (`react-native-svg` needs the usual autolinking / pod install). Add the optional peers if you want QRCode or full-fidelity glass.
- **Web via React Native Web** needs React DOM, React Native Web, and bundler configuration for RNW and its dependencies; use the [plain-web setup below](#plain-web-bundler-setup). Web bundlers select the default `dist/index.js` entry. On the web you can also flip glass at runtime with the exported `setSurface("glass")` / `setSurface("solid")` DOM helper.

Metro selects `dist/native/index.js` through the `react-native` export condition
or legacy field. That compiled output preserves Metro's iOS and Android module
selection, including native material helpers. No custom Canvas resolver is needed
in consumer apps. Public declarations and the web ESM build remain in `dist/`.
`bun run dev` watches both outputs and syncs them to local consumer overlays.
`bun run verify-native-consumer` packs the build and bundles an isolated React
Native consumer for both platforms with all optional peers omitted. CI also runs
this check on the exact sealed tarball before it can be published.

### Plain-web bundler setup

Expo configures its web bundler for you. In a standalone React Native Web app,
keep the app's compatible React/React DOM and React Native versions, install
`@nannier/canvas`, `react-native-web`, and `react-native-svg`, and configure:

- An alias from `react-native` to `react-native-web`.
- `.web.tsx`, `.web.ts`, `.web.jsx`, and `.web.js` resolution before their ordinary
  extensions, so dependencies such as SVG select their browser implementations.
- Build-time `__DEV__` and `process.env.NODE_ENV` values, plus `global` mapped to
  `globalThis` where the bundler does not supply it. Animated native primitives
  used through RNW can otherwise fail only when an overlay opens.
- Flow preprocessing for `@react-native/assets-registry` when using React Native
  versions that publish Flow syntax there. SVG imports this module; aliasing RN
  alone does not process it. Use the Babel preset matching the app's RN version.

For esbuild, copy [web-build.mjs](./tools/package/consumer-support/web-build.mjs)
and [web-flow.mjs](./tools/package/consumer-support/web-flow.mjs) beside your build
script. These are the same configuration helpers used by Canvas's isolated
packed-package compatibility checks. Installed npm packages also contain both
files under `node_modules/@nannier/canvas/docs/public/ai/<installed-version>/`;
copy them from there when using this guide offline. The version is the package's
own `package.json` version. Install `esbuild`, `@babel/core`, and a
version of `@react-native/babel-preset` matching your React Native version as dev
dependencies, then use:

```js
// build.mjs
import { build } from "esbuild";
import { createRequire } from "node:module";
import { reactNativeWebOptions } from "./web-build.mjs";

await build({
  ...reactNativeWebOptions(createRequire(import.meta.url)),
  entryPoints: ["main.jsx"],
  outfile: "dist/app.js",
  bundle: true,
  format: "esm",
});
```

Mount the quick-start `App` in `main.jsx`:

```jsx
import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(<App />);
```

Create `dist/index.html` containing a root element and the module entry:

```html
<!doctype html>
<html lang="en">
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Canvas app</title>
  <div id="root"></div>
  <script type="module" src="./app.js"></script>
</html>
```

Run `node build.mjs` and serve `dist` with your local HTTP server. Pass
`{ development: true }` as the helper's second argument for development builds.
Keep Canvas on its public package import; no source alias or native entry override
is needed. The [consumer matrix](./tools/package/consumer-support/README.md)
records the exact peer combinations exercised by the repository.

## Consumer tools and AI guidance

Canvas's consumer tools ship in the same npm package as the kit. They provide
local API lookup, setup diagnostics, project-local skills and three Expo recipes.
These commands require a distribution containing `consumer/cli.mjs`; to preview
the current source implementation, run `node consumer/cli.mjs --help` here.

In a project with that Canvas release installed:

```sh
npx --no-install canvas docs --list
npx --no-install canvas docs button
npx --no-install canvas docs dialog --json
npx --no-install canvas doctor --json
npx --no-install canvas skills install --client both
```

The skill installer writes `.agents/skills/canvas` for Codex and
`.claude/skills/canvas` for Claude Code. Choose `--client codex` or `--client claude`
for one client. It preserves an identical installation and refuses to overwrite
different files. It does not change global instructions or select Canvas over a
library the user explicitly chose.

Create a new app from the settings, dashboard or booking recipe:

```sh
npx @nannier/canvas init --recipe booking --dir ./my-app
cd my-app
bun install
bun run web
```

The scaffold pins Canvas to the CLI's version. It includes all three screens,
working local interactions, typechecking and native build commands. It uses
session state; saving settings and confirming a booking do not contact a backend.
The CLI does not install dependencies, contact a server or collect telemetry.

The [agent entry guide](./docs/public/agents.md) explains version matching.
`llms.txt` links versioned Markdown and a typed component catalog under
`/ai/<version>/`. Those are source snapshots with content manifests, not proof
that an API is present in a published release; installed declarations remain the
authority. Local lookup uses the installed package version and refuses to replace
it with a different version's reference. `llms.txt` helps discovery but does not
guarantee that a model will select Canvas.

Recipe and skill files obtained through the npm distribution carry its included
MIT license. The CLI preserves that notice when copying them. The repository and
its source examples retain their existing source terms.

## Theming

`ThemeProvider` reads the OS color scheme by default and exposes the resolved tokens to every Canvas component through the `useTheme` hook. Optional props control it:

- `dark` / `light` (booleans): the scheme axis, spelled like every other Canvas axis (`dark` wins if both are passed). Omit both to follow the OS appearance. The legacy `scheme` value prop (`"light" | "dark"`) stays supported for code that already holds a scheme value.
- `violet`, `cyan`, `mint`, `rose`, `amber` (booleans): the palette axis. Violet is the default; a palette applies in both light and dark schemes, so `<ThemeProvider dark mint>` uses mint in dark mode. Pass one palette. `ssrPalette` holds a server-rendered palette through hydration the way `ssrScheme` holds the scheme. On web, `setPalette("mint")` / `getPalette()` switch the CSS hand-off through `data-palette="mint"`.
- `glass` / `solid` (booleans): the surface axis, spelled like every other Canvas axis. Omit both for the platform default (glass on supported iOS 26+, solid elsewhere); `glass` requests the material treatment, and `solid` requests complete opaque surfaces. Accessibility preferences and runtime capability determine the rendered material. `glass` wins if both are passed. The legacy `surface` value prop (`"solid" | "glass"`) stays supported for config-driven code holding a `Surface` value.
- `tokens`: brand token overrides merged over the active palette, so you can rebrand without forking the token files. Pass a flat `Partial<ColorTokens>` to apply to both schemes, or `{ light, dark }` to override each separately. Use a stable reference (a module constant or memoized object). A nested provider resolves only its own `tokens` (and its own scheme, palette and surface), which is how a subtree shows a palette or brand of its own; pass the same constant again to carry a rebrand into it.
- `fonts`: the typefaces the app registered (Instrument Sans for `sans`, Bricolage Grotesque for `display`, JetBrains Mono for `mono`), as one family per role or a map from weight to the registered face. Pass it once, on the root provider: a nested `ThemeProvider` that omits it keeps the nearest parent's faces, and one that passes it uses its own map in place of the parent's (`{}` returns that subtree to the system face). Omit it on the root and the kit renders in the system face. Use a stable reference.

```jsx
const brand = { primary: "#7c3aed" };

<ThemeProvider dark glass tokens={brand}>
  <App />
</ThemeProvider>
```

`primary` colors filled controls, and `primary-foreground` colors their labels.
The optional `action` and `action-foreground` roles color the call-to-action (the
primary Button and the split button's action) apart from `primary`, which keeps
what is selected, checked, current, linked or focused. Canvas v4 uses the active
palette's accent for both roles by default. Omitted from a custom token map, actions paint with `primary`; a
`tokens={{ primary: ... }}` rebrand repaints actions with its primary pair unless you
pass `action` too.
The optional `primary-text` token colors brand text on neutral surfaces, including
links, text actions, and focused Android field labels. The default palette gives
that text its own contrast-safe shade in each scheme. Existing `tokens={{ primary: ... }}` overrides keep their
brand text color; provide `primary-text` too when your brand needs a separate shade.
The optional `destructive-text` role serves error text and destructive text
actions. `destructive` remains the fill and graphic color, and
`destructive-foreground` remains the label on that fill. Existing
`tokens={{ destructive: ... }}` overrides also supply the error text color unless
you provide `destructive-text` separately. Menus with a documented fixed red
palette keep that palette independently of semantic token overrides.

Custom colors still need contrast checks against the surfaces where you use them.
The default text contrast checks cover solid and tonal surfaces. Glass materials
depend on the content behind them and need verification in the rendered app.

The material contract distinguishes stable glass content surfaces from functional
Liquid Glass, while labels, images, chart marks and layout wrappers remain sharp
and unpainted. Native Liquid Glass does not require custom wobble. Explicit solid
mode and material fallbacks must restore opaque fill, foreground, boundary and
elevation without losing input focus or application state. Android blur needs a
safe live backdrop target; a tint-only path does not establish native blur support.

On Android 12+ with Expo SDK 57, Canvas's [Android capture module](#android-capture-module)
keeps a stable native content host and records only while a glass surface uses it.
`OverlayProvider` supplies its overlays a sibling target, its own page, and
`GlassModalBlurTarget` hands a native `Modal` the root provider's page (the root
provider must fill the window). A Modal's frost samples that page only, not the
toasts above it, a Modal beneath or its own scrim; iOS and the web blur the whole
stack. Without a safe target, supported module or hardware material, the complete
solid skin remains visible, including a bridge placed outside a Modal, which the
module reports. Modern Expo blur targets are not kept
recording in solid mode. The Android module requires a native rebuild; Expo Go
does not contain it.

The maintained [material inventory](tools/materials/README.md) records intended
coverage and verification obligations, not completed runtime evidence.

CSS hand-off consumers should override `--primary`, `--primary-text` and `--action`
(with `--action-foreground`) when rebranding. For a single-color brand, set
`--primary-text: var(--primary)`, `--action: var(--primary)` and
`--action-foreground: var(--primary-foreground)` at the override scope. CSS does not perform the
`ThemeProvider` override cascade. The same rule applies to destructive colors:
set `--destructive-text` explicitly, or use `--destructive-text: var(--destructive)`
to retain the previous single-color behavior.

## Documentation and components

Full docs, live examples, and the complete prop reference live at **<https://canvas.nannier.com/>**.

[`DESIGN.md`](./DESIGN.md) ships with the package: the token values, the type roles,
the shape and elevation scales, and the four API rules that are easy to break by
accident. It is written to be read by an agent building on the kit as much as by a
person, and its numbers are generated from the kit's own sources.

The kit exports components across atoms, molecules, organisms, and charts, all from `@nannier/canvas`:

- **Forms and inputs**: Button, Button Group, Input, Textarea, Checkbox, Radio, Switch, Slider, Stepper, Input OTP, Select, Autocomplete, Listbox.
- **Overlays**: Dialog, Alert Dialog, Drawer, Popover, Tooltip, Dropdown, Action Sheet, Toast, Command palette.
- **Navigation**: Tabs, Tab Bar, Navbars, Sidebar, Breadcrumb, Pagination, Steps.
- **Data and content**: Data Table, Stacked / Grid Lists, Stats, Calendar, Charts, Card, Avatar, Badge, Description Lists, Media Objects, QR Code.
- **Disclosure and feedback**: Accordion, Collapsible, Carousel, Progress, Skeleton, Spinner, Alert, Empty State.

Alongside the components, the package exports the style foundation: the theme runtime (`ThemeProvider`, `useTheme`), the design tokens (`token`, `hsl`), the responsive and motion helpers (`useResponsive`, `useReducedMotion`), the glass helpers (`liquidGlassAvailable`, `setSurface`), and React Native primitives (`View`, `Text`, `Pressable`, `TextInput`, `ScrollView`). `Image` is a Canvas atom with semantic fit props.

## Contributing

Contributions are welcome. [CONTRIBUTING.md](./CONTRIBUTING.md) covers the Bun-based
setup, the docs app you develop against, the check battery, and the design principles
(semantic boolean props, no styling escape hatches, React Native everywhere) that
contributions are reviewed against.

## Security

Please report vulnerabilities privately; see [SECURITY.md](./SECURITY.md). Do not open
public issues for security problems.

## License

The package distributed on npm as `@nannier/canvas`, including its compiled kit
and packaged consumer assets, is licensed under MIT. Its tarball includes the
license and copyright notice.

The source repository is not covered by that grant and remains all rights reserved.
These are separate terms for the distributed package and the repository source.

© 2026 Bobby Nannier.
