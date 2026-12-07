# Phase 34: Generated Image → GeneratedImage

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/generated-image |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/generated-image.md` |
| Kind | New kit component |
| Canvas exports | `GeneratedImage`, `GeneratedImageProps` |
| Tier and directory | molecule, `src/molecules/generated-image/` (a frame that composes the kit `Image` atom and the family's running words) |
| Docs page | `components/generated-image`, new |
| Depends on | 01 (the placeholder words run on `RunningText` from `src/molecules/trace/trace.running.tsx`, the family's one running treatment, DECISIONS section 7) |
| Unblocks | none |
| Size | M. One frame with three faces (placeholder, picture, error), a pure source encoder, a one-shot reveal judged through the tuning harness, an iOS announcement mechanism; no controls and no overlay |
| New capability needed | none |

## 1. What the shadcn component does

GeneratedImage shows a picture a model made, from the base64 string or the bytes an image
generation call returns, inside a frame that has the picture's aspect ratio from the start.
While the picture is being made the frame shows a placeholder with words; when it fails the
frame shows an error. Because the frame keeps its shape across the three faces, the layout
does not jump when the picture lands.

Parts:

- One exported component. The frame holds exactly one of: the placeholder (a light sweep
  plus shimmering words), the image, or the error visual (a broken-image icon and words).

States:

- generating: the placeholder, with the busy state set.
- done: the image, covering the frame.
- error: a red-tinted frame with a broken-image icon and a message.
- Implicit: with no state given, generating until base64 or bytes exist, then done.
- Error is also shown when the data fails to decode, or when the state says done and no
  data exists.

Behaviour rules:

- The status is derived from the data (component-owned) unless the app forces it (app-owned,
  usually mapped from a tool part's state).
- The source is a data URL built from the media type and the base64 string or the bytes;
  base64 wins when both exist. The media type defaults to PNG.
- The frame fills the width it is given; its height follows the aspect ratio, default square.
- The image covers the frame and is cropped, never stretched. Letterboxing is a local edit
  of the installed file.
- The image fades into focus once, and only when the reader saw it generating in this
  mount. An image present on load simply appears.
- Under reduced motion the sweep is hidden, the words hold still and the image appears with
  no effect.
- Children replace the placeholder words ("Generating image") or the error words ("The image
  couldn't be generated").
- The frame is a polite live region, so what replaces the placeholder (the error words or
  the image's alt) is announced. An empty alt adds nothing.
- With the AI SDK the result's base64 is a getter that JSON drops, so a server route must
  send `base64` and `mediaType` as plain fields. Tool part mapping (app-owned):
  input-streaming and input-available to generating, output-available to done,
  output-error to error with `errorText` as children.
- When image generation is a tool, the tool sends the model a one-line text through
  `toModelOutput` rather than the base64 (app-owned, server side).
- A Regenerate button in the chat demo is app-owned and disabled while generating.

Keyboard and accessibility:

- No interactive controls inside the component.
- `alt` is app-supplied; with none the image is decorative and skipped. It should describe
  what the picture shows, not repeat the prompt's instruction.
- The frame sets the busy state and shows "Generating image" while generating.
- Reduced motion removes the sweep, the shimmer and the focus-in.

Composed from and used with: no kit parts are named; the demos place it in Message, Chat,
Button, Dialog, Agent and Artifact, and the page relates it to Image Zoom, Aspect Ratio and
Skeleton. Dependencies: no animation library (the keyframes ship with the file); the AI SDK's
`generateImage`, `tool` and `useChat`, `@ai-sdk/openai` and `zod` appear in examples only.

Data it consumes: the AI SDK image result `{ base64, uint8Array?, mediaType }`, an optional
forced state, alt text, an aspect ratio string such as `16:9`, and `providerMetadata`, which
it accepts only so that spreading the SDK object leaks nothing onto the frame.

Unverified:

- The sweep and shimmer durations are not stated.
- The exact error icon and colours beyond "red tint" and "broken image" are not stated.
- The install command was behind sign-in, so the shipped keyframes were not read.

## 2. What Canvas has today

- `Image` atom: a remote `{ uri }` or bundled asset through `source`
  (`src/atoms/image/image.shared.tsx:58`), fit booleans with `cover` the default and
  `contain` first in precedence (`:59-72`, `fitOf` at `:105-113`), radius from the kit
  scale (`:77-78`), `alt` naming the image on every platform and an empty name meaning
  decorative (`:93-98`), anatomy parts `Frame` and `Image` on one node (`:123-124`). Naming
  goes through `imageLabel` and `namedImageRole` (`src/atoms/image/image.accessibility.ts:14-16`,
  `:23-25`), and `image.accessibility.ts` is already a listed platform mechanism
  (`test/design-rules-shells.test.ts:110`). The anatomy test pins `["Frame", "Image"]`
  (`test/anatomy-parts-data.test.tsx:36-37`). `Image` has no aspect ratio prop, no data
  source, no placeholder and no error face.
- `Skeleton` atom: the loading semantics the placeholder needs, `progressbar` role, a label
  defaulting to "Loading", busy state with the `aria-busy` alias
  (`src/atoms/skeleton/skeleton.shared.tsx:74-81`); the inner-hidden pattern for decorative
  blocks (`:91-95`). Both are module-local (`loadingA11y` and `innerHidden` are not exported),
  so a caller writes the same flags itself. The placeholder fill `innerFill(theme, "muted", "soft")` (`:103-105`);
  one shared opacity loop at 1200 ms (`:172-179`) that holds still under Reduce Motion
  (`:186-201`). Its shapes are fixed footprints (text, avatar, button, card, list, table,
  `shapeOf` at `:154-162`); none fills an aspect-ratio frame or carries words.
- `Video` atom: the kit precedent for a numeric aspect ratio prop
  (`src/atoms/video/video.shared.tsx:89-90`, default 16 / 9 at `:376`).
- `CardMedia`: a media region that takes `src?: string | number`
  (`src/molecules/card/card.shared.tsx:676`) and paints a sunken well
  (`createCardMedia`, `:735-790`). `Avatar` and `MediaObject` take the same `src` shape
  (`src/atoms/avatar/avatar.shared.tsx:103`, `src/molecules/media-objects/media-objects.shared.tsx:119`).
- Motion: `supportsNativeDriver` (`src/style/motion.ts:54`) and `useReducedMotion`
  (`:183`); the one-shot fade precedent is `Reveal` (`src/atoms/reveal/reveal.shared.tsx:179-197`).
- Live pair precedent: `accessibilityLiveRegion="polite"` with `aria-live="polite"`
  (`src/molecules/alert/alert.shared.tsx:299-300`). iOS has no live region;
  `AccessibilityInfo.announceForAccessibility` is the kit's spoken path there
  (`src/organisms/drag-drop/drag-drop.shared.tsx:228`, `src/charts/shared/chart-inspect.tsx:126`).
- Inks: `destructiveText(tokens)` for error words on neutral surfaces
  (`src/style/destructive-text.ts:5-7`).
- Glyphs: `image` exists (`src/atoms/icon/icon.glyphs.ts:994`); there is no broken-image
  glyph. `image-off` is in lucide-static's `icon-nodes.json`, which the icon generator reads
  (`tools/icongen/generate.ts:24`); `tools/icongen/icons.ts:145-147` is the Media category.
- Docs photos: `/video-sample.jpg` is a bundled docs photo (`docs/src/core/photos.ts:29`),
  and `PHOTO_COMPONENTS` (`:155`) lists the components whose `src` strings the docs resolve
  to that bundle on native.
- Nothing decodes base64 or encodes bytes in `src/` today, and there is no `btoa` use.

Missing: the frame with a fixed aspect ratio, the data-URL source, the three faces, the
reveal, the live announcement, and the broken-image glyph.

## 3. Conversion decisions

| shadcn | Canvas |
|---|---|
| `GeneratedImage` frame | `GeneratedImage` root `View`, FILL (`useFillStyle`), `aspectRatio` style from the prop |
| `base64` | `base64?: string`, same name so the SDK object spreads |
| `uint8Array` | `uint8Array?: Uint8Array`, same name; encoded by a pure function in `generated-image.logic.ts` |
| `mediaType` (default `image/png`) | `mediaType?: string`, same default |
| (URL image, "use a plain img") | `src?: string \| number`, the kit's media source shape (`CardMedia`, `Avatar`), so a stored or file URI needs no base64 round trip |
| `alt` | `alt?: string`, passed to the kit `Image`; empty means decorative |
| `aspectRatio` `"16:9"` string | `aspectRatio?: number` (width over height, default 1), the `Video` precedent |
| `state="generating"` | `running` |
| `state="error"` | `error` |
| `state="done"` | no prop; derived from a source being present (DECISIONS section 3.3: no prop means done) |
| implicit state | derived: no source shows the placeholder, a source shows the picture |
| done with no data | the app passes `error`; with no source and no status the face is the placeholder |
| decode or load failure | internal `failed` state from `Image`'s `onError`, reset when the source changes; shows the error face |
| `children` (replacement words) | `children?: string`, replaces the placeholder or the error words |
| `providerMetadata` | dropped: the props interface does not declare it, and the root forwards no unknown props, so a spread leaks nothing |
| `className` | dropped (no style restyling); the bounds come from the layout parent |
| `data-state`, `data-slot` | dropped (no DOM attributes) |
| object-cover | `Image cover` (the default fit) |
| object-contain via file edit | `contain` boolean, the `Image` vocabulary and precedence |
| light sweep keyframe | dropped; the placeholder is a still muted well (the same reason the running sweep is replaced, DECISIONS section 7) |
| shimmering words | `RunningText` around the words (phase 01), the shared opacity loop |
| blur focus-in reveal | an opacity fade on `Animated` with the native driver; the blur is dropped (no cross-platform animated filter) |
| prefers-reduced-motion | `useReducedMotion` (`src/style/motion.ts:183`); `RunningText` holds still on its own |
| `aria-live` frame | live pair on the root (Alert precedent); iOS speaks through `announceForAccessibility` in a listed mechanism file |
| `aria-busy` | the placeholder node takes Skeleton's loading semantics, written in the shell (Skeleton's helpers are module-local): `progressbar`, label = the words, busy |
| broken-image icon | new glyph `imageOff` from lucide `image-off` |
| Regenerate button | app-owned, outside the component |
| tool-part state mapping | app-owned, shown in the docs and section 9 |
| SDK `base64` getter dropped by `JSON.stringify` | app-owned: the route sends `base64` and `mediaType` as plain fields; said in the Usage prose |
| `toModelOutput` one-line model output | dropped: a server concern of the app's tool, nothing to draw |
| AI SDK `generateImage`, `tool`, `useChat`; `@ai-sdk/openai`, `zod` (examples only) | dropped: the kit imports no SDK; the docs prose shows the result object being spread |
| demos inside Message, Chat, Button, Dialog, Agent, Artifact | section 9's `body` row; no kit component imports `GeneratedImage` |
| related Image Zoom, Aspect Ratio, Skeleton | not composed: `Image` draws the picture, `aspectRatio` is a layout style, Skeleton lends its fill and semantics (section 12) |
| no animation library, keyframes in the file | the kit's own machinery: `RunningText`'s loop and `Animated` (section 7) |
| `img` with data URL | kit `Image` with `source={{ uri }}`; React Native Image accepts data URIs on all three platforms |
| CSS `aspect-ratio` | React Native's `aspectRatio` layout style on the root |
| Composed from: none | composes `Image` and `RunningText` |

Export name: `GeneratedImage`, from DECISIONS section 2. It cannot be `Image`, which the kit
already exports (`src/atoms/image/image.shared.tsx:119`).

One component, no parts: the shadcn component is already one export, and its faces are
mutually exclusive states of one frame.

State ownership: the app owns the source and the forced status (`running`, `error`). The
component owns only `failed` (an image that would not load) and `sawRunning` (whether this
mount showed the placeholder, which gates the reveal).

Browser-only mechanisms and their replacements: keyframes become an `Animated` fade plus the
shared loop; `aspect-ratio` becomes the RN layout style; the data-URL `img` becomes the kit
`Image`; `prefers-reduced-motion` becomes `useReducedMotion`; `aria-live` becomes the live
pair plus the iOS announcement; the blur filter is dropped.

## 4. Canvas API

```tsx
import type { LayoutStyle } from "../../style/sizing.js";

export interface GeneratedImageProps {
  /**
   * The picture, base64-encoded, as an image generation result returns it. Wins over
   * `uint8Array` and `src`. A value that already starts with `data:` is used as is.
   */
  base64?: string;
  /** The picture's bytes, used when there is no `base64`. Wins over `src`. */
  uint8Array?: Uint8Array;
  /** The picture's media type, combined with `base64` or `uint8Array` into a data URI. Default `image/png`. */
  mediaType?: string;
  /**
   * A picture that already has an address: a remote or file URI string, or a bundled
   * asset from `require(...)`. Used when there is no `base64` and no `uint8Array`.
   * Prefer it for large pictures (section 12).
   */
  src?: string | number;
  /**
   * What the picture shows, read by screen readers and announced when it replaces the
   * placeholder. Empty or absent makes the picture decorative.
   */
  alt?: string;
  /** Width over height of the frame, kept on every face so nothing jumps. Default 1 (square). */
  aspectRatio?: number;
  // Status (pick one; precedence error, running). With neither, the face follows the
  // data: a source shows the picture, no source shows the placeholder.
  /** Status: the picture is being made. Shows the placeholder and sets the busy state, even when a source is present. */
  running?: boolean;
  /** Status: the picture could not be made. Shows the error face; wins over `running`. */
  error?: boolean;
  // Fit (pick one; default cover; precedence contain, cover). The Image atom's fit words.
  /** Fit: show the whole picture inside the frame, letterboxed. */
  contain?: boolean;
  /** Fit: fill the frame, cropping the overflow. The default. */
  cover?: boolean;
  /**
   * Replaces the built-in words: "Generating image" on the placeholder, "The image couldn't
   * be generated" on the error face. Pass the SDK's `errorText` with `error`, or a
   * localised string.
   */
  children?: string;
  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width: the parent layout container provides the bounds. */
  style?: LayoutStyle;
}

/** A picture a model made, in a frame that keeps its shape while it generates, lands or fails. */
export declare function GeneratedImage(props: GeneratedImageProps): JSX.Element;
```

Axes and precedence:

- Status: `error`, then `running`. Neither: derived from the data. `running` and `error` are
  app-controlled values and may be passed `false`.
- Source: `base64`, then `uint8Array`, then `src`.
- Fit: `contain`, then `cover`; default cover (the `Image` atom's order, `fitOf` at
  `src/atoms/image/image.shared.tsx:105-113`, restricted to the two fits that suit a
  generated picture).
- Face: status `error` or internal `failed` shows the error face; `running` shows the
  placeholder; otherwise a source shows the picture and no source shows the placeholder.

Controlled and uncontrolled: there is no interactive state. The status is either controlled
(`running`, `error`) or derived; the `failed` flag is internal and clears when the resolved
source string changes.

Callbacks: none. The component reports nothing; the app already knows the status it passed.

Sizing: FILL. The root takes `useFillStyle` (`src/style/sizing.ts:244-252`) plus
`aspectRatio`, so its height follows its width. No measure axis: a generated picture is
media, not a field, and its cap is a `Container` step around it, as the docs examples show.

Examples:

```tsx
// A tool part from the AI SDK, mapped by the app.
<GeneratedImage
  base64={part.output?.base64}
  mediaType={part.output?.mediaType}
  running={part.state === "input-streaming" || part.state === "input-available"}
  error={part.state === "output-error"}
  alt="A lighthouse on a cliff at dusk"
  aspectRatio={16 / 9}
>
  {part.state === "output-error" ? part.errorText : undefined}
</GeneratedImage>
```

```tsx
// A stored picture, letterboxed in a square frame inside a capped column.
<Container xs start>
  <GeneratedImage src={file.uri} alt="Product shot on white" contain />
</Container>
```

```tsx
// Localised placeholder words while generating.
<GeneratedImage running aspectRatio={3 / 2}>Bild wird erstellt</GeneratedImage>
```

## 5. Anatomy and look

Anatomy parts, in order: `Frame`, `Placeholder`, `Image`, `Error`. Each part registers only
while its face is mounted, so the Usage example (a picture) registers `Frame` and `Image`;
the anatomy test case renders each face (section 10). The `Image` part is the kit `Image`
measured through `AnatomyPart` with `part` (`src/style/anatomy.tsx:114`), taken before the
component's `AnatomyScope` (`:99-102`) so the atom's own `Frame` and `Image` do not register
twice.

Metrics (tokens and roles from `plans/ai-chat/briefs/kit-parts.md` sections 5.1 and 5.4):

- Frame: FILL width, `aspectRatio` from the prop, radius `shape.web.card` 16
  (`src/style/tokens.ts:873`), 1 px `border` hairline (`--ln`), `overflow: hidden` so the
  picture is clipped to the radius. The hairline sits on the frame on every face, as the
  hand-off's card border does (Card renderer, `kit-parts.md` 5.4).
- Placeholder: an absolute-fill well, fill `innerFill(theme, "muted", "soft")` (Skeleton's
  placeholder fill, `src/atoms/skeleton/skeleton.shared.tsx:103-105`); content centred,
  padding 14 16 (the Alert's padding, `kit-parts.md` 5.4, `cv-kit-overlays.js:52-54`); the
  words in the `small` role (13) weight 500, ink `foreground`, at most two lines, wrapped in
  `<RunningText running>` with phase 01's table (`TRACE_RUNNING`, period 1400, floor 0.6).
  The ink is `foreground` for the reason phase 01 gives its running title: at the 0.6 floor a
  `muted-foreground` word falls short of 4.5:1. Phase 01 pins `foreground` at the floor on
  `background` and `card` only, so this phase adds the same check on the `muted` well
  (section 10).
- Picture: the kit `Image` filling the frame (`width="100%"`, `height="100%"`), `cover` or
  `contain`; under `contain` the letterbox shows the frame's `muted` well behind it, so the
  spare space reads as the frame, not as a hole.
- Error face: fill `destructive-soft` (the hand-off's `--bad` wash); a column centred with
  gap 12 and padding 14 16 (the Alert's icon gap and padding, `kit-parts.md` 5.4); the `imageOff` glyph at
  18 (the Alert's icon size) with the Icon `destructive` tone, decorative; the words in the
  `small` role (13) weight 400, ink `destructiveText(tokens)`
  (`src/style/destructive-text.ts:5-7`), centred, at most three lines.

Skins: `webSkin` holds the metrics above; `iosSkin` and `androidSkin` alias it. Neither
platform ships a control for this job, so under design-language rule 4 the native skin is
the web look in the platform's face (DECISIONS section 6). No part is injected (the only
composed atom, `Image`, is not divergent), so the three entries call `createGeneratedImage`
with the same skin and no parts, and there is no `platform-skins.ts` registration.

Solid and glass: the frame is media, not a panel. It paints no pane: in glass mode the well
uses `innerFill`, which becomes an ink tint over whatever material holds it, and the error
wash is already translucent. Solid mode renders the same tree. The materials manifest
records `["inherited"]` (the `Image` row precedent, `tools/materials/manifest.ts:29`).

Hand-off: the v4 hand-off does not draw a generated image (no slug in
`tools/v4/handoff/canvas-docs.js`). It is drawn from the hand-off vocabulary and filed as a
repository component (`tools/v4/repository-components.ts`), which the parity tooling treats
as having no hand-off counterpart (`plans/ai-chat/briefs/kit-conventions.md` section 10.5).

## 6. Behaviour

State machine for the face, evaluated each render:

1. `error` or `failed`: error face.
2. `running`: placeholder.
3. A resolved source: picture (the placeholder stays mounted under it until the reveal
   ends, then unmounts).
4. Otherwise: placeholder.

Status: `statusOf(p)` in the shell is the exported first-match chain (`error`, then
`running`), registered as an axis (section 8). The face is then computed from destructured
locals (`faceOf(status, hasSource, failed)`), never from a chain on the props object, so the
resolver scan (`tools/axes/resolver-sites.ts`) reads only `statusOf`. The fit booleans go
straight to the kit `Image`, whose own `fitOf` resolves them, so this component has no fit
resolver.

Source resolution (pure, `generated-image.logic.ts`): `sourceOf(base64, bytes, src)` returns
`{ uri: dataUri(mediaType, base64) }` when `base64` is a non-empty string,
`{ uri: dataUri(mediaType, bytesToBase64(uint8Array)) }` when `uint8Array` has bytes,
`{ uri: src }` for a string `src`, the number itself for a bundled asset, else `null`.
`dataUri` passes a value starting `data:` through untouched. The URI is memoised on
`[base64, uint8Array, mediaType, src]` so a large string is built once per source, not per
render.

`failed`: set by the kit `Image`'s `onError`; cleared in an effect keyed on the resolved
URI (or asset number). A new source after a failure is tried again.

Streaming: the picture does not stream. `running` with a source present keeps the
placeholder (an app that regenerates keeps the old bytes until the new ones arrive).

Reveal gating: `sawRunning` is a ref set when the placeholder face renders. When the face
moves to picture and `sawRunning` is true, the picture mounts at opacity 0 over the
placeholder and fades in on the `Image`'s `onLoad`; when false, it mounts at opacity 1 and
the placeholder is never drawn.

Keyboard map: none. Nothing in the component takes focus.

Roles, labels and live regions:

- Root: the live pair, `accessibilityLiveRegion="polite"` and `aria-live="polite"`
  (`src/molecules/alert/alert.shared.tsx:299-300`), so on Android and the web the content
  that replaces the placeholder is announced.
- Placeholder: `accessibilityRole="progressbar"`, `accessibilityLabel` = the words,
  `accessibilityState={{ busy: true }}` and `aria-busy`, the flags Skeleton's module-local
  `loadingA11y` sets (`src/atoms/skeleton/skeleton.shared.tsx:74-81`), written in this shell;
  the visible words sit in an inner view with the flags of Skeleton's `innerHidden` (`:91-95`)
  so they are read once.
- Picture: the kit `Image` named by `alt`; an empty `alt` is decorative.
- Error face: the words are plain text; the glyph is decorative.
- iOS: React Native has no live region on iOS, so `generated-image.accessibility.ts` exports
  `announcesTransitions = Platform.select({ ios: true, default: false })`. When true, the
  shell calls `AccessibilityInfo.announceForAccessibility` with the alt (on the picture,
  only when non-empty) or the error words, once per transition away from the placeholder.
  Android does not announce there, because its live region already speaks; the web's
  `announceForAccessibility` is empty (DECISIONS section 3.10). The file is added to
  `PLATFORM_MECHANISMS` (`test/design-rules-shells.test.ts:100-113`).

Pointer versus touch: no difference; nothing is pressable.

Phone presentation: none; the frame fills its parent at every width.

## 7. Motion

- Placeholder words: `RunningText` (phase 01), the one shared opacity loop on `LoopView`,
  period 1400 and floor 0.6 from `TRACE_RUNNING` in `src/molecules/trace/trace.motion.ts`.
  This phase adds no loop of its own. The light sweep is dropped (section 3).
- Reveal: `Animated.timing` of opacity 0 to 1 on the picture's wrapper, `useNativeDriver:
  supportsNativeDriver` (`src/style/motion.ts:54`), started from `onLoad`, as `Reveal`
  drives its one-shot (`src/atoms/reveal/reveal.shared.tsx:179-197`). Duration 350 ms and
  curve `Easing.bezier(0.2, 0.8, 0.2, 1)`, the hand-off's brisk reveal (`cvRev` at `.35s`,
  `tools/v4/handoff/cv-kit-code.js:38`). Only the opacity and the timing are taken: the
  hand-off's 16 px travel is not, because the picture fills a fixed, clipped frame. The table
  `GENERATED_IMAGE_REVEAL = { duration: 350, easing: [0.2, 0.8, 0.2, 1] }` lives in
  `src/molecules/generated-image/generated-image.motion.ts`, which holds nothing else.
  At the end of the fade the placeholder unmounts. The animation is stopped on unmount.
- Reduce Motion: `useReducedMotion` true means the picture mounts at opacity 1 with no fade
  and the placeholder unmounts on `onLoad`; `RunningText` holds its words still on its own.
- Tuning harness (DECISIONS section 7 names this placeholder): record a reference card for
  the reveal from the v4 hand-off's brisk `cvRev` (`tools/v4/handoff/cv-kit-code.js:38`,
  keyframes at `Canvas v4.0.0 Component.dc.html:92`), since the look and motion are the
  hand-off's and shadcn.io is only the behaviour reference; the placeholder words reuse phase
  01's running card and add no number. Add `generated-image.motion.ts` to `.tuning-harness.json`
  `sources` (`.tuning-harness.json:4-20`) and `/testing/generated-image` to `harness.routes`
  (`.tuning-harness.json:193-200`); create the harness trio
  `docs/src/app/(home)/testing/generated-image.tsx`, `smoke/src/testing/generated-image.tsx`
  (`GeneratedImageBody`) and `smoke/src/app/testing/generated-image.tsx` (the FlowEditor trio
  is the model, `docs/src/app/(home)/testing/flow-editor.tsx:1-11`); and log a harness row
  and then a shipped-surface row in `tools/native/liquid-motion.md` against
  `components/generated-image` before a push.

## 8. Work breakdown

1. Size baseline (DECISIONS section 10). Run `bun run build` and `bun run check-size` before
   any change and note the three whole-kit gzip figures against `JS_MAX_GZIP`
   (`scripts/check-size.ts:153`).
2. Glyph: add `image-off` to the Media category in `tools/icongen/icons.ts`
   (`:145-147`), run `bun run icons:gen`; confirm `imageOff` in
   `src/atoms/icon/icon.glyphs.ts`.
3. Logic: create `src/molecules/generated-image/generated-image.logic.ts` with
   `dataUri(mediaType, base64)`, `bytesToBase64(bytes)` (a pure table encoder; no `btoa`,
   which React Native does not guarantee), `sourceOf(base64, bytes, src)` and
   `faceOf(status, hasSource, failed)` returning `"error" | "placeholder" | "picture"` (an
   internal union, never a prop). Both take values, not the props object (section 6).
4. Motion table: create `generated-image.motion.ts` with `GENERATED_IMAGE_REVEAL`.
5. Accessibility mechanism: create `generated-image.accessibility.ts` with
   `announcesTransitions`, and add its path to `PLATFORM_MECHANISMS` in
   `test/design-rules-shells.test.ts`.
6. Shell: create `generated-image.shared.tsx` with `GeneratedImageProps`, the skin
   interface, the exported `statusOf(p)` (`if (p.error) return "error"; if (p.running) return
   "running"; return null;`), `createGeneratedImage(skin)`: root `View` with FILL
   (`useFillStyle("GeneratedImage")`), `aspectRatio`, live pair
   and anatomy `Frame`; the placeholder node with Skeleton's loading semantics and
   `RunningText` (imported by path from `../trace/trace.running.js`); the picture as the
   kit `Image` in an `Animated.View` absolute fill; the error face with `Icon imageOff`.
   The default words live in one `GENERATED_IMAGE_WORDS` constant.
7. Styles: create `generated-image.styles.ts` with `webSkin` and `iosSkin = webSkin`,
   `androidSkin = webSkin`.
8. Entries: `generated-image.tsx`, `.ios.tsx`, `.android.tsx`, each
   `createGeneratedImage(<skin>)` and re-exporting `GeneratedImageProps`; JSDoc summary on
   the web export.
9. Barrel: `src/molecules/index.ts` adds `export * from "./generated-image/generated-image.js";`.
10. Docs page source: `src/molecules/generated-image/generated-image.md` with Usage (a
   `src` picture in a `Container xs start`), Variants: Generating (`running`, no source),
   Custom words, Reveal (a `Ticker` with `values={[true, false]}`, `interval={3000}`,
   `restIndex={1}` driving `running`; `docs/src/core/live-state.tsx:184`), Error (`error`
   with the SDK's error text), Aspect ratio (`aspectRatio={16 / 9}`), Contain; Do and Don't:
   pass `alt` that describes the picture versus the prompt text; a `Container` step versus
   a sized wrapper. Every example that shows a picture uses `src="/video-sample.jpg"` with
   an `alt` that describes it ("An abstract field of drifting colour": the file is the
   computed gradient poster `tools/videogen/generate.mjs` makes); the
   base64 path, the plain-field rule for the SDK result and the tool-part mapping are
   described in the Usage prose (section 12).
11. Docs registration: `ENTRIES` row `{ slug: "generated-image", name: "GeneratedImage",
    category: "Molecules" }` in `docs/src/core/data/components.ts`, directly after the
    `sandbox-run` row and before `flow-editor` (`:11`); under Surfaces & data in
    `docs/src/data/nav.config.json`,
    `{ "slug": "generated-image", "label": "GeneratedImage", "icon": "image" }` directly after
    the `sandbox-run` entry and before `board` (`docs/src/data/nav.ts:9-11` maps the icon); `GeneratedImage` added to the kit import of
    `docs/src/core/live-scope.ts` and to `LIVE_SCOPE` (`:159`); `"GeneratedImage"` in `PHOTO_COMPONENTS`
    (`docs/src/core/photos.ts:155`).
12. Repository filing in `tools/v4/repository-components.ts`: in `REPOSITORY_COMPONENTS`
    (`:42-50`), directly after the `sandbox-run` entry and before `flow-editor`:
    `"generated-image": { section: "Surfaces & data", after: "sandbox-run", props:
    "GeneratedImageProps", tier: "molecule", spec: { k: "alt=An abstract field of drifting
    colour;src=/video-sample.jpg;@Status:-|running|error;contain?", an: ["Frame",
    "Placeholder", "Image", "Error"], kb: "none", w: "fill" } }`. No `REPOSITORY_KEYBOARD`
    row (`none` is a hand-off key). In `REPOSITORY_CARDS`, on `c-agent-output`, append
    `"generated-image"` to `links` and `"GeneratedImage"` to `groupNames`; the scene in
    `docs/src/sections/data.tsx` stays as it is (a picture would take over a scene of what
    an agent made). Then `bun run v4:specs` and `bun tools/v4/derive-showcase.ts`.
13. Public API: `tools/api/manifest.ts` entries for `GeneratedImage` (component) and
    `GeneratedImageProps` (type), beside `Image` (`:90-91`); `bun run check:api
    --write-snapshot`, then `bun run check:api`.
14. Materials: `tools/materials/manifest.ts` entry in the form of the `Image` row
    (`tools/materials/manifest.ts:29`): `{"name": "GeneratedImage", "tier": "molecules",
    "family": "generated-image", "docsRoute": "components/generated-image", "roles":
    ["inherited"], "target": "I picture pixels, placeholder well and error wash; no pane",
    "unpaintedVariants": "No independent pane in any face; the well and the wash are inner
    fills over whatever holds the frame.", "verification": ["inherited-composition",
    "semantic-state"]}`; `bun run check:materials`.
15. Interactions: add `"generated-image"` to `inventory` in `tools/interactions/registry.ts`
    (`:5`) and the evidence row `{ id: "generated-image-faces", components:
    ["generated-image"], layer: "unit-web", file: "test/generated-image.test.tsx", test:
    "shows the error face when the image fails to load, and retries a new source" }` (the
    form of `tools/interactions/registry.ts:17`); add the state recipe in
    `e2e/support/state-recipes.ts` as `"generated-image": { static: true, reason: "A picture
    in a frame: it takes no input, and its faces are props." }` (the Image row, `:2047`). The
    shell reads no `useHover`, has no pressable or tab stop, and hands no `disabled` to a part.
16. Audit plan: `tools/audit/plan-specifics.ts` row: slug `generated-image`, families
    `["media-identity"]`, native `"shared"` (no platform part is injected; the `Icon` row,
    `tools/audit/plan-specifics.ts:199`, is the form), specifics naming the three faces, the
    reveal gate and the iOS announcement.
17. Axes: `tools/axes/registry.ts`: import `statusOf as generatedImageStatus` from
    `../../src/molecules/generated-image/generated-image.shared.tsx` and add
    `subject({ id: "GeneratedImage.status", components: ["GeneratedImage"], pages:
    ["generated-image"], resolver: "src/molecules/generated-image/generated-image.shared.tsx#statusOf",
    members: ["error", "running"], resolve: generatedImageStatus })` in the form of
    `Avatar.shape` (`tools/axes/registry.ts:214`). If the scan also reports `sourceOf` (a
    source precedence over data, not a styling choice), list it in `tools/axes/not-axes.ts`
    with that reason. Run `bun run axes:record`.
18. Shape roles: add `"molecules/generated-image": ["card"]` to `COMPONENT_ROLES` in
    `tools/tokens/shape-roles.ts` (`:360`), then `bun run designmd:gen`. Every text is the
    `small` role (13), so `tools/tokens/type-roles.ts` takes no entry.
19. Platform references: a `PLATFORM-REFERENCES.md` row beside the chat row
    (`PLATFORM-REFERENCES.md:119`): `| generated-image | Shared | Built | (none: iOS has no
    generated-picture control; an app shows a picture in an image view) | (none: Material 3
    has no generated-image component) | [generated-image (Web)](https://www.shadcn.io/ui/generated-image)
    (shadcn.io Generated Image: a frame that keeps the picture's ratio while it generates) |`.
20. Motion harness: the trio, the tuning source and the `harness.routes` entry of section 7,
    the `JOURNEYS` row `{ route: "/testing/generated-image", title: "GeneratedImage",
    description: "Placeholder, reveal and error faces" }` in `smoke/src/catalog/journeys.ts`
    (after the FlowEditor row, `:15`), and the harness and shipped-surface evidence rows.
21. Tests: section 10.
22. Generated references: `bun run docs:gen`, `bun run agent-docs:gen`.
23. Size. Build and measure again; report the delta of the three whole-kit figures. Raise
    `JS_MAX_GZIP` in the same commit, in the file's before-and-after comment form, only if the
    kit crosses it. `NAMED_IMPORT_BUDGETS` gains no entry.
24. Changeset `.changeset/generated-image.md`, `minor`: "Add GeneratedImage, a new public
    molecule: a frame that keeps a picture's aspect ratio while a model generates it, shows
    it from base64, bytes or a URI, and shows an error when it fails. Minor justification: a
    new public component (GeneratedImage) with its props type."
25. Verify with section 10, and end the report with the Preview block for
    `components/generated-image`.

## 9. Chat integration

A generated picture reaches a thread through phase 08's row `body` slot. The app maps the
tool part as in section 4 and passes the component as the row body:

```tsx
{ id: part.toolCallId, role: "assistant", content: "", body: (
  <Container xs start>
    <GeneratedImage
      base64={part.output?.base64}
      mediaType={part.output?.mediaType}
      running={part.state !== "output-available" && part.state !== "output-error"}
      error={part.state === "output-error"}
      alt={pictureDescription}
    >
      {part.errorText}
    </GeneratedImage>
  </Container>
) }
```

`pictureDescription` is the app's own description of what the picture shows; the prompt's
instruction is not an alt text (section 1).

Nothing in Chat changes in this phase.

## 10. Tests and verification

`test/generated-image.test.tsx`:

- "derives the placeholder with no source and the picture with one": no props shows the
  progressbar node named "Generating image" with busy set; `src` shows an image.
- "error wins over running, and running wins over a source": the status precedence.
- "base64 wins over bytes, and bytes win over src": the URI passed to the image.
- "encodes bytes to the same base64 as a known vector": `bytesToBase64` against fixed
  vectors (empty, one, two and three bytes, and a PNG signature).
- "passes a data URI through": `dataUri` leaves a `data:` value untouched.
- "shows the error face when the image fails to load, and retries a new source": fire
  `onError`, then rerender with a new `base64`.
- "children replace the placeholder and the error words".
- "contain letterboxes and cover is the default": the fit passed to `Image`.
- "fades the picture in only after the placeholder was seen": with `running` then a
  source, the wrapper starts at opacity 0 and an `Animated.timing` runs on `onLoad`; a
  first render with a source starts at opacity 1.
- "holds still and skips the fade under Reduce Motion".
- "marks the frame as a polite live region": the live pair on the root.
- "announces the alt on iOS after the placeholder": with the mechanism mocked to iOS,
  `announceForAccessibility` is called once with the alt, and not for an empty alt.
- "renders the same tree in solid and glass, apart from the inner fill".
- "keeps the placeholder words at 4.5:1 on the well at the loop's floor": for both schemes
  and the five palettes, `foreground` at `TRACE_RUNNING.floor` composited over the solid
  `muted` well (`alpha`, `composite`, `contrastRatio`, `src/style/color.ts:10`, `:162`,
  `:179`), the check phase 01 makes on `background` and `card`.

Registry tests: a row in `test/skins-smoke.test.tsx` (beside `Skeleton`, `:165`); anatomy
cases in `test/anatomy-parts-data.test.tsx` for the picture (`["Frame", "Image"]`), the
placeholder (`["Frame", "Placeholder"]`) and the error face (`["Error", "Frame"]`); the
`GeneratedImage.status` subject in `test/axes.test.ts` through the refreshed fixture.

Focused commands:

```bash
bun test ./test/generated-image.test.tsx ./test/skins-smoke.test.tsx ./test/anatomy-parts-data.test.tsx ./test/axes.test.ts ./test/icon-glyphs.test.ts
bun test ./test/design-rules-shells.test.ts ./test/design-rules-source.test.ts ./test/design-rules-shape.test.ts ./test/platform-references.test.ts
bun test ./tools/audit/state-recipes.test.ts ./tools/audit/checklists.test.ts ./tools/docgen/doc-structure.test.ts
bun test ./test/docs-showcase.test.ts ./test/detail-specs.test.ts ./test/detail-presentation.test.ts ./test/docs-library.test.ts ./test/docs-rooms.test.ts ./test/docs-navigation.test.ts ./test/docs-platform-content.test.ts
bun run check:api && bun run check:materials && bun run check:interactions && bun run v4:specs:check && bun run check:docs-components
bun run typecheck && bun run --cwd docs typecheck
bun run --cwd docs check:nav && bun run --cwd docs check:skins
```

Visual matrix: web, iOS and Android; light and dark; solid and glass; phone and desktop
widths. Check the placeholder words against the well at the loop's floor, the error wash
and ink, the letterbox under `contain`, the hairline over the clipped corners on Android,
and the reveal recorded through a full cycle on the Reveal example. Open
`components/generated-image` and the Agent output card on the Data page.

## 11. Acceptance criteria

- [ ] `GeneratedImage` and `GeneratedImageProps` are exported from all three entries and the
      package root.
- [ ] Status is `running` and `error` booleans with `error` first; no `state` prop.
- [ ] Source precedence is base64, bytes, src; a `data:` value passes through.
- [ ] Spreading `{ base64, mediaType, providerMetadata }` compiles only through the declared
      props, and nothing unknown reaches the host node.
- [ ] The frame is FILL with the given aspect ratio on every face, default square.
- [ ] A load failure shows the error face and a new source retries.
- [ ] The placeholder is a progressbar named by its words with busy set; the picture is
      named by `alt` or decorative.
- [ ] The root is a polite live region; iOS announces the alt or the error words once.
- [ ] The placeholder words run on `RunningText`; no second loop exists.
- [ ] The reveal plays only after the placeholder was seen, with the table's duration and
      curve, and never under Reduce Motion.
- [ ] `generated-image.motion.ts` is a tuning source with a shipped-surface evidence row.
- [ ] No `Platform.OS` in the shell; the mechanism file is listed.
- [ ] Materials entry `inherited`; solid and glass trees differ only in the inner fill.
- [ ] The docs page, nav entry, live scope, photo resolution, repository spec and the
      `c-agent-output` link and group name are in place, and the generators were run.
- [ ] API manifest, interactions inventory and evidence, state recipe, plan row, axes
      subject, shape role, platform reference row, skins smoke row and anatomy cases are
      added.
- [ ] The harness trio, the `harness.routes` entry and the `JOURNEYS` row exist.
- [ ] The three whole-kit gzip figures are measured before and after and stay under
      `JS_MAX_GZIP`, or the ceiling is raised in the same commit; `NAMED_IMPORT_BUDGETS` is
      unchanged.
- [ ] Changeset `minor` names only `@nannier/canvas`.
- [ ] The report ends with the Preview block for `components/generated-image`.

## 12. Risks and open questions

- **Dependency on phase 01.** DECISIONS lists this phase with no dependency, but its
  placeholder words use the family's running treatment, which phase 01 owns. Decision:
  depend on 01 and import `RunningText`; a private loop would be a second running
  treatment, which DECISIONS section 7 rules out.
- **Large data URIs on native.** A 1024 px PNG is around 1 to 2 MB of base64, copied across
  the bridge as a string. Decision: accept it for the SDK's default path, and document `src`
  with a file URI for large or many pictures. A native file write is app work (DECISIONS
  section 3.9).
- **`onLoad` for data URIs.** The reveal starts on `onLoad`. Decision: the test pins the call
  path, and the visual pass checks that the fade starts on all three platforms. If one
  platform never fires `onLoad` for a data URI, start the fade on mount for that source
  type, through the mechanism file.
- **Aspect ratio as a number.** shadcn takes `"16:9"`. Decision: a number, as `Video` takes
  it, because a string would be a second vocabulary and a parse step; the docs show
  `16 / 9`.
- **No Skeleton reuse.** `Skeleton` has no frame-filling shape and carries no words.
  Decision: draw the well with Skeleton's fill and loading semantics rather than add a
  frame shape to `Skeleton` for one caller.
- **The light sweep.** Dropped with the running sweep (DECISIONS section 7). If phase 01
  proves a `react-native-svg` sweep, this placeholder takes it through `RunningText` with no
  change here.
- **Docs cannot show base64 live.** A real generated picture is megabytes of text in a
  fence. Decision: examples use `src`, the Usage prose and the JSDoc show the SDK spread,
  and the unit tests cover base64 and bytes.
- **Android live region on a container.** Android announces a changed live region from its
  content; a picture named only by `alt` may be read as "image" with the name. Decision:
  accept the platform's phrasing; check it in the visual pass.
- **Anatomy part names.** `Placeholder` and `Error` are new part names. Decision: keep them;
  they are the shadcn faces' plain names, and the anatomy test pins each face.
- **Always on, with no way off.** The root's polite live region, the frame's hairline and
  radius, and the reveal after a seen placeholder (Reduce Motion is its only off switch).
  Decision: keep them; each is part of the job, and no shadcn.io prop turns one off.
- **Done with no data.** shadcn shows the error face when its state says done and no data
  exists. Canvas has no done prop, so a frame with no source and no status shows the
  placeholder. Decision: the app passes `error` for that case (section 3).
- **Not verified.** The shadcn sweep and shimmer durations and its exact error glyph and
  colours (the page does not state them); whether React Native's `Image` fires `onLoad` for
  a data URI on iOS, Android and the web; how TalkBack phrases a live region whose new
  content is a named image; whether React Native Web keeps `aspectRatio` on a FILL root in
  every docs stage; whether the axes scan reports `sourceOf`.
