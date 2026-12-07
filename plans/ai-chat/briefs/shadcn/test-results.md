# shadcn.io facts: Test Results

Behaviour reference only. Source page: https://www.shadcn.io/ui/test-results (read 2026-12-05; fetched: true). Kind on shadcn.io: **pattern** (a documented composition with no installable file of its own).
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

An agent's test run as one line of counts (Ran 5 tests, 1 failed) that opens on a line per suite; each suite opens on its tests, and each failed test opens on its error in a Code Block. Use it once a runner has reported structured results; use Terminal while output streams.

## Parts and props

### (no exports of its own)

The run, each suite and each failed test is a TraceCollapsible with trigger and content; every line is a TraceLine with status. Errors are Code Blocks.

### Run level

Outer TraceCollapsible; trigger line with flask icon and counts title; content holds a nested Trace for suites or tests.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `defaultOpen` | `boolean` |  | Open when failed count > 0 in the AI SDK example. |
| `status` | `"error" \| "running" \| none` |  | error when any test failed. |

### Suite level

A TraceCollapsible per file; title like user-api.test.ts, 3 tests, 1 failed, 1 skipped (zero counts omitted).

| Prop | Type | Default | Notes |
|---|---|---|---|
| `defaultOpen` | `boolean` |  | Set from the suite's failure count. |

### Test line

Passed test is a plain TraceLine with check icon; skipped test is plain line with dashed circle and title starting Skipped; failed test is a TraceCollapsible with status error, X icon and title starting Failed.

### Error block

CodeBlock size sm with CodeBlockContent wrap and max-h-64 holding runner message and assertion frame.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `variant` | `"removed" \| "added"` |  | On CodeBlockLine for optional expected-versus-received diff. |

### TraceDescription

Optional trailing text after the title for duration; does not shrink, so the title truncates first.

## States

- Running: single non-collapsible line Running pnpm test checkout with status running and shimmering title.
- Run finished with all passes: no status, counts title.
- Run finished with failures: status error, run open.
- Suite passed: closed by default.
- Suite with failure: open by default.
- Failed test: closed by default in the Suites demo, open in the chat reply demo.
- Passed test: plain line, not interactive.
- Skipped test: plain line with dashed circle, not counted as failure so does not turn red or open its suite.
- Tool failure (output-error): Failed to run with the command.

## Behaviour rules

- Run, suite and failed test each toggle independently. Owner: component collapsible; defaultOpen computed by app from counts.
- Counts are written into titles by the app, zero counts omitted; the run totals all suites.
- Titles state Failed or Skipped for non-passing tests so meaning is not color-only.
- Skipped tests count in totals but not as failures.
- Failed test error shown in a Code Block that wraps and scrolls past max-h-64.
- Expected versus received can be rendered as CodeBlockLine items with variants removed and added.
- Running state: one line with status running until output arrives; then replaced by the run line in the same place.
- Duration goes in TraceDescription after title.

## Keyboard and accessibility

- Run, suites and failed tests are buttons with aria-expanded named by titles; passed and skipped tests are plain text with no tab stop.
- An open test's error is a pre in the tab order, forced left to right.
- Icons aria-hidden; red is visual only; counts and Failed or Skipped words carry results.
- Tab moves to next line that opens or into an open error; Shift+Tab back; Enter and Space toggle.

## Composed from

- Trace
- Code Block
- Terminal (related)
- Stack Trace (related)
- Tool
- Subagent (related)
- Table (related)
- Progress (related)
- Message
- Bubble
- Message Scroller
- Button

## Dependencies

- Base UI Collapsible via Trace (component itself)
- lucide-react CheckIcon, FlaskConicalIcon, XIcon (component itself)
- AI SDK tool parts (example only)

## Browser-only mechanisms

- CSS shimmer on running title
- Native pre scrolling and focus
- Text truncation of titles with fixed trailing description
- Collapsible height animation
- dir ltr on error text

## Data shapes

- Tool output: { suites: [{ name?, tests: [{ name, status: "passed" | "failed" | "skipped", error? }] }] } (status failed is named; others inferred).
- failed = tests with status failed; total = tests.length.
- Tool part states: input-streaming and input-available show running line; output-available builds run; output-error is Failed to run.

## Examples on the page

- [object Object]
- [object Object]

## AI Elements equivalent

AI SDK Elements Test Results: TestResults (summary), TestResultsHeader, TestResultsSummary, TestResultsDuration, TestResultsProgress, TestResultsContent, TestSuite, TestSuiteName, TestSuiteStats, TestSuiteContent, Test, TestName, TestDuration, TestStatus, TestError, TestErrorMessage, TestErrorStack.

## Notes

Nested Trace levels: run, then suite, then test. Fills container width. No timings stated.

## Unverified

- Exact status strings for passed and skipped tests are inferred from the examples; only failed is shown in code.
- Suite-level markup for the multi-file case is only described, not shown in the Usage code.
