# Existing kit parts and the v4 vocabulary for new AI components

Reference brief for the AI-chat conversion phases. Read-only research: no repo file other than this one was changed, and no build, generator or test run was started.

Conventions used below:

- Every claim carries `path:line` or a path. A line number points at the declaration or the comment that states the fact.
- "NOT VERIFIED" marks something I inferred or could not open. "(per CLAUDE.md)" marks a rule I took from the project instructions, not from code.
- Prop lists were extracted from the exported `*Props` interface of each `*.shared.tsx`. Doc-comment prose was read only where quoted.
- Prop names in `bool:` lists are flat booleans. Anything else is listed as `name:type`.

Contents: 1 Inventory and collisions. 2 API cards. 3 Icons. 4 Optional peers and missing capabilities. 5 v4 hand-off vocabulary. 6 Status-line, disclosure and timeline vocabulary. 7 Registry touchpoints. 8 Uncertainties.

---

## 1. Inventory

### 1.1 The headline finding: a Chat family already exists

`src/organisms/chat/` is exported from `src/organisms/index.ts` and listed in `tools/api/manifest.ts:29-34` (Markdown, Chat, ChatThread, ChatMessage, ChatComposer), with types `ChatMessageData`, `ChatAttachmentData`, `ChatQuestionData`, `ChatQuestionAnswerData` (manifest.ts:35-42). Every AI-chat phase is therefore an extension of, or a sibling to, this family. It is not greenfield. Details are in 2.8 and section 6.

### 1.2 Public components by tier

Source of truth: `src/atoms/index.ts:2-39`, `src/molecules/index.ts:2-18`, `src/organisms/index.ts:2-25`, `src/charts/index.ts`, and the exported names found in each entry file. `tools/api/manifest.ts` records each name with a `kind` (`component`, `part`, `hook`, `type`) and a docs route; the line is given where it matters.

**Atoms** (`src/atoms/<dir>/`)

| Name | Directory | Purpose |
|---|---|---|
| Autocomplete | autocomplete | Text field with a filtered option list (manifest.ts:44) |
| Avatar, AvatarGroup, AvatarMenu | avatar | Identity disc or photo, overlapped group, avatar-triggered menu (manifest.ts:46-49) |
| Badge, BadgeGroup, CountBadge, NotificationBadge | badge | Pill label, status dot, counters (manifest.ts:52-53; badge.notification.tsx) |
| Breadcrumb, BreadcrumbItem | breadcrumb | Path trail |
| Button, ButtonAttention | button | Action control (manifest.ts:60) |
| ButtonGroup | button-group | Segmented, split, stepper groups (manifest.ts:62) |
| Checkbox, Radio, RadioGroup, Switch | checkbox, radio, switch | Selection marks, each owning its label anatomy |
| Chip, ChipGroup | chip | Filter, tag and removable chip, single-select group (manifest.ts:67-68) |
| Container, Grid, Row, Column | container, grid, layout | Layout primitives that own widths (manifest.ts:71, 80, 98, 100) |
| Divider | divider | Hairline rule, optionally labelled |
| Dropdown | dropdown | Anchored menu (manifest.ts:75) |
| Emblem | emblem | Brand mark |
| Icon, IconCell | icon | Lucide-derived glyph set, one boolean per glyph (manifest.ts:84) |
| Image | image | RN Image with boolean fit props (manifest.ts:90) |
| Input, InputOTP, Textarea, Stepper, Slider | input, input-otp, textarea, stepper, slider | Text and numeric entry |
| Kbd | kbd | Keycap |
| Listbox | listbox | In-flow selectable list |
| Pagination | pagination | Page control |
| Popover | popover | Anchored card with title, description, action |
| Progress | progress | Bar, segmented, indeterminate |
| QRCode | qrcode | Needs optional peer |
| Reveal, RevealGroup | reveal | Scroll-triggered entrance |
| Select | select | Single-value picker |
| Skeleton | skeleton | Loading placeholder |
| Spinner | spinner | Loading ring |
| Swatch | swatch | Color chip |
| Tooltip | tooltip | Hover or focus bubble |
| Typography | typography | Type roles and tones |
| Video, VideoControls | video | Needs optional peer `expo-video` |

**Molecules** (`src/molecules/<dir>/`)

| Name | Directory | Purpose |
|---|---|---|
| Accordion | accordion | Group of disclosures; `activity` look in `accordion.activity.tsx` |
| ActionPanel | action-panels | Titled panel with one action |
| Alert, AlertDialog | alert, alert-dialog | Inline status banner; modal confirm |
| Card, CardMedia, CardTitle (+ Header/Content/Footer parts) | card | Surface (manifest.ts:230-242) |
| CodeBlock | code-block | Highlighted code with copy, tabs, diff, terminal |
| Collapsible | collapsible | Single disclosure |
| DescriptionList | description-lists | Term and detail rows |
| EmptyState | empty-state | Icon, title, description, action |
| Feed | feeds | Activity, trace, connector, avatar timelines |
| Field, Form, FormSection | field, form | Label, hint, error wrappers |
| GridList | grid-lists | Tile grids |
| MediaObject | media-objects | Media plus text row |
| PhoneInput | phone-input | Country list plus number |
| StackedList | stacked-lists | Avatar rows with badge or meta |
| Stats | stats | Metric tiles |

**Organisms** (`src/organisms/<dir>/`)

| Name | Directory | Purpose |
|---|---|---|
| ActionSheet | action-sheet | Bottom action list |
| AppFrame, Page | app-frame | App shell |
| Board | board | Kanban columns |
| Calendar | calendar | Date grid |
| Carousel | carousel | Paged items |
| Chat, ChatThread, ChatMessage, ChatComposer, Markdown | chat | Conversation and safe markdown |
| Command | command | Palette with groups |
| DashboardGrid | dashboard-grid | Widget grid |
| DataTable | data-table | Sort, select, page, edit |
| Dialog | dialog | Modal with form, workspace and toolbar modes |
| DragDropProvider, DropZone, Draggable, DragHandle | drag-drop | In-app pointer drag, not OS file drop |
| Drawer | drawer | Edge panel, `terminal` look |
| FilterPanel | filter-panel | Filter shell |
| FlowEditor | flow-editor | Node and edge canvas |
| Navbar | navbars | Top bar |
| RowMenu | row-menu | Row action menu |
| Sidebar | sidebar | Navigation rail |
| Steps | steps | Step indicator |
| TabBar, Tabs | tab-bar, tabs | Navigation tabs, section tabs |
| Toast, ToastProvider, useToast | toast | Notifications (manifest.ts:359-365) |
| Wizard | wizard | Stepped dialog with an `assistant` body |

**Charts** (`src/charts/`, manifest.ts:146-216): AreaChart, BarList, BoxPlot, BulletChart, CandlestickChart, Chart, ComposedChart, DepthChart, FunnelChart, Gauge, GeoMap, Heatmap, Histogram, LineChart, MetricBreakdown, PieChart, ProgressRing, RadarChart, RadialBarChart, RangeAreaChart, ScatterPlot, ServiceHealthList, Sparkline, StackedBar, Treemap, UptimeBar, WaterfallChart.

**Style layer exports that new components will use** (manifest.ts:368-536): `View`, `Text`, `Pressable`, `TextInput`, `ScrollView`, `ThemeProvider`, `useTheme`, `GlassSurface`, `useReducedMotion` (manifest.ts:413), `useBreakpoint`, `useFormFactor`, `useContainerWidth`, `useMeasuredWidth`, `OverlayProvider`, `AnatomyPart`.

### 1.3 Name collision check

Searched exported `const|function` names under `src/` and the keys of `tools/api/manifest.ts`.

| Candidate | Collides? | Evidence and nearest kit part |
|---|---|---|
| Chat | YES, exact | `src/organisms/chat/chat.tsx`; manifest.ts:31. Extend it, never redefine |
| CodeBlock | YES, exact | `src/molecules/code-block/code-block.tsx`; manifest.ts:243 |
| Message | no | `ChatMessage` (manifest.ts:33), data type `ChatMessageData` (chat.shared.tsx:73) |
| Bubble | no | The user bubble is internal styling in chat.styles.ts; Badge is the only "pill" component |
| Persona | no | Nearest: Avatar, MediaObject |
| Suggestion | no | Nearest: Chip (`selectable`), Command items |
| PromptInput | no | Nearest: `ChatComposer` (chat.shared.tsx:151) |
| Attachment | no | `ChatAttachmentData` (chat.shared.tsx:27) is a data type; the chip UI is internal to chat.shared.tsx |
| ModelSelector | no | Select, Listbox, Command, Dropdown |
| Context | no public | Only internal React contexts (`ChipGroupContext` at chip-context.ts, `RadioGroupContext`, `DelegatedPartsContext`, `RevealOrdinalContext`); none are in the manifest |
| Trace | no component | `trace` is a boolean on Feed (feeds.shared.tsx:106), a different meaning |
| Reasoning | no | Nearest: Collapsible, chat `activity` row |
| Tool | no | `Tooltip` only. Nearest: chat `activity` message, Accordion `activity` |
| ChainOfThought | no | Nearest: Steps, Feed |
| Confirmation | no | Nearest: AlertDialog, Alert with `actions`, chat `actions` |
| Subagent, Agent | no | none |
| Queue, Task, Plan | no | Nearest: StackedList, Steps, Feed |
| Checkpoint | no | none |
| SchemaDisplay | no | Nearest: DescriptionList, DataTable |
| Sources, InlineCitation | no | Nearest: Chip with `href`, Badge with `href` |
| Artifact | no | Nearest: Card, Dialog `workspace` |
| GeneratedImage | no | Nearest: Image, CardMedia |
| WebPreview | no | No web view capability (section 4.3) |
| Terminal | no component | `terminal` is a boolean on CodeBlock, Textarea, Typography, Drawer, Chat; keep it as an axis |
| StackTrace, TestResults | no | Nearest: CodeBlock, DataTable |
| Commit | no | glyph `gitCommitHorizontal` exists; Feed `icon` |
| Sandbox, CodeEditor | no | CodeBlock is read-only (no editing prop found) |
| Canvas | no export | The package name only (src/index.ts comment) |
| SpeechInput, Transcription, VoiceSelector, MicSelector | no | `transcript` is a CodeBlock boolean meaning bare execution output (code-block.shared.tsx, `transcript?` doc), not speech |
| MessageScroller | no | Tail-follow is internal: `src/organisms/chat/chat-scroll.ts:5` |
| MessageBranch, OpenInChat | no | none |

Boolean-prop name overlaps to keep in mind when adding axes: `terminal`, `trace`, `activity`, `transcript`, `assistant`, `streaming`, `plain`, `compact`, `embedded`, `flush`. These already carry meaning on Chat, Feed, CodeBlock or Typography.

---

## 2. API cards

Fill and hug are from CLAUDE.md's sizing section plus the `style` prop type on each interface: `LayoutStyle` means a content component under the sizing contract, `StyleProp<ViewStyle>` appears on overlay and shell components that provide their own bounds. A component not named in CLAUDE.md is marked NOT VERIFIED where I did not open its sizing hook.

### 2.1 Disclosure, code and badges

**Collapsible** (`src/molecules/collapsible/collapsible.shared.tsx`)
- Purpose: one disclosure, header plus panel. Accordion is a group of these (collapsible.shared.tsx:24-28).
- Props (collapsible.shared.tsx:174-190): `title`, `description` (string), `trigger` (ReactNode, replaces default header anatomy at :139), `children`, controlled `open` + `onOpenChange`, uncontrolled `defaultOpen`, `disabled`, `testID`, `style:LayoutStyle`.
- Axes: `card` (outlined card, a documented no-op on iOS, :154), `reference` (hand-off props-sheet card, :173). No size or tone axis.
- Slots: `title`/`description` or one `trigger` node; children are the panel. A string child renders in the skin's content type (:174).
- State: controlled-or-uncontrolled (:40-43).
- Motion: chevron rotation by `Animated.timing` (:225-227); panel reveal by `LayoutAnimation` natively and plain show/hide on web, skipped under Reduce Motion (:236-238).
- Chevron: web and Android `chevronDown` 0 to 180 degrees, iOS `chevronRight` 0 to 90 (:45-47).
- Sizing: FILL.
- Limits: no status icon slot, no leading icon, no "running" state; header is one pressable.

**Accordion** (`accordion.shared.tsx:129`)
- Props: `items:AccordionItem[]` (`key`, `title`, `description`, `content`, `disabled`, accordion.shared.tsx:115-127), `value`/`defaultValue`/`onValueChange` (`string | string[]`), `multiple`, `card`, `compact`, `activity`, `disabled`, `renderHeader(item, expanded, indicator)`, `testID`, `style:LayoutStyle`.
- Controlled-or-uncontrolled via `value`.
- `activity` look: `accordion.activity.tsx:9-20`. A `Card borderless gapless flush rowShadow clip` per row. Header is `Typography body bold` of `item.title` plus `Icon disclosure expanded decorative chevronDown size={14} muted heavyStroke`. Content sits under a top border. The row renders only `item.title`, so `description` is unused in this look. A string content becomes `Typography small muted`.
- `renderHeader` receives the prepared `indicator` node, which is the only existing hook for a custom header (status icon plus title) without touching the kit.
- Limits: header and indicator only; no status, no per-row body height cap.

**CodeBlock** (`src/molecules/code-block/code-block.shared.tsx`)
- Props (summarised from the interface at :165-270): `code`, `filename`, `language`, `highlightLines`, `startLine`, `collapsedLines` (default 8, :621), `expanded`/`defaultExpanded`/`onExpandedChange`, `tabs:CodeBlockTab[]` (`label`, `code`, `language`, `filename`, :156-164) with `active`/`defaultActive`/`onTabChange`, `prompt`, `onCopy(code, event)`, `testID`, `style:LayoutStyle`.
- Booleans: variant axis `transcript` (bare wrapped output, wins over terminal, numbered, inline), `terminal`, `numbered`, `inline`; density `compact`, `playground`, `snippet`, `guide`; modifiers `copy`, `wrap`, `diff`, `attached`, `headerless`, `unbadged`, `collapsible`.
- Behaviour: long lines scroll horizontally by default, `wrap` soft-wraps (:222-223, ScrollView `horizontal` at :813 and :943). There is no vertical max-height; only `collapsible` + `collapsedLines` folds a long block behind a "Show all" expander (:259-262). Diff: first column is the marker, copy yields the post-change code.
- Highlighting: `tokenize.ts`, 7 grammars `ts`, `jsx`, `json`, `bash`, `css`, `html`, `python` (tokenize.ts:267-275) with aliases (:277-286): js, mjs, cjs, typescript, javascript map to ts; tsx to jsx; sh, shell, zsh, console to bash; scss to css; xml, svg to html; py to python. Anything else is monochrome. Token kinds: text, comment, string, keyword, number, tag, component, attr, fn, var (tokenize.ts:21-31). `tokenize(code, language)` returns per-line spans (:312).
- Clipboard: guarded `expo-clipboard` with `navigator.clipboard.writeText` fallback, write only (code-block.shared.tsx:325-353, `writeClipboard`). Copy confirmation: glyph turns to a check (doc at :183-186).
- Sizing: FILL.
- Limits: no streaming-append mode and no caret; no line-level status; no language outside the 7.

**Badge** (`src/atoms/badge/badge.shared.tsx`)
- Props: `children`, `href`, `accessibilityLabel`, `testID`, `style:LayoutStyle`.
- Booleans (long): intent/tone `default`, `secondary`, `outline`, `dashed`, `destructive`, `contrast`, `success`, `warning`, `error`, `info`, `neutral`, `cyan`, `mint`, `primary`, `inverse`, `soft`, `solid`, `neutralFill`; decoration `status`, `dot`, `signal`, `tick`, `step`, `marker`, `disc`, `band`, `tier`, `keyCorners`, `token`, `reference`, `action`, `count`, `navigationCount`, `notification`; type `mono`, `uppercase`, `truncate`, `foreground`; size `tiny`, `small`, `large`; `start`.
- HUG. `BadgeGroup` (`tight`, `compact`, `snug`, `cozy`) lays out several.
- Hand-off metrics: height 18, 22, 26; dot 6 px (section 5.4). A `status` or tone Badge with `dot` is the existing status pill.

**Chip** (`src/atoms/chip/chip.shared.tsx`)
- Props: `children`, `count`, `icon`, `trailing` (ReactNode), `onPress`, `href`, `hrefAttrs`, `onRemove`, `onSelectedChange`, `value`, `accessibilityLabel`, `testID`, `style`.
- Booleans: `selectable`, `selected`, `defaultSelected`, `disabled`, `steadyPress`, `option`, `token`, `link`, `square`, `small`, `start`; tones `success`, `warning`, `destructive`, `info`, `neutral`; 17 free hues (`red` to `rose`, `gray`); emphasis `secondary`, `primary`, `outline`.
- `ChipGroup` (`chip-group.tsx`): `value`, `defaultValue`, `onChange`, `label`, `description`, `disabled`, `option`.
- HUG. Hand-off: 28 px tall pill, 13 px weight 500 (section 5.4). Suggestion chips and source chips can be built from this with `href`.

### 2.2 Actions and selection

**Button** (`button.shared.tsx`)
- Props: `children`, `iconLeft`, `iconRight`, `onPress`, `href`, `hrefAttrs`, `count`, `haspopup`, hover/focus/blur callbacks, `accessibilityLabel`, `testID`, `style:LayoutStyle`.
- Intent axis: `primary`, `secondary`, `destructive`, `outline`, `ghost`, `link`, `inverse`, `quiet`, `plainLink`, `inlineLink`. Size: `small`, `large`, `icon`, `compactIcon`, `mediumIcon`, `largeIcon`, `wideIcon`. Shape and state: `circle`, `rounded`, `dashed`, `block`, `shrink`, `loading`, `disabled`, `raised`, `selected`, `expanded`, `attention`, `start`, `composerSend`, `steadyPress`.
- Used by chat for the activity line: `plainLink start` with `iconRight` chevron (chat.shared.tsx:420). `composerSend` is the existing send-button look.
- HUG; `block` turns it into FILL.

**ButtonGroup** (`button-group.shared.tsx`)
- Props: `items:ButtonGroupItem[]`, `active`/`defaultActive`/`onSelect(index, item, event)`, `decrementIcon`, `incrementIcon`, `menu:string[]`, `accessibilityLabel`.
- Booleans: `segmented`, `split` (primary action plus overflow `menu`), `stepper`, `spaced`, `attached`, `small`, `large`, `compact`, `rounded`, `iconsOnly`, `block`, `disabled`, `steadyPress`. HUG. The split form is the existing "action plus options" control.

**Dropdown** (`src/atoms/dropdown/dropdown.shared.tsx`)
- Props: `items:DropdownItem[]`, `trigger` (string label), `triggerLabel`, `label`, `title`, `description`, `note` (ReactNode), `anchorRef`, `menuWidth`, `maxHeight`, `open` + `onOpenChange`, `onSelect(item, index, event)`, `children`, `style:StyleProp<ViewStyle>`.
- `DropdownItem` (dropdown.shared.tsx:44-74): `label`, `href`, `value`, `description`, `detail`, `selected`, `sectionBefore`, `keepOpen`, `icon:IconName`, `shortcut`, `destructive`, `disabled`, `separatorBefore`, `submenu`.
- Booleans: `compact`, `alignEnd`, `inline`, `disabled`, `steadyPress`, `open`. Phone presentation becomes a sheet (per CLAUDE.md, overlays become sheets on phones).
- Fits a model or mode picker menu. `selected` gives a checkmark row.

**Select** (`select.shared.tsx`): `value`/`defaultValue`, `options:Array<string|SelectOption>`, `label`, `placeholder`, `onSelect(option)`, `open`/`defaultOpen`/`onOpenChange`, `menuWidth`; booleans `error`, `inline`, `required`, `icon`, `disabled`, `dense`, `eyebrow`, `soft`, `plainOptions`, `combobox`, `small`, `large`. FILL; hugs its value inside a toolbar (CLAUDE.md).

**Listbox** (`listbox.shared.tsx`): `items:ListboxItem[]`, `selected`/`defaultSelected` (`number | number[]`), `onChange`, `onSelect`; booleans `multi`, `bordered`, `small`, `large`, `disabled`. In-flow, FILL. Index-based selection, not id-based.

**Autocomplete** (`autocomplete.shared.tsx`): `query`/`defaultQuery`/`onQueryChange`, `options`, `value`/`defaultValue`/`onValueChange`, `onSelect`, `open`/`defaultOpen`/`onOpenChange`, `label`, `helperText`, `placeholder`; booleans `error`, `required`, `disabled`, `small`, `large`. FILL.

### 2.3 Overlays and feedback

**Popover** (`popover.shared.tsx`): `trigger` is a string label; for another trigger pass `anchorRef`. `title`, `description`, `actionLabel`, `children` (panel body), `panelWidth`, `maxHeight`, `open`/`onOpenChange`. Booleans `compact`, `comfortable`, `anchored`, `alignEnd`, `top`, `bottom`, `inline`. Flips sides on collision (popover.shared.tsx:85-87). Phone presentation is a sheet.

**Tooltip** (`tooltip.shared.tsx`): `label`, `trigger` (string), `children` (an arbitrary element the tip wraps; wins over `iconTrigger` and `textTrigger`, :46-59), `open`/`onOpenChange`. Placement booleans `top`, `bottom`, `left`, `right`. Opens in an overlay without changing layout (:32-35).

**Progress** (`progress.shared.tsx`): `value` 0-100, `segments`, `children` (label), `description`, `status` (ReactNode), `accessibilityLabel`. Booleans `indeterminate`, `showValue`, `warning`, `danger`, `small`, `large`. FILL.

**Spinner** (`spinner.shared.tsx`): `children` (label), `description`, `accessibilityLabel`. Booleans `stacked`, `small`, `large`, `primary`, `muted`, `foreground`. Hand-off sizes 14, 20, 32 (section 5.4).

**Skeleton** (`skeleton.shared.tsx`): booleans `text`, `avatar`, `button`, `card`, `list`, `table`, `small`, `large`, `long`, `short`, `animate`. `animate` is an OPACITY pulse 1 to 0.5 to 1 per 1.2 s on one shared channel (skeleton.shared.tsx:172-178), held still under Reduce Motion (:186-190). The hand-off draws a moving gradient instead (section 5.3, shimmer). This is a known difference.

### 2.4 Identity and surfaces

**Avatar** (`avatar.shared.tsx`): `src`/`uri`, `name`, `initials`, `hue`, `children`, `onPress`, `accessibilityLabel`. Size `tiny`, `small`, `large`; shape `circle`, `rounded`, `ring`; plus many presentation booleans (`logo`, `account`, `row`, `hero`, `glow`, `sheen`, `online`...). **AvatarGroup**: `max`, `total`, density `tight`, `snug`, `loose`, sizes. **AvatarMenu**: `items:DropdownItem[]`, `name`, `email`, `src`, `initials`, `open`/`onOpenChange`, `onSelect`. Hand-off sizes 20, 28, 40, 56.

**Card** (`card.shared.tsx`): `title`, `description`, `eyebrow`, `badge`, `footer`, `icon`, `actions`, `body`, `children`, `onPress`, `href`; booleans for elevation (`raised`, `flat`, `sunken`, `outlined`), density (`compact`, `comfortable`, `dense`, `snug`, `cozy`, `relaxed`, `roomy`, `spacious`), `selected`, `flush`, `gapless`, `borderless`, `clip`, `padded`, `rowShadow`, `tileShadow`, `dimmed`, and many page-specific looks. FILL. Parts: `CardHeader`, `CardContent`, `CardFooter`, `CardMedia`, `CardTitle`, `CardDescription`, `CardSeparator` (manifest.ts:230-242). The Accordion activity row and the Chat question form both use Card.

**Alert** (`alert.shared.tsx`): `title`, `description`, `icon`, `action:{label,onPress}`, `actions`, `onDismiss`, `children`; tone booleans `info`, `success`, `warning`, `destructive`; `announcement`, `dismissible`, `dismissed`/`defaultDismissed`. FILL.

**EmptyState** (`empty-state.shared.tsx`): `icon` (name string or element), `title`, `description`, `actionLabel`, `onAction`; booleans `success`, `bordered`, `elevated`, `compact`. FILL.

### 2.5 Inputs and text

**Textarea** (`textarea.shared.tsx`): `value`, `onChangeText`, `placeholder`, `label`, `rows`, `accessibilityLabel/Hint`, `maxLength`; booleans `embedded` (no pane, transparent fill, :152), `terminal` (monospace prompt, implies embedded, :89), `composer` (15/20 text, 44 px box with one line, pair with `embedded`, :92-96), `dense`, `flush`, `showCount`, `error`, `invalid`, `required`, `readOnly`, `disabled`, `small`, `large`, `eyebrow`, `systemFocus`. Auto-grow: `rows` sets the minimum and the field grows with content (:119-123); no `maxRows` or `maxLines` prop exists (grep of `src/atoms/textarea` found none). Whether growth is capped by the platform is NOT VERIFIED. Hardware-Enter submit helper: `chatSubmitsOnEnter` in `chat.logic.ts`.

**Input** (`input.shared.tsx`): `value`, `onChangeText`, `placeholder`, `label`, `prefix`, `suffix`, `icon:IconName`, `onActionPress`, `shortcut`; booleans `search`, `clearable`, `passwordToggle`, `leadingIcon`, `trailingIcon`, `action`, `soft`, `small`, `large`, `compact`, `error`, `invalid`, `required`, `disabled`, `readOnly`. FILL.

**Kbd** (`kbd.shared.tsx`): `keys` (string or array), `children`; `sequence`, `comfortable`, `small`, `tiny`, `flat`. HUG.

**Divider** (`divider.shared.tsx`): `children` label; `horizontal`, `vertical`, `soft`, `strong`, `inset`.

**Icon** (`icon.shared.tsx`): `size`, `accessibilityLabel`, `testID`, `style`; booleans: one per glyph (section 3), stroke `heavyStroke`, `boldStroke`, `mediumStroke`, `regularStroke` (default stroke 1.75, icon.stroke.ts:13), tone `primary`, `primaryForeground`, `destructive`, `success`, `warning`, `muted` (the `subtle-foreground` ink), `subtle` (the `muted-foreground` ink) (icon.shared.tsx:157-158), `disclosure` + `expanded` (rotating chevron, :60-63), `decorative` (:107), `cell`. Without a tone it inherits the hosting control's ink via `InkProvider`; a raw `color` string also works (:56).

**Image** (`image.shared.tsx`): `source`, `width`, `height`, `radius`, `alt`, `accessibilityLabel`, `style`; fit booleans `contain`, `cover`, `stretch`, `center`, `repeat`, `none`.

**Video** (`video.shared.tsx`): `source`, `poster`, `aspectRatio`, `radius`, `onPlayingChange`, `onEnd`; booleans `contain`, `cover`, `stretch`, `autoplay`, `loop`, `muted`, `controls`. Needs the optional `expo-video` peer (video.shared.tsx:14-31).

**ScrollView atom** (`src/style/scroll-view.tsx:31`): React Native ScrollView with the themed keyboard focus ring; takes the RN `ScrollViewProps` unchanged; ref type is RN's own (:28-29).

**Reveal** (`reveal.shared.tsx`): `children`; `fromBelow`, `fromAbove`, `fromLeft`, `fromRight`, `pronounced`, `brisk`, `deepInView`. Entrance is triggered by scroll position relative to the WINDOW bottom (:59 and header at :20-24), and its comment records that menus and dialogs have no entrance motion of their own (:24-29). That comment predates CLAUDE.md's 2026-10-29 v4 motion decision; treat it as historical. NOT VERIFIED whether Reveal works inside a nested scroller; its window-based trigger suggests it does not, so do not wrap thread rows in it.

**Typography** (`typography.shared.tsx`): roles `display`, `h1` to `h5`, `lead`, `body`, `small`, `caption`, `tiny`, `code`, `mono`, `eyebrow`; weights `regular`, `medium`, `semibold`, `bold`; inks `muted`, `subtle`, `primary`, `destructive`, `success`, `warning`; `tabular`, `underline`, `italic`, `uppercase`; plus ~100 page-specific roles. Props `numberOfLines`, `level`, `href`, `onPress`, `count`, `description`, `actions`. Scale is held by `test/v4-type-scale.test.ts` (per CLAUDE.md).

### 2.6 Structure and lists

**Steps** (`steps.shared.tsx`): `steps:Step[]` (`label`, `description`, `progress` 0-100, :24-33), `current`/`defaultCurrent`/`value`, `onStepPress`, `label`, `stackBreakpoint`; booleans `vertical`, `compact`, `rows`, `segmented`, `progress`, `stacks`. State derives only from `current`: earlier = completed, equal = current, later = upcoming (`stateOf`, :92-95). No error, skipped, running or per-step status exists. Completed marker is a `check` glyph (:198).

**Tabs** (`tabs.shared.tsx`): `tabs:TabItem[]` (string, or `{label, badge, disabled, icon}`, :125-131), `active`/`defaultActive`/`onSelect`; booleans `pills`, `vertical`, `underline`, `block`, `wrap`, `responsive`, `disabled`.

**Feed** (`feeds.shared.tsx`): `items:FeedItem[]`, `onItemPress`, `label`; booleans lead axis `activity`, `trace`, `connector`, `avatar` (:104-107, default connector, :188), density `compact`, `virtualized`. `FeedItem` (:63-99): `id`, `actor`, `action`, `target`, `time`, `content` (ReactNode), `kind`, `color`, `halo`, `avatar`, `icon:IconName`. See section 6.

**StackedList** (`stacked-lists.shared.tsx`): `items:StackedListItem[]` (`name`, `detail`, `meta`, `badge`, tone booleans `success`/`error`/`warning`/`info`/`neutral`, `avatar`, `initials`, `trailing` ReactNode, :75-113), `title`, `action`, `addAction`, `onPressItem`, `onPressItemMenu`, `onReorder`; booleans `rowMenu`, `clickable`, `card`, `flush`, `virtualized`, `reorderable`. `detail` is required.

**MediaObject** (`media-objects.shared.tsx`): `title`, `description`, `meta`, `avatar`, `src`, `icon`, `body`, `action`, `onPress`; `bareIcon`, `center`, `start`, `reversed`, `leading`, `bordered`, `compact`, `truncate`.

**DescriptionList** (`description-lists.shared.tsx`): `items`, `title`, `subtitle`, `onUpdate`, `onCopy`; `inline`, `twoColumn`, `stacked`, `divided`, `ruled`, `compact`, `muted`, `card`.

**DataTable** (`data-table.shared.tsx`): `columns`, `rows:ReactNode[][]` (cells may be nodes), `groups`, sort, selection, page props (`sort`/`defaultSort`/`onSortChange`, `selectedKeys`, `page`, `pageSize`), `emptyMessage`, `footer`, `onRowPress`, edit callbacks, `rowKey`; booleans `striped`, `bordered`, `attached`, `stacks`, `compact`, `comfortable`, `reference`, `bare`, `matrix`, `sortable`, `selectable`, `paginated`, `loading`, `inlineEdit`, `virtualized`. FILL. Markdown tables render through it (markdown.shared.tsx parts).

**Carousel** (`carousel.shared.tsx`): `items:CarouselItem[]`, `index`/`defaultIndex`/`onIndexChange`; `loop`, `showArrows`, `showDots`.

### 2.7 Overlays, shells and misc organisms

| Component | Key props | Notes |
|---|---|---|
| Toast (`toast.shared.tsx`) | `message`, `description`, `action`, `icon`, `onDismiss`; `brief`, `success`, `destructive`, `warning`, `info` | Imperative: `ToastProvider` + `useToast()` returns `{toast, dismiss}`; `ToastOptions` adds `duration` default 4000 ms (:200-214) |
| Dialog (`dialog.shared.tsx`) | `title`, `description`, `trigger`, `confirmLabel`, `cancelLabel`, `onConfirm`, `onCancel`, `footer`, `headerActions`, `icon`, `panelWidth`, `open`/`onOpenChange`; `form`, `workspace`, `compact`, `banded`, `toolbar`, `withBody`, `destructive`, sizes `xs`, `small`, `medium`, `large`, `wide`, `overlay`, `dismissible`, `embedded` | `workspace` mode takes `workspaceHeader`, `workspaceSidebar`: nearest thing to an artifact pane |
| Drawer (`drawer.shared.tsx`) | `header`, `footer`, `width`, `trigger`, `open`/`onOpenChange`, `onClosed`; `navigation`, `terminal`, `plain`, `instant`, `embedded`, `left`, `right`, `bottom`, `top` | |
| ActionSheet (`action-sheet.shared.tsx`) | `title`, `message`, `actions:ActionSheetAction[]`, `cancelLabel`, `trigger`, `open`/`onOpenChange`; `embedded` | |
| Command (`command.shared.tsx`) | `groups:CommandGroup[]`, `query`/`defaultQuery`/`onQueryChange`, `active`/`defaultActive`, `onSelect(item, index)`, `placeholder`, `emptyMessage`, `onKeyPress`; `filtered`, `embedded`, `autoFocus`, `open`/`defaultOpen`, `trigger`, `footer` | Palette; model or command picker candidate |
| Wizard (`wizard.shared.tsx`) | `steps`, `current`, `title`, `description`, `previous`, `actions`, `status`, `panelWidth`, `open`; `scrollBody`, `embedded`, `assistant` | `assistant` lays the body out for an `assistant flush` Chat (wizard.shared.tsx:45-51) |
| FlowEditor (`flow-editor.shared.tsx`) | `nodes`, `edges`, `palette`, `selected`, callbacks `onMoveNode`/`onConnect`/`onAddNode`/`onDelete`; `readOnly`, `freePlacement` | Canvas-style graph; relevant to any workflow or agent graph phase |
| Drag-drop (`drag-drop.shared.tsx`) | `DragDropProvider`; `DropZone` (`id`, `label`, `onDrop`, `horizontal`, `bordered`, `disabled`); `Draggable` (`id`, `data`, `label`, `preview`); `DragHandle` | In-app pointer drag via PanResponder and Animated (:38-57); not file drop (section 4.3) |
| Markdown (`src/organisms/chat/markdown.shared.tsx:9`) | `children` string; `compact`, `terminal`, `accessibilityLabel`, `testID` | Safe grammar: block kinds paragraph, heading, code, quote, list (with `checked`), table, rule (markdown.logic.ts:2-11). HTML, URLs and images stay inert text. Parts injected: Checkbox, DataTable, Divider (:19) |

### 2.8 The Chat family (what AI components extend)

- `ChatMessageData` (chat.shared.tsx:73-105): `id`, `role` (`user | assistant | system`), `content` (markdown), `author`, `provider`, `providerIcon`, `attachments`, `actions` (`{id,label,primary}`), `streaming`, `questions`, `questionAnswers`, `questionIndex`, `questionsSubmitted`, `questionsDisabled`, `error`, `notice`, `activity`.
- `ChatMessageProps` (:107) adds `plain`, `terminal`, `assistant`, `onOpenAttachment`, `onAction(messageId, actionId)` and the question callbacks. `ChatThreadProps` (:124): `messages`, `pending`, `pendingLabel`, `pendingIcon`, `label`, `emptyState`, `flush`. `ChatComposerProps` (:151): `value`, `onChangeText`, `onSend`, `placeholder`, `sendLabel`, `sendDisabled`, `maxLength`, `pending`, `disabled`, `onAttach`, `attachments`, `onRemoveAttachment`, `attaching`, `footer` (ReactNode below the composer), `meta` (model line, `assistant` only), `autoFocus`. `ChatProps` = thread + composer (:190).
- Data is app-owned and controlled. Update `content` under the same `id` while streaming (:72).
- Thread: RN ScrollView (:531) with tail-follow within 48 px of the bottom (`chatAtBottom` in chat.logic.ts; `useChatTailFollow` in chat-scroll.ts:5). `chatThreadRows` folds consecutive `activity` messages (not in `terminal`).
- `createChat(skin, parts)` (:222) takes injected parts `Button`, `Textarea`, `Spinner`, `Chip`, `Radio`, `RadioGroup`, `Checkbox`, `FormSection`, `Switch`, `Card` plus the Markdown parts (ChatParts interface, ~:208-220). iOS and Android entry files are `chat.ios.tsx` and `chat.android.tsx`.
- Streaming and pending indicators: a streaming message renders `Thinking label="Responding…"` below its content (:493); `pending` renders it as its own row (:568). `Thinking` is three 5 px dots, 3 px apart, in a `LoopView` on a 1200 ms linear channel with the opacity track `[0.35, 1, 0.35, 0.35]` at inputs `[0, .25, .5, 1]` and per-dot offsets of `index / 6` (chat.shared.tsx:228-246; dot sizes chat.styles.ts:96-98). Reduce Motion parks the channel at 0.4 (:233). There is NO blinking caret at the end of streamed text, unlike the hand-off (section 5.3).

---

## 3. Icons

### 3.1 How glyphs are defined

- Source of truth: `tools/icongen/icons.ts`. Header (icons.ts:1-6): add the Lucide kebab-case name to a category in `CATEGORIES`, then run `bun run icons:gen` (`package.json:115`).
- Generator: `tools/icongen/generate.ts` reads `icons.ts` plus `node_modules/lucide-static/icon-nodes.json`, converts each icon to the kit's SVG-primitive `Shape` model (path, circle, line, polyline, polygon, rect, ellipse; `icon.glyphs.ts:11-18`) and writes only `src/atoms/icon/icon.glyphs.ts` (generate.ts:203). `icon.glyphs.ts` is `@generated`, 414 glyphs, never hand-edit (icon.glyphs.ts:1-4).
- Skips an icon that is not in Lucide, has a reserved name, is a duplicate, or uses an unsupported element or a `fill` attribute (generate.ts:122-125). It fails loudly if a `REQUIRED_NAMES` glyph would disappear (generate.ts:127, icons.ts:28-44).
- Prop name: camelCase of the Lucide name unless `ALIASES` overrides it (icons.ts:11-20): `triangle-alert` becomes `alertTriangle`, `ellipsis` becomes `moreHorizontal`, `square-check` becomes `checkSquare`, `funnel` becomes `filter`, `house` becomes `home`.
- Usage: one flat boolean per glyph, e.g. `<Icon sparkles />`; first alphabetical match wins if several are passed (icon.shared.tsx:72-73). `IconName` (the key union) feeds `Feed` `icon`, `Dropdown` `icon`, `Tabs` `icon`, `Input` `icon`.
- Stroke 1.75 on a 24 px grid (icon.stroke.ts:13). Gallery list `ICON_NAMES` (icon.shared.tsx:126).
- Test guard: `test/icon-glyphs.test.ts:37` (output equals the curated list in both directions) and `:57` (every glyph resolves, alphabetical precedence).
- Docs and materials: Icon is one entry in `tools/materials/manifest.ts:28`. The icons:gen script does not touch docs or the manifest.

### 3.2 How to add a glyph (cheap, no new capability)

1. Add the Lucide kebab name to a `CATEGORIES` entry in `tools/icongen/icons.ts`.
2. Run `bun run icons:gen`, then run `test/icon-glyphs.test.ts`. A name with an alias goes into `ALIASES`.
3. A changeset is needed because the glyph ships in `@nannier/canvas` (CLAUDE.md "Dogfood the kit").

I confirmed with `node` against `node_modules/lucide-static/icon-nodes.json` that each missing glyph below exists upstream and is built only from the supported primitives, except where marked.

### 3.3 Presence of the glyph concepts

My context kept no explicit list of the ~45 concepts, so this table covers the concepts an AI-chat set needs. Check against `src/atoms/icon/icon.glyphs.ts` (exact key shown).

| Concept | In kit? | Prop name or note |
|---|---|---|
| sparkles, wand, wandSparkles | present | `sparkles`, `wand`, `wandSparkles` |
| bot | present | `bot` |
| brain | **missing** | upstream `brain` exists; add |
| brainCircuit | **missing** | upstream exists |
| cpu, zap, lightbulb | present | |
| listChecks | present | `listChecks` |
| listTodo | **missing** | upstream `list-todo` exists |
| check, circleCheck, circleCheckBig | present | |
| circleX, circleAlert, alertTriangle, shieldAlert | present | `triangle-alert` is aliased to `alertTriangle` |
| circle, circleDot, circleDashed | present | |
| circlePlay | present | |
| circleStop, squareStop | **missing** | upstream `circle-stop`, `square-stop` exist; `octagon`, `square`, `circleX` exist as stand-ins |
| circlePause | **missing** | upstream exists |
| loader, loaderCircle | present | static glyphs; spin by wrapping or by Spinner |
| clock, timer, hourglass, history | present | |
| copy, clipboard, clipboardCheck | present | |
| copyCheck | **missing** | upstream `copy-check` exists |
| thumbsUp, thumbsDown | present | |
| refreshCw, refreshCcw, rotateCcw, rotateCw, repeat | present | |
| share, share2 | present | |
| paperclip | present | |
| image, images, fileImage | present | |
| imagePlus | **missing** | not checked upstream |
| file, fileText, fileCode, fileCheck, fileX, filePlus, fileInput, fileOutput, files, fileSearch | present | |
| fileJson | **missing** | **absent upstream** in this lucide-static version |
| folder, folderOpen | present | |
| terminal, squareTerminal | present | |
| code, codeXml, braces, brackets | present | |
| gitBranch, gitMerge, gitCompare, gitPullRequest, gitCommitHorizontal | present | `gitCommit` missing; use `gitCommitHorizontal` |
| globe, link, link2, unlink, externalLink | present | |
| search | present | |
| bookOpen, notebook, scrollText | present | `bookText` missing |
| quote, textQuote, messageSquareQuote | **missing** | upstream `quote`, `text-quote`, `message-square-quote` exist |
| messageSquare, messageCircle | present | `messageCirclePlus` missing (upstream exists) |
| send, arrowUp, arrowUpRight, arrowDown, arrowRight | present | |
| square (stop stand-in) | present | `square` |
| play, pause, skipBack, skipForward | present | |
| mic, micOff | present | glyph only; no capability (section 4.3) |
| volume, volume1, volume2, volumeX | present | |
| audioLines, audioWaveform, speech | **missing** | upstream `audio-lines`, `speech` exist |
| download, upload | present | |
| eye, eyeOff | present | |
| wrench, hammer, settings, settings2, cog | present | |
| slidersHorizontal, slidersVertical | present | `sliders` missing |
| package, packageOpen, boxes | **missing** | `box` present; upstream `package`, `boxes` exist |
| flaskConical | **missing** | upstream exists |
| bug | present | |
| shieldCheck, lock | present | `key` missing; `keyRound` present |
| database, server, cloud, layers | present | |
| panelRight | present | `panelLeft`, `panelLeftClose`, `panelRightClose` missing |
| maximize, maximize2, minimize, minimize2, expand, shrink | present | |
| chevronDown, chevronRight, chevronUp, chevronLeft, chevronsUpDown | present | `chevronsDown`, `chevronsUp` missing |
| moreHorizontal (alias of `ellipsis`), ellipsisVertical | present | upstream `ellipsis` is the alias source; `circleEllipsis` missing |
| plus, minus, x | present | |
| trash, pencil, pen, bookmark, star, heart | present | |
| user, users | present | |
| atSign | present | `at` is not the key |
| hash, command, keyboard | present | |
| cornerDownRight | present | `cornerDownLeft` missing |
| flag, milestone, route | present | |
| workflow, network | **missing** | upstream exist |
| plug, plugZap | present | `unplug` missing (upstream exists) |
| pin | **missing** | upstream `pin` exists |
| ban | **missing** | upstream exists |
| regex | **missing** | upstream exists |
| mousePointer | **missing** | upstream exists |
| activity, gauge | present | |

Count of missing-but-upstream glyphs worth adding for the AI set: `brain`, `brainCircuit`, `listTodo`, `circleStop`, `squareStop`, `circlePause`, `copyCheck`, `quote`, `textQuote`, `messageSquareQuote`, `audioLines`, `speech`, `package`, `boxes`, `flaskConical`, `workflow`, `network`, `pin`, `ban`, `regex`, `panelLeft`. All are a one-line `icons.ts` change plus `bun run icons:gen`. I did not run the generator to confirm none are skipped for a `fill` attribute; NOT VERIFIED for each one beyond the element-type listing above (only `circle`, `path`, `rect`, `line`, `polyline` appear).

---

## 4. Optional peers and missing capabilities

### 4.1 The guarded-require pattern

Every optional native or heavy module is loaded with a literal `require` placed DIRECTLY in a `try`, with no intervening `if`, because an intervening `if` makes Metro treat it as a required dependency (comment repeated at `code-block.shared.tsx:331-334`, `qrcode.shared.tsx:16-17`, pointing at `src/style/glass-surface/material-runtime.ts`).

Canonical form (`src/atoms/qrcode/qrcode.shared.tsx:13-22`):
```
declare const require: (id: string) => unknown;
let RNQRCode: typeof RNQRCodeType | undefined;
try { const mod = require("react-native-qrcode-svg") as ...; RNQRCode = ...; } catch { RNQRCode = undefined; }
```
When the module is absent, QRCode renders its labelled frame at the same footprint and warns once in dev (qrcode.shared.tsx:147-156, `isDevMode` at :28-37).

All guarded-require sites found: `src/molecules/code-block/code-block.shared.tsx:328-338` (expo-clipboard), `src/atoms/video/video.shared.tsx:14-31` (expo-video), `src/atoms/qrcode/qrcode.shared.tsx:13-22`, `src/style/safe-area.tsx:25-45`, `src/style/glass-surface/material-runtime.ts:25-40`, `material-runtime.ios.ts`, `material-runtime.android.ts`, `liquid-glass.ios.ts`, `capture-runtime.ts`.

Declared peers: `package.json:141-152` lists `expo-blur`, `expo-clipboard`, `expo-glass-effect`, `expo-modules-core`, `expo-video`, `react`, `react-native`, `react-native-qrcode-svg`, `react-native-safe-area-context`, `react-native-svg`; `peerDependenciesMeta` (:153-176) marks all but react, react-native and react-native-svg optional. Any new optional peer must be added to both blocks plus devDependencies if tests load it.

Native code of our own goes in `android/` (and a future `ios/`) with `expo-module.config.json` (Android blur module only today), per CLAUDE.md "One package".

### 4.2 Clipboard

- Write-only support exists inside CodeBlock: `writeClipboard(text)` tries `ExpoClipboard.setStringAsync`, then `navigator.clipboard.writeText`, and returns whether either handled it (`code-block.shared.tsx:344-353`). It is a module-private function, not exported.
- `expo-clipboard` is NOT installed at the repo root `node_modules` (checked); it is installed in `docs/node_modules` and declared at `docs/package.json:11` (`~57.0.2`). It is an optional peer in the kit (`package.json:143, 157`).
- No clipboard read, paste handling, or image paste exists anywhere in `src` (grep). A paste-an-image composer needs new capability.
- A reusable copy control for message actions (copy reply) would need the helper lifted out of CodeBlock into a shared module. NOT VERIFIED whether that is wanted; the chat phases should decide.

### 4.3 Capabilities that do not exist

Checked by grepping `src/` and `docs/src/` for `expo-haptics|expo-speech|expo-audio|expo-av|expo-document-picker|expo-image-picker|react-native-webview|SpeechRecognition|webkitSpeech|getUserMedia|MediaRecorder|dataTransfer|DataTransfer|onDragOver|Vibration`, and by looking for those packages in the root, `docs/` and `smoke/` `node_modules`. The only hit was the docs word "Haptics" as a Switch label (docs/src/sections/controls.tsx:178). Only `expo-clipboard` (docs only) and `expo-file-system` (all three) from the lookup were present.

| Capability | Status | Consequence |
|---|---|---|
| Microphone capture, speech to text | none | SpeechInput, Transcription, MicSelector need a new optional peer or native module |
| Text to speech | none | same |
| Audio playback | none (`expo-video` only, video.shared.tsx) | NOT VERIFIED whether expo-video plays audio-only sources |
| Web view / iframe | none | WebPreview needs `react-native-webview` as an optional peer; the web needs a non-DOM answer (CLAUDE.md bans raw DOM) |
| Document and image picking | none | `ChatComposerProps.onAttach` is a bare callback; the app owns picking and uploading (chat.shared.tsx:26 comment, chat.md "Attachments") |
| Haptics | none | no `expo-haptics`; the kit does not vibrate |
| File drag and drop (OS to app) | none | The drag-drop organism is pointer-based (PanResponder, Animated; drag-drop.shared.tsx:38-57), not OS file transfer |
| Clipboard read/paste | none | section 4.2 |
| Sharing sheet | none | `expo-sharing` not present; `share`/`share2` glyphs only |

Per CLAUDE.md, each new native piece is an optional peer behind a guarded require and a complete fallback, or our own code in `android/` and `ios/`. No component may depend on a capability the app cannot supply: keep the app-owned callback pattern Chat already uses.

### 4.4 Motion primitives available in the kit

- The kit's `src/` does NOT import `react-native-reanimated` (grep of `src` found no hit); Reanimated is a dependency of `docs/` only (docs/package.json:26). CLAUDE.md names "Reanimated/LoopView", but for a kit component use the kit's own primitives: `LoopView` + `createLoopChannel` (`src/style/loop.tsx:98, 210, 432`) for loops, RN `Animated` with `supportsNativeDriver` for one-shot transitions (`src/style/motion.ts:54`), `useReducedMotion` (motion.ts:183).
- `createLoopChannel({ period, shape?, samples? })` (loop.tsx:36-47); `channel.play(phase?)`, `park(phase)`, `stop()` (:62-72). Play from effects, never during render (loop.tsx header, :31-34). Shapes: `thereAndBack(easing)` (motion.ts:64), `keyframes(points)` (:72).
- `LoopView` animates only `opacity` and the transforms `translateX`, `translateY`, `rotate`, `scale`, each as a `LoopTrack {channel, inputRange, outputRange, offset}` (loop.tsx:159-165, 210-222). Every animated transform on one view must share one channel and offset (:215-216). So a hand-off `pulse` (animated box-shadow) or `shimmer` (animated background-position) cannot be a LoopView property; they need an opacity or scale stand-in, or an SVG, and the difference must be recorded. On the web `LoopView` compiles to CSS keyframes (loop.tsx header).

---

## 5. v4 hand-off vocabulary

Authority: `tools/v4/handoff` (`README.md`); the visual reference is `Canvas v4.0.0 Component.dc.html` and its imports (CLAUDE.md "Visual authority").

### 5.1 Custom properties to Canvas tokens

Hand-off values at `Canvas v4.0.0 Component.dc.html:51-82` (dark default, light overrides at :64-82). Canvas side: `src/style/tokens.ts` (`NEUTRALS` :305, `ACCENT` :271, `SERIES` :280, `colorsFor` :418, `paletteHue` :264, `ColorTokens` :12) and the generated CSS mirror `styles/tokens/colors.css`.

| Hand-off var | Dark value (Component.dc.html) | Canvas token (`ColorTokens` key = CSS var) | Where |
|---|---|---|---|
| `--hue` | 285 | palette hue; violet 285, cyan 205, mint 165, rose 20, amber 75 | tokens.ts:264; colors.css `--hue` |
| `--bg` | #0a0a0f | `background` | tokens.ts:307 |
| `--bg2` | #0e0e15 | `surface-sunken`, `field-fill` | tokens.ts:308, 334 |
| `--sf` | #12121a | `card` | tokens.ts:310 |
| `--sf2` | #171720 | `popover` | tokens.ts:312 |
| `--sf3` | #1e1e29 | `secondary`, `muted`, `accent` | tokens.ts:314, 316, 319 |
| `--sf4` | #282836 | `surface-raised` | tokens.ts:321 |
| `--ln` | rgba(255,255,255,.08) | `border` | tokens.ts:331 |
| `--ln2` | rgba(255,255,255,.16) | `field-border`, `input` | tokens.ts:332-333 |
| `--hl` | rgba(255,255,255,.1) | `highlight`, `shade-inset` | tokens.ts:336, 342 |
| `--tx` | #f4f4f8 | `foreground` | tokens.ts:309 |
| `--tx2` | #a4a4b6 | `muted-foreground` | tokens.ts:317 |
| `--tx3` | #7f7f93 | `subtle-foreground` | tokens.ts:318 |
| `--ion` | oklch(.74 .17 hue) | `primary` (also `action`, `chart-1`) | colorsFor tokens.ts:418+; colors.css `--primary` |
| `--ion-fg` | #0a0a0f | `primary-foreground` | `ACCENT.dark.ink` tokens.ts:272 |
| `--ion-tx` | oklch(.8 .14 hue) | `primary-text`, `info` | colors.css `--primary-text`, `--info` |
| `--ion-soft` | ion at .16 | `primary-soft`, `info-soft` | |
| `--ion-glow` | ion at .5 | `glow` | |
| `--ion-ring` | ion at .35 | `ring` | |
| `--cyan` | oklch(.82 .13 205) | `featured-middle`, `chart-2` | colors.css |
| `--mint` | oklch(.85 .15 165) | `featured-end`, `chart-3` | |
| `--c1` to `--c8` | ion, cyan, mint, then fixed hues 75, 20, 255, 330, 125 | `chart-1` to `chart-8` | `SERIES` tokens.ts:280 |
| `--ok`, `--ok-fg`, `--ok-soft` | #3ddc97, #04291a, .14 wash | `success`, `success-foreground`, `success-soft` | tokens.ts:325-327 |
| `--warn` ... | #f6b84c, #2a1800 | `warning`, `warning-foreground`, `warning-soft` | tokens.ts:328-330 |
| `--bad` ... | #ff6b7a, #2b0009 | `destructive`, `destructive-foreground`, `destructive-soft` | tokens.ts:322-324 |
| `--gl` | rgba(18,18,26,.62) | `glass-tint` (functional layer); content .8, control .72, dense .92 | tokens.ts:208-240 |
| `--bf` | blur(20px) saturate(1.6) | web frost constant (`WEB_FROST`, `glass-surface/web-frost.ts`; per CLAUDE.md) | |
| `--scrim` | rgba(5,5,10,.55) | `scrim` | tokens.ts:337 |
| `--sh-sm/md/lg` | inset hl + drop shadows | `--shadow-sm/md/lg` built from `shade`, `shade-md`, `shade-lg`, `shade-ring`, `shade-inset` | styles/tokens/shadows.css:8-14 |
| `--fd`, `--ft`, `--fm` | Bricolage Grotesque, Instrument Sans, JetBrains Mono | `--font-display`, `--font-sans`, `--font-mono` | styles/tokens/typography.css:8-10; fonts.ts:62-63 |
| `--aur`, `--grain-o` | .55, .07 | page grain and aurora; docs shell only | not a component token |

Other Canvas-only tokens a status component can read: `inverse`, `inverse-foreground`, `destructive-text`, `success-text`, `warning-text`, `hover`, `shade*`. NOT VERIFIED: light-scheme values of every row; the table above gives the dark values and the key names, which are scheme-independent.

Radii (hand-off `K.PF` web row) are `shape.web`: control 10, field 10, card 16, dialog 20, menu 16, sheet 22, checkbox 5, pill 9999, tile 12 (tokens.ts:873; `shape` is declared at :869). The iOS and Android rows follow it. CSS mirror: `styles/tokens/radius.css:8-20`. Spacing steps `styles/tokens/spacing.css:5-9`. Type roles `styles/tokens/typography.css:41-46`: display 56/56, h1 44/47, h2 34/38, h3 26/30, h4 21/26, h5 17/23.

### 5.2 Durations and curves in the token files

`styles/tokens/motion.css:7-16`: `--duration-fast` 120 ms, `--duration-base` 180 ms, `--duration-slow` 280 ms, `--ease-standard` cubic-bezier(.2,0,0,1), `--ease-out` (0,0,.2,1), `--ease-in-out` (.4,0,.2,1), `--press-opacity` .9. The hand-off's own entrance curve is cubic-bezier(.2,.8,.2,1) (section 5.3).

### 5.3 Every keyframe

Defined in `Canvas v4.0.0 Component.dc.html:85-92`, repeated per page: `Controls.dc.html:67-75`, `Templates.dc.html:33-36` (the same names; Templates has a smaller set), `Charts.dc.html:67-75`, `Data.dc.html:67-75`, `Inputs.dc.html:67-75`.

| Keyframe | Definition | Duration and easing in use | Where used (file:line) |
|---|---|---|---|
| `spin` | `to{rotate(360deg)}` | .8 s linear infinite (Spinner, button loader); .9 s `steps(8)` (iOS-style loader); 1.1 s linear | cv-kit.js:44; cv-kit-overlays.js:62; Controls.dc.html:135; Templates.dc.html:124; cv-kit-platform.js:138-139 |
| `shimmer` | background-position 200% to -200% | 1.4 s linear infinite; Skeleton can disable via `--skA:none` | cv-kit-overlays.js:63; cv-kit-data.js:21; cv-kit-code3.js:39 |
| `rise` | opacity 0 to 1, translateY 16px (Templates 12px) to none | .3 s, .35 s (both), .4 s, .45 s, mostly cubic-bezier(.2,.8,.2,1), `both` | Templates.dc.html:106, 111, 123, 153, 165, 176 (chat bubble: `.35s both`), 271; Controls.dc.html:298; cv-kit-code5.js:31 |
| `blink` | `50%{opacity:0}` | 1 s `step-end` infinite | cv-kit-code3.js:131 and cv-kit-data.js:62 (streaming caret, 7 x 14 px accent block, 2 or 3 px left margin); cv-kit-inputs.js:18; cv-kit-platform.js:98 |
| `indet` | translateX -110% to 260% | 1.4 s cubic-bezier(.6,0,.4,1) infinite (Progress, 38% wide fill); 1.6 s on platform rows | cv-kit-overlays.js:59; cv-kit-platform.js:150 |
| `pulse` | box-shadow ring 0 to 10px, fades out | 2.4 s infinite (the "current" marker in a timeline) | Templates.dc.html:207 |
| `dots` | Controls/Charts/Data: opacity .25 / 1 plus translateY 0 / -2px at 0, 40, 80, 100% keyframes; Templates: opacity only | 1.2 s infinite, per-dot delay `i * .15s` (chat pending, three 5 px dots, 3 px apart, `--tx3`) | cv-kit-code3.js:134; Templates.dc.html:176 (delays 0, .15 s, .3 s) |
| `cvRev` | opacity 0 to 1, translate(var(--rx,0), var(--ry,16px)) to none | `.7s` (or `.35s` when `brisk`) cubic-bezier(.2,.8,.2,1), delay `.25s` when `deepInView`, `both` | cv-kit-code.js:38; cv-kit-controls.js:27 |
| `cvRevLoop` | 0% hidden, 25%-100% visible | the reveal looped for the hero (rewrite of `cvRev`) | cv-kit-code7.js:44 |
| `drift` | translate(0) scale(1) to translate(8%,12%) scale(1.15) | aurora backdrop orbs, docs shell and hero | Controls.dc.html:67 |
| `springy` | translateX 0 to 140px and back | the "spring" sample on the Motion page | Controls.dc.html:71 |

Comparison with the kit today: the kit's chat dots use 1200 ms with offsets of `index / 6` of the period = 200 ms (chat.shared.tsx:241) against the hand-off's 150 ms delays (cv-kit-code3.js:134), and the kit has no `translateY` on the dots and no streaming caret. Record both as differences, not as decisions, in the phase that touches `Thinking`.

### 5.4 Typical metrics (read from the hand-off renderers)

| Element | Metric | Source |
|---|---|---|
| Badge | height 18 / 22 / 26 (small / default / large), padding 0 6 or 8, gap 6, radius 999, font 500 11 or 12, status dot 6 px circle `currentColor`, uppercase tracking .06em | cv-kit-controls.js:93 |
| Chip | height 28, padding 0 12 (6 trailing), gap 6, radius 999, font 500 13; count 500 11 mono; trailing control 18 px disc | cv-kit-controls.js:82-85 |
| Avatar | 20 / 28 / 40 / 56, initials 38% of size, tint `oklch(.72 .14 hue / .22)` | cv-kit-controls.js:86-89 |
| Progress track | 4 / 6 / 10 px, radius 999, track `--sf4`, fill glow `color-mix(... 60%)` 12px | cv-kit-overlays.js:57-60 |
| Spinner | 14 / 20 / 32, border `max(2, size/8)`, track at 22% of the ink, gap 10 | cv-kit-overlays.js:61-62 |
| Skeleton | line height 8 / 10 / 14, gradient `sf3 > sf4 > sf3`, size 200% | cv-kit-overlays.js:63-66 |
| Tooltip | radius 8, padding 6 10, font 500 12, bubble `--tx` on `--bg`, 8 px diamond arrow | cv-kit-overlays.js:34-38 |
| Popover | width 280 (220 compact), padding 16 (12), radius 16, arrow 12 px diamond | cv-kit-overlays.js:31-33 |
| Dropdown row | height 36 (30 compact), padding 0 10, radius 8, font 14, gap 10; section label 11 mono uppercase .08em | cv-kit-overlays.js:39-42 |
| Alert | padding 14 16, radius 14, icon 18, gap 12, border `color-mix(tone 30%)` | cv-kit-overlays.js:52-54 |
| Empty state | padding 40 24 (24 compact), radius 18, icon tile 52 (40), radius 16, title display 19 (16) | cv-kit-overlays.js:55-56 |
| Card | padding 14 / 20 / 28 (compact / default / comfortable), shadow sm resting, lg hover or raised | cv-kit-data.js:8-12 |
| Accordion row | padding 14 0, font 500 14, chevron 16 in `--tx3`, rotates 180 deg `transition .3s`, divider `border-top 1px --ln`, panel font 400 14/1.55 `--tx2`, padding 0 0 14 | cv-kit-data.js:39-40 |
| Collapsible | trigger padding 12 0, font 500 14, chevronRight 16 rotating 90, description 12 `--tx3`, content indent 24 | cv-kit-data.js:41-43 |
| Stacked list row | padding 12 4, avatar 36, name 500 14, detail 400 12 `--tx3`, border-top 1px `--ln` | cv-kit-data.js:23-24 |
| Feed row | grid `32px 1fr auto`, gap 12, node 32 (trace dot 10 with 10 top margin), line 1 px (2 px connector) `--ln2` min 18 (10 compact), text 400 14/1.4 `--tx2` with the actor 500 `--tx`, target mono 13, time mono 12 `--tx3` | cv-kit-data.js:31-33 |
| Steps | marker 28 circle, mono 600 12, done = filled `--ion` with check 13, current = 2 px `--ion` ring plus 4 px `--ion-soft` halo, upcoming = 1.5 px `--ln2`; progress variant bar 6 px | cv-kit-inputs.js:79-82 |
| Chat bubble | max-width 82%, padding 10 14, font 400 14/1.5, message gap 10, thread padding 16, `rise .35s both` | Templates.dc.html:176 |
| Status dots | Badge 6, Feed trace 10, chat pending 5 (gap 3), streaming caret 7 x 14 | rows above |
| Hairlines | 1 px `--ln` (rgba .08) for dividers and card borders; `--ln2` (.16) for field borders and connectors; the kit's activity body rule is 2 px (chat.styles.ts:91) | |
| Code | default 13 / 1.7, card-snippet 12 / 1.65, playground header 40 px | code-block.shared.tsx doc comments at :190-210 |

### 5.5 `K.def` lines

All inside `tools/v4/handoff/`. `k:` is the prop string, `an:` the anatomy part list, `kb:` the keyboard model.

| Component | File:line | Props (`k`) and anatomy (`an`) |
|---|---|---|
| accordion | cv-kit-data.js:39 | `multiple?`, `card?`, `disabled?`; states hover/focus; an Item, Header, Chevron, Panel; kb disclosure; fill |
| collapsible | cv-kit-data.js:41 | `title`, `description`, `open?`, `card?`, `disabled?`; an Trigger, Chevron, Content; kb disclosure; fill |
| code-block | cv-kit-data.js:44 | `@Variant:-|terminal|numbered|inline`, `filename`, `copy?`, `diff?`, `compact?`, `wrap?`; an Frame, Filename, Code, Copy button, Line numbers; fill |
| badge | cv-kit-controls.js:90 | `children`, `@Tone:-|secondary|outline|destructive`, `@Status:-|success|warning|error|info|neutral`, `dot?`, `mono?`, `small?`, `uppercase?`; an Container, Status dot, Label |
| chip | cv-kit-controls.js:82 | `children`, `@Color`, `@Emphasis`, `icon`, `count`, `trailing`, `selectable?`, `selected?`, `disabled?`; states hover/focus/selected/disabled; an Container, Leading icon, Label, Count, Trailing control; kb button |
| progress | cv-kit-overlays.js:57 | `value#0..100`, `showValue?`, `indeterminate?`, `segments#0..8`, `@Tone`, `@Size`, `children`; an Label, Track, Fill, Value |
| steps | cv-kit-inputs.js:79 | `current#0..3`, `@Layout:-|vertical|progress`; an Step, Marker, Connector, Label; fill |
| feeds | cv-kit-data.js:31 | `@Lead:activity|avatar|trace|connector`, `compact?`; an Feed, Lead, Connector, Event, Timestamp; fill |
| stacked-lists | cv-kit-data.js:23 | `@Variant:-|clickable|card`, `flush?`, `title`; an List, Header, Row, Leading avatar, Trailing; kb link; fill |
| tooltip | cv-kit-overlays.js:34 | `label`, `@Placement`, `iconTrigger?`, `open?`; an Trigger, Bubble, Arrow; kb tooltip |
| popover | cv-kit-overlays.js:31 | `title`, `description`, `@Side:bottom|top`, `compact?`, `actionLabel`; an Trigger, Panel, Arrow, Title, Description, Action; kb dialog |
| dropdown | cv-kit-overlays.js:39 | `triggerLabel`, `open?`, `compact?`, `alignEnd?`, `disabled?`; an Trigger, Menu, Section label, Item, Shortcut, Destructive item; kb menu |
| alert | cv-kit-overlays.js:52 | `title`, `description`, `@Tone:info|-|success|warning|destructive`, `dismissible?`, `actions?`; an Container, Icon, Title, Description, Dismiss, Actions; fill |
| skeleton | cv-kit-overlays.js:64 | `@Shape:text|avatar|button|card|list|table`, `@Size`, `@Length`, `animate?`; an Placeholder block; fill |
| spinner | cv-kit-overlays.js:61 | `@Size`, `@Tone:primary|muted|foreground`, `children`, `description`, `stacked?`; an Ring, Label |
| avatar | cv-kit-controls.js:86 | `@Size`, `@Shape:circle|rounded|ring`, `uri`, `initials`, `hue#0..360`, `glow?`; an Frame, Image or initials, Ring |
| card | cv-kit-data.js:8 | `@Elevation`, `@Mode:featured|promo|artwork|stacked`, `eyebrow`, `title`, `description`, `badge`, `footer`, `@Density`, `selected?`; an Surface, Eyebrow, Title, Description, Badge, Footer; kb button |
| empty-state | cv-kit-overlays.js:55 | `title`, `description`, `actionLabel`, `bordered?`, `elevated?`, `compact?`, `success?`; an Container, Icon, Title, Description, Action; kb button; fill |

Also useful: `chat` at cv-kit-data.js:60 (`plain?`, `streaming?`; an Thread, Assistant message, User message, Avatar, Composer), `input` cv-kit-inputs.js:13, `textarea` cv-kit-inputs.js:22, `tabs` cv-kit-inputs.js:54, `button` cv-kit-controls.js:53. The Chat renderer is at `cv-kit-code3.js:130-136` (the `msgH`, `thread`, `composer` and `pend` helpers, with the blinking caret in `msgH`). Tone map `K.T` (ok, warn, bad, info, mute, each a soft wash plus an ink) is at `cv-kit.js:17`.

The platform rows (`K.PF`) and platform-specific renderers live in `cv-kit.js` and `cv-kit-platform.js`; I did not enumerate them. Anything that differs by platform should be measured from there (CLAUDE.md design language item 3 to 4).

---

## 6. Existing status-line, disclosure and timeline vocabulary

None of these draws a per-item running, done or error state. That is the gap the AI components (Reasoning, Tool, Task, ChainOfThought, Plan, Queue, Checkpoint) fill.

| Part | Status icon | Title and description | Expandable body | State owner |
|---|---|---|---|---|
| Chat `activity` row (`ActivityRow`, chat.shared.tsx:415-432) | none. A trailing 12 px chevron (`chevronRight`, `chevronDown` when open) | One line: `author` then `notice`, joined by " · ", 13/18 in `subtle-foreground` (chat.styles.ts:88). The line is a `Button plainLink start`. With no `content` the button is `disabled` and the chevron hidden | Markdown `content` in `Details compact` behind a 2 px start rule `border`, `paddingStart` 12, `marginStart` 8 (chat.styles.ts:91) | local `useState`, uncontrolled only; `aria-expanded` set |
| Chat activity group (`ActivityGroup`, :434-447) | none | Summaries of every item joined with ", " on one line (`numberOfLines={1}`); label "N steps: ..." | Nested `ActivityRow`s | local `useState` |
| Chat `Thinking` (:228-246) | three pulsing dots, optional `icon` ReactNode (the app's provider mark) before them | `label` 13/18 in `muted-foreground`; `accessibilityRole="progressbar"`, `busy` | none | channel started in an effect |
| Chat message `error`, `notice` | error ink plus an explicit error label (`error` flag, chat.shared.tsx:100) | `notice` is a muted supplementary line | none | data |
| Accordion `activity` (accordion.activity.tsx:9-20) | none | `item.title` only, `Typography body bold`, then a 14 px disclosure chevron; `description` unused | `item.content`, string or node, under a top border | Accordion's `value` (controlled or not) |
| Collapsible | none by default; `trigger` takes any ReactNode | `title` plus `description` (a muted second line) | children | `open`/`defaultOpen` |
| Feed `activity`/`trace`/`connector` (feeds.shared.tsx:104-107, 280-316) | Connector lead: a 28 px `secondary` disc carrying `item.icon` as a 16 px muted glyph (:175-181, :287-288), or initials, or a 10 px dot for an actor-less event (feeds.styles.ts:18-19, 56-59). Trace lead: a 10 px marker with optional `color` and `halo` per item (:80-83). Avatar lead: photo or initials | `actor` bold, `action` muted, `target`, `time` (muted, small), or free `content` | none | data; `onItemPress(index)` only |
| Steps (steps.shared.tsx) | 28 px marker: a `check` when completed, the number otherwise; ring when current | `label` plus optional `description` (vertical `rows` layout shows it as a status line inked by state, success ink once done, accent text on current; :48-54 doc) | none | `current` only |
| StackedList | none | `name` (bold) over `detail` (muted) | none | data |
| Badge `status` + `dot` | 6 px dot in the tone ink | `children` | none | n/a |
| Alert | tone glyph (`circleCheck`, `circleAlert`, `circleX`, `info` in the hand-off, cv-kit-overlays.js:53) | `title`, `description` | none | `dismissed` |
| Progress, Spinner | bar or ring | `children` label, `description`, `status` slot (Progress) | none | `value` |

Observations for the phases:

1. A status line needs a leading status node that does not exist yet. The closest reusable pieces are the Feed connector node (28 px disc with a muted glyph), the Steps marker (check or number) and Badge `dot`. No component takes a `pending | running | done | error` state.
2. `Accordion renderHeader(item, expanded, indicator)` and `Collapsible trigger` accept custom header nodes, so a first version of Tool or Reasoning can be a recomposition without kit changes. `description` on an Accordion activity row is silently ignored (accordion.activity.tsx:16-17).
3. The Chat activity row is the only expandable line with no card, and its disclosure state is not controllable from the app.
4. Streaming content text has no end-of-text caret, and the Thinking dots are separate from the text.
5. Rows inside a Chat thread are not wrapped in Reveal; the entrance in the hand-off (`rise .35s both`, Templates.dc.html:176) is NOT VERIFIED as implemented anywhere in chat.

---

## 7. Registry touchpoints for a new component

From the scripts and docs, not from running them (NOT VERIFIED for exact order):

| Touchpoint | Evidence | What to do |
|---|---|---|
| Component folder | `src/atoms|molecules|organisms/<dir>/` with `<name>.shared.tsx`, `<name>.styles.ts`, `<name>.tsx` (web), `<name>.ios.tsx`, `<name>.android.tsx`, `<name>.md` (e.g. `src/atoms/badge/`) | Follow `createX(skin, parts)` (qrcode.shared.tsx:101; chat.shared.tsx:222) |
| Tier index | `src/<tier>/index.ts` | add `export * from "./<dir>/<name>.js";` |
| Public API gate | `tools/api/manifest.ts`, `bun run check:api` (package.json:91) | add each exported name (and its `Props` type) with `kind` and `docs: "components/<slug>"` |
| Material coverage | `tools/materials/manifest.ts:28` (entry shape: `name`, `tier`, `family`, `docsRoute`, `roles`, `target`, `unpaintedVariants`, `verification`), `bun run check:materials` (:90) | add an entry stating the role |
| Docs | `<name>.md` read by `bun run docs:gen` (:113); examples under `docs/src/core/examples/<tier>/<name>/` (the switch example folder shows the pattern); `check:docs-components` (:104) | author the page; use kit components only |
| Agent docs | `bun run agent-docs:gen` (:132) | regenerate after docs |
| Skins registry | `check:skins` (CLAUDE.md item 6; `tools/skins/divergence.ts`) | NOT VERIFIED: file location of the registry |
| Tests | `test/design-rules-shells.test.ts` (no platform import in a shell), `design-rules-source.test.ts`, `design-rules-skins.test.ts`, `design-rules-tokens.test.ts`, `public-api.test.ts`, `skins-smoke.test.tsx` | run only the touched ones; no full suite in this research task |
| Changeset | `.changeset/` (README.md) | one per new or changed export; never for another package (CLAUDE.md "One package") |
| Tuning evidence | `tools/native/liquid-motion.md`, `.tuning-harness.json` (CLAUDE.md "Motion") | any judged-by-eye effect needs a log row before push |
| Commit message | CLAUDE.md "Commit attribution" | repository's configured author; no AI trailers |

---

## 8. Uncertainties and open questions

1. The brief asked for ~45 listed glyph concepts, and the list did not survive my context. Section 3.3 covers the AI-chat concepts instead. The phase author should compare it with their own list and add anything missing.
2. Which missing glyphs `icons:gen` would skip for `fill` attributes is not verified; I did not run the generator.
3. I did not open every platform skin. Where a component looks different per platform (Collapsible chevron, Select, Dropdown, Steps) the card describes the web and shared shell only.
4. Textarea auto-grow limits: no max-rows prop exists; platform behaviour of unbounded growth is unverified.
5. Whether Reveal works inside a nested scroller is unverified (window-based trigger).
6. Whether the hand-off `rise` entrance, the streaming caret and 150 ms dot delays are intended for the kit's Chat is a decision for the phases (CLAUDE.md "Visual authority" says the reference wins, but the kit's Chat has its own recorded look, `chat.styles.ts:87` and chat.md).
7. `check:skins`' registry location and the exact `docs:gen` inputs were not opened.
8. Light-scheme values in the token table are not individually verified.
9. `LoopView` cannot animate box-shadow or background-position (loop.tsx:210-222), so `pulse` and `shimmer` need a recorded stand-in or an SVG approach.
10. `expo-clipboard` is absent from the root `node_modules`, so any test that loads it at the root will take the `navigator.clipboard` path or none.
