# Textarea

Multi-line input, with character count, with toolbar.

Pass `label` (and `required`) to name the field:
<!-- only: web -->
iOS and web render the label
above the control, while Android floats the Material 3 in-container label at the
top of the multiline box, making room for itself at the user's text size and
truncating on one line when it is longer than the box while the field's
accessible name stays the whole label.
<!-- /only -->
<!-- only: ios -->
iOS renders the label above the control.
<!-- /only -->
<!-- only: android -->
Android floats the Material 3 in-container label at the top of the multiline box, making room for itself at the user's text size and truncating on one line when it is longer than the box while the field's accessible name stays the whole label.
<!-- /only -->
The required star is decorative: a screen
reader hears the field as required,
<!-- only: web -->
from `aria-required` on the web and from its
name ("Bio, required") on iOS and Android.
<!-- /only -->
<!-- only: ios android -->
from its name ("Bio, required").
<!-- /only -->
The box fills the parent it is given; a step of its
own (`xs`, `lg`, …, with `start` to pin it to the leading edge) or a Container
step sets its measure.

The box is the single-line Input's on each platform. On the web it is the sunken
well with a 1 px hairline that steps to the subtle ink on hover, takes the `ring`
edge and a 4 px accent halo on focus and the `destructive` edge on error, with a
400 value on a 1.55 line; the count is an 11 px mono caption ("12 / 280").
<!-- only: web ios -->
iOS keeps
its 8 pt `card` box with the error wash and a tabular count ("12/280").
<!-- /only -->
<!-- only: web android -->
Android uses
the same opaque muted surface as the other filled fields, and its count sits at the
end of the supporting-text row.
<!-- /only -->
Its label uses `primary-text` when focused and
`destructive-text` on error. The over-limit character count also uses
`destructive-text` on every platform. Without `rows` the field starts four rows tall.

Inside an overlay, Escape follows the overlay's cancellation policy. A supplied
`onKeyPress` runs first and can call `preventDefault()` to handle Escape locally.
Cancelling an IME candidate keeps the overlay open.

`dense` preserves application paragraph fields with 13/19.5 semibold values,
the dense field inset and explicit visible rows. `eyebrow` supplies the matching
web label. `accessibilityLabel` overrides the visible label’s accessible name;
`readOnly` prevents edits without dimming or removing the field from focus.
`systemFocus` keeps the platform system focus outline.

`embedded` renders a bare editor inside a parent-owned field surface and focus frame, as used by Chat. It implies `flush` and removes the independent backing and focus outline; the parent must provide a visible focus treatment.

## Usage

```tsx
<Textarea placeholder="A few words about this project" />
```

## Variants

### With label

```tsx
<Textarea label="Description" placeholder="A few words about this project…" />
```

### Pre-filled

<!-- only: web -->
```tsx
<Textarea defaultValue="Renders natively on iOS and Android and on the web." />
```
<!-- /only -->
<!-- only: ios android -->
```tsx
<Textarea defaultValue="Renders natively on phones and tablets and on the web." />
```
<!-- /only -->

### Required

```tsx
<Textarea label="Bio" required />
```

### Character counter

```tsx
<Textarea showCount maxLength={280} />
```

### Formatting toolbar

```tsx
<Card flat flush style={{ overflow: "hidden" }}>
  <Row tight padTight>
    <Button ghost small>B</Button>
    <Button ghost small>I</Button>
  </Row>
  <Divider />
  <Textarea flush placeholder="Leave a comment…" />
</Card>
```

### Composer

`composer` sets a chat composer's metrics: 15 / 20 text 6 by 8 points in, one line by default (`rows` raises it), so one line sits
in a 44 point composer box beside 32 point controls. Pair it with `embedded`; Chat's
assistant composer uses it. `small composer` uses the default Chat hand-off's 14 / 22 text
at 5 by 0 points in, keeping the entry 32 points tall inside its 46 point well.

```tsx
<Textarea embedded composer placeholder="What would you like to build?" accessibilityLabel="Message" />
```

### Disabled

```tsx
<Textarea disabled placeholder="A few words about this project" />
```

### Measure

```tsx
<Column>
  <Textarea xs start rows={2} placeholder="xs step, pinned to the start (320)" />
  <Textarea lg start rows={2} placeholder="lg step, pinned to the start (512)" />
  <Container lg start><Textarea rows={2} placeholder="Bare, in an lg Container: fills it (512)" /></Container>
</Column>
```

### Growing

```tsx
<Textarea rows={1} maxRows={6} placeholder="Grows to six lines, then scrolls" accessibilityLabel="Notes" />
```

## Do & Don't

### With label

**Do** — Set `rows` for a sensible starting height so users can see their text; the field keeps that height and scrolls. Pass `maxRows` to let it grow.

```tsx
<Textarea label="Description" rows={3} value="This is a longer description that runs past one line and stays readable." />
```

**Don't** — A locked, single-line textarea hides long content with no way to expand.

```tsx
<View style={{ maxWidth: 400, flexDirection: "column", gap: 6 }}>
  <Text style={{ fontSize: 14, lineHeight: 20, fontWeight: "500", color: tokens.foreground }}>Description</Text>
  <TextInput numberOfLines={1} value="This is a longer description that runs past one line and gets clipped." style={{ height: 32, width: "100%", borderRadius: 6, borderWidth: 1, borderColor: tokens.input, backgroundColor: tokens.background, paddingHorizontal: 12, paddingVertical: 4, fontSize: 14, lineHeight: 20, color: tokens.foreground }} />
</View>
```

### Character counter

**Do** — Show the live count against the cap and turn it destructive past the limit so the overage is precise. `showCount` treats `maxLength` as a soft cap and flips the count (and the field) destructive automatically once you run over.

```tsx
<Textarea label="Bio" showCount maxLength={120} rows={3} value="I have been building things on the web for fifteen years and counting, across teams large and small, shipping product end to end." />
```

**Don't** — A vague "over limit" message gives no number, so users cannot tell how much to trim.

```tsx
<View style={{ maxWidth: 400, flexDirection: "column", gap: 6 }}>
  <Text style={{ fontSize: 14, lineHeight: 20, fontWeight: "500", color: tokens.foreground }}>Bio</Text>
  <Textarea rows={3} value="I have been building things on the web for fifteen years and counting, across teams large and small, shipping product end to end." />
  <View style={{ marginTop: 4, flexDirection: "row", justifyContent: "flex-end" }}>
    <Text style={{ fontSize: 11, color: tokens["muted-foreground"] }}>over limit</Text>
  </View>
</View>
```

### Formatting toolbar

**Do** — Make each control a real focusable button that toggles an active state when pressed.

```tsx
<Card flat flush style={{ overflow: "hidden" }}>
  <Row alignCenter tight padTight>
    <Button ghost small>B</Button>
    <Button ghost small>I</Button>
    <Button ghost small>{"</>"}</Button>
  </Row>
  <Divider />
  <Textarea rows={4} flush placeholder="Leave a comment" />
</Card>
```

**Don't** — Static, unclickable glyphs look like a toolbar but cannot be pressed or focused.

```tsx
<View style={{ width: 400, maxWidth: "100%", overflow: "hidden", borderRadius: 6, borderWidth: 1, borderColor: tokens.border }}>
  <View style={{ flexDirection: "row", alignItems: "center", gap: 4, borderBottomWidth: 1, borderColor: tokens.border, backgroundColor: alpha(tokens.muted, 0.3), paddingHorizontal: 12, paddingVertical: 8 }}>
    <Text style={{ paddingHorizontal: 8, fontSize: 14, lineHeight: 20, fontWeight: "700" }}>B</Text>
    <Text style={{ paddingHorizontal: 8, fontSize: 14, lineHeight: 20, fontStyle: "italic" }}>I</Text>
    <Text style={{ paddingHorizontal: 8, fontFamily: "monospace", fontSize: 11 }}>{"</>"}</Text>
  </View>
  <Textarea rows={4} placeholder="Leave a comment" style={{ borderRadius: 0, borderWidth: 0, boxShadow: "none" }} />
</View>
```

### Disabled

**Do**: Pass `disabled` so the field blocks editing and focus, matching its dimmed look: the browser takes it out of the tab order, and VoiceOver and TalkBack announce it as dimmed.

```tsx
<Textarea label="Description" rows={3} disabled value="Read-only content the user must not change." />
```

**Don't** — Dimming a textarea while leaving it editable looks disabled but still accepts input.

```tsx
<View style={{ maxWidth: 400, flexDirection: "column", gap: 6 }}>
  <Text style={{ fontSize: 14, lineHeight: 20, fontWeight: "500", color: tokens.foreground }}>Description</Text>
  <TextInput multiline editable textAlignVertical="top" value="Read-only content the user must not change." style={{ minHeight: 80, width: "100%", borderRadius: 6, borderWidth: 1, borderColor: tokens.input, backgroundColor: tokens.background, paddingHorizontal: 12, paddingVertical: 8, fontSize: 14, lineHeight: 20, color: tokens.foreground, opacity: 0.5 }} />
</View>
```
