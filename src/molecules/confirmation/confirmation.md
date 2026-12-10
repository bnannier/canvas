# Confirmation

Ask before an agent deletes data, spends money, or sends something. Place the question in the message where the tool call will appear. Readers can keep using the conversation while the question is open.

## Usage

```tsx

<Stateful initial="">
  {(decision, setDecision) => decision ? <Column snug>
    <Typography small>{decision}</Typography>
    <Button small outline onPress={() => setDecision("")}>Review again</Button>
  </Column> : <Confirmation icon="fileText" title="Apply the proposed wording?"
    description="Update the selected requirement in this sample plan."
    onApprove={() => setDecision("Wording updated")} onDeny={() => setDecision("Original wording kept")} />}
</Stateful>
```

## Variants

### Destructive

```tsx
<Confirmation destructive icon="trash2" title="Delete the staging database?" description="The nightly backup is available for recovery." />
```

### With the full input

```tsx
<Confirmation title="Apply the release tag?" icon="terminal">
  <CodeBlock compact wrap code={'git tag -a v2.1.0 -m "Stable release"'} />
</Confirmation>
```

### Sending

Set the sending flag while your app submits the answer. The selected action shows progress and both buttons become inert.

```tsx
<Stateful initial="ready">
  {(answer, setAnswer) => (
    <Column snug>
      <Confirmation title="Send the release notes?" approving={answer === "approve"} denying={answer === "deny"}
        onApprove={() => setAnswer("approve")} onDeny={() => setAnswer("deny")} />
      {answer !== "ready" && <Button small ghost onPress={() => setAnswer("ready")}>Reset</Button>}
    </Column>
  )}
</Stateful>
```

### After the answer

Replace the question with a ToolCall and move focus to the next place the reader can act, usually your message input. This example focuses Ask again after the answer. Asking again returns focus to Deny. ChatComposer currently exposes mount-time autofocus only.

```tsx
<Stateful initial="initial">
  {(answer, setAnswer) => (
    <Column snug>
      {answer === "initial" || answer === "again" ? (
        <Confirmation title="Clear the build output?" destructive autoFocus={answer === "again"}
          onApprove={() => setAnswer("approved")} onDeny={() => setAnswer("denied")} />
      ) : (
        <Column snug>
          <ToolCall running={answer === "approved"} denied={answer === "denied"}
            title={answer === "approved" ? "Clearing the build output" : "Denied the cleanup request"} />
          <Button small outline ref={(button) => button?.focus()} onPress={() => setAnswer("again")}>Ask again</Button>
        </Column>
      )}
    </Column>
  )}
</Stateful>
```

### With a reason

```tsx
<Stateful initial="">
  {(reason, setReason) => (
    <Stateful initial="">
      {(answer, setAnswer) => answer
        ? <ToolCall title={answer} denied={answer !== "Deleting the release draft"} running={answer === "Deleting the release draft"} />
        : <Confirmation title="Delete the release draft?" destructive
            onApprove={() => setAnswer("Deleting the release draft")} onDeny={() => setAnswer(reason.trim() ? "Denied: " + reason.trim() : "Denied deletion")}>
            <Input small value={reason} onChangeText={setReason} placeholder="Optional reason for denying" accessibilityLabel="Reason for denying" />
          </Confirmation>}
    </Stateful>
  )}
</Stateful>
```

### Your own words

```tsx
<Confirmation title="Send the invoice to Ava?" icon="send" approveLabel="Send" denyLabel="Keep draft" />
```

### Focus on appearance

For a question that blocks the run, move focus to Deny when it appears. Leave autoFocus off while the reader is typing.

```tsx
<Stateful initial={false}>
  {(asking, setAsking) => asking
    ? <Confirmation autoFocus title="Publish the draft?" onDeny={() => setAsking(false)} onApprove={() => setAsking(false)} />
    : <Button small outline onPress={() => setAsking(true)}>Review publication</Button>}
</Stateful>
```

### Disabled

```tsx
<Confirmation disabled title="Archive the previous release?" description="This request belongs to an earlier turn." />
```

## Do & Don't

### Name the exact call

**Do** — Use the input the tool will receive.

```tsx
<Confirmation title="Run rm -rf dist?" destructive />
```

**Don't** — Paraphrase a command so its scope disappears.

```tsx
<Confirmation title="Tidy up?" />
```

### Ask at a consequential step

**Do** — Ask before sending a message.

```tsx
<Confirmation title="Email the invoice to Ava?" />
```

**Don't** — Interrupt every read.

```tsx
<Confirmation title="Read the project name?" />
```

### Choose where the answer belongs

**Do** — Keep an agent’s approval request in its message.

```tsx
<Confirmation title="Publish the release?" />
```

**Don't** — Use an inline question when closing a modal requires an answer. Use AlertDialog for that workflow.

```tsx
<Confirmation title="Discard unsaved edits and close this dialog?" />
```

### Ask once per call

**Do** — Give the reader a decision with one outcome.

```tsx
<Confirmation title="Archive the July invoice?" />
```

**Don't** — Bundle independent calls into one answer.

```tsx
<Confirmation title="Archive the invoice and delete the customer?" />
```
