# How a Canvas kit component is built and registered

Audience: an engineer adding one AI-chat component (modelled on shadcn.io AI components: reasoning,
tool call, sources, prompt input, message scroller and so on) to the Canvas React Native kit,
one component per phase. Every path is relative to the repository root
`/Users/bnannier/Workspaces/canvas`. Citations are `path:line` as read on 2026-12-05 at HEAD
`9f8fa0f0f`; line numbers drift, so re-grep the symbol if a line is off.

How to read the status words in this brief:
- **Verified** means I read the source or test that says it.
- **Inferred** means I read part of it and concluded the rest.
- **Not checked** means I did not read it. Treat that as an open question, not as a rule.

I did not run any generator, build or test while writing this, so every "this fails" is read from
the enforcing code, not observed.

Two facts that most change an AI-chat plan, before the detail:

1. **The kit contains no Reanimated.** `grep -rln react-native-reanimated src` finds 0 files. Kit
   motion is React Native's own `Animated`, `LayoutAnimation`, the kit's loop primitive
   (`src/style/loop.tsx`) and CSS transitions on the web. Reanimated, gesture-handler and worklets
   are `docs/` dependencies only (`docs/package.json`). CLAUDE.md's "Reanimated/RN/SVG drawing"
   allowance is for docs-only artwork, not for kit components. Do not add a kit peer dependency
   (`package.json` `peerDependencies` has only expo-blur, expo-clipboard, expo-glass-effect,
   expo-modules-core, expo-video, react, react-native, react-native-qrcode-svg,
   react-native-safe-area-context and react-native-svg; most are optional).
2. **A component the v4 hand-off does not list is a "repository component"** and needs a
   declaration in `tools/v4/repository-components.ts` before the docs build, the Library index and
   the section page will accept it. Today only `flow-editor` is one. Chat, Wizard, Video, Collapsible,
   CodeBlock and Accordion are in the hand-off (see section 10). Most of the ~44 AI components
   will not be, so plan for this step in every phase.

---

## 1. File anatomy of a component

### 1.1 Where it lives

A component is a directory `src/<tier>/<dir>/` where `<tier>` is `atoms`, `molecules`, `organisms`
or `charts`. The tiers are enumerated in `tools/docgen/pages.ts` and `tools/materials/types.ts:4`.
The docs `category` in `docs/src/core/data/components.ts` is the capitalised tier (`"Atoms"`,
`"Molecules"`, `"Organisms"`, `"Charts"`), and `tools/materials/check.ts` fails if the manifest tier
and the docs category disagree.

Pick the tier by composition, matching the exemplars:
- atom: `src/atoms/badge`, `src/atoms/chip`.
- molecule: `src/molecules/collapsible`, `src/molecules/accordion`, `src/molecules/code-block`.
- organism: `src/organisms/chat`, `src/organisms/flow-editor`.

### 1.2 File kinds (Verified by listing every directory named in the task)

| File | Role | Required? |
| --- | --- | --- |
| `<dir>.tsx` | Web entry. Web bundlers resolve it and Metro falls back to it. One line: `export const X = createX(webSkin)`. | Yes |
| `<dir>.ios.tsx` | iOS entry. Same shape with `iosSkin` and iOS parts. Metro picks it by extension. | Yes (the census below has 102 `.ios.tsx` against 106 `.shared.tsx`) |
| `<dir>.android.tsx` | Android entry. | Yes |
| `<dir>.shared.tsx` | The shell: props interface, Skin interface (sometimes), axis resolvers, `createX(skin, parts)`. All logic lives here once. | Yes |
| `<dir>.styles.ts` | `webSkin`, `iosSkin`, `androidSkin` objects (and the Skin interface when not in the shell). | Yes for any component that paints (75 of 106 have one) |
| `<dir>.md` | The docs source. Parsed by `tools/docgen`. | Yes (108 `.md` files) |
| `<dir>.logic.ts` | Pure logic with no React, unit-testable. Exemplars `chat.logic.ts`, `flow-editor.logic.ts` (5 in the kit). | Optional |
| `*.accessibility.ts`, `*.reference.tsx`, `*.activity.tsx`, `*.controls.tsx`, `*.glyphs.ts`, `tokenize.ts`, `chip-context.ts`, `chip-group.tsx`, `chat-scroll.ts`, `markdown.*` | Free-form helpers named for their job. | Optional |

The file-suffix census across `src/{atoms,molecules,organisms,charts}` was: 106 `.shared.tsx`, 103
`.android.tsx`, 102 `.ios.tsx`, 75 `.styles.ts`, 108 `.md`, 5 `.logic.ts`, 3 `.accessibility.ts`.
There are no `*.axes.ts` files anywhere (`find src -name '*.axes.ts'` is empty).

`.agents/skills/canvas-new-component/SKILL.md` describes the same recipe. It is **partly stale**: it
mentions `check:nav` as `cd docs && bun run check:nav` (the script exists as `docs/package.json`
`check:nav`, so that part is live) and `raw-md.ts` (I could not confirm that file still exists), and
it lists only four registration places. Section 14 is the current, longer list.

### 1.3 The three entries are thin (Verified)

`src/molecules/collapsible/collapsible.tsx:1-6`:

```ts
import { createCollapsible } from "./collapsible.shared.js";
import { webSkin } from "./collapsible.styles.js";

// Web Collapsible (the base; web bundlers resolve it, Metro falls back to it).
/** A single disclosure: a header that shows and hides one content panel. */
export const Collapsible = createCollapsible(webSkin);
export type { CollapsibleProps } from "./collapsible.shared.js";
```

`collapsible.ios.tsx` is the same with `iosSkin`; `collapsible.android.tsx` with `androidSkin`.
Imports use the `.js` suffix on every relative path (ESM).

**JSDoc summary placement.** Every public value needs a JSDoc summary on its declaration in the
**web entry** (the `/** ... */` directly above `export const Collapsible`). `tools/api/README.md`
says a summary on a re-export, or on a destructured binding, "never reaches that hover, so it does
not count". For a multi-component entry each export gets its own one-liner (see Chat below).

### 1.4 `createX(skin, parts)` and platform entry injection (Verified)

The shell is a factory so one body renders three looks:

- `createCollapsible(skin)` at `collapsible.shared.tsx:196`.
- `createAccordion(skin, parts: { Card?: typeof WebCard } = {})` at `accordion.shared.tsx:210`.
- `createFlowEditor(skin, parts: FlowEditorParts)` at `flow-editor.shared.tsx:137`, where
  `FlowEditorParts = { Button, Select }` (112-115).
- `createChat(skin, { Button = WebButton, Textarea = WebTextarea, Spinner = WebSpinner, Chip = WebChip,
  Radio = WebRadio, RadioGroup = WebRadioGroup, Checkbox, FormSection, Switch, Card, DataTable, Divider })`
  at `chat.shared.tsx:222`.

**The rule:** when a component draws another kit component that differs per platform (Button,
Select, Textarea, Card, Chip, Switch and so on), it takes that component as a **part**. The shell
defaults each part to the **web** build. Each platform entry passes the platform build, importing it
by its literal `.ios.js` or `.android.js` path.

`src/organisms/flow-editor/flow-editor.ios.tsx:1-14`:

```ts
import { createFlowEditor } from "./flow-editor.shared.js";
import { iosSkin } from "./flow-editor.styles.js";
import { Button } from "../../atoms/button/button.ios.js";
import { Select } from "../../atoms/select/select.ios.js";

// No platform ships a node-graph editor, so the canvas and cards are the web look (the skin
// is the web skin); the toolbar composes the ios Button and Select. The literal .ios
// imports are required for the web docs three-up, where a barrel import resolves the web builds.
export const FlowEditor = createFlowEditor(iosSkin, { Button, Select });
```

Why literal `.ios.js` imports: on a device Metro resolves by extension, but the **web docs** show
iOS and Android by importing those files by literal path. A barrel import in a browser bundler only
ever resolves the web file. `docs/scripts/check-platform-skins.ts:1-14` explains the failure mode.

`test/design-rules-shells.test.ts` (read in full) holds the seams:
- a `*.shared.tsx` shell never imports a platform file (`.ios`/`.android`);
- a component that looks different per platform may be used inside another shell **only as a part**;
- `Platform.OS` appears only in a listed set of mechanisms (`PLATFORM_MECHANISMS`);
- the window is read only by the listed chrome modules (`WINDOW_READERS`).

"Looks different" is defined once by `tools/skins/divergence.ts` (see 2.4): a build that is an
identity alias of the web skin is **not** divergent; a skin object of its own, or a spread of the web
skin with overrides, **is**; so is a build that injects a part that is itself divergent.

So an AI-chat component that composes `Button`, `Textarea`, `Card`, `Chip`, `Select`, `Popover` or
`Dropdown` must declare those as `parts` and thread the platform builds through all three entries.
A component that composes only atoms that alias the web skin (Typography, Badge, Divider, Icon,
Avatar and AvatarGroup) can import them directly. The exact list of which kit components are
divergent is `docs/src/core/platform-skins.ts` (the `ios: {` and `android: {` tables at
lines 132 and 152).

### 1.5 Multi-component directories (Verified)

One directory can export several components. `src/organisms/chat/chat.tsx` calls
`createChat(webSkin, { ... })` once, which returns `{ Chat, ChatThread, ChatMessage, ChatComposer }`,
then exports each with its own JSDoc one-liner. It also exports `Markdown` from a second factory,
`createMarkdown(markdownSkin, { Checkbox, DataTable, Divider })`. `chat.ios.tsx:1-30` shows the same
for iOS. All of those names share the one docs page `components/chat`, one `.md`, and one materials
family `chat` (`tools/materials/manifest.ts:7-11`).

Consequences for AI-chat phases:
- Companion exports (`ChatMessage`, `ChatThread`) are `kind: "component"` in the API manifest and each
  needs its own materials entry; their types are `kind: "type"` with the page's docs route.
- A pure layout part that is not meant to stand alone is `kind: "part"` (`BreadcrumbItem` has no `docs`).
- Do not start a second directory for a sub-part unless it deserves its own docs page.

### 1.6 `.logic.ts` and tests

Put geometry, reducers, text parsing and anything pure into `<dir>.logic.ts` and unit-test it directly
(`test/flow-editor.test.tsx` imports `fitFlowCamera`, `flowEdgeGeometry` and so on straight from
`flow-editor.logic.ts`). `chat.logic.ts` exports `chatThreadRows`, `chatAtBottom`, `chatSubmitsOnEnter`.
Export the `.logic` types from the entries (`flow-editor.ios.tsx:14` re-exports `FlowNode` etc.).

---

## 2. Skins and styles

### 2.1 The skin interface (Verified)

A skin is a typed object of **numbers, strings and functions of `ColorTokens`**. The shell resolves
state, accessibility and structure; the skin supplies shape, sizing, type, insets and press feedback.
`CollapsibleSkin` is at `collapsible.shared.tsx:53-125`. Its members include `pressedOpacity: number | null`,
`disabledOpacity`, `ripple: ((t: ColorTokens) => {color, borderless}) | null`, `focusRing?: ViewStyle`,
`chevronSize`, `chevronGlyph`, `chevronSpinTo`, and style functions such as `container()` and
`cardContainer(t)` that take the token set and return a `ViewStyle`.

Where the Skin interface lives varies: in the shell for Collapsible (`collapsible.shared.tsx`), in the
styles file for Chat (`chat.styles.ts`, `ChatSkin`) and FlowEditor (`flow-editor.styles.ts`,
`FlowEditorSkin`). Either is fine. A component with no per-platform difference still has an interface
so the three entries share the shape.

### 2.2 Tokens, theme, type roles

- Read tokens in the shell with `useTheme()` (`src/style/theme.tsx`), which returns `{ tokens, dark,
  surface, ... }`. `ColorTokens` is declared at `src/style/tokens.ts:12`; `colorsFor(palette, scheme)`
  at `tokens.ts:418`. Skin functions receive `tokens` as the `t` argument.
- Never hardcode a colour. Use token roles (`card`, `border`, `muted`, `foreground`, `subtle-foreground`,
  `primary`, `ring`...).
- **Corners.** `shape` per platform at `tokens.ts:869` (web: control 10, field 10, card 16, dialog 20,
  menu 16, sheet 22, checkbox 5, pill 9999, tile 12; iOS and Android have their own rows).
  `platformShape` (`src/style/platform-shape.ts`) holds role-named corners that only one platform or
  only the kit draws (`platformShape.web.disclosureCard`, `.chatNotice`, `.composer`, `.bubble`).
  **A bare radius number fails a test** (see 13.4): read a role.
- **Type.** `typeRoles` in `src/style/type-scale.ts`: display 56, h1 44, h2 34, h3 26, h4 21, h5 17,
  lead 19, body 15, small 13, caption 12, tiny 11, plus mono, eyebrow, tag, statValue. Display
  (Bricolage Grotesque) is web-only. Mono is `MONO_FONT`/`TERMINAL_FONT` in `src/style/mono.ts`.
  Render text with the kit's `Typography` or `Text` (never React Native's: `test/design-rules-source`
  "text paints in the theme's face" fails on `import { Text } from "react-native"` in a component tree).
- **Spacing, radius, shadow.** `spacing`/`radius`/`fontSize` scales in `tokens.ts`; `shadow(level, tokens)`
  in `src/style/shadow.ts` (sm/md/lg ladder).
- **Status colours.** `statusColors(tokens, tone)` returns `{ ink, wash, dot }`
  (`src/style/status.ts`). Use it for success/warning/error/info tool-call states.
- **Free hues.** `hueChip(hue, tokens, dark)` plus `HUE_ANGLE`/`HUE_CHIP` at
  `src/atoms/chip/chip.shared.tsx:332-338`.
- **Floors.** No rendered text under 9.5 px (`test/design-rules-source.test.ts:42`). Under 12 px a text
  must declare a reading role in `tools/tokens/type-roles.ts` (see 13.4).

### 2.3 Two real examples of iOS and Android reusing the web skin

**Example A, a native skin that is a spread of the web skin** (counts as "its own" look):
`src/molecules/collapsible/collapsible.styles.ts:199-206`:

```ts
export const androidSkin: CollapsibleSkin = {
  ...webSkin,
  pressedOpacity: null, // Android uses a ripple instead
  headerHover: undefined,
  // M3 state-layer ripple, routed through the shared surfaceRipple helper...
  ripple: (t) => surfaceRipple(t),
};
```

Its `iosSkin` (145) is a full object of its own (`iosInsetGroupedCard` container, 17 pt title, 15 pt
chevron, press dim 0.8). The file header (lines 9-32) records, per platform, what the skin matches and
why Material 3 has no expansion panel.

**Example B, a pure alias** (counts as "the web build"):
`src/organisms/flow-editor/flow-editor.styles.ts:119-120`: `export const iosSkin = webSkin; export const androidSkin = webSkin;`.
The same two lines end `chat.styles.ts:145-158`, `badge` styles and `code-block.styles.ts:509-510`, and
`accordion.activity.styles.ts:7-9`.

Chip is the mixed case: `iosSkin = webSkin`, own `androidSkin` object.

**Which to choose for an AI-chat component:** if neither platform ships a control for the job (PLATFORM-REFERENCES
`(none: ...)` cells; true of Chat, FlowEditor, Collapsible on Android), alias the web skin on both and write
the PLATFORM-REFERENCES row as `Shared` (see 13.3 and 14). Only draw an iOS or Android shape where the row
cites a real control. CLAUDE.md item 4 states the rule.

### 2.4 How the repo judges "looks different" (Verified header)

`tools/skins/divergence.ts` is the single reader behind `check:skins`, the shells gate, audit facts and
the platform-references guard. A built export diverges when it builds from its own skin object (a spread
with overrides included) rather than an identity alias, or when it injects a platform part that itself
diverges. A form it cannot resolve counts as divergent. `docs/scripts/check-platform-skins.ts` then
requires that every divergent export is registered in `docs/src/core/platform-skins.ts`, and that every
registered name is divergent.

---

## 3. Sizing

Source: `src/style/sizing.ts` (header 1-34 explains the whole model).

- **FILL** (`FILL = { width: "100%", flexShrink: 1, minWidth: 0 }`, `sizing.ts:46`): fills a Column, shares
  a Row, takes its own line in a wrap Row. Use for fields, cards, lists, tables, charts, feeds, forms,
  conversation surfaces. Hook: `useFillStyle(componentName, measure?, options?)` (`sizing.ts:244`).
  Exemplars: `useFillStyle("Collapsible")` at `collapsible.shared.tsx:213`; `useFillStyle("ChatMessage")`
  at `chat.shared.tsx:457`, `"ChatThread"` 509, `"ChatComposer"` 585.
- **HUG** (`useHugStyle()`, `sizing.ts:150`): content width. Returns `alignSelf: "flex-start"` only inside a
  stretching Column. Badge uses it (`badge.shared.tsx:371`). Never write a static `alignSelf: "flex-start"`
  on a root. `useSizing({ block })` turns hug components into FILL.
- **`LayoutStyle`** (`sizing.ts:264`) = `ViewStyle` minus width, minWidth, maxWidth, flex, flexBasis,
  flexGrow, flexShrink, alignSelf. A non-layout component's `style` prop is `LayoutStyle`, so a width shim
  at a call site is a type error.
- **`MeasureProps`** (`sizing.ts:162-179`): the Container step booleans `xxxs`..`page` plus `start`, on
  Input, Textarea, Select, Autocomplete, Listbox, Slider, Progress, Field, Form, Button, ButtonGroup.
  Adopt it by extending `MeasureProps` and passing the props to `useFillStyle`/`useSizing`. Do not invent a
  second width vocabulary. The `widths` scale is in `tokens.ts` (xxxs 192 ... page 1280).
  `tools/axes/registry.ts:157` has a `MEASURE_COMPONENTS` list that documents which components carry the axis;
  I found no test that forces an entry there (not checked further).
- **Fixed widths fail a test.** `test/design-rules-source.test.ts:281` forbids `width: N, maxWidth: "100%"`;
  `:292` requires every numeric `maxWidth` to be a step of `[192, 256, 320, 384, 448, 512, 576, 672, 768, 896,
  1024, 1152, 1280]`. Shells that own a rail width (`sidebar.styles.ts`, `filter-panel.styles.ts`) are the only
  listed exceptions.

Container measurement for internal reflow (`src/style/container.ts`): `useMeasuredWidth` (line 65),
`useContainerWidth` (88), `useContainerBreakpoint` (111), `containerProbe` (45). Chat measures its own width
(`chat.shared.tsx:519`, `590`). Render the desktop (`base`) variant on the unmeasured frame; gate on `measured`
only where the base variant cannot render (chart geometry).

Viewport hooks (`src/style/responsive.tsx`): `useBreakpoint`, `useResponsive`, `useFormFactor` (phone <= 640,
tablet <= 1024). **Only window-level chrome qualifies** (Sidebar/FilterPanel drawer modes, AnchoredOverlay's
phone-sheet, app shells). A message list, a prompt input or a tool-call card must measure its container, not
the window. `Responsive<T>`-valued props and per-breakpoint spans are rejected by design.

Root nature for AI-chat components, as a starting guess (a design call, not a repo rule):
- prompt input, message scroller, conversation, suggestion list, sources list, tool-call card, reasoning
  block, code artifact: FILL.
- model-name chip, inline citation, branch selector, token-usage badge, shimmer text: HUG.

---

## 4. Props grammar

Rule (CLAUDE.md "Semantic prop styling"): every style choice is its own **flat boolean**. `variant="..."`,
`size="lg"`, `tone="..."` are rejected. Axes are orthogonal; within one axis you pass at most one, and the
component resolves the highest-precedence set boolean. Typical axes: intent, size (`small`, `large`), density
(`compact`, `comfortable`), plus stacking state booleans (`loading`, `disabled`, `block`, `rounded`).

### 4.1 What the repo actually does (Verified)

There is no migrated component. `src/style/axis.ts` offers `axis()` and `pick()` (lines 64-100) and
`test/design-rules-source.test.ts:572` has `MIGRATED: string[] = []`. Every kit component resolves axes with
a **hand-rolled first-match function** that lives in the shell (or its helpers), is exported, and is
registered in `tools/axes/registry.ts` (see 13.1).

**Example 1, Badge tone** (`src/atoms/badge/badge.shared.tsx:224`):

```ts
export function toneOf(p: BadgeProps): Tone {
  if (p.default) return "default";
  if (p.contrast) return "contrast";
  if (p.destructive) return "destructive";
  if (p.secondary) return "secondary";
  if (p.outline) return "outline";
  if (p.dashed) return "dashed";
  return "accent";
}
```

**Example 2, CodeBlock variant** (`src/molecules/code-block/code-block.shared.tsx:301`):

```ts
// Variant precedence when more than one is passed: first match wins.
export function variantOf(p: CodeBlockProps): Variant {
  if (p.transcript) return "transcript";
  if (p.terminal) return "terminal";
  if (p.numbered) return "numbered";
  if (p.inline) return "inline";
  return "plain";
}
```

Same file also has `densityOf` (compact > playground > snippet > guide > default). Badge has nine resolvers
(`toneOf`, `statusOf`, `badgeIntentOf`, `badgeMetricOf`, ...). Chip has `colorOf` and `lookOf`.

### 4.2 Documenting precedence

In the `.md` intro, say it in prose. Badge (`src/atoms/badge/badge.md:9`): "If more than one tone is passed,
Badge resolves the highest-precedence one: `default` > `contrast` > `destructive` > `secondary` > `outline` >
`dashed` for metadata (the accent's soft pill when none is passed)...". Do the same for every axis, in the
order the resolver tests. In the resolver, a one-line comment "precedence when more than one is passed: first
match wins" is the convention.

### 4.3 The constraint that surprises people

`tools/axes/resolver-sites.ts` detects, in **every file under `src/`**, any function with a direct statement
`if (param.flag) return <non-JSX value>;`, and any ternary chain of two or more links on one identifier's
properties. Each site must be in `tools/axes/registry.ts` (`SUBJECTS`) or in `tools/axes/not-axes.ts` (`NOT_AXES`,
keyed `file#name`, with a reason). `test/axes.test.ts:98-135` enforces it, and the registry must list every member
the resolver tests. Registered resolvers are recorded into `test/fixtures/axes.json` by `bun run axes:record`.

So: either write a first-match resolver and add a `subject({...})` entry (id, components, pages, resolver
`file#name`, members, `resolve`), or avoid chain-shaped code (use `axis()`/`pick()` from `src/style/axis.ts`, which
is unexercised in the kit so far; I did not verify that `pick` sites escape the detector, though the detector
description says it looks for `if`/ternary shapes only). If a chain picks between states rather than props, list
it in `NOT_AXES` with the reason.

Props that are not style (`value`, `onValueChange`, `messages`, `label`) are plain typed props. Controlled and
uncontrolled state go through `useControllableState` (`src/style/use-controllable-state.ts:31`; `.agents/skills/canvas-controllable-state`).

---

## 5. Materials

The material model is in CLAUDE.md "Glass is NOT a per-component axis". It is a theming-level mode
(`<ThemeProvider glass>` or `solid`), never a per-component prop. Do not add a `glass` prop and do not
hand-paint backdrop-filter, specular edges or translucent fills.

### 5.1 Primitives (Verified)

- `GlassSurface` (`src/style/glass-surface/glass-surface.tsx:59`; platform hosts `.ios.tsx`, `.android.tsx`).
  Wrap-the-box form. Props (`glass-surface-props.ts`): `layer`, `static`, `floating`, `clear`, `brand`, `style`,
  `stateBorder`, `frosted`, `veil`, `pointerEvents`, `onLayout`. Used as `const Root = surfaced ? GlassSurface : View`
  in Collapsible (`collapsible.shared.tsx:249`) with `layer: "content"`.
- `GlassPane` (`glass-pane.tsx:99`): a sibling pane painted **behind** content, for a node that also owns a tap,
  ripple, live region or native TextInput. Props: `layer`, `static`, `clear`, `shape`, `stateBorder`, `tint`,
  `brand`, `floating`. Pair with `paneStyle(theme, style, stateBorder?)` (`glass-pane.tsx:174`), which drops the
  node's own fill under glass and turns a resting border into padding. Also `paneRipple`, `paneEdges`,
  `panePlaced`, `paneHost`, and `PANE_SIBLING_INPUT` for a TextInput next to a pane. Badge shows both:
  `badge.shared.tsx:497` `<GlassPane static layer="control" shape={base} brand={look.brand} tint={look.tint} />`
  and `:503` `paneStyle(theme, [base, fill])`.
- `useMaterialTheme({ static, layer })` (`use-material-theme.ts:35`): returns the effective theme, **forced to
  `solid` when the material cannot render**. Every `paneStyle(theme, ...)` must receive this resolved theme, and
  `test/design-rules-source.test.ts:357` ("every paneStyle theme comes from the resolved material") checks it.
- `innerFill(theme, role, strength?)` and `withInnerFill(theme, style, strength?)` (`src/style/glass-fill.ts:40, 55`):
  fills **inside** a glass surface (a hovered or selected row, a header band, a code pill). They turn the opaque
  `muted`/`secondary`/`accent` roles into ink tints (`faint`, `soft`, `firm`) under glass and return the opaque
  token in solid mode. `isGlass(theme)` is at `:46`. Collapsible's header hover uses `withInnerFill`.
- Layers (`GlassLayer`, `glass-surface-props.ts:14`): `functional` (bars, sheets, popovers, dialogs; default),
  `content` (cards, tables, lists, alerts, code blocks, the pane that holds a conversation), `control` (fields,
  buttons, chips, badges, pucks), `dense` (option lists, tooltips, alert dialogs, toasts). Tokens
  `glass-tint*` in `tokens.ts`/`styles/tokens/colors.css`.
- Web: only surfaces that **float over the page** (`floating`) take the glass material; in-page surfaces keep
  their solid skin even in glass mode (CLAUDE.md item 7). So an in-page tool-call card or reasoning block is a
  `content` pane that stays solid on the web and may be glass natively.
- Solid is a complete appearance, not a fallback afterthought. In solid mode `GlassSurface` is the plain box,
  `GlassPane` renders null, `paneStyle`/`innerFill` return the skin's own style. `test/material-solid-fallback.test.tsx`
  holds that every pane host renders exactly what `<ThemeProvider solid>` renders when glass is requested but
  unavailable.
- Source rules that bite (`test/design-rules-source.test.ts`): no `GlassPane` or `GlassSurface` may ask for
  interactive glass (501, 524); a pane must ask for the same density as the host's theme resolved (492); only the
  two web material modules may set a backdrop filter (563). `test/glass-tint.test.tsx`, `glass-controls.test.tsx`
  and `dense-overlays.test.tsx` pin layers and legibility floors (named in CLAUDE.md; not read).

### 5.2 The materials manifest (Verified)

`tools/materials/manifest.ts` is an authored array `materialCoverage: readonly MaterialCoverageEntry[]`. The
entry type, `tools/materials/types.ts:5-18`, has **every one of these fields**:

| Field | Type | Meaning |
| --- | --- | --- |
| `name` | string | The exported renderable (`"Chat"`, `"ChatThread"`...). One entry **per public renderable**. |
| `tier` | `"atoms" \| "molecules" \| "organisms" \| "charts" \| "style"` | Must match the directory (`src/<tier>/<family>/`) and the docs category. |
| `family` | string, `/^[a-z][a-z0-9-]*$/` | The source directory name. |
| `docsRoute` | string \| null | `components/<slug>`. Required for every non-`style` tier. |
| `roles` | `("static" \| "liquid" \| "inherited")[]` | Non-empty, no duplicates. `static` and `liquid` mean it owns a surface; `inherited` means it paints none. |
| `target` | string | The owned surface and context in prose. |
| `unpaintedVariants` | string | Policy for variants that paint nothing. |
| `verification` | recipe ids | See below. |

Allowed `verification` recipe ids (`tools/materials/check.ts:22-26`): `solid-appearance`, `glass-appearance`,
`mode-switch`, `accessibility-fallback`, `runtime-capability`, `semantic-state`, `inherited-composition`,
`open-surface`, `inspection`. A component that owns a surface (`static` or `liquid`) must list the six
`solid-appearance`, `glass-appearance`, `mode-switch`, `accessibility-fallback`, `runtime-capability`,
`semantic-state`. An inherited-only component must list `inherited-composition` and `semantic-state`. Overlays add
`open-surface`.

Real entries to copy: Chat `tools/materials/manifest.ts:7` (`roles: ["inherited","liquid"]`), `ChatMessage` `:10`
(`["static","inherited"]`), `FlowEditor` `:92`, Collapsible `:71`.

### 5.3 What `bun run check:materials` verifies (`tools/materials/check.ts`, `scripts/check-material-coverage.ts`)

- Every public renderable discovered from the exports has an entry ("Unclassified public renderable").
- No entry names a removed or non-renderable API.
- No duplicate names; tier is known; the family matches `src/<tier>/<family>/` of the declaration files.
- Every non-style entry has a `docsRoute` that exists (a docs component page or a nav guide route) and whose docs
  entry has the same category and `dir ?? slug` as the manifest's `tier` and `family`.
- Roles and recipes valid and complete as above.
- Every docs component route is covered by some entry ("Unclassified component docs route").
- Cross-check with the API manifest's `docs` and `PENDING_DOCS` for `style`-tier entries.

It records design intent only. Its own output says "Coverage records design decisions and required evidence, not
implementation, native rendering or accessibility passes."

---

## 6. Interaction and accessibility

### 6.1 Pressing, hover, ripple, focus (Verified)

- **Use the kit's `Pressable`** from `src/style/index.ts`/`primitives` (`src/style/pressable.tsx`). It themes the
  focus ring (`ring` token, 2 px width and 2 px offset: `FOCUS_RING_WIDTH`, `FOCUS_RING_OFFSET`), honours
  `focusable={false}` on the web by emitting tabIndex -1, presses a `link` role on Enter, and moves an Android
  borderless ripple in front of a glass material (`useMaterialBehind`). Inside a docs `AnatomyProvider` it
  registers "Hit area" and "Content" parts itself.
- `INSET_FOCUS_RING` (`pressable.tsx`) draws the ring just inside a full-bleed row whose clip would cut an outer
  ring. A skin spreads it after its own style (`webSkin.focusRing = INSET_FOCUS_RING`). `useFocusRingStyle()` is for
  a focusable node that is not a Pressable.
- **Hover** (`src/style/hover.tsx`): `useHover(enabled)` returns `{ hovered, target }`; `webHover(look)` gates a look
  to the web (native pointer hover waits on the owner); `liftStyle`, `washStyle`, `hoverFill`, `hoverTransition`.
  Hover feedback is **skin-owned** (CLAUDE.md "Motion").
- **Press feedback** (`src/style/ripple.ts`): `surfaceRipple(tokens)` for content surfaces, `controlRipple(tokens)` for
  round or icon controls, `pressDim(pressed, opacity)`. Skin rule: Android uses `ripple`, iOS and web use
  `pressedOpacity`; never both (Collapsible's skin nulls one).
- **Touch targets** (`src/style/touch-target.ts`): iOS 44 and Android 48 (`TOUCH_TARGET`). Declare a `minTarget` in
  the skin and use `minTargetSlop` (`touch-target-seed.ts`) to grow the hit area with `hitSlop` rather than the
  visual size. **`test/touch-target-coverage.test.ts:152-167` fails** for any directory under `src/*/*/` whose
  non-platform `.tsx` contains `<Pressable` and whose first `*.styles.ts` does not mention `minTarget`, unless the
  directory is listed in that test's `COVERED_ANOTHER_WAY` or `KNOWN_GAP` with a reason. Plan for this in every
  component that presses.
- Keyboard: `useRovingFocus` (`use-roving-focus.ts:70`) for tablist/radiogroup/listbox/menu (one tab stop, arrows
  move, Home/End, skips disabled, web-only `onKeyDown`); `useSpaceActivation` (`use-space-activation.ts:22`) for
  non-button roles that need Space; the kit `Pressable` leaves Enter/Space on `button` roles to react-native-web.
  Escape and outside dismissal go through `escape-layer.ts` and AnchoredOverlay. FlowEditor's keyboard model
  (Tab to each card, arrows move a card one 24 pt step, Delete removes, `+ - 0` on the canvas) is the richest
  example (`tools/audit/plan-specifics.ts:281`).
- **Moving focus programmatically:** `focusInto(node)`, `focusFieldInto`, `moveAccessibilityFocus`, `enterCard`
  (`src/style/accessibility-focus.ts:60-116`). On the web it is DOM focus; natively it is the screen reader's
  accessibility event, deferred one frame. Chat uses `focusInto(progress.current)` when a question step changes
  (`chat.shared.tsx:283`). Never call `.focus()` on a View.
- Preferences: `useReducedMotion` (`motion.ts:183`), `useReducedTransparency`, `useIncreasedContrast`
  (`a11y-preferences.ts:30,81`).

### 6.2 Accessibility conventions (Verified)

- `accessibilityRole`/`role` plus label plus state, **and the `aria-*` alias**: react-native-web drops
  `accessibilityState.expanded` and others, so write both. `collapsible.shared.tsx:276-283` sets
  `accessibilityState={{ expanded, disabled }}` and `aria-expanded={open}`; `accordion.shared.tsx:275-279` does the
  same. Tests assert `aria-*` (`.agents/skills/canvas-test-recipe`: `aria-checked`, `aria-selected`, `aria-expanded`,
  `aria-pressed`).
- `role="img"`, never `"image"`. React Native's role parser rejects unknown roles; `test/native-roles.test.ts` reads
  the accepted set from the parser and fails on anything else.
- Live regions: `accessibilityLiveRegion="polite"` (and `aria-busy` for a progress role). Chat's streaming status
  uses a live region; a streaming reasoning block or tool-call status line should announce state changes the same
  way, once, not per token.
- Lists: `listProps({label|labelledBy})`, `LIST_ITEM`, `windowedListItem(index,count)` in
  `src/style/list-semantics.tsx`. Chat uses `listProps`. Note the comment there: on Android a named `list` View
  makes TalkBack read every row as the description unless the name is set exactly as that helper does.
- Do not nest interactive controls: `test/no-console-violations.test.tsx` fails on React's `<button> cannot be a
  descendant of <button>` console error. A tool-call card whose header is a button must not contain another button
  inside that same Pressable; put actions beside it.
- Reading order and names: a component that is a graph or a list of cards gives each item a computed
  `aria-label` that states its relationships (FlowEditor: "Product, Requirements. Incoming: none. Outgoing: none.").
- Skill summary: `.agents/skills/canvas-a11y-contract/SKILL.md` (not re-read).

### 6.3 The interaction registry and `check:interactions` (Verified)

`tools/interactions/registry.ts` exports `inventory` (a flat string array of docs slugs, line 4) and
`evidence: InteractionEvidence[]`:

```ts
export interface InteractionEvidence {
  id: string;
  components: string[];            // docs slugs, all must be in `inventory`
  layer: "unit-web" | "browser-keyboard" | "browser-touch";
  file: string;                    // /^(test|e2e)\/[a-z0-9_./-]+\.tsx?$/
  test: string;                    // an executable test title or a { tag } in that file
}
```

Example: `{ id: "flow-editor-editing", components: ["flow-editor"], layer: "unit-web", file: "test/flow-editor.test.tsx",
test: "flow editor reports moves, connections, additions and deletions without owning the graph" }` (`registry.ts:17`).

`bun run check:interactions` (`scripts/check-interaction-coverage.ts`, `tools/interactions/check.ts`) fails on:
a docs slug missing from `inventory` ("Unregistered component"), an `inventory` slug the docs no longer list, a
duplicate id, an evidence item naming an unknown component, an unsafe path, a missing file, or a `test` title that
is not an active (not `.skip`/`.todo`/`fixme`) `it`/`test` call in that file. It does **not** require evidence for
every component ("No behavioral evidence registered for: ..." is printed, not failed). Native runtime results are
explicitly not recorded.

**Linked requirement** (`tools/audit/state-recipes.test.ts:115-118`): `Object.keys(STATE_RECIPES)` in
`e2e/support/state-recipes.ts` must equal `inventory` **exactly**, so adding a slug to `inventory` also needs an
entry there, either recipes or `{ static: true, reason: "..." }` (examples `:2040-2047`), plus `exempt` blocks
for states the source implies but cannot capture. That test also reads each component's source for hover, press,
focus, overlay and tab-stop signals (`tools/audit/interaction-signals.ts`) and demands a recipe or a valid
exemption for each.

---

## 7. Motion

### 7.1 What exists (Verified by grep)

- No Reanimated in `src/` (0 files). `Animated` from `react-native` is imported by about 23 files; `LayoutAnimation`
  by 4; `supportsNativeDriver`/`useNativeDriver` by 19.
- `src/style/motion.ts` (header 1-52 is the long rationale):
  - `supportsNativeDriver` (line 54): `Platform.OS !== "web"`. **Gate every driver flag on it.** A literal `true`
    freezes a loop after one pass on react-native-web.
  - `thereAndBack(easing)` (64) and `keyframes(points)` (72): shape one loop iteration as an out-and-back or
    piecewise curve via the easing, because RN refuses `Animated.sequence` in a native loop and `Animated.delay`
    forces the JS driver.
  - `HOVER`, `HOVER_EASING = "cubic-bezier(0.25, 0.1, 0.25, 1)"` (93, 103); `FLOAT`, `FLOAT_EASING` (113, 121).
  - `useReducedMotion()` (183): false until the first read, then live.
  - `enableAndroidLayoutAnimations()` (211): call once at module scope when using `LayoutAnimation`
    (Accordion, Collapsible). A no-op on the New Architecture.
- **The compositor loop primitive is `src/style/loop.tsx`** (CLAUDE.md "the existing compositor loop primitive").
  `createLoopChannel({ period, shape?, samples? })` (98) returns a shared periodic phase with
  `.play()`, `.stop()`, `.park(phase)`. `LoopView` (432) binds `opacity` and `transform` tracks to a channel with
  `inputRange`/`outputRange` and an optional phase offset. On iOS/Android it is one native-driver `Animated.timing`
  in `Animated.loop`; on web it is a CSS keyframe animation through RNW's `animationKeyframes`, so there is no JS
  per frame. **Play channels from effects, never during render** (SSR hydration). Consumers: Chat's pending dots
  (`chat.shared.tsx:230-243`, period 1200, `park(0.4)` under reduced motion), Skeleton's shimmer (`skeleton.shared.tsx:172-196`,
  `createLoopChannel({ period: 1200, shape: thereAndBack(Easing.inOut(Easing.ease)) })`, ref-counted
  play/stop, held still under Reduce Motion), Input (caret), `button-loader.tsx`, `button-attention.tsx`,
  `card.board.tsx`, `spinner.styles.tsx`.
- Ready-made shared effects to reuse before writing any new motion: **Skeleton shimmer**
  (`src/atoms/skeleton`), **Spinner** (`src/atoms/spinner`, its own `Animated.loop` rotate), **Progress** indeterminate
  (`src/atoms/progress`), **Reveal/RevealGroup** (`src/atoms/reveal`: scroll-triggered one-axis entrance, timing-driven,
  transform and opacity only, `useInView`), **DisclosureRotation** (`src/style/disclosure-rotation.tsx`: 180 ms
  `Easing.bezier(0.25, 0.1, 0.25, 1)`, compositor transition on the web, native driver on devices),
  **Collapsible/Accordion** (LayoutAnimation reveal at `collapsible.shared.tsx:238`, chevron spin 180 ms,
  duration 0 under reduced motion). `src/style/entrance.tsx` is only a readiness hold, not an animation.
  A "typing"/streaming shimmer for reasoning or tool-call status should be Skeleton-style `LoopView`, not a new loop.

### 7.2 Source tests that constrain motion code (Verified, `test/design-rules-source.test.ts:135-192`)

- Every literal `duration: <number>` in `src/**` must be between 100 and 700 ms, except in an allowlist
  (`spinner`, `progress`, `skeleton`, `input-otp` shells and `loop-native.ts`). The regex is `duration:\s*(\d+)\b`,
  so `duration: reduced ? 0 : 180` is **not** matched: that is how the existing code spells reduced motion.
- A file containing `Animated.loop(` may not write `useNativeDriver: true|false` literally (use
  `supportsNativeDriver`) and may not use `Animated.sequence/delay/parallel/stagger`.
- `Easing.linear` is allowed only in the same allowlist (loops).
- CLAUDE.md says the old 100-700 ms rule does not constrain **docs illustration** timelines. It still binds `src/`.

### 7.3 Reduced Motion, and the tuning-harness gate

- Reduced Motion: read `useReducedMotion()`; remove nonessential motion (duration 0, `LayoutAnimation` skipped,
  loops `park`ed or not started) while keeping functional state changes. Collapsible does
  `if (supportsNativeDriver && !reduced) LayoutAnimation.configureNext(...)`. Reduced Motion should not by itself
  force opacity changes.
- Hover is skin-owned; verify pointer, touch and reduced-motion at runtime. Static captures prove geometry only.
- **The gate** (`.husky/pre-push:6-17`, `.tuning-harness.json` version 2): if `~/.claude/skills/tuning-harness/scripts/tuning-gate.mjs`
  exists, every push is checked, and a change to a file listed in `sources` with no evidence row is refused. The
  listed sources today are `src/style/motion.ts`, `src/style/glass-surface/{web-frost,web-navigation-glass,glass-wash,ios-tints}.ts`,
  `src/style/{identity-hue,selected-card}.ts`, and several `docs/src/...` motion files. **Component files are not
  listed**, so a new component's own animation does not trigger the gate by itself. CLAUDE.md still requires
  effects judged by eye (a streaming shimmer, a reasoning auto-collapse transition) to go through the tuning-harness
  skill. If a phase adds a **tunable table** (a durations/curves object) that should be gated afterwards, add its file to
  `sources`. This is policy from CLAUDE.md plus inference from the gate, not something I could run.
- **Evidence log** `tools/native/liquid-motion.md` (1826 lines). New effects record under a **version 2 table** whose
  header is: `| Date | Effect | Runtime and device | Revision | Surface | Values tried | Frame p95 / max | Comparison | Versus
  reference | Artifacts |`. Every row needs a non-empty `Surface` and `Versus reference`, and a harness route may not
  claim `matches` (the gate refuses it). Static layout work records "not traced (static)". FlowEditor's section
  (`liquid-motion.md:1733-1740`) is the template for a component with no platform reference ("no reference", plus a card
  written in prose above the table). A pure refactor of gated files with no visual change carries the commit trailer
  `Tuning-evidence: unchanged`.
- Test-image rule (CLAUDE.md "Test image retention"): captures are temporary; never commit screenshots, archives or
  traces containing them. Record text results and non-reversible digests only.

---

## 8. Anatomy system

File: `src/style/anatomy.tsx` (the task text says `.ts`; it is `.tsx`). Public: `AnatomyProvider`, `AnatomyPart`,
`AnatomyPartProps`, `AnatomyProviderProps`, `AnatomyRect`, `AnatomyRects` (`src/style/public.ts:111`).
Internal: `useAnatomyPart`, `AnatomyScope`, `withPartRef`, `withPartLayout`, `ANATOMY_ZOOM` (1.6), `zoomRect`.

Purpose: a docs specimen (the page's Anatomy figure) wraps a component in `AnatomyProvider` and gets the
rectangle of every named part to draw numbered leader markers. Outside a provider a part costs one context read
and adds no node.

How a component takes part (Collapsible, `collapsible.shared.tsx:199-203, 267-331`):

```ts
const triggerPart = useAnatomyPart("Trigger");   // taken BEFORE the tree's scope
const chevronPart = useAnatomyPart("Chevron");
const contentPart = useAnatomyPart("Content");
...
<AnatomyScope> ...tree, spreading each part on its host node... </AnatomyScope>
```

Rules (from the file header, 7-41):
- Part names must equal the hand-off's `an` list, in its order (`tools/v4/handoff/cv-kit*.js`). For a repository
  component the names are the `an` array you write in `REPOSITORY_COMPONENTS` (FlowEditor: Toolbar, Canvas, Node,
  Port, Edge, "Edge label").
- A part belongs to the **outermost** component that names it. Take the parts first, then render inside
  `<AnatomyScope>`, which closes the registry to everything below (child Buttons, a Chip's count Badge, the
  caller's children).
- Put a part on a **plain host node**, never on an `Animated.View` (on the web an animated view's ref is not
  measurable and its transforms are not layout). Wrap the animated view in `<AnatomyPart part={target}>`.
- Wrap a caller's element you cannot ref in `<AnatomyPart name="...">`.
- `withPartRef(part, ref)` merges a part ref with a forwarded ref.

Tests: `test/anatomy.test.tsx` plus nine `test/anatomy-parts-<group>.test.tsx` files (controls, data, foundations-layout,
inputs, navigation, overlays, surfaces, charts-cartesian, charts-other) with the shared fixture
`test/fixtures/anatomy-parts.tsx`. They render each component's docs specimen inside an `AnatomyProvider` and assert the
registered part names equal the hand-off list. Adding a component means adding it to the group file for its section
(e.g. `anatomy-parts-surfaces`). I did not read those group files in full, so whether a missing entry **fails** or is
merely uncovered is **not checked**.

---

## 9. Overlays

Public vs internal (Verified from `src/style/public.ts:111-124` and `src/style/index.ts:48`):

- **Public:** `OverlayProvider`, `OverlayProviderProps`, `OverlayHost`, `useOverlayHost`, `OverlayViewportInsets`,
  `GlassSurface`, `AnatomyProvider`. The components `Popover`, `Dropdown`, `Tooltip`, `Select`, `Autocomplete`,
  `Dialog`, `Drawer`, `ActionSheet`, `AlertDialog`, `Toast`.
- **Internal (kit hub only):** `AnchoredOverlay`, `useOverlayAnchor`, `useOverlaySheet`, `placeOverlay`
  (`src/style/anchored-overlay.tsx`; exports at lines 114, 119, 131, 297, 614, 672). A component outside the kit
  cannot import it; a kit component can via `../../style/index.js`.

**Prefer composing a public overlay component.** A model selector, an attachment menu, a "more actions" menu or a
sources popover should be `Dropdown`, `Popover` or `Select` from the kit, not a new `AnchoredOverlay`. Only build
on `AnchoredOverlay` when no existing component fits, and then follow Popover.

`AnchoredOverlayProps` (`anchored-overlay.tsx:131-296`): `open`, `onDismiss`, `triggerRef`, `children`, `gap`,
`decoration`, `cardStyle`, `inlineStyle`, `dismissable`, `cardWidth`, `centered`, `alignEnd`, `rtl`, `above`,
`besideStart`, `besideEnd`, `opaque`, `dense`, `onCardMount`, `ownsScroll`, `dismissOnTab`, `combobox`,
`returnFocusRef`, `sheetStyle`, `onAccessibilityEscape`. Behaviour (header 1-90):
- With an `OverlayProvider` mounted the card and a full-bleed dismiss backdrop portal into an outlet and position by
  `measureInWindow` deltas. No `position: fixed`, no `Platform.OS` branch. Without a provider it degrades to the
  caller's `inlineStyle`.
- Placement prefers below, then `above`/`besideStart`/`besideEnd`, resolves collisions against the visible band, keeps
  8 px inside every edge, and follows layout direction.
- **Phone sheet:** at the phone form factor (`useFormFactor`, window width <= 640), a card that offers `sheetStyle` and
  can close renders as a bottom sheet on the dense layer instead. This is one of the few legitimate viewport reads.
- Android hardware back and iOS accessibility escape close it through the owner's escape scope, so nested cards
  close innermost first (`escape-layer.ts`). On web an open card keeps its tab order after its trigger,
  `dismissOnTab` closes menus on Tab, and focus returns to the trigger on close.
- On iOS/Android a closable card is modal to VoiceOver/TalkBack and the owner moves focus in at `onCardMount`.
- Material: pass `dense` for option lists so they take the dense layer.

Exemplar owners: `src/atoms/popover/popover.shared.tsx:5, 271-311` (builds `createPopover(skin, parts)` with
`{ Button }`), `dropdown.shared.tsx`, `tooltip.shared.tsx:254`. Tests that enumerate overlay behaviour:
`test/anchored-overlay-focus.test.tsx`, `overlay-escape.test.tsx`, `escape-layers.test.tsx`, `hardware-back.test.tsx`,
`dense-overlays.test.tsx`, `drawer-host.test.tsx`, `overlay-frame-ring.test.tsx`, `popup-consumers-liquid` (named in
`liquid-motion.md`, not re-read). The e2e state recipes also open every overlay a component's source opens
(`tools/audit/state-recipes.test.ts:163-190`), so an overlay-owning component needs an `open` recipe.

---

## 10. Docs pipeline

### 10.1 The page source: `<dir>.md` (Verified: `tools/docgen/{pages,generate}.ts`, `.agents/skills/canvas-new-component`, `collapsible.md`)

Grammar (parsed by `tools/docgen/parse-md.ts`; `tools/docgen/doc-structure.test.ts` S1-S12):

```
# <Name>                      equals the registry name in components.ts
Intro paragraph.              the FIRST paragraph is the page lead, the search entry, and the description
More intro (optional).
## Usage                      exactly one ```tsx fence
## Variants                   optional prose, then ### <label> blocks each with EXACTLY ONE fence
### <label>
## Do & Don't                 ### groups; each has one **Do** and one different **Don't** (caption + fence)
### <title>
**Do**: caption.   ```tsx fence
**Don't**: caption. ```tsx fence
## <optional guidance sections>   e.g. "## Acceptance criteria" in chat.md
```

- S8: only inline code, **strong**, paragraphs and `-` lists render in prose.
- Every JSX tag in a fence must be in `docs/src/core/live-scope.ts` (an import AND an entry of `LIVE_SCOPE`), else
  `docs:gen` throws a tag violation. FlowEditor is at `live-scope.ts:49` (import) and `:221` (object).
  `Stateful`, `Ticker`, `WithToast`, `AppShell` and others are docs-only helpers imported from `./live-state.js`
  (`live-scope.ts:151`; Accordion's "Controlled" example uses `Stateful`).
- **No styling in fences** except inside a **Don't**: banned keys (`backgroundColor`, `borderRadius`, `margin*`,
  `padding`, `gap`, `width`...) and width shims in Usage/Variants/Do fences fail. A bare width at or above the
  `BARE_WIDTH_MIN` threshold needs a `maxWidth`. `// docgen-allow-style:` is the escape; use it rarely.
- Prose is scanned for **phantom APIs** (Tailwind, CSS, HTML idioms) and for platform words (S11/S12).
- **Platform blocks:** `<!-- only: web -->`, `<!-- only: ios -->`, `<!-- only: android -->`, `<!-- only: ios android -->`
  ... `<!-- /only -->`. Used in `collapsible.md:6-12, 29, 36`. The same markers work inside JSDoc of props
  (`extract-props.ts`) and in `tools/docgen/foreign-docs.ts` for RN props. Tested in
  `test/docgen-platform-blocks.test.ts`.
- **Native platform-only rule** (CLAUDE.md item 9; App Store guideline 2.3.10): the iOS build must not show
  `Android|Material|M3|Google|Roboto|Pixel`; the Android build must not show `iOS|iPhone|iPad|SF Pro|Liquid Glass`
  (`test/docs-platform-content.test.ts:18-21`). Per-build selection is by Metro extension, not `Platform.OS`:
  `docs/src/core/platforms-shown{,.ios,.android}.ts` and `docs/src/data/platform-copy{,.ios,.android}.ts`. Wrap
  any platform-naming sentence in `<!-- only: ... -->` blocks. **Do not name another OS in unwrapped prose.**
- `## Accessibility` (S10) is required only for components the audit has signed off. The `audit/` directory does not
  exist in this tree (`ls audit` fails), so the check is vacuous today (**inferred**; read `doc-structure.test.ts:72-76`).
- Example: "Examples are shown only when an existing kit component fits it" (CLAUDE.md "Dogfood"): never create a kit
  component just for a docs example; when nothing fits, the example is not shown.

### 10.2 What `bun run docs:gen` writes (Verified, `tools/docgen/generate.ts`)

Re-run after any `.md`, `*Props` or registry change; `docs:gen:check` is in pre-push. Output, all generated (never
hand-edit):
- `docs/src/core/examples/<category>/<dir>/` : `example-N.tsx`, `dont-N-do.tsx`, `dont-N-dont.tsx`,
  `guidance-i-j.tsx`, `alt-<hash>.tsx`, and `<dir>-docs.tsx` (the props tables and fences), plus
  `<dir>-docs.ios.tsx`/`.android.tsx` when the native view differs.
- `docs/src/core/{inherited-props.ts, registry.ts, docs-index.ts, previews.ts, descriptions.ts}` with `.ios`/`.android`
  variants of `registry`, `previews`, `descriptions`, plus `docs-chunks.json`.
- `docs/src/core/data/route-metadata.ts`.

Prop tables come from the exported `*Props` interfaces via the TypeScript checker (`tools/docgen/extract-props.ts`,
`isPropSource`: every `.tsx` in the directory except platform forks and tests). A prop's JSDoc is its description.

### 10.3 How `components/<slug>` comes to exist (Verified)

There is no per-component route file. A `ComponentDoc` entry in `docs/src/core/data/components.ts` (`ENTRIES`, line 8)
makes the dynamic route resolve:
`{ slug: "flow-editor", name: "FlowEditor", category: "Organisms", stageAlign: "start" }` (line 11). Other fields:
`dir` (when the slug differs from the directory, e.g. slug `row-column`, dir `layout`), `singlePreview`. The `section`
is joined at the end from `SECTION_OF` in `detail-sections.ts`, and **throws** `No v4 hand-off section lists "<slug>":
run bun run v4:specs` if the slug is not in a section (`components.ts:718-723`).

Also required: `docs/src/data/nav.config.json` lists the slug under a group (`flow-editor` at line 504, `chat` at 494).
`docs/scripts/check-nav-sync.ts` cross-checks components and nav.

### 10.4 Rooms, sections and the hand-off (Verified)

`docs/src/data/rooms.ts` builds the eight section rooms from `SECTIONS` in `docs/src/core/data/detail-sections.ts`
(Foundations, Layout, Controls, Inputs, Navigation, Surfaces & data, Charts, Overlays & feedback) plus a Guides room.
`detail-sections.ts` and `detail-specs.ts` are **generated** by `bun run v4:specs` (`tools/v4/derive-detail-specs.ts`)
from the vendored hand-off `tools/v4/handoff/cv-kit*.js` and `canvas-docs.js`. `docs/src/data/showcase.ts` (section
cards) is generated by `tools/v4/derive-showcase.ts`; `docs/src/ui/detail/presentation-data.ts` by
`derive-detail-presentation.ts`. `docs/src/sections/<page>.tsx` render the cards. `docs/src/catalog/{atoms,molecules,
organisms}.tsx` hold the optional home-grid tiles (`ORGANISMS_TILES` at `organisms.tsx:129`; no test I found requires a
tile).

### 10.5 A component with no hand-off counterpart (Verified)

`tools/v4/repository-components.ts` is plain data that every derivation and several tests read. For `flow-editor` it
declares:

- `REPOSITORY_COMPONENTS[slug] = { section, after, props, tier, spec: { k, st, an, kb, w } }`
  - `section`: the hand-off room (`"Surfaces & data"`); `after`: the hand-off slug it follows (`"board"`);
    `props`: the props interface name (`"FlowEditorProps"`); `tier`: `"organism"`.
  - `spec.k` is the **knob DSL** read by `derive-detail-specs.ts`: `label=Delivery workflow;readOnly?;freePlacement?`.
    Grammar: `@Group:a|-|b`, `flag?`, `name^=glyph`, `n#min..max=v`, `n:a|b=a`, `n=Value`. Every knob must map to a
    real prop (`test/detail-specs.test.ts`).
  - `spec.an`: anatomy part names; `spec.kb`: key into `REPOSITORY_KEYBOARD`; `spec.w`: `"fill"` or `"hug"`.
- `REPOSITORY_KEYBOARD[slug]`: `[keys, effect]` rows for the detail page's Keyboard table.
- `REPOSITORY_CARDS`: `{ id: "c-flow-editor", page: "data", after: "c-board", links: ["flow-editor"], title, meta, full,
  groupNames }`. The matching card **must be rendered** in `docs/src/sections/<page>.tsx` as `<ShowcaseCard id="c-flow-editor" ...>`
  (`docs/src/sections/data.tsx:759-761`), with `useShowcaseDemo`.

Tests that bind it: `test/detail-presentation.test.ts:51,58` (components without a reference presentation must equal
`Object.keys(REPOSITORY_COMPONENTS)` exactly), `test/docs-library.test.ts:78-84` (the Library index tier tag; unlisted
equals the keys), `test/docs-showcase.test.ts:55-69` (card placed right after the named hand-off card, links resolve,
every repository component linked from some card). Each reader **throws** when the hand-off later lists the slug, so
the declaration is removed then.

**Which components are hand-off components?** Data room slugs include chat, video, collapsible, code-block,
accordion; Overlays include wizard (`detail-sections.ts:15`). Parity snapshot
`tools/handoff-parity/handoff-props.json` has 75 components (e.g. Accordion, Badge, Chip, CodeBlock, Collapsible) and
**not** Chat, Wizard, Video, FlowEditor. So:
- Wizard is **not** a "no hand-off" case for docs (it is in the room list), though it is absent from the parity snapshot.
- FlowEditor is the one true repository component today.

### 10.6 Hand-off parity (Verified `scripts/check-handoff-parity.ts`)

`bun run check-parity` compares the **hand-off's** components to `dist/` props, with adjudications in
`tools/handoff-parity/divergences.json`. A kit-only component is never iterated, so a new AI component needs **no**
parity record. The check needs a built `dist/` and a current `HANDOFF-PARITY.md` (`check-parity:check`). Only if you
extend an existing hand-off component (say Chat) does a new prop become something the snapshot could flag, and then
only for a prop the hand-off also names.

### 10.7 Three-up and platform skins

`docs/src/core/platform-skins.ts` registers divergent builds: literal imports at the top (lines 1-6 are Wizard,
FlowEditor and Chat) and two tables `ios: {` (line 132) and `android: {` (line 152) such as
`Wizard: WizardIOS, FlowEditor: FlowEditorIOS`. Register **every divergent export** (a component that injects a
divergent part counts: FlowEditor is registered because its toolbar Button/Select are platform builds, although its own
skin is the web skin). `tools/skins/registry.ts` is only the text reader of those tables. The guard is
`docs/package.json` script `check:skins` (`docs/scripts/check-platform-skins.ts`). It runs both ways.

### 10.8 Other docs-side registrations that may be needed

- `tools/docs/component-usage-exceptions.ts` (695 lines): reviewed docs-only styling allowances, enforced by
  `bun run check:docs-components`. Needed only if the docs app needs a bespoke hero or page style around your
  component, never for your examples.
- Brand/hero collages (`docs/src/brand/hero-showcase-data.tsx` names FlowEditor): optional, owner-driven.
- Hidden harness routes: `docs/src/app/(home)/testing/<name>.tsx` + `smoke/src/testing/<name>.tsx` +
  `smoke/src/app/testing/<name>.tsx` + `smoke/src/catalog/journeys.ts:15`. FlowEditor and Video added them. I found no
  unit test that requires one; they matter for tuning-harness recordings and the sealed smoke app.

---

## 11. Public API registration

1. **Barrel:** add `export * from "./<dir>/<dir>.js";` to `src/<tier>/index.ts`. Observed order: roughly alphabetical,
   with later additions appended at the end after a blank line (`src/organisms/index.ts:22-25` for chat, wizard,
   flow-editor; `src/molecules/index.ts:8` collapsible). `src/index.ts` re-exports `./style/public.js` and the four
   tier barrels; it begins with `"use client"` and must keep it.
2. **Style foundation exports:** only names listed one by one in `src/style/public.ts` reach the package; `src/style/index.ts`
   is the internal hub. A new shared hook or helper stays internal unless you list it (and then it needs an API entry
   and docs). Prefer keeping helpers internal.
3. **`tools/api/manifest.ts`** (`publicApi`, a hand-authored `Record<string, ApiEntry>`): one entry per **named export of
   `.`**, values **and types**. `ApiEntry = { kind, docs?, section?, replacement? }`. Kinds
   (`tools/api/types.ts:20-28`): `component` (own reference page), `part` (sits inside another public unit; a provider; a
   token file), `hook` (`use*`), `token` (data), `utility` (any other value), `type` (type-only), `deprecated-alias`
   (carries `@deprecated`), `internal-by-accident`. Real entries: `Chat: { kind: "component", docs: "components/chat" }`,
   `ChatProps: { kind: "type", docs: "components/chat" }`, `FlowEditor`/`FlowNode`/`FlowEdge`/... (`manifest.ts:310-316`),
   `Collapsible` (`:246`), `BreadcrumbItem: { kind: "part" }`.
4. **`check:api` (`scripts/check-public-api.ts`, rules in `tools/api/README.md`)** fails on: an export or `styles/*` file with
   no entry, an entry whose export vanished, a `kind` that disagrees with the TypeScript checker (a `component`/`part` must
   render; a `hook` is a `use*`; a `token` is data), a native entry (ios/android) that exports different names or facts
   than the web entry, a public value without a JSDoc summary on the web declaration, a `docs` route the docs app does not
   serve or whose rendered text does not name the export as a whole identifier (code spans, snippets, prop tables count;
   plain-word names like `palette` count only in code), a name with no `docs` that is not in `PENDING_DOCS`, a
   `PENDING_DOCS` name whose planned page already names it, a staged name for a closed `PLANNED_ROUTES` route, a page that
   presents a deprecated or internal helper as API, and a materials-manifest `docsRoute` that disagrees with the API
   `docs`. The snapshot `test/fixtures/public-api.json` is rewritten with `bun run check:api --write-snapshot`;
   `test/public-api.test.ts` holds the entry, manifest and compiled `dist/index.js` to it. Refresh in the same commit.
5. **`PENDING_DOCS`/`PLANNED_ROUTES`** (`manifest.ts:565, 684`) exist for the staged docs migration (names whose page
   does not yet name them). For a new component with its own `.md`, give `docs` directly and ignore both. `PLANNED_ROUTES`
   routes reference audit turns whose checklists (`audit/`) are gone (**inferred**); do not add to them.
6. Keep deprecated aliases and kit internals out of docs prose. A new component should never need one.

---

## 12. Generated and packaged references to refresh

All are `--check` gates in pre-push. I did not run any. Which ones a new component touches:

| Gate | What it regenerates | Touched by a new component? |
| --- | --- | --- |
| `bun run docs:gen:check` | the files in 10.2 | **Yes**, always (new `.md`, `*Props`, registry entry) |
| `bun run v4:specs:check` | `detail-sections.ts`, `detail-specs.ts` | **Yes**, and `showcase.ts` is checked by `test/docs-showcase.test.ts` |
| `bun run agent-docs:gen:check` | `docs/public/ai/<package.json version>/{catalog.json, components/<slug>.md, ...}`, `docs/public/{agents.md, llms.txt, llms-full.txt}` | **Yes.** `tools/agent-docs/generate.ts:115-163` makes a page per registered component from its `.md`, props tables and API exports; the current-version directory is rewritten. Old version directories are preserved and never edited. |
| `bun run designmd:gen:check` | `DESIGN.md` | **Only if** you add a `COMPONENT_ROLES`/shape or type role (`DESIGN.md:1026, 1101-1104` list roles per component directory). Tokens-only; I saw no per-component list otherwise. |
| `bun run consumer:gen:check` | `consumer/` recipe scaffold and skill | Not per component (`tools/consumer/generate.mjs` packages `examples/recipes`). **Not checked** whether `consumer/canvas/SKILL.md` lists components. |
| `bun run notices:gen:check` | `NOTICE`-style third-party notices | Only if `package.json` or the lockfile changes (a new dependency). |
| `bun run privacy:gen:check`, `raster:gen:check` | privacy policy; native menu glyphs | Not per component. Raster glyphs only if you add an icon baked for native menus (**inferred**). |
| `bun run check:docs-components` | docs component usage | Only for docs-side code. |
| `bun run tokens:css:check`, `tokens:inks:check` | CSS mirror and inks | Only if tokens change. A component should not change tokens. |

**Size budgets** (`scripts/check-size.ts`, needs `dist/`, so it needs `bun run build`): complete-kit JS gzip
`JS_MAX_GZIP = 323_584` (line 153, 316 KiB). The last documented measurement in the comment is 306,788 / 307,727 /
308,626 B on 2026-11-02, so roughly 15 KB of headroom **before** FlowEditor and later additions (current figure **not
measured**). Per-import budgets `NAMED_IMPORT_BUDGETS` (line 381): Button 18,432, Input 48,128, DataTable 55,296,
StackedList 74,752. CSS: core total 30,720 and 2,048 per file with overrides (`platforms.css` 20,480, `colors.css`
2,944). 44 new components can plausibly consume the headroom; if a phase's `check-size` fails, the fix is the owner's
decision to raise the cap with a written comment in that file (the existing pattern), not a silent bump.

---

## 13. Tests: conventions and every cross-cutting check that fails on a missing entry

### 13.1 Component tests (Verified `.agents/skills/canvas-test-recipe`, `test/flow-editor.test.tsx`, `test/setup.ts`)

- `bun test` with `bunfig.toml` `[test] preload = ["./test/setup.ts"]`, which imports `tools/rnw-preload.ts`
  (happy-dom registered; `react-native` aliased to `react-native-web`; `expo-blur`, `expo-glass-effect`,
  `react-native-svg` and friends stubbed; a resettable 1280x800 `visualViewport`; leaked PressResponder listeners swept).
  Do not re-configure per file.
- Render inside `ThemeProvider` (an unwrapped render throws). `afterEach(cleanup)`. Import from the **platform
  entry** (`../src/organisms/chat/chat.tsx`, the web build), never `.shared.tsx`. Under bun there is no `.ios`
  extension resolution, so the `.ios.tsx`/`.android.tsx` builds are tested by explicit import where behaviour matters.
- Assert state through `aria-*`, not `accessibilityState`. Drive behaviour with `fireEvent`. Capture payloads with
  `mock()`. Test pure `.logic.ts` helpers directly. Use `test/viewport.ts` `resizeViewport(width, height)` for width.
- One test file per component named `test/<dir>.test.tsx` (`chat.test.tsx` 610 lines, `flow-editor.test.tsx` 123).
  Chat splits further: `chat-look.test.ts`, `chat-scroll.test.tsx`, `chat-terminal.test.tsx`, `chat-activity-grouping.test.tsx`.
- Run focused: `bun test ./test/<name>.test.tsx` (the `./` prefix is required, `CONTRIBUTING.md:79-84`).

### 13.2 The registry-style failures (read from the code; each lists the file to edit)

| Enforcing check | Fails when | Edit |
| --- | --- | --- |
| `test/axes.test.ts:98-135` + `tools/axes/resolver-sites.ts` | a hand-rolled first-match resolver anywhere in `src/` is not in the registry or `NOT_AXES`, or the registry misses a member | `tools/axes/registry.ts` (`subject({...})` + import), `tools/axes/not-axes.ts`; refresh `test/fixtures/axes.json` with `bun run axes:record` |
| `bun run typecheck` (3 projects) | type errors, incl. `tools/axes/tsconfig.json` axis type checks | n/a |
| `test/design-rules-shells.test.ts` | a shell imports a platform file; a divergent component not taken as a part; unlisted `Platform.OS`; unlisted window read | the entries and shell |
| `test/design-rules-source.test.ts` | text under 9.5 px; raw `fontVariant`; zIndex outside `{1,10,40,50,900,1000}` or a named outlet; a second icon stroke; `duration:` outside 100-700; loop rules; fixed width + `maxWidth: "100%"`; off-scale numeric `maxWidth`; `Text`/`TextInput` imported from `react-native` in a component tree; pane/density rules; backdrop-filter outside the two web modules; Modal not under the Android capture bridge | the source |
| `test/design-rules-shape.test.ts` | a corner is a bare number, or another platform's row, or not a role the component plays (`tools/tokens/corner-rules.ts`: a role of the platform's `shape`/`platformShape` row, `9999` pill, `0` square, or declared concentric); a role listed in `COMPONENT_ROLES` that no corner reads | `tools/tokens/shape-roles.ts` (`COMPONENT_ROLES["organisms/chat"] = [...]`, line 360 table; `CONCENTRIC_CORNERS`, `SHARED_PARTS`) |
| `test/design-rules-type-floors.test.ts` | a text under 12 px with no role, one under its role's floor, or a stale entry | `tools/tokens/type-roles.ts` `TEXT_ROLES[file][name] = "small"|"tiny"|"caption"|...` (floors body/lead 12, small 11, tiny 10, caption 9.5, annotation 9) |
| `test/touch-target-coverage.test.ts:152` | a directory whose shell contains `<Pressable` declares no `minTarget` and is in neither `COVERED_ANOTHER_WAY` nor `KNOWN_GAP` | the skin (`minTarget`) or that test's lists |
| `test/native-roles.test.ts` | a `role` RN's parser rejects | the source |
| `test/no-console-violations.test.tsx` | nested interactive controls render a DOM-nesting console error (only for components in its spread) | add your component to its representative spread |
| `test/skins-smoke.test.tsx` | an `.ios.tsx`/`.android.tsx` entry exports a component-named symbol with no `CASES` row (guard at the bottom). A row is `{ name, dir, file, props, label? }`; FlowEditor `:259-270`, Chat `:277-` | add a row with minimal props that mounts the body; an unfixable export goes in `EXEMPT` with a reason |
| `test/platform-references.test.ts:133-185` | `PLATFORM-REFERENCES.md` has no row for the docs slug; a native cell is neither a cited control nor `(none: ...)`; the `Treatment` tag disagrees with the code (`Shared` exactly when no platform builds its own skin; else Full/Light); an own native look under a none note without a recorded reason | `PLATFORM-REFERENCES.md` (table row; see 14) |
| `bun run check:skins` (docs) | a divergent export is missing from `docs/src/core/platform-skins.ts`, or a registered name is not divergent | `docs/src/core/platform-skins.ts` |
| `bun run check:materials` | see 5.3 | `tools/materials/manifest.ts` |
| `bun run check:interactions` and `tools/audit/state-recipes.test.ts` | see 6.3 | `tools/interactions/registry.ts`, `e2e/support/state-recipes.ts` |
| `tools/audit/checklists.test.ts:101-110` | `COMPONENT_PLANS.map(slug).sort()` must equal `COMPONENTS` slugs, each with a non-empty `families` and `specifics` | `tools/audit/plan-specifics.ts` (`slug`, `families`, `native`, `specifics`; FlowEditor `:281`) |
| `test/detail-specs.test.ts`, `detail-presentation.test.ts`, `docs-library.test.ts`, `docs-showcase.test.ts`, `docs-rooms.test.ts`, `docs-navigation*.test.ts` | see 10.4-10.5 | `tools/v4/repository-components.ts`, `docs/src/sections/<page>.tsx`, then `bun run v4:specs` |
| `tools/docgen/doc-structure.test.ts` | S1-S12 over every `.md` against the registry | the `.md` |
| `test/public-api.test.ts` + `check:api` | see section 11 | `tools/api/manifest.ts`, snapshot |
| `test/prop-table.test.tsx` | a generated `<dir>-docs.tsx` is malformed or lacks axes/defaults | the `*Props` JSDoc, then `docs:gen` |
| `test/material-solid-fallback.test.tsx`, `glass-tint.test.tsx`, `glass-controls.test.tsx`, `dense-overlays.test.tsx` | pane hosts and layers (named in CLAUDE.md and the headers I read) | the component's material usage |
| `test/dist-smoke.test.tsx` | the compiled `dist/` barrel fails to render components (skipped when `dist/` is absent). The Video commit added to it; **not checked** whether new components must be added | possibly the test |

Also named and not read: `test/behavior-smoke-a..d`, `test/focus-ring.test.tsx`, `tools/native/shared-fixtures.test.ts`,
`tools/skins/references.test.ts`, `tools/package/consumer-sync.test.ts`, `tools/consumer/cli.test.ts`, and the other
`tools/audit` tests. Treat those as **not checked**; if `bun run test` names one, the failure message will say what to add.

### 13.3 PLATFORM-REFERENCES.md row format (Verified lines 108-122)

Pipe table: `| <key> | <Treatment> | <Build> | <iOS cell> | <Android cell> | <Web cell> |`. A cell is a link with a
parenthetical, or `(none: <reason the platform ships no control>)`. Chat's row (`:119`) is
`| chat | Shared | Built | (none: iOS has no conversation control; ...) | (none: Material 3 has no chat or conversation component; ...) | (none: no established web component library ships a conversation thread; ...) |`.
FlowEditor's (`:115`) cites React Flow for the web cell. `Treatment`: `Full` and `Light` mean the component's own skin
differs per platform; `Shared` means it is the web skin on every platform; `Missing` is backlog. `Build` is `Built`.

The row key is the docs slug (or the `referenceKeyFor(slug, category, keys)` mapping for grouped rows; **not checked**
for components that share a row). **A new component without a row fails** `test/platform-references.test.ts:134`.
Write the web cell as the shadcn.io AI component it follows.

### 13.4 Where radii, text sizes and roles are declared (Verified)

- Corners: read `shape.<platform>.<role>` or `platformShape.<platform>.<role>`. A role the component plays is also
  declared in `COMPONENT_ROLES["<tier>/<dir>"]` in `tools/tokens/shape-roles.ts` (`:360`; Chat `:425`, FlowEditor `:433`
  `["card", "tile"]`). `designmd:gen` reads that table, so edit it, then regenerate `DESIGN.md`.
- Text under 12 px: the file and field name in `tools/tokens/type-roles.ts` (`:36-40`: FlowEditor's `edgeLabelText: "tiny"`).
  A declared role is per text style, never per component.

---

## 14. Ground truth: what three precedent commits touched, and the complete checklist

### 14.1 `git show --stat` (grouped; counts as read on 2026-12-05)

**`95af42512` feat(flow-editor): add FlowEditor (2026-11-08), 41 files**
- changeset: `.changeset/flow-editor.md`
- kit source: `src/organisms/flow-editor/flow-editor.{tsx,ios.tsx,android.tsx,shared.tsx,styles.ts,logic.ts,md}`,
  `src/organisms/index.ts`
- test: `test/flow-editor.test.tsx`
- docs registration: `docs/src/core/data/{components,detail-sections,detail-specs}.ts`, `docs/src/core/live-scope.ts`,
  `docs/src/core/platform-skins.ts`, `docs/src/data/nav.config.json`, `docs/src/catalog/organisms.tsx`
- docs generated: `docs/src/core/{descriptions,previews,registry}.ts` + `.ios`/`.android`, `docs/src/core/docs-chunks.json`,
  `docs/src/core/docs-index.ts`, `docs/src/core/examples/organisms/flow-editor/{dont-0-do,dont-0-dont,example-0..2,flow-editor-docs}.tsx`
- harness: `docs/src/app/(home)/testing/flow-editor.tsx`, `smoke/src/testing/flow-editor.tsx`
- tooling registries: `tools/api/manifest.ts`, `tools/interactions/registry.ts`, `tools/materials/manifest.ts`,
  `tools/native/liquid-motion.md`, `tools/v4/derive-detail-specs.ts` (taught to carry hand-off-less components)

**`a25d80bdf` Add controlled assistant conversation components (Chat, 2026-10-16), 33 files**
- changeset `.changeset/assistant-conversation.md`; kit `src/organisms/chat/chat.{tsx,ios,android,shared,styles,logic,md}`,
  `src/organisms/index.ts`; test `test/chat.test.tsx`
- docs: `components.ts`, `live-scope.ts`, `platform-skins.ts`, `previews.ts`, `registry.ts`, `descriptions.ts`,
  `docs-chunks.json`, `examples/organisms/chat/*`, `templates/chat.tsx`, `ui/preview-viewport.tsx`
- tooling: `tools/api/manifest.ts`, `tools/docs/component-usage-exceptions.ts`, `tools/interactions/registry.ts`,
  `tools/materials/manifest.ts`

**`fba739de6` Add Video (2026-09-24), 43 files** (historic: package name then `@ionizeio/canvas`, so some items differ)
- changeset `.changeset/video-atom.md`; kit `src/atoms/video/video.{tsx,ios,android,shared,styles,controls,md}`,
  `src/atoms/index.ts`; tests `test/{video,skins-smoke,dist-smoke}.test.tsx`
- an **optional peer** `expo-video` added to `package.json`, lockfiles, `docs/package.json`; `tools/rnw-preload.ts` stub
  for the new peer; assets (`docs/public/video-sample.*`, glyph PNGs); `README.md`
- docs registration and generated files as above; `tools/interactions/registry.ts`, `tools/materials/manifest.ts`

What those commits predate (and the tree now also requires): `PLATFORM-REFERENCES.md` row (the file exists and is
tested), `tools/audit/plan-specifics.ts` row, `e2e/support/state-recipes.ts` entry, `tools/v4/repository-components.ts`
(FlowEditor only), `docs/src/sections/<page>.tsx` card, `tools/tokens/{shape-roles,type-roles}.ts`, `test/skins-smoke`
row (FlowEditor and Chat have one), the `docs/public/ai/<version>/` generated references, `route-metadata.ts`, and
per-platform generated siblings. FlowEditor's commit did not list `PLATFORM-REFERENCES.md`, `plan-specifics.ts`,
`state-recipes.ts` or `skins-smoke` in the stat I read (it listed none of them), yet the tree now has entries for all
four. They were added later or in a follow-up commit; **I did not trace which**, but a fresh component must have them
today because the tests above enumerate `COMPONENTS`.

### 14.2 The complete checklist for adding a new public component (ordered; command or file per step)

0. **Decide.** Existing kit component fits? Use it. Almost fits? Extend it backward-compatibly (CLAUDE.md "Dogfood the
   kit"). Is it in the hand-off (`tools/v4/handoff/canvas-docs.js` slugs)? If not, step 5 applies.
1. **Source** in `src/<tier>/<dir>/`: `<dir>.shared.tsx` (props, Skin, resolvers, `createX(skin, parts)`),
   `<dir>.styles.ts` (`webSkin`, `iosSkin`, `androidSkin`; alias where no platform control exists),
   `<dir>.tsx` / `.ios.tsx` / `.android.tsx` (thin; platform parts imported by literal `.ios.js`/`.android.js`),
   optional `<dir>.logic.ts`. JSDoc summary on every web-entry export. Export the `*Props` type from all three entries.
   Anatomy parts, FILL/HUG, `useMaterialTheme` + `GlassPane`/`paneStyle`, `minTarget`, `aria-*` aliases as above.
2. **Barrel:** `src/<tier>/index.ts` add `export * from "./<dir>/<dir>.js";`.
3. **Docs page source:** `<dir>.md` per 10.1.
4. **Docs registration:** `docs/src/core/data/components.ts` `ENTRIES` (slug, name, category, `dir?`, `stageAlign?`);
   `docs/src/data/nav.config.json` (slug under a group); `docs/src/core/live-scope.ts` (import and object; also any new
   JSX tag used in fences).
5. **If not in the hand-off:** `tools/v4/repository-components.ts` (`REPOSITORY_COMPONENTS[slug]`,
   `REPOSITORY_KEYBOARD[slug]`, `REPOSITORY_CARDS`), and render the card in `docs/src/sections/<page>.tsx` as
   `<ShowcaseCard id="c-<slug>" ...>`. Then `bun run v4:specs` (rewrites `detail-sections.ts`, `detail-specs.ts`),
   and rewrite `docs/src/data/showcase.ts` with `bun tools/v4/derive-showcase.ts` (the doc `tools/v4/README.md` and
   `test/docs-showcase.test.ts:18` show it must equal `renderShowcase()`; there is no `package.json` script for it).
   If it IS in the hand-off, just `bun run v4:specs:check` should already pass.
6. **Generate docs:** `bun run docs:gen`.
7. **Platform references:** add the row to `PLATFORM-REFERENCES.md` (13.3).
8. **Three-up registry:** if any export is a divergent build, register it in `docs/src/core/platform-skins.ts` (imports
   plus the two tables); `bun run --cwd docs check:skins`.
9. **Public API:** `tools/api/manifest.ts` entries for every export and type; `bun run check:api --write-snapshot`;
   then `bun run check:api`.
10. **Materials:** `tools/materials/manifest.ts` one entry per public renderable (5.2); `bun run check:materials`.
11. **Interactions:** add the slug to `inventory` in `tools/interactions/registry.ts` and, for behaviour tests that exist,
    an `evidence` row; add `e2e/support/state-recipes.ts` entry; `bun run check:interactions` then
    `bun test ./tools/audit/state-recipes.test.ts`. Found while planning the AI chat foundation: an evidence row's
    `test` is the literal title of an active `test` or `it` (`tools/interactions/check.ts:13-17`); a component whose
    source reads `useHover` must also be added, in slug order, to the hard-coded list at
    `tools/audit/state-recipes.test.ts:152` and owes a hover recipe or exemption; and `disabled` handed to an injected
    kit part is a disabled-state signal (`tools/audit/interaction-signals.ts:36-46`), which rules out a `static` entry.
12. **Audit plan row:** `tools/audit/plan-specifics.ts` (`COMPONENT_PLANS`: slug, families, native, specifics).
13. **Axes:** if there is any hand-rolled resolver, `tools/axes/registry.ts` entry (or `NOT_AXES`), then
    `bun run axes:record`.
14. **Design-rule registries** as the tests demand: `tools/tokens/shape-roles.ts` (`COMPONENT_ROLES`),
    `tools/tokens/type-roles.ts` (text under 12 px), `test/touch-target-coverage.test.ts` lists (if `<Pressable`
    without `minTarget`). If you touched `COMPONENT_ROLES`, run `bun run designmd:gen`.
15. **Tests:** `test/<dir>.test.tsx` (behaviour, a11y state, controlled and uncontrolled, reduced motion, solid and glass
    render, logic); `test/skins-smoke.test.tsx` row; the anatomy group test; the component's `.logic` unit tests.
16. **Docs-side extras (optional):** catalog tile in `docs/src/catalog/<tier>.tsx`; harness route
    `docs/src/app/(home)/testing/<dir>.tsx` + `smoke/src/testing/<dir>.tsx` + `smoke/src/app/testing/<dir>.tsx` +
    `smoke/src/catalog/journeys.ts`; `tools/docs/component-usage-exceptions.ts` only if the docs page needs a reviewed
    styling allowance.
17. **Motion evidence** if an effect is judged by eye: record per 7.3 in `tools/native/liquid-motion.md`; add the tunable
    file to `.tuning-harness.json` `sources` if it holds tunables.
18. **Generated references:** `bun run agent-docs:gen`; `bun run designmd:gen` if roles changed; confirm
    `consumer:gen:check` and `notices:gen:check` are still clean.
19. **Changeset:** `.changeset/<slug>.md` per section 15. One per commit.
20. **Verify** with the focused set in section 16, then commit. CLAUDE.md (2026-11-17): use the repository's configured
    author identity; no AI trailers or links in commits or PRs.

---

## 15. Changesets

- Directory `.changeset/`: `README.md`, `config.json`, and pending entries. Config (`config.json`): changelog
  `@changesets/cli/changelog`, `access: public`, `baseBranch: main`, `commit: false`, `updateInternalDependencies: patch`.
  Today the only pending entry is `.changeset/remove-retired-project-records.md` (patch).
- Format: frontmatter naming **only** `@nannier/canvas` and the bump, then a summary written for a consumer reading the
  changelog. A changeset for any other package fails release preparation (CLAUDE.md "One package",
  `CONTRIBUTING.md:163-166`).
- Policy (`CONTRIBUTING.md:107-119`): a changeset for **every commit**, documentation and tooling included. `patch` by
  default. A `minor` needs a written justification naming the new user-visible capability (a component, public API,
  option or platform). Majors need the owner's explicit authorization. `.changeset/README.md` lists a new component among
  the "user-facing change[s]" that need a changeset but does not itself name the bump; the existing component changesets
  (`flow-editor`, `assistant-conversation`, `video-atom`) are all `minor`, so a new public component is a minor with that
  justification sentence.
- Example for a new component, modelled on `git show 95af42512:.changeset/flow-editor.md` (the `reasoning` name is
  illustrative):

```md
---
"@nannier/canvas": minor
---

Add Reasoning, a new public molecule: a collapsible block that streams an assistant's thinking while it works, shows how long it thought, and collapses once the answer starts. It reads Reduced Motion, announces its state to screen readers, and takes the platform's own Button where it has one. Minor justification: a new public component (Reasoning) with its types (ReasoningProps), which the assistant conversation components build on.
```

A non-component phase (for instance a new prop on an existing component) is `patch` unless it adds a new user-visible
option, in which case the minor justification names that option. Internal-only work (a registry entry, a test) is `patch`.

---

## 16. Quick verification for a single component

The owner (CLAUDE.md 2026-10-31; memory note "No CI, visual focus", 2026-10-28) wants **quick, targeted checks and visual
inspection, not full CI**. `bun run ci:local` and GitHub CI are not for this loop. The pre-push hook still runs the long
battery on a push (`.husky/pre-push`), so a phase must be green on it before it can be pushed.

### 16.1 Fast loop (seconds to a minute or two each)

```bash
bun test ./test/<dir>.test.tsx                       # the component's own suite (the `./` is required)
bun test ./test/skins-smoke.test.tsx                  # every platform entry mounts (adds your row)
bun test ./test/axes.test.ts                          # hand-rolled resolvers registered
bun test ./test/design-rules-shells.test.ts ./test/design-rules-source.test.ts ./test/design-rules-shape.test.ts ./test/design-rules-type-floors.test.ts
bun test ./test/touch-target-coverage.test.ts ./test/platform-references.test.ts ./test/native-roles.test.ts
bun test ./tools/audit/state-recipes.test.ts ./tools/audit/checklists.test.ts ./tools/docgen/doc-structure.test.ts
bun test ./test/docs-showcase.test.ts ./test/detail-specs.test.ts ./test/detail-presentation.test.ts ./test/docs-library.test.ts
bun run check:api                                     # reads source, no build
bun run check:materials
bun run check:interactions
bun run v4:specs:check
bun run typecheck                                     # src, tools/api, tools/audit and tools/axes (a bare `bunx tsc --noEmit` checks src/ alone)
```

### 16.2 Slower (run once per phase, not per edit)

- `bun run docs:gen` then `bun run docs:gen:check` (generates many files; the check is a dry run).
- `bun run agent-docs:gen:check`, `bun run designmd:gen:check` (read the whole source set).
- `bun run typecheck` (three tsc projects), `bunx tsc --noEmit -p docs/src/core/tsconfig.json`,
  `bun run --cwd docs typecheck` (the whole docs app; the slowest type pass).
- `bun run lint` (eslint over the repo).
- `bun run test` (the whole `./test ./tools` set, 20 s per-test timeout).
- `bun run build`, `verify-package`, `check-size`, `check-parity:check`, and `test/dist-smoke.test.tsx`: they need a fresh
  `dist/`.
- Out of scope for the loop: `ci:local`, Playwright e2e (`e2e/`), `typecheck:e2e` is a type-only pass and cheap enough to
  run before a push, native simulator smoke (`scripts/native-smoke.mjs`).

### 16.3 Look at it

CLAUDE.md requires visual inspection of UI changes and a "Preview" block of three links at the end of the phase:
`http://localhost:8081/components/<slug>` (web), `http://localhost:8790/ios?route=components/<slug>` and
`http://localhost:8790/android?route=components/<slug>`, with optional `scheme=`, `surface=` and `palette=` queries
(`bun run dev` in `docs/` serves Metro on 8081 and the native opener on 8790). Starting the Browser-pane `preview_start`
for `docs` takes over a running `bun run dev`; never stop it (memory note). Captures are temporary; do not commit them.

---

## Appendix: facts I could not settle

- Whether the owner wants one changeset per phase commit or one per component family (CONTRIBUTING says one per commit).
- Whether the nine `anatomy-parts-*` tests **fail** for a component with no entry, or only cover listed components.
- Whether any test forces an entry in `tools/axes/registry.ts` `MEASURE_COMPONENTS` for a new `MeasureProps` adopter.
- Whether `check-parity` needs anything for an extended hand-off component whose new prop the hand-off also names.
- Whether `consumer/canvas/SKILL.md` or `DESIGN.md` enumerate components beyond the shape-role table.
- Whether `test/dist-smoke.test.tsx` must list each new component.
- Which later commit added FlowEditor's `PLATFORM-REFERENCES.md`, `plan-specifics.ts`, `state-recipes.ts` and `skins-smoke` entries.
- The current gzip total for the kit against `JS_MAX_GZIP`; I did not build.
- Whether `axis()`/`pick()` tables escape `resolverSites` (the detector's header says it looks for `if`/ternary chains only).
