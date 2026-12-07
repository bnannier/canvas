# GeneratedImage

Package: @nannier/canvas
Version: 4.10.0
Status: source-snapshot (not proof of an npm release)
Source SHA-256: 2a223f8415177259eda0754778d80737f7039c9a6453636a2de004221ba3f51a

Source: `src/molecules/generated-image/generated-image.md`
Human reference: https://canvas.nannier.com/components/generated-image

## Public imports

```tsx
import { GeneratedImage } from "@nannier/canvas";
```

The following examples are source excerpts. Supply application data and handlers; snippets using `tokens` read `const { tokens } = useTheme()` inside a component. Import React hooks from React. Intentional “Don't” examples illustrate unsupported patterns.

Show a generated picture, reserve its aspect ratio while it loads and give the reader a reason when generation fails.

## Usage

Pass a URI or bundled asset through `src`. For an SDK image result, send `base64` and `mediaType` as plain JSON fields because serializing the result object can omit its getters. Encoded data takes precedence over `uint8Array`, followed by `src`. Prefer a file or remote URI for large images.

```tsx
<Container xxs start>
  <GeneratedImage src="/video-sample.jpg" alt="An abstract field of drifting colour" />
</Container>
```

Map an input-streaming or input-available tool part to `running`, output-available to the returned picture and output-error to `error` with the tool’s error text as children. A Chat row can carry the frame in its `body` slot.

## Variants

### Generating

The busy placeholder keeps the same footprint as the finished image.

```tsx
<Container xxs start>
  <GeneratedImage running />
</Container>
```

### Custom words

```tsx
<Container xxs start>
  <GeneratedImage running>Rendering the landscape</GeneratedImage>
</Container>
```

### Reveal

A picture arriving after the placeholder fades in when it loads. Reduced Motion shows it immediately.

```tsx
<Container xxs start>
  <Ticker values={[true, false]} interval={3000} restIndex={1}>
    {running => <GeneratedImage running={running} src="/video-sample.jpg" alt="An abstract field of drifting colour" />}
  </Ticker>
</Container>
```

### Error

```tsx
<Container xxs start>
  <GeneratedImage error>The image service timed out. Try again.</GeneratedImage>
</Container>
```

### Aspect ratio

```tsx
<Container xxs start>
  <GeneratedImage aspectRatio={16 / 9} src="/video-sample.jpg" alt="An abstract field of drifting colour" />
</Container>
```

### Contain

Keep the whole picture visible inside a square frame.

```tsx
<Container xxs start>
  <GeneratedImage contain src="/video-sample.jpg" alt="An abstract field of drifting colour" />
</Container>
```

## Do & Don't

### Describe the result

**Do** — Describe what a reader would see.

```tsx
<Container xxs start>
  <GeneratedImage src="/video-sample.jpg" alt="An abstract field of drifting colour" />
</Container>
```

**Don't** — Repeat the prompt as an instruction.

```tsx
<Container xxs start>
  <GeneratedImage src="/video-sample.jpg" alt="Make a colourful gradient" />
</Container>
```

### Size the parent

**Do** — Choose a container step to set a reasonable reading width.

```tsx
<Container xs start>
  <GeneratedImage src="/video-sample.jpg" alt="An abstract field of drifting colour" />
</Container>
```

**Don't** — Give a small preview the entire page width.

```tsx
<Container page start>
  <GeneratedImage src="/video-sample.jpg" alt="An abstract field of drifting colour" />
</Container>
```

### Explain a failure

**Do** — Give the reader a recovery step.

```tsx
<Container xxs start>
  <GeneratedImage error>Generation timed out. Try again.</GeneratedImage>
</Container>
```

**Don't** — Show a technical code alone.

```tsx
<Container xxs start>
  <GeneratedImage error>E408</GeneratedImage>
</Container>
```

## Supported props

### GeneratedImageProps

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| base64 | string \| undefined | no |  | Encoded picture. Takes precedence over bytes and src. A complete data URI also works. |
| uint8Array | Uint8Array<ArrayBufferLike> \| undefined | no |  | Picture bytes, used when base64 is empty. |
| mediaType | string \| undefined | no |  | MIME type for the encoded picture. Defaults to image/png. |
| src | string \| number \| undefined | no |  | Remote URI, file URI or bundled asset. Prefer a URI for large images. |
| alt | string \| undefined | no |  | Description of the picture. An empty description makes it decorative. |
| aspectRatio | number \| undefined | no | 1 | Width divided by height, shared by every state. Defaults to 1. |
| running | boolean \| undefined | no | false | Show the placeholder even when a picture is available. |
| error | boolean \| undefined | no | false | Show the failure message. Takes precedence over running. |
| contain | boolean \| undefined | no | false | Show the entire picture, including letterboxing. |
| cover | boolean \| undefined | no | false | Crop the picture to fill the frame (default). |
| children | string \| undefined | no |  | Custom placeholder or error message. |
| testID | string \| undefined | no |  | Root testing hook. |
| style | LayoutStyle | no |  | Layout within the parent. |

See [installation](https://canvas.nannier.com/ai/4.10.0/installation.md) for required peers and feature fallbacks.
