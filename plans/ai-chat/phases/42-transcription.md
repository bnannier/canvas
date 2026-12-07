# Phase 42: Transcription → `Transcription`

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/transcription |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/transcription.md` |
| Kind | New kit component |
| Canvas exports | `Transcription`, types `TranscriptionProps`, `TranscriptionSegment`. Kit-internal, not public: `src/molecules/transcription/transcription.logic.ts` (`keptSegments`, `segmentPhase`, `currentSegment`, `tabStopSegment`, `lineTops`, `scrollTargetFor`) |
| Tier and directory | molecule, `src/molecules/transcription/` |
| Docs page | `components/transcription`, new |
| Depends on | none |
| Unblocks | 43 (it adds the "With a player" variant to this page and re-times this phase's `VOICE_SEGMENTS`) |
| Size | M: one shell with an inline paragraph of pressable runs, roving focus, a keep-in-view rule with two measurement paths, a pure logic file, the docs page, and the first showcase card of the voice family |
| New capability needed | none: the component plays nothing and reads time from the app |

## 1. What the shadcn component does

**When to use it.** Use `Transcription` to show what was said in a recording, timed segment by segment, beside something that plays it. Use `AudioPlayer` (phase 43) for the controls that play the recording; the two meet only through a time value the app holds. Use plain `Typography` for a transcript with no timings (some speech models return text and no segments).

Transcription is a transcript that follows playback. The segment being spoken takes the primary ink, segments already heard turn muted, and segments still to come are fainter. When the app passes a seek handler, picking a segment asks the app to move its player to that segment's start. It plays nothing itself; it consumes the segments a transcription model returns.

Parts:

- **Root.** One box holding the transcript. Without children it renders one segment per item with non-blank text. It scrolls its own box, and only its own box, to keep the current segment in view.
- **Segment.** One timed run of text, rendered inline so a sentence wraps across lines. It is a pressable run (button role on shadcn.io) when the app can seek, plain text when it cannot.

States:

- Past (the segment ended at or before the time): muted ink.
- Current (the time is inside the segment): primary ink, marked current for assistive technology.
- Upcoming (the segment starts after the time): fainter ink.
- Gap between segments: nothing is current.
- Seekable (the app passed `onSeek`): each segment is a pressable run with hover feedback and one tab stop for the whole transcript. Read only: plain text that takes no focus.
- Blank segments are skipped. An empty segment list renders nothing; the app shows the model's plain text instead.

Behaviour rules, with the owner of each state:

- A segment is current from its start until its end, compared with the current time. The app owns the time (`currentTime`); for a static transcript the component holds `defaultCurrentTime`.
- Pressing a segment, or Enter or Space on the focused one, calls `onSeek(startSecond)`. The app moves its player; the component changes nothing itself.
- The transcript is one tab stop: the current segment, or else the last segment that has started. Left and Right move between segments in reading order (reversed in right-to-left layouts); Home and End jump to the first and last.
- When the current segment changes and sits outside the transcript's box, the box scrolls so the segment sits about a third of the way down, smoothly unless Reduce Motion is on. Only the transcript's own box scrolls, never the page, and only when the box overflows.
- Nothing is announced as playback moves, so a screen reader does not talk over the audio.
- The highlight moves as often as the app updates the time. A browser audio element reports about every 250 ms; for word-level segments the app drives the time from an animation frame loop while playing.
- In children mode the app renders one segment part per item, with its own timestamps or speaker names, and restyles through the state attribute.

Keyboard and accessibility:

- Seekable segments are named by their text and expose a button role; the current one reports `aria-current`.
- One tab stop with roving focus: arrows, Home, End; Enter and Space seek.
- Read-only segments take no focus.
- No live region.
- Smooth scrolling honours Reduce Motion.

Data: `{ text, startSecond, endSecond }` per segment, seconds from the start of the audio, as the AI SDK `transcribe` call returns them in `result.segments` (possibly empty, with the whole text in `result.text`).

Unverified:

- The exact ink or opacity of each state beyond "primary", "muted" and "fainter".
- Whether segment texts are trimmed and joined with a space, or rendered as given.
- The install command (the page requires sign-in).

## 2. What Canvas has today

Nothing in the kit shows timed text. The pieces this component is built from exist:

- **Text runs with a link role.** The kit `Text` gives any run with an `href` or the `link` role the themed focus ring (`src/style/text.tsx:105`, `src/style/text.tsx:114-123`), as `Pressable` does (`src/style/pressable.tsx:72`). `Typography` forwards `onTextLayout` to its host Text (`src/atoms/typography/typography.shared.tsx:107`, `src/atoms/typography/typography.shared.tsx:613`).
- **Nested runs on each platform.** On iOS a nested run with the `link` or `button` role becomes its own accessibility element with the matching trait (`node_modules/react-native/React/Fabric/Mounting/ComponentViews/Text/RCTParagraphComponentAccessibilityProvider.mm:76-111`). On Android only the `link` role makes a nested run a clickable, focusable span (`node_modules/react-native/ReactAndroid/src/main/java/com/facebook/react/views/text/TextLayoutManager.kt:429-441`). React Native Web renders a nested Text as a `span` and forwards press, pointer, focus and key handlers to it (`node_modules/react-native-web/dist/exports/Text/index.js:29-33`, `node_modules/react-native-web/dist/exports/Text/index.js:93-104`, `node_modules/react-native-web/dist/modules/forwardedProps/index.js:119-143`), and measures each Text, nested ones included, through `useElementLayout` (`node_modules/react-native-web/dist/exports/Text/index.js:73`).
- **Roving focus.** `useRovingFocus` makes a group one tab stop on the web, moves focus with the arrows, Home and End, follows right-to-left with `rtl`, and keeps every native row focusable (`src/style/use-roving-focus.ts:30-62`, `src/style/use-roving-focus.ts:70-81`, `src/style/use-roving-focus.ts:169-186`). Its `onActivate` runs when an arrow lands on an item; its key handler ignores Enter and Space, which are left to the item (`src/style/use-roving-focus.ts:124-165`). Kit callers pass `rtl: isRTL()` (`src/atoms/radio/radio-group.shared.tsx:156`), the cross-platform reader in `src/style/rtl.ts:18-20`, because React Native Web's `I18nManager` has no `isRTL` property (`src/style/rtl.ts:5-13`).
- **Hover.** `useHover` reports a mouse or pen over a node and ignores touch (`src/style/hover.tsx:82`); `webHover` declares a look on the web only (`src/style/hover.tsx:68`).
- **Scrolling its own box.** The kit `ScrollView` (`src/style/scroll-view.tsx:31`). `useScrollFocus` gives a scrollport a keyboard stop only while its content overflows (`src/style/use-scroll-focus.ts:9`). Chat's thread scroller sets `nestedScrollEnabled` so it scrolls inside a scrolling page (`src/organisms/chat/chat.shared.tsx:537`). `useActiveOptionScroll` keeps an active row visible in a list of row views (`src/style/use-active-option-scroll.ts:6`); it measures row views, so it does not fit runs inside one paragraph (section 3).
- **Reduce Motion.** `useReducedMotion` (`src/style/motion.ts:183`).
- **Inks and type.** `muted-foreground` (`src/style/tokens.ts:317`), `subtle-foreground` (`src/style/tokens.ts:318`) and `primary-text` (declared at `src/style/tokens.ts:38`, resolved per palette at `src/style/tokens.ts:427-433`); the hand-off maps them to `--tx2`, `--tx3` and `--ion-tx` (`plans/ai-chat/briefs/kit-parts.md:481-485`). The hand-off's chat text on the Templates page is `font:400 14px/1.5`, 14/21 (`tools/v4/handoff/Canvas v4.0.0 Templates.dc.html:176`), the metric Chat's assistant activity label also uses (`src/organisms/chat/chat.styles.ts:134`); Chat's own reply body is 14/21.7 and its assistant body 15/21 (`src/organisms/chat/chat.styles.ts:149`, `src/organisms/chat/chat.styles.ts:154`).
- **Group naming.** A wrapper named as a group: `role="group"` with `accessibilityLabel` and `aria-label` (`src/atoms/dropdown/dropdown.shared.tsx:360`).

Missing: a component that renders timed segments with three phases, a seek per segment, and a box that follows the current segment.

## 3. Conversion decisions

| shadcn.io | Canvas |
|---|---|
| `Transcription` root | `Transcription`, one component (DECISIONS section 3, rule 1) |
| `TranscriptionSegment` part | internal; one run per item of `segments`. No public part |
| `segments` (`TranscriptionSegmentData[]`) | `segments: readonly TranscriptionSegment[]`, the same three fields |
| `currentTime` | `currentTime?: number`, seconds, controlled |
| `defaultCurrentTime` (0) | `defaultCurrentTime?: number`, default 0, uncontrolled |
| `onSeek(seconds)` | `onSeek?: (seconds: number) => void`; without it the runs are plain text |
| `className` (height and overflow) | `maxLines?: number` caps the box at that many lines and scrolls it, the word phase 02 gives `CodeBlock`'s height cap (`plans/ai-chat/briefs/foundation-api.md:246-252`); layout through `style?: LayoutStyle` |
| Children mode (custom rendering, speaker names, timestamps) | dropped: the component owns its runs' anatomy; speaker labels are a later extension (section 12) |
| `segment` prop of the part | the item of `segments` |
| `index` prop and `data-index` | dropped: the run's position is internal |
| Part `className` | dropped (no style restyling) |
| State past (`data-state=past`) | ink `muted-foreground` |
| State active (`data-state=active`, `data-active`, `aria-current`) | ink `primary-text`; `aria-current` on the web |
| State future | ink `subtle-foreground` |
| Gap between segments | no run is current; the tab stop is the last started run |
| Seekable versus read only | `onSeek` present or absent |
| Blank segments skipped | kept: a segment whose trimmed text is empty renders nothing |
| Empty `segments` array | renders nothing; the docs show `Typography` with the model's text |
| Current from start to end | `segmentPhase` in `transcription.logic.ts`, start inclusive, end exclusive |
| Press, Enter or Space seek | `onSeek(startSecond)` from the run's `onPress`, and from the run's own key handler for Enter and Space, which hands every other key to the roving handler |
| One tab stop, arrows, Home, End, RTL | `useRovingFocus` with `rtl: isRTL()` (`src/style/rtl.ts:18-20`), `loop` off |
| Keep the current segment about a third down, own box only, only when overflowing | `scrollTargetFor` plus the kit `ScrollView` when `maxLines` is set (section 6) |
| Smooth unless reduced motion | `scrollTo({ animated: !reduced })` with `useReducedMotion` |
| Nothing announced | no live region |
| Highlight lag at 250 ms | documented: the app chooses the update rate; `AudioPlayer` reports every 250 ms (phase 43) |
| Seekable run has button role, named by its text | `link` role on every platform (section 3 prose), named by its text |
| Read-only runs take no focus | plain nested text with no role |
| Composed from Audio Player (paired) | paired with `AudioPlayer` through the app's time state; no import |
| Composed from Message, Card, Collapsible, Agent, Artifact, Attachment | none imported; the docs show it inside a `Card` and a chat `body` row |
| Dependency: AI SDK `transcribe`, `@ai-sdk/openai` | example only; the docs show the shape, not the call |
| Dependency: `scrollTo` or `scrollIntoView` on its container | `ScrollView.scrollTo` |
| Dependency: audio `timeupdate` or `requestAnimationFrame` | app side; not in the kit |
| Browser-only: inline span with a button role | nested kit `Text` runs with the `link` role, which every platform exposes per run |
| Browser-only: hover styling | `useHover` per run and a `webHover` ink |
| Browser-only: smooth scrolling of an overflow container | the kit `ScrollView`, capped by `maxLines` |
| Browser-only: DOM focus and tab-stop management | `useRovingFocus` |
| Browser-only: `data-state` styling hooks | dropped: the phase picks the ink |
| Browser-only: `timeupdate` cadence | app side |
| Data shape `TranscriptionSegmentData` | `TranscriptionSegment` (a plain domain noun, DECISIONS section 3, rule 12) |
| Data shape `result.segments` and `result.text` | `segments` takes the first directly; the second is the app's fallback |
| AI Elements: no function-as-child, span with button role, `defaultCurrentTime` added | the same decisions, with the `link` role |
| Examples on the page (four, contents not captured in the facts) | the docs page writes its own: static, seekable, capped and following; phase 43 adds the variant with a player |

**Export names.** `Transcription` and its props type, plus `TranscriptionSegment` for the item. DECISIONS section 3, rule 12 allows a plain domain noun where it reads better than `TranscriptionItem`, and "segment" is the word the AI SDK and every speech model use.

**One component, no public part.** A segment has no props an app sets beyond its data, and children mode is dropped, so a public part would only reopen the restyling the kit bans.

**State.** The app owns the time. The component owns which run is the keyboard stop and where its box is scrolled. Nothing else is held.

**Runs, not rows.** Segments render inline in one paragraph so sentences wrap as prose, the shadcn.io behaviour. A row per segment would read as a list of lines and break mid-sentence segments apart. The cost is the measurement path below.

**The `link` role on every platform.** shadcn.io uses a button role on a span. In React Native a nested run is exposed to assistive technology only for the `link` role on Android (`TextLayoutManager.kt:429-441`), and for `link` or `button` on iOS (`RCTParagraphComponentAccessibilityProvider.mm:76-111`). One role for every platform keeps the shell free of a platform branch, and the kit `Text` rings exactly the link role on keyboard focus (`src/style/text.tsx:105`). A segment that seeks is announced as a link; its name is its text. Section 12 records the deviation.

**Browser-only mechanisms.** The inline span becomes a nested kit `Text`. DOM focus management becomes `useRovingFocus`. The overflow container becomes the kit `ScrollView`, given a height by `maxLines`. `scrollIntoView` becomes `ScrollView.scrollTo` with a target from `scrollTargetFor`. The run's position comes from the run's own `onLayout` on the web, where React Native Web measures nested spans (`node_modules/react-native-web/dist/exports/Text/index.js:72`), and from the paragraph's `onTextLayout` lines natively, where nested runs have no layout of their own. Both handlers are attached on every platform; each fires only where it is supported, and `lineTops` maps the native lines to runs. No `Platform.OS` check is involved.

**Why not `useActiveOptionScroll`.** It keeps an active row view in view by measuring the row against the list content (`src/style/use-active-option-scroll.ts:6`). A run in a paragraph is not a view natively, so its position comes from text lines instead. The rule here also differs: a third of the way down, not the nearest edge.

## 4. Canvas API

```tsx
import type { LayoutStyle } from "../../style/index.js";

/** One timed run of a transcript, in seconds from the start of the audio. */
export interface TranscriptionSegment {
  /** What was said. A segment whose trimmed text is empty is skipped. */
  text: string;
  /** When the segment starts, in seconds. */
  startSecond: number;
  /** When the segment ends, in seconds. The segment is current while the time is at or after `startSecond` and before `endSecond`. */
  endSecond: number;
}

export interface TranscriptionProps {
  // Content
  /** The transcript, in reading order, as a transcription model returns it (the AI SDK's `result.segments`). An empty array renders nothing. */
  segments: readonly TranscriptionSegment[];

  // Time
  /** The playback position in seconds, held by the app. Segments before it are past, the one it falls in is current, the rest are upcoming. */
  currentTime?: number;
  /** The starting position when `currentTime` is not passed. Default 0. */
  defaultCurrentTime?: number;
  /** Called with a segment's `startSecond` when the reader picks it. Without it the transcript is plain text with no tab stop. */
  onSeek?: (seconds: number) => void;

  // Box
  /** Caps the transcript at this many lines and scrolls it inside its own box, keeping the current segment in view. Without it the transcript takes its full height and never scrolls. */
  maxLines?: number;

  // Names and layout
  /** The transcript's accessible name. Default "Transcript". */
  label?: string;
  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Layout only: margins and placement from the parent layout. */
  style?: LayoutStyle;
}

/** A transcript that follows playback: heard segments muted, the current one in the accent ink, the rest faint, each a seek target when the app can seek. */
export declare function Transcription(props: TranscriptionProps): JSX.Element | null;
```

Usage:

```tsx
<Transcription segments={result.segments} currentTime={time} onSeek={setTime} maxLines={4} />
```

```tsx
const [time, setTime] = useState(0);

<Column snug>
  <AudioPlayer source={speech} currentTime={time} onCurrentTimeChange={setTime} accessibilityLabel="Voice note" />
  <Transcription segments={segments} currentTime={time} onSeek={setTime} maxLines={3} />
</Column>
```

A static transcript, shown at a fixed position:

```tsx
<Transcription segments={segments} defaultCurrentTime={4.2} />
```

**Axes.** None. The component has no style choice: its look is fixed and its states come from the time.

**Controlled and uncontrolled.** `currentTime` is controlled; without it the component holds `defaultCurrentTime` and never changes it (a press calls `onSeek` and the app moves the time). With neither, the time is 0 and every segment after the first is upcoming.

**Callbacks.** `onSeek(seconds)` passes the picked segment's `startSecond`.

**Sizing.** FILL through `useFillStyle("Transcription")` (`src/style/sizing.ts:244`): the paragraph wraps to the parent's width. No measure axis: a transcript is prose inside a card or a turn, whose container gives it a measure.

## 5. Anatomy and look

Anatomy parts, in the order a docs `AnatomyProvider` numbers them: **Transcript** (the root box), **Past**, **Current**, **Upcoming** (one run of each phase, the first of its phase to render), **Scroll box** (only with `maxLines`).

| Piece | Metric | Source |
|---|---|---|
| Paragraph | 14 px, line height 22.75 px, weight 400, the interface face | Rendered shadcn.io Transcription preview, verified December 6 against `briefs/shadcn/measured/transcription.md` |
| Segment | Inline text, zero padding, margin and border, 6 px corners | Same preview, the kit's inline text-trigger corner role |
| Past run | ink `muted-foreground` | `src/style/tokens.ts:317`, the hand-off's `--tx2` (`plans/ai-chat/briefs/kit-parts.md:481`) |
| Current run | ink `primary-text` | `src/style/tokens.ts:38`, the hand-off's `--ion-tx` (`plans/ai-chat/briefs/kit-parts.md:485`) |
| Upcoming run | ink `subtle-foreground` | `src/style/tokens.ts:318`, the hand-off's `--tx3` (`plans/ai-chat/briefs/kit-parts.md:482`) |
| Hover (web, seekable, not current) | ink `primary-text` | the hand-off's hover ink for a pressable text row, its accordion trigger (`tools/v4/handoff/cv-kit-data.js:40`, `color:var(--ion-tx)` under `st==='hover'`) |
| Focus | the kit's link focus ring on the run | `src/style/text.tsx:114-123` |
| Separator | one space between runs, unpressable, in the ink of the run before it | section 12 |
| Scroll box | maximum height `maxLines × 22.75`; no fill, no border, no padding | the paragraph's line height |

Only ink changes between phases. No weight, background or underline changes, so the paragraph never reflows as the time moves.

**Skin per platform.** The same look on the web, iOS and Android (design-language rule 4): neither platform ships a timed-transcript control, so there is nothing native to keep. The interface face is the theme's on each platform through the kit `Text` (`src/style/text.tsx:114`). No skin file: the inks and the line metric sit in `transcription.styles.ts` as plain functions of the tokens, with no per-platform entry, and all three entries call the shell without parts.

**Solid and glass.** The transcript paints no surface in either mode. Its inks are text inks, which glass leaves alone; inside a glass card it inherits the card's pane. Materials role `inherited`.

**Hand-off.** The hand-off does not draw this component. Its metrics come from the hand-off's prose and token vocabulary above. The parity tooling records it as a repository component (`tools/v4/repository-components.ts:41-50`), which has no reference presentation to compare.

## 6. Behaviour

**Phases.** For time `t`, `segmentPhase(segment, next, t)` (`next` is the following kept segment, or undefined for the last) returns past when `endSecond <= t`, current when `startSecond <= t < endSecond`, and upcoming otherwise. A segment with `endSecond <= startSecond` is treated as ending where the next one starts. `currentSegment(segments, t)` returns the index of the current segment or -1.

**Rendering.** Segments with blank text are dropped first; indexes below refer to the kept list. The root is a `View` with `role="group"` and the transcript's name (`label`, default "Transcript"), in the form of `src/atoms/dropdown/dropdown.shared.tsx:360`. Inside it one kit `Text` paragraph holds a nested kit `Text` per segment, joined by single spaces. A segment's text is trimmed before it is rendered.

- **Seekable** (`onSeek` passed): each run has `role="link"`, `onPress={() => onSeek(segment.startSecond)}`, the roving props of its index with their `onKeyDown` wrapped (Enter and Space call `onSeek(segment.startSecond)` and prevent the default; every other key goes to the roving handler, which leaves Enter and Space alone, `src/style/use-roving-focus.ts:124-165`), and `aria-current={phase === "current" ? "true" : undefined}`, which React Native Web writes to the span. Natively the current run is not marked (section 12).
- **Read only**: plain nested runs with no role and no handlers.

**Tab stop.** `tabStopSegment(segments, t, focused)` gives the roving `active` index: the run that holds focus while focus is inside the transcript; otherwise the current segment, or the last segment whose start has passed, or the first. Focus inside is tracked with bubbling `onFocus` and `onBlur` flags on the root, as `src/style/focus-frame.tsx` does (`plans/ai-chat/briefs/authoring-rules.md`, section 2). The roving `onActivate` moves the stop and focus only; it never seeks.

**Keyboard map (web).**

| Keys | Effect |
|---|---|
| Tab, Shift+Tab | Into and out of the transcript, on the stop run |
| Left, Right | Previous, next segment in reading order; reversed in right-to-left layouts (`rtl: isRTL()`, `src/style/rtl.ts:18-20`); no wrap at the ends |
| Home, End | First, last segment |
| Enter, Space | Seek to the focused segment (`onSeek(startSecond)`); Space's default scroll is prevented |

Native has no key handling: VoiceOver and TalkBack reach each run through the platform's own link handling (section 2) and activate it with a double tap. A read-only transcript is one text element natively.

**Keep in view.** Applies only with `maxLines`, and only while the content overflows the box.

- Each run's top is read from its own `onLayout` (web) or from the paragraph's `onTextLayout` lines (native): `lineTops(lines, runStarts)` walks the lines' text lengths and returns, for each run, the `y` of the line that holds its first character. Both are attached everywhere; whichever reports is used.
- When the current segment changes, `scrollTargetFor({ top, height, viewport, offset, previousVisible })` returns a new offset or null. It returns null when the run's line is already inside `[offset, offset + viewport)`, or when the previous current run was out of view (the reader scrolled away to read; the box does not pull them back). Otherwise it returns `max(0, top - viewport / 3)`.
- The box scrolls with `scrollTo({ y, animated: !reduced })`, `reduced` from `useReducedMotion` (`src/style/motion.ts:183`). It never scrolls the page: the target is the transcript's own `ScrollView`, which sets `nestedScrollEnabled` as Chat's thread does (`src/organisms/chat/chat.shared.tsx:537`).
- A read-only, overflowing box takes a keyboard stop of its own through `useScrollFocus("vertical")` (`src/style/use-scroll-focus.ts:9`); a seekable one does not, because focus moving between runs scrolls it.

**Roles, labels, live regions.** The group carries `label`. Each seekable run is a link named by its text. Nothing is live: no `accessibilityLiveRegion`, no `aria-live`, no announcement on a phase change.

**Pointer and touch.** On the web a mouse or pen over a seekable, non-current run changes its ink to `primary-text` (`useHover`, `webHover`). Touch shows no hover. The runs are inline text: their touch target is the text's own box, which WCAG 2.5.8 exempts for targets inside a sentence; the kit's 44 and 48 px floors (`src/style/touch-target.ts:56`) apply to controls, not to runs of prose.

**Phone.** No overlay and no change of layout: the paragraph wraps narrower.

## 7. Motion

One motion: the box's scroll to the current segment, `ScrollView.scrollTo` with the platform's own animation, instant under Reduce Motion. The ink change between phases is instant, so the highlight never trails the time. No loop, no tunable, no tuning-harness obligation.

## 8. Work breakdown

Follow `briefs/kit-conventions.md` section 14.2; the steps below name what is specific to this phase.

1. **Logic.** Create `src/molecules/transcription/transcription.logic.ts`, pure and with no React Native import: `type SegmentPhase = "past" | "current" | "upcoming"` (internal), `keptSegments(segments)` (drops blank text, trims), `segmentPhase(segment, next, t)`, `currentSegment(segments, t)`, `tabStopSegment(segments, t, focused)`, `lineTops(lines, runStarts)` with `lines: readonly { text: string; y: number; height: number }[]` (the fields of React Native's `TextLayoutLine`, `node_modules/react-native/Libraries/Types/CoreEventTypes.d.ts:23-33`), and `scrollTargetFor(input)`.
2. **Styles.** Create `src/molecules/transcription/transcription.styles.ts`: `PARAGRAPH = { fontSize: 14, lineHeight: 21 }`, `LINE = 21`, and `runInk(tokens, phase, hovered)` returning `muted-foreground`, `primary-text` or `subtle-foreground`, with the hover ink through `webHover`. A comment cites each source of section 5. Every text is 14 px, so `tools/tokens/type-roles.ts` needs no entry; nothing has a corner, so `tools/tokens/shape-roles.ts` needs none either.
3. **Shell.** Create `src/molecules/transcription/transcription.shared.tsx`: `TranscriptionSegment`, `TranscriptionProps` with the JSDoc of section 4, an internal `Run` component (one nested kit `Text` that calls `useHover`, spreads its `target`, and wraps the roving `onKeyDown` with the Enter and Space seek of section 6), and the function component `Transcription` with its JSDoc summary on the function. It imports `useFillStyle`, `useTheme`, `useReducedMotion`, `useRovingFocus`, `isRTL` and the kit `ScrollView`, `Text` and `View` from `../../style/index.js`, `useScrollFocus` from `../../style/use-scroll-focus.js`, `useHover` and `webHover` from `../../style/hover.js`, and `AnatomyScope`, `useAnatomyPart`, `withPartRef` and `withPartLayout` from `../../style/anatomy.js`, the paths Chat and CodeBlock use (`src/organisms/chat/chat.shared.tsx:3-5`, `src/molecules/code-block/code-block.shared.tsx:6-9`). Anatomy follows CodeBlock's form: the shell takes its five parts with `useAnatomyPart` before it renders its tree inside `AnatomyScope` (`src/molecules/code-block/code-block.shared.tsx:633-637`, `src/molecules/code-block/code-block.shared.tsx:871`), so the kit `Text` runs register no "Text run" of their own (`src/style/text.tsx:116`); it hands the Past, Current and Upcoming targets to the first run of each phase, which composes them with its roving ref through `withPartRef` and with its own `onLayout` through `withPartLayout` (`src/style/anatomy.tsx:121`, `src/style/anatomy.tsx:140`), and attaches Transcript to the root and Scroll box to the `ScrollView` the same way. It wraps the paragraph in the kit `ScrollView` only when `maxLines` is set.
4. **Entries.** Create `transcription.tsx`, `transcription.ios.tsx` and `transcription.android.tsx`, each re-exporting `Transcription` and the two types from the shell with the one-line comment Icon's entries carry (`src/atoms/icon/icon.ios.tsx:1-4`). Nothing is injected.
5. **Barrel.** Add `export * from "./transcription/transcription.js";` to `src/molecules/index.ts` in alphabetical place.
6. **Page.** Create `src/molecules/transcription/transcription.md` (`briefs/kit-conventions.md` section 10.1).
   - Intro: what the component is; that it plays nothing and follows a time the app holds; that a model with no segments needs plain `Typography`.
   - Usage: a seekable transcript held by a docs `Stateful` (`docs/src/core/live-state.tsx:43`) at 4.2 seconds, with literal segments, so the playground and the anatomy start from a transcript with all three phases.
   - Variants, one fence each: "Static" (`defaultCurrentTime`, no `onSeek`), "Seek" (a `Stateful` time starting at 0 with `onSeek`, its first segment reading "Pick any segment" and starting at 0, so it is current and the tab stop, and its last segment reading "and the highlight follows along.", upcoming; the state recipes of step 14 name both), "Following" (a docs `Ticker`, `docs/src/core/live-state.tsx:184`, advancing the time with `maxLines={2}`), "No segments" (the plain-text fallback as `Typography`). Phase 43 adds "With a player".
   - Do and Don't: let the transcript follow the app's time against copying the time into each segment; cap a long transcript with `maxLines` against wrapping it in a `ScrollView` of the app's own; pass `onSeek` only when a player can seek.
   - No example names a mobile platform. Examples pass no style.
7. **Docs registration.**
   - `docs/src/core/data/components.ts`: `{ slug: "transcription", name: "Transcription", category: "Molecules" }` directly after the `sandbox` row and before the `flow-editor` row (`docs/src/core/data/components.ts:11` today).
   - `docs/src/data/nav.config.json`: `{ "slug": "transcription", "label": "Transcription", "icon": "scroll-text" }` after the `sandbox` entry of "Surfaces & data" (the group's `chat` entry is at `docs/src/data/nav.config.json:494` today). `scroll-text` maps to the `scrollText` glyph (`docs/src/data/nav.ts:9-11`, `src/atoms/icon/icon.glyphs.ts:1570`). `bun run --cwd docs check:nav`.
   - `docs/src/core/live-scope.ts`: add `Transcription` to the kit import (`docs/src/core/live-scope.ts:3-141`) and to `LIVE_SCOPE` (`docs/src/core/live-scope.ts:159`).
8. **Repository filing.** In `tools/v4/repository-components.ts`, declared after `sandbox` and before `flow-editor` (`tools/v4/repository-components.ts:43-49` holds the flow-editor entry today):

   ```ts
   transcription: {
     section: "Surfaces & data",
     after: "sandbox",
     props: "TranscriptionProps",
     tier: "molecule",
     spec: {
       k: "currentTime#0..12=4;maxLines#2..8=4;label=Transcript",
       st: "-|hover|focus",
       an: ["Transcript", "Past", "Current", "Upcoming", "Scroll box"],
       kb: "transcription",
       w: "fill",
     },
   },
   ```

   And in `REPOSITORY_KEYBOARD`, at the same place (`tools/v4/repository-components.ts:53-55`):

   ```ts
   transcription: [
     ["Tab · Shift+Tab", "Moves into the transcript on the current segment, and out again"],
     ["← →", "Moves to the previous or next segment"],
     ["Home · End", "Moves to the first or last segment"],
     ["Enter · Space", "Seeks to the focused segment"],
   ],
   ```

   Then `bun run v4:specs`.
9. **The card.** The subsection below. Then `bun tools/v4/derive-showcase.ts`.
10. **Generate.** `bun run docs:gen`.
11. **Platform references.** Add to `PLATFORM-REFERENCES.md`, after the rows earlier phases of the family add beside the chat row (`PLATFORM-REFERENCES.md:119`): `| transcription | Shared | Built | (none: iOS has no timed transcript control; a podcast transcript is an app composition of styled text in a scroll view) | (none: Material 3 has no transcript component; captions and transcripts are composed from text) | [transcription (Web)](https://www.shadcn.io/ui/transcription) (shadcn.io Transcription: a transcript that follows playback, heard text muted, the current segment in the accent ink, each segment a seek target) |`. No three-up registration: nothing is injected, so `docs/src/core/platform-skins.ts` is unchanged.
12. **Public API.** `tools/api/manifest.ts`: `Transcription: { kind: "component", docs: "components/transcription" }`, `TranscriptionProps: { kind: "type", docs: "components/transcription" }`, `TranscriptionSegment: { kind: "type", docs: "components/transcription" }`, in the form of the `FlowEditor` entries (`tools/api/manifest.ts:310-311`). `bun run check:api --write-snapshot`, then `bun run check:api`.
13. **Materials.** `tools/materials/manifest.ts`, in the form of the `Divider` entry (`tools/materials/manifest.ts:25`): `{"name": "Transcription", "tier": "molecules", "family": "transcription", "docsRoute": "components/transcription", "roles": ["inherited"], "target": "I text ink of the past, current and upcoming runs", "unpaintedVariants": "No pane, wash or rim in any state; the runs are prose ink and the scroll box paints nothing.", "verification": ["inherited-composition", "semantic-state"]}`. `bun run check:materials`.
14. **Interactions.** `tools/interactions/registry.ts`: add `"transcription"` to `inventory` (`tools/interactions/registry.ts:3-5`) and the evidence rows `{ id: "transcription-seek", components: ["transcription"], layer: "unit-web", file: "test/transcription.test.tsx", test: "pressing a segment or pressing Enter on it seeks to the segment's start" }` and `{ id: "transcription-roving", components: ["transcription"], layer: "unit-web", file: "test/transcription.test.tsx", test: "the transcript is one tab stop and the arrow keys move between segments" }`. `e2e/support/state-recipes.ts`: `transcription: { hover: hover("seek", byRole("link", /^and the highlight/)), focus: focus("seek", byRole("link", /^Pick any segment/)), pressed: pressed("seek", byRole("link", /^and the highlight/)) }`, in the form of the `slider` entry (`e2e/support/state-recipes.ts:2216-2229`); `seek` is the variant slug of the "Seek" example (`docs/src/lib/variant.ts:9-11`). The hover and press recipes name an upcoming segment, whose ink the hover changes; the focus recipe names the current one, because the focus helper reaches its control with the Tab key (`e2e/support/state-recipes.ts:740-747`) and only the roving tab stop takes Tab. The source's signals are a `link` role and `onPress` on a kit `Text`, and `useHover`, so the recipes act on the component's own runs (`tools/audit/interaction-signals.ts:8-21`). The shell reads `useHover`, so add `"transcription"` in slug order to the pinned list at `tools/audit/state-recipes.test.ts:152`. `bun run check:interactions`, `bun test ./tools/audit/state-recipes.test.ts`.
15. **Audit plan.** `tools/audit/plan-specifics.ts`, in the form of the code-block row (`tools/audit/plan-specifics.ts:240`): `{ slug: "transcription", families: ["data-display"], native: "shared", specifics: ["past, current and upcoming inks from the app's time", "one tab stop with roving arrows, Home and End; Enter and Space seek", "keeps the current segment a third down in its own capped box, never the page", "nothing announced as the time moves"] }`.
16. **Axes.** No entry: the component has no boolean prop that selects a look, and `segmentPhase` resolves a state from data, not from props. Its tests compare times (`segment.endSecond <= t`), which the resolver scan does not read as a first-match chain (`tools/axes/resolver-sites.ts:9-15`); if `bun test ./test/axes.test.ts` still reports a site in the directory, list it in `tools/axes/not-axes.ts` with that reason.
17. **Smoke and anatomy suites.** `test/skins-smoke.test.tsx`: `{ name: "Transcription", dir: "molecules/transcription", file: "transcription", props: { segments: [{ text: "Hello there.", startSecond: 0, endSecond: 1.2 }], currentTime: 0.5 } }` in the form of the CodeBlock row (`test/skins-smoke.test.tsx:213`). `test/anatomy-parts-data.test.tsx`: a `Transcription` with three segments, `currentTime` in the second and `maxLines={2}` registers `["Current", "Past", "Scroll box", "Transcript", "Upcoming"]` (the CodeBlock case at `test/anatomy-parts-data.test.tsx:28-29` is the form).
18. **Tests.** Section 10.
19. **Generated references.** `bun run agent-docs:gen`.
20. **Size.** Build and measure the three bundles before and after against `JS_MAX_GZIP` (`scripts/check-size.ts:153`); raise it in the same commit, with the measured figures in the file's comment form, only if the kit crosses it.
21. **Changeset.** Create `.changeset/transcription.md`, `"@nannier/canvas": minor`: "Add Transcription, a new public molecule: a transcript that follows playback from a time the app holds, with heard segments muted, the current segment in the accent ink and the rest faint, each segment a seek target when the app passes onSeek, one tab stop with arrow-key navigation, and a capped box that keeps the current segment in view. Minor justification: a new public component (Transcription) with its types (TranscriptionProps, TranscriptionSegment)."
22. **Verify** (section 10) and commit with the repository's author identity. The report ends with the Preview block for `components/transcription`.

### The `c-voice` card

This phase creates the fourth card of the family (DECISIONS section 9). Declare it in `REPOSITORY_CARDS` after `c-agent-output` and before `c-flow-editor` (`tools/v4/repository-components.ts:82-93`):

```ts
{
  id: "c-voice",
  page: "data",
  after: "c-agent-output",
  links: ["transcription"],
  title: "Voice",
  meta: "follows the time · tap to seek",
  full: false,
  groupNames: ["Transcription"],
},
```

In `docs/src/sections/data.tsx`: add `Transcription` to the kit import (which ends at `docs/src/sections/data.tsx:54`), add `VOICE_SEGMENTS` (six `TranscriptionSegment` items of two seconds each over twelve seconds, a short spoken reply) to `docs/src/sections/data.data.ts` and to the module's import from `./data.data` (which ends at `docs/src/sections/data.tsx:71`), define the card beside `ChatCard` (`docs/src/sections/data.tsx:689`), and render `<VoiceCard />` directly after phase 26's `<AgentOutputCard />` in `g-workspace` (`docs/src/sections/data.tsx:796-802`). The module must contain the literal `id="c-voice"`.

```tsx
/** Rest in the middle of the reply, then play it through a second at a time. */
const VOICE_FRAMES = [5.2, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;

function VoiceCard() {
  const { value, setValue } = useShowcaseDemo<number>("c-voice", VOICE_FRAMES, { interval: 1000 });
  return (
    <ShowcaseCard id="c-voice" caption="<Transcription currentTime onSeek> · heard text muted, the current segment in the accent, tap a segment to seek">
      <Transcription segments={VOICE_SEGMENTS} currentTime={value} onSeek={setValue} label="Reply transcript" />
    </ShowcaseCard>
  );
}
```

`useShowcaseDemo` returns the frame and a setter that stops the demo (`docs/src/ui/showcase/demo.tsx:100-127`), so a press on a segment takes over the card and moves the time there. The resting frame sits inside the third segment so all three phases show at rest. The 1000 ms interval is real time, so the highlight moves as it would under playback. Joining phases add a part to this scene only where it fits in a line or two.

## 9. Chat integration

Nothing in Chat changes in this phase. A transcript reaches a thread as phase 08's `body` row:

```tsx
{ id: "voice-1", role: "assistant", content: "", body: (
  <Transcription segments={segments} currentTime={time} onSeek={seek} maxLines={3} label="Voice reply transcript" />
) }
```

The app holds `time`, updates it from its player, and rebuilds the row with the same `id`; the transcript keeps its scroll position and tab stop because a row whose `id` is stable stays mounted (phase 08, section 6).

## 10. Tests and verification

Create `test/transcription.logic.test.ts`:

- `segmentPhase` is current at the start second and past at the end second.
- `currentSegment` returns -1 in a gap and before the first segment.
- `tabStopSegment` takes the current segment, then the last started one in a gap, then the first before any has started, and the focused one while focus is inside.
- `keptSegments` drops blank and whitespace-only segments and trims the rest.
- `lineTops` maps a run that starts mid-line to that line's `y`, and a run that starts a line to the new line.
- `scrollTargetFor` returns null when the run is in view, null when the previous current run was out of view, and `top - viewport / 3` clamped at 0 otherwise.

Create `test/transcription.test.tsx` (web, through `tools/rnw-preload.ts`):

- "past, current and upcoming segments take their inks from the time": the three runs' colours are `muted-foreground`, `primary-text` and `subtle-foreground`.
- "pressing a segment or pressing Enter on it seeks to the segment's start" (the evidence title in step 14), with Space doing the same and its default prevented.
- "the transcript is one tab stop and the arrow keys move between segments" (the evidence title in step 14): one `tabindex="0"`, Right then End move focus, Home returns, no arrow calls `onSeek`, and with `I18nManager.getConstants().isRTL` stubbed true Left moves forward.
- "a read-only transcript has no links and no tab stop".
- "the current segment reports aria-current and nothing is live": `aria-current="true"` on one span, no `aria-live` anywhere.
- "the root is a group named by label, Transcript by default".
- "an empty segment list renders nothing".
- "with maxLines the box scrolls to a third down when the current segment leaves it, without animation under Reduce Motion": a mocked `scrollTo` receives the target and `animated: false` when the reduced-motion store is on.
- "the box does not scroll when the reader has scrolled the current segment out of view".

Focused commands: `bun test ./test/transcription.logic.test.ts ./test/transcription.test.tsx ./test/axes.test.ts ./test/skins-smoke.test.tsx ./test/anatomy-parts-data.test.tsx ./test/docs-showcase.test.ts ./test/docs-library.test.ts ./test/detail-presentation.test.ts`, `bun run typecheck`, `bun run --cwd docs typecheck`, `bun run --cwd docs check:nav`, `bun run --cwd docs check:skins`, `bun run check:docs-components`, `bun run v4:specs:check`, `bun run check:api`, `bun run check:materials`, `bun run check:interactions`, `bun test ./tools/audit/state-recipes.test.ts`.

Visual matrix, by eye, at `components/transcription` and the Data page's Voice card: web, iOS and Android; light and dark; solid and glass; a phone width and a desktop width. Check the three inks against the hand-off's `--tx2`, `--ion-tx` and `--tx3`, that the paragraph never reflows as the highlight moves, that the "Following" example keeps the current segment a third down without moving the page, the focus ring on a run, VoiceOver reading each run as a link and activating it, TalkBack doing the same, and the hover ink on the web.

## 11. Acceptance criteria

- [ ] `Transcription`, `TranscriptionProps` and `TranscriptionSegment` are exported from the package root and from all three entries; `transcription.logic.ts` is exported from neither `src/style/public.ts` nor the root.
- [ ] Past, current and upcoming runs take `muted-foreground`, `primary-text` and `subtle-foreground`; only ink changes between phases.
- [ ] A segment is current from its start, inclusive, to its end, exclusive; a gap has no current segment.
- [ ] Blank segments are skipped; an empty array renders nothing.
- [ ] With `onSeek`, a press, Enter or Space calls `onSeek(startSecond)`; without it the runs have no role, no handler and no tab stop.
- [ ] The transcript is one tab stop on the web: the current segment, else the last started, else the first; arrows, Home and End move focus without seeking; arrows reverse in right-to-left layouts.
- [ ] Each seekable run is a link named by its text on the web, iOS and Android; the current one carries `aria-current` on the web.
- [ ] No live region; nothing is announced as the time moves.
- [ ] With `maxLines`, the box is that many lines tall, scrolls only itself, and brings a newly current segment a third of the way down unless the reader scrolled it away; Reduce Motion makes the scroll instant.
- [ ] No `Platform.OS` check in the shell; both measurement handlers are attached on every platform.
- [ ] FILL root; `style` is `LayoutStyle`; no string enum and no style prop beyond layout.
- [ ] Materials role `inherited`; solid and glass render the same inks with no pane.
- [ ] Docs page, nav entry, live scope, repository entry after `sandbox`, keyboard table, `c-voice` card after `c-agent-output`, platform reference row, API manifest, materials, interactions, state recipe, hover list, audit plan, smoke and anatomy rows, changeset.
- [ ] Every test in section 10 passes; the focused commands are clean.

## 12. Risks and open questions

1. **The `link` role instead of a button.** Recommended: `link` on every platform. Android exposes a nested run only for the link role (`TextLayoutManager.kt:429-441`), and a role chosen per platform would need a branch in the shell. A screen reader says "link" for a run that seeks; the run's text and the transcript's name make the action clear. The alternative, a row of pressable views per segment, gives buttons but breaks the prose wrapping that is the component's point.
2. **No current-segment state natively.** A nested run carries no state on iOS or Android, so `aria-current` exists only on the web. Recommended: accept. The phase is also shown by ink, and shadcn.io announces nothing as the time moves; a native reader hears the current segment's text when they move to it.
3. **Children mode and speaker names.** Recommended: drop children mode now. A later extension adds an optional `speaker?: string` field on `TranscriptionSegment`, rendered as a muted label before the run whose speaker changes, which covers the use the facts file names without reopening restyling.
4. **Following the reader.** shadcn.io always scrolls the box when the current segment leaves it. Recommended: do not scroll when the previous current segment was already out of view, because the reader scrolled away on purpose. This is the only keep-in-view rule that differs from the reference (the other deviations are items 1 to 3 and 5); it is a single condition in `scrollTargetFor`.
5. **Joining runs.** Recommended: trim each segment and join runs with one space. Model output varies between leading spaces and none; the facts file does not say what shadcn.io does.
6. **Shared capability row in DECISIONS section 5.** The row "Audio playback capability" names this phase as a user of phase 43's capability. This phase plays nothing and imports nothing from phase 43, so its header says `none` and the pairing lives in the app's time state. Recommended: correct the row to name only the phases that import the engine.
7. **Inline touch targets.** Runs are as tall as their line, under the 44 and 48 px floors. Recommended: accept under WCAG 2.5.8's inline exception; a seek target the size of a control is the player's scrubber.
8. **`label` on a group.** The root is a `role="group"` wrapper, which authoring rule 3 names with `accessibilityLabel`, but the component is a transcript, which DECISIONS section 3, rule 5 names with `label` (`ChatThread`, `MessageScroller`). Recommended: `label`, the transcript word, rendered as the group's name in the form of `src/atoms/dropdown/dropdown.shared.tsx:360`; it is not a list, so `listProps` does not apply.

Not verified while planning:

- That React Native Web's `onLayout` on a nested span reports a `y` relative to the paragraph, and that native nested runs never fire `onLayout` (the measurement path depends on both).
- That VoiceOver's activation of a nested link element and TalkBack's activation of a clickable span both run the run's `onPress`.
- That a nested Text forwards the roving `tabIndex`, `ref.focus()` and `onKeyDown` to its span on the web.
- The shadcn.io inks beyond the three state names, and whether it trims segment text.
- Bundle size; nothing was built or measured.
