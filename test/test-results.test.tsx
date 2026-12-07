import { afterEach, expect, mock, test } from "bun:test";
import { cleanup, fireEvent, render, within } from "@testing-library/react";
import { TestResults, type TestResultsProps } from "../src/molecules/test-results/test-results.tsx";
import { ChatThread } from "../src/organisms/chat/chat.tsx";
import { Trace } from "../src/molecules/trace/trace.tsx";
import { ThemeProvider } from "../src/style/theme.tsx";

afterEach(cleanup);
const suites = [
  { name: "user-api.test.ts", tests: [
    { name: "creates a user" },
    { name: "rejects a duplicate email", failed: true, message: "- 409\n+ 500", diff: true },
    { name: "sends a welcome email", skipped: true },
  ] },
  { name: "checkout.test.ts", tests: [{ name: "applies a coupon" }, { name: "charges the card" }] },
];
const tree = (props: TestResultsProps = {}, glass = false) =>
  <ThemeProvider light glass={glass} solid={!glass}><TestResults suites={suites} {...props} /></ThemeProvider>;

test("a test run counts its tests, opens on its failing suites, and names each outcome in words", () => {
  const ui = render(tree());
  expect(ui.getByRole("button", { name: "Ran 5 tests, 1 failed, 1 skipped" }).getAttribute("aria-expanded")).toBe("true");
  expect(ui.getByRole("button", { name: "user-api.test.ts, 3 tests, 1 failed, 1 skipped" }).getAttribute("aria-expanded")).toBe("true");
  expect(ui.getByRole("button", { name: "checkout.test.ts, 2 tests" }).getAttribute("aria-expanded")).toBe("false");
  expect(ui.getByRole("button", { name: "Failed: rejects a duplicate email" }).getAttribute("aria-expanded")).toBe("false");
  for (const name of ["creates a user", "Skipped: sends a welcome email"]) {
    expect(ui.getByText(name).closest('button,[role="button"],[tabindex="0"]')).toBeNull();
  }
});

test("passing runs and skipped suites stay closed until opened", () => {
  const props = { suites: [{ name: "cart", tests: [{ name: "later", skipped: true }] }] };
  const ui = render(tree(props));
  expect(ui.getByRole("button").getAttribute("aria-expanded")).toBe("false");
  ui.unmount();
  const opened = render(tree({ ...props, defaultOpen: true }));
  expect(opened.getByRole("button", { name: "cart, 1 test, 1 skipped" }).getAttribute("aria-expanded")).toBe("false");
});

test("running and tool errors ignore results before the same instance receives its failed run", () => {
  const onOpenChange = mock();
  const ui = render(tree({ running: true, command: "pnpm test checkout" }));
  expect(ui.getByText("Running pnpm test checkout")).toBeTruthy();
  expect(ui.container.querySelector('[aria-busy="true"]')).toBeTruthy();
  expect(ui.queryByRole("button")).toBeNull();
  ui.rerender(tree({ running: true, error: true, command: "pnpm test checkout" }));
  expect(ui.getByText("Failed to run pnpm test checkout")).toBeTruthy();
  expect(ui.queryByRole("button")).toBeNull();
  ui.rerender(tree({ onOpenChange }));
  const row = ui.getByRole("button", { name: /^Ran 5/ });
  expect(row.getAttribute("aria-expanded")).toBe("true");
  fireEvent.click(row);
  expect(onOpenChange.mock.calls).toEqual([[false]]);
  ui.rerender(tree({ detail: "2s" }));
  expect(row.getAttribute("aria-expanded")).toBe("false");
});

test("controlled disclosure wins, and disabled failures still open automatically", () => {
  const onOpenChange = mock();
  const ui = render(tree({ open: false, onOpenChange }));
  const row = ui.getByRole("button");
  fireEvent.click(row);
  expect(row.getAttribute("aria-expanded")).toBe("false");
  expect(onOpenChange.mock.calls).toEqual([[true]]);
  ui.unmount();
  const disabled = render(tree({ disabled: true, onOpenChange }));
  const trigger = disabled.getByRole("button", { name: /^Ran 5/ });
  expect(trigger.tabIndex).toBeLessThan(0);
  expect(trigger.getAttribute("aria-disabled")).toBe("true");
  fireEvent.click(trigger);
  expect(trigger.getAttribute("aria-expanded")).toBe("true");
  expect(onOpenChange.mock.calls).toEqual([[true]]);
});

test("a diff takes priority over ANSI and copy receives the post-change message", () => {
  const onCopy = mock();
  const ui = render(tree({ ansi: true, copy: true, onCopy }));
  fireEvent.click(ui.getByRole("button", { name: "Failed: rejects a duplicate email" }));
  fireEvent.click(ui.getByRole("button", { name: "Copy code" }));
  expect(onCopy.mock.calls[0]?.[0]).toContain("500");
  expect(onCopy.mock.calls[0]?.[0]).not.toContain("409");
  const viewport = [...ui.container.querySelectorAll("div")].find(node => getComputedStyle(node).overflowY === "auto");
  expect(getComputedStyle(viewport!).maxHeight).toBe("254px");
});

test("custom labels name each nested list and unnamed suites contribute direct list items", () => {
  const formatSummary = mock(() => "Run report");
  const formatSuite = mock((name: string) => name);
  const ui = render(tree({ formatSummary, formatSuite, formatTest: item => item.name,
    suites: [{ tests: [{ name: "Flat" }] }, { name: "Nested", tests: [{ name: "Failure", failed: true }] }] }));
  expect(formatSummary.mock.calls[0]).toEqual([{ total: 2, passed: 1, skipped: 0, failed: 1 }]);
  expect(formatSuite.mock.calls[0]).toEqual(["Nested", { total: 1, passed: 0, failed: 1, skipped: 0 }]);
  const run = ui.getByRole("list", { name: "Run report" });
  expect(within(run).getByText("Flat").closest('[role="list"]')).toBe(run);
  expect(within(ui.getByRole("list", { name: "Nested" })).getByText("Failure")).toBeTruthy();
});

test("the test report introduces no glass node", () => {
  const ui = render(tree());
  const solid = ui.container.innerHTML;
  ui.rerender(tree({}, true));
  expect(ui.container.innerHTML).toBe(solid);
});

test("empty suites and failures without messages use static lines", () => {
  const ui = render(tree({ suites: [] }));
  expect(ui.getByText("Ran 0 tests")).toBeTruthy();
  expect(ui.queryByRole("button")).toBeNull();
  ui.rerender(tree({ suites: [
    { name: "empty", tests: [] },
    { tests: [{ name: "aborted", failed: true, skipped: true }] },
  ] }));
  expect(ui.getByRole("button", { name: "Ran 1 test, 1 failed" }).getAttribute("aria-expanded")).toBe("true");
  expect(ui.getByText("empty, 0 tests")).toBeTruthy();
  expect(ui.getByText("Failed: aborted")).toBeTruthy();
  expect(ui.getAllByRole("button")).toHaveLength(1);
});

test("copying an ANSI assertion returns the readable message", () => {
  const onCopy = mock();
  const ui = render(tree({ ansi: true, copy: true, onCopy,
    suites: [{ tests: [{ name: "total", failed: true, message: "\u001b[31mExpected 42\u001b[0m" }] }] }));
  fireEvent.click(ui.getByRole("button", { name: "Failed: total" }));
  fireEvent.click(ui.getByRole("button", { name: "Copy code" }));
  expect(onCopy.mock.calls[0]?.[0]).toBe("Expected 42");
});

test("a report in a chat reply opens on arrival and keeps the reader’s fold", () => {
  const reply = (props: TestResultsProps) => <ThemeProvider light solid>
    <ChatThread messages={[{ id: "tests", role: "assistant", content: "", body:
      <Trace label="Checkout checks"><TestResults {...props} /></Trace> }]} />
  </ThemeProvider>;
  const ui = render(reply({ running: true }));
  expect(ui.getByText("Running tests")).toBeTruthy();
  ui.rerender(reply({ suites }));
  const run = ui.getByRole("button", { name: /^Ran 5/ });
  expect(run.getAttribute("aria-expanded")).toBe("true");
  fireEvent.click(run);
  ui.rerender(reply({ suites, detail: "3.4s" }));
  expect(ui.getByRole("button", { name: /^Ran 5/ })).toBe(run);
  expect(run.getAttribute("aria-expanded")).toBe("false");
});

test("failure text reads left to right in a right-to-left document", () => {
  const before = document.documentElement.dir;
  document.documentElement.dir = "rtl";
  try {
    const ui = render(tree({ suites: [{ tests: [{ name: "total", failed: true, message: "Expected 42" }] }] }));
    fireEvent.click(ui.getByRole("button", { name: "Failed: total" }));
    const message = ui.getByText("Expected 42");
    let block: HTMLElement | null = message;
    while (block && getComputedStyle(block).direction !== "ltr") block = block.parentElement;
    expect(block).not.toBeNull();
  } finally {
    document.documentElement.dir = before;
  }
});
