# shadcn.io facts: Generated Image

Behaviour reference only. Source page: https://www.shadcn.io/ui/generated-image (read 2026-12-05; fetched: true). Kind on shadcn.io: **component**.
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

Shows a picture a model made, from the base64 or bytes the AI SDK generateImage returns, in a frame with a fixed aspect ratio. While generating the frame shows a shimmering placeholder with text, on failure it shows an error frame, and because the frame has the picture's shape from the start the layout does not jump when the image lands. For an already-URL image use a plain img.

## Parts and props

### GeneratedImage

Single exported component: a div frame (data-slot generated-image, data-state) containing a placeholder (sweep of light plus shimmering words) or the image or an error visual. Fills the width given and takes height from aspectRatio.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `alt` | `string` | "" | Describes the image for screen readers; empty alt means decorative. |
| `aspectRatio` | ``${number}:${number}`` | "1:1" | Width to height, as generateImage takes it (e.g. 16:9, 3:2); frame keeps it while generating. |
| `base64` | `string` |  | The image, base64-encoded. Wins over uint8Array when both present. |
| `uint8Array` | `Uint8Array` |  | Image bytes, used when there is no base64. |
| `mediaType` | `string` | "image/png" | Image type; combined with data into a data URL. |
| `state` | `GeneratedImageState (generating \| error \| done)` |  | generating draws shimmering placeholder, error says it failed, done shows the image. When omitted, generating until data arrives. |
| `children` | `React.ReactNode` |  | Replaces the placeholder words (Generating image) or the error words (The image couldn't be generated), e.g. errorText or a localized string. |
| `providerMetadata` | `unknown` |  | Unused; accepted so spreading the SDK's image object does not leak it onto the frame. |
| `className` | `string` |  | Lands on the frame div (width, aspect-* class). |
| `data-state` | `string` |  | Attribute mirroring state. |

## States

- generating: shimmering placeholder with light sweep and shimmering text, aria-busy set
- done: image shown, covering the frame (object-cover), with a one-time focus-in effect only if the reader saw it generate
- error: red-tinted frame, broken-image icon, message (default The image couldn't be generated, or children)
- Implicit state when state is omitted: generating until base64 or uint8Array exists
- Error is also shown if data fails to decode or if state is done with no data

## Behaviour rules

- State can be derived from data (component-owned) or forced by the app (state prop), typically from a tool call status.
- Data is turned into a data URL from mediaType plus base64 or bytes; base64 takes precedence.
- Frame fills available width; height follows aspectRatio so there is no layout jump; an aspect-* class on the frame works too.
- Image is cropped to cover the frame (never stretched); change object-cover to object-contain in the installed file to letterbox.
- Focus-in reveal plays once, only for an image the user saw generating; an image present on page load simply appears.
- With reduced motion: sweep hidden, words stop shimmering, image appears without the focus effect.
- Children replace default placeholder or error text.
- Frame is a polite live region, so the replacement content (error message or image alt) is announced; an empty alt adds nothing to announce.
- AI SDK: generateImage returns a class whose base64 is a getter that JSON.stringify drops, so a server route must send base64 and mediaType as plain fields; otherwise it stays on Generating image. Tool-part state mapping: input-streaming and input-available to generating, output-available to done, output-error to error with errorText as children.
- Image generation as a tool should use toModelOutput to send the model a one-line text instead of the base64.
- Regenerate button in chat demo is app-owned and disabled while generating.

## Keyboard and accessibility

- alt is app-supplied; no alt gives empty alt and screen readers skip it. Prefer a description of what the image shows over the prompt instruction.
- While generating the frame sets aria-busy and shows the words Generating image.
- Frame acts as a polite live region announcing what replaces the placeholder.
- Respects prefers-reduced-motion (no sweep, no shimmer, no focus-in).
- No interactive controls inside the component.

## Composed from

- None stated; used with Message, Chat, Button, Dialog, Agent, Artifact in demos; related: Image Zoom, Aspect Ratio, Skeleton

## Dependencies

- No animation library; keyframes ship with the install (component)
- ai SDK generateImage, tool, useChat (example)
- @ai-sdk/openai and zod (example only)
- Data URL images and img element (component)
- Message component (chat demo)

## Browser-only mechanisms

- CSS keyframe light sweep and text shimmer on placeholder
- CSS aspect-ratio and object-cover
- img element with data URL source
- prefers-reduced-motion media query
- Blur/focus-in CSS filter transition on image reveal
- aria-live region and aria-busy

## Data shapes

- generateImage result: { base64: string, uint8Array?: Uint8Array, mediaType: string } (JSON must carry base64 and mediaType as plain fields)
- Tool part tool-generateImage: { toolCallId, state: input-streaming | input-available | output-available | output-error, input.prompt, output { base64, mediaType }, errorText }
- GeneratedImageState: generating | error | done
- aspectRatio string like 16:9, 3:2, 1:1, 9:16

## Examples on the page

- [object Object]
- [object Object]
- [object Object]
- [object Object]

## AI Elements equivalent

AI SDK Elements Image. Exported here as GeneratedImage to avoid shadowing the browser Image constructor; alias on import. Same props. Differences: className lands on the frame div and the img fills and crops to it (square unless aspectRatio or aspect-* class; Elements kept the image's own shape); uint8Array is used when no base64 (Elements ignored it); image with no data shows the generating placeholder rather than a broken img.

## Notes

Frame fills the width given (set with className or parent), height from aspectRatio, default 1:1. Demos use narrow widths such as max-w-64. Chat demo generating delay is 3 seconds. No other timings stated.

## Unverified

- Exact shimmer and sweep durations are not given.
- Exact error icon and colors beyond red tint and broken-image icon.
- Install command was behind sign-in.
