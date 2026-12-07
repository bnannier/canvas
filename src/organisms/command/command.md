# Command

Cmd+K search: navigation, actions, recent items.

The search row is a real input: typing filters the grouped rows to the matching
labels, and a query that matches nothing shows a muted "No results" row.

On every platform the palette is the v4 card: 520 wide at an 18-pixel corner, a 48-pixel
search row with an `esc` cap over a hairline,
<!-- only: web -->
mono eyebrows over 38-pixel rows (44 on
iOS, 48 on Android) with quiet icons
<!-- /only -->
<!-- only: ios -->
mono eyebrows over 38-pixel rows (44 on iOS) with quiet icons
<!-- /only -->
<!-- only: android -->
mono eyebrows over 38-pixel rows (48 on Android) with quiet icons
<!-- /only -->
and mono shortcuts, the accent's soft wash under the
active row, and an optional footer of mono hints.
<!-- only: web -->
Neither iOS nor Android ships a
command palette, so both take this look in their own face.
<!-- /only -->
<!-- only: ios -->
iOS ships no command palette, so it takes this look in its own face.
<!-- /only -->
<!-- only: android -->
Android ships no command palette, so it takes this look in its own face.
<!-- /only -->

In glass mode the triggered palette is a functional-layer glass card under the
search bar, with its own search field; the search editor keeps focus while typing
filters the rows. Solid mode paints the skin's own palette.

The search placeholder names the input and its result list. Supply `accessibilityLabel` when a more specific purpose is needed. `defaultActive={-1}` starts without a highlighted result: Enter selects nothing until navigation or hovering chooses a row. Either arrow key starts at the first result from this state. Controlled indices above the visible result count clamp to the last match; negative, fractional and non-finite indices leave no active result.

Use `filtered` when a search service or index supplies ranked groups; Command keeps
those rows and their order instead of filtering their labels again. An item's
`description` supplies its secondary text. `emptyMessage` provides both the initial
prompt and the no-match message.

Use `embedded` inside a `Dialog` or `Drawer` to inherit its surface and fill its
bounds. It has no effect when `trigger` is set. Long results scroll within the
palette. `autoFocus` focuses the inline field after the containing overlay captures
its opener, so closing restores the original control. `onKeyPress` runs before
built-in navigation; call `preventDefault()` to handle an application shortcut.

## Usage

```tsx
<Command
  trigger
  groups={[
    { heading: "Actions", items: [
      { label: "New File", icon: "file", shortcut: "Ctrl+N" },
      { label: "Open File", icon: "folder", shortcut: "Ctrl+O" },
      { label: "Save", icon: "save", shortcut: "Ctrl+S" }
    ] },
    { heading: "Navigation", items: [
      { label: "Go to Dashboard", icon: "arrowRight" },
      { label: "Go to Settings", icon: "arrowRight" }
    ] }
  ]}
/>
```

## Variants

### Inline

```tsx
<Command
  groups={[
    { heading: "Actions", items: [
      { label: "New File" },
      { label: "Open File" },
      { label: "Save" }
    ] },
    { heading: "Navigation", items: [
      { label: "Go to Dashboard" },
      { label: "Go to Settings" }
    ] }
  ]}
/>
```

### Footer with key hints

```tsx
<Command
  footer
  groups={[
    { heading: "Actions", items: [
      { label: "New File" },
      { label: "Open File" },
      { label: "Save" }
    ] },
    { heading: "Navigation", items: [
      { label: "Go to Dashboard" },
      { label: "Go to Settings" }
    ] }
  ]}
/>
```

### Embedded search

```tsx
<Card flush>
  <Command embedded filtered defaultQuery="universal" groups={[
    { heading: "Guides", items: [
      { label: "Canvas", description: "A universal interface kit" }
    ] }
  ]} />
</Card>
```

### Filtering

Typing narrows the rows; `defaultQuery` seeds the filter (here only the file
actions match), and groups left with no match drop out.

```tsx
<Command
  defaultQuery="file"
  groups={[
    { heading: "Actions", items: [
      { label: "New File" },
      { label: "Open File" },
      { label: "Save" }
    ] },
    { heading: "Navigation", items: [
      { label: "Go to Dashboard" },
      { label: "Go to Settings" }
    ] }
  ]}
/>
```

### Chosen row and trailing control

Set `checked` on the chosen row. A trailing control sits beside the option and handles its own press.

```tsx
<Stateful initial="">
  {(playing, setPlaying) => <Command embedded open groups={[{ items: ["Sage", "Nova"].map(label => ({
    id: label, label, checked: label === "Nova",
    trailing: <Button ghost compactIcon circle accessibilityLabel={(playing === label ? "Pause " : "Play ") + label} onPress={() => setPlaying(playing === label ? "" : label)} iconLeft={<Icon play={playing !== label} pause={playing === label} decorative />} />,
  })) }]} />}
</Stateful>
```

## Do & Don't

### Trigger

**Do** — Surface the shortcut in a trailing kbd so the trigger advertises the faster keyboard path.

```tsx
<Command trigger />
```

**Don't** — A bare search button hides the keyboard shortcut, so power users never learn the ⌘K entry point.

```tsx
<Pressable style={{ flexDirection: "row", alignItems: "center", gap: 8, alignSelf: "flex-start", borderRadius: 6, borderWidth: 1, borderColor: tokens.input, backgroundColor: "transparent", paddingHorizontal: 12, paddingVertical: 6 }}>
  <Icon search muted size={14} />
  <Text style={{ fontSize: 14, lineHeight: 20, color: tokens.foreground }}>Search...</Text>
</Pressable>
```

### Inline

**Do** — Group commands under labels with separators and highlight the first match so results stay scannable.

```tsx
<Command open defaultActive={0} groups={[
    { heading: "Actions", items: [
      { label: "New File", icon: "file", shortcut: "Ctrl+N" },
      { label: "Save", icon: "save", shortcut: "Ctrl+S" }
    ] },
    { heading: "Navigation", items: [
      { label: "Go to Dashboard", icon: "arrowRight" },
      { label: "Go to Settings", icon: "arrowRight" }
    ] }
  ]} />
```

**Don't** — Dumping every command into one flat list with no labels makes the palette hard to scan.

```tsx
<Command open defaultActive={-1} groups={[
    { items: [
      { label: "New File", icon: "file", shortcut: "Ctrl+N" },
      { label: "Save", icon: "save", shortcut: "Ctrl+S" },
      { label: "Go to Dashboard", icon: "arrowRight" },
      { label: "Go to Settings", icon: "arrowRight" }
    ] }
  ]} />
```
