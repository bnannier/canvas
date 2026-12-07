# Phase 29: Commit → `Commit`

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/commit |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/commit.md` |
| Kind | New kit component |
| Canvas exports | `Commit`, types `CommitProps`, `CommitFile`, `CommitAction` |
| Tier and directory | molecule, `src/molecules/commit/` |
| Docs page | `components/commit`, new |
| Depends on | 01 (`isolate` from `src/style/isolate.ts` for the hash, the paths and the counts); 02 (the clipboard module `src/style/clipboard.ts` and its `useCopy` hook draw the copy control's feedback) |
| Unblocks | 30 (`FileTree` reads the file-status letters, words and tones from `src/style/file-status.ts`, which this phase creates) |
| Size | M: one card with a disclosure, a typed file list, a copy control taken as a platform part, and the full set of registry entries for a new public component |
| New capability needed | none |

## 1. What the shadcn component does

A git commit drawn as a card: the message, a short hash, who made it and when, a copy control for the hash, and a list of the files it changed that opens under the header. shadcn.io builds it from 22 parts over Base UI's Collapsible; the app arranges the parts.

Parts and what each draws.

- `Commit` is the root and owns the disclosure. Props: `open`, `defaultOpen` (false), `onOpenChange(open, eventDetails)`, `disabled`, `render`, `className`. State owner: the component, or the app when `open` is passed.
- `CommitHeader` is the header row, with a chevron at its end that shows the open state. `collapsible` (default true) makes the whole row the trigger; `label` (default "Changed files") names that trigger.
- `CommitInfo` is the text column; `CommitMessage` is the message line; `CommitMetadata` is the line under it.
- `CommitHash` shows the first seven characters of the hash in a code face. `CommitSeparator` is a dot between metadata items.
- `CommitTimestamp` takes `date: Date` and a `locale` (en-US). It renders the UTC date first and swaps to relative words after mount, so server and client markup agree. Hovering it shows the full date. `children` replace the text.
- `CommitAuthor` is the container at the start of the header that holds the avatar; `CommitAuthorAvatar` draws initials or an image (`initials`, `src`, `alt` empty, `size` default, sm or lg, `render`). The author's name is text in `CommitMetadata`; the page does not show a separate name part.
- `CommitActions` is a slot at the row's end that sits above the trigger so its controls take their own presses.
- `CommitCopyButton` copies the hash. Props: `hash`, `onCopy`, `onError`, `timeout` (2000), `variant` (ghost), `size` (icon-sm), `pill`, `clickEffect`, `isLoading`, `focusableWhenDisabled`, `nativeButton`, `render`.
- `CommitContent` is the collapsible panel (`disableAnimation`, `hiddenUntilFound`, `keepMounted` false, `render`).
- `CommitFiles` is a `ul`; `CommitFile` is an `li`; `CommitFileInfo` groups the status, icon and path.
- `CommitFileStatus` takes one of added, modified, deleted, renamed and draws A, M, D or R in the success, warning, destructive or info colour, with `data-status` on the element. A screen reader hears the word, not the letter.
- `CommitFileIcon` is a file glyph; `CommitFilePath` is the path in a code face.
- `CommitFileChanges` groups `CommitFileAdditions` and `CommitFileDeletions`. Each takes a `count`, draws `+N` or `-N`, renders nothing at 0, and reads "N lines added" or "N lines removed".

States.

- Closed and open. Owner: the component, or the app when controlled.
- A header that is not collapsible: plain text, selectable, links inside it clickable. Owner: the app.
- Copy idle and copied. Owner: the copy button.
- File status, one of four. Owner: the app's data.
- Timestamp before and after the swap to relative words. Owner: the component.
- Avatar with initials or with an image. Owner: the app.
- Disabled root: the trigger cannot toggle. Owner: the app.

Behaviour rules.

- The trigger is an invisible button covering the whole header row. State owner: the component.
- Controls in `CommitActions` sit above the trigger and receive their own presses; a press on one does not toggle the card.
- While the header is the trigger, its text cannot be selected and links inside it cannot be clicked. Both work when `collapsible` is false or the link is inside the actions slot.
- Pressing copy writes the full hash to the clipboard, shows a check for `timeout` milliseconds, announces "Copied", and calls `onCopy`; a refused write calls `onError`.
- A count of 0 renders nothing. A renamed file with no line changes shows no counts; a binary file passes 0.
- Git statuses beyond the four are mapped by the app to the nearest of the four.
- A history is several closed commits in a column; each header has its own label, and the metadata line ends with the file count. Owner: the app.
- The app owns the commit data, and the open state when it controls it.

Keyboard and accessibility as shadcn.io states them.

- The trigger is a native button with `aria-expanded`, named by `label`; each commit in a history needs a distinct label.
- The files are a list.
- The copy button is named "Copy commit hash" and announces "Copied".
- Tab order: the trigger, the copy button, then any other action. Enter and Space press the focused control.
- The timestamp shows the full date in a hover tooltip.

Composed from: Collapsible, Avatar, Button. Related or alternative on the page: Message, Agent, Artifact, Trace, Code Block (for diffs), File Tree.

Dependencies: Base UI Collapsible, the Avatar and Button parts, the Clipboard API (secure context only), `Intl` date formatting (inferred), the AI SDK tool part type `tool-gitCommit` (example only).

Browser-only mechanisms: the invisible overlay button and its z-order, the Clipboard API, a `time` element with `datetime` and a hover `title`, `hiddenUntilFound`, the Collapsible height animation, text selection blocked by the overlay, the hydration-safe swap from the UTC date to relative words.

Data shapes on the page: `{ hash, message, date: ISO string, files: [{ path, status, additions, deletions }] }` and an author `{ name, src?, initials }`.

Notes from the page: the card fills its container's width; the header has a gap of 2 units and actions that do not shrink; the copy timeout is 2000 by default and 1500 in one demo; the A, M and R colours come from the success, warning and info tokens.

Unverified in the facts file:

- Whether a `CommitAuthorName` part exists beside `CommitAuthor`.
- The thresholds of the relative-time words.
- The timing of the chevron.
- The five examples on the page could not be read (the facts file lists them as unreadable objects).

## 2. What Canvas has today

Canvas has no commit card. `REPOSITORY_COMPONENTS` holds one component today, `flow-editor` (`tools/v4/repository-components.ts:43-49`), and nothing under `src/` is named for a commit. The pieces a commit card is made of exist.

- **The disclosure card.** `Collapsible` is one header that shows and hides one panel (`src/molecules/collapsible/collapsible.shared.tsx:127-189`). Its header is a `Pressable` with the button role, `accessibilityState.expanded` and `aria-expanded` (`src/molecules/collapsible/collapsible.shared.tsx:269-288`); its content is mounted only while open (`src/molecules/collapsible/collapsible.shared.tsx:321-329`); a toggle eases the height natively through `LayoutAnimation` and skips the ease under Reduce Motion (`src/molecules/collapsible/collapsible.shared.tsx:235-242`). Its `card` variant is the disclosure-card corner on a `border` hairline over the `card` fill (`src/molecules/collapsible/collapsible.styles.ts:58-60`) with a 14 by 16 header inset (`src/molecules/collapsible/collapsible.styles.ts:62`), and it is a content-layer pane under glass (`src/molecules/collapsible/collapsible.shared.tsx:246-249`, `:268`). It takes one `title`, one `description` and no sibling control in its header, so a copy button cannot go in it without nesting a button in a button.
- **Sibling press targets.** The kit never nests a button in a button. A Chip that is both pressable and removable is a plain shell holding two sibling buttons (`src/atoms/chip/chip.shared.tsx:698-703`); a clickable StackedList row with a trailing control moves the press target to the content region so the trailing control stays a sibling (`src/molecules/stacked-lists/stacked-lists.shared.tsx:399-406`). `test/no-console-violations.test.tsx:163` renders that StackedList case to catch a DOM-nesting error.
- **Status as booleans on an item.** `StackedListItem` carries its tone as booleans with first-match precedence (`src/molecules/stacked-lists/stacked-lists.shared.tsx:89-100`), resolved by an exported function the axes registry records (`tools/axes/registry.ts:506`).
- **Status inks.** `statusColors(tokens, tone)` gives the ink, wash and dot of the success, warning, error and info tones (`src/style/status.ts:38-51`). `CodeBlock` already paints a diff's added and removed markers in the success and error inks (`src/molecules/code-block/code-block.styles.ts:233-234`).
- **Copy.** `CodeBlock` has a `copy` boolean (`src/molecules/code-block/code-block.shared.tsx:221`) and `onCopy(code, event)` (`src/molecules/code-block/code-block.shared.tsx:291`); its clipboard write is private to its shell today (`src/molecules/code-block/code-block.shared.tsx:323-352`). `DescriptionList` shows a copy button per item from `copyValue` (`src/molecules/description-lists/description-lists.shared.tsx:115`) and reports through `onCopy` (`src/molecules/description-lists/description-lists.shared.tsx:161`). Phase 02 moves the write into `src/style/clipboard.ts`, a file it creates, with `useCopy(owner)` (`plans/ai-chat/phases/02-code-block.md:305-312`).
- **Time is text.** The kit takes a time as a string the app formats: `FeedItem.time` (`src/molecules/feeds/feeds.shared.tsx:85`), `StackedListItem.meta` (`src/molecules/stacked-lists/stacked-lists.shared.tsx:85`). A search of `src/` finds no `Intl.` call and no relative-time helper.
- **Parts.** `Button` has the `ghost` intent and a 28 px utility icon box, `compactIcon` (`src/atoms/button/button.shared.tsx:126`, `:132-133`), and takes `accessibilityLabel` for an icon-only button (`src/atoms/button/button.shared.tsx:40-41`). `Avatar` has `tiny`, `small` and `large` (`src/atoms/avatar/avatar.shared.tsx:119-121`). `Icon` rotates a glyph as a disclosure indicator (`src/atoms/icon/icon.shared.tsx:60-63`) through `DisclosureRotation` (`src/style/disclosure-rotation.tsx:8-19`). The glyphs `copy`, `check`, `x` and `gitCommitHorizontal` exist (`src/atoms/icon/icon.glyphs.ts:561`, `:357`, `:2091`, `:865`); `check` and `x` are the copied and failed glyphs the family's copy controls draw (phase 02's cross on failure, phase 05's Copy action).
- **List semantics.** `listProps({ label })` and `LIST_ITEM` give a named list and its items on every platform (`src/style/list-semantics.tsx:35-45`).

What is missing: a header that holds a toggle and sibling actions, a typed file row with a status letter and two-ink line counts, and the composition itself.

## 3. Conversion decisions

One component with typed data replaces the 22 parts (DECISIONS section 3). The file rows are Commit's own and are not `TraceLine` rows: a trace line has one subtle `detail` ink and no code face, and a file row needs a coloured status letter, a path in the code face and two counts in two inks. So this phase does not compose phase 01's lines; it imports only phase 01's kit-internal `isolate` (`src/style/isolate.ts`). The alternative is in section 12.

| shadcn.io | Canvas | Decision |
|---|---|---|
| `Commit` root | `Commit` | one component |
| `open`, `defaultOpen`, `onOpenChange(open, eventDetails)` | `open`, `defaultOpen`, `onOpenChange(open)` | kept; the event details are Base UI's and are dropped |
| `disabled` | `disabled` | kept: the header cannot toggle; the copy control and actions stay live |
| `render`, `className` on every part | none | dropped: the kit has no element swap and no class hook |
| `CommitHeader` | the header row, drawn by `Commit` | internal |
| `collapsible={false}` | a commit with no `files` | the header is a button exactly when there is a list to open; no prop |
| `label` ("Changed files") | `filesLabel`, default "Changed files" | names the file list; the header button's name is composed from the commit (section 6), so a history needs no hand-written labels |
| `CommitInfo`, `CommitMessage` | `message: string` | prop |
| `CommitMetadata` | the metadata line, built from `hash`, `author`, `time`, `meta` | internal |
| `CommitHash` | `hash: string`, shown as its first seven characters | prop; the short form is the component's |
| `CommitSeparator` | a middle dot between the metadata items that are present | internal |
| `CommitTimestamp` `date`, `locale` | `time?: string`, text the app formatted | changed: no `Date` prop and no `Intl` call in the kit (section 2); the app owns the words and the refresh |
| Timestamp `children` | `time` | the same prop |
| UTC first, relative after mount | none | dropped: the text is the app's, so there is nothing to swap |
| Hover title with the full date | none | dropped: no `title` attribute in React Native; an app that wants the absolute date passes it in `time` or `meta` |
| `CommitAuthor` (the leading container for the avatar) | the leading position of the `avatar` slot in the body | internal |
| The author's name in `CommitMetadata` (data shape `{ name, src?, initials }`) | `author?: string` | prop; `src` and `initials` belong to the app's `Avatar` |
| `CommitAuthorAvatar` (`initials`, `src`, `alt`, `size`, `render`) | `avatar?: ReactNode`, the app's own `Avatar` | slot (DECISIONS 3.7); the kit Avatar already has initials, a photo and sizes |
| Chevron at the header's end showing the open state | `<Icon chevronDown disclosure expanded={open} />`, the body button's last child | kept (section 7) |
| `CommitActions` | `actions?: readonly CommitAction[]`, drawn after the copy control | typed list in the family's action form |
| `CommitCopyButton` | `copy` boolean; the control is a kit `Button` taken as a part | on request, as `CodeBlock`'s `copy` |
| Copy `hash` | `copyValue?: string`, defaulting to `hash` | the family's copy word |
| Copy `onCopy` | `onCopy(text, event)` | kept in the family's signature |
| Copy `onError` | none | dropped: the control shows "Copy failed" itself (phase 02's hook); an app that needs the outcome does the write in `onCopy` |
| Copy `timeout` | none | dropped: `COPY_FEEDBACK_MS` is the one figure for the family |
| Copy `variant`, `size`, `pill`, `clickEffect`, `isLoading`, `focusableWhenDisabled`, `nativeButton` | none | dropped: the control is always the ghost 28 px icon button |
| `CommitContent` | the file list under the header | internal |
| `disableAnimation` | none | dropped: Reduce Motion is the switch |
| `hiddenUntilFound` | none | dropped: browser find-in-page has no React Native counterpart |
| `keepMounted` (false) | the list is mounted only while open | the same default, no prop |
| `CommitFiles`, `CommitFile` | `files?: readonly CommitFile[]`, a named list of list items | typed data |
| `CommitFileInfo`, `CommitFileChanges` | row layout | internal |
| `CommitFileStatus` with a string status | booleans on the item: `added`, `modified`, `deleted`, `renamed` | flat booleans; these are git's own words, since `running`, `error` and `pending` do not fit |
| `data-status` | none | dropped: no attribute hooks |
| `CommitFileIcon` | none | dropped: the status letter leads the row, and a file glyph beside it says nothing more |
| `CommitFilePath` | `CommitFile.path` | field |
| `CommitFileAdditions`, `CommitFileDeletions` (`count`) | `CommitFile.additions`, `CommitFile.deletions` | fields; 0 or absent draws nothing |
| State: closed, open | `open`, `defaultOpen` | kept |
| State: non-collapsible header | no `files` | kept in another form |
| State: copy idle, copied | idle, copied, failed, from `useCopy` | failed is added by phase 02's hook |
| State: file status of four | the four booleans; none draws no letter | a boolean defaults off, so there is no implied status |
| State: timestamp before and after the swap | none | dropped with the swap |
| State: avatar initials or image | the app's `Avatar` | the Avatar's own |
| State: disabled root | `disabled` | kept |
| Invisible full-row trigger with actions above it | a shell row holding a body button and sibling action buttons | the kit's rule (section 2); no overlay |
| Header text not selectable, links not clickable while a trigger | the same: the body is one button | kept; a commit with no `files` has selectable text |
| Copy writes the full hash, check for the timeout, announces, calls back | `useCopy("Commit")` | phase 02's machine |
| Count of 0 renders nothing | the same | kept |
| Other git statuses mapped to the nearest of four | the app maps | kept as the app's job; the docs page says so |
| History demo: closed commits, file count in the metadata | several `Commit`s in a `Column`; `meta` carries "3 files" | `meta` is added for it |
| Distinct label per commit | composed from the message and short hash | automatic |
| App owns the data and the controlled state | the same | kept |
| Trigger is a native button with `aria-expanded` | `accessibilityRole="button"` with the expanded state and its `aria-expanded` alias | kept |
| Files are a list | `listProps({ label: filesLabel })` and `LIST_ITEM` | kept |
| Status letters read as words; counts read as "N lines added" and "N lines removed" | the row's name, `fileLabel(file, status)`, with the letter and counts hidden from assistive technology | kept |
| Data shape: `gitCommit` output `{ hash, message, date, files: [{ path, status, additions, deletions }] }` | the app maps `message`, `hash` and `files` straight across, turns `status` into one boolean and `date` into `time` text | the app's mapping; the docs page shows it |
| Copy button named "Copy commit hash", announces "Copied" | `copyLabel`, default "Copy commit hash"; the name becomes "Copied" or "Copy failed" during feedback | kept through phase 02's hook |
| Tab order trigger, copy, other actions | the same, by source order | kept |
| Enter and Space | the Pressable's and the Button's own | kept |
| Composed from Collapsible | not composed: the header needs sibling actions that `Collapsible` cannot hold | Commit owns its disclosure with the same mechanics |
| Composed from Avatar | the `avatar` slot | the app imports it |
| Composed from Button | `parts.Button`, injected per platform | part |
| Related: Message, Agent, Artifact, Trace, Code Block, File Tree | none | not composed; they are neighbours in a thread |
| Dependency: Base UI Collapsible | Commit's own state through `useControllableState` | dropped |
| Dependency: Avatar and Button parts | the kit's | kept |
| Dependency: Clipboard API, secure context | `src/style/clipboard.ts` (`expo-clipboard` natively, the browser's clipboard on the web) | phase 02's module |
| Dependency: `Intl` date formatting | none | dropped with the `Date` prop |
| Dependency: AI SDK `tool-gitCommit` | none | example only |
| Browser-only: overlay button and z-order | sibling buttons | replaced |
| Browser-only: `time` element, `datetime`, `title` | text | dropped |
| Browser-only: Collapsible height animation | `LayoutAnimation` natively, a plain show and hide on the web, as `Collapsible` | the kit's |
| Browser-only: selection blocked by the overlay | not an issue: the body is a real button | gone with the overlay |
| Browser-only: hydration-safe swap | none | dropped |

Additions beyond the source: `meta`, `accessibilityLabel`, the failed copy state, and a composed header name.

## 4. Canvas API

```ts
import type { ReactNode } from "react";
import type { GestureResponderEvent } from "react-native";
import type { IconName } from "../../atoms/icon/icon.glyphs.js";
import type { LayoutStyle } from "../../style/index.js";

/** One file a commit changed. */
export interface CommitFile {
  /** The file's path from the repository root, drawn in the code face on one line. Also the row's key. */
  path: string;
  /** The commit created the file: an "A" in the success ink, read as "added". */
  added?: boolean;
  /** The commit changed the file: an "M" in the warning ink, read as "modified". */
  modified?: boolean;
  /** The commit removed the file: a "D" in the destructive ink, read as "deleted". */
  deleted?: boolean;
  /** The commit moved the file: an "R" in the info ink, read as "renamed". */
  renamed?: boolean;
  /** Lines added, drawn as "+N" in the success ink. 0 or absent draws nothing. */
  additions?: number;
  /** Lines removed, drawn as "-N" in the destructive ink. 0 or absent draws nothing. */
  deletions?: number;
}

/** One extra icon action at the end of the header, after the copy control. */
export interface CommitAction {
  /** The glyph the button draws. */
  icon: IconName;
  /** The button's whole accessible name, since it shows no text: "Open a1b2c3d on GitHub". */
  label: string;
  /** Called when the button is pressed. */
  onPress?: (event: GestureResponderEvent) => void;
  /** The action cannot be pressed: dimmed and out of the tab order. */
  disabled?: boolean;
}

export interface CommitProps {
  /** The commit's subject line: the card's title, at most two lines. */
  message: string;
  /**
   * The full commit hash. The card shows its first seven characters in the code face, and the
   * copy control writes all of it.
   */
  hash: string;
  /** Who made the commit, in the metadata line after the hash. */
  author?: string;
  /**
   * A leading identity for the author: pass a kit `Avatar` (`small`). It is decorative here,
   * because the author's name is `author`.
   */
  avatar?: ReactNode;
  /**
   * When the commit was made, as text the app has already formatted: "2 hours ago", "Mar 4".
   * It is drawn as given; the component formats no dates.
   */
  time?: string;
  /** One more item at the end of the metadata line: "3 files", a branch name. */
  meta?: string;

  /**
   * The files the commit changed. With at least one file the header is a button that opens
   * the list; with none the card is its header alone, and its text can be selected.
   */
  files?: readonly CommitFile[];
  /** The accessible name of the file list. Default "Changed files". */
  filesLabel?: string;

  /** Whether the file list is open (controlled). */
  open?: boolean;
  /** Whether the file list starts open (uncontrolled). */
  defaultOpen?: boolean;
  /** Called with the new state when the header is pressed. */
  onOpenChange?: (open: boolean) => void;
  /** The header cannot open or close the list. The copy control and the actions still work. */
  disabled?: boolean;

  /** Show the copy control at the end of the header. */
  copy?: boolean;
  /** The exact text the copy control writes, in place of `hash`. */
  copyValue?: string;
  /**
   * Called with the copied text when the copy control is pressed. When given, the app is
   * taken to have handled the write and the control shows "Copied".
   */
  onCopy?: (text: string, event: GestureResponderEvent) => void;
  /** The copy control's accessible name while idle. Default "Copy commit hash". */
  copyLabel?: string;
  /** Extra icon actions after the copy control. */
  actions?: readonly CommitAction[];

  /** Replaces the header button's composed name (message, short hash, author, time, meta). */
  accessibilityLabel?: string;
  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Layout only: margins and position inside the parent. The card's look is not restyled. */
  style?: LayoutStyle;
}
```

Precedence. A file's status resolves first match in the order `deleted`, `added`, `renamed`, `modified`, by `fileStatusOf(file)`; a file with none of the four draws no letter and keeps the letter's cell, so paths stay aligned. `open` wins over `defaultOpen`. `copyValue` wins over `hash` for the copied text only; the header always shows `hash`.

Controlled and uncontrolled. `open` with `onOpenChange` is the controlled pair; `defaultOpen` seeds the uncontrolled one. Both go through `useControllableState` (`src/style/use-controllable-state.ts:31-72`), so `onOpenChange` fires in both modes.

Sizing. FILL through `useFillStyle("Commit")` (`src/style/sizing.ts:244`): the card spans the parent it is given. It takes no measure step; a `Container` step around it caps it.

What the component does not own: date formatting, mapping a git status to one of the four, fetching a diff, and navigation to the commit's page (an `actions` entry with the app's `onPress`).

```tsx
<Commit
  copy
  message="Fix the login redirect loop"
  hash="a1b2c3d4e5f60718293a4b5c6d7e8f9012345678"
  author="Ada Lovelace"
  avatar={<Avatar small name="Ada Lovelace" />}
  time="2 hours ago"
  files={[
    { path: "app/auth/session.ts", modified: true, additions: 12, deletions: 3 },
    { path: "app/auth/redirect.test.ts", added: true, additions: 48 },
    { path: "app/auth/legacy-redirect.ts", deleted: true, deletions: 31 },
  ]}
/>
```

```tsx
<Column snug>
  <Commit copy message="Bump the lockfile" hash="9f8e7d6c5b4a39281706f5e4d3c2b1a098765432" time="Yesterday" meta="1 file"
    files={[{ path: "bun.lock", modified: true, additions: 4, deletions: 4 }]} />
  <Commit copy message="Rename the session store" hash="0a1b2c3d4e5f60718293a4b5c6d7e8f901234567" time="Monday" meta="2 files"
    files={[
      { path: "app/store/session-store.ts", renamed: true },
      { path: "app/store/index.ts", modified: true, additions: 1, deletions: 1 },
    ]} />
</Column>
```

```tsx
<Commit
  copy
  message="Tag the 4.9.0 release"
  hash="5d4c3b2a190817f6e5d4c3b2a1908f7e6d5c4b3a"
  author="Release bot"
  time="Mar 4"
  actions={[{ icon: "externalLink", label: "Open 5d4c3b2 in the browser", onPress: openCommit }]}
/>
```

## 5. Anatomy and look

**Implemented geometry, 2026-12-06.** The owner’s measured-reference decision supersedes the original estimates below. The rendered reference has a 10 px corner, a 12 px header inset and gap, a 4 px gap between subject and metadata, a 14 px commit glyph and a single-line subject. Metadata wraps, with 8 px horizontal and 4 px vertical gaps. The copy and action buttons precede the trailing chevron. The file list uses an 8 px inset and a 2 px row gap. Each 28 px row has 6 × 8 px insets, a 12 px status cell and a 14 px file glyph. Canvas retains its fonts and token colours. See the observed dimensions and contrast audit in the phase report.

Anatomy, in the order the docs number it:

1. **Card.** The root pane.
2. **Header.** A row: the body button (or a plain row when there are no files) and, after it, the actions cluster.
3. **Message.** The title line inside the body.
4. **Metadata.** One line under the message: the short hash, then `author`, `time` and `meta`, each present item separated by a middle dot.
5. **Copy button.** The first control of the actions cluster, shown with `copy`.
6. **Chevron.** The last child of the body, shown when there are files.
7. **File list.** The panel under the header, mounted while open.
8. **File row.** One per file: status letter, path, counts.

The `avatar` slot leads the body when given. It is the app's node and is not numbered.

Metrics. The hand-off does not draw a commit card, so every metric is one the kit or the hand-off already uses, and the detail page records the component as a repository component (below).

| Part | Metric | Source |
|---|---|---|
| Card | `platformShape.web.disclosureCard` corner (14), 1 px `border` hairline, `card` fill, `overflow: "hidden"` | Collapsible's card, `src/molecules/collapsible/collapsible.styles.ts:58-60`; the hand-off's disclosure card, `tools/v4/handoff/cv-kit-data.js:42` |
| Header | padding 14 vertical, 16 horizontal; 12 between the body and the actions cluster | `src/molecules/collapsible/collapsible.styles.ts:62`, `:94-103` |
| Body | a row, 12 between avatar, text column and chevron; the text column takes the remaining width with `minWidth: 0`; `minHeight` of `skin.minTarget` | the same header row, `src/molecules/collapsible/collapsible.styles.ts:94-103`; `src/style/touch-target.ts:64-68` |
| Message | 14 / 20, weight 500, `foreground`, two lines at most | `src/molecules/collapsible/collapsible.styles.ts:109-111`; the two-line cap of Collapsible's title, `src/molecules/collapsible/collapsible.shared.tsx:309` |
| Metadata | 12 / 16, weight 400, `subtle-foreground`, one line, cut at the tail | `src/molecules/collapsible/collapsible.styles.ts:113-115` |
| Short hash | `MONO_FONT` at 12 / 16 inside the metadata line, same ink | the kit's mono label, `src/molecules/collapsible/collapsible.styles.ts:87-89` |
| Chevron | `chevronDown`, 16, `subtle-foreground`, turning 180 degrees when open | `src/molecules/collapsible/collapsible.styles.ts:48-50` |
| Copy and action buttons | `Button ghost compactIcon` (a 28 px box) with a 16 px glyph in `iconLeft` | `src/atoms/button/button.shared.tsx:126`, `:132-133` |
| Actions gap | 4 on the web, the layout scale's `tight` step; on iOS and Android the platform minimum less 28 (16 and 20), so two buttons' slops meet and do not overlap | `src/atoms/layout/layout.styles.ts:46`; `src/style/touch-target.ts:56`; the rule at `src/style/touch-target.ts:50-53` |
| File list | a 1 px `border` rule on top, then 10 of padding above and below the rows | the hand-off's ruled rows, `tools/v4/handoff/cv-kit-data.js:24`; Collapsible's content inset, `src/molecules/collapsible/collapsible.styles.ts:117-119` |
| File row | padding 6 vertical, 16 horizontal; 10 between cells | Listbox's small row, `src/atoms/listbox/listbox.styles.ts:35`, `:38`; the card's 16 inset |
| Status letter | `MONO_FONT` 12 / 16, weight 600, in a 16 wide cell, ink `statusColors(tokens, tone).ink` | `src/style/status.ts:38-51`; the 16 px cell is the chevron's size |
| Path | `MONO_FONT` 12 / 16, `foreground`, one line, takes the remaining width | the kit's mono label size, `src/molecules/code-block/code-block.styles.ts:168` |
| Counts | `MONO_FONT` 12 / 16 with `tabularNums()`, `+N` in the success ink and `-N` in the error ink, 8 apart (the hand-off disclosure's gap) | `src/molecules/code-block/code-block.styles.ts:233-234`; `src/style/numerals.ts:24`; `tools/v4/handoff/cv-kit-data.js:42` |
| Hovered header | the `secondary` wash across the whole header, square to the card's clip | Collapsible's reference toggle, `src/molecules/collapsible/collapsible.styles.ts:76-78` |
| Pressed header | the `muted` fill; on Android the surface ripple instead | `src/atoms/listbox/listbox.styles.ts:56`, `:65` |
| Disabled header | the body at opacity 0.45 | `src/molecules/collapsible/collapsible.styles.ts:41` |
| Focus ring | the kit ring, inset so the card's clip cannot cut it | `src/style/pressable.tsx:65` |

Status tones: `added` is success, `modified` is warning, `deleted` is error, `renamed` is info, which is the hand-off's tone map (`tools/v4/handoff/cv-kit.js:17`); the letters, words and tones are declared once in the kit-internal `src/style/file-status.ts` this phase creates (section 8, step 1). No text is under 12 px, so `tools/tokens/type-roles.ts` takes no entry. The card reads one corner role, declared as `"molecules/commit": ["disclosureCard"]` in `COMPONENT_ROLES` (`tools/tokens/shape-roles.ts:360`).

Skins per platform. Neither iOS nor Android ships a commit card, so the iOS and Android skins are the web skin (`export const iosSkin = webSkin; export const androidSkin = webSkin;`, design-language rule 4), with `minTarget: platformMinTarget()` because one skin serves three platforms (`test/touch-target-coverage.test.ts:176-191`). The platform's face comes from the theme's fonts, and the ripple is `surfaceRipple` (`src/style/ripple.ts:16`), which only Android draws. The one platform control inside the card is the copy and action `Button`, taken as a part and injected by each platform entry (section 8, step 4), so the three-up shows the platform's own button in the same card.

Solid and glass. The card is a content pane (DECISIONS section 8): the root is `GlassSurface` with `layer="content"`, as Collapsible's surfaced root (`src/molecules/collapsible/collapsible.shared.tsx:249`, `:268`). The hovered and pressed header fills go through `withInnerFill` (`src/molecules/collapsible/collapsible.shared.tsx:260`), so under glass they are ink tints and not opaque patches. The ghost buttons paint no surface in either mode. In solid mode `GlassSurface` is the plain box and the tree is the solid skin with nothing extra.

How the docs record it. The hand-off has no `commit` renderer, so the component is filed in `tools/v4/repository-components.ts` with its own spec (`k`, `st`, `an`, `kb`, `w`) and the detail page shows its current examples in place of a reference (`test/detail-presentation.test.ts:51`). Section 8 gives the entry.

## 6. Behaviour

**Implemented header and responsive behaviour.** To keep the measured order and let a press on the trailing chevron activate the disclosure, the header contains a full-size React Native Pressable behind pointer-transparent labels and chevron. Copy and action Buttons are its siblings. Only the Pressable exposes the disclosure name, role and state. Without files, selectable text remains accessible. On a narrow card the subject ellipsizes and metadata wraps onto a second line.

State machine.

| State | Event | Next | Notes |
|---|---|---|---|
| closed | header pressed, Enter or Space on it | open | `onOpenChange(true)`; uncontrolled state flips; the list mounts |
| open | header pressed, Enter or Space on it | closed | `onOpenChange(false)`; the list unmounts |
| either | `disabled` | unchanged | the header ignores presses and leaves the tab order |
| either | `files` becomes empty | static | the body loses the button role and the chevron; the list is not rendered whatever `open` says |
| copy idle | copy pressed | copied, or failed | `onCopy(text, event)` first, then `copy(text, handled)` from `useCopy("Commit")` with `handled` true when `onCopy` was given |
| copied or failed | 2000 ms pass (`COPY_FEEDBACK_MS`) | copy idle | a press during feedback writes again and restarts the window; unmount clears the timer |

The two machines are independent: copying never toggles the list, and toggling never clears copy feedback. The copy states and their announcement are phase 02's (`plans/ai-chat/phases/02-code-block.md:311-312`).

Keyboard map (web and hardware keyboards).

| Key | On | Effect |
|---|---|---|
| Tab, Shift+Tab | anywhere | moves through the header button, the copy button and each action, in that order; a disabled header or action is skipped |
| Enter, Space | header button | opens or closes the file list |
| Enter, Space | copy button | copies the hash |
| Enter, Space | an action | calls its `onPress` |

Focus management. Focus stays where it is on every transition: the header keeps focus through open and close, and the copy button keeps focus through its feedback. The file rows are not focusable, so closing the list can never strand focus inside it.

Roles, names and announcements.

- **Header button.** `accessibilityRole="button"`, `accessibilityState={{ expanded: open, disabled }}` and the `aria-expanded` alias, as Collapsible (`src/molecules/collapsible/collapsible.shared.tsx:269-288`). Its name is `accessibilityLabel` when given, else `commitLabel(...)`: the message, the short hash, the author, the time and `meta`, joined with commas and skipping what is absent. The separator dots are never read.
- **Static header** (no files). No role; the message and metadata are plain text with `selectable` on their two `Text` nodes, since React Native text is not selectable on iOS and Android without it.
- **Avatar slot.** Hidden from assistive technology (`accessibilityElementsHidden`, `importantForAccessibility="no-hide-descendants"`, `aria-hidden`), as Listbox hides its check slot (`src/atoms/listbox/listbox.shared.tsx:233`), because the author is already in the name.
- **Copy button.** Named `copyLabel`; during feedback its name is `COPY_WORDS.copied` or `COPY_WORDS.failed`, and its glyph is `check` or `x`. iOS and Android speak the announcement the hook makes; on the web the changed name carries it (phase 02).
- **Actions.** Each named by its `label`.
- **File list.** `listProps({ label: filesLabel })` on the panel and `LIST_ITEM` on each row (`src/style/list-semantics.tsx:35-45`).
- **File row.** One accessible element whose name is `fileLabel(file)`: the path, the status word, then "N lines added" and "N lines removed" for the counts that are drawn. The letter and the counts are hidden from assistive technology so the row is read once. The state is in the word, never in the colour or the letter alone.
- **Live regions.** None. Nothing in the card changes without the reader's press, apart from the copy feedback the hook announces.

Pointer and touch. A resting pointer on the body washes the whole header (`useHover`, `src/style/hover.tsx:82`); the web shows no pressed dim beyond the `muted` fill; Android ripples. On iOS and Android the body is at least 44 or 48 tall, and each 28 px button reaches the minimum through its own hit slop (`src/atoms/button/button.shared.tsx:288`, `:327`). The 12 between the body and the first button is wider than that slop on both platforms (8 and 10), so a tap on the body's edge never copies; the actions gap keeps two buttons' slops apart (section 5).

Right to left. The rows mirror through flex direction. The short hash, each path and each count are wrapped in a left-to-right isolate (U+2066 and U+2069) by phase 01's `isolate(text)` (`src/style/isolate.ts`), so "+48" does not render as "48+" and a path's slashes stay in order.

Phones and narrow panes. The card has no overlay and no drawer form. At 390 wide the message wraps to its second line, the metadata cuts at the tail (the hash comes first, so it survives), and a path cuts on one line: at the head on iOS and Android (`ellipsizeMode="head"`, so the file name stays) and at the tail on the web, where React Native Web has no head truncation.

Development warnings: `useCopy` warns, with `Commit` as the owner, when `copy` is set and neither a clipboard backend nor `onCopy` exists.

## 7. Motion

Two functional transitions, both existing kit machinery with existing numbers. No new tunable is added.

- **Chevron.** `<Icon chevronDown disclosure expanded={open} />` turns 180 degrees in 180 ms on the kit's ease: a compositor transition on the web and a native-driver `Animated` timing on devices (`src/style/disclosure-rotation.tsx:8-19`). The number lives there.
- **List reveal.** On iOS and Android the toggle calls `LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut)` before it changes state; the web shows and hides at once. This is Collapsible's rule line for line (`src/molecules/collapsible/collapsible.shared.tsx:235-242`), including the one-time `enableAndroidLayoutAnimations()` at module scope (`src/molecules/collapsible/collapsible.shared.tsx:193`).
- **Copy feedback.** A glyph swap with no animation; the 2000 ms window is a timer in the clipboard module, not a motion value.

Reduce Motion. The chevron's duration becomes 0 (`src/style/disclosure-rotation.tsx:13`, `:17`) and the toggle skips `LayoutAnimation` (`src/molecules/collapsible/collapsible.shared.tsx:238`), so the list lands at once. Nothing loops.

Tuning harness. No obligation: neither transition is new or judged by eye here, the skin holds no motion number, and no file of this phase is listed in `.tuning-harness.json`. A controlled `open` changed by the parent is not eased, because `configureNext` must run before the state change and the component does not see a prop change coming; that is Collapsible's behaviour too.

## 8. Work breakdown

Follow `plans/ai-chat/briefs/kit-conventions.md` section 14.2; the steps below name what is specific to this phase. Phases 01 and 02 must have landed (`src/style/isolate.ts`, `src/style/clipboard.ts`).

1. **Logic.** Create `src/style/file-status.ts`, kit-internal, imported by path and in neither `src/style/index.ts` nor `src/style/public.ts`, pure, no React Native import: `STATUS_LETTER` and `STATUS_WORD` (added A, modified M, deleted D, renamed R) and `STATUS_TONE`, the `statusColors` tone of each (added `success`, modified `warning`, deleted `error`, renamed `info`). Then create `src/molecules/commit/commit.logic.ts`, pure, no React Native import: `shortHash(hash)` (the first seven characters), `countText(sign, n)` (the `+N` or `-N` wrapped with `isolate`, or `null` at 0 or absent), `fileLabel(file, status)` and `commitLabel(message, hash, author, time, meta)`. `countText` and the row cells use `isolate` from `../../style/isolate.js` (phase 01's module), and the row reads the letters, words and tones from `../../style/file-status.js`. `fileStatusOf` stays Commit's resolver (step 3).
2. **Skin.** Create `src/molecules/commit/commit.styles.ts`: `CommitSkin`, `webSkin` with the metrics of section 5, `minTarget: platformMinTarget()`, `ripple: (tokens) => surfaceRipple(tokens)`, `actionGap: Math.max(4, (platformMinTarget() ?? 0) - 28)`, the card corner read as `platformShape.web.disclosureCard`, then `export const iosSkin = webSkin; export const androidSkin = webSkin;`.
3. **Shell.** Create `src/molecules/commit/commit.shared.tsx`:
   - the three interfaces of section 4 with their JSDoc;
   - `export function fileStatusOf(file: CommitFile)`, a first-match chain in the order `deleted`, `added`, `renamed`, `modified`, returning the name or `undefined`;
   - `createCommit(skin, { Button = WebButton }: Partial<CommitParts> = {})` in the form of Chat's parts (`src/organisms/chat/chat.shared.tsx:209-222`);
   - `enableAndroidLayoutAnimations()` once at module scope;
   - inside the component: the anatomy parts taken before the tree's `AnatomyScope` (`src/molecules/collapsible/collapsible.shared.tsx:198-203`), `useFillStyle("Commit")`, `useControllableState(open, defaultOpen ?? false, onOpenChange)`, `useHover` on the body, `useReducedMotion`, `useCopy("Commit")` imported by path from `../../style/clipboard.js`;
   - the tree: `GlassSurface layer="content"` root with `testID` and `[skin.container(tokens), fill, style]`; a header `View`; inside it the body, a `Pressable` when `files` has entries and a `View` otherwise; after the body the actions cluster, a `View` of `Button ghost compactIcon` parts (copy first when `copy`, then one per `actions` entry, each with `accessibilityLabel` and an `Icon` in `iconLeft`); under the header, while open, the list `View` with `listProps({ label: filesLabel ?? "Changed files" })` and one row per file keyed by `path`.
   - The copy press handler calls `onCopy?.(text, event)` and then `copy(text, onCopy != null)`, where `text` is `copyValue ?? hash`.
4. **Entries.** Create `src/molecules/commit/commit.tsx` (`export const Commit = createCommit(webSkin, { Button });` with the web Button, a JSDoc summary on the export, and `export type { CommitProps, CommitFile, CommitAction } from "./commit.shared.js";`), `commit.ios.tsx` (`iosSkin`, the Button imported by its literal `../../atoms/button/button.ios.js` path) and `commit.android.tsx` (`androidSkin`, `button.android.js`). The shell imports only the web Button as the default part, so `test/design-rules-shells.test.ts` holds.
5. **Barrel.** Add `export * from "./commit/commit.js";` to `src/molecules/index.ts`, after the `collapsible` line (`src/molecules/index.ts:8`).
6. **Page.** Create `src/molecules/commit/commit.md` (`plans/ai-chat/briefs/kit-conventions.md` section 10.1). The lead says what the card is and that the app formats the time. Usage is the first example of section 4 with `defaultOpen` added, because the playground and the anatomy start from it. Variants, one fence each: "History" (the second example of section 4), "No files" (the third example without `actions`), "Actions" (the third example), "Disabled" (`<Commit disabled copy message="Bump the lockfile" hash="9f8e7d6c5b4a39281706f5e4d3c2b1a098765432" time="Yesterday" files={[{ path: "bun.lock", modified: true, additions: 4, deletions: 4 }]} />`, which the state recipe of step 13 names). Do and Don't: a `Commit` with `files` against a `Collapsible` holding a hand-built list; `time` as the app's text against a raw ISO string; one status boolean per file against two. A short "Statuses" guidance section says the app maps any other git status (copied, type changed, unmerged) to the nearest of the four, and shows one line turning a `gitCommit` tool output's `status` string into the boolean and its `date` into `time` text. Examples pass no style and name no mobile platform.
7. **Docs registration.** `docs/src/core/data/components.ts`: add `{ slug: "commit", name: "Commit", category: "Molecules", stageAlign: "start" }` directly after the `test-results` row and before the `flow-editor` row (`docs/src/core/data/components.ts:11`). `docs/src/data/nav.config.json`: add `{ "slug": "commit", "label": "Commit", "icon": "git-commit-horizontal" }` after the `test-results` entry of the "Surfaces & data" group (`docs/src/data/nav.config.json:402`); `docs/src/data/nav.ts:9` maps the name to the `gitCommitHorizontal` glyph. `docs/src/core/live-scope.ts`: add `Commit` to the import and to the scope object, beside `Collapsible` (`docs/src/core/live-scope.ts:37`, `:209`).
8. **Repository filing.** In `tools/v4/repository-components.ts`, inside the object literal, directly after the `"test-results"` entry and before `"flow-editor"` (`tools/v4/repository-components.ts:43`):

   ```ts
   commit: {
     section: "Surfaces & data",
     after: "test-results",
     props: "CommitProps",
     tier: "molecule",
     spec: {
       k: "message=Fix the login redirect loop;hash=a1b2c3d4e5f60718293a4b5c6d7e8f9012345678;author=Ada Lovelace;time=2 hours ago;meta=;copy?1;defaultOpen?1;disabled?",
       st: "-|hover|focus|disabled",
       an: ["Card", "Header", "Message", "Metadata", "Copy button", "Chevron", "File list", "File row"],
       kb: "commit",
       w: "fill",
     },
   },
   ```

   `files`, `avatar` and `actions` are not knobs: the knob grammar has axis, flag, icon-slot, number, enum and text forms only, none of them a list or a node (`tools/v4/derive-detail-specs.ts:167-183`), and the playground takes them from the page's first example. In `REPOSITORY_KEYBOARD`, before the `flow-editor` row (`tools/v4/repository-components.ts:53-55`), in the same order:

   ```ts
   commit: [
     ["Tab · Shift+Tab", "Moves through the header, the copy button and each further action"],
     ["Enter · Space", "On the header, opens or closes the file list; on a button, presses it"],
   ],
   ```

   `commit` is a key of its own, so the row is required (`tools/v4/derive-detail-specs.ts:302-307`).
9. **Showcase card.** In `REPOSITORY_CARDS`, on the `c-agent-output` card phase 26 created: append `"commit"` to `links` and `"Commit"` to `groupNames`. In `docs/src/sections/data.tsx`: add `Commit` to the kit import (which ends at `docs/src/sections/data.tsx:54`), add `AGENT_COMMIT` to `docs/src/sections/data.data.ts` beside the card's other `AGENT_*` data (a `message`, a `hash`, a `time`, `meta: "2 files"` and two `files`), and render `<Commit copy {...AGENT_COMMIT} />` in `AgentOutputCard` directly after the closing `</Trace>`, as the `ShowcaseCard`'s last child: the run ends with what it committed. It is a card, not a trace line, so it does not go inside the `Trace`. It is one line and stays closed, which is the DECISIONS section 9 rule for a joining phase. Then `bun run v4:specs` and `bun tools/v4/derive-showcase.ts`.
10. **Generate.** `bun run docs:gen`.
11. **Platform references and three-up.** Add to `PLATFORM-REFERENCES.md`, beside the other AI rows: `| commit | Shared | Built | (none: iOS has no commit or change-summary control; apps that show a commit compose a grouped list row and a detail screen) | (none: Material 3 has no commit or change-summary component; one is composed from a card and list items) | [commit (Web)](https://www.shadcn.io/ui/commit) (shadcn.io Commit: a commit's message, short hash, author and time over a collapsible list of the files it changed) |`. `Commit` injects the platform `Button`, so it is a divergent build: in `docs/src/core/platform-skins.ts` add the literal `commit.ios.js` and `commit.android.js` imports in the form of Collapsible's (`docs/src/core/platform-skins.ts:112-113`) and `Commit: CommitIOS` and `Commit: CommitAndroid` to the two tables (`docs/src/core/platform-skins.ts:146`, `:166`). `bun run --cwd docs check:skins`.
12. **Public API.** `tools/api/manifest.ts`: `Commit` as `{ kind: "component", docs: "components/commit" }`; `CommitProps`, `CommitFile` and `CommitAction` as `{ kind: "type", docs: "components/commit" }`, in the form of the Chat rows (`tools/api/manifest.ts:31-39`). `bun run check:api --write-snapshot`, then `bun run check:api`.
13. **Materials.** `tools/materials/manifest.ts`, one entry in the form of Badge's (`tools/materials/manifest.ts:16`): `{"name": "Commit", "tier": "molecules", "family": "commit", "docsRoute": "components/commit", "roles": ["static"], "target": "G commit card; the header text, the file rows and the ghost copy and action Buttons are ink on it.", "unpaintedVariants": "No variant drops the card; the hovered and pressed header are inner fills, and the ghost Buttons paint no surface.", "verification": ["solid-appearance", "glass-appearance", "mode-switch", "accessibility-fallback", "runtime-capability", "semantic-state"]}`. `bun run check:materials`.
14. **Interactions.** `tools/interactions/registry.ts`: add `"commit"` to `inventory` (`tools/interactions/registry.ts:3-6`) and two `evidence` rows whose `test` strings are the exact titles of tests in `test/commit.test.tsx`: `{ id: "commit-disclosure-keyboard", components: ["commit"], layer: "unit-web", file: "test/commit.test.tsx", test: "the header opens and closes the file list on Enter and Space and reports the new state" }` and `{ id: "commit-copy-sibling", components: ["commit"], layer: "unit-web", file: "test/commit.test.tsx", test: "the copy button copies the full hash and leaves the file list as it was" }`. `e2e/support/state-recipes.ts`, in the form of `collapsible`'s (`e2e/support/state-recipes.ts:2315-2321`): `commit: { hover: hover("default", byRole("button", /^Fix the login redirect loop/)), focus: focus("default", byRole("button", /^Fix the login redirect loop/)), pressed: pressed("default", byRole("button", /^Fix the login redirect loop/)), disabled: disabled("disabled", byRole("button", /^Bump the lockfile/)) }`. The entry cannot be `static`: the shell renders a Pressable with a disabled state. The shell reads `useHover`, so add `"commit"` in slug order (after `"collapsible"`) to the pinned list at `tools/audit/state-recipes.test.ts:152`. `bun run check:interactions`, `bun test ./tools/audit/state-recipes.test.ts`.
15. **Audit plan.** `tools/audit/plan-specifics.ts`, in the form of the FlowEditor row (`tools/audit/plan-specifics.ts:280-291`): `{ slug: "commit", families: ["data-display"], native: "DF / DF (neither platform ships a commit card; the platform Button part stays)", specifics: ["the header is a button only when there are files; the copy control and actions are its siblings, never its children", "file status precedence deleted, added, renamed, modified, with the status in the row's words", "the copy control writes the full hash and shows Copied or Copy failed for two seconds", "the short hash, paths and counts hold left-to-right order in a right-to-left run", "`time` is the app's text; the card formats no dates"] }`.
16. **Axes.** `tools/axes/registry.ts`: add `import { fileStatusOf } from "../../src/molecules/commit/commit.shared.tsx";` beside the `leadOf` import (`tools/axes/registry.ts:76`) and `subject({ id: "Commit.file status", components: ["Commit"], pages: ["commit"], resolver: "src/molecules/commit/commit.shared.tsx#fileStatusOf", members: ["deleted", "added", "renamed", "modified"], resolve: fileStatusOf })`, in the form of `StackedList.item badge` (`tools/axes/registry.ts:506`). `bun run axes:record`.
17. **Shape roles.** `tools/tokens/shape-roles.ts`: add `"molecules/commit": ["disclosureCard"]` to `COMPONENT_ROLES` beside the Collapsible row (`tools/tokens/shape-roles.ts:412`). `bun run designmd:gen`.
18. **Tests.** Section 10.
19. **Generated references.** `bun run agent-docs:gen`.
20. **Size.** Build and measure the three bundles before and after against `JS_MAX_GZIP` (`scripts/check-size.ts:153`); raise it in the same commit, with the measured figures in the file's own comment form, only if the kit crosses it. `NAMED_IMPORT_BUDGETS` (`scripts/check-size.ts:381`) is unchanged.
21. **Changeset.** Create `.changeset/commit.md`, `"@nannier/canvas": minor`: "Add Commit, a new public molecule: a git commit as a card with its message, short hash, author and time, a copy control for the hash, and a list of the files it changed that opens under the header. Files carry their status as booleans (added, modified, deleted, renamed) and their line counts; the time is text the app formats. Minor justification: one new public component (Commit) with its types (CommitProps, CommitFile, CommitAction)."
22. **Verify** (section 10) and commit with the repository's author identity.

## 9. Chat integration

Nothing in Chat changes in this phase. `src/organisms/chat/` is not edited.

A commit reaches a thread as a `body` row (phase 08's field):

```tsx
{ id: "m7", role: "assistant", content: "", body: <Commit copy message="Fix the login redirect loop" hash={hash} time="Just now" files={files} /> }
```

The card is FILL, so it takes the row's content column (86 percent of the thread in the default layout, the reading column less 4 px in `assistant`, the full width in `terminal`; phase 08, section 5). It needs no part from Chat: the app imports `Commit` for its platform, and Chat renders the node it is given. A commit an agent proposes but has not made is a `Confirmation` around it, which is that component's job, not this one's.

## 10. Tests and verification

**`test/commit.test.tsx`** (a new file; web entry, inside `ThemeProvider`, state read through `aria-*`):

- Header kinds: with `files` the body is a button with `aria-expanded="false"`; without `files`, or with an empty array, there is no button and no chevron.
- Disclosure: uncontrolled toggle, `defaultOpen`, controlled `open`, `disabled`; `onOpenChange` receives the boolean. Titled exactly "the header opens and closes the file list on Enter and Space and reports the new state".
- Mounting: the list is absent while closed and present while open.
- Copy: titled exactly "the copy button copies the full hash and leaves the file list as it was". Also: `copyValue` replaces the text; `onCopy` receives the text and the event; without `copy` there is no copy button; the name is "Copy commit hash", then "Copied", then idle again after 2000 ms of fake time; a refused backend gives "Copy failed".
- Siblings: the copy button and each action are not descendants of the header button; pressing an action calls its `onPress` and does not toggle.
- Names: the header's name is the message, short hash, author, time and meta joined by commas; `accessibilityLabel` replaces it; the short hash is seven characters.
- Files: a named list (`filesLabel`, default "Changed files") of list items; a row's name holds the path, the status word and the counts' words; a count of 0 draws nothing; a renamed file with no counts draws none.
- Status precedence: `deleted` with `modified` draws D; no status draws no letter and keeps the cell.
- Reduce Motion, with `AccessibilityInfo.isReduceMotionEnabled` spied to resolve true as `test/reduced-motion.test.tsx:20` does: the chevron's rotation wrapper carries a 0 ms transition (`src/style/disclosure-rotation.tsx:17`). The `LayoutAnimation` skip cannot be seen in a web test, because the web never calls it (`supportsNativeDriver` is false there, `src/style/motion.ts:54`); it is checked by eye on a device.
- Materials: under `<ThemeProvider glass>` the root is a content-layer surface; under `solid` the tree holds no material node.

**`test/commit-logic.test.ts`** (a new file): `shortHash`, `countText` at 0, absent and positive, the four entries of `STATUS_LETTER`, `STATUS_WORD` and `STATUS_TONE`, `fileLabel` for each status and for none, `commitLabel` with every optional item absent.

**`test/commit-look.test.ts`** (a new file, modelled on `test/code-block-look.test.ts:59-65`): for both schemes and the five palettes, the four status inks, the two count inks and `subtle-foreground` hold 4.5:1 on `card` and on `card` under the `secondary` hover wash.

**Existing suites to extend.**

- `test/skins-smoke.test.tsx`: a row in the form of Collapsible's (`test/skins-smoke.test.tsx:216`): `{ name: "Commit", dir: "molecules/commit", file: "commit", props: { message: "Fix the login redirect loop", hash: "a1b2c3d4e5f60718", copy: true, defaultOpen: true, files: [{ path: "app/auth/session.ts", modified: true, additions: 12, deletions: 3 }] } }`.
- `test/anatomy-parts-data.test.tsx`: an open `Commit` with `copy` registers `["Card", "Chevron", "Copy button", "File list", "File row", "Header", "Message", "Metadata"]` (the Collapsible case at `test/anatomy-parts-data.test.tsx:24-25` is the model).
- `test/no-console-violations.test.tsx`: add an open `Commit` with `copy` and one action to the rendered tree, beside the StackedList case (`test/no-console-violations.test.tsx:163`).

**Focused commands.**

```bash
bun test ./test/commit.test.tsx ./test/commit-logic.test.ts ./test/commit-look.test.ts
bun test ./test/skins-smoke.test.tsx ./test/anatomy-parts-data.test.tsx ./test/no-console-violations.test.tsx ./test/axes.test.ts
bun test ./test/design-rules-shells.test.ts ./test/design-rules-source.test.ts ./test/design-rules-shape.test.ts ./test/design-rules-type-floors.test.ts
bun test ./test/touch-target-coverage.test.ts ./test/platform-references.test.ts ./test/native-roles.test.ts
bun test ./test/docs-showcase.test.ts ./test/docs-library.test.ts ./test/detail-presentation.test.ts ./test/detail-specs.test.ts ./test/docs-platform-content.test.ts
bun test ./tools/audit/state-recipes.test.ts ./tools/audit/checklists.test.ts ./tools/docgen/doc-structure.test.ts
bun run check:api && bun run check:materials && bun run check:interactions && bun run v4:specs:check
bun run check:docs-components
bun run --cwd docs check:skins && bun run --cwd docs check:nav
bun run typecheck
```

Once for the phase: `bun run docs:gen:check`, `bun run agent-docs:gen:check`, `bun run designmd:gen:check`, `bun run --cwd docs typecheck`, the build and `check-size`. No CI run and no full suite.

**By eye.** `/components/commit` and the `c-agent-output` card on the Data section page:

- Web, iOS, Android; light and dark; solid and glass; 390 and 1440 wide.
- Closed, open, disabled, and the no-files form side by side; the history column.
- A message long enough to wrap to two lines and cut; a metadata line long enough to cut; a path long enough to cut, checking which end is cut on each platform.
- The copy control through idle, copied and failed, and the three-up showing each platform's own button.
- A right-to-left run: the row order, the short hash, a path and `+48 -12`.
- Reduce Motion on: the chevron and the list land at once.
- The largest system font size on iOS and Android.

The report ends with the Preview block for `components/commit`.

## 11. Acceptance criteria

- [ ] `Commit` is exported from `@nannier/canvas` with `CommitProps`, `CommitFile` and `CommitAction`; nothing else of this phase is public.
- [ ] `src/style/file-status.ts` holds `STATUS_LETTER`, `STATUS_WORD` and `STATUS_TONE`, is imported by path, and is in neither `src/style/index.ts`, `src/style/public.ts` nor the package root; `isolate` is imported from phase 01's `src/style/isolate.ts` and not redefined.
- [ ] No string enum, no `style` restyle and no class hook in the API; file status is four booleans resolving `deleted`, `added`, `renamed`, `modified`.
- [ ] The header is a button with the expanded state exactly when `files` has entries; with none the card is static and its text is selectable.
- [ ] `open`, `defaultOpen`, `onOpenChange` and `disabled` work controlled and uncontrolled; the list is mounted only while open.
- [ ] The copy control and every action are siblings of the header button; no console DOM-nesting error; pressing one never toggles the list.
- [ ] `copy` shows the control; it writes `copyValue ?? hash`, calls `onCopy(text, event)`, and shows "Copied" or "Copy failed" for 2000 ms through phase 02's `useCopy`.
- [ ] The card takes `time` as text and contains no `Intl` call and no `Date` handling.
- [ ] A count of 0 or an absent count draws nothing; a file with no status draws no letter and keeps its cell.
- [ ] The header's name is composed from the commit or replaced by `accessibilityLabel`; the file list is a named list; each row reads its path, status word and counts.
- [ ] One look on the web, iOS and Android apart from the injected platform `Button`; the body meets the 44 and 48 floors; `PLATFORM-REFERENCES.md` has the `Shared` row; `Commit` is in the platform-skins registry.
- [ ] The card is a content-layer pane under glass with inner fills for hover and press, and the plain solid skin with glass off.
- [ ] Reduce Motion lands the chevron and the list at once; no new motion number exists.
- [ ] `components/commit` renders with its playground, anatomy, states and keyboard table; `c-agent-output` links `commit`.
- [ ] `commit` is declared before `flow-editor` in `REPOSITORY_COMPONENTS`, `REPOSITORY_KEYBOARD` and `ENTRIES`, directly after `test-results`.
- [ ] API, materials, interactions, state recipes, hover list, audit plan, axes and shape-role registries each have their entry and their check passes.
- [ ] The focused commands of section 10 pass; the changeset is a minor naming only `@nannier/canvas`.

## 12. Risks and open questions

1. **File rows are not `TraceLine` rows.** Decided: Commit draws its own rows. A trace line has one subtle `detail` ink, no code face and no status letter, and its expandable, link and press kinds are not wanted here, so reusing it would mean hiding most of it and still adding a mono path and a second count ink. Reusing it would also tie the row to a look that differs. The left-to-right isolate is not redefined: Commit imports phase 01's `isolate` from `src/style/isolate.ts`, the one helper phases 01, 27, 29 and 37 share, so `Depends on` names 01, which DECISIONS section 2 does not list for this phase. Recommended: add 01 to this phase's dependency cell there.
2. **The chevron sits before the copy button.** The body button holds the chevron as its last child and the actions follow it, so the row reads message, chevron, copy. shadcn.io puts the actions over a full-row invisible trigger. Decided: sibling buttons, the kit's rule in Chip and StackedList, because an overlay button duplicates the header text for a screen reader and blocks selection. If the order reads badly by eye, the alternative that keeps siblings is a leading chevron.
3. **No `Date` prop and no relative time.** Decided: `time` is text. The kit has no date formatting anywhere, and this phase did not verify that `Intl.RelativeTimeFormat` exists on Hermes for the React Native versions the kit supports (`>=0.74`). A kit-level relative-time helper would be a new capability for every list that shows a time, which is a decision for the owner, not for one card.
4. **`copy` is off by default.** shadcn.io's demos always show the copy button. Decided: a boolean that defaults off, as `CodeBlock`'s `copy`, because the kit rule is that a boolean defaults off; every docs example passes it.
5. **Status precedence and no default.** `deleted`, `added`, `renamed`, `modified` is this phase's order (the most final state first); shadcn.io takes one string, so it has no precedence to copy. A file with none of the four draws no letter. Recommended: keep both; a default of `modified` would be an on-by-default look with no off word.
6. **`meta` and `accessibilityLabel` are additions.** `meta` carries the file count the history demo shows, in the kit's word for trailing metadata. Auto-deriving "3 files" from `files.length` would put more English in the kit and could not be turned off. Recommended: keep `meta` as the app's text.
7. **The kit composes English words.** "Changed files", "Copy commit hash", "added", "N lines added". The first two have props; the status and count words do not. Recommended: accept, as Chat composes "show details" today (`src/organisms/chat/chat.shared.tsx:423`); `<part>Label` props (DECISIONS section 3, item 5) can be added without a break if a consumer localises.
8. **Path truncation differs by platform.** Head on iOS and Android, tail on the web. Decided: accept, since the full path is in the row's accessible name on every platform; wrapping long paths is the alternative and makes a ragged list.
9. **A file row's name on the web.** The row is a list item with `aria-label` and its visible text hidden from assistive technology. What VoiceOver, TalkBack, NVDA and VoiceOver for macOS each read for it was not verified. If one reads nothing, drop the hiding and let the letter and counts be read as text after the path.
10. **`disabled` dims the header text.** It follows Collapsible's 0.45. A disabled commit in a history is rare; if it reads as broken by eye, dim only the chevron.
11. **File rows do nothing when pressed.** shadcn.io's are plain list items too. An `onPressFile` or `href` per file is a likely request (open the diff); it can be added later without a break. Not in this phase.
12. **A parent-driven `open` is not eased** (section 7). Accepted, as Collapsible.
13. **Slop beside the body on Android.** The 12 px gap is wider than the button's 10 px slop on paper; confirm on a device that a tap at the body's trailing edge toggles and does not copy.
14. **Size.** One small molecule, but the ceiling is close (DECISIONS section 10). Measure and raise with figures only if crossed.

Not verified in this phase:

- The five examples on the shadcn.io page (unreadable in the facts file), the relative-time thresholds, the chevron timing, and whether a `CommitAuthorName` part exists.
- `Intl.RelativeTimeFormat` on Hermes.
- Screen-reader output for the file rows and for the header's composed name on any platform.
- The exact slop a `compactIcon` Button takes on each platform; the figures 8 and 10 are derived from the 28 px box and the 44 and 48 minimums.
- How the closed card sits under the `Trace` in `AgentOutputCard` (phase 26 writes the scene as one `Trace` of lines inside a `ShowcaseCard`, whose body is a `Column` with the card's gap); checked by eye on the Data page.
- Whether `state-coverage` asks a disabled recipe for an action disabled through `CommitAction.disabled`; no docs example passes one, so the own-surface recipe on the header is expected to answer the place.
- React Native Web's lack of head truncation was read from its `Text` export only (no `ellipsizeMode` handling found), not seen in a browser.
