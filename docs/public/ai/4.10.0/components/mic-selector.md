# MicSelector

Package: @nannier/canvas
Version: 4.10.0
Status: source-snapshot (not proof of an npm release)
Source SHA-256: 2a223f8415177259eda0754778d80737f7039c9a6453636a2de004221ba3f51a

Source: `src/organisms/mic-selector/mic-selector.md`
Human reference: https://canvas.nannier.com/components/mic-selector

## Public imports

```tsx
import { MicSelector } from "@nannier/canvas";
```

The following examples are source excerpts. Supply application data and handlers; snippets using `tokens` read `const { tokens } = useTheme()` inside a component. Import React hooks from React. Intentional “Don't” examples illustrate unsupported patterns.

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

## Supported props

### MicSelectorProps

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| devices | readonly MicSelectorDevice[] | yes |  | The audio inputs, in display order. Pass a new array when hardware changes; an open list updates. |
| value | string \| undefined | no |  | The chosen `deviceId` (CONTROLLED). An id matching no device shows the placeholder and is kept. |
| defaultValue | string \| undefined | no |  | Initial device for uncontrolled use. |
| onValueChange | ((deviceId: string) => void) \| undefined | no |  | Called with the picked device's id. Picking the chosen device again closes without a call. |
| open | boolean \| undefined | no | false | Whether the list is open (CONTROLLED). |
| defaultOpen | boolean \| undefined | no | false | Initial open state for uncontrolled use. |
| onOpenChange | ((open: boolean) => void) \| undefined | no |  | Called when the list opens or closes. |
| askPermission | boolean \| undefined | no | false | The app does not have microphone access yet, so names may be hidden: the list starts with the permission row. |
| onRequestPermission | (() => void) \| undefined | no |  | Called when the permission row is chosen. Ask for access here, then pass the named devices. The list stays open. |
| denied | boolean \| undefined | no | false | Access was refused or failed: the permission row reads `deniedLabel` and choosing it asks again. |
| unsupported | boolean \| undefined | no | false | This platform or build cannot list inputs: the trigger is disabled and says so. |
| pending | boolean \| undefined | no | false | The app is still listing devices: the empty list reads "Looking for microphones". |
| level | number \| undefined | no |  | The chosen input's loudness, 0 to 1. When set, a level bar as wide as the trigger shows under it. |
| unknownLabel | string \| undefined | no |  | Name for a device with an empty label. Default "Unknown microphone". |
| placeholder | string \| undefined | no |  | Trigger text when no device is chosen or the chosen one is unplugged. Default "Select microphone". |
| searchPlaceholder | string \| undefined | no |  | Search field prompt and name. Default "Search microphones". |
| emptyMessage | string \| undefined | no |  | Shown when the search matches nothing. Default "No microphones found". |
| permissionLabel | string \| undefined | no |  | The permission row's text. Default "Allow microphone access". |
| deniedLabel | string \| undefined | no |  | The permission row's text with `denied`, after a refusal. Default "Couldn't access the microphone". |
| accessibilityLabel | string \| undefined | no |  | Names the panel and leads the trigger's name ("Microphone, Studio Mic"). Default "Microphone". |
| disabled | boolean \| undefined | no | false | Dims the trigger and blocks opening. |
| small | boolean \| undefined | no | false | Size of the trigger (pick one; default is the medium control). The small trigger (32). Precedence: `small` > `large`. |
| large | boolean \| undefined | no | false | The large trigger (48). Loses to `small`. |
| block | boolean \| undefined | no | false | The trigger (and the level bar) fill the parent instead of hugging the device name. |
| testID | string \| undefined | no |  | E2E hook forwarded to the trigger; the embedded Command takes `${testID}-panel`, so its list is `${testID}-panel-results`. |
| style | LayoutStyle | no |  | Composition within a parent only, never a restyle hook and never a width. |

See [installation](https://canvas.nannier.com/ai/4.10.0/installation.md) for required peers and feature fallbacks.
