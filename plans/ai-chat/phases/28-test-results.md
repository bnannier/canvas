# Phase 28: Test Results → `TestResults`

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/test-results |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/test-results.md` |
| Kind | New kit component |
| Canvas exports | `TestResults`, types `TestResultsProps`, `TestSuite`, `TestCase`, `TestCounts`. The glyph `flaskConical` (a new `IconName` and `Icon` boolean). Kit-internal, not public: `countTests`, `outcomeOf`, `testRunStatus`, `summaryWords`, `suiteWords`, `testWords` |
| Tier and directory | molecule, `src/molecules/test-results/` |
| Docs page | `components/test-results`, new |
| Depends on | 01 (`Trace` and `TraceLine`: the run, suite and test lines, their status inks and disclosure, and the kit-internal `useLiveDisclosure`); 02 (`CodeBlock`'s `error`, `maxLines`, `ansi` and its `diff` rows for a failed test's message, and `OUTPUT_LINES`, the shared output cap in `src/style/output-lines.ts`); 26 (the page's Do and Don't sets this component against a `Terminal`) |
| Unblocks | none |
| Size | M: one composed component with three data types, computed counts and their words, a three-level open rule, one new glyph, the docs page and a line in the `c-agent-output` card |
| New capability needed | none |

## 1. What the shadcn component does

**When to use it.** Use `TestResults` once a test runner has reported structured results (suites, tests, outcomes, error messages). While the run is still printing, show it as a `Terminal` (phase 26), or as `TestResults running` when the app has no output to show. Use `StackTrace` (phase 27) for a tool that threw rather than a test that failed. Use `ToolCall` (phase 10) for a tool call whose output is not a test report.

Test Results shows an agent's test run as one line of counts ("Ran 5 tests, 1 failed") that opens on a line per suite; each suite opens on its tests, and each failed test opens on its error in a code block.

**Parts.** shadcn.io ships no file for it. The run, each suite and each failed test is a `TraceCollapsible` with a trigger and content; every line is a `TraceLine` with a status; errors are `CodeBlock`s. The run line has a flask icon and the counts title; a suite line is titled "user-api.test.ts, 3 tests, 1 failed, 1 skipped"; a passed test is a plain line with a check icon; a skipped test a plain line with a dashed circle, titled "Skipped …"; a failed test an expandable line with an X icon, titled "Failed …". The error block is a small, wrapping code block capped at `max-h-64`, which may show expected and received lines as removed and added rows. A trailing description carries the duration.

**States.**

- Running: one line that does not expand, "Running pnpm test checkout", shimmering.
- Finished, all passed: no status, the counts title.
- Finished with failures: error status, the run open.
- Suite passed: closed. Suite with a failure: open.
- Failed test: closed in the Suites demo, open in the chat reply demo.
- Passed and skipped tests: plain lines; a skip is not a failure, so it neither turns red nor opens its suite.
- Tool failure (`output-error`): "Failed to run" and the command.

**Behaviour rules.**

- The run, each suite and each failed test toggle independently. Owner: the component; the app computes `defaultOpen` from the counts.
- The app writes the counts into the titles, omitting zero counts; the run totals every suite. Owner: the app.
- A non-passing test's title says "Failed" or "Skipped", so the meaning is not in colour alone.
- Skipped tests count in the total but not as failures.
- A failed test's error is in a code block that wraps and scrolls past `max-h-64`.
- Expected against received can be drawn as removed and added rows.
- While running there is one running line until results arrive; then the run line replaces it in the same place.
- The duration goes in the trailing description after the title.

**Keyboard and accessibility.** The run, suites and failed tests are buttons with an expanded state, named by their titles; passed and skipped tests are plain text with no tab stop. An open test's error is in the tab order and set left to right. Icons are hidden; red is visual only; counts and the words "Failed" and "Skipped" carry the results. Tab moves to the next line that opens or into an open error; Shift+Tab back; Enter and Space toggle.

**Data.** The tool output is `{ suites: [{ name?, tests: [{ name, status, error? }] }] }` with status `"passed" | "failed" | "skipped"`; `failed` is the tests whose status is failed and `total` is the number of tests. Tool part states: `input-streaming` and `input-available` show the running line; `output-available` builds the run; `output-error` is "Failed to run".

**Unverified**

- The exact status strings for passed and skipped tests are inferred from the examples; only `failed` is shown in code.
- The suite markup for the many-file case is described, not shown in the Usage code.

## 2. What Canvas has today

**Pieces phases 01 and 02 add** (neither has landed):

- Phase 01's `TraceLine`: `title`, `detail`, `icon`, `running`, `error`, `pending`, `children` (expandable when non-empty, static text otherwise), `open`, `defaultOpen`, `onOpenChange`, `disabled`; the pending ink is the receding `subtle-foreground`; `Trace` is a named list (`plans/ai-chat/phases/01-trace.md`, sections 4 to 6). Its kit-internal `useLiveDisclosure` is exported from `src/style/index.ts` beside `use-controllable-state.js` (`src/style/index.ts:33`).
- Phase 02's `CodeBlock`: `error`, `maxLines`, `ansi`, `copyValue`, and the rule that `ansi` wins over `diff` when both are passed (`plans/ai-chat/phases/02-code-block.md`, section 4).
- Phase 02's `OUTPUT_LINES` in `src/style/output-lines.ts`.

**CodeBlock's diff rows exist today.** `diff` reads each line's first character as a marker: `+` added, `-` removed, anything else context; added and removed rows take green and red washes (`src/molecules/code-block/code-block.shared.tsx:224-230`, `parseDiffLine` at `src/molecules/code-block/code-block.shared.tsx:364-370`). An expected and received pair written as `- expected` and `+ received` lines is drawn as removed and added rows with no new capability.

**Glyphs.** `check` (`src/atoms/icon/icon.glyphs.ts:357`), `x` (`src/atoms/icon/icon.glyphs.ts:2091`), `circleDashed` (`src/atoms/icon/icon.glyphs.ts:393`), `fileCode` (`src/atoms/icon/icon.glyphs.ts:714`) and `listChecks` (`src/atoms/icon/icon.glyphs.ts:1095`) are in the kit. There is no flask or test tube glyph. Glyphs come from Lucide by name through the catalog in `tools/icongen/icons.ts` (its header, `tools/icongen/icons.ts:1-5`, says how to add one), whose "Development & data" category holds `terminal`, `bug` and the other developer glyphs (`tools/icongen/icons.ts:172-179`). The installed Lucide set has `flask-conical`, drawn from three paths (`node_modules/lucide-static/icons/flask-conical.svg`).

**A data item with a status precedence exists.** `ServiceHealthList` resolves each item's status with a first-match chain over two booleans, `down` then `degraded` (`src/charts/service-health-list/service-health-list.shared.tsx:98-102`), recorded as an axis subject over item data (`tools/axes/registry.ts:604`). A test's outcome follows that form.

**Related kit components, not composed.** `DataTable` (`src/organisms/data-table/`) and `Progress` (`src/atoms/progress/`) are what shadcn.io lists as related; a test report in a reply is a trace of lines, not a table or a bar.

**Missing.** No component reports a test run; nothing computes counts from a result tree or composes their words; no glyph for tests; no export named `TestResults`, `TestSuite`, `TestCase` or `TestCounts` (`tools/api/manifest.ts` lists none of them).

## 3. Conversion decisions

**Parts and props**

| shadcn.io | Canvas |
|---|---|
| (no exports of its own) | one component, `TestResults`, composing `TraceLine`, `Trace` and `CodeBlock` |
| Run level `TraceCollapsible` | the outer `TraceLine` |
| Run `defaultOpen` (open when failed > 0) | built-in rule: open while any test failed (section 6); `defaultOpen` and `open` remain |
| (none) | `disabled` on the run line: it ignores the reader's toggle and is skipped by Tab; the built-in rule still opens a failed run (phase 01, rule 6) |
| Run `status` error or running | `error`, `running` props; a run with a failed test takes the error ink |
| Run flask icon | the new `flaskConical` glyph |
| Run counts title | `summaryWords(counts)`, or `formatSummary`, or `title` |
| Run content, a nested `Trace` | a `Trace` labelled by the run's title |
| Suite level `TraceCollapsible` per file | a `TraceLine` per named suite, `fileCode` glyph |
| Suite title with counts, zeros omitted | `suiteWords(name, counts)`, or `formatSuite` |
| Suite `defaultOpen` from its failures | built in: a suite with a failure starts open |
| Passed test: plain line, check icon | a static `TraceLine` with `check` |
| Skipped test: plain line, dashed circle, "Skipped …" | a static `TraceLine pending` with `circleDashed`, "Skipped: <name>" |
| Failed test: collapsible, error, X icon, "Failed …" | a `TraceLine error` with `x`, "Failed: <name>", expandable when it has a `message` |
| Error block: small `CodeBlock`, `wrap`, `max-h-64` | `CodeBlock error compact wrap maxLines={OUTPUT_LINES}` |
| `CodeBlockLine` `variant` removed or added | `TestCase.diff`: the block takes `diff`, and `-` and `+` lines are removed and added rows |
| `TraceDescription` (duration) | `detail` on the run, `TestSuite.detail`, `TestCase.detail` |
| `className` | dropped |

**States**

| shadcn.io | Canvas |
|---|---|
| Running, one static line | `running`: "Running <command>" or "Running tests", suites ignored, static |
| All passed | no status, "Ran 5 tests" |
| Finished with failures, open | the error ink, open by the built-in rule |
| Suite passed, closed | closed |
| Suite with a failure, open | starts open |
| Failed test closed (Suites demo) or open (chat demo) | starts closed (section 12) |
| Passed, skipped: plain | static lines |
| Skip is not a failure | `outcomeOf`: failed wins over skipped, and only failed counts as a failure |
| Tool failure, "Failed to run" | `error`: "Failed to run <command>" or "Failed to run tests" |

**Behaviour, keyboard and accessibility**

| shadcn.io rule | Canvas |
|---|---|
| Run, suites and failed tests toggle independently | each is its own `TraceLine`; the run is controllable, suites and tests are component-held |
| App writes counts into titles, zeros omitted, run totals all suites | the component computes `TestCounts` and composes the words; the app overrides them with three format functions (section 4) |
| Titles say Failed or Skipped | the default words; an override is documented to keep them |
| Skips count in total, not as failures | `countTests` |
| Error wraps and scrolls past the cap | `wrap` and `maxLines` |
| Expected against received as removed and added rows | `TestCase.diff` |
| Running line replaced in place by the run line | the same component instance: `running` turns off and `suites` arrive |
| Duration in the trailing description | `detail` |
| Lines that open are buttons named by their titles | `TraceLine`'s expandable kind |
| Passed and skipped are plain text with no tab stop | static `TraceLine`s |
| Open error in the tab order, left to right | `CodeBlock`'s capped viewport is a tab stop while it overflows; its surface is pinned left to right |
| Icons hidden; counts and words carry the results | the same |
| Tab, Shift+Tab, Enter, Space | section 6 |

**Browser-only mechanisms**

| shadcn.io | Canvas |
|---|---|
| CSS shimmer on the running title | phase 01's opacity loop |
| Native `pre` scrolling and focus | `CodeBlock`'s capped `ScrollView` and scroll focus |
| Title truncation with a fixed trailing description | `TraceLine`'s one-line title and non-shrinking `detail` |
| Collapsible height animation | phase 01's `LayoutAnimation` reveal on devices |
| `dir="ltr"` on error text | `CodeBlock`'s left-to-right code surface |

**Composed from**

| shadcn.io | Canvas |
|---|---|
| Trace | `TraceLine` and `Trace` |
| Code Block | `CodeBlock` |
| Terminal, Stack Trace (related) | phases 26 and 27; section 1 says when to use which |
| Tool | `ToolCall` (phase 10), not composed |
| Subagent (related) | `Subagent` (phase 13), not composed |
| Table, Progress (related) | not composed (section 2) |
| Message, Bubble, Message Scroller | not composed: phase 08's `body` row (section 9) |
| Button | not composed: every control is a `TraceLine` row or the `CodeBlock` copy control |

**Dependencies and data**

| shadcn.io | Canvas |
|---|---|
| Base UI Collapsible via Trace | `TraceLine` |
| lucide-react `CheckIcon`, `XIcon` | the kit `check` and `x` glyphs |
| lucide-react `FlaskConicalIcon` | the kit `flaskConical` glyph, added in this phase |
| AI SDK tool parts | the app maps them to `running`, `error` and `suites` |
| `{ suites: [{ name?, tests: [{ name, status, error? }] }] }` | `TestSuite { name?, tests, detail? }` and `TestCase { name, failed?, skipped?, message?, diff?, detail? }`: the status string becomes two booleans (DECISIONS 3.3), `error` becomes `message` so it cannot be read as the status word |
| `failed` = failed tests, `total` = number of tests | `TestCounts`, computed by `countTests` |

**AI Elements equivalent.** It had seventeen parts (summary, header, duration, progress, suites, tests, status, error message, error stack). Canvas folds them into one component with data props; the progress bar is dropped (the counts in words carry it), and the error message and stack are one `message` string.

**Names.** `TestResults` is fixed by DECISIONS section 2. `TestSuite`, `TestCase` and `TestCounts` are plain domain nouns (DECISIONS 3.12): a runner's own words for a file of tests, one test and a tally. `TestCase` rather than `Test`, because `Test` would shadow too much in an app's own code. `message` is what a runner calls a failure's text. `formatSummary`, `formatSuite` and `formatTest` follow the kit's function-valued words (`formatValue`, `src/charts/chart/chart.shared.tsx:118`) and phase 27's `formatFrameworkFrames`.

**One component, typed data.** The run, its suites and its tests are a fixed shape (DECISIONS 3.2), so the component takes `suites` and lays out all three levels. No skin: it composes `TraceLine`, `Trace` and `CodeBlock`, imported directly (`src/molecules/card/card.shared.tsx:11` is the precedent).

**State.** The app owns `suites`, `running`, `error`, `command`, `title` and the format functions. The component owns the counts, the words, the run line's open state when uncontrolled, every suite's and every test's open state, and the copy feedback (inside `CodeBlock`).

## 4. Canvas API

```ts
import type { GestureResponderEvent } from "react-native";
import type { LayoutStyle } from "../../style/index.js";

/** One test, as the runner reported it. Passed unless `failed` or `skipped` is set. */
export interface TestCase {
  /** The test's name: "creates a user with a hashed password". */
  name: string;
  /** The test failed. Wins over `skipped`. */
  failed?: boolean;
  /** The test was skipped. It counts in the total but not as a failure. */
  skipped?: boolean;
  /** A failed test's error: the runner's message and the assertion's frame. */
  message?: string;
  /** `message` is an expected and received pair as `-` and `+` lines: draw them as removed and added rows. */
  diff?: boolean;
  /** A short trailing value, usually the duration. */
  detail?: string | number;
}

/** A file of tests. A suite with no `name` lists its tests directly under the run line. */
export interface TestSuite {
  /** The file or describe block: "user-api.test.ts". */
  name?: string;
  /** The suite's tests, in the order the runner reported them. */
  tests: readonly TestCase[];
  /** A short trailing value, usually the suite's duration. */
  detail?: string | number;
}

/** The counts the component computes, passed to the format functions. */
export interface TestCounts {
  /** Every test, skipped ones included. */
  total: number;
  /** Tests neither failed nor skipped. */
  passed: number;
  /** Failed tests. */
  failed: number;
  /** Skipped tests that did not fail. */
  skipped: number;
}

/**
 * An agent's test run, as one line of counts that opens on its suites and their tests.
 * FILL: it spans the parent it is given.
 */
export interface TestResultsProps {
  /** The results. Ignored while `running` or `error`. */
  suites?: readonly TestSuite[];
  /** The command that ran the tests, used in the running and failed-to-run words. */
  command?: string;

  /** The run is in progress: "Running <command>", one line with no content. */
  running?: boolean;
  /** The run failed before it reported results: "Failed to run <command>". Wins over `running`. */
  error?: boolean;

  /** Replaces the run line's words in every state. */
  title?: string;
  /** A short trailing value on the run line, usually the duration. */
  detail?: string | number;
  /** Words for the finished run line. @default "Ran 5 tests, 1 failed, 1 skipped", zero counts left out */
  formatSummary?: (counts: TestCounts) => string;
  /** Words for a suite line. @default "user-api.test.ts, 3 tests, 1 failed, 1 skipped" */
  formatSuite?: (name: string, counts: TestCounts) => string;
  /** Words for a test line. @default "Failed: <name>", "Skipped: <name>", or the name */
  formatTest?: (test: TestCase) => string;

  /** Failure messages carry ANSI escape sequences. Not applied to a `diff` message. */
  ansi?: boolean;
  /** Show the copy control on each failure message. */
  copy?: boolean;
  /** Called with the copied message when a copy control is pressed. */
  onCopy?: (text: string, event: GestureResponderEvent) => void;

  /** Controlled open state of the run line. */
  open?: boolean;
  /** Initial open state of the run line when uncontrolled. @default false */
  defaultOpen?: boolean;
  /** Called with the reader's choice when they open or fold the run line. */
  onOpenChange?: (open: boolean) => void;
  /** The reader cannot open or fold the run line: it ignores presses and is skipped by Tab. The built-in rule still opens a failed run. */
  disabled?: boolean;

  /** Replaces the run line's composed accessible name (title and detail). */
  accessibilityLabel?: string;
  /** E2E hook forwarded to the run line's root. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width. */
  style?: LayoutStyle;
}
```

**Axes.**

- Run status: `error`, then `running`; neither is finished. Resolved by `testRunStatus(p)` in `src/molecules/test-results/test-results.logic.ts`, a first-match chain over the two props. A finished run with at least one failed test draws the `error` ink on its line; that is read from the counts, not a third prop (section 12).
- Test outcome: `failed`, then `skipped`; neither is passed. Resolved by `outcomeOf(test)`, the item-data form of `ServiceHealthList`'s `itemStatus` (`src/charts/service-health-list/service-health-list.shared.tsx:98-102`).
- State: `ansi`, `copy` and `disabled` are orthogonal booleans that default off.

**The words the component composes**, each in `test-results.logic.ts`, and how an app replaces them:

| Line | Default words | Override |
|---|---|---|
| Run, finished | "Ran N tests", then ", F failed" and ", S skipped" when nonzero; "Ran 1 test" for one | `formatSummary(counts)`, or `title` |
| Run, running | "Running <command>", or "Running tests" with no `command` | `title` |
| Run, error | "Failed to run <command>", or "Failed to run tests" | `title` |
| Suite | "<name>, N tests", then ", F failed" and ", S skipped" when nonzero | `formatSuite(name, counts)` |
| Failed test | "Failed: <name>" | `formatTest(test)` |
| Skipped test | "Skipped: <name>" | `formatTest(test)` |
| Passed test | "<name>" | `formatTest(test)` |
| The suites list (accessible name) | the run line's title | follows the run's words |
| A suite's tests list (accessible name) | the suite line's title | follows the suite's words |

A run with no tests reads "Ran 0 tests". A suite with no tests is shown with "<name>, 0 tests" and no content.

**State.** The run line: `open` controlled, `defaultOpen` uncontrolled, `onOpenChange(open)` in both, `disabled` forwarded to its root `TraceLine` (phase 01), and the built-in rule of section 6 when `open` is absent. Suites and tests are uncontrolled and not exposed.

**Sizing.** FILL at the root (the run's `TraceLine`); every nested line and error block is FILL inside its parent's content. `style` is `LayoutStyle`. No measure axis.

**Examples.**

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

```tsx
<TestResults command="pnpm test checkout" running={part.state !== "output-available" && part.state !== "output-error"}
  error={part.state === "output-error"} suites={part.output?.suites.map(toSuite)} copy />
```

```tsx
<TestResults
  suites={suites}
  formatSummary={(c) => t("testRun", c)}
  formatSuite={(name, c) => t("testSuite", { name, ...c })}
  formatTest={(test) => (test.failed ? t("testFailed", test) : test.skipped ? t("testSkipped", test) : test.name)}
/>
```

## 5. Anatomy and look

**Anatomy parts.** None of its own: the run line's `Line`, `Leading`, `Title`, `Detail`, `Indicator`, `Content` (phase 01, section 5). Nested lines register in their own scopes.

**Lines and glyphs.**

| Line | Glyph | Status passed to `TraceLine` | Kind |
|---|---|---|---|
| Run, finished, no failure | `flaskConical` (new) | none (done ink) | expandable when there is at least one test |
| Run, finished, a failure | `flaskConical` | `error` | expandable |
| Run, running | `flaskConical` | `running` | static |
| Run, error | `flaskConical` | `error` | static |
| Suite | `fileCode` (`src/atoms/icon/icon.glyphs.ts:714`) | `error` when it holds a failed test, else none | expandable when it has tests |
| Failed test | `x` (`src/atoms/icon/icon.glyphs.ts:2091`) | `error` | expandable when it has a `message`, else static |
| Skipped test | `circleDashed` (`src/atoms/icon/icon.glyphs.ts:393`) | `pending` | static |
| Passed test | `check` (`src/atoms/icon/icon.glyphs.ts:357`) | none | static |

A skipped test takes `pending` for its ink only: `pending` is `TraceLine`'s receding `subtle-foreground` (phase 01, section 5), which reads as "did not run" and sets no accessibility state. Its words say "Skipped".

**Error block.** `CodeBlock error compact wrap maxLines={OUTPUT_LINES}`, with `diff` when the test says so and `ansi` when the run says so and the message is not a diff. Its metrics are phase 02's.

**Nesting.** Run, suite, test, error: three panels deep, each adding phase 01's 22 px start inset, so a test's error block starts 66 px in. At a 390 px phone width inside a reply that leaves room for about 30 compact mono characters before wrapping, which is why the block wraps (section 12).

**Skins.** None. No `.styles.ts`; the three entries re-export the shared module, as Icon's do (`src/atoms/icon/icon.ios.tsx:4`). It sets no text style and no corner of its own, so `tools/tokens/type-roles.ts` and `tools/tokens/shape-roles.ts` take no entry. One look under design-language rule 4: neither iOS nor Material 3 has a test report control.

**Materials.** Ink in content; no pane of its own in solid or glass (DECISIONS section 8). The error blocks carry `CodeBlock`'s material. Manifest role `inherited`.

**Parity.** No `K.def`; declared in `tools/v4/repository-components.ts` (section 8).

## 6. Behaviour

**Counting.** `countTests(tests)` walks the tests once: `total` is their number, `failed` those whose outcome is failed, `skipped` those whose outcome is skipped, `passed` the rest. The run's counts are over every suite; a suite's over its own tests. Counts are memoised on `suites`.

**Layout of the run's content.** In `suites` order: a named suite is a suite line holding its tests; an unnamed suite's tests are listed directly at its place. With one unnamed suite the run line opens straight onto its tests. Tests keep their order; keys are indexes.

**Open state.**

1. The run line uses `useLiveDisclosure({ open, defaultOpen, onOpenChange, live: true, running: failedRun })`, where `failedRun` is a finished run with at least one failed test, and passes the result to `TraceLine` as a controlled `open` with `onOpenChange`. A failed run is open, including when the same instance turns from `running` into results; a passing run stays closed unless `defaultOpen`; the reader's choice wins once made (phase 01, rule 4); `open` turns the rule off.
2. A suite line starts open when it holds a failed test (`defaultOpen`), closed otherwise. Suites mount when the run's content first mounts, after the results have arrived, so `defaultOpen` sees the final counts.
3. A failed test starts closed. Its message mounts at its first open.
4. Phase 01 keeps nested content mounted after its first open, so folding the run keeps each suite's and test's state.
5. `disabled` blocks the reader's toggle on the run line and leaves it out of the tab order; the built-in rule still opens a failed run (phase 01, rule 6).

**Streaming.** None of its own: results arrive whole. While `running`, the line is static and takes phase 01's running treatment and `busy`. When `running` turns off and `suites` arrive, the same line becomes the run line.

**Copy.** With `copy`, each error block shows `CodeBlock`'s copy control; its payload is the message, escapes stripped under `ansi` by phase 02, the post-change lines under `diff` as `CodeBlock` does today (`src/molecules/code-block/code-block.shared.tsx:707-715`). `onCopy` receives it. There is no copy for the whole run; an app wanting one renders its own action beside the line.

**Keyboard.**

| Key | Where | Effect |
|---|---|---|
| Tab, Shift+Tab | the run | the run line (when finished with tests and not `disabled`), each suite line when the run is open, each failed test with a message when its suite is open, and inside an open test its copy control and its error while it overflows |
| Enter, Space | a run, suite or failed test line | opens or folds it |
| Up, Down, Page Up, Page Down, Home, End | a focused error block | the platform scrolls it |

Passed and skipped tests are not tab stops.

**Focus.** Phase 01's rule: folding a line whose content holds focus moves focus to that line's row, at each level.

**Roles and names.** Each line's role and name are `TraceLine`'s: a button with `expanded` for the run, suites and failed tests with messages; text for passed, skipped and message-less failed tests. The suites list and each suite's tests list are named lists, named by the line that holds them. `running` sets `busy` on the run line. `error` and the skipped ink set no state; the words carry them (DECISIONS 3.10). No live region: a finished run is announced by its line's changed name when focused, as every trace line is.

**Direction.** Titles follow the app's direction; error blocks are pinned left to right.

**Pointer and touch.** `TraceLine`'s hover ink and touch floors. No overlay.

## 7. Motion

Nothing new animates. The running run line takes phase 01's shared loop; chevrons and reveals are phase 01's; under Reduce Motion the loop holds and reveals land at once. No table of numbers is added and there is no tuning-harness obligation.

## 8. Work breakdown

Follow `briefs/kit-conventions.md` section 14.2; the steps below name what is specific to this phase.

1. **Glyph.** Add `"flask-conical"` to the "Development & data" sources in `tools/icongen/icons.ts`, after `"bug"` (`tools/icongen/icons.ts:174`), and run `bun run icons:gen`, which regenerates `src/atoms/icon/icon.glyphs.ts` and the name booleans in `src/atoms/icon/icon.shared.tsx` (`tools/icongen/icons.ts:1-5`). The new glyph is `flaskConical`, an `IconName` and an `Icon` boolean. Run `bun test ./test/icon-glyphs.test.ts ./test/detail-icon-picker.test.ts ./test/docs-rooms.test.ts ./tools/docgen/playground.test.ts`, the suites that read the glyph table or its names, for whatever they pin (the gallery count, the categories).
2. **Logic.** Create `src/molecules/test-results/test-results.logic.ts`: `outcomeOf(test)` and `testRunStatus(p)` as first-match chains; `countTests(tests)`; `summaryWords(counts)`, `suiteWords(name, counts)`, `testWords(test)`, `runningWords(command)`, `failedToRunWords(command)`; `plural(n, "test")`. Pure, no React Native import.
3. **Shell.** Create `src/molecules/test-results/test-results.shared.tsx`: the four types and `TestResultsProps` with the JSDoc of section 4, and the function component `TestResults` with its JSDoc summary on the function (`src/atoms/image/image.shared.tsx:115-119` is the form). It imports `Trace` and `TraceLine` from `../trace/trace.js`, `CodeBlock` from `../code-block/code-block.js`, `useLiveDisclosure` from `../../style/index.js` and `OUTPUT_LINES` from `../../style/output-lines.js` (phase 02's module). Three render helpers inside the module: `RunLine` (which passes `disabled` to its `TraceLine`), `SuiteLine`, `TestLine`. A failed test with a message renders:

   ```tsx
   <TraceLine error icon="x" title={words(test)} detail={test.detail}>
     <CodeBlock error compact wrap maxLines={OUTPUT_LINES} diff={test.diff} ansi={ansi && !test.diff}
       copy={copy} onCopy={onCopy} code={test.message} />
   </TraceLine>
   ```

   Status booleans are passed from the resolved values, never from the props object directly, so the resolver scan reads only `testRunStatus` and `outcomeOf`.
4. **Entries.** Create `test-results.tsx`, `test-results.ios.tsx`, `test-results.android.tsx`, each re-exporting `TestResults` and the four types from `./test-results.shared.js`, with Icon's one-line comment (`src/atoms/icon/icon.ios.tsx:1-4`).
5. **Barrel.** Add `export * from "./test-results/test-results.js";` to `src/molecules/index.ts` in alphabetical place.
6. **Page.** Create `src/molecules/test-results/test-results.md` (`briefs/kit-conventions.md` section 10.1).
   - Intro: what it is and the when-to-use paragraph of section 1.
   - Usage: the first example of section 4 (it has `detail` and a failure, so the playground and anatomy start open with all six parts).
   - Variants, one fence each: "All passed", "Running" (with `command`), "Failed to run", "Single suite" (one unnamed suite), "Expected and received" (`diff`), "ANSI messages", "Copy", "Custom words" (the three format functions, each keeping "Failed" and "Skipped"), "Disabled" (`<TestResults disabled suites={[{ name: "a.test.ts", tests: [{ name: "works" }] }]} />`, which the state recipe of step 14 names).
   - A prose paragraph after Usage maps the runner's `status` string to `failed` and `skipped`, and the AI SDK part states to `running` and `error`.
   - A table of the default words and their overrides (section 4).
   - Do and Don't: pass the results and let the component count against writing counts into `title`; keep "Failed" and "Skipped" in custom words against a format function that drops them; `TestResults` for reported results against a `Terminal` holding a runner's summary text.
   - No example names a mobile platform. Examples pass no style.
7. **Docs registration.**
   - `docs/src/core/data/components.ts`: `{ slug: "test-results", name: "TestResults", category: "Molecules", stageAlign: "start" }` directly after the `stack-trace` row, before `flow-editor` (`docs/src/core/data/components.ts:11` today).
   - `docs/src/data/nav.config.json`: `{ "slug": "test-results", "label": "TestResults", "icon": "flask-conical" }` after the `stack-trace` entry of "Surfaces & data" (`docs/src/data/nav.config.json:494` is that group's `chat` entry today; the name maps to `flaskConical` through `docs/src/data/nav.ts:9-11`).
   - `docs/src/core/live-scope.ts`: `TestResults` in the kit import (`docs/src/core/live-scope.ts:3-141`) and in `LIVE_SCOPE` (`docs/src/core/live-scope.ts:159`).
8. **Repository filing.** In `tools/v4/repository-components.ts`, after `stack-trace` and before `flow-editor`:

   ```ts
   "test-results": {
     section: "Surfaces & data",
     after: "stack-trace",
     props: "TestResultsProps",
     tier: "molecule",
     spec: {
       k: "command=pnpm test;@Status:-|running|error;detail=3.4s;ansi?;copy?;disabled?",
       st: "-|hover|focus|disabled",
       an: ["Line", "Leading", "Title", "Detail", "Indicator", "Content"],
       kb: "test-results",
       w: "fill",
     },
   },
   ```

   And in `REPOSITORY_KEYBOARD`, directly after phase 27's `stack-trace` row and before the `"flow-editor"` row (`kb: "test-results"` is a key of its own):

   ```ts
   "test-results": [
     ["Tab · Shift+Tab", "Moves to the run line, then each suite and each failed test that opens, and into an open error"],
     ["Enter · Space", "Opens or folds the run, a suite or a failed test"],
     ["↑ ↓", "Scrolls the focused error"],
   ],
   ```

   Then `bun run v4:specs`.
9. **The card.** Join `c-agent-output`: append `"test-results"` to `links` and `"TestResults"` to `groupNames` in `tools/v4/repository-components.ts`. Add `AGENT_SUITES` (two suites, one failed test with a two-line diff message, one skipped test) to `docs/src/sections/data.data.ts` and to the module's import from `./data.data` (`docs/src/sections/data.tsx:71`), `TestResults` to the kit import of `docs/src/sections/data.tsx` (`docs/src/sections/data.tsx:54`), and one line after phase 26's build `Terminal` in `AgentOutputCard`:

   ```tsx
   <TestResults suites={AGENT_SUITES} detail="3.4s" />
   ```

   The caption gains " · test counts in words". Then `bun tools/v4/derive-showcase.ts`.
10. **Generate.** `bun run docs:gen`.
11. **Platform references.** Add after the `stack-trace` row in `PLATFORM-REFERENCES.md`: `| test-results | Shared | Built | (none: iOS has no test report control; results are app compositions of list rows with status symbols) | (none: Material 3 has no test results component; a report is composed from list items and icons) | [test-results (Web)](https://www.shadcn.io/ui/test-results) (shadcn.io Test Results: a run as one line of counts that opens on its suites, each suite on its tests, each failed test on its error) |`. No three-up registration: nothing is injected, so `docs/src/core/platform-skins.ts` is unchanged.
12. **Public API.** `tools/api/manifest.ts`: `TestResults` as `{ kind: "component", docs: "components/test-results" }`; `TestResultsProps`, `TestSuite`, `TestCase`, `TestCounts` as `{ kind: "type", docs: "components/test-results" }` (the form at `tools/api/manifest.ts:243-245`), in the molecules group after phase 26's `Terminal` entries, which follow `StatsProps` (`tools/api/manifest.ts:281`). The new `Icon` boolean and `IconName` member change the `IconProps` snapshot. `bun run check:api --write-snapshot`, then `bun run check:api`.
13. **Materials.** `tools/materials/manifest.ts`, in the Divider form (`tools/materials/manifest.ts:25`): `{"name": "TestResults", "tier": "molecules", "family": "test-results", "docsRoute": "components/test-results", "roles": ["inherited"], "target": "I run, suite and test lines' ink; failure messages are CodeBlocks, which own their material.", "unpaintedVariants": "No pane, wash or rim of its own at any level or outcome.", "verification": ["inherited-composition", "semantic-state"]}`. `bun run check:materials`.
14. **Interactions.** `tools/interactions/registry.ts`: `"test-results"` in `inventory` and `{ id: "test-results-counts", components: ["test-results"], layer: "unit-web", file: "test/test-results.test.tsx", test: "a test run counts its tests, opens on its failing suites, and names each outcome in words" }`. `e2e/support/state-recipes.ts`: `"test-results": { disabled: disabled("disabled", byRole("button", /^Ran 1 test/)) }`, on the Disabled variant of step 6, in the form of `collapsible`'s disabled recipe (`e2e/support/state-recipes.ts:2320`). The run line's `RunLine` hands `disabled` to its kit `TraceLine`, which is a disabled signal (`tools/audit/interaction-signals.ts:36-46`), so the entry cannot be `static`; this recipe answers it. No hover, focus or press recipe: the lines are the `TraceLine`'s controls and the failure blocks the `CodeBlock`'s, whose own recipes capture those states. The shell reads no `useHover`, so the `useHover` list at `tools/audit/state-recipes.test.ts:152` is unchanged. `bun run check:interactions`, `bun test ./tools/audit/state-recipes.test.ts`.
15. **Audit plan.** `tools/audit/plan-specifics.ts` (form at `tools/audit/plan-specifics.ts:240`): `{ slug: "test-results", families: ["data-display"], native: "shared", specifics: ["counts computed from the results and written in words, zero counts left out", "a failed run and each failing suite open; failed tests open on their error", "skipped tests counted but never failures", "passed and skipped tests are text with no tab stop"] }`.
16. **Axes.** `tools/axes/registry.ts`: import `testRunStatus` and `outcomeOf` from `../../src/molecules/test-results/test-results.logic.ts`, and add `subject({ id: "TestResults.status", components: ["TestResults"], pages: ["test-results"], resolver: "src/molecules/test-results/test-results.logic.ts#testRunStatus", members: ["error", "running"], resolve: testRunStatus })` and `subject({ id: "TestResults.test outcome", components: ["TestResults"], pages: ["test-results"], resolver: "src/molecules/test-results/test-results.logic.ts#outcomeOf", members: ["failed", "skipped"], resolve: outcomeOf })`, in the form of `ServiceHealthList.item status` (`tools/axes/registry.ts:604`). `bun run axes:record`.
17. **Smoke and anatomy suites.** `test/skins-smoke.test.tsx`: `{ name: "TestResults", dir: "molecules/test-results", file: "test-results", props: { suites: [{ name: "a.test.ts", tests: [{ name: "works" }, { name: "fails", failed: true, message: "expected 1" }] }] } }` (the CodeBlock row's form, `test/skins-smoke.test.tsx:213`). `test/anatomy-parts-data.test.tsx`: a `TestResults` with `detail` and a failure registers the six line parts (`test/anatomy-parts-data.test.tsx:28-29`).
18. **Tests.** Section 10.
19. **Generated references.** `bun run agent-docs:gen`.
20. **Size.** Measure against `JS_MAX_GZIP` (`scripts/check-size.ts:153`); the new glyph adds three paths to the glyph table. Raise the ceiling with figures only if crossed.
21. **Changeset.** Create `.changeset/test-results.md`, `"@nannier/canvas": minor`: "Add TestResults, a new public molecule: an agent's test run as one line of counts that opens on its suites, each suite on its tests, and each failed test on its error, with the counts computed and written in words (Ran 5 tests, 1 failed) and every word replaceable. Add the flaskConical glyph to Icon. Minor justification: a new public component (TestResults) with its types (TestResultsProps, TestSuite, TestCase, TestCounts), and a new Icon glyph and boolean (flaskConical)."
22. **Verify** (section 10) and commit with the repository's author identity.

## 9. Chat integration

Nothing in Chat changes in this phase. A run reaches a thread as phase 08's `body` row holding a `Trace`:

```tsx
{ id: "tests-1", role: "assistant", content: "", body: (
  <Trace label="Agent steps">
    <TestResults command="pnpm test checkout" running={running} error={failed} suites={suites} detail={duration} />
  </Trace>
) }
```

The same row stays mounted from the running line to the results, so the run line's built-in rule opens it when a test failed.

## 10. Tests and verification

**`test/test-results.test.tsx`** (web entry inside `ThemeProvider`):

- Titled exactly "a test run counts its tests, opens on its failing suites, and names each outcome in words": with the first example of section 4, the run line reads "Ran 5 tests, 1 failed, 1 skipped" and is open; the first suite reads "user-api.test.ts, 3 tests, 1 failed, 1 skipped" and is open; the second reads "checkout.test.ts, 2 tests" and is closed; the tests read "creates a user", "Failed: rejects a duplicate email", "Skipped: sends a welcome email".
- A passing run is closed; `defaultOpen` opens it; controlled `open` wins; the reader's fold wins over the rule.
- A disabled line ignores a press and keeps `aria-disabled`; the disabled run line has no tab stop.
- An instance that turns from `running` into a failing result opens.
- `running` gives a static line "Running pnpm test checkout" with `aria-busy`; without `command`, "Running tests". `error` gives "Failed to run …" and wins over `running`. Both ignore `suites`.
- `failed` with `skipped` counts as failed; a skipped test is not a tab stop and does not open its suite.
- An unnamed suite's tests sit directly under the run line.
- A failed test opens onto a `CodeBlock` with `error`, `wrap`, `maxLines` 12; with `diff` the block takes `diff` and not `ansi`.
- The format functions replace their words and receive the right counts; the list names follow the titles.
- `copy` puts a copy control on each failure message; `onCopy` receives the message.
- The tree under `<ThemeProvider glass>` adds no node of its own.

**`test/test-results-logic.test.ts`**: `countTests` over empty, all passed, mixed and failed-and-skipped tests; `outcomeOf` and `testRunStatus` precedence; each default word with singular and plural counts and zero counts left out.

**Glyph.** The icon suites pass after `icons:gen`; `flaskConical` renders through `Icon`.

**Existing suites.** The skins-smoke row and the anatomy case of step 17.

**Focused commands.**

```bash
bun test ./test/test-results.test.tsx ./test/test-results-logic.test.ts
bun test ./test/skins-smoke.test.tsx ./test/anatomy-parts-data.test.tsx ./test/axes.test.ts
bun test ./test/design-rules-shells.test.ts ./test/design-rules-source.test.ts ./test/platform-references.test.ts ./test/native-roles.test.ts
bun test ./test/docs-showcase.test.ts ./test/docs-library.test.ts ./test/detail-presentation.test.ts ./test/detail-specs.test.ts ./test/docs-navigation.test.ts ./test/docs-platform-content.test.ts
bun test ./tools/audit/state-recipes.test.ts ./tools/audit/checklists.test.ts ./tools/docgen/doc-structure.test.ts
bun run check:api && bun run check:materials && bun run check:interactions && bun run v4:specs:check
bun run check:docs-components
bun run --cwd docs check:skins && bun run --cwd docs check:nav
bun run typecheck && bun run --cwd docs typecheck
```

Once per phase: `bun run docs:gen:check`, `bun run agent-docs:gen:check`, the build and `check-size`.

**By eye.** `/components/test-results` and the `c-agent-output` card:

- Web, iOS, Android; light and dark; solid and glass; 390 and 1440 wide.
- Three levels open at a 390 px width: the error block wraps and stays readable at its 66 px inset.
- The skipped ink against the passed ink and the failed ink in both schemes.
- The `flaskConical` glyph at 16 px beside `fileCode`, `check`, `x` and `circleDashed`.
- An expected and received pair drawn as removed and added rows.
- A right-to-left run: titles follow the app; error blocks read left to right.

The report ends with the Preview block for `components/test-results`.

## 11. Acceptance criteria

- [ ] `TestResults`, `TestResultsProps`, `TestSuite`, `TestCase` and `TestCounts` are exported from `@nannier/canvas`; the logic helpers are not; `flaskConical` is a glyph and an `Icon` boolean.
- [ ] The component computes the counts; skipped tests count in the total and never as failures; failed wins over skipped.
- [ ] Every composed word is the default in section 4's table and each has its override; the defaults say "Failed" and "Skipped".
- [ ] `running` and `error` give one static line with the command in its words; `error` wins.
- [ ] A failed run and each failing suite open; a passing run and passing suites stay closed; failed tests start closed; the reader's choice wins; controlled `open` turns the run rule off; `disabled` blocks the reader's toggle and the tab stop of the run line and leaves the built-in rule on.
- [ ] Passed and skipped tests are text with no tab stop; failed tests with a message open onto a wrapped, capped, left-to-right error block, with diff rows when `diff` is set.
- [ ] No string enum and no status string in the data: outcomes are two booleans.
- [ ] No material node of its own; one look on the web, iOS and Android; the `Shared` row is in `PLATFORM-REFERENCES.md`.
- [ ] `components/test-results` renders with its playground, anatomy, states and keyboard table; the `c-agent-output` card links it and shows one test run line.
- [ ] `test-results` is declared after `stack-trace` and before `flow-editor` in `REPOSITORY_COMPONENTS`, `REPOSITORY_KEYBOARD` and `ENTRIES`.
- [ ] API, materials, interactions, state recipes, audit plan and axes registries have their entries and their checks pass.
- [ ] The focused commands pass; the changeset is a minor naming only `@nannier/canvas`.

## 12. Risks and open questions

1. **The run's error ink is derived from its data.** DECISIONS 3.9 says no component derives a parent's status from its children. Decided: `TestResults` derives it, because it owns the whole result tree as one data prop; nothing here is a child component's state. The rule 3.9 guards is that a `Trace` never reads its lines' statuses, which still holds. Recommended change to DECISIONS 3.9: "a component that takes a whole tree as data may summarise it; a container of composed children never does".
2. **`failed` on a test, `error` on the run.** DECISIONS 3.3 names the family's word `error`. A test does not error, it fails, and the runner, the counts and the default words all say "failed"; `error` on the run is the family's meaning (the run itself could not complete). Decided: keep both words. Recommended change to DECISIONS 3.3: list `failed` and `skipped` as the outcome words for test data.
3. **No `pending` on the run.** A run waiting to start is not a state shadcn.io shows. Decided: none; an app shows a `TraceLine pending` until it starts, or `running`.
4. **Skipped tests take `pending`'s ink.** The ink fits ("did not run") and the words carry the meaning, but the prop's name does not. Decided: keep it; a separate skipped ink would be a new colour role (DECISIONS section 6 forbids inventing one).
5. **Failed tests start closed.** shadcn.io's chat reply demo opens them. Decided: closed, because a run with many failures opened at once pushes the reply far down, and the run and the failing suite are already open, one press from each error. A `failuresOpen` boolean can be added later without breaking anything.
6. **The output cap comes from phase 02.** As phase 27 (section 12, item 1): DECISIONS section 5 gives the "Output height cap" to phase 02, which creates `OUTPUT_LINES` in `src/style/output-lines.ts`; this phase imports it, so its code depends on 01 and 02 alone. The header also names 26, because the page's Do and Don't renders a `Terminal`; the component source imports nothing from it. Recommended: add 26 to this phase's dependency cell in DECISIONS section 2.
7. **A new glyph.** shadcn.io uses a flask. `listChecks` exists but reads as a checklist, and phase 15's `Plan` or phase 16's `Queue` may want it. Decided: add `flaskConical` here, as DECISIONS section 5 assigns a new glyph to the phase that first needs it. It also becomes a public `Icon` boolean, which the changeset names.
8. **Deep nesting on a phone.** Three panels put a test's error 66 px in. Decided: accept, because the block wraps; the alternative, flattening suites into the run when there is one, is already what an unnamed suite does.
9. **Format functions against `<part>Label`.** As phase 27, section 12, item 8: count-dependent words are `format…` functions; the recommended DECISIONS 3.5 addition covers both phases.
10. **Type names in the flat namespace.** `TestSuite` and `TestCase` are common names in apps that also import a test framework's types. Decided: keep them (DECISIONS section 12, item 5 recommends plain nouns); an app aliases on import if it clashes.
11. **Not verified.** Whether the anatomy figure finds the run line's six parts through `TestResults`; which icon suites pin the glyph count, and whether `icons:gen` also needs the category's gallery label updated; whether the axes characterization accepts a subject whose resolver reads item data rather than component props (the `ServiceHealthList.item status` entry suggests it does, `tools/axes/registry.ts:604`). Each fails with a message that names the fix.
