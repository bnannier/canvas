import { useMemo } from "react";
import type { GestureResponderEvent } from "react-native";
import type { LayoutStyle } from "../../style/index.js";

import { useLiveDisclosure } from "../../style/use-live-disclosure.js";
import { OUTPUT_LINES } from "../../style/output-lines.js";
import { CodeBlock } from "../code-block/code-block.js";
import { Trace, TraceLine } from "../trace/trace.js";
import { countTests, outcomeOf, summaryWords, suiteWords, testWords, testRunStatus, runningWords, failedToRunWords } from "./test-results.logic.js";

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

type MessageOptions = Pick<TestResultsProps, "ansi" | "copy" | "onCopy" | "formatTest">;

function TestLine({ test, formatTest = testWords, ansi, copy, onCopy }: MessageOptions & { test: TestCase }) {
  const outcome = outcomeOf(test);
  const failed = outcome === "failed";
  const skipped = outcome === "skipped";
  return (
    <TraceLine title={formatTest(test)} detail={test.detail} error={failed} pending={skipped}
      icon={failed ? "x" : skipped ? "circleDashed" : "check"}>
      {failed && test.message ? (
        <CodeBlock code={test.message} error compact wrap maxLines={OUTPUT_LINES}
          diff={test.diff} ansi={ansi && !test.diff} copy={copy} onCopy={onCopy} />
      ) : null}
    </TraceLine>
  );
}

function SuiteLine({ suite, counts, formatSuite = suiteWords, ...options }: MessageOptions & {
  suite: TestSuite; counts: TestCounts; formatSuite?: TestResultsProps["formatSuite"];
}) {
  const tests = suite.tests.map((test, index) => <TestLine key={index} test={test} {...options} />);
  if (!suite.name) return <>{tests}</>;
  const title = formatSuite(suite.name, counts);
  const failed = counts.failed > 0;
  return (
    <TraceLine title={title} detail={suite.detail} icon="fileCode" error={failed} defaultOpen={failed}>
      {tests.length > 0 ? <Trace label={title}>{tests}</Trace> : null}
    </TraceLine>
  );
}

const NO_SUITES: readonly TestSuite[] = [];

/** A test run with computed counts, expandable suites and individual failure messages. */
export function TestResults(props: TestResultsProps) {
  const status = testRunStatus(props);
  const suites = status === "finished" ? props.suites ?? NO_SUITES : NO_SUITES;
  const { results, totals } = useMemo(() => {
    const totals: TestCounts = { total: 0, passed: 0, failed: 0, skipped: 0 };
    const results = suites.map(suite => {
      const counts = countTests(suite.tests);
      totals.total += counts.total;
      totals.passed += counts.passed;
      totals.failed += counts.failed;
      totals.skipped += counts.skipped;
      return { suite, counts };
    });
    return { results, totals };
  }, [suites]);
  const failed = totals.failed > 0;
  const [open, setOpen] = useLiveDisclosure({ ...props, live: true, running: failed });
  const title = props.title ?? (status === "error" ? failedToRunWords(props.command)
    : status === "running" ? runningWords(props.command) : (props.formatSummary ?? summaryWords)(totals));
  return (
    <TraceLine title={title} detail={props.detail} icon="flaskConical" running={status === "running"}
      error={status === "error" || failed} open={open} onOpenChange={setOpen} disabled={props.disabled}
      accessibilityLabel={props.accessibilityLabel} style={props.style} testID={props.testID}>
      {results.some(({ suite }) => suite.name || suite.tests.length) ? (
        <Trace label={title}>
          {results.map(({ suite, counts }, index) => (
            <SuiteLine key={index} suite={suite} counts={counts} formatSuite={props.formatSuite}
              formatTest={props.formatTest} copy={props.copy} onCopy={props.onCopy} ansi={props.ansi} />
          ))}
        </Trace>
      ) : null}
    </TraceLine>
  );
}
