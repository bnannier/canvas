# shadcn.io facts: Package Info

Behaviour reference only. Source page: https://www.shadcn.io/ui/package-info (read 2026-12-05; fetched: true). Kind on shadcn.io: **component**.
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

A card for one dependency change: package name, a change-type badge (major, minor, patch, added, removed), the version moving from old to new, with room for a description, custom content and the package's own dependencies. Show one per change so people can review what an agent added, removed or upgraded. For a full lockfile diff use a Code Block.

## Parts and props

### PackageInfo

Root card; holds name, versions and changeType which child parts read. With no children it draws the header and version from props alone.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `name` | `string` |  | Package name as in package.json. |
| `changeType` | `PackageInfoChange (major \| minor \| patch \| added \| removed)` |  | Kind of change; absent means no badge. |
| `currentVersion` | `string` |  | Version before the change. |
| `newVersion` | `string` |  | Version after. |
| `className` | `string` |  | Merged classes. |

### PackageInfoHeader

Row for name and badge.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  |  |

### PackageInfoName

Package name; div that can render a heading; children replace the name.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  |  |

### PackageInfoChangeType

Badge with icon (arrow, plus or minus) and the change word; carries data-change-type; children replace the word and keep the icon.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `variant` | `default\|destructive\|ghost\|info\|link\|outline\|secondary\|success\|warning` | CHANGE_VARIANTS[changeType] | Badge variant. |
| `size` | `lg \| md \| sm` |  |  |
| `pill` | `boolean` |  |  |
| `render` | `ReactElement \| function` |  |  |
| `className` | `string` |  |  |

### PackageInfoVersion

Old version, arrow, new version with the new one emphasized; one version if only one given; nothing if neither; children render alone without arrow.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  |  |

### PackageInfoDescription

Muted paragraph.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  |  |

### PackageInfoContent

Area under a rule for custom content such as breaking changes.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  |  |

### PackageInfoDependencies

ul list with small heading; named by label.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | Dependencies | List heading; demo adds the count. |
| `className` | `string` |  |  |

### PackageInfoDependency

li row with name and version range.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `name` | `string` |  | Dependency name. |
| `version` | `string` |  | Version range like ^1.1.0. |
| `className` | `string` |  |  |

## States

- Change types: major (destructive, red), minor (warning, amber), patch (success, green), added (info, blue, plus), removed (secondary, muted, minus).
- No changeType: no badge.
- Added: only newVersion shown; removed: only currentVersion shown.
- With or without description, content or dependencies.

## Behaviour rules

- Purely presentational; no interaction. Data comes from the app.
- Version strings shown as given, so a caret range keeps its caret.
- App computes changeType from versions: no old is added; no new is removed; different first number is major; different second is minor; else patch (strip leading non-digits first). For 0.x versions a minor bump may be reported as major.
- Children on PackageInfoName and PackageInfoChangeType replace text but keep icons; PackageInfoVersion children replace everything including arrow.
- Show cards before an edit when approval is needed, after when informing.
- Arrows turn around in RTL pages.

## Keyboard and accessibility

- Plain content, nothing focusable.
- Change word on the badge, so color is not the only cue.
- Arrows aria-hidden; a hidden phrase reads 18.2.0 to 19.0.0.
- Dependency list is a ul named by label; each item an li.
- Name is not a heading by default; render a heading for long lists or wrap in a list.
- data-change-type on card and badge for styling.

## Composed from

- Badge
- Message (related)
- Agent (related)
- Artifact (related)
- Attachment (related)
- Audio Player (related)
- Commit (related)
- Code Block (alternative)
- Table (related)

## Dependencies

- Badge (component itself)
- lucide-react style icons for arrow, plus, minus (component itself, inferred)
- AI SDK tool part tool-updateDependencies (example only)

## Browser-only mechanisms

- CSS RTL arrow mirroring
- Visually hidden text between versions
- data attribute styling hooks
- Native ul and li semantics

## Data shapes

- Change: { name: string, currentVersion?: string, newVersion?: string, changeType?: major|minor|patch|added|removed }.
- updateDependencies output: { changes: [{ name, from?, to? }] } with changeType derived by the helper.
- Dependency: { name, version? }.

## Examples on the page

- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]

## AI Elements equivalent

AI SDK Elements Package Info (components/ai-elements/package-info.tsx). Same parts and props; now ChangeType uses theme Badge variants, Dependencies takes label with ul and PackageInfoDependency items, and arrows flip in RTL with a spoken from-to phrase.

## Notes

Root className default includes a top border and padding for the content rule (mt-1 border-t pt-3 appears for the content area). Cards are compact, fill width. No animation.

## Unverified

- The default value shown for changeType in the props table is garbled on the page ('== "removed" ? ('), so the real default is unknown.
- Exact icon set for the badge is not named.
- Whether PackageInfo has a Base UI wrapper element or plain div is not stated.
