# Rules learned from the foundation phases

All AI chat components belong in the **AI** docs section at `/ai`. Use the AI navigation group and room for each new phase. This supersedes earlier Surfaces & data placement instructions.

Written 2026-12-05 from the verification and reconciliation of phases 01 to 07. Every phase
from 08 on follows these. They add detail to `plans/ai-chat/DECISIONS.md`; where the two
disagree, `DECISIONS.md` wins. Each rule exists because a foundation phase got it wrong
first.

## 1. The API grammar, as a checklist

1. Text props: `title` (or `children`), `description`, `detail` (a short trailing value),
   `meta`. Type a text prop `string` when the component truncates it or composes it into an
   accessible name, and say so.
2. Leading visuals: `icon?: IconName` for a kit glyph; `mark?: ReactNode` for a small
   app-owned node in the icon's place (it wins over `icon`, is hidden from assistive
   technology and is never tinted); `media` for a card's thumbnail region; `avatar` for a
   person or an agent. No other slot is called a mark.
3. Accessible names: `label` for a list or a transcript (rendered through `listProps`);
   `accessibilityLabel` for one element's name override or a `role="group"` wrapper;
   `<part>Label` for a control inside the component (`openLabel`, `removeLabel`, `stopLabel`,
   `jumpLabel`, `sendLabel`), which is also how an app localises a built-in word. Never
   `accessibilityLabel` on a list.
4. Status words: `running` (a unit of work), `streaming` (content still arriving, including
   a reply and its typing line), `error`, `pending`. A component uses a word of its own only
   when none fits (`uploading`, `processing`). Never `busy`, `loading` or `status="..."`.
   State the precedence in one sentence, `error` first.
5. Accessibility state: `running` and `streaming` set busy (`accessibilityState.busy` and
   `aria-busy`) on the node that shows the content. `error` and `pending` set none and rest
   on the words. A control that only swaps its action (the composer) says that it sets none.
   `GlassSurface` forwards only `role` and `accessibilityLabel`
   (`src/style/glass-surface/glass-surface-props.ts`): put a busy state on an inner view or
   on the pressable, never "on the frame".
6. Sizes are `small` and `large`; density is `compact` and `comfortable`. `tiny` is only the
   step under `small`, precedence `tiny` then `small`; cite `Avatar` or `Badge` when using it.
7. Side is `end`. Disclosure is `open`, `defaultOpen`, `onOpenChange(open)`, `disabled`.
   Selection is `value`, `defaultValue`, `onValueChange(value)`. A shipped component keeps
   its shipped names.
8. Links and press: exactly `href`, `external`, `onPress?: (event: GestureResponderEvent) =>
   void`, `disabled`. `href` alone is a link, `onPress` alone a button. With both, the handler
   runs first and `event.preventDefault()` routes in the app. `external` opens through
   `Linking.openURL` and appends "opens in the browser" to the name; a name override replaces
   the note. No `hrefAttrs`, no optional event.
9. Action arrays: `actions?: readonly <Component>Action[]` with items `{ icon: IconName;
   label: string; onPress?: (event: GestureResponderEvent) => void; disabled?: boolean;
   selected?: boolean }`. No `id` with `onAction(id)`. A fixed action gets its own callback
   (`onRemove()`, `onRetry()`, `onStop()`).
10. Callbacks are `on<Event>`. A change callback passes the new value (`onOpenChange(open)`).
    Copy is `copyValue` for the text and `onCopy(text, event)` for the callback. An intent
    with nothing to report takes no argument.
11. Type names: `<Component>Props`, `<Component>Item`, `<Component>Action`,
    `<Component>Option`, `<Component>Handle`, `<Component><Method>Options`. Never a new
    `...Data`.
12. Every public prop has a JSDoc line, including `testID` ("E2E hook forwarded to the root
    element.") and `style?: LayoutStyle`. Group comments inside the interface become the
    props-table groups.
13. No string enum for a style, size, tone, side, status or alignment, in an options bag
    too. No style beyond `LayoutStyle`.
14. State the sizing nature: FILL through `useFillStyle`, or HUG through `useSizing({ block
    })`. The measure axis applies only by extending `MeasureProps`.
15. A boolean switches something on and defaults to off (`showJump`, `sendsOnEnter`,
    `follows`, `wraps`). A behaviour that is on by default gets a named off word (`plain`,
    `list`, `ghost`), never `x={false}`. A state the app controls (`open`, `streaming`,
    `running`) is a value and may be `false`. List any always-on behaviour with no way off in
    section 12.
16. Slots use the family's words: `footer`, `tools`, `reactions`, and `children` for the body.
17. Sections 3, 5, 6, 8, 9, 10 and 11 use exactly the names section 4 ends with. After
    renaming a prop, grep the whole file.
18. When `DECISIONS.md` does not settle a word, find two or three kit components with the
    same kind of prop, cite them by path and line, use their word, and say so in section 12.

## 2. Shared pieces

- Before writing a shared rule, constant or hook, look in `DECISIONS.md` section 5 and the
  owner phase's sections 3 and 4, and import it. Never restate a threshold or a duration
  under a new name.
- Name the owner's contract exactly as the owner states it (`briefs/foundation-api.md` and
  the owner's phase file): `useCopy(owner)` returning `{ state, copy(text, handled) }` with
  `COPY_FEEDBACK_MS` and `COPY_WORDS` (phase 02); `TAIL_TOLERANCE`, `atTail`,
  `followsAfterScroll`, `useTailFollow` (phase 02); `useLiveDisclosure`, `RunningText` and
  `TRACE_RUNNING` (phase 01); `MessageSideProvider` and `useMessageSide()` (phase 05);
  `FadeScroller` and `FADE_SCROLLER` (phase 06).
- When a shared hook does not fit, share its pure functions and constants and keep your own
  state. Do not widen the hook and do not copy its body. Say why in sections 3 and 12.
- A phase that imports a module another phase creates names that phase in `Depends on`.
- For every new kit-internal module state its path, whether `src/style/index.ts` exports it
  (most are imported by path and are not), and that it is in neither `src/style/public.ts`
  nor the package root. Add an acceptance line for it.
- Tests for a moved helper move once, to the owner's test file, in the phase that removes
  the old home. The phase that creates the new home tests only what is new.
- A table that goes through the tuning harness sits in a file that holds nothing else
  (`<component>.motion.ts` in the component's directory, or a `-look.ts` file beside a
  `src/style` piece), and only that file is listed in `.tuning-harness.json`. A loop or an
  effect moved unchanged from existing code keeps its table where it is and owes no card,
  route or evidence row until a number changes.
- On the web `AccessibilityInfo.announceForAccessibility` is an empty function. Do not
  claim a web announcement through it: use the live pair (`accessibilityLiveRegion` with
  `aria-live`) or carry the result in the control's name.
- Reading the focused element is a document read in this kit. Focus rules use bubbling
  `onFocus` and `onBlur` flags and refs, the way `src/style/focus-frame.tsx` does.
- A fraction is 0 to 1, the contract of `Progress.value`.

## 3. Section 9: how a part meets Chat

- A phase from 09 on shows its part only as a `body` row: `{ id, role: "assistant", content:
  "", body: <Part ... /> }`, or with `content` when text precedes it. Order inside a turn is
  the order of rows. Never propose a typed union, a new `ChatMessageData` field or a new
  `Chat` prop.
- Assume of `Chat` only what phase 08 lands: `body` renders in the row's content column
  directly under `content`, outside any bubble, in the row's stretching content column
  (86 percent of the thread in the default layout, the reading column in `assistant`, the
  full width in `terminal`; phase 08, section 5), so a FILL part spans that column. Do not assume a `Message` slot, a side, an avatar
  gutter or a cap around it.
- Never ask `Chat` to import your component, add a part to `ChatParts`, read your status,
  track your work, or change its scroller, rows, typing line or composer. The one exception
  is a control in the composer's `tools` slot (phases 21, 22, 45), which follows the slot
  rule in `DECISIONS.md` section 4.6.
- Write "Nothing in Chat changes in this phase" unless the phase is a recognised Chat edit.
  Do not leave work to "a phase that ..." without a number.
- A component that injects a platform part (`Button`, `Spinner`, `Dropdown`, `Popover`) is
  a divergent build. Any shell that composes it takes it as an injected part from its three
  entries. Say so wherever one component is told to use another.
- Every "no visible change" claim is checked per layout (default, `assistant`, `terminal`),
  per platform (native touch floors change heights) and against the tests that pin it. List
  each test line to edit with `file:line`, including list-item counts and accessible names.
- Propose no change that Argus would see to `assistant`, `flush`, `meta`, `activity`, the
  question props, `actions`, attachments, `providerIcon`, `footer` or `emptyState`, or to
  `ASSISTANT_COLUMN_MAX` and `ASSISTANT_GUTTER`.

## 4. Registry forms a New phase copies

Open each registry file before writing the step; these are the forms the foundation phases
settled on.

- **`ENTRIES`** (`docs/src/core/data/components.ts:8`): `{ slug: "<slug>", name: "<Name>",
  category: "<Atoms|Molecules|Organisms>" },` directly after the previous AI row and before
  the `flow-editor` row.
- **Nav** (`docs/src/data/nav.config.json`, the "AI" group): `{ "slug":
  "<slug>", "label": "<Name>", "icon": "<kebab-case kit glyph>" }` after the previous AI
  entry. The icon must be a name `docs/src/data/nav.ts:9` maps to a real glyph. Verify with
  `bun run --cwd docs check:nav`.
- **Live scope** (`docs/src/core/live-scope.ts`): add the export to the kit import and to
  the scope object.
- **`REPOSITORY_COMPONENTS`** (`tools/v4/repository-components.ts`): `<slug>: { section:
  "AI", after: "<previous AI slug>", props: [...], tier: "<tier>", spec: { k:
  [...], st?: [...], an: [...], kb: "<key>", w?: N } },` written inside the object literal,
  before `"flow-editor"`. Never `REPOSITORY_COMPONENTS.x = ...`.
- **`REPOSITORY_KEYBOARD`**: a row only when `kb` names a new key, placed after the previous
  AI row and before `"flow-editor"`. A row under a hand-off key (`button`, `none`) throws
  (`tools/v4/derive-detail-specs.ts:304-305`); a `kb` key with no table throws too.
- **The knob DSL** (`docs/src/ui/detail/knobs.ts`): the `^=` form passes an Icon element,
  not an `IconName` string. A prop typed `IconName` takes the plain `=` form.
- **`REPOSITORY_CARDS`**: join the card `DECISIONS.md` section 9 names for the phase: append
  the slug to its `links`. The AI page has no subsection header and takes no `groupNames`. Only phases 26 and 42
  create a card.
- **Platform skins** (`docs/src/core/platform-skins.ts`): register an export only if its
  entries inject a divergent platform part: literal imports at the top, `<Name>: <Name>IOS`
  in the ios table and `<Name>: <Name>Android` in the android table. An export with no parts
  that aliases its skin is not registered. Verify with `bun run --cwd docs check:skins`.
- **`PLATFORM-REFERENCES.md`**, beside the chat row: `| <slug> | Shared | Built | (none:
  ...) | (none: ...) | [<slug> (Web)](https://www.shadcn.io/ui/<shadcn slug>) (shadcn.io
  <Name>: ...) |`. Treatment stays Shared even with parts.
- **API manifest** (`tools/api/manifest.ts`): `{ name: "<Name>", kind: "component" | "part"
  | "type", docs: "components/<slug>" }` for every public name, props types included. Then
  `bun run check:api --write-snapshot` and `bun run check:api`.
- **Materials manifest** (`tools/materials/manifest.ts`): `family` equals the doc's `dir ??
  slug`; `tier` is the category in lowercase. Static and liquid roles need the six
  verification recipes; an inherited role needs `inherited-composition` and `semantic-state`.
- **Interactions** (`tools/interactions/registry.ts`): an inventory row, and an evidence row
  whose `test` is the literal title of an active `it` or `test`
  (`tools/interactions/check.ts:13-17`). The title is identical in sections 8 and 10.
- **State recipes** (`e2e/support/state-recipes.ts`): `<slug>: [hover(<variantSlug>,
  byRole(...)), focus(...), pressed(...), disabled(...)]`. No `static` entry when a disabled
  signal exists; `disabled` handed to an injected kit part is such a signal
  (`tools/audit/interaction-signals.ts:36-46`). The example key is the variant slug the
  generator derives from the example's heading (lowercased, non-alphanumerics stripped,
  `docs/src/lib/variant.ts:9-11`).
- **The hover list**: a component whose source imports `useHover` is added, in slug order,
  to the pinned array at `tools/audit/state-recipes.test.ts:152`, with a hover recipe or an
  exemption in the same step. Check how a neighbour declares hover before describing it
  (`Chip` reads `useHover`; it does not call `webHover`).
- **Plan specifics** (`tools/audit/plan-specifics.ts`): `{ slug, families, native: "shared",
  specifics }` with no parts, or `native: "DF / DF (neither platform ships ...; the platform
  <X> part stays)"` with parts.
- **Skins smoke** (`test/skins-smoke.test.tsx`): one `{ name, dir, file, props?, children?
  }` per platform-entry export.
- **Anatomy**: add the case to `test/anatomy-parts-data.test.tsx` beside Chat's, part names
  sorted.
- **Changeset**: `minor`, with "Minor justification: N new public components (A, B) with
  their types (AProps, BProps), which <consumer> builds on."
- **Size**: `NAMED_IMPORT_BUDGETS` gains no entry and moves no figure. Measure the three
  builds against `JS_MAX_GZIP` and raise it only when crossed, in the file's own comment form.
- **Commands**: `bun run typecheck` (it covers `src`, `tools/api`, `tools/audit` and
  `tools/axes`), never a bare `bunx tsc --noEmit`. Add `bun run --cwd docs typecheck` when
  `docs/src` is edited, plus `bun run --cwd docs check:nav`, `bun run --cwd docs check:skins`
  and `bun run check:docs-components` (a root script). No tsconfig covers `tools/v4` or
  `test/`; `bun run v4:specs:check` and `bun test` exercise them.
- **Hand-off pages** (`chat`, `textarea`, `code-block`, any slug in
  `docs/src/ui/detail/presentation-data.ts`) list only the reference variant labels. A new
  example on such a page renders only at `components/<slug>/<variantSlug>`, so by-eye checks
  and Preview links name those routes.
- **New `.md` variants** go after the last `###` variant and before the next `##` heading
  (often `## Acceptance criteria`, not `## Do & Don't`), so existing example numbers hold.

## 5. Writing the file

- Cite a line only after opening the file, and cite the line that makes the claim. The
  foundation verifiers found between one and eight wrong citations in every file.
- Nothing is built, run or measured while planning. Write an estimate as an estimate and
  list what was not verified at the end of section 12.
- Every metric names a token, a type role or a hand-off metric with its source. A padding
  with no source is removed, not rounded.
- The section 3 mapping table has a row for every part, prop, state, behaviour, data
  attribute, "composed from" component, dependency (icon set, animation library) and
  demo-only dependency in the facts file, each as a Canvas form or as `dropped` with the
  reason.
- Header cells: `Depends on` is `NN (reason); NN (reason)` or `none`, and `Unblocks` lists
  only phases that name this one in their `Depends on`. Mention no other phase number in
  either cell: the index builder reads the numbers. Ordering (docs filing, a showcase card)
  is not a dependency and is described in words.
- Phases land in number order. Write no "if phase NN has not landed" fallback.
- The title line is `# Phase NN: <shadcn name> → <Canvas export names>`.
- Write no two-digit section, item or step number in a `Depends on` or `Unblocks` cell: the
  index builder reads it as a phase number.
- In `REPOSITORY_COMPONENTS` the spec's `k`, `st`, `kb` and `w` are strings and `an` is a
  string array.
- Nav order equals rail order (`test/docs-navigation.test.ts:13`): AI nav rows go before
  `board` in `nav.config.json`, while `ENTRIES` rows go before `flow-editor`.
- On `src/organisms/chat/chat.md` a new variant goes before `## Do & Don't`; the
  `## Acceptance criteria` above it is inside a fence.
- A docs example, showcase or harness file that writes `ChatMessageData` literals takes a
  `DATA_ROLES` line in `test/native-roles.test.ts` in the same phase.
- Every `file:line` is the repository's on 2026-12-05, before any phase lands. A later phase
  may cite Chat internals that phases 07 and 08 move.
