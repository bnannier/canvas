# shadcn.io facts: Commit

Behaviour reference only. Source page: https://www.shadcn.io/ui/commit (read 2026-12-05; fetched: true). Kind on shadcn.io: **component**.
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

A git commit an agent made, drawn as a collapsible card: message, short hash, author and time in the header, a copy-hash button, and an expandable list of changed files each with a status letter and line counts. Use it at the end of a task or for a short commit history; one edited file reads better as a Trace line.

## Parts and props

### Commit

Root; a Base UI Collapsible (data-slot commit).

| Prop | Type | Default | Notes |
|---|---|---|---|
| `open` | `boolean` |  | Controlled open state. |
| `defaultOpen` | `boolean` | false | Initial open state; cards start closed otherwise. |
| `onOpenChange` | `(open: boolean, eventDetails) => void` |  | Called when opened or closed. |
| `disabled` | `boolean` | false | Ignore interaction. |
| `render` | `ReactElement \| function` |  | Replace host element. |
| `className` | `string` |  | Merged classes. |

### CommitHeader

Row with an invisible full-row trigger button laid over it plus a chevron at the end.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `collapsible` | `boolean` | true | Set false on cards with no file list: no button, no chevron, text becomes selectable and links work. |
| `label` | `string` | Changed files | Accessible name of the trigger button. |

### CommitInfo

Column for message and metadata.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged classes. |

### CommitMessage

Commit message span.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  |  |

### CommitMetadata

Row for hash, separator, timestamp, author name, file count.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  |  |

### CommitHash

Short hash text (first 7 characters).

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  |  |

### CommitSeparator

Dot separator between metadata items.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  |  |

### CommitTimestamp

time element showing relative time.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `date` | `Date` |  | When the commit was made. |
| `locale` | `string` | en-US | Language of words and date. |
| `className` | `string` |  |  |

### CommitAuthor

Container at the start of the header for avatar.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  |  |

### CommitAuthorAvatar

Avatar with initials fallback.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `initials` | `string` |  | Letters shown until picture loads or without one. |
| `src` | `string` |  | Author picture. |
| `alt` | `string` | "" | Alt text; empty when name is beside it. |
| `size` | `"default" \| "sm" \| "lg"` |  | Size. |
| `render` | `ReactElement \| function` |  |  |
| `className` | `string` |  |  |

### CommitActions

Slot sitting above the trigger so its controls take their own clicks (copy button, GitHub link).

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  |  |

### CommitCopyButton

Icon button copying the full hash; icon swaps to check; announces Copied.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `hash` | `string` |  | Full hash copied. |
| `onCopy` | `() => void` |  | Called once on clipboard. |
| `onError` | `(error: Error) => void` |  | Called when clipboard refused. |
| `timeout` | `number` | 2000 | Ms the check stays. |
| `variant` | `default\|destructive\|ghost\|link\|outline\|secondary` | ghost | Button style. |
| `size` | `default\|icon\|icon-lg\|icon-md\|icon-sm\|icon-xl\|icon-xs\|lg\|md\|sm\|xl\|xs` | icon-sm | Button size. |
| `pill` | `boolean` | false | Fully rounded. |
| `clickEffect` | `boolean` | true | Click effect. |
| `isLoading` | `boolean` | false | Loading indicator. |
| `focusableWhenDisabled` | `boolean` | false |  |
| `nativeButton` | `boolean` | true |  |
| `render` | `ReactElement \| function` |  |  |
| `className` | `string` |  |  |

### CommitContent

Collapsible panel holding the file list.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `disableAnimation` | `boolean` |  | Open and close at once without height animation. |
| `hiddenUntilFound` | `boolean` | false | Browser page search can expand it. |
| `keepMounted` | `boolean` | false | Keep in DOM when closed. |
| `render` | `ReactElement \| function` |  |  |
| `className` | `string` |  |  |

### CommitFiles

ul list of files.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  |  |

### CommitFile

li row for a file.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  |  |

### CommitFileInfo

Left group: status, icon, path.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  |  |

### CommitFileStatus

Status letter in color; screen readers hear the word. Mirrors status in data-status.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `status` | `CommitFileStatusValue (added \| modified \| deleted \| renamed)` |  | A, M, D or R; A success, M warning, D destructive, R info. |
| `className` | `string` |  |  |

### CommitFileIcon

File icon.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  |  |

### CommitFilePath

Path text.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  |  |

### CommitFileChanges

Right group for counts.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  |  |

### CommitFileAdditions

+N in green; reads N lines added.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `count` | `number` |  | Lines added; nothing renders at 0. |
| `className` | `string` |  |  |

### CommitFileDeletions

minus N in red; reads N lines removed.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `count` | `number` |  | Lines removed; nothing renders at 0. |
| `className` | `string` |  |  |

## States

- Closed or open (starts closed unless defaultOpen).
- Non-collapsible header (collapsible false): no trigger, no chevron.
- Copy idle or copied: icon becomes a check for timeout ms.
- File status: added, modified, deleted, renamed.
- Timestamp: UTC date text before hydration, then relative words.
- Author avatar: initials fallback or image loaded.
- Disabled root.

## Behaviour rules

- Trigger is one invisible button over the whole header; any click on message, hash or author toggles the file list. Owner: component, controllable via open and onOpenChange.
- CommitActions sits above the trigger, so the copy button takes its own click.
- Because of the overlay, text in the header cannot be selected and links inside cannot be clicked unless collapsible is false or the link is placed in CommitActions.
- Copy writes hash to clipboard, shows check for timeout (default 2000 ms), announces Copied; onCopy and onError callbacks; pass full hash even when displaying 7 chars. Owner: component.
- CommitTimestamp writes the UTC date first so server and client agree, then switches to relative words (2 hours ago, yesterday) choosing a unit from seconds to years; hover shows full date and time; children replace the text and the time element keeps datetime.
- A count of 0 renders nothing, so a renamed file shows no counts; binary files (numstat dash) pass 0.
- Git statuses beyond the four (copied, type changed) must be mapped to the nearest one.
- History demo: several closed commits, metadata ends in file count, each header gets its own label.
- App owns the commit data and open state if controlled.

## Keyboard and accessibility

- Header trigger is a native button with aria-expanded, named by label (default Changed files).
- Message, hash and time are plain text; give each header a distinct label on pages with several commits.
- CommitFiles is a list; status letters read as words; counts read as N lines added and N lines removed.
- Copy button named Copy commit hash and announces Copied.
- Tab goes to header trigger then to copy button and other actions; Shift+Tab back; Enter or Space toggles or copies.
- Hover tooltip on timestamp shows full date; chevron shows open state.

## Composed from

- Collapsible
- Avatar
- Button
- Message (related)
- Agent (related)
- Artifact (related)
- Trace (alternative)
- Code Block (diffs)
- File Tree (related)

## Dependencies

- Base UI Collapsible (component itself)
- Avatar and Button parts installed with it (component itself)
- Clipboard API navigator.clipboard (component itself, needs secure context)
- Intl or date formatting for relative time (component itself, inferred)
- AI SDK tool part type tool-gitCommit (example only)

## Browser-only mechanisms

- Invisible button overlaid on the row with a z-order trick for actions
- Clipboard API
- time element with datetime attribute and hover title
- hiddenUntilFound browser find-in-page
- Height animation of Collapsible
- Text selection blocked by the overlay
- Hydration-safe UTC then relative time swap

## Data shapes

- gitCommit tool output: { hash: string, message: string, date: ISO string, files: [{ path, status: added | modified | deleted | renamed, additions: number, deletions: number }] }.
- Mapping: message -> CommitMessage; hash first 7 chars -> CommitHash and full to CommitCopyButton; date -> new Date(date); files fields to file parts.
- Author: { name, src?, initials }.

## Examples on the page

- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]

## AI Elements equivalent

AI SDK Elements Commit (components/ai-elements/commit.tsx). Same part names and props. Differences: header is a row with an overlaid trigger (no button in button), label prop, CommitActions no longer stops clicks, CommitTimestamp picks unit seconds to years and takes locale, CommitAuthorAvatar takes src and alt, CommitFiles is ul and CommitFile is li.

## Notes

Card fills container width; header is flex with gap-2 and shrink-0 on the actions. Height animation can be disabled. Timeout default 2000 ms; demo 1500 ms. Colors for A, M, R come from success, warning, info tokens the install adds for light and dark.

## Unverified

- Whether a CommitAuthorName part exists is not stated; names appear in CommitMetadata.
- Exact relative time unit thresholds are not stated.
- Chevron animation timing is not stated.
