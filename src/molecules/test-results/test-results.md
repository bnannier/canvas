# TestResults

Show structured results from a test runner. The run opens on failing suites, and each failed test can open its assertion message. Use Terminal while the runner is printing output and StackTrace when the tool itself throws.

## Usage

```tsx
<TestResults
  detail="3.4s"
  suites={[
    { name: "user-api.test.ts", detail: "1.9s", tests: [
      { name: "creates a user", detail: "12ms" },
      { name: "rejects a duplicate email", failed: true, diff: true,
        message: "expect(received).toBe(expected)\n- 409\n+ 500" },
      { name: "sends a welcome email", skipped: true },
    ] },
    { name: "checkout.test.ts", detail: "1.5s", tests: [
      { name: "applies a coupon" },
      { name: "charges the card" },
    ] },
  ]}
/>
```

Map the runner’s failed and skipped status strings to the corresponding booleans on each test. For an AI SDK tool part, set `running` during input streaming and input availability. Pass suites when output is available and set `error` when the tool reports an output error.

## Variants

### Checkout run

Inspect the payment failure to see where the retry was expected.

```tsx
<TestResults suites={[
  { name: "cart.test.ts", tests: [
    { name: "adds an item" }, { name: "removes an item" }, { name: "applies a discount code" },
  ] },
  { name: "payment.test.ts", tests: [
    { name: "charges the saved card" },
    { name: "retries a declined card", failed: true,
      message: "Expected 2 charge attempts, received 1\n\n  at Object.<anonymous> (src/payment.test.ts:58:22)" },
  ] },
]} />
```

### All passed

```tsx
<TestResults suites={[{ name: "checkout.test.ts", tests: [{ name: "accepts a coupon" }] }]} />
```

### Running

```tsx
<TestResults running command="pnpm test checkout" />
```

### Failed to run

```tsx
<TestResults error command="pnpm test checkout" />
```

### Single suite

```tsx
<TestResults defaultOpen suites={[{ tests: [{ name: "accepts a coupon" }] }]} />
```

### Expected and received

```tsx
<TestResults suites={[{ tests: [{ name: "returns the total", failed: true, diff: true, message: "- 42\n+ 41" }] }]} />
```

### ANSI messages

```tsx
<TestResults ansi suites={[{ tests: [{ name: "returns the total", failed: true, message: "\u001b[31mExpected 42\u001b[0m" }] }]} />
```

### Copy

```tsx
<TestResults copy suites={[{ tests: [{ name: "returns the total", failed: true, message: "Expected 42" }] }]} />
```

### Custom words

```tsx
<TestResults defaultOpen suites={[{ name: "Cart", tests: [{ name: "applies discount", skipped: true }] }]}
  formatSummary={counts => `${counts.passed} passed, ${counts.failed} failed, ${counts.skipped} skipped`}
  formatSuite={(name, counts) => `${name} (${counts.total}) · ${counts.failed} failed, ${counts.skipped} skipped`}
  formatTest={test => test.failed ? `Failed — ${test.name}` : test.skipped ? `Skipped — ${test.name}` : test.name} />
```

### Disabled

```tsx
<TestResults disabled suites={[{ name: "a.test.ts", tests: [{ name: "works" }] }]} />
```

## Do & Don't

### Count the reported tests

**Do** — Pass suites so the counts update with the results.

```tsx
<TestResults suites={[{ name: "checkout.test.ts", tests: [{ name: "accepts a coupon" }] }]} />
```

**Don't** — Repeat the counts by hand in the title.

```tsx
<TestResults title="Ran 5 tests" suites={[{ name: "checkout.test.ts", tests: [{ name: "accepts a coupon" }] }]} />
```

### Name each outcome

**Do** — Keep failed and skipped outcomes in the test names.

```tsx
<TestResults suites={[{ tests: [{ name: "returns the total", failed: true, message: "Expected 42" }] }]} />
```

**Don't** — Drop the outcome when formatting a test.

```tsx
<TestResults formatTest={test => test.name} suites={[{ tests: [{ name: "returns the total", failed: true, message: "Expected 42" }] }]} />
```

### Present structured results

**Do** — Let readers inspect the tests that produced a summary.

```tsx
<TestResults defaultOpen suites={[{ tests: [{ name: "accepts a coupon" }] }]} />
```

**Don't** — Reduce a structured report to a command’s output.

```tsx
<Terminal command="pnpm test" output="1 test passed" latest />
```

## Default words

- The finished run reads “Ran 5 tests, 1 failed, 1 skipped”. Zero failure and skip counts drop out. Use `formatSummary` to change these words.
- A busy run reads “Running tests” and a tool error reads “Failed to run tests”. A supplied command replaces “tests”. Use `title` to replace the run’s words in any state.
- Named suites show their name and the same counts. Use `formatSuite` to replace them. Unnamed suites list their tests directly.
- Passed tests use their names. Other outcomes add “Failed:” or “Skipped:”. Use `formatTest` to change these labels.

## Accessibility

Enter or Space toggles a run, suite or failed test with content. Tab moves among the available controls. A long failure message scrolls with the arrow keys when focused. Each list uses its parent title as its accessible name.
