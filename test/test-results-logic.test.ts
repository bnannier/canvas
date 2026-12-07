import { expect, test } from "bun:test";
import { countTests, failedToRunWords, outcomeOf, runningWords, suiteWords, summaryWords, testRunStatus, testWords } from "../src/molecules/test-results/test-results.logic.ts";

test("counts each test once, including skips and conflicting outcomes", () => {
  expect(countTests([])).toEqual({ total: 0, passed: 0, failed: 0, skipped: 0 });
  expect(countTests([{ name: "a" }])).toEqual({ total: 1, passed: 1, failed: 0, skipped: 0 });
  expect(countTests([{ name: "a" }, { name: "b", skipped: true }, { name: "c", failed: true, skipped: true }]))
    .toEqual({ total: 3, passed: 1, failed: 1, skipped: 1 });
  expect(outcomeOf({ failed: true, skipped: true })).toBe("failed");
  expect(testRunStatus({ error: true, running: true })).toBe("error");
  expect(testRunStatus({ running: true })).toBe("running");
  expect(testRunStatus({})).toBe("finished");
});

test("composes singular, plural, failed and skipped counts and run states", () => {
  expect(summaryWords(countTests([]))).toBe("Ran 0 tests");
  expect(suiteWords("cart", countTests([{ name: "works" }]))).toBe("cart, 1 test");
  expect(summaryWords(countTests([{ name: "a", failed: true }, { name: "b", skipped: true }])))
    .toBe("Ran 2 tests, 1 failed, 1 skipped");
  expect(testWords({ name: "a", failed: true })).toBe("Failed: a");
  expect(testWords({ name: "a", skipped: true })).toBe("Skipped: a");
  expect(testWords({ name: "a" })).toBe("a");
  expect(runningWords()).toBe("Running tests");
  expect(failedToRunWords("pnpm test")).toBe("Failed to run pnpm test");
});
