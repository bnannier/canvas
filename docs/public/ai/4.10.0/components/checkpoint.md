# Checkpoint

Package: @nannier/canvas
Version: 4.10.0
Status: source-snapshot (not proof of an npm release)
Source SHA-256: 7a3a0d2dd55f253017103df5f49fbe32b5d647f942c9e6643720b9cc0fa93e59

Source: `src/molecules/checkpoint/checkpoint.md`
Human reference: https://canvas.nannier.com/components/checkpoint

## Public imports

```tsx
import { Checkpoint } from "@nannier/canvas";
```

The following examples are source excerpts. Supply application data and handlers; snippets using `tokens` read `const { tokens } = useTheme()` inside a component. Import React hooks from React. Intentional “Don't” examples illustrate unsupported patterns.

A labelled rule after a turn, with a Restore button that cuts the thread back to it.

Your app owns the thread. When Restore is pressed, stop any streaming reply, keep the marked turn, and remove the later messages from the client and any saved history. Files, commits and other side effects of the turn stay in place.

## Usage

```tsx
<Container sm>
  <Stateful initial={2}>
    {(turns, setTurns) => (
      <Column cozy>
        <Message author="Assistant"><Bubble>I renamed the button to Save changes.</Bubble></Message>
        <Checkpoint title="Button renamed" onRestore={turns > 1 ? () => setTurns(1) : undefined} />
        {turns > 1 ? (
          <Message end accessibilityLabel="You said"><Bubble>Now make it the primary action.</Bubble></Message>
        ) : (
          <Button small outline onPress={() => setTurns(2)}>Continue</Button>
        )}
      </Column>
    )}
  </Stateful>
</Container>
```

## Variants

### Last turn

Keep the title after restoring. Pass the action again once the conversation continues.

```tsx
<Checkpoint icon="history" title="Button renamed" />
```

### With a glyph

```tsx
<Stateful initial={true}>
  {(later, setLater) => <Checkpoint icon="history" title="Button renamed" onRestore={later ? () => setLater(false) : undefined} />}
</Stateful>
```

### Disabled

```tsx
<Checkpoint disabled title="Tests added" onRestore={() => {}} />
```

### Translated

```tsx
<Stateful initial={true}>
  {(later, setLater) => <Checkpoint title="Botón renombrado" restoreLabel="Restaurar" onRestore={later ? () => setLater(false) : undefined} />}
</Stateful>
```

### Confirm first

Use an AlertDialog when the reader needs to review what will be removed. In your app, move focus to the message input after confirming.

```tsx
<Container sm>
  <Stateful initial={true}>
    {(later, setLater) => (
      <Stateful initial={false}>
        {(open, setOpen) => (
          <Column cozy>
            <Checkpoint title="Button renamed" onRestore={later ? () => setOpen(true) : undefined} />
            {later && <Message end accessibilityLabel="You said"><Bubble>Now make it primary.</Bubble></Message>}
            <AlertDialog destructive open={open} onOpenChange={setOpen}
              title="Restore to this point?" description="Later messages are removed. Files the agent changed stay as they are."
              confirmLabel="Restore" onConfirm={() => setLater(false)} />
          </Column>
        )}
      </Stateful>
    )}
  </Stateful>
</Container>
```

## Do & Don't

### Keep the action with its title

**Do** — Let Checkpoint name its action and return focus to the title when the focused action disappears.

```tsx
<Checkpoint title="Tests added" onRestore={() => {}} />
```

**Don't** — Build an unnamed restore point from a rule and a button.

```tsx
<Divider><Row snug><Typography caption>Tests added</Typography><Button small ghost>Restore</Button></Row></Divider>
```

### Describe what the turn did

**Do** — Name the change so readers can identify the point. Tell them separately which side effects persist or offer an undo.

```tsx
<Checkpoint title="Button renamed" />
```

**Don't** — Give the turn only a number.

```tsx
<Checkpoint title="Checkpoint 3" />
```

## Conversation history

In Chat, place the checkpoint in a message's body after the turn it marks. Key its row by the checkpoint data part's stable ID so a repeated ID updates the title in place. Preserve that row when trimming the conversation. If a restore handler moves focus to your message input, the checkpoint leaves it there.

## Supported props

### CheckpointProps

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| title | string | yes |  | What the turn did. The full title also names the Restore button. |
| icon | keyof IconGlyphProps \| undefined | no |  | Decorative kit glyph before the title. |
| onRestore | (() => void) \| undefined | no |  | Show Restore and report one intent per press. Omit when this marks the last turn. |
| restoreLabel | string \| undefined | no | "Restore" | Visible action word and the first part of its accessible name. |
| disabled | boolean \| undefined | no | false | Keep Restore visible and disable it while the app cannot cut the thread. |
| testID | string \| undefined | no |  | E2E hook forwarded to the row. |
| style | LayoutStyle | no |  | Composition within the parent layout. |

See [installation](https://canvas.nannier.com/ai/4.10.0/installation.md) for required peers and feature fallbacks.
