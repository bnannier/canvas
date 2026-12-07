# Plan

Show the steps known before an agent starts. Plan counts completed steps and marks each step using the flags your app supplies. Use Task when the agent discovers its steps along the way.

Pass `running` only while the reply streams. The plan folds when all steps finish. After a reader opens or closes it, their choice persists across updates.

## Usage

```tsx
<Plan running title="Fix the failing build" steps={[
  { id: "reproduce", title: "Reproduce the failure" },
  { id: "edit", title: "Fix the type error", running: true },
  { id: "test", title: "Run the test suite", pending: true },
  { id: "build", title: "Build the project", pending: true },
]} />
```

## Variants

### Finished

Use `defaultOpen` to leave the completed checklist available for review.

```tsx
<Plan defaultOpen title="Migrate the settings page" steps={[
  { title: "Move the settings form" },
  { title: "Check the new route" },
]} />
```

### Failed step

Flag the plan as well as the failed step so the failure stays visible when folded. Place the recovery action below the steps.

```tsx
<Stateful initial={false}>
  {(retried, setRetried) => (
    <Plan error={!retried} title={retried ? "Fixed the build" : "Failed to fix the build"} steps={[
      { title: "Reproduce the failure" },
      { title: retried ? "Regenerated the types" : "Failed to update the types", error: !retried },
    ]}>
      {"The type definitions come from the project schema."}
      {!retried && <Button primary onPress={() => setRetried(true)}>Regenerate types</Button>}
    </Plan>
  )}
</Stateful>
```

### Stopped mid-plan

The dot keeps the current step identifiable when streaming stops.

```tsx
<Plan title="Fix the failing build" steps={[
  { title: "Reproduce the failure" },
  { title: "Fix the type error", running: true },
  { title: "Run the test suite", pending: true },
]} />
```

### Translated count

Supply the count in the reader’s language and include each step’s state in its accessible name.

```tsx
<Plan title="Migrer les paramètres" detail="1 sur 2 terminé" steps={[
  { title: "Déplacer le formulaire", accessibilityLabel: "Déplacer le formulaire, terminé" },
  { title: "Vérifier le lien", pending: true, accessibilityLabel: "Vérifier le lien, en attente" },
]} />
```

### Disabled

```tsx
<Plan disabled title="Migrate the settings page" steps={[
  { title: "Move the settings form" },
  { title: "Check the new route" },
]} />
```

## Do & Don't

### Place approval under the checklist

**Do** — Give the reader the steps before asking for approval.

```tsx
<Stateful initial={false}>
  {(approved, setApproved) => (
    <Plan title="Publish the guide" steps={[{ title: "Publish the reviewed copy", pending: !approved }]}>
      <Button primary disabled={approved} onPress={() => setApproved(true)}>{approved ? "Approved" : "Approve"}</Button>
    </Plan>
  )}
</Stateful>
```

**Don't** — Put the approval action before the plan it refers to.

```tsx
<Row snug>
  <Button primary>Approve</Button>
  <Plan title="Publish the guide" steps={[{ title: "Publish the reviewed copy", pending: true }]} />
</Row>
```

### List the whole plan

**Do** — Include future steps so the count has a stable total.

```tsx
<Plan title="Review the release" steps={[{ title: "Read the changes" }, { title: "Check the build", pending: true }]} />
```

**Don't** — Append steps as they are discovered. Use Task for that workflow.

```tsx
<Plan title="Review the release" steps={[{ title: "Read the changes" }]} />
```

### Name the failure

**Do** — Say what failed in the title.

```tsx
<Plan error title="Failed to build" steps={[{ title: "Failed to resolve the import", error: true }]} />
```

**Don't** — Leave the glyph to explain the failure.

```tsx
<Plan error title="Build" steps={[{ title: "Resolve the import", error: true }]} />
```

## Streaming updates

Keep a stable ID for the plan data part and send its full list on every update. Place the Plan in an assistant message’s `body` in Chat. A step with no status flags is done. A failed step remains unfinished and the plan stays open until the reader folds it.
