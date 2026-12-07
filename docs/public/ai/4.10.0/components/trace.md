# Trace

Package: @nannier/canvas
Version: 4.10.0
Status: source-snapshot (not proof of an npm release)
Source SHA-256: 2a223f8415177259eda0754778d80737f7039c9a6453636a2de004221ba3f51a

Source: `src/molecules/trace/trace.md`
Human reference: https://canvas.nannier.com/components/trace

## Public imports

```tsx
import { Trace, TraceLine } from "@nannier/canvas";
```

The following examples are source excerpts. Supply application data and handlers; snippets using `tokens` read `const { tokens } = useTheme()` inside a component. Import React hooks from React. Intentional “Don't” examples illustrate unsupported patterns.

List the steps an agent took, with a status, a short result or expandable output on each line.

Use `Trace` to group consecutive steps. A `TraceLine` can show text, reveal its children, open a link or run a press action. Use `detail` for a short count or duration. In a narrow container the title truncates first.

## Usage

```tsx
<Trace label="Agent steps">
  <TraceLine icon="terminal" title="Ran pnpm install" detail="2.1s" defaultOpen>
    <CodeBlock terminal compact code="Packages installed" />
  </TraceLine>
  <TraceLine icon="terminal" running live title="Running pnpm build">
    <CodeBlock terminal compact code="Compiling the application…" />
  </TraceLine>
  <TraceLine icon="terminal" error title="Failed to run pnpm lint" detail="1 error" />
  <TraceLine icon="terminal" pending title="Waiting to run pnpm test" />
</Trace>
```

## Variants

### Reference preview

Use `defaultOpen` to show the output that explains the result. A line can take a string for a short explanation or a `CodeBlock` for command output.

```tsx
<Container sm>
  <Trace label="Agent steps">
    <TraceLine icon="circleCheck" title="Thought for 5s">
      {"I’ll check the pnpm version and see whether the last commit changed the lockfile."}
    </TraceLine>
    <TraceLine icon="circleCheck" title="Ran pnpm --version">
      <CodeBlock compact code="10.11.0" />
    </TraceLine>
    <TraceLine
      icon="circleCheck"
      title="Ran git diff --stat HEAD~1 -- package.json pnpm-lock.yaml"
      defaultOpen
    >
      <CodeBlock
        compact
        code={" package.json | 2 +-\n 1 file changed, 1 insertion(+), 1 deletion(-)"}
      />
    </TraceLine>
    <TraceLine icon="circleAlert" error title="Failed to run pnpm install --frozen-lockfile">
      <CodeBlock compact wrap code="ERR_PNPM_OUTDATED_LOCKFILE: pnpm-lock.yaml is out of sync with package.json." />
    </TraceLine>
    <TraceLine icon="globe" title="Used 2 sources">
      <Trace label="Sources">
        <TraceLine external icon="globe" title="Install Astro | docs.astro.build" href="https://docs.astro.build/en/install-and-setup/" />
        <TraceLine external icon="globe" title="create-astro | npmjs.com" href="https://www.npmjs.com/package/create-astro" />
      </Trace>
    </TraceLine>
  </Trace>
</Container>
```

### Status

Set `running`, `error` or `pending` on each line. Omit these props for completed work. When several are passed, `error` takes precedence, followed by `running`, then `pending`. Keep a static leading icon throughout a run so the title is the only part that animates.

```tsx
<Trace label="Build steps">
  <TraceLine icon="terminal" title="Ran pnpm install" />
  <TraceLine icon="terminal" title="Running pnpm build" running />
  <TraceLine icon="terminal" title="Failed to run pnpm lint" error />
  <TraceLine icon="terminal" title="Waiting to run pnpm test" pending />
</Trace>
```

### Live

With `live`, a line opens while it runs and folds when it finishes. Once the reader toggles it or interacts with its content, their choice persists across later runs. Pass `open` and `onOpenChange` when the app owns the disclosure state.

```tsx
<Stateful initial={true}>
  {(running, setRunning) => (
    <Column snug>
      <Button small outline onPress={() => setRunning(!running)}>
        {running ? "Finish build" : "Start build"}
      </Button>
      <TraceLine live running={running} icon="terminal" title={running ? "Running pnpm build" : "Ran pnpm build"}>
        <CodeBlock terminal compact code={running ? "Compiling the application…" : "Build completed"} />
      </TraceLine>
    </Column>
  )}
</Stateful>
```

### Links

Use `external` with `href` for a browser link on web or to open the system browser on native. Native external links invoke `onPress` first, then open the browser. For app navigation, pass `href` and handle the press with your router. An internal link without a handler is disabled on native and warns in development. This example displays the destination inline when the internal link is followed.

```tsx
<Stateful initial={false}>
  {(showGuide, setShowGuide) => (
    <Column snug>
      <Trace label="Sources">
        <TraceLine external icon="globe" title="react.dev" href="https://react.dev" />
        <TraceLine icon="fileText" title="Container sizing" href="/components/container" onPress={(event) => {
          event.preventDefault();
          setShowGuide(true);
        }} />
      </Trace>
      {showGuide && <Typography small>Components take their width from the parent layout.</Typography>}
    </Column>
  )}
</Stateful>
```

### Press line

Use `onPress` to open a preview or run another action. The row's title names the button.

```tsx
<Stateful initial={false}>
  {(open, setOpen) => (
    <Column snug>
      <TraceLine icon="fileText" title="Review changes to button.tsx" detail="+48 -12" onPress={() => setOpen(true)} />
      <Dialog open={open} onOpenChange={setOpen} title="Changes to button.tsx" description="Updated the button labels and removed unused styles." dismissible />
    </Column>
  )}
</Stateful>
```

### Nested

Give a summary line its own status and nest a `Trace` to show the individual steps. After its first open, the content stays mounted so nested disclosures retain their state.

```tsx
<Trace label="Agent steps">
  <TraceLine icon="terminal" title="Ran 2 commands, 1 failed" error defaultOpen>
    <Trace label="Commands">
      <TraceLine icon="terminal" title="Ran node --version" />
      <TraceLine icon="terminal" title="Failed to run pnpm --version" error>
        <CodeBlock terminal compact code="Command not found: pnpm" />
      </TraceLine>
    </Trace>
  </TraceLine>
</Trace>
```

### Disabled

```tsx
<TraceLine disabled icon="terminal" title="Ran pnpm test" detail="3.4s">{"…"}</TraceLine>
```

## Do & Don't

### State in the title

**Do** — Put the outcome in the title so every reader gets the same information.

```tsx
<TraceLine icon="terminal" error title="Failed to run pnpm lint" />
```

**Don't** — Rely on destructive ink alone to communicate a failure.

```tsx
<TraceLine icon="terminal" error title="pnpm lint" />
```

### Group consecutive steps

**Do** — Use one `Trace` to give consecutive steps a single accessible list.

```tsx
<Trace label="Agent steps">
  <TraceLine icon="search" title="Searched the codebase" detail="12 results" />
  <TraceLine icon="fileText" title="Read button.tsx" />
</Trace>
```

**Don't** — Split one run into a list per line.

```tsx
<Column tight>
  <Trace label="Search">
    <TraceLine icon="search" title="Searched the codebase" detail="12 results" />
  </Trace>
  <Trace label="Read">
    <TraceLine icon="fileText" title="Read button.tsx" />
  </Trace>
</Column>
```

### Use the row's slots

**Do** — Pass the title, glyph and result to `TraceLine` so it can name and size the row.

```tsx
<TraceLine icon="fileText" title="Edited button.tsx" detail="+48 -12" />
```

**Don't** — Rebuild the status row from independent elements.

```tsx
<Row snug alignCenter>
  <Icon fileText size={16} decorative />
  <Typography small>Edited button.tsx</Typography>
  <Typography caption mono muted>+48 -12</Typography>
</Row>
```

## Accessibility

`Trace` is a list and `label` names it. A line’s accessible text includes its title, detail and, for an external link, a browser notice. Keep `mark` decorative and non-interactive, and include any meaning it conveys in the title. Only `running` sets the busy flag, so describe pending steps and failures in their titles. Running lines hold still when Reduce Motion is enabled.

Tab moves through interactive lines and the focusable content they reveal. Enter follows a link. Enter or Space activates a press line or toggles a disclosure. Disabled lines and folded content are skipped. When a panel folds while focus is inside it, focus returns to its row.

## Supported props

### TraceProps

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| label | string \| undefined | no |  | Names the list for assistive technology. |
| children | ReactNode | no |  | TraceLine elements in the order the work happened. |
| testID | string \| undefined | no |  | E2E hook on the list. |
| style | LayoutStyle | no |  | Composition within a parent, never a restyle or width. |

### TraceLineProps

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| title | string | yes |  | One-line title. Put the state in its words. |
| detail | string \| number \| undefined | no |  | Short trailing value, which never shrinks. |
| icon | keyof IconGlyphProps \| undefined | no |  | Leading kit glyph. |
| mark | ReactNode | no |  | Non-interactive decorative mark; wins over icon and is never tinted. Put its meaning in title. |
| running | boolean \| undefined | no | false | Work in progress; pulses the title and sets busy. |
| error | boolean \| undefined | no | false | Failed work. Wins over running and pending. |
| pending | boolean \| undefined | no | false | Work that has not started; recedes. |
| children | ReactNode | no |  | Output. Nonempty content makes the line expandable. |
| href | string \| undefined | no |  | Destination; a real web anchor. Pair with onPress for in-app native navigation. |
| external | boolean \| undefined | no | false | Open href in the system browser. |
| onPress | ((event: GestureResponderEvent) => void) \| undefined | no |  | Press intent; with href, receives its event before navigation. |
| open | boolean \| undefined | no | false | Controlled disclosure state. |
| defaultOpen | boolean \| undefined | no | false | Initial uncontrolled disclosure state. |
| onOpenChange | ((open: boolean) => void) \| undefined | no |  | Reports the reader's choice, not automatic live changes. |
| live | boolean \| undefined | no | false | Follow running until the reader toggles or interacts with the content. |
| disabled | boolean \| undefined | no | false | Prevent interaction and remove the trigger from Tab order. |
| accessibilityLabel | string \| undefined | no |  | Replace the composed accessible name, including the external note. |
| testID | string \| undefined | no |  | E2E hook on the line root. |
| style | LayoutStyle | no |  | Composition within a parent, never a restyle or width. |

See [installation](https://canvas.nannier.com/ai/4.10.0/installation.md) for required peers and feature fallbacks.
