# GeneratedImage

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
