# Canvas

Canvas is a React Native UI kit, published as `@nannier/canvas`. It runs
universally: native on iOS and Android, and on the web through React Native Web.

## Commit attribution — 2026-11-17

Use the repository's configured author identity. Do not add AI author or co-author
trailers, generated-by signatures, or assistant session links to commits or pull
requests. Shared tool settings disable automatic attribution; keep them in force.

## Only Canvas's own tests live here (owner, 2026-12-10)

The tests that test Canvas, and the fixtures, snapshots, reference images and mock data they read, belong in
this repository. Nothing a run produces does: test results, reports, audit runs and sheets, logs, screenshots,
recordings and measurements go to the one folder chosen for test data on this computer (the Argus desktop app's
first-run question and Settings › This computer, or `ARGUS_DATA_DIR`). Tools write there through
`scripts/data-dir.mjs` (the audit through `tools/audit/home.ts`, Playwright through `e2e/support/test-output.ts`),
which refuse a folder inside the checkout. On CI, Playwright writes in the job's own workspace, which the
workflow uploads and throws away.

## Release-only GitHub CI/CD — 2026-10-31

The owner requires GitHub CI/CD to run only when releasing, never automatically
on commits or pull requests. Manually dispatch `.github/workflows/deploy.yml` on
`main`; its reusable validation workflows keep the full release checks. Local
verification and push hooks remain required. Manual soak diagnostics and npm
deprecation remain explicit maintenance tools. If main advances during validation,
dispatch another release; a push does not schedule a replacement.

## Current v4 hand-off authority — 2026-10-29

### Test image retention — 2026-10-31

The owner requires all testing screenshots, including reference screenshots, to be
absent from Git and its history. Generate captures only temporarily for inspection;
do not commit them, their archives, or reports/traces containing them. CI retains
compact text results, not test images or whole diagnostic directories. Pixel checks
may retain non-reversible digests and measured dimensions. Audit tests generate
synthetic images in temporary directories. Product imagery and store artwork are
separate from test captures. The reference paths below are ignored local capture
destinations: regenerate them from the recorded source when reviewing a change.

### Visual authority

The owner explicitly requested the vendored hand-off to look exactly the same, including
animations, and said to forget the old rules for this new version. That supersedes older
visual exceptions in this document wherever they change
what the reference renders. Use `tools/v4/handoff/Canvas v4.0.0 Component.dc.html` and its
imports, plus the other readable pages, as the visual and motion authority. Compare live
rendered captures at matching viewport, scheme, palette, surface, interaction state and
animation time; source measurements support that comparison but do not replace it.

In particular, preserve the reference's literal inks, translucent focus rings and control
boundaries, restore its hero loops, entrances and spring transitions, and retain its page
copy and structure. Do not keep former alternate copy, extra docs controls, contrast-solved
colors or static substitute artwork merely because an older rule asked for them. Keep
keyboard behavior, semantic names, focus management and Reduced Motion functional.

The universal kit architecture remains useful, but docs-specific artwork and page chrome
may use precise styles and Reanimated/RN/SVG drawing when needed to reproduce the reference.
Reuse real kit controls for working examples. Narrow, reviewed docs styling allowances are
recorded in `tools/docs/component-usage-exceptions.ts`; they must not silently restyle
unrelated examples. The release remains a separate action: showing v4.0.0 in the design
preview does not publish a version.

### Agent workflow for visible changes

For visible changes to the kit or docs, run the [visual handoff](tools/audit/visual-review.md)
at planning, on the first working render, and after each correction. Product
records the expected action, edge case, platforms and review requirement.
Engineering exercises the agreed cases and fixes failures before handoff.
Run `bun run audit:visual-handoff <record.json>` after updating the ticket's
record. Follow the returned owner and action. Only `complete` finishes this workflow.

## Design language: Canvas v4, "Light as material"

On 2026-10-27 the owner chose the Canvas v4 design hand-off ("Light as material"),
vendored at `tools/v4/handoff`, to replace the Dark Factory (DF) language of
2026-09-23. The migration shipped in 4.0.0. For current work, use the hand-off and
the visual authority above. Regenerate its reference images locally with
`tools/v4/capture-references.ts` into `.v4-reference/`.

1. **Tokens.** The hand-off's values on web, iOS and Android (`src/style/tokens.ts`,
   `colorsFor(palette, scheme)`): neutrals, status colors, glass and shadows as literals;
   accent and chart series as `oklch(L C hue)` formulas converted to sRGB by `oklchHex`.
   Text inks, input hairlines and translucent rings match the reference without a
   lightness/contrast solver. `tools/v4/derive-inks.ts` records these authored values in
   the compatibility-named `solved-inks.ts`; `tokens:css` generates the CSS mirror while
   preserving the literal oklch formulas. Parity is checked against the vendored source;
   contrast measurements remain available as an explicit audit.
2. **Palettes.** Five accent hues, each a ThemeProvider boolean and a `data-palette`
   value: violet 285 (the default), cyan 205, mint 165, rose 20, amber 75. A palette
   applies in BOTH schemes (`<ThemeProvider dark rose>` is the rose accent on the dark
   page). Blush, DF's light default, is gone (the 4.0.0 break).
3. **Web.** Every component takes the hand-off's full look on the web; its renderers
   (`tools/v4/handoff/cv-kit*.js`, the `K.PF` platform rows) are the measurement source
   over its prose where they disagree.
4. **iOS and Android.** A component keeps its iOS 27 or Material 3 shape only on a
   platform that ships a real control for its job (the rows of
   `PLATFORM-REFERENCES.md`), in the hand-off's colors and the platform's own face (SF
   Pro, Roboto), as its `K.PF` rows draw them; everywhere else its native skin is the
   web look. Every Canvas native skin is hand-drawn, so a look-alike of a control the
   platform lacks has no claim to a native shape.
5. **Type.** Instrument Sans for the interface, Bricolage Grotesque for display
   (headings and big numbers, the ThemeFonts `display` role, the web skins only), JetBrains
   Mono for code and meta. The scale is the hand-off's (`src/style/type-scale.ts`
   `typeRoles`, held to its Typography renderer by `test/v4-type-scale.test.ts`): display
   56, h1 44, h2 34, h3 26, h4 21, h5 17, lead 19, body 15, small 13, caption 12, tiny 11,
   the 11 px mono eyebrow. The 10 px source floor stays.
6. **One job, different control.** Where the idiomatic control for a job differs by
   platform or form factor, the component renders that control: a standalone Checkbox
   renders the platform switch on iOS and Android, option lists use trailing
   checkmarks on iOS and Material 3 checkboxes on Android, Radio is a checkmark list
   on iOS, overlays become sheets on phones. Substitution lives in the platform entry
   files (`createX(skin, parts)` parts injection), never in a `Platform.OS` branch in
   a shared shell, so the docs' three-up shows each platform truthfully.
   `test/design-rules-shells.test.ts` holds the seams (no platform import in a shell,
   a component that looks different per platform taken only as a part, a platform
   check only for a listed mechanism, the window read only by the listed chrome), and
   `check:skins` holds the docs registry to the same definition of "looks different"
   (`tools/skins/divergence.ts`).
7. **Glass.** The web's glass is the hand-off's material: the layer's tint over a
   `blur(20px) saturate(1.6)` backdrop with a 1 px hairline rim
   (`glass-surface/web-frost.ts`), and on the web only what floats over the page takes it
   (the hand-off's `--gl` surfaces: the navbar, tab bar, dialogs, alert dialogs, sheets,
   drawers, popovers, the command palette, toasts, carousel arrows, video controls, marked
   `floating`). In-page web surfaces keep their complete solid skin in glass mode under
   `resolveMaterial`'s "design" fallback (the owner's 2026-10-28 pixel-exact rule, PLAN
   D13). The material resolver also supports explicit frame frost and modal veils.
   Native surfaces use platform material where their role, capabilities, and backdrop
   permit it.
8. **Docs.** The docs take the hand-off's information architecture and chrome (the
   floating pill navbar with hue swatches and the scheme and glass switches, the grain,
   one page per section with its rail, a detail page per component, the Skins and
   Templates pages). Component routes stay `components/<slug>`. The page is the
   hand-off's flat page, the scheme's `background` in every palette
   (`docs/src/shell/page-look.ts`, since 2026-10-27); Dark Factory's gradient, orbs,
   frosted shell and wedges are retired. The desktop web shell
   (`docs/src/shell/navbar.tsx`) renders `PillNav`, the kit Navbar
   `floating compact scrolls` pill, with the room rail (kit Sidebar
   `embedded compact markers`) beside a room's pages. On 2026-11-15 the owner
   restored the pre-v4 mobile-web navigation. At widths up to 1024 px, use a
   page-title top bar with the Canvas mark on tab roots and Back on nested routes,
   a Menu action, a Home/Components/Utilities/Search bottom tab bar, and the
   navigation drawer with appearance controls. On 2026-11-17 the owner refined
   the shared mobile-web Navbar to an iOS-inspired brand capsule and separate
   circular Back/Menu controls over a transparent row. Their scoped browser
   glass follows the native regular-glass reference recorded in
   `tools/native/liquid-motion.md` (`ios-navigation-glass-2026`); unbacked nested
   titles gain a scroll-edge fade. Desktop and native material stay unchanged.
   Use the current v4
   kit skins, measured chrome clearances, safe-area insets, and a stable route tree
   across resizing. The footer closes every page and the grain covers the shell;
   the rooms are `docs/src/data/rooms.ts`. Native keeps its tab bar and header.
9. **Native docs show their own platform only.** The docs app ships to the stores, and
   App Store guideline 2.3.10 rejects an app that shows another mobile platform's name or
   imagery (the owner's 2026-10-28 decision). So the iOS build of the docs shows only each
   component's iOS look and never names Material, Android or Google; the Android build
   shows only its own look; the web keeps the three platforms side by side. The choice is
   made per build by Metro's platform extensions (`docs/src/core/platforms-shown.ts`,
   `docs/src/data/platform-copy.ts`, the `<!-- only: ... -->` blocks the docs generator
   reads), never by a `Platform.OS` check in shared code, and
   `test/docs-platform-content.test.ts` scans the native copy for the banned words.
10. **Examples.** A docs example is shown only when an existing kit component fits it;
   never create a kit component to satisfy an example (see "Dogfood the kit").
11. **Version.** The owner authorized the redesign's 4.0.0 major on 2026-10-27
    ("bump to 4.0.0"). For a future authorized major, manually dispatch Deploy
    with `major=true` and the exact next major version in `major_version`.

The reference cards for everything judged by eye are in `tools/native/liquid-motion.md`
under `## References`, including `v4-glass`. The `df-*` cards record the former
design. Reference strips are regenerated locally under `tools/native/reference/`
according to the test image retention rule above. On 2026-10-23
the owner removed every deprecated JS export and every helper published by accident,
since nothing consumed them (a minor, by that decision); the deprecated `styles/*`
custom properties keep working as aliases until a major says otherwise. Why: the owner
chose the v4 hand-off as Canvas's own look, and a native shape is only worth keeping
where the platform itself defines one.

## React-Native-everywhere principle

Everything here is built in React Native, so one codebase renders on iOS, Android,
and the web (through React Native Web). This holds for the kit AND its docs app:
write components from React Native primitives (`react-native`, `react-native-svg`,
and the kit's own primitives), never from web-only building blocks.

No web-only escape hatches. Do not reach into the DOM, set raw CSS on a node, branch
on `Platform.OS === "web"` to render different markup, or use a `.web.tsx` fork to get
an effect working on web alone. When React Native lacks a primitive the design needs
(for example a conic gradient, a blur, or a shadow with spread), implement it
cross-platform: build it from `react-native-svg` (sectors, masks, `FeGaussianBlur`,
`FeColorMatrix`), the `boxShadow`/`filter` style props, or math, so the same code
produces the same result natively and on the web. A web-only DOM/CSS trick is a
shortcut (see the global no-shortcuts directive): get explicit authorization first.

## Native approach on iOS and Android

On iOS and Android, Canvas renders through the platform's own native machinery, never
through a web emulation of it. The per-OS skin files (`<name>.ios.tsx`,
`<name>.android.tsx`) and the native modules they route through are the real
implementation: Apple's Liquid Glass via `expo-glass-effect` on iOS 26+, a real
frosted blur via `expo-blur`, native `BackHandler` / hardware-back behavior, native
scroll and press feedback, real HIG and Material 3 metrics from the skins.

The CSS layer in `styles/` is the WEB hand-off only. Its custom properties, including
the `--p-*` platform-skin tokens switched by `data-platform`, exist so a web surface
(and the design-system mirror) can render the three looks in a browser. A native build
must never take its look from that CSS, and an iOS or Android behavior must never be
approximated in CSS when the platform exposes the real thing.

So when a design calls for a platform behavior, reach for the native API first and let
the web fall back, rather than implementing the web trick everywhere and calling it
cross-platform. This sharpens, and does not contradict, the React-Native-everywhere
principle above: one component API and one codebase, with each platform's own material
underneath. Why: an emulated iOS or Android surface is a look-alike, and the kit's
whole claim is that it is the real thing on each OS.

Which components keep an iOS or Material 3 shape follows the design language above:
the HIG and Material 3 metrics apply on a platform that ships the real control for the
job, and the native skin is the v4 web look everywhere else. The native machinery (Liquid
Glass, the frosted blur, hardware back, scroll physics, the ripple) stays on every
component, whichever look its skin draws.

## One package

Canvas ships as exactly one npm package, `@nannier/canvas`, built from this repository's
root. Everything the kit renders or runs lives in it, its own native code included: the
Android capture module is `android/` plus the root `expo-module.config.json`, which Expo
autolinks from the installed package, and its JavaScript binding sits in `src/` beside
the components that use it. Never split a component, renderer, native module, platform
integration or helper into a separate npm package, a `packages/*` workspace, or a sibling
repository published on its own. When the kit needs new native capability, add it to
Canvas's own `android/` (or an `ios/` beside it, with that platform in
`expo-module.config.json`), load it through a guarded require so an app without it keeps
the complete solid skin, and ship it in the same release. Third-party native libraries
(`expo-blur`, `expo-glass-effect`, `expo-video` and the rest) stay optional peers; this
rule is about code we write. The release tooling enforces it: `scripts/release.mjs`
registers only `@nannier/canvas`, and a changeset for any other package fails release
preparation before a version is consumed.

Why: `@nannier/canvas-blur` was split out on 2026-09-17 as an optional Android package
and never reached npm. A second package needed npm publishing setup of its own, a failed
publish consumed its 0.2.0 in git, and the two-package release transaction, smoke app and
docs wiring added complexity while no app could install the Android blur. The owner
folded it back into Canvas on 2026-10-22: Canvas is a component library, and its native
pieces are part of it.

## Dogfood the kit: every UI element is a Canvas component

A claude prime global directive. Every UI element used anywhere in this repo, the
docs app included, must be a Canvas component (or one of the kit's primitives:
`View`, `Text`, `Pressable`, `TextInput`, `ScrollView`), never a hand-rolled
look-alike. (`Image` graduated from a primitive to a Canvas atom that wraps RN's
Image with boolean fit props, so it now counts as a Canvas component.) The rule,
in order:

- Need a control the kit already exports? Import and use it.
- The kit has no such component? CREATE IT IN THE KIT (`src/atoms` | `molecules` |
  `organisms`, with its skins/styles), export it, then use it. Add a changeset, since
  it ships in `@nannier/canvas`.
- A Canvas component almost fits but lacks a capability (an icon slot, a `ReactNode`
  cell, a prop, a variant)? EXTEND that kit component (backward-compatibly) rather
  than re-implementing it in the docs. (This is how `Button` got `iconLeft`/`iconRight`
  and `DataTable` got `ReactNode` cells.)

A hand-rolled button / badge / card / table / toggle / keycap / input in the docs is a
bug: replace it with the real component, or add/extend the kit component first. The
only bespoke UI allowed is genuinely docs-only infrastructure with no kit equivalent
(the playground/compare harness, the live-example frame, brand illustrations) plus the
authorized platform escape hatches. Why: the docs are the kit's own showcase and proof
of the API; a duplicated control both misrepresents how to build with Canvas and hides
a missing kit feature.

Examples are the one narrowing (the owner's 2026-09-23 decision): a docs example, a
pattern section or a catalog tile is shown only when an existing kit component fits
it. Never create a kit component just to satisfy an example; when nothing fits, the
example is not shown. The docs' page frame (the flat page backdrop and the frame
around the examples) is docs-only scaffolding under the same rule:
use a kit component wherever one fits, and never add one to the kit for the frame.
A real functional gap (a date field, a selection mode) is still built in the kit.

## Highly responsive

Canvas is highly responsive by default. Every component must adapt cleanly across
the full range of viewport sizes, from large desktop down to phone.
Responsiveness is a core requirement of every component, not an optional add-on.

Author desktop-first: lay out and size each component for the desktop case first,
then add the responsive variants that scale it down to tablet and phone. This is
the inverse of mobile-first.

### Sizing: the parent provides the bounds

A component never dictates its own width. Every component root declares a sizing
nature from `src/style/sizing.ts`, and the nearest layout container provides the
bounds, which is Bootstrap's contract (`.container` > `.row` > `.col-*` size the
box, `.form-control` is `width: 100%`):

- **FILL** (`useFillStyle` / `FILL`: `width:"100%"`, `flexShrink:1`, `minWidth:0`):
  fills a Column, shares a Row with hugging siblings (a field beside a button takes
  the remainder), splits a Row equally with other fill siblings, takes its own line
  in a wrap Row. Fields, cards, alerts, lists, tables, charts, feeds, forms, the
  calendar.
- **HUG** (`useHugStyle` / `useSizing({ block })`): the content's own width. Button,
  Badge, Chip, Kbd, ButtonGroup, Dropdown, Tooltip, QRCode, Stepper, InputOTP, the
  Typography code role; `block` turns the hug components that offer it into FILL.
  HUG resolves against the layout-axis context the kit containers publish:
  `alignSelf:"flex-start"` inside a stretching Column and nothing anywhere else,
  because Yoga ignores `width:"fit-content"` against a stretching parent and a bare
  `alignSelf` pins a Row child to the top of a centered Row (both verified on iOS).
  Never write a static `alignSelf:"flex-start"` on a component root.

Only the **layout containers** carry widths, from the one width scale (`widths` in
`src/style/tokens.ts`: Tailwind's `max-w` values copied by hand, `xxxs` 192 through
`page` 1280): `Container` (full width by default; a step caps and centers it, `start`
pins it), Row
children's `span={1..12}` (container-measured px cells with the gaps in the math,
`stacks` ignores spans once stacked), `Grid` tiles, and the shells and floating
overlays (Sidebar, FilterPanel, Dialog, AlertDialog, Popover, Command) that are
bounds providers for their own content. Non-layout components take `LayoutStyle`
for `style` (ViewStyle without width, min/max width, flex, and alignSelf), so a
width shim at a call site is a type error; the docs generator rejects the same keys
in a fence on any non-layout tag; and `test/design-rules-source.test.ts` keeps the
render-at-a-width pair (`{ width: N, maxWidth: "100%" }`) and off-scale caps out of
the kit. The one parent that still collapses `width:"100%"` is a content-sized cell
(a bare Column or Row inside a Row); `useFillStyle` warns there in development, and
a Select opts out because hugging its value is the toolbar cell (`.col-auto`).

The **measure axis** (`MeasureProps` in `src/style/sizing.ts`) is the one way a
component names a width of its own, and it is Container's cap moved onto the
component, not a width: the same step booleans (`xxxs` .. `page`) and `start`, on
Input, Textarea, Select, Autocomplete, Listbox, Slider, Progress, Field, Form,
Button, and ButtonGroup. `<Input sm start>` is FILL capped at 384 (`maxWidth`),
fluid below it, exactly what `<Container sm start>` around it gives; without a step
nothing changes. The precedence is Container's (narrowest wins, `stepOf` reads the
scale's own order), a step centers and `start` pins, and two rules follow from the
component not being a layout container: inside a Row only the cap applies
(`alignSelf` is the cross axis there), and on the hug components a step wins over
`block`. A new adopter extends `MeasureProps` and passes its props to
`useFillStyle` / `useSizing`; do not add a second width vocabulary (`narrow`,
`wide` as a field width, a pixel prop) beside it.

### The responsiveness system (three mechanisms, in order of preference)

1. **Intrinsic sizing** (default, zero JS): FILL or HUG on the component, bounds
   from the parent (a Container step, a Row span, a Grid cell), `minWidth` floors
   plus `flexWrap` (Stats). Zero re-renders, correct in any DEFINITE container,
   correct on frame one and on the server. Never give a component root a fixed
   width, and never make a parent content-sized where a fill child must resolve
   (the old `field-width.ts` post-mortem: a text field in such a parent re-sized on
   every keystroke; the docs stage is definite for exactly that reason).
2. **Container measurement** (components that switch layout): measure the
   component's OWN width via `useContainerBreakpoint` / `useMeasuredWidth` /
   `useContainerWidth` (`src/style/container.ts`), never the window; a component
   cannot know whether it is on a phone or in a 320px desktop panel. Render the
   `base` (desktop) variant on the unmeasured frame, unless the component seeds
   that frame from the viewport bucket (`seedViewport`, or `useContainerWidth`'s
   px fallback): the seed is withheld until hydration and follows a
   `BreakpointOverride`, and the measured width wins once it lands. Gate on
   `measured` only where the base variant is unrenderable (chart geometry).
3. **Viewport breakpoints** (window-level chrome only): `useBreakpoint`,
   `useFormFactor` (phone <= sm 640 / tablet <= lg 1024 / desktop above; the
   tier is the window width on every platform, so a narrow desktop window is the
   phone tier and a landscape phone usually the tablet tier (a 568 pt landscape
   iPhone SE stays phone), with no separate desktop-OS tier), `useResponsive`
   (`src/style/responsive.tsx`, one shared subscription, bucket-granular
   re-renders; width <= 0 resolves to `base`; SSR apps pass ThemeProvider's
   `ssrBreakpoint`). Only the Sidebar/FilterPanel drawer modes, AnchoredOverlay's
   phone-sheet presentation (design-language item 5, overlays become sheets on
   phones, and the owner's AO-6 decision) and app shells qualify. Pointer
   capability comes from `usePointerCoarse` / `useHoverCapable`
   (`src/style/pointer.ts`).

Layout at call sites: a measure is a `Container` step (never a `maxWidth` on a
component or a raw `View`); a two-up split is a Row of `span` children; equal-width
tiles that renumber columns are `Grid` (`minTileWidth` floor + `columns` cap,
container-measured); content-sized rows that stack at narrow widths are `Row stacks`
(+ `stackBreakpoint`); a hugging toolbar cell is a bare `Column` inside a Row.
Responsive props follow the boolean grammar (`stacks`, `responsive`) with
`BreakpointKey`-valued config props (`stackBreakpoint`, `drawerBreakpoint`);
`Responsive<T>`-valued component props are rejected (compose the public hooks
in app code instead), and so are per-breakpoint spans (a stacked Row is the
`col-12 col-md-6` idiom; finer reflow is Grid's). Rule of thumb: viewport for the
shell, container for the components, intrinsic wherever possible.

## Semantic prop styling

Semantic prop styling is the way to change a component's style, and Canvas does it
with flat boolean props. Each style choice is its own prop, named for the meaning
it carries; passing the prop turns it on. The prop name is the value.

Do this:

```jsx
<Button primary large>Save</Button>
<Button destructive>Delete</Button>
<Button ghost small>Cancel</Button>
<Card raised>...</Card>
```

Not this:

```jsx
<Button variant="primary" size="lg">Save</Button>
<Button tone="destructive">Delete</Button>
<Card elevation="raised">...</Card>
```

The boolean form reads like natural language ("a primary, large button") and is
the only accepted styling API. String-valued enum props (`variant="..."`,
`size="lg"`, `tone="..."`, `elevation="..."`) are rejected: do not add them and do
not document them.

### Axes

Style props are grouped into axes. Props on different axes are orthogonal and
combine freely; props within one axis are mutually exclusive, and you pass at most
one:

- Intent: `primary`, `secondary`, `destructive`, `ghost`, `outline`, `link`
  (pass none for the default look).
- Size: `small`, `large` (pass none for the default, medium size).
- Density: `compact`, `comfortable` (omit for the default density).
- State and layout, orthogonal booleans that stack: `loading`, `disabled`,
  `block` (full width), `rounded`, and the like.

So `<Button primary large loading block>` is four props drawn from four axes, all
applied together.

Glass is NOT a per-component axis: it is a theming-level surface mode, like the
light/dark scheme, and the `ThemeProvider` spells it in the same boolean grammar as
every component axis: `<ThemeProvider glass>` requests the role-appropriate material
where supported, and `<ThemeProvider solid>` requests the complete opaque appearance.
Passing neither uses **glass when native Liquid Glass is available** (iOS 26+ with
the optional `expo-glass-effect` module linked and Reduce Transparency off) and **solid
everywhere else**. `glass` wins if both are passed. The legacy
`surface="solid" | "glass"` value prop remains
supported for config-driven code holding a `Surface` value, and on the web the DOM
helper is `setSurface("glass")` / `setSurface("solid")`. The scheme axis speaks the
same grammar: `<ThemeProvider dark>` / `<ThemeProvider light>` force a scheme
(`dark` wins if both are passed), omitting both follows the OS appearance, and the
legacy `scheme` value prop is likewise supported. The palette axis too: `<ThemeProvider
cyan>` (or `mint`, `rose`, `amber`) paints the accent in that hue in either scheme, and
omitting them gives violet; precedence is cyan, mint, rose, amber, violet. In the CSS
hand-off a palette is one `--hue` on `data-palette`, on the root or any wrapper.
`ssrPalette` mirrors `ssrScheme`, and the web DOM helpers are `setPalette("mint")` /
`getPalette()`. The platform default is computed from
`liquidGlassAvailable()` (exported from the kit).

Eligible glass surfaces render through the shared material in one of four layers,
each with its own under-fill token (`glass-tint*` in `src/style/tokens.ts`,
`--glass-tint*` in `styles/tokens/colors.css`), from sheer to dense:

- **Functional** (`glass-tint`, the sheer tint): the floating shells and overlays,
  Navbar, TabBar, Sidebar, Dialog, ActionSheet, Drawer, Popover, Command, the
  calendar peek, and a Tabs track. They float above everything else.
- **Content** (`glass-tint-content`, denser, "legible first"): the panes, Card,
  DataTable, the lists, feeds, stats, description lists, grid-list tiles, board
  columns, calendars, code blocks, carousels, alerts, empty states, the charts, the
  bordered FilterPanel, and the docs stage. A tinted pane (a selected Card, a toned
  Alert) passes a `tint`.
- **Control** (`glass-tint-control`, the bright "puck"): every control that paints a
  surface of its own, the field boxes (Input, Textarea, Select, Autocomplete,
  PhoneInput, Stepper, InputOTP), Button, ButtonGroup, Tabs pills, Chip, Badge, Kbd,
  Progress rails, Steps circles, the Slider knob, the neutral Avatar tile (an initials
  disc paints its identity gradient, like a photo). A BRAND fill (a primary or
  destructive Button, a selected tab, page, day or step) is brand-tinted
  glass: `brand={tokens.primary}`, whose under-fill `brandTint` keeps as sheer as its
  ink's WCAG 4.5:1 allows (on iOS 26 it is the GlassView's own `tintColor`). A toned
  WASH (a soft Badge, a coloured Chip, a toned Alert) is its own soft wash, the pane's
  `tint` in place of the layer's, under the same ink as in solid mode. Status tones
  use `statusColors`, and free Chip hues use the hand-off's OKLCH wash, edge and ink
  in `hueChip`. Controls that stay bare include ghost and link Buttons, web outline
  Buttons, and Pagination's resting pages, arrows and rows-per-page trigger.
  The v4 web secondary Button paints a raised neutral well. Radio, Checkbox and
  Switch are small marks inside content and draw their solid look on every
  platform, with no pane and no rim (a checked mark its solid brand fill, an unchecked
  ring, box or off track its solid boundary, the Switch knob its own colour). A Radio
  `card` tile is a content pane, as a selectable Card is.
- **Dense** (`glass-tint-dense`, the densest tint): the surfaces a user reads and
  acts on, the option lists (Dropdown, Select, Autocomplete, RowMenu, the SplitButton
  overflow, the PhoneInput country list, AvatarMenu), AlertDialog, Tooltip, the
  Android Toast snackbar, and the chart value flag. AnchoredOverlay selects it
  with `dense`. The inverse Tooltip bubble and Android Toast use
  `inverseDenseTint` when their material is active. Web and iOS Toast use a
  floating card on the functional layer.

Those surfaces render through the shared `GlassSurface` primitive
(`src/style/glass-surface`). The shared resolver selects the platform renderer.
Web frost uses the hand-off's tint, `blur(20px) saturate(1.6)` backdrop and 1 px
rim. iOS uses `expo-glass-effect` for eligible Liquid Glass surfaces and
`expo-blur` for frost. Android prefers Canvas's capture frost on a safe native
target and can use compatible `expo-blur` integrations. Unavailable material or
a missing required target resolves to the complete solid skin. Pass `GlassSurface`
the skin's shape style and its `layer`. When the material renders, it replaces
the fill and resting border. Where the node
that paints the surface also owns something else (a Pressable's tap, ripple and dim,
a live region, a native TextInput), keep that node and render a `GlassPane` (the same
material as a sibling BEHIND its content, `layer` + `shape` + optional `tint` /
`brand`) as its first child, with `paneStyle` dropping the node's own fill under glass
and trading a resting border for padding of the same width, so the pane covers the
node's whole solid footprint while a state border stays a border over it; a TextInput
beside a pane takes `PANE_SIBLING_INPUT`. Fills INSIDE a glass surface (a hovered or
selected row, a header band, a stripe, a code pill, a placeholder) go through
`innerFill` / `withInnerFill`, which turn the opaque `muted` / `secondary` / `accent`
roles into ink tints under glass so they never sit as opaque patches on the material.
A state border (a focus ring, an error edge, an open trigger, the current step) stays
over the pane; a resting hairline drops, the material's rim is the edge. In solid mode
every one of these renders nothing extra: `GlassSurface` is the plain box, `GlassPane`
renders null, `paneStyle` and the inner fills return the skin's own style, so the
solid tree is byte-identical to the pre-glass one. Under Reduce Transparency or
Increase Contrast every layer degrades to its opaque token
(`styles/tokens/surface.css` and the accessibility ladder in
`glass-surface.shared.tsx`).

The material contract is role-based, not component-name-based. In glass mode,
intentional content panels and text-entry wells use stable static glass; functional
controls, navigation and overlays may use Liquid Glass. Persistent content, text,
icons, images and chart marks never acquire liquid deformation. Layout wrappers and
deliberately unfilled variants inherit their surroundings without another pane.
The semantic `card` and `popover` tokens stay opaque in every mode; shared material
rendering owns glass fills instead of rewriting those tokens.

Keep role, density, renderer capability and motion separate. Use supported native
Liquid Glass through `expo-glass-effect` on iOS where appropriate, supported native
frost through `expo-blur`, Canvas's own Android capture module (`android/`; see One
package) on Android 12+ (Expo SDK 57), and the shared web material paths. Android blur requires
safe live backdrop ownership; no material may sample itself. A browser skin preview is
not native evidence, and tint without blur is not proof of a native material.

Solid is a complete primary appearance and fallback: opaque fill, matching
foreground/state colors, boundaries and elevation. A resolved solid surface mounts
no glass capture, refraction, specular layer or droplet animation. Missing or unsafe
material capability must restore that complete treatment, preserving layout, refs,
focus, input values, open state and scroll position in both mode directions.
Reduce Transparency and Increase Contrast require readable opaque treatment;
Reduce Motion removes nonessential fluid motion without requiring opacity by itself.

Prefer native feedback. Native Liquid Glass may remain still; custom press swelling
or connected splitting/merging is not implied by a click handler, and solid mode keeps
its native feedback. `tools/materials/manifest.ts` records the intended role and
verification obligation of every public renderable. `bun run check:materials`
reconciles it with exports and docs routes; inventory coverage is not an
implementation or runtime-verification pass.

Do not add a per-component `glass` prop and do NOT hand-paint glass (backdrop-filter,
specular edges, a translucent fill of your own) onto individual components: route a
new surface through `GlassSurface` or `GlassPane` with the layer it belongs to, and
its inner fills through `innerFill`. The modal scrim (`scrimFill`, the `scrim` token) is
no surface. When web glass is active, the scrim uses the hand-off's 2 px blur
(`WEB_FROST.scrimBlur`, through `useScrimFrost` or `useHeldScrim`). Solid mode
and native scrims use a plain dim. The web form Dialog separately renders its
authored 2 px veil in both surface modes where supported. `test/glass-tint.test.tsx`,
`test/glass-controls.test.tsx` and `test/dense-overlays.test.tsx` pin the layers, the
legibility floors and the solid-mode byte identity.

### Conflicts

Any boolean can be passed, so an axis may receive more than one (for example
`<Button primary ghost>`). Each component defines a fixed precedence order per
axis and resolves to the single highest-precedence prop that is set; it never
stacks two intents or two sizes. Document that precedence in the component's entry,
and prefer not to pass conflicting props at the call site.

### Resolution

Each boolean maps to a curated internal set of React Native style objects: the
per-platform skin functions in the component's `*.styles.ts` files, built from the
design tokens. Canvas reads the active booleans, applies the axis and precedence
rules above, and produces the final style. Components consume these props
internally; they do not forward unknown style props to the underlying host
element, and consumers never pass raw style overrides to restyle a component.

Every visual variation a component supports must be exposed as a boolean prop on
one of these axes.

## No styling escape hatches

There is no styling escape hatch in Canvas, period. A component's look and its
in-context layout come from its semantic boolean props (see "Semantic prop
styling") and from the kit's own layout primitives, never from a raw `style={{…}}`
override at the call site.

Banned at every call site (app code, the docs, AND the kit's own `.md`
examples, which are the showcase):

- Restyling through `style`: `backgroundColor`, `borderWidth`/`borderColor`,
  `borderRadius`, `color`, `fontSize`/`lineHeight`/`fontWeight`/`letterSpacing`,
  `opacity`, shadows, gradients, and the like, to change how a component or
  primitive looks.
- Re-spacing / repositioning through `style`: `margin*` (including negative
  margins), `padding`, `gap`, absolute positioning, and hand-set `width`/`height`
  to nudge a component around (e.g. `marginLeft: -12` to overlap avatars).
- Hand-composing a missing widget out of a primitive + raw style: a chip, pill,
  tag, card, identity row, avatar stack, "+N" overflow counter, divider, and so
  on.

Reaching for a style shim is a signal, not a solution: it means the kit is
missing a capability. The fix is always to add that capability to the kit and use
it, never to shim at the call site:

- Missing a visual variation? Add the semantic boolean prop to the component.
- Missing an arrangement? Use or extend a layout primitive (a `Row`/`Column` with
  a `tight`/`snug`/`relaxed`/`loose` gap and boolean alignment, an avatar group
  with overlap), never a hand-rolled `flexDirection` + `gap` + `margin` `View`.
- Missing a composite (chip, identity row, avatar group, icon tile)? Add it to
  the kit per "Dogfood the kit" above, then use it.

This extends the "Resolution" rule ("consumers never pass raw style overrides
to restyle a component") to ALL styling and layout, and it binds the kit's own
`.md` examples: an example that hand-shims is a bug. No component may expose a
`style` prop documented as an "escape hatch"; where one existed (`Avatar`'s
overlap margin), the real capability replaced it (`AvatarGroup` owns overlap).

This is the STYLING escape-hatch ban. It is separate from, and additional to,
the ban on web-only DOM/CSS platform escape hatches in the
"React-Native-everywhere principle" above.

## Components own their label anatomy

A component is the parent node of everything it labels. When a control carries
text, the text goes through the control's own API, never beside it: the title is
`children`, the muted secondary line is the `description` prop (a ReactNode).
The component owns the label typography, the stacked title/description column,
the alignment of its indicator to the first text line, and the whole-row tap
target. Checkbox, Radio, and Switch all follow this contract; it is the standard
for any future control that pairs an indicator with text (an option row, a
selectable card, a chip with a sublabel).

Do this:

```jsx
<Checkbox defaultChecked description="Get notified when activity happens.">
  Email notifications
</Checkbox>
```

Not this:

```jsx
<Row snug alignStart>
  <Checkbox defaultChecked />
  <Column tight>
    <Typography small medium>Email notifications</Typography>
    <Typography tiny muted>Get notified when activity happens.</Typography>
  </Column>
</Row>
```

The hand-composed form is a bug wherever it appears (app code, docs examples,
templates), except inside an intentional Don't fence: it splits the tap target
(only the box toggles), drifts from the control's canonical type scale, and
hides a missing kit capability. If a control lacks the text slot the design
needs (a description, an inline hint, a trailing detail), add it to the kit
component per "Dogfood the kit" (backward-compatibly, following the
`description` precedent), then use it. This extends "Dogfood the kit" and "No
styling escape hatches":
those ban rebuilding a component's look; this bans rebuilding a component's
anatomy around it.

## Motion: v4 reference timing and verification

The 2026-10-29 v4 decision supersedes the September removal of decorative motion.
Implement the hand-off's entrances, loops, selection thumbs, pointer tilt and press
springs with its exact periods, delays and cubic-bezier curves. Run continuous animation
outside React's render cycle (Reanimated shared values/worklets, native drivers or the
existing compositor loop primitive). Cancel work on unmount and honor the live Reduced
Motion preference. Keep long-running illustration loops distinct from functional
transitions; the old 100–700 ms rule does not constrain reference illustration timelines.

Hover feedback remains skin-owned. Verify pointer, touch and reduced-motion states at
runtime. Static captures prove geometry only; record or sample a complete cycle when
judging motion. Historical `df-*` cards document the former design and do not overrule
v4 reference evidence.

Effects that remain judged by eye (the glass material and its frost, a gradient, a
new functional transition) still go through the global `tuning-harness` skill:
record the reference first and write its card, harness for the inner loop, land the
effect on the shipped surface (the docs page or app screen the user opens, in the
mode they will see) and compare against the card, blind, until nothing differs; log
every run, docs screenshot last. In this repo the harness is the hidden `/testing/*`
routes under `docs/src/app/(home)/testing/`, rendering the fixture bodies in
`smoke/src/testing/` (shared with the sealed smoke app); the material
one is `/testing/materials`, the hover one `/testing/hover`, the identity disc one
`/testing/avatar`. The tunables live in one table per effect, never in a public
value prop. The evidence log is `tools/native/liquid-motion.md`: its sections
up to the removal are HISTORY of deleted code, its `## References` section keeps the
`ios-native-menu` card (local strips under `tools/native/reference/`) as the record of what
that work was judged against, and every row under a version 2 table names its
`Surface` and its `Versus reference` verdict. `.tuning-harness.json` at the repo root
(version 2) lists the tunable files in `sources`. The local pre-push hook invokes
the gate when the global tuning-harness skill is installed. A push whose
newest tunable change has no evidence row in or after it is refused, and so is a row
with an empty `Surface` or `Versus reference` cell or a `matches` written on a harness
route. A pure refactor of those files with no visual change carries the commit
trailer `Tuning-evidence: unchanged`. A report may claim an effect is done or
matches only from a shipped-surface row with no open difference; open differences
lead the report, and a card item that cannot be matched goes to the user as a
decision, never into the log as "by design".

## Preview links on every completed piece of work

Whenever a piece of work is complete, end the report with a "Preview" block of three
clickable links (Web, iOS, Android) that open the feature on each platform, so it can
be eyeballed without hunting for the route. This is in addition to (not a replacement
for) the "Visually inspect UI after changes" global directive; the links are how the
user jumps straight to what changed.

All three are real `http://` links, so every one is clickable from a terminal (a raw
`canvas://` deep link is not: the OS looks for a Mac handler and never reaches a
simulator). The native two point at the local preview opener started by `bun run dev`
(`docs/scripts/preview-server.mjs`), which runs the deep link on the booted simulator
or emulator via `simctl` / `adb`.

Resolve the feature's docs route first, then emit exactly these three links. The route
is the expo-router path in `docs/src/app`, most commonly `components/<slug>` (where
`<slug>` is the component name, e.g. `components/button`), and otherwise
`patterns/<slug>`, `templates/<slug>`, `tokens/<name>`, or a home route such as
`theming`. Substitute the route for `<route>`, and format each as a Markdown link so
it is clickable:

- **Web**: `http://localhost:8081/<route>` (loads the docs in the browser)
- **iOS**: `http://localhost:8790/ios?route=<route>` (opener runs it on the booted iOS simulator)
- **Android**: `http://localhost:8790/android?route=<route>` (opener runs it on the booted Android emulator)

The links are route-only by default. When the work is judged in one look (the mint
palette, the dark scheme, solid or glass), each link may also carry an optional look
query naming any of `scheme` (`light` | `dark`), `surface` (`solid` | `glass`) and
`palette` (`violet` | `cyan` | `mint` | `rose` | `amber`): `?scheme=light&palette=mint` after the route on the Web
link, and `&scheme=light&palette=mint` after the route on the iOS and Android links
(`http://localhost:8790/ios?route=components/button&scheme=light&palette=mint`). An
axis left out takes the exported look (dark, glass, violet) on a cold launch or a fresh web
load, and keeps the running app's choice on a link opened while it runs. The opener refuses a value outside an
axis's set instead of dropping it, and the app takes the look both on a cold launch
and from a link opened while it runs (`docs/src/theme/docs-theme.tsx`). The palette
applies in either scheme.

These assume `bun run dev` is running in `docs/` (it starts Metro on 8081 and the
opener on 8790) and, for the native two, a simulator/emulator booted with the Canvas
docs dev app installed. If the opener cannot reach a device it returns the exact
`xcrun` / `adb` command to run by hand.

If the completed work does not map to a docs route (pure tooling, CI, build, or an
internal refactor with no screen), say so in place of the block rather than inventing
a link. When several routes are affected, list a block per route.

## Local consumer linking: node_modules overlay in dev, npmjs package in prod

Consuming repos (dashboard, auth, site, deploy, DarkFactory) overlay their
`node_modules/@nannier/canvas` with a REAL-directory copy of this checkout's
package.json, `dist/`, and `styles/`, stamped with an `.origin` file naming
this checkout (their guarded `postinstall` does the copy). A symlink is not
an option: Next 16 Turbopack refuses to resolve a node_modules symlink whose
realpath is outside the consumer's repo. Real directories in node_modules ARE
live-watched (Turbopack and Metro natively; DarkFactory's webpack needs its
two conditional overrides), so no aliases or extra links are involved.

- When editing canvas alongside a consumer, keep `bun run dev` running here.
  It watches the web and native builds and runs `scripts/dev-sync.ts` to
  mirror `dist/`, `styles/` and package metadata into registered sibling
  overlays whose `.origin` points at this checkout. These consumers resolve
  built output. The docs app uses its own live-source symlink described in
  [docs/README.md](./docs/README.md).
- The overlay is a local-dev mechanism only. Consumers pin the published
  npmjs version in their package.json, and CI/prod installs that real package
  because no sibling checkout exists there. Never switch a consumer's
  dependency to `link:`/`file:`, and never commit anything under
  node_modules.
