# WebPreview

Package: @nannier/canvas
Version: 4.10.0
Status: source-snapshot (not proof of an npm release)
Source SHA-256: 7a3a0d2dd55f253017103df5f49fbe32b5d647f942c9e6643720b9cc0fa93e59

Source: `src/organisms/web-preview/web-preview.md`
Human reference: https://canvas.nannier.com/components/web-preview

## Public imports

```tsx
import { WebPreview } from "@nannier/canvas";
```

The following examples are source excerpts. Supply application data and handlers; snippets using `tokens` read `const { tokens } = useTheme()` inside a component. Import React hooks from React. Intentional “Don't” examples illustrate unsupported patterns.

A small browser for a page an agent built. Readers can enter an address, revisit earlier pages and inspect console output. Where inline preview is unavailable, the frame displays the address and an Open in browser action.

## Usage

```tsx
<WebPreview defaultUrl="https://example.com" html="<h1>Release notes</h1>" openInBrowser console />
```

## Variants

### A document

Supply the page markup in `html`. An address can still identify the published page.

```tsx
<WebPreview html="<h1>Pricing</h1><p>Starter plan</p>" accessibilityLabel="Pricing page" />
```

### Streaming

Cover the page while its content is arriving.

```tsx
<WebPreview streaming html="<h1>Building</h1>" />
```

### Console

Supply the lines when your server owns the logs. Warnings and errors carry a text label.

```tsx
<WebPreview console defaultConsoleOpen html="<h1>Release notes</h1>" logs={[
  { message: "Page ready" },
  { message: "Preview data is stale", warning: true },
  { message: "Image unavailable", error: true },
]} />
```

### Captured console

Inline page surfaces forward console calls and uncaught errors. The preview keeps the newest 200 lines. Pass `onLog` to receive each line.

```tsx
<WebPreview console defaultConsoleOpen html={"<button onclick=\"console.log('Saved')\">Save</button>"} />
```

### Controlled address

An external address change is a visit. Back and Forward call the same change handler as the field.

```tsx
<Stateful initial="https://example.com/pricing">
  {(address, setAddress) => <WebPreview url={address} onUrlChange={setAddress} html="<h1>Pricing</h1>" />}
</Stateful>
```

### Actions

A toolbar button can open a larger preview owned by the app. Extra actions hide in narrow containers.

```tsx
<Stateful initial={false}>
  {(expanded, setExpanded) => <WebPreview html="<h1>Review</h1>" aspectRatio={expanded ? 1 : 2}
    actions={[{ icon: "maximize", label: "Expand preview", selected: expanded, onPress: () => setExpanded(!expanded) }]} />}
</Stateful>
```

### Allowed origins

Limit the address field and inline navigation to the server that hosts your preview.

```tsx
<WebPreview defaultUrl="https://example.com" html="<h1>Staging</h1>" origins={["https://example.com"]} />
```

### Without a toolbar

Use a named, flush preview inside an existing surface.

```tsx
<WebPreview headerless flush html="<h1>Settings</h1>" accessibilityLabel="Settings preview" />
```

### Your own surface

Children replace the page surface. A supplied image can show a snapshot while the address remains available.

```tsx
<WebPreview defaultUrl="https://example.com/team" html="<h1>Team</h1>" openInBrowser>
  <Image source={{ uri: "/kira-tanaka.jpg" }} alt="Team page portrait" contain width={160} height={120} />
</WebPreview>
```

## Do & Don't

### Generated documents

**Do** — Pass generated markup through the document prop.

```tsx
<WebPreview html="<h1>Order summary</h1>" accessibilityLabel="Order summary" />
```

**Don't** — Encode generated markup as a data address.

```tsx
<WebPreview url="data:text/html,Order%20summary" />
```

### Development servers

**Do** — Limit navigation to the origin your app expects.

```tsx
<WebPreview html="<h1>Staging</h1>" origins={["http://localhost:5173"]} />
```

**Don't** — Rely on the initial address to restrict future navigation.

```tsx
<WebPreview html="<h1>Staging</h1>" defaultUrl="http://localhost:5173" />
```

## Accessibility

Name the page with `accessibilityLabel`. Enter commits the field, Escape restores the current address and the console toggle announces its count and expanded state. Busy previews expose their loading state. A console entry announces its severity and message before its timestamp.

## Installing the page surface

On the web, the preview shows the framed address and an Open in browser action for an allowed HTTP or HTTPS address. Publish generated HTML at an address to make it available through this action.

## Supported props

### WebPreviewProps

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| url | string \| undefined | no |  | The open address. Omit for uncontrolled use. A new value is a visit Back returns from. |
| defaultUrl | string \| undefined | no |  | The address the preview starts on, uncontrolled. |
| onUrlChange | ((url: string) => void) \| undefined | no |  | Called with the address after every navigation: a typed address, Back, Forward. |
| html | string \| undefined | no |  | An HTML document to draw in place of loading the address. It runs in an opaque origin. |
| accessibilityLabel | string \| undefined | no |  | The page's name for assistive technology. Default "Preview". |
| children | ReactNode | no |  | The app's own page surface (a screenshot, its own web view), in place of the kit's. |
| streaming | boolean \| undefined | no | false | The page is still arriving (a tool call writing the document): covers the page area with the spinner and reports it busy. |
| aspectRatio | number \| undefined | no |  | Width over height of the page area. Default 16 / 10. |
| grow | boolean \| undefined | no | false | Takes the height its parent gives it (a pane of a split, a Dialog body); wins over `aspectRatio`. |
| headerless | boolean \| undefined | no | false | Removes the toolbar. |
| flush | boolean \| undefined | no | false | Drops the frame's border, corner and pane so the preview runs edge to edge inside a parent surface that already draws them (an Artifact body or a parent panel). |
| openInBrowser | boolean \| undefined | no | false | Draws an "Open in browser" button at the end of the toolbar while the address is http or https. |
| actions | readonly WebPreviewAction[] \| undefined | no |  | Extra toolbar buttons, drawn after the address field. |
| onReload | (() => void) \| undefined | no |  | Called when the reader reloads the page. |
| scriptless | boolean \| undefined | no | false | Runs no scripts in the page. |
| origins | readonly string[] \| undefined | no |  | The only origins the page may be on ("https://example.com"). Omit to allow any http or https origin. |
| onBlocked | ((url: string) => void) \| undefined | no |  | Called with an address the policy refused. |
| console | boolean \| undefined | no | false | Draws the console under the page. |
| consoleOpen | boolean \| undefined | no | false | Whether the console is open. Omit for uncontrolled use. |
| defaultConsoleOpen | boolean \| undefined | no | false | Whether the console starts open, uncontrolled. Default false. |
| onConsoleOpenChange | ((open: boolean) => void) \| undefined | no |  | Called with the new open state when the toggle is pressed, in both modes. |
| logs | readonly WebPreviewLog[] \| undefined | no |  | The lines to draw, oldest first. Omit to let the preview keep the lines it captures. |
| onLog | ((log: WebPreviewLog) => void) \| undefined | no |  | Called with each line the preview captures from the page. |
| onClearLogs | (() => void) \| undefined | no |  | Called when Clear is pressed. With `logs`, the Clear button is drawn only when this is given. |
| addressLabel | string \| undefined | no |  | Default "Address". |
| backLabel | string \| undefined | no |  | Default "Back". |
| forwardLabel | string \| undefined | no |  | Default "Forward". |
| reloadLabel | string \| undefined | no |  | Default "Reload". |
| openLabel | string \| undefined | no |  | Default "Open in browser". |
| consoleLabel | string \| undefined | no |  | Default "Console". |
| clearLabel | string \| undefined | no |  | Default "Clear console". |
| warningLabel | string \| undefined | no |  | Default "Warning". |
| errorLabel | string \| undefined | no |  | Default "Error". |
| unavailableLabel | string \| undefined | no |  | The notice's title where no page surface exists. Default "Preview unavailable". |
| testID | string \| undefined | no |  | E2E hook forwarded to the root element. |
| style | LayoutStyle | no |  | Composition within a parent only, never a restyle hook and never a width: the parent layout container provides the bounds. |

See [installation](https://canvas.nannier.com/ai/4.10.0/installation.md) for required peers and feature fallbacks.
