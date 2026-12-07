# Phase 31: Package Info → `PackageInfo`

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/package-info |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/package-info.md` |
| Kind | New kit component |
| Canvas exports | `PackageInfo`, types `PackageInfoProps`, `PackageInfoItem` |
| Tier and directory | molecule, `src/molecules/package-info/` |
| Docs page | `components/package-info`, new |
| Depends on | none |
| Unblocks | none |
| Size | S: one presentational card composed of the kit's Card, Badge and Divider, with no state, no input and no motion |
| New capability needed | none |

## 1. What the shadcn component does

Package Info is a card for one dependency change an agent made or proposes: the package name, a badge naming the kind of change, the version moving from old to new, and optional room for a description, free content such as breaking changes, and the package's own dependencies. One card per change, so a reviewer can read what was added, removed or upgraded. A full lockfile diff belongs in a Code Block instead.

**Parts.** `PackageInfo` (the root card, holding name, versions and change type), `PackageInfoHeader` (the row of name and badge), `PackageInfoName` (the name; children replace it), `PackageInfoChangeType` (a badge with an arrow, plus or minus icon and the change word; children replace the word and keep the icon), `PackageInfoVersion` (old version, arrow, new version), `PackageInfoDescription` (a muted paragraph), `PackageInfoContent` (free content under a rule), `PackageInfoDependencies` (a list with a small heading, named by `label`, default "Dependencies"), `PackageInfoDependency` (one row: name and version range).

**States.** Five change types: major, minor, patch, added, removed, each with its own badge colour; no change type means no badge. An added package shows only its new version, a removed one only its old version. Description, content and dependencies are each present or absent.

**Behaviour rules.**

- The card is presentational: it takes no input and holds no state. The app owns every value.
- Version strings render as given, so a caret range keeps its caret. Owner: the app.
- The app computes the change type from the two versions (no old version is added, no new version is removed, a different first number is major, a different second number is minor, otherwise patch). The card never computes it. Owner: the app.
- With both versions the row reads old, arrow, new, and the new version is emphasised. Owner: the component.
- With one version the row shows that version alone, with no arrow. Owner: the component.
- With neither version the row is not drawn. Owner: the component.
- Children of the name and of the change badge replace their text and keep the badge icon; children of the version row replace the whole row, arrow included. Owner: the app, through slots.
- The arrow turns around on a right-to-left page. Owner: the component.
- The app shows cards before an edit when it needs approval, and after it when it only informs. Owner: the app.

**Keyboard and accessibility.** Nothing is focusable. The change word is on the badge, so colour is never the only cue. The arrow is hidden from assistive technology and a hidden phrase reads the versions as "18.2.0 to 19.0.0". The dependency list is a `ul` named by its label, each row an `li`. The name is not a heading by default; the page suggests a heading for long lists. `data-change-type` sits on the card and the badge as a styling hook.

**Data.** A change `{ name, currentVersion?, newVersion?, changeType? }`; a dependency `{ name, version? }`. The AI SDK example derives the change type from an `updateDependencies` tool output with a helper.

**Unverified.**

- The default of `changeType` is garbled on the page, so the real default is unknown; the parts table says absent means no badge.
- The icon set behind the arrow, plus and minus glyphs is not named.
- Whether the root is a plain element or a Base UI wrapper is not stated.

## 2. What Canvas has today

Canvas has every piece this card is drawn from and no card for a dependency change.

- **Card.** The frame: `title`, `icon`, `actions` (the trailing header slot, `src/molecules/card/card.shared.tsx:127`), `outlined` ("the hairline on the card fill with no shadow", `src/molecules/card/card.shared.tsx:142`), `compact` (`src/molecules/card/card.shared.tsx:190`), `testID` and `style?: LayoutStyle` (`src/molecules/card/card.shared.tsx:251-254`). A card with plain children renders them inside its padded surface (`src/molecules/card/card.shared.tsx:522-534`) and paints that surface as static content material (`src/molecules/card/card.shared.tsx:591`). The web compact density is 14 padding with an 8 gap (`src/molecules/card/card.styles.ts:130`). Card's title is 500 21/25 (`src/molecules/card/card.styles.ts:349`), too large for a package name. Card ships its own iOS and Android skins (`src/molecules/card/card.styles.ts:190`, `src/molecules/card/card.styles.ts:223`), so a shell that composes it takes it as a part.
- **Badge.** Status tones `success`, `warning`, `error`, `info`, `neutral` (`src/atoms/badge/badge.shared.tsx:196-200`), resolved first match by `statusOf` (`src/atoms/badge/badge.shared.tsx:234-241`); metadata tones by `toneOf` (`src/atoms/badge/badge.shared.tsx:224-232`). A toned pill draws a leading dot in its ink (`src/atoms/badge/badge.shared.tsx:456`, `src/atoms/badge/badge.shared.tsx:498`) and its label is plain `Text` (`src/atoms/badge/badge.shared.tsx:499`). Badge has no icon slot. The default pill is 22 tall under a 12/16 label, the small one 18 under 11/14 (`src/atoms/badge/badge.styles.ts:38-39`). Badge aliases the web skin on both platforms (`src/atoms/badge/badge.styles.ts:84-85`), so it is imported directly.
- **Divider.** `horizontal`, `soft`, `strong`, `inset` (`src/atoms/divider/divider.shared.tsx:52-64`), web skin on every platform (`src/atoms/divider/divider.styles.ts:32-33`).
- **Ruled rows.** `DescriptionList` draws the hand-off's ruled row: a 1 px top rule in `border`, 9 above and below, 14 between term and value (`src/molecules/description-lists/description-lists.styles.ts:155-160`, values at `src/molecules/description-lists/description-lists.styles.ts:299`). `DescriptionList` itself is not composed here: its header band takes a title and subtitle only and every row is a term and value pair in its own type. The dependency rows reuse its metrics.
- **List semantics.** `listProps({ label })` and `LIST_ITEM` give a named list and its items on every platform (`src/style/list-semantics.tsx:35-45`).
- **Right to left.** `isRTL()` (`src/style/rtl.ts:18`, re-exported at `src/style/index.ts:22`) and the mirrored-glyph precedent in Breadcrumb (`src/atoms/breadcrumb/breadcrumb.shared.tsx:245-251`).
- **A group read as one phrase.** Kbd names a group of glyphs with `role="img"` and `accessibilityLabel`, because react-native-web gives the `text` role no DOM role and a name on a generic element is not read (`src/atoms/kbd/kbd.shared.tsx:176-184`). Stats hides a decorative arrow the same way this card needs to (`src/molecules/stats/stats.shared.tsx:257`).
- **Glyphs.** `arrowRight` and `arrowLeft` (`src/atoms/icon/icon.glyphs.ts:79`, `src/atoms/icon/icon.glyphs.ts:75`), `box` (`src/atoms/icon/icon.glyphs.ts:206`), `plus` and `minus` (`src/atoms/icon/icon.glyphs.ts:1419`, `src/atoms/icon/icon.glyphs.ts:1265`). Icon's `decorative` prop hides a glyph from assistive technology (`src/atoms/icon/icon.shared.tsx:107`).
- **Type.** `pageRoles.variantTitle` 500 14/18.2 (`src/style/type-scale.ts:104`), `pageRoles.tileCaption` 500 12/16 (`src/style/type-scale.ts:100`), `typeRoles.small` 400 13/19.5 (`src/style/type-scale.ts:26`), `typeRoles.mono` 400 13/19.5 (`src/style/type-scale.ts:29`), `MONO_FONT` (`src/style/mono.ts:17`).

Missing: the card itself, a change-type resolver, the version phrase, and the docs page.

## 3. Conversion decisions

| shadcn | Canvas | Reason |
|---|---|---|
| `PackageInfo` root | `PackageInfo`, a kit `Card` part, `outlined compact`, with the parts below as its children | the card frame is the kit's; `outlined` is the hand-off component page's card |
| `name` | `title: string` | the family's text prop (DECISIONS section 3); typed `string` because it truncates |
| `changeType` | booleans `major`, `minor`, `patch`, `added`, `removed` on one axis, first match in that order | no string enum for a state (`briefs/authoring-rules.md` rule 13) |
| no `changeType` | no badge | as the source |
| `currentVersion` | `currentVersion?: string` | same name, same meaning |
| `newVersion` | `newVersion?: string` | same name, same meaning |
| `className` (every part) | dropped | no styling escape hatch; `style?: LayoutStyle` places the card |
| `PackageInfoHeader` | internal row: title, then the badge at the end | a fixed row needs no part |
| `PackageInfoName` children | dropped; `title` only | a name is a string; a slot invites a hand-composed heading |
| `PackageInfoChangeType` | internal `Badge` with the tone the change maps to | the kit badge carries the word and the tone dot |
| ChangeType `variant`, `size`, `pill`, `render` | dropped | the tone follows the change; the size is the badge default |
| ChangeType children | `changeLabel?: string` | the `<part>Label` rule for a built-in word, and how an app localises it |
| ChangeType arrow, plus, minus icon | dropped; the tone dot Badge draws stands in | Badge has no icon slot (`src/atoms/badge/badge.shared.tsx:499`); section 12 item 1 |
| `PackageInfoVersion` | internal row: old version, arrow, new version | drawn from the two version props |
| Version children | dropped | a replacement row would lose the spoken phrase |
| `PackageInfoDescription` | `description?: string` | the family's secondary text prop |
| `PackageInfoContent` | `children` under a `Divider` | the body is `children` (rule 16) |
| `PackageInfoDependencies` | `dependencies?: readonly PackageInfoItem[]`, rendered as a named list | data the app owns arrives as typed objects |
| Dependencies `label` | `dependenciesLabel?: string`, default "Dependencies" | `<part>Label` for a built-in word; it names the list |
| Dependencies label with a count (demo) | the app writes the count into `dependenciesLabel` ("Dependencies (2)"); the card adds none | the source's count is demo code, and the caption and the list's name stay one string |
| `PackageInfoDependency` `name`, `version` | `PackageInfoItem` `{ name: string; version?: string }` | the type name rule (`<Component>Item`) |
| State: major, minor, patch, added, removed | Badge `error`, `warning`, `success`, `info`, `neutral` | the five status tones; section 5 |
| State: added shows only new, removed only old | follows from which versions the app passes | the app passes what it has; the row draws what it gets |
| Behaviour: versions shown as given | the strings render verbatim | as the source |
| Behaviour: app computes the change type | the app passes the boolean; no helper ships | semver policy is the app's (section 12 item 3) |
| Behaviour: arrow turns around in RTL | `isRTL() ? arrowLeft : arrowRight` | Breadcrumb's precedent |
| Behaviour: before or after an edit | the app's | no state |
| A11y: nothing focusable | nothing focusable | as the source |
| A11y: arrow hidden, hidden phrase | the version row is one `role="img"` group named "18.2.0 to 19.0.0"; `versionLabel?: string` replaces the phrase | no visually hidden text in React Native; Kbd's precedent |
| A11y: dependency `ul` named by label | `listProps({ label: dependenciesLabel })` and `LIST_ITEM` | the kit's list semantics |
| A11y: name not a heading | not a heading | as the source; section 12 item 4 |
| `data-change-type` | dropped | a styling hook; the booleans are the API |
| Composed from: Badge | `Badge` | imported directly; it aliases the web skin |
| Related: Message, Agent, Artifact, Attachment, Audio Player, Commit, Table | not composed | related pages only |
| Alternative: Code Block | not composed; the docs page points to `CodeBlock` with `diff` for a lockfile | as the source |
| Dependency: Badge | `Badge` | the kit's |
| Dependency: lucide icons | the kit's `Icon` glyphs (`arrowRight`, `arrowLeft`) | one icon set |
| Dependency: AI SDK `tool-updateDependencies` | docs example data only | the kit imports nothing from the AI SDK |
| Browser-only: CSS RTL mirroring | `isRTL()` picks the glyph | the accessor both platforms implement (`src/style/rtl.ts:14-18`) |
| Browser-only: visually hidden text | a named `role="img"` group | Kbd's precedent (`src/atoms/kbd/kbd.shared.tsx:176-184`) |
| Browser-only: data attributes | dropped | no styling hook |
| Browser-only: native `ul` and `li` | `listProps` and `LIST_ITEM` | the kit's list roles |

**One component, not parts.** Every shadcn part is a fixed region of one card fed by the root's props. As parts they would let an app reorder or restyle regions, which the kit's grammar does not offer. `PackageInfo` takes props for the regions and `children` for the one free region, so an app writes one element per change.

**State.** None. The component renders what it is given.

**Export names.** `PackageInfo` (DECISIONS section 2), `PackageInfoProps`, and `PackageInfoItem` for a dependency row (the `<Component>Item` rule).

## 4. Canvas API

```ts
import type { ReactNode } from "react";
import type { LayoutStyle } from "../../style/index.js";

/** One dependency of the package: its name and the version range it asks for. */
export interface PackageInfoItem {
  /** The dependency's name, as in its package manifest. */
  name: string;
  /** The version range, shown as given ("^1.1.0"). */
  version?: string;
}

export interface PackageInfoProps {
  /** The package's name, as in its manifest. One line; truncates at the end. */
  title: string;

  // Change (pick one; none draws no badge). Precedence when more than one is passed:
  // major, minor, patch, added, removed.
  /** A breaking upgrade: the error tone, "Major". */
  major?: boolean;
  /** A feature upgrade: the warning tone, "Minor". */
  minor?: boolean;
  /** A fix upgrade: the success tone, "Patch". */
  patch?: boolean;
  /** A new dependency: the info tone, "Added". */
  added?: boolean;
  /** A dependency taken out: the neutral tone, "Removed". */
  removed?: boolean;
  /** Replaces the change word on the badge, to localise it. */
  changeLabel?: string;

  // Versions.
  /** The version before the change, shown as given. */
  currentVersion?: string;
  /** The version after the change, shown as given and emphasised. */
  newVersion?: string;
  /**
   * Replaces the phrase a screen reader hears for the version row. Default:
   * "<currentVersion> to <newVersion>", or the one version passed.
   */
  versionLabel?: string;

  // Body.
  /** A muted line under the versions: what the package is for, or why it changed. */
  description?: string;
  /** The package's own dependencies, listed under the versions. */
  dependencies?: readonly PackageInfoItem[];
  /** Names the dependency list and heads it. Default "Dependencies". */
  dependenciesLabel?: string;
  /** Free content under a rule at the bottom of the card, such as breaking changes. */
  children?: ReactNode;

  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width: the parent layout container provides the bounds. */
  style?: LayoutStyle;
}
```

**Change axis.** `changeOf(p)` returns `"major" | "minor" | "patch" | "added" | "removed" | null`, first match in the order above, and is exported from the shared shell for the axes registry. More than one passed is a development warning naming the one that won (`devWarn`, `src/style/dev-warn.ts:37`).

**Words.** Major, Minor, Patch, Added, Removed. `changeLabel` replaces the resolved word; with no change passed it is ignored.

**Sizing.** FILL: the root is the kit Card, which is FILL; `style` is forwarded to it. No measure axis.

**No controlled state, no callbacks.** The card has nothing to report.

**Examples.**

```tsx
<PackageInfo title="react" major currentVersion="18.2.0" newVersion="19.0.0"
  description="The library for web and native user interfaces." />
```

```tsx
<PackageInfo title="zod" added newVersion="^3.23.8"
  dependencies={[{ name: "typescript", version: ">=5.0" }]} />
```

```tsx
<PackageInfo title="next" major currentVersion="14.2.3" newVersion="15.0.0">
  <Typography small>Async request APIs: cookies() and headers() now return promises.</Typography>
</PackageInfo>
```

## 5. Anatomy and look

**Anatomy parts** (`useAnatomyPart`, `src/style/anatomy.tsx:90`, inside an `AnatomyScope`, `src/style/anatomy.tsx:99`, so the Card's own parts stay inside it): Name, Change, Version, Description, Dependencies, Content.

**Measured geometry (2026-12-06).** The owner’s later geometry instruction in HANDOFF.md supersedes the original design estimates and the older geometry directions in the work breakdown. Measurements below use the saved rendered reference in `briefs/shadcn/measured/package-info.md`. The live reference confirmed the package mark, change glyphs and displayed title case.

| Piece | Rendered reference | Canvas implementation |
|---|---|---|
| Frame | 1 px border, 10 px corner, 16 px padding, 8 px column gap | Platform outlined Card with these metrics |
| Compact change list | 12 px vertical and 16 px horizontal padding, 4 px column gap | `compact` applies this density |
| Header | Centre-aligned, 12 px between name and pill | Name group grows and truncates its text first |
| Name | 16 px package glyph, 8 px gap, 500 mono 14/20 text | Kit box glyph and themed monospace |
| Badge | 20 px pill, 1 px border, 8 px horizontal inset, 4 px gap, 12 px icon, 500 12/16 word | Shared Badge renderer with private mark and size; arrow, plus or minus |
| Versions | 14/20 mono with 8 px gap, wraps; compact 12/16 | Quiet old value, 12 px decorative arrow, medium foreground new value |
| Description | 14/20 muted | Wraps inside the frame |
| Content | 4 px top margin after the ordinary card gap, 1 px rule, 12 px padding above content | A single Divider introduces dependencies and any children |
| Dependency caption and list | 500 12/16 caption, 8 px beneath it, 4 px between rows | Caption repeats the list name visually; hidden from assistive technology |
| Dependency row | 16 px gap, 12/16 mono; muted truncated name and foreground range | Name yields to range; no row dividers |

**Tones.** The change badges use Canvas error, warning, success, info and neutral for major, minor, patch, added and removed respectively. The badge text localises via `changeLabel`. Both upgrade arrows reverse in RTL. The Card supplies its platform material, the Badge supplies its own control material, and the interior is unpainted.

## 6. Behaviour

The package and badge glyphs are decorative. The measured reference shows dependencies within the ruled content section. The component renders one rule when dependencies or children exist, including when both are present.

**Rendering rules.**

- Badge: drawn when a change boolean resolves; tone and word from the change; `changeLabel` replaces the word.
- Versions: both given, old then arrow then new; one given, that one alone with no arrow; neither, no row. With only `newVersion`, the one version is drawn in the emphasised ink; with only `currentVersion`, in the muted ink.
- An `added` card with a `currentVersion`, or a `removed` card with a `newVersion`, draws what it is given. The card does not check the change against the versions.
- `dependencies` empty or absent: no caption and no list.
- `children` empty (`null`, `false`, `""`): no rule and no content.
- Long text: the title truncates at the end on one line; a dependency name truncates before its version; the description wraps.

**Keyboard.** None. The card holds no tab stop of its own; any focusable node in `children` keeps its own.

| Key | Effect |
|---|---|
| none | The card has no interaction; Tab passes through to any control the app put in `children` |

**Accessibility, every platform.**

- The title is plain text, not a heading.
- The badge reads its word ("Major"). The tone dot is drawn by Badge and adds no name.
- The version row is one node: `accessible`, `accessibilityRole="image"` with `role="img"`, `accessibilityLabel` and `aria-label` set to `versionLabel` or the default phrase, its glyph `decorative` and its texts inside it. This follows Kbd (`src/atoms/kbd/kbd.shared.tsx:176-184`), so a reader hears "18.2.0 to 19.0.0, image" in one stop on iOS, Android and the web, never "arrow".
- The dependency caption is hidden from assistive technology (`aria-hidden`, `accessibilityElementsHidden`, `importantForAccessibility="no-hide-descendants"`, as `src/molecules/stats/stats.shared.tsx:311`) because the list carries the same words as its name: `listProps({ label: dependenciesLabel })`. Each row is `LIST_ITEM` and reads its name then its version.
- No live region: the card announces nothing when its props change.

**Platform notes.** VoiceOver and TalkBack read the list's name and count where the platform supports list semantics; on the web the browser's `list` and `listitem` roles do it. Right to left: the rows run from the start edge by React Native's own flex direction and the arrow glyph swaps to `arrowLeft`; version strings are Latin digits and render as given.

**Pointer and touch.** Nothing reacts. No hover, no press.

## 7. Motion

None. The card has no state to animate, and the Badge pill does not move. Reduce Motion changes nothing. No tuning-harness obligation: no effect here is judged by eye and no tunable file is added.

## 8. Work breakdown

Follow `briefs/kit-conventions.md` section 14.2; the steps below name what is specific to this phase.

1. **Logic.** Create `src/molecules/package-info/package-info.logic.ts`: `CHANGE_WORDS` (`{ major: "Major", minor: "Minor", patch: "Patch", added: "Added", removed: "Removed" }`), `changeTone(change)` returning the Badge tone name, and `versionPhrase(current, next)` returning "X to Y", "X" or `null`. Pure, no React Native import.
2. **Skin.** Create `src/molecules/package-info/package-info.styles.ts`: `PackageInfoSkin` with the metrics of section 5 read from `typeRoles`, `pageRoles` and `MONO_FONT`, `webSkin`, and `export const iosSkin = webSkin; export const androidSkin = webSkin;`.
3. **Shell.** Create `src/molecules/package-info/package-info.shared.tsx`: the two interfaces with the JSDoc of section 4, `changeOf(p)` as an exported first-match chain, and `createPackageInfo(skin, parts: { Card })`. Badge, Divider and Icon are imported directly (each aliases the web skin, `src/atoms/badge/badge.styles.ts:84-85`, `src/atoms/divider/divider.styles.ts:32-33`).
4. **Entries.** Create `package-info.tsx`, `package-info.ios.tsx`, `package-info.android.tsx`: `export const PackageInfo = createPackageInfo(webSkin, { Card });` with `Card` from `../card/card.js`, and the `.ios.js` and `.android.js` Card with the platform skin in the other two, each with the comment FlowEditor's entries carry (`src/organisms/flow-editor/flow-editor.ios.tsx:6-8`). A JSDoc summary on the web export: "A card for one dependency change: the package, the kind of change, and its versions." Re-export both types from all three.
5. **Barrel.** Add `export * from "./package-info/package-info.js";` to `src/molecules/index.ts`.
6. **Page.** Create `src/molecules/package-info/package-info.md`. Usage is the first example of section 4. Variants, one fence each: Change types (five cards, one per boolean), Added and removed (one version each), Dependencies, Breaking changes (the third example of section 4), Several changes (three cards in a `Column`). Do and Don't: the change word on the badge against a colour-only marker; one card per change against one card for a whole lockfile (point to `CodeBlock diff`); `dependencies` data against a hand-composed list of `Typography` rows. Examples pass no style and follow `.agents/skills/canvas-example-style`; no example names a mobile platform.
7. **Docs registration.** `docs/src/core/data/components.ts`: `{ slug: "package-info", name: "PackageInfo", category: "Molecules" },` directly after the `file-tree` row and before the `flow-editor` row (`docs/src/core/data/components.ts:11`). `docs/src/data/nav.config.json`: `{ "slug": "package-info", "label": "PackageInfo", "icon": "box" }` directly after the `file-tree` entry of the "Surfaces & data" group (the group's `flow-editor` entry is at `docs/src/data/nav.config.json:504`). `docs/src/core/live-scope.ts`: add `PackageInfo` to the kit import and to the scope object (FlowEditor's lines are `docs/src/core/live-scope.ts:49` and `docs/src/core/live-scope.ts:221`).
8. **Repository filing.** In `tools/v4/repository-components.ts`, inside `REPOSITORY_COMPONENTS`, directly after the `file-tree` entry and before `"flow-editor"`:

   ```ts
   "package-info": {
     section: "Surfaces & data",
     after: "file-tree",
     props: "PackageInfoProps",
     tier: "molecule",
     spec: {
       k: "title=react;@Change:-|major|minor|patch|added|removed;currentVersion=18.2.0;newVersion=19.0.0;description=The library for web and native user interfaces.",
       an: ["Name", "Change", "Version", "Description", "Dependencies", "Content"],
       kb: "none",
       w: "fill",
     },
   },
   ```

   `kb: "none"` is the hand-off's key for a component with no keyboard, so no `REPOSITORY_KEYBOARD` row is added (a row under it throws, `briefs/authoring-rules.md` section 4). The spec has no `st`: the card has no interaction state. In `REPOSITORY_CARDS`, the `c-agent-output` card: append `"package-info"` to `links` and `"PackageInfo"` to `groupNames`. The scene in `docs/src/sections/data.tsx` is left alone (section 12 item 6). Then `bun run v4:specs` and `bun tools/v4/derive-showcase.ts`.
9. **Generate.** `bun run docs:gen`.
10. **Platform references.** Add to `PLATFORM-REFERENCES.md`, after the `file-tree` row: `| package-info | Shared | Built | (none: iOS has no dependency or package change control; the platform Card part frames the content) | (none: Material 3 has no dependency or package change component; the platform Card part frames the content) | [package-info (Web)](https://www.shadcn.io/ui/package-info) (shadcn.io Package Info: one card per dependency change, with the kind of change, the versions from and to, and its own dependencies) |`.
11. **Three-up.** The entries inject a divergent Card, so register the export in `docs/src/core/platform-skins.ts`: literal imports `import { PackageInfo as PackageInfoIOS } from "../../../src/molecules/package-info/package-info.ios.js";` and the Android twin beside the FlowEditor imports (`docs/src/core/platform-skins.ts:3-4`), `PackageInfo: PackageInfoIOS` in the ios table (FlowEditor's at `docs/src/core/platform-skins.ts:136`) and `PackageInfo: PackageInfoAndroid` in the android table (`docs/src/core/platform-skins.ts:156`). `bun run --cwd docs check:skins`.
12. **Public API.** `tools/api/manifest.ts`, beside `FlowEditor` (`tools/api/manifest.ts:310-311`): `PackageInfo: { kind: "component", docs: "components/package-info" }`, `PackageInfoProps: { kind: "type", docs: "components/package-info" }`, `PackageInfoItem: { kind: "type", docs: "components/package-info" }`. `bun run check:api --write-snapshot`, then `bun run check:api`.
13. **Materials.** `tools/materials/manifest.ts`, in the form of the `Card` entry (`tools/materials/manifest.ts:62`): `{"name": "PackageInfo", "tier": "molecules", "family": "package-info", "docsRoute": "components/package-info", "roles": ["static", "inherited"], "target": "G on the Card part; I on the title, versions, description, ruled dependency rows and content", "unpaintedVariants": "Ruled rows draw a hairline and no fill; the badge keeps its own control pane; children own their material.", "verification": ["solid-appearance", "glass-appearance", "mode-switch", "accessibility-fallback", "runtime-capability", "semantic-state"]}`. `bun run check:materials`.
14. **Interactions.** `tools/interactions/registry.ts`: add `"package-info"` to `inventory` after `"file-tree"`. No evidence row: the card has no interaction. `e2e/support/state-recipes.ts`, in the form of the static entries (`e2e/support/state-recipes.ts:2040-2041`, `e2e/support/state-recipes.ts:2330`): `"package-info": { static: true, reason: "A presentational card: it renders no control of its own and its examples hold none." },`. The shell hands no `disabled` to a part and reads no `useHover`, so the static entry stands and `tools/audit/state-recipes.test.ts:152` is unchanged. `bun run check:interactions`, `bun test ./tools/audit/state-recipes.test.ts`.
15. **Audit plan.** `tools/audit/plan-specifics.ts`, in the form of `flow-editor` (`tools/audit/plan-specifics.ts:280-291`): `{ slug: "package-info", families: ["data-display"], native: "DF / DF (neither platform ships a dependency change card; the platform Card part stays)", specifics: ["the change booleans resolve major, minor, patch, added, removed, with the word on the badge", "the version row draws both versions with an arrow, one version alone, or nothing", "the version row reads as one phrase and the arrow is never announced", "the dependency list is a named list of rows", "the arrow points the other way in a right-to-left layout"] }`.
16. **Axes.** `tools/axes/registry.ts`: `import { changeOf as packageInfoChangeOf } from "../../src/molecules/package-info/package-info.shared.tsx";` beside the `leadOf` import (`tools/axes/registry.ts:76`), and `subject({ id: "PackageInfo.change", components: ["PackageInfo"], pages: ["package-info"], resolver: "src/molecules/package-info/package-info.shared.tsx#changeOf", members: ["major", "minor", "patch", "added", "removed"], resolve: packageInfoChangeOf })` in the form of `Feed.lead` (`tools/axes/registry.ts:492`). `bun run axes:record`.
17. **Tests.** Section 10.
18. **Generated references.** `bun run agent-docs:gen`.
19. **Size.** Build and measure the three bundles before and after against `JS_MAX_GZIP` (`scripts/check-size.ts:153`); raise it in the same commit, in the file's own comment form, only if the kit crosses it.
20. **Changeset.** Create `.changeset/package-info.md`, `"@nannier/canvas": minor`: "Add PackageInfo, a card for one dependency change: the package, the kind of change (major, minor, patch, added, removed) on a toned badge, the versions from and to read as one phrase, a description, its own dependencies and free content. Minor justification: one new public component (PackageInfo) with its types (PackageInfoProps, PackageInfoItem), which agent output in a chat builds on."
21. **Verify** (section 10) and commit with the repository's author identity.

## 9. Chat integration

A `PackageInfo` reaches a thread as a `body` row, one card per change, with the reply's text in `content` when text precedes it:

```tsx
const rows: ChatMessageData[] = [
  { id: "u1", role: "user", content: "Upgrade React." },
  {
    id: "a1",
    role: "assistant",
    content: "I upgraded React and added zod for the form schema.",
    body: (
      <Column snug>
        <PackageInfo title="react" major currentVersion="18.2.0" newVersion="19.0.0" />
        <PackageInfo title="zod" added newVersion="^3.23.8" />
      </Column>
    ),
  },
];
```

The card is FILL, so it spans the row's content column (86 percent of the thread in the default layout, the reading column less 4 px in `assistant`, the full width in `terminal`; phase 08, section 5). Nothing in Chat changes in this phase.

## 10. Tests and verification

**`test/package-info.test.tsx`** (web entry, inside `ThemeProvider`):

- "the change booleans resolve major, minor, patch, added, removed in that order": each alone draws its word; `major minor` together draws Major and warns once in development.
- "no change draws no badge": no Badge word, and `changeLabel` alone draws nothing.
- "changeLabel replaces the change word": `<PackageInfo title="a" major changeLabel="Breaking" />` reads Breaking.
- "the version row draws both versions, one version, or nothing": with both, one `img` node named "18.2.0 to 19.0.0"; with only `newVersion`, named "19.0.0" with no arrow glyph; with neither, no `img` node.
- "versionLabel replaces the spoken phrase".
- "the arrow is hidden and mirrors in a right-to-left layout": the arrow is `decorative`; with `isRTL` stubbed true the glyph is `arrowLeft`.
- "dependencies render as a named list": a `list` role named "Dependencies" holding one `listitem` per item; `dependenciesLabel` renames it; the caption text is hidden from assistive technology; an empty array draws no list.
- "children render under a rule": a separator and the child are present; `null` children draw neither.
- "nothing in the card is focusable": no element with a tab index.
- "the solid and glass trees match outside the card frame": under `<ThemeProvider glass>` the only material node is the Card's surface.

**`test/package-info.logic.test.ts`**: `versionPhrase` for both, one and no versions; `changeTone` for the five changes.

**Existing suites to extend.** `test/skins-smoke.test.tsx`, in the form of Collapsible's row (`test/skins-smoke.test.tsx:216`): `{ name: "PackageInfo", dir: "molecules/package-info", file: "package-info", props: { title: "react", major: true, currentVersion: "18.2.0", newVersion: "19.0.0", description: "UI library", dependencies: [{ name: "scheduler", version: "^0.25.0" }] }, children: txt("Breaking changes") }` (the file's `txt` helper wraps the string in a `Text`, `test/skins-smoke.test.tsx:37`, since a bare string under a `View` is not valid React Native), so the injected Card mounts on all three entries. `test/anatomy-parts-data.test.tsx`, beside Chat's case (`test/anatomy-parts-data.test.tsx:52-57`): `it("PackageInfo", ...)` with the same props expecting `["Change", "Content", "Dependencies", "Description", "Name", "Version"]`.

**Focused commands.**

```bash
bun test ./test/package-info.test.tsx ./test/package-info.logic.test.ts
bun test ./test/skins-smoke.test.tsx ./test/anatomy-parts-data.test.tsx ./test/axes.test.ts
bun test ./test/design-rules-shells.test.ts ./test/design-rules-source.test.ts ./test/design-rules-type-floors.test.ts
bun test ./test/platform-references.test.ts ./test/native-roles.test.ts
bun test ./test/docs-showcase.test.ts ./test/docs-library.test.ts ./test/detail-presentation.test.ts ./test/detail-specs.test.ts ./test/docs-platform-content.test.ts
bun test ./tools/audit/state-recipes.test.ts
bun run check:api && bun run check:materials && bun run check:interactions && bun run v4:specs:check
bun run check:docs-components
bun run --cwd docs check:skins && bun run --cwd docs check:nav
bun run typecheck && bun run --cwd docs typecheck
```

Once per phase: `bun run docs:gen:check`, `bun run agent-docs:gen:check`, the build and `check-size`.

**By eye.** `/components/package-info` and the `c-agent-output` card's chip on the Data section page:

- Web, iOS, Android; light and dark; solid and glass; 390 and 1440 wide; violet and one other palette.
- All five change types side by side; a 60-character package name truncating before the badge; a long dependency name truncating before its version.
- A right-to-left run for the arrow and row order.
- The largest system font size on iOS and Android.
- VoiceOver, TalkBack and a desktop screen reader on the version row: one phrase, no arrow.

The report ends with the Preview block for `components/package-info`.

## 11. Acceptance criteria

- [ ] `PackageInfo`, `PackageInfoProps` and `PackageInfoItem` are exported from `@nannier/canvas`.
- [ ] No string enum, no `style` restyle and no class hook; the change resolves major, minor, patch, added, removed, and a conflict warns in development.
- [ ] The change word is on the badge in the tone section 5 names; `changeLabel` replaces it.
- [ ] The version row draws both, one or no versions as section 6 says, reads as one phrase, and never announces the arrow; `versionLabel` replaces the phrase.
- [ ] The arrow points the other way in right to left.
- [ ] Dependencies are one named list of rows; the caption is not read twice.
- [ ] Nothing in the card is focusable and nothing is a live region.
- [ ] The frame is the platform Card part on iOS and Android, registered in `docs/src/core/platform-skins.ts`; everything inside is the web look; `PLATFORM-REFERENCES.md` has the `Shared` row.
- [ ] In glass mode the only material is the Card's content pane and the badge's own; solid mode holds no material node.
- [ ] Every text is 12 px or larger; every metric traces to section 5's sources.
- [ ] `components/package-info` renders with its playground, anatomy and variants; `package-info` is declared after `file-tree` and before `flow-editor` in `REPOSITORY_COMPONENTS` and in `ENTRIES`; `c-agent-output` links it.
- [ ] API, materials, interactions, state recipes, audit plan and axes registries each have their entry and their check passes.
- [ ] The focused commands of section 10 pass; the changeset is a minor naming only `@nannier/canvas`.

## 12. Risks and open questions

1. **No icon on the change badge.** The source's badge carries an arrow, plus or minus glyph; Badge renders its children in `Text` and has no icon slot (`src/atoms/badge/badge.shared.tsx:499`), and its tone dot already leads a toned pill (`src/atoms/badge/badge.shared.tsx:498`). Recommended: ship the dot and the word, no glyph. Reason: the word carries the meaning, the dot is the kit's status mark, and adding an `icon` slot to Badge is an extension of a shipped atom for a decorative glyph. If the owner wants the glyph, extend Badge with `icon?: IconName` drawn in the dot's place, in its own patch.
2. **The version phrase is English.** "to" is composed in the shell, as Chip composes "Remove" (`src/atoms/chip/chip.shared.tsx:685`). Recommended: `versionLabel` replaces the whole phrase, so an app localises it per card. Reason: a separate `toLabel` word would still fix the word order.
3. **No change-type helper.** The source page shows the app deriving the change type. Recommended: ship none. Reason: semver policy differs (a 0.x minor may be breaking, prerelease tags, ranges with carets), and the source leaves it to the app.
4. **Not a heading.** The source suggests a heading for long lists. Recommended: no heading prop. Reason: the kit has no heading level grammar on cards (Card's own title is not a heading either), and a page of many cards is better a `Column` the app names. If a reviewer finds long agent outputs hard to navigate, add `heading` as a boolean that sets `role="heading"` on the title, as `src/organisms/dialog/dialog.shared.tsx:444` does.
5. **`role="img"` for the version row.** VoiceOver and TalkBack append "image" to the phrase. Recommended: accept it, following Kbd's reasoning (`src/atoms/kbd/kbd.shared.tsx:176-180`), because the web otherwise reads the two versions with no word between them. Confirm by ear in the by-eye pass; if a reader stumbles, the alternative is `accessible` with the `text` role on native only, which needs a platform part and is not worth it for one word.
6. **The showcase scene is left alone.** A one-line `PackageInfo` would fit the `c-agent-output` scene, and DECISIONS section 9 allows a joining phase to add a part that fits in a line or two; it does not require it. The scene is one agent run (its terminal lines, its test run and the commit at its end), and a dependency card would add a third kind of pane to a run that already ends on its commit. Recommended: link the chip and add nothing to the scene. Reason: DECISIONS section 9 forbids a gallery, and the page's own examples show every state.
7. **The badge tone for `removed`.** The source uses a muted secondary badge; the kit's `secondary` is a metadata tone with no dot, while `neutral` is a status tone with one. Recommended: `neutral`, so all five changes share the status family and its dot. Reason: one family reads as one axis.
8. **The Card part's platform frame.** On iOS and Android the frame is the platform Card, so the card's corner and fill differ from the web. Recommended: keep it. Reason: DECISIONS section 6 has new components inject the platform's parts, and Card is the kit's frame for a content pane (dogfood rule). The alternative, a `GlassSurface` of its own, would draw a second card look.

**Not verified.**

- The bundle size after this phase; nothing was built.
- That `tools/axes/resolver-sites.ts` reads `changeOf` as the only axis in the shell.
- That `bun tools/v4/derive-showcase.ts` accepts the joined card unchanged; phase 26 creates it.
- How VoiceOver, TalkBack and desktop screen readers speak the `img` version row.
- The exact line of the `file-tree` entries in each registry: phase 30 adds them.
