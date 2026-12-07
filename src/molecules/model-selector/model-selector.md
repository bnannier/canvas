# ModelSelector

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
