# Phase 18: Sources → `Sources`

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/sources |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/sources.md` |
| Kind | New kit component |
| Canvas exports | `Sources`, types `SourcesProps`, `SourcesItem`. Kit-internal, not public: `urlHost` |
| Tier and directory | molecule, `src/molecules/sources/`; the host function sits in `src/style/` beside the kit's other pure helpers |
| Docs page | `components/sources`, new |
| Depends on | 01 (it renders through `Trace` and `TraceLine` and takes the line's link, disclosure and list behaviour from them) |
| Unblocks | 19 (the citation chip shows the same host and imports `urlHost`) |
| Size | S: one component with no skin of its own over two existing ones, one pure function, typed data |
| New capability needed | none |

## 1. What the shadcn component does

A line under an assistant reply that counts the pages the agent drew on ("Used 3 sources") and opens into a list of links, one per page, so a reader can check where an answer came from. On shadcn.io it is a pattern, not an installable file: a `Trace` holding one collapsible line whose content is a nested `Trace` of links. Inline Citation ties one sentence to one page; Sources lists every page under the reply.

**Parts.**

- The trigger line: a globe glyph, the counted title, a chevron. It is a button that reports whether the list is showing.
- The list: revealed when the line opens.
- A source link: one line holding the page title on a single truncated line and an arrow glyph that points up and out.

**States.**

- Closed or open. The demo starts open; without that it starts closed.
- One source reads "Used 1 source"; more read "Used N sources".
- No sources: nothing is rendered at all.

**Behaviour rules.**

- The open state belongs to the line (uncontrolled, with an initial value); the app may control it.
- The count is the length of the list the app passes. The app removes duplicates by address first, keeping the first; a page cited twice in a raw list is counted twice.
- A link opens the page in a new browser tab without a referrer.
- A link's text is the source's title, or the host of its address when it has no title. The full address is never shown, because the line keeps to one row and truncates.
- The app shows the line after the reply text has finished and only when there is at least one source, so it never pushes answer text down while the reply streams.
- Closed suits long conversations; open suits research tools.

**Keyboard and accessibility.**

- Tab reaches the trigger, then each source while the list is open. Closed, the links are out of the tab order.
- Enter and Space toggle the trigger. Enter on a source opens the page.
- The trigger is a button with an expanded state, so a screen reader hears the count and whether the list shows.
- A source is a link named by its title, followed by a note that it opens in a new tab. The glyphs are hidden from assistive technology.

**Data.** `{ url: string; title?: string }[]`. With the AI SDK the items come from message parts of type `source-url` (`sourceId`, `url`, optional `title`), which the app filters and de-duplicates.

**Browser-only mechanisms.** Anchors with a new-tab target; a visually hidden text span; a CSS variant that flips the arrow under right-to-left; a CSS height animation on the panel; the `URL` constructor for the host.

**Unverified.** The internals of shadcn.io's Trace (not fetched). The install command (behind sign-in). The page gives no timings.

## 2. What Canvas has today

Everything this pattern is made of exists once phase 01 has landed; nothing in the kit counts sources or reads a host out of an address.

**The line and the list (phase 01).** `plans/ai-chat/phases/01-trace.md` section 4 defines `Trace` (a named list, `label`) and `TraceLine` (`title`, `icon`, `mark`, `children` for an expandable line, `href`, `external`, `onPress`, `open`, `defaultOpen`, `onOpenChange`, `disabled`, `accessibilityLabel`). Its third example is this pattern written by hand: a line titled "Used 2 sources" holding a `Trace` of link lines. Its section 6 settles the parts this phase relies on:

- An external link line without `onPress` prevents the press and calls `Linking.openURL(href)`, the rule `Button` already follows (`src/atoms/button/button.shared.tsx:331`): the system browser on iOS and Android, a new tab on the web. On the web the line is a real anchor, and a modifier or auxiliary click is left to the browser through `browserOwnsClick` (`src/style/link-press.ts:4`).
- An external line's accessible name ends with "opens in the browser", and its trailing glyph is `arrowUpRight` (`src/atoms/icon/icon.glyphs.ts:88`).
- Closed content is not laid out and is hidden from assistive technology, so closed links cannot be focused or read.
- A line inside a `Trace` is a list item; a line rendered alone takes no list role.
- Both exports are one build on the web, iOS and Android, with no injected part.

**The glyph.** `globe` is in the kit's glyph set (`src/atoms/icon/icon.glyphs.ts:882`) and `TraceLine` takes a glyph by name through `icon` (`IconName`, `src/atoms/icon/icon.glyphs.ts:2994`).

**Item press precedent.** A list that reports a press on one of its items passes the index and the event: `onPressItem?: (index: number, event: GestureResponderEvent) => void` on `StackedList` (`src/molecules/stacked-lists/stacked-lists.shared.tsx:148`).

**Addresses.** No module under `src` constructs a `URL` (a search for `new URL(` finds nothing), so the kit has never depended on that global being complete on Hermes. `Button` hands the address string to `Linking` unparsed (`src/atoms/button/button.shared.tsx:331`).

**Docs filing.** Repository components are declared in `tools/v4/repository-components.ts:42-50`, their keyboard tables in `:53-55` and their section cards in `:82-93`. Phase 01 section 8 records the order rules for a chain of entries and creates the `c-agent-trace` card this phase joins.

**Missing.** A component that takes the sources as data, counts them, falls back to the host for an untitled source and renders nothing for an empty list. A host function.

## 3. Conversion decisions

| shadcn | Canvas | Note |
|---|---|---|
| Sources (pattern the app copies) | `Sources`, one component | The app passes data and gets the line and the list |
| `sources: { url, title? }[]` | `items: readonly SourcesItem[]` with `href`, `title`, `mark`, `id` | `href` is the kit's link field (DECISIONS 3, links); `mark` is the app-owned leading slot of DECISIONS 3.7 |
| Trigger line: globe, "Used N sources", chevron | one `TraceLine` with `icon="globe"`, a composed `title`, content | The chevron and the expanded state are the line's |
| Singular and plural title | `sourcesTitle(count)`; `title` replaces the composed text | The override is how an app localises it |
| Nested Trace | `Trace` with `label`, default "Sources" | The list's accessible name |
| Source link: title, arrow | `TraceLine external` with `href` | One line, truncated, `arrowUpRight` |
| Title falls back to the host | `urlHost(href)` when `title` is empty | Without a leading `www.` (see below) |
| New tab, no referrer | `external`: the system browser on every platform | Phase 01's link rule |
| Hidden "(opens in a new tab)" text | the line's composed name ends "opens in the browser" | Phase 01, section 6 |
| `defaultOpen` on the collapsible | `open`, `defaultOpen`, `onOpenChange`, `disabled` | Passed to the trigger line |
| No sources: render nothing | `items` empty returns `null` | No empty line, no list role |
| Count after de-duplication | `items.length`; the app de-duplicates | Stated in the docs |
| Shown after the reply finishes | the app's choice of when to add the row | Section 9 |
| AI Elements trigger with a `count` prop | dropped | The count is the list's length; a second source of truth invites a mismatch |
| Arrow flips under right-to-left | dropped | The kit mirrors no directional glyph (phase 01, section 12, item 13) |
| Panel height animation | the line's reveal | Phase 01, section 7 |
| `URL` constructor | `urlHost`, a pure string function | No dependence on the runtime's `URL` |
| lucide `GlobeIcon`, `ArrowUpRightIcon` | the kit glyphs `globe` (`src/atoms/icon/icon.glyphs.ts:882`) and `arrowUpRight` (`:88`) | No icon package |
| Base UI collapsible (through Trace) | the expandable `TraceLine`'s own disclosure | Phase 01 |
| Visually hidden text | the composed accessible name | No CSS utility |
| AI SDK `source-url` parts, `sendSources: true` on the route | the app maps the parts to `SourcesItem` (section 9); the route option is the app's server code | The kit reads no SDK type |
| Button and Hover Card listed under "with other components" | dropped | The pattern does not use them; Inline Citation (phase 19) is the hover card |
| Closed for long conversations, open for research tools | `defaultOpen`, the app's choice, stated in the docs | |

**Name.** `Sources`, the DECISIONS section 2 name. There is no `Source` export: one source is a `TraceLine`, and an app that needs a list the component cannot express (internal routes, mixed kinds) composes `Trace` and `TraceLine` directly, which the docs page shows.

**One component, typed data.** The pattern has one valid shape, so slots would only let it drift. A typed list also lets the count and the list come from the same value.

**State.** The open state belongs to the trigger line through phase 01's `useLiveDisclosure`: controlled with `open`, uncontrolled with `defaultOpen`, the reader's toggles reported through `onOpenChange`. `Sources` holds no state of its own. `live` is not exposed: nothing is running.

**Links are always external.** Every source opens in the system browser. A press is reported first through `onPressItem(index, event)` for the app's own record, then the page opens, which is phase 01's rule for an external line with a handler. A source that should route inside the app is not this component's job.

**The host.** `urlHost` returns the part of the address a reader names the site by: the authority with its user information, port and a leading `www.` removed, in lower case. shadcn.io prints `hostname` as it is for Sources and removes `www.` only for Inline Citation; Canvas removes it in both so the same page reads the same in the list and on the chip. It is a string function, not a `URL` read, because the kit has never relied on that global and a pure function is testable without a runtime.

## 4. Canvas API

```ts
import type { ReactNode } from "react";
import type { GestureResponderEvent } from "react-native";
import type { LayoutStyle } from "../../style/index.js";

/** One page the reply drew on. */
export interface SourcesItem {
  /** The page's address. Pressing the line opens it in the system browser. */
  href: string;
  /** The page's title, on one line. Without one the line shows the address's host. */
  title?: string;
  /** A leading mark the app owns (a favicon). The kit fetches none. */
  mark?: ReactNode;
  /** A stable key (the AI SDK's `sourceId`). Defaults to the address and position. */
  id?: string | number;
}

/** The counted line under a reply that opens onto the pages it drew on. FILL. */
export interface SourcesProps {
  /** The pages, de-duplicated by the app. An empty list renders nothing. */
  items: readonly SourcesItem[];
  /** Replaces the composed title ("Used 1 source", "Used 3 sources"). */
  title?: string;
  /** Names the list of links for assistive technology. @default "Sources" */
  label?: string;

  /** Controlled open state of the list. */
  open?: boolean;
  /** Initial open state when uncontrolled. @default false */
  defaultOpen?: boolean;
  /** Called with the reader's choice when they open or fold the list. */
  onOpenChange?: (open: boolean) => void;
  /** The line ignores input and is skipped by Tab; the list stays as it is. */
  disabled?: boolean;

  /** Called with the source's index and the press before its page opens. */
  onPressItem?: (index: number, event: GestureResponderEvent) => void;

  /** Replaces the counted line's accessible name. */
  accessibilityLabel?: string;
  /** E2E hook forwarded to the counted line's root. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width. */
  style?: LayoutStyle;
}
```

**Axes.** None. The component has no intent, size or status of its own.

**State.** `open` controlled, `defaultOpen` uncontrolled, `onOpenChange(open)` in both. `disabled` blocks the toggle.

**Names.** `label` names the list (the kit's prop for a list, phase 01 section 4, Names) and `accessibilityLabel` replaces the name of the one element that is the counted line.

**Sizing.** FILL: the root is a `TraceLine`, which fills its parent and hugs its words inside. No measure axis.

**Kit-internal pieces** (not exported from `src/style/public.ts` or the molecules barrel):

```ts
/**
 * The host a reader names a site by: "https://www.react.dev/learn?x=1#top" gives "react.dev".
 * The scheme, user information, port, path, query, fragment and a leading "www." are removed
 * and the rest is lower-cased. Text with no host in it is returned trimmed, as given.
 */
export function urlHost(url: string): string;

/** "Used 1 source", "Used 3 sources". */
export function sourcesTitle(count: number): string;
```

**Examples.**

```tsx
<Sources
  defaultOpen
  items={[
    { href: "https://react.dev/reference/rsc/server-components", title: "Server Components" },
    { href: "https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/" },
  ]}
/>
```

```tsx
<Sources
  items={sources}
  title={`${sources.length} Quellen`}
  label="Quellen"
  open={open}
  onOpenChange={setOpen}
  onPressItem={(index) => track("source_opened", sources[index].href)}
/>
```

```tsx
<Trace label="Sources">
  <TraceLine icon="fileText" title="Sizing guide" href="/guides/sizing" onPress={routeToGuide} />
  <TraceLine external icon="globe" title="react.dev" href="https://react.dev" />
</Trace>
```

The third example is the escape for a list `Sources` does not cover: internal routes beside external pages, composed from phase 01's parts.

## 5. Anatomy and look

**Anatomy parts.** `Sources` adds no node and no part of its own. The parts an `AnatomyProvider` numbers are the counted line's, as phase 01 names them: `Line`, `Leading`, `Title`, `Indicator`, `Content`. The link lines sit inside that line's `AnatomyScope` and register nothing.

**Metrics.** Every metric is phase 01's (`plans/ai-chat/phases/01-trace.md` section 5); this phase sets no number.

| Part | What is drawn | Source |
|---|---|---|
| Counted line | a `TraceLine`: the `globe` glyph at 16 in the title's ink, the title at 14/20 in `muted-foreground`, a 12 px `chevronDown` that turns when open | phase 01, section 5 |
| List | the line's content panel: 4 below the row, a 2 px start rule, lines 4 apart | phase 01, section 5 |
| Source line | a `TraceLine` link: the title on one line with an ellipsis, a 12 px `arrowUpRight`; a `mark` centred in the 16 by 20 leading cell when the item has one, no leading cell otherwise | phase 01, section 5 |
| Hover, press, focus, disabled | the line's | phase 01, section 5 |
| Touch floor | each line that does something is at least 44 tall on iOS and 48 on Android | phase 01, section 5 |

No corner radius, no text under 12 px and no new colour, so `tools/tokens/shape-roles.ts` and `tools/tokens/type-roles.ts` need no entry.

**Skins.** None. The component paints nothing itself, so there is no `sources.styles.ts`; the three entry files export the same shell. `Trace` and `TraceLine` are one build on the three platforms and inject no part (phase 01, section 5), so `Sources` is one build too and is not registered in `docs/src/core/platform-skins.ts:131`. Each platform's own face comes from the kit `Text` inside the line.

**Materials.** Ink in content (DECISIONS section 8). No pane, wash or rim in solid or glass; the tree is the same in both modes. Manifest role: `inherited`.

**Parity.** The hand-off draws no sources line and has no `K.def` for it. The component is declared in `tools/v4/repository-components.ts` and its detail spec is derived from that declaration (section 8).

## 6. Behaviour

**Rendering.**

1. `items` empty: the component returns `null`. Nothing is mounted and no list role is announced.
2. Otherwise it renders one `TraceLine` with `icon="globe"`, `title` (the prop, or `sourcesTitle(items.length)`), the disclosure props and `disabled`, and as its content one `Trace` named by `label`.
3. Each item becomes `<TraceLine external href={item.href} title={…} mark={item.mark} />`, keyed by `item.id` or, without one, by the address and the index together, so two entries for one address do not collide.
4. A line's title is `item.title` trimmed, or `urlHost(item.href)` when that is empty.
5. An item whose `href` is empty or only spaces renders as a static line with its title and warns in development. It is still counted: the count is the list's length, and filtering is the app's.

**`urlHost`, step by step.** Trim. Remove a leading scheme followed by `//` (letters, digits, `+`, `.`, `-`, then `://`). Cut at the first `/`, `?` or `#`. Drop everything up to and including the last `@`. Drop a trailing `:` and digits. Drop a leading `www.`. Lower-case. If nothing is left, return the trimmed input. A bracketed IPv6 host keeps its brackets. An internationalised host is shown as given; nothing is converted.

**Disclosure.** Phase 01's rules for an expandable line apply unchanged: a toggle sets the reader's choice and calls `onOpenChange(next)`; content mounts the first time the list is shown and stays mounted, hidden and unfocusable, when folded; folding while a source holds focus moves focus to the counted line first.

**Links.** Phase 01's rule for `external`: on the web the line is a real anchor with a new-tab target, so a middle click, a modifier click and the context menu work and are left to the browser; a plain press is prevented and the line calls `Linking.openURL(href)`. With `onPressItem` the handler is called with the index and the event first, then the page opens.

**Streaming.** The component draws what it is given. If `items` grows while it is mounted, the count in the title and the list update in place, and an open list stays open. The app adds the row after the reply's text has finished (section 9).

**Keyboard.**

| Key | Effect |
|---|---|
| Tab, Shift+Tab | Moves to the counted line, then to each source while the list is open. Closed sources and a disabled line are skipped |
| Enter, Space | On the counted line: opens or folds the list |
| Enter | On a source: opens the page in the browser. Space does nothing on a link |

**Roles and names.**

- The counted line is a button with the expanded state. Its name is its title, "Used 3 sources"; `accessibilityLabel` replaces it.
- The list is a list named by `label`; each source is a list item holding a link.
- A source's name is its title (or host), then "opens in the browser".
- The globe, the marks, the chevron and the arrows are hidden from assistive technology.
- No live region: the line appears after the reply and announcing it would interrupt the reply's own reading.

**Pointer and touch.** The line's hover ink where a pointer hovers and the platform's press feedback elsewhere, both phase 01's. There is no overlay, so there is no phone presentation.

## 7. Motion

Nothing of its own. The chevron's turn and the eased reveal on iOS and Android are the expandable line's (phase 01, section 7), with its Reduce Motion behaviour. Nothing is running, so the shared running loop is never started by this component. No tunable, no harness route and no evidence row: the phase changes no file listed in `.tuning-harness.json`.

## 8. Work breakdown

Follow `briefs/kit-conventions.md` section 14.2; the steps below name what is specific to this phase.

1. **Host function.** Create `src/style/url-host.ts` with `urlHost(url)` as section 6 defines it. Pure, no React Native import. Export it from `src/style/index.ts` beside the other internal helpers (the hub's hook exports start at `src/style/index.ts:33`). Do not add it to `src/style/public.ts`.
2. **Logic.** Create `src/molecules/sources/sources.logic.ts`: `sourcesTitle(count)`, `sourceTitle(item)` (the trimmed title or the host) and `sourceKey(item, index)`. Pure, no React Native import.
3. **Shell.** Create `src/molecules/sources/sources.shared.tsx`: the two interfaces with the JSDoc of section 4 and `export function Sources(props: SourcesProps)`, which imports `Trace` and `TraceLine` from `../trace/trace.js` and renders the tree of section 6. No `useState`, no style object, no platform import.
4. **Entries.** Create `sources.tsx`, `sources.ios.tsx` and `sources.android.tsx` in the same directory. Each re-exports `Sources`, `SourcesProps` and `SourcesItem` from `./sources.shared.js`, with the JSDoc summary on the web entry. There is no skin and no part to inject (section 5); the three files exist because every kit component has them and the platform resolver expects them.
5. **Barrel.** Add `export * from "./sources/sources.js";` to `src/molecules/index.ts`.
6. **Page.** Create `src/molecules/sources/sources.md` (`briefs/kit-conventions.md` section 10.1). Usage is the first example of section 4, with `defaultOpen`, because the detail page's playground and anatomy start from the first example. Variants, one fence each: Closed (no `defaultOpen`), Without titles (two items with only `href`), With marks, Controlled (inside `Stateful`, as `src/atoms/popover/popover.md:103` does), Disabled (`<Sources disabled items={…} />` with two items, so its line reads "Used 2 sources", which the state recipe of step 13 names), Composed by hand (the third example). Do and Don't: de-duplicate before passing against passing the raw parts; one `Sources` under the reply against one per paragraph; `Sources` against a hand-built line of `Icon` and `Typography`. Examples follow `.agents/skills/canvas-example-style` and pass no style. No example names a mobile platform.
7. **Docs registration.** `docs/src/core/data/components.ts`: add `{ slug: "sources", name: "Sources", category: "Molecules", stageAlign: "start" }` directly after the `checkpoint` row and before the `flow-editor` row (`docs/src/core/data/components.ts:11`). `docs/src/data/nav.config.json`: add `{ "slug": "sources", "label": "Sources", "icon": "globe" }` directly after the `checkpoint` entry of the "Surfaces & data" group (the group's `chat` entry is at `docs/src/data/nav.config.json:494`). `docs/src/core/live-scope.ts`: add `Sources` to the import and to the scope object, where `Popover` sits today (`docs/src/core/live-scope.ts:76`, `:248`).
8. **Repository filing.** In `tools/v4/repository-components.ts`, declare the entry directly after `checkpoint` and before `flow-editor`:

   ```ts
   sources: {
     section: "Surfaces & data",
     after: "checkpoint",
     props: "SourcesProps",
     tier: "molecule",
     spec: {
       k: "defaultOpen?1;disabled?",
       st: "-|hover|focus|disabled",
       an: ["Line", "Leading", "Title", "Indicator", "Content"],
       kb: "trace",
       w: "fill",
     },
   },
   ```

   `kb: "trace"` reuses the table phase 01 declares in `REPOSITORY_KEYBOARD`: its three rows (Tab to the next line that does something, Enter and Space to open or fold, Enter to follow a link) are this component's keyboard exactly, so no new row is added. The knob tokens are the DSL's boolean form (`tools/v4/derive-detail-specs.ts:161-167`). `items` has no knob; the playground takes it from the first example. No `title` knob: a text knob would replace the composed count and hide the rule the page documents.
9. **Showcase card.** In `REPOSITORY_CARDS`, on the `c-agent-trace` card phase 01 declares: append `"sources"` to `links` and `"Sources"` to `groupNames`. In the `AgentTraceCard` phase 01 defines in `docs/src/sections/data.tsx`, replace the last line of the card's `Trace`, the single external link, with `<Sources items={TRACE_SOURCES} />`, and add `Sources` to the kit import. Add `TRACE_SOURCES` to `docs/src/sections/data.data.ts`: two items, one with a title and one without. That is the whole change to the scene. Then `bun run v4:specs` and `bun tools/v4/derive-showcase.ts`.
10. **Generate.** `bun run docs:gen`.
11. **Platform references.** Add to `PLATFORM-REFERENCES.md`, after the `checkpoint` row: `| sources | Shared | Built | (none: iOS has no source or citation list control; a list of links is composed by the app) | (none: Material 3 has no sources component; provenance links are list items the app composes) | [sources (Web)](https://www.shadcn.io/ui/sources) (shadcn.io Sources: a counted line under a reply that opens onto one link per page) |`. No three-up registration (section 5), which `bun run --cwd docs check:skins` confirms.
12. **Public API and materials.** `tools/api/manifest.ts`, in the form of the `Popover` rows (`tools/api/manifest.ts:106-107`): `Sources` as `{ kind: "component", docs: "components/sources" }`, `SourcesProps` and `SourcesItem` as `{ kind: "type", docs: "components/sources" }`. `bun run check:api --write-snapshot`, then `bun run check:api`. `tools/materials/manifest.ts`, in the form of the `Divider` entry (`tools/materials/manifest.ts:25`): `{"name": "Sources", "tier": "molecules", "family": "sources", "docsRoute": "components/sources", "roles": ["inherited"], "target": "I counted status line and its link lines; ink in content.", "unpaintedVariants": "No pane in any mode; every line inherits the surface it sits on.", "verification": ["inherited-composition", "semantic-state"]}`. `bun run check:materials`.
13. **Interactions.** `tools/interactions/registry.ts`: add `"sources"` to `inventory` (`tools/interactions/registry.ts:5`) and one `evidence` row whose `test` string is the exact title of an active test: `{ id: "sources-disclosure-links", components: ["sources"], layer: "unit-web", file: "test/sources.test.tsx", test: "the counted line opens the list on Enter and Space and a source opens in the browser" }` (the file is one this phase creates). `e2e/support/state-recipes.ts`: a `sources` entry holding only `disabled: disabled("disabled", byRole("button", /^Used 2 sources/))`, on the Disabled variant (the helper at `e2e/support/state-recipes.ts:1767`). The shell renders only kit components, so its source gives it no hover, focus or press signal of its own: those are `TraceLine`'s, captured by the `trace` recipes, and a recipe on a control another kit component renders answers nothing (`tools/audit/state-recipes.test.ts:383`). Its one signal is the `disabled` it hands `TraceLine` (`tools/audit/interaction-signals.ts:36-46`), which rules out a `static` entry. The shell does not import `useHover`, so the declarer list at `tools/audit/state-recipes.test.ts:152` is unchanged. `bun run check:interactions`, `bun test ./tools/audit/state-recipes.test.ts`.
14. **Audit plan.** `tools/audit/plan-specifics.ts`, in the form of the `popover` row (`tools/audit/plan-specifics.ts:212`): `{ slug: "sources", families: ["data-display"], native: "shared", specifics: ["an empty list renders nothing", "the count is the list's length, singular and plural", "an untitled source shows its host without www", "every source opens the system browser and says so in its name", "closed sources leave the tab order"] }`.
15. **Axes.** No resolver is added. If `bun test ./test/axes.test.ts` reports one, record it in `tools/axes/not-axes.ts` with its reason.
16. **Tests.** Section 10.
17. **Generated references.** `bun run agent-docs:gen`.
18. **Size.** Build and measure the three bundles before and after against `JS_MAX_GZIP` (`scripts/check-size.ts:153`); raise it in the same commit, with the measured figures in the file's own comment form, only if the kit crosses it.
19. **Changeset.** Create `.changeset/sources.md`, `"@nannier/canvas": minor`: "Add Sources, a new public molecule: the counted line under an assistant reply that opens onto one link per page the reply drew on. It takes the pages as data, shows a page's host when it has no title, opens every page in the system browser and renders nothing for an empty list. Minor justification: a new public component (Sources) with its types (SourcesProps, SourcesItem)."
20. **Verify** (section 10) and commit with the repository's author identity.

## 9. Chat integration

Nothing in Chat changes in this phase. A sources line reaches a thread as its own `body` row after the reply's text row (DECISIONS 4.7), added by the app once the reply has finished:

```tsx
const messages: ChatMessageData[] = [
  { id: "m3", role: "assistant", content: answer },
  ...(done && sources.length > 0
    ? [{ id: "m3-sources", role: "assistant" as const, content: "", body: <Sources items={sources} /> }]
    : []),
];
```

- The row carries `body`, so its content column stretches and the FILL line resolves (DECISIONS 4.7).
- The app holds back the row until the reply is complete, the rule in section 1. Passing an empty list would also render nothing, but the row itself would still take its place in the thread.
- `Chat` imports nothing from this phase.
- The `source-url` parts of an AI SDK message map to `{ href: part.url, title: part.title, id: part.sourceId }` after the app has removed duplicates by `url`.

## 10. Tests and verification

**`test/url-host.test.ts`** (a new file this phase creates): `https://www.react.dev/learn?x=1#top` gives `react.dev`; `HTTP://Example.COM:8080/a` gives `example.com`; `https://user:pass@docs.example.org/x` gives `docs.example.org`; `react.dev/learn` (no scheme) gives `react.dev`; `https://[::1]:3000/` gives `[::1]`; `wwwexample.com` keeps its `www`; an empty string gives an empty string; `not a url` is returned trimmed.

**`test/sources.test.tsx`** (a new file this phase creates; web entry, inside `ThemeProvider`, state read through `aria-*`):

- An empty `items` renders nothing: no button, no list.
- One item gives "Used 1 source"; three give "Used 3 sources"; `title` replaces the text.
- The counted line is a button with `aria-expanded="false"`; `defaultOpen` starts it open; controlled `open` with `onOpenChange` receives the boolean; `disabled` blocks the toggle.
- The exactly titled case "the counted line opens the list on Enter and Space and a source opens in the browser": Enter opens, Space folds, Enter on a source calls `Linking.openURL` once with its address.
- An untitled item shows its host; a title of spaces falls back too.
- Each source is an anchor with the link role whose name ends "opens in the browser"; a modifier click calls nothing.
- `onPressItem` receives the index and the event, and the page still opens.
- The list is named "Sources", or by `label`; each source is a list item.
- Two items with one address render two lines with distinct keys and no key warning.
- An item with an empty `href` is static text and warns once.
- Folded after an open, the links are present, hidden and not focusable.
- Materials: the tree under `<ThemeProvider glass>` equals the solid tree.

**Existing suites to extend.** `test/skins-smoke.test.tsx`: one row in the form of Collapsible's (`test/skins-smoke.test.tsx:216`), `{ name: "Sources", dir: "molecules/sources", file: "sources", props: { defaultOpen: true, items: [{ href: "https://react.dev" }] } }`. `test/anatomy-parts-data.test.tsx`: an open `Sources` registers the five parts of section 5.

**Focused commands.**

```bash
bun test ./test/url-host.test.ts ./test/sources.test.tsx
bun test ./test/skins-smoke.test.tsx ./test/anatomy-parts-data.test.tsx ./test/axes.test.ts
bun test ./test/design-rules-shells.test.ts ./test/design-rules-source.test.ts
bun test ./test/platform-references.test.ts ./test/native-roles.test.ts
bun test ./test/docs-showcase.test.ts ./test/docs-library.test.ts ./test/detail-presentation.test.ts ./test/detail-specs.test.ts ./test/docs-rooms.test.ts ./test/docs-navigation.test.ts ./test/docs-platform-content.test.ts
bun test ./tools/audit/state-recipes.test.ts ./tools/audit/checklists.test.ts ./tools/docgen/doc-structure.test.ts
bun run check:api && bun run check:materials && bun run check:interactions && bun run v4:specs:check
bun run check:docs-components
bun run --cwd docs check:skins && bun run --cwd docs check:nav
bun run typecheck
```

Once per phase: `bun run docs:gen:check`, `bun run agent-docs:gen:check`, `bun run --cwd docs typecheck`, the build and `check-size`.

**By eye.** `/components/sources` and the `c-agent-trace` card on the Data section page:

- Web, iOS, Android; light and dark; solid and glass (the two must match); 390 and 1440 wide.
- Closed and open; one source and five; a title long enough to truncate before its arrow; titled, untitled and marked lines in one list.
- The line under a reply inside a `Card`, and three levels deep inside another `TraceLine`.
- A right-to-left run for the rule side and the row order.
- The largest system font size on iOS and Android.
- On each platform, press a source and confirm the system browser opens the page.

The report ends with the Preview block for `components/sources`.

## 11. Acceptance criteria

- [ ] `Sources` is exported from `@nannier/canvas` with `SourcesProps` and `SourcesItem`; `urlHost` and `sourcesTitle` are not public.
- [ ] No string enum, no `style` restyle and no class hook in the API; the item's link field is `href`.
- [ ] An empty list renders nothing.
- [ ] The counted line reads "Used 1 source" or "Used N sources", carries the `globe` glyph and reports its expanded state; `title` replaces the text.
- [ ] `open`, `defaultOpen`, `onOpenChange` and `disabled` work controlled and uncontrolled.
- [ ] An untitled source shows its host without `www.`, from a function that never constructs a `URL`.
- [ ] Every source is a real anchor on the web, opens the system browser on all three platforms and says so in its name; `onPressItem` is called first.
- [ ] Closed sources cannot be focused or read; the list is a named list of list items.
- [ ] One build on the web, iOS and Android with no skin file; `PLATFORM-REFERENCES.md` has the `Shared` row.
- [ ] No material node in solid or glass.
- [ ] `components/sources` renders with its playground, anatomy, states and keyboard table; the `c-agent-trace` card links `sources` and shows the line.
- [ ] `sources` is declared directly after `checkpoint` and before `flow-editor` in `REPOSITORY_COMPONENTS` and in `ENTRIES`.
- [ ] API, materials, interactions, state recipes and audit plan each have their entry and their check passes.
- [ ] The focused commands of section 10 pass; the changeset is a minor naming only `@nannier/canvas`.

## 12. Risks and open questions

1. **`href`, not `url`.** shadcn.io and the AI SDK call the field `url`. Decided: `href`, the name every kit link takes (`src/atoms/button/button.shared.tsx:43-51`), so one mapping line in the app replaces a second vocabulary in the kit.
2. **Every source is external.** An internal source does nothing useful here: phase 01's internal link needs an `onPress` on iOS and Android, and a per-item `external` flag would turn a data type into a routing API. Decided: external only, with the composed form documented for the rest.
3. **`www.` is removed.** shadcn.io keeps it in this pattern and removes it in Inline Citation. Decided: removed in both, one function. A reader who needs the exact host sees it in the browser.
4. **The runtime's `URL` is not used, and its state on Hermes was not checked.** The kit never constructs one, so the string function avoids the question. It does not validate: text that is not an address comes back trimmed and is shown as the title. Not verified: internationalised hosts on the three text engines.
5. **The strings are English.** "Used 1 source", "Used N sources" and "Sources" are composed by the kit, as phase 01's "opens in the browser" is. `title` and `label` replace the first two for an app that localises; the browser note needs the per-line `accessibilityLabel`, which this component does not expose per item. Recommended if a consumer asks: an `accessibilityLabel` field on `SourcesItem`.
6. **The app de-duplicates.** The component could remove repeated addresses itself, but then the count would differ from the list the app holds and `onPressItem` indexes would not match. Decided: the app's job, as on shadcn.io, stated in the docs.
7. **A dependency DECISIONS does not list.** DECISIONS section 2 gives phase 19 no dependency, and its section 5 has no row for the host function. This phase creates `urlHost` in `src/style/` and phase 19 imports it, because two copies of one rule would drift. Recommended change: add "Host of an address (`src/style/url-host.ts`), owner 18, reused by 19" to the section 5 table and "18" to phase 19's dependency cell.
8. **The globe is on the counted line, not on each source.** That is shadcn.io's form. Phase 01's hand-written example puts it on each link; both remain possible, since the composed form is public. A source line has no leading cell unless its item has a `mark`.
9. **No count prop.** The AI Elements trigger took a count separate from its children. Dropped: here the list is data, so the count cannot disagree with it.
10. **A counted line with one unusable item.** An item with an empty `href` is drawn as text and counted. Decided: draw what was given and warn, rather than hide data the app passed.
11. **Size.** A few hundred bytes. Measure and raise the ceiling with figures only if crossed (DECISIONS section 10).
12. **Not checked.** Whether the Anatomy figure registers the five parts through `Sources` without an anatomy props entry, and whether `tools/audit/state-recipes.test.ts` accepts the one `disabled` recipe as written. Each is a failing check with a clear message; fix it where the message points. Checked: a component with no skin file is accepted by the skins smoke test and the divergence reader, as `Icon` shows (its entries re-export the shared component, `src/atoms/icon/icon.ios.tsx:4`; its smoke row, `test/skins-smoke.test.tsx:121`; a name re-exported from the entry's shared module is the same build everywhere, `tools/skins/divergence.ts:59-61`).
