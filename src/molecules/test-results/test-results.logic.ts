import type { TestCase, TestCounts, TestResultsProps } from "./test-results.shared.js";

export function outcomeOf(test: Pick<TestCase, "failed" | "skipped">) {
  if (test.failed) return "failed";
  if (test.skipped) return "skipped";
  return "passed";
}

export function testRunStatus(props: Pick<TestResultsProps, "running" | "error">) {
  if (props.error) return "error";
  if (props.running) return "running";
  return "finished";
}

export function countTests(tests: readonly TestCase[]): TestCounts {
  const counts = { total: tests.length, passed: 0, failed: 0, skipped: 0 };
  for (const test of tests) counts[outcomeOf(test)]++;
  return counts;
}

function countWords({ total, failed, skipped }: TestCounts) {
  const words = [total + (total === 1 ? " test" : " tests")];
  if (failed) words.push(failed + " failed");
  if (skipped) words.push(skipped + " skipped");
  return words.join(", ");
}

export function summaryWords(counts: TestCounts) {
  return "Ran " + countWords(counts);
}

export function suiteWords(name: string, counts: TestCounts) {
  return name + ", " + countWords(counts);
}

export function testWords(test: TestCase) {
  const outcome = outcomeOf(test);
  if (outcome === "failed") return "Failed: " + test.name;
  if (outcome === "skipped") return "Skipped: " + test.name;
  return test.name;
}

export function runningWords(command?: string) {
  return "Running " + (command || "tests");
}

export function failedToRunWords(command?: string) {
  return "Failed to run " + (command || "tests");
}
