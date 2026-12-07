# MicSelector

Choose the microphone your app uses for recording or SpeechInput. Pass the current audio inputs as devices. Your app lists them, requests access when the user chooses the permission row, and starts recording separately. Opening the picker only shows the list.

## Usage

```tsx
<MicSelector
  devices={[
    { deviceId: "a1", label: "Built-in Microphone" },
    { deviceId: "b2", label: "Studio Condenser (046d:0ab7)" },
    { deviceId: "c3", label: "Wireless Headset" },
  ]}
  defaultValue="b2"
/>
```

## Variants

### Asking for access

```tsx
<Stateful initial={false}>
  {(allowed, setAllowed) => <MicSelector devices={[{ deviceId: "a1", label: allowed ? "Built-in Microphone" : "" }]} askPermission={!allowed} onRequestPermission={() => setAllowed(true)} />}
</Stateful>
```

### Access refused

```tsx
<Stateful initial={true}>
  {(denied, setDenied) => <MicSelector devices={denied ? [] : [{ deviceId: "a1", label: "Built-in Microphone" }]} askPermission={denied} denied={denied} onRequestPermission={() => setDenied(false)} />}
</Stateful>
```

### Input level

```tsx
<MicSelector devices={[{ deviceId: "a1", label: "Built-in Microphone" }]} defaultValue="a1" level={0.45} />
```

### Unknown names

```tsx
<MicSelector devices={[{ deviceId: "a1", label: "" }]} defaultValue="a1" unknownLabel="Unnamed input" />
```

### Small trigger

```tsx
<MicSelector small devices={[{ deviceId: "a1", label: "Built-in Microphone" }]} />
```

### Unavailable

```tsx
<MicSelector unsupported devices={[]} />
```

### With a label

```tsx
<Field label="Microphone"><MicSelector devices={[{ deviceId: "a1", label: "Built-in Microphone" }]} /></Field>
```

## Do & Don't

### Label the setting

**Do** — Keep a visible label beside the selected device name.

```tsx
<Field label="Microphone"><MicSelector devices={[{ deviceId: "a1", label: "Wireless Headset" }]} defaultValue="a1" /></Field>
```

**Don't** — Rely on the device name alone to explain a settings field.

```tsx
<MicSelector devices={[{ deviceId: "a1", label: "Wireless Headset" }]} defaultValue="a1" />
```

### Filter duplicate devices

**Do** — Pass one row per physical input when your app records using an exact device ID.

```tsx
<MicSelector devices={[{ deviceId: "a1", label: "Studio Condenser" }]} />
```

**Don't** — Show a system routing alias as a second physical microphone.

```tsx
<MicSelector devices={[{ deviceId: "default", label: "Default - Studio Condenser" }, { deviceId: "a1", label: "Studio Condenser" }]} />
```

### Ask on demand

**Do** — Request access when someone chooses the permission row.

```tsx
<CodeBlock language="tsx" code={'<MicSelector devices={inputs} askPermission={!allowed} onRequestPermission={requestAccess} />'} />
```

**Don't** — Open the permission prompt as soon as someone visits the page.

```tsx
<CodeBlock language="tsx" code={'useEffect(() => { requestAccess() }, [])'} />
```

## Listing devices

<!-- only: web -->
Subscribe to device changes on the client. Refresh on mount and after a permission request. Keep the chosen ID if its microphone disappears so the name returns when someone reconnects it.

```tsx
<CodeBlock language="tsx" code={`const media = navigator.mediaDevices
const revision = useRef(0)
const refresh = useCallback(async () => {
    const current = ++revision.current
    try {
      const all = await media.enumerateDevices()
      if (current !== revision.current) return
      const inputs = all.filter(d => d.kind === "audioinput" && d.deviceId &&
        d.deviceId !== "default" && d.deviceId !== "communications")
      setInputs(inputs)
      setAllowed(inputs.some(d => d.label))
    } catch {
      if (current === revision.current) setInputs([])
    }
}, [media])
useEffect(() => {
  if (!media) return
  refresh()
  media.addEventListener("devicechange", refresh)
  return () => { ++revision.current; media.removeEventListener("devicechange", refresh) }
}, [media, refresh])

async function requestAccess() {
  try {
    const stream = await media.getUserMedia({ audio: true })
    try {
      await refresh()
      setDenied(false)
    } finally {
      stream.getTracks().forEach(track => track.stop())
    }
  } catch {
    setDenied(true)
  }
}

<MicSelector devices={inputs} value={value} onValueChange={setValue}
  unsupported={!media} askPermission={!allowed || denied} denied={denied}
  onRequestPermission={requestAccess} />`} />
```

When recording starts, request the exact device and handle a rejected request if it has been unplugged. Connect the stream to an analyser and pass its RMS amplitude to `level`. Call the cleanup when recording stops, the input changes, or the screen unmounts.

```tsx
<CodeBlock language="javascript" code={`const stream = await media.getUserMedia({ audio: { deviceId: { exact: value } } })
const context = new AudioContext()
const source = context.createMediaStreamSource(stream)
const analyser = context.createAnalyser()
source.connect(analyser)
const samples = new Float32Array(analyser.fftSize)
const timer = setInterval(() => {
  analyser.getFloatTimeDomainData(samples)
  setLevel(Math.sqrt(samples.reduce((sum, x) => sum + x * x, 0) / samples.length))
}, 80)
function stop() {
  clearInterval(timer)
  source.disconnect()
  stream.getTracks().forEach(track => track.stop())
  void context.close()
}`} />
```
<!-- /only -->

<!-- only: ios android -->
List inputs through your app's audio module where it exposes them. Pass `unsupported` if the build cannot list inputs.
<!-- /only -->
