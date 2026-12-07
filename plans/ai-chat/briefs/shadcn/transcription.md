# shadcn.io facts: Transcription

Behaviour reference only. Source page: https://www.shadcn.io/ui/transcription (read 2026-12-05; fetched: true). Kind on shadcn.io: **component**.
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

A transcript that follows audio playback: the segment playing takes the primary color, heard segments turn muted, upcoming segments are fainter. With onSeek, picking a segment seeks the audio. It plays nothing itself and consumes the segments returned by the AI SDK transcribe.

## Parts and props

### Transcription

Root. Without children renders a TranscriptionSegment for every segment with non-blank text; accepts children for custom rendering. Scrolls its own box to keep the current segment visible.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `segments` | `TranscriptionSegmentData[] ({text, startSecond, endSecond})` |  | The transcript, as returned by AI SDK transcribe. |
| `currentTime` | `number` |  | Playback position in seconds (controlled). |
| `defaultCurrentTime` | `number` | 0 | Starting position when currentTime isn't given. |
| `onSeek` | `(seconds: number) => void` |  | Called with a segment's start when picked; without it segments are plain text. |
| `className` | `string` |  | Merged classes (e.g. max-h-40 overflow-y-auto for scroll). |

### TranscriptionSegment

One segment, rendered as an inline span (button role when seekable) so sentences can wrap.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `segment` | `{ endSecond: number; startSecond: number; text: string }` |  | The segment to show. |
| `index` | `number` |  | Position in transcript, set as data-index. |
| `className` | `string` |  | Merged classes. |

## States

- past (data-state=past): already heard, muted
- active (data-state=active, data-active, aria-current): current segment, primary color
- future: fainter
- Gap between segments: nothing highlighted
- Seekable (onSeek given): buttons, tab stop, hover; read-only (no onSeek): plain text, no focus
- Empty/blank-text segments skipped
- Empty segments array (some models return no timings): app should show result.text paragraph instead

## Behaviour rules

- A segment is current from startSecond until endSecond; compared with currentTime (app owns time, or defaultCurrentTime for static use).
- Click, Enter or Space on a segment calls onSeek(startSecond); app sets its player time.
- Transcript is one tab stop, on the active segment or else the last one started; Left/Right arrows move between segments in reading order (reversed in RTL), Home/End jump to first/last.
- When the current segment changes and sits outside the transcript box, the box scrolls to bring it about a third of the way down, smooth unless reduced motion; only scrolls its own box, never the page, and only when the box overflows.
- Nothing is announced as playback moves.
- Highlight lag: timeupdate fires about every 250 ms; for word-level segments the app should drive currentTime from requestAnimationFrame while playing.
- Children mode: app renders TranscriptionSegment per segment with timestamps, speaker names etc.; restyle via data-state.

## Keyboard and accessibility

- With onSeek each segment has button role (a span), named by its text; active reports aria-current
- Single tab stop; roving focus via arrows, Home, End; Enter/Space seek
- Without onSeek segments are plain text and take no focus
- No live-region announcements so screen readers don't talk over audio
- Smooth scroll respects reduced motion

## Composed from

- Audio Player (paired, not installed)
- Message, Card, Collapsible, Agent, Artifact, Attachment (listed with-other-components)

## Dependencies

- AI SDK transcribe and @ai-sdk/openai (example/server only)
- scrollTo/scrollIntoView on own container (component)
- audio timeupdate / requestAnimationFrame (app side)

## Browser-only mechanisms

- Inline span with button role so text wraps across lines
- Hover styling
- Smooth scrolling of an overflow container
- Focus and tab-stop management by DOM
- data-state attribute styling hooks
- audio timeupdate event cadence

## Data shapes

- TranscriptionSegmentData: { text: string; startSecond: number; endSecond: number } (seconds from audio start)
- AI SDK transcribe result.segments (maybe empty) and result.text

## Examples on the page

- [object Object]
- [object Object]
- [object Object]
- [object Object]

## AI Elements equivalent

AI SDK Elements Transcription (components/ai-elements/transcription.tsx). segments, currentTime, onSeek and part names the same. Differences: no function-as-child (drop child or map TranscriptionSegment), segment is a span with button role not a button, without onSeek plain text, defaultCurrentTime added.

## Notes

Controlled by app time; plays nothing. Needs a height and own scroll (e.g. max-h-40 overflow-y-auto) to enable auto-scroll. Times are seconds.

## Unverified

- Exact opacity/color tokens for the three states not stated beyond primary, muted and fainter
- Install command not visible (requires sign-in)
