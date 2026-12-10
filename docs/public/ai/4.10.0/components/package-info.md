# PackageInfo

Package: @nannier/canvas
Version: 4.10.0
Status: source-snapshot (not proof of an npm release)
Source SHA-256: 7a3a0d2dd55f253017103df5f49fbe32b5d647f942c9e6643720b9cc0fa93e59

Source: `src/molecules/package-info/package-info.md`
Human reference: https://canvas.nannier.com/components/package-info

## Public imports

```tsx
import { PackageInfo } from "@nannier/canvas";
```

The following examples are source excerpts. Supply application data and handlers; snippets using `tokens` read `const { tokens } = useTheme()` inside a component. Import React hooks from React. Intentional “Don't” examples illustrate unsupported patterns.

Show one dependency change in a card with its package name, change badge and versions.

Use a card for each package an agent proposes to install, upgrade or remove. Pass the versions exactly as they should appear, including range prefixes. Your app chooses the change type.

## Usage

```tsx
<PackageInfo title="react" major currentVersion="18.2.0" newVersion="19.0.0"
  description="The library for web and native user interfaces." />
```

## Variants

### Reference preview

A single reply can explain an upgrade, introduce a dependency and remove an obsolete one.

```tsx
<Column relaxed>
  <PackageInfo title="react-dom" major currentVersion="18.3.1" newVersion="19.2.0"
    description="React package for working with the DOM"
    dependencies={[{ name: "scheduler", version: "^0.27.0" }]} />
  <PackageInfo title="@tanstack/react-query" added
    description="Powerful asynchronous state management" />
  <PackageInfo title="lodash" removed currentVersion="4.17.21" />
</Column>
```

### Change types

Pass one change boolean per card. Use `compact` for a sequence of short changes.

```tsx
<Column snug>
  <PackageInfo compact title="express" major currentVersion="4.21.2" newVersion="5.1.0" />
  <PackageInfo compact title="next" minor currentVersion="15.1.6" newVersion="15.2.0" />
  <PackageInfo compact title="zod" patch currentVersion="3.24.1" newVersion="3.24.2" />
  <PackageInfo compact title="@tanstack/react-query" added newVersion="5.66.0" />
  <PackageInfo compact title="moment" removed currentVersion="2.30.1" />
</Column>
```

### Added and removed

An installation has a new version. A removal has a previous version.

```tsx
<Column snug>
  <PackageInfo title="zod" added newVersion="^3.23.8" />
  <PackageInfo title="lodash" removed currentVersion="4.17.21" />
</Column>
```

### Dependencies

Pass name and range pairs. Use the list label to add a count or translate the caption.

```tsx
<PackageInfo title="express" major currentVersion="4.21.2" newVersion="5.1.0"
  dependenciesLabel="Dependencies (6)" dependencies={[
    { name: "accepts", version: "^2.0.0" },
    { name: "body-parser", version: "^2.2.0" },
    { name: "cookie", version: "^0.7.1" },
    { name: "debug", version: "^4.4.0" },
    { name: "router", version: "^2.2.0" },
    { name: "send", version: "^1.1.0" },
  ]} />
```

### Breaking changes

Put migration notes under the versions as children.

```tsx
<PackageInfo title="next" major currentVersion="14.2.3" newVersion="15.0.0">
  <Typography small>Async request APIs such as cookies() and headers() now return promises.</Typography>
</PackageInfo>
```

### Several changes

Keep the package names visible when a reply contains multiple updates.

```tsx
<Column snug>
  <PackageInfo title="ai" minor currentVersion="4.1.0" newVersion="4.2.0" />
  <PackageInfo title="@ai-sdk/anthropic" added />
  <PackageInfo title="openai-edge" removed currentVersion="1.2.0" />
</Column>
```

## Do & Don't

### Describe the change

**Do** — Include the change word with its colour.

```tsx
<PackageInfo title="react" major changeLabel="Breaking" newVersion="19.0.0" />
```

**Don't** — Hide the change word and rely on the colour alone.

```tsx
<PackageInfo title="react" major changeLabel="" newVersion="19.0.0" />
```

### One package per card

**Do** — Give each change its own card. Use `CodeBlock diff` for a full lockfile diff.

```tsx
<Column snug>
  <PackageInfo title="react" major newVersion="19.0.0" />
  <PackageInfo title="zod" added newVersion="^3.23.8" />
</Column>
```

**Don't** — Put unrelated changes into one card.

```tsx
<PackageInfo title="package-lock.json" description="react 19.0.0, zod ^3.23.8" />
```

### Name the dependencies

**Do** — Pass dependency data so readers can navigate a named list.

```tsx
<PackageInfo title="react-dom" dependencies={[{ name: "scheduler", version: "^0.27.0" }]} />
```

**Don't** — Assemble dependency rows as paragraphs.

```tsx
<PackageInfo title="react-dom">
  <Typography small>Dependencies</Typography>
  <Typography small>scheduler ^0.27.0</Typography>
</PackageInfo>
```

## Accessibility

The change badge names its state, and each version row is announced as one phrase.
Use `versionLabel` to translate the whole phrase and `changeLabel` to translate the badge.
The visible dependency caption also names the list. The card introduces no tab stop.

## Supported props

### PackageInfoProps

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| title | string | yes |  | Package name. Truncates before the change badge. |
| major | boolean \| undefined | no | false | Breaking upgrade, shown in the error tone. |
| minor | boolean \| undefined | no | false | Feature upgrade, shown in the warning tone. |
| patch | boolean \| undefined | no | false | Fix upgrade, shown in the success tone. |
| added | boolean \| undefined | no | false | Newly introduced dependency. |
| removed | boolean \| undefined | no | false | Dependency taken out. |
| changeLabel | string \| undefined | no |  | Replaces the word on the change badge. |
| currentVersion | string \| undefined | no |  | Version before the change, displayed verbatim. |
| newVersion | string \| undefined | no |  | Version after the change, displayed verbatim. |
| versionLabel | string \| undefined | no |  | Replaces the spoken version phrase, including the word between the versions. |
| description | string \| undefined | no |  | Short description of the package or reason for the change. |
| dependencies | readonly PackageInfoItem[] \| undefined | no |  | Dependencies of this package. |
| dependenciesLabel | string \| undefined | no | "Dependencies" | Heads and names the dependency list. Defaults to "Dependencies". |
| children | ReactNode | no |  | Additional content under the divider, such as migration notes. |
| compact | boolean \| undefined | no | false | Tighter padding and smaller version text for a list of changes. |
| testID | string \| undefined | no |  | Test hook on the card. |
| style | LayoutStyle | no |  | Position within the parent layout. |

See [installation](https://canvas.nannier.com/ai/4.10.0/installation.md) for required peers and feature fallbacks.
