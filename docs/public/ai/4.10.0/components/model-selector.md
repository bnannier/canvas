# ModelSelector

Package: @nannier/canvas
Version: 4.10.0
Status: source-snapshot (not proof of an npm release)
Source SHA-256: 2a223f8415177259eda0754778d80737f7039c9a6453636a2de004221ba3f51a

Source: `src/molecules/model-selector/model-selector.md`
Human reference: https://canvas.nannier.com/components/model-selector

## Public imports

```tsx
import { ModelSelector } from "@nannier/canvas";
```

The following examples are source excerpts. Supply application data and handlers; snippets using `tokens` read `const { tokens } = useTheme()` inside a component. Import React hooks from React. Intentional “Don't” examples illustrate unsupported patterns.

Choose the model, effort or mode for the next message. The trigger displays the current choice.

## Usage

```tsx
<Stateful initial="gpt-5">
  {(model, setModel) => (
    <ModelSelector
      value={model}
      onValueChange={setModel}
      options={[
        { value: "gpt-5", label: "GPT-5", group: "OpenAI", mark: <Avatar tiny initials="O" /> },
        { value: "gpt-5-mini", label: "GPT-5 mini", group: "OpenAI", mark: <Avatar tiny initials="O" /> },
        { value: "claude-opus", label: "Claude Opus", group: "Anthropic", mark: <Avatar tiny initials="A" /> },
        { value: "claude-sonnet", label: "Claude Sonnet", group: "Anthropic", mark: <Avatar tiny initials="A" /> },
        { value: "claude-haiku", label: "Claude Haiku", group: "Anthropic", disabled: true, detail: "Pro" },
      ]}
    />
  )}
</Stateful>
```

## Variants

### Effort

```tsx
<ModelSelector label="Effort" labeled defaultValue="medium" options={[{ value: "low", label: "Low" }, { value: "medium", label: "Medium" }, { value: "high", label: "High" }]} />
```

### Groups

```tsx
<ModelSelector options={[{ value: "gpt-5", label: "GPT-5", group: "OpenAI" }, { value: "claude-sonnet", label: "Claude Sonnet", group: "Anthropic" }]} />
```

### Descriptions and details

```tsx
<ModelSelector options={[{ value: "fast", label: "Fast", description: "Quick replies for everyday tasks", detail: "Default" }, { value: "deep", label: "Deep", description: "More time for complex questions", detail: "Preview" }]} />
```

### Disabled option

```tsx
<ModelSelector options={[
        { value: "gpt-5", label: "GPT-5", group: "OpenAI", mark: <Avatar tiny initials="O" /> },
        { value: "gpt-5-mini", label: "GPT-5 mini", group: "OpenAI", mark: <Avatar tiny initials="O" /> },
        { value: "claude-opus", label: "Claude Opus", group: "Anthropic", mark: <Avatar tiny initials="A" /> },
        { value: "claude-sonnet", label: "Claude Sonnet", group: "Anthropic", mark: <Avatar tiny initials="A" /> },
        { value: "claude-haiku", label: "Claude Haiku", group: "Anthropic", disabled: true, detail: "Pro" },
      ]} />
```

### Disabled control

```tsx
<ModelSelector disabled options={[{ value: "gpt-5", label: "GPT-5" }, { value: "gpt-5-mini", label: "GPT-5 mini" }]} />
```

### End aligned

```tsx
<Row end>
  <ModelSelector end options={[{ value: "gpt-5", label: "GPT-5" }, { value: "gpt-5-mini", label: "GPT-5 mini" }]} />
</Row>
```

### In the composer

```tsx
<Stateful initial={{ draft: "Compare the two approaches", model: "gpt-5", effort: "medium" }}>
  {(state, setState) => (
    <ChatComposer
      value={state.draft}
      onChangeText={draft => setState({ ...state, draft })}
      onSend={() => setState({ ...state, draft: "" })}
      onAttach={() => {}}
      tools={<>
        <ModelSelector value={state.model} onValueChange={model => setState({ ...state, model })} options={[{ value: "gpt-5", label: "GPT-5" }, { value: "gpt-5-mini", label: "GPT-5 mini" }]} />
        <ModelSelector label="Effort" labeled value={state.effort} onValueChange={effort => setState({ ...state, effort })} options={[{ value: "low", label: "Low" }, { value: "medium", label: "Medium" }, { value: "high", label: "High" }]} />
      </>}
    />
  )}
</Stateful>
```

## Do & Don't

### Name the setting

**Do** — Include the setting in the accessible name.

```tsx
<ModelSelector label="Effort" labeled options={[{ value: "low", label: "Low" }, { value: "medium", label: "Medium" }, { value: "high", label: "High" }]} />
```

**Don't** — Name the control with just the current value.

```tsx
<ModelSelector label="Effort" accessibilityLabel="Low" options={[{ value: "low", label: "Low" }, { value: "medium", label: "Medium" }, { value: "high", label: "High" }]} />
```

### One component

**Do** — Use a selector for each setting.

```tsx
<Row snug wrap>
  <ModelSelector options={[{ value: "gpt-5", label: "GPT-5" }, { value: "gpt-5-mini", label: "GPT-5 mini" }]} />
  <ModelSelector label="Effort" labeled options={[{ value: "low", label: "Low" }, { value: "medium", label: "Medium" }, { value: "high", label: "High" }]} />
</Row>
```

**Don't** — Maintain checked flags and trigger text separately.

```tsx
<Dropdown trigger="GPT-5" items={[{ label: "GPT-5", selected: false }, { label: "GPT-5 mini", selected: true }]} />
```

### Logos come from the app

**Do** — Supply a mark alongside the option label.

```tsx
<ModelSelector options={[{ value: "gpt-5", label: "GPT-5", mark: <Avatar tiny initials="O" /> }]} />
```

**Don't** — Use a generic command glyph to identify a provider.

```tsx
<Dropdown trigger="GPT-5" items={[{ label: "GPT-5", icon: "cpu", selected: true }]} />
```

## What the app owns

Supply the available options, persist the choice and validate a saved value against the current list. Send the model and effort with each message and enforce the allowed choices on the server.

## Supported props

### ModelSelectorProps

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| options | readonly ModelSelectorOption[] | yes |  | The choices, top to bottom. |
| value | string \| undefined | no |  | The chosen option's `value` (CONTROLLED). Omit for uncontrolled use. |
| defaultValue | string \| undefined | no |  | The initially chosen `value`. Without it and without `value`, the first enabled option. |
| onValueChange | ((value: string) => void) \| undefined | no |  | Called with the newly chosen `value`. Picking the chosen option again calls nothing. |
| label | string \| undefined | no | "Model" | The setting's name ("Model", "Effort"): it names the menu, and with the chosen option's label names the trigger ("Model: GPT-5"). Defaults to "Model". |
| labeled | boolean \| undefined | no | false | Write the setting's name on the trigger too: "Effort: Medium" in place of "Medium". |
| placeholder | string \| undefined | no |  | Trigger text while no option is chosen (a `value` that matches none). Defaults to `label`. |
| accessibilityLabel | string \| undefined | no |  | Overrides the trigger's accessible name. It must contain the trigger's visible text; one that does not is ignored and the trigger is named by its text (Dropdown's `triggerLabel` rule). |
| open | boolean \| undefined | no | false | Controlled open state. Omit for uncontrolled use. |
| defaultOpen | boolean \| undefined | no | false | The initial open state for uncontrolled use. |
| onOpenChange | ((open: boolean) => void) \| undefined | no |  | Called with the next open state on every open and close. |
| end | boolean \| undefined | no | false | Align the menu's trailing edge with the trigger's, for a trigger at the end of a row. |
| disabled | boolean \| undefined | no | false | The trigger is inert and the menu never opens, as while a reply streams. |
| testID | string \| undefined | no |  | E2E hook forwarded to the root element. |
| style | LayoutStyle | no |  | Composition within a parent only: never a restyle and never a width. |

See [installation](https://canvas.nannier.com/ai/4.10.0/installation.md) for required peers and feature fallbacks.
