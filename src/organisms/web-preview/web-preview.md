# WebPreview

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

<!-- only: ios android -->
Install the optional `react-native-webview` peer and rebuild the native app to display pages inline. Use `scriptless` to disable page scripts. Without the peer, readers can open the published address in their browser.
<!-- /only -->
<!-- only: web -->
On the web, the preview shows the framed address and an Open in browser action for an allowed HTTP or HTTPS address. Publish generated HTML at an address to make it available through this action.
<!-- /only -->
