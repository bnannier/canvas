import { afterEach, expect, it, mock, spyOn } from "bun:test";
import { cleanup, fireEvent, render } from "@testing-library/react";
import type { ReactNode } from "react";
import { Text } from "react-native";
import { Trace } from "../src/molecules/trace/trace.tsx";
import { ToolCall, type ToolCallProps } from "../src/molecules/tool-call/tool-call.tsx";
import { resetDevWarnings } from "../src/style/dev-warn.ts";
import { ThemeProvider } from "../src/style/theme.tsx";

afterEach(cleanup);
const theme = (node: ReactNode) => <ThemeProvider light solid>{node}</ThemeProvider>;
const call = (props: Partial<ToolCallProps>) => theme(<ToolCall title="Ran tests" {...props} />);

it("a call with input or output opens onto its blocks and a call with nothing to show is plain text", () => {
  const format = mock(() => ({ suite: "unit" }));
  const { getByRole, queryByRole, queryByText, container, rerender } = render(call({}));
  expect(queryByRole("button")).toBeNull();
  expect(container.querySelector('[tabindex="0"]')).toBeNull();
  rerender(call({ input: { toJSON: format }, output: "passed" }));
  const row = getByRole("button");
  expect(row.getAttribute("aria-expanded")).toBe("false");
  expect(queryByText("Output")).toBeNull();
  expect(format).not.toHaveBeenCalled();
  fireEvent.click(row);
  expect(row.getAttribute("aria-expanded")).toBe("true");
  expect(container.textContent).toMatch(/Input.*suite.*Output.*passed/s);
  expect(format).toHaveBeenCalledTimes(1);
});

it("a call with only a press handler is a press line that reports the press", () => {
  const onPress = mock(() => {});
  const { getByRole, rerender } = render(call({ onPress }));
  const row = getByRole("button");
  expect(row.hasAttribute("aria-expanded")).toBe(false);
  fireEvent.click(row);
  expect(onPress).toHaveBeenCalledWith(expect.anything());
  resetDevWarnings();
  const warning = spyOn(console, "warn").mockImplementation(() => {});
  try {
    rerender(call({ onPress, output: "done" }));
    expect(warning).toHaveBeenCalledWith(expect.stringMatching(/onPress/));
    fireEvent.click(row);
    expect(row.getAttribute("aria-expanded")).toBe("true");
    expect(onPress).toHaveBeenCalledTimes(1);
  } finally {
    warning.mockRestore();
  }
});

it("labels an error, gives it precedence over running and holds copy only while running", () => {
  const data = { defaultOpen: true, input: false, output: "failure", inputLabel: "Arguments", outputLabel: "Result", errorLabel: "Failure" };
  const { getByRole, getByText, getAllByRole, rerender } = render(call({ ...data, error: true, running: true, denied: true, pending: true }));
  expect(getByText("Arguments")).toBeTruthy();
  expect(getByText("Failure")).toBeTruthy();
  const row = getByRole("button", { name: "Ran tests" });
  expect(row.hasAttribute("aria-busy")).toBe(false);
  rerender(call({ ...data, running: true, denied: true }));
  expect(getByText("Result")).toBeTruthy();
  expect(row.getAttribute("aria-busy")).toBe("true");
  const copies = getAllByRole("button", { name: "Copy code" });
  expect(copies[0]!.getAttribute("aria-disabled")).not.toBe("true");
  expect(copies[1]!.getAttribute("aria-disabled")).toBe("true");
  rerender(call(data));
  expect(copies[1]!.getAttribute("aria-disabled")).not.toBe("true");
  expect(row.getAttribute("aria-expanded")).toBe("true");
});

it("preserves null, false and zero as output and ignores empty values", () => {
  const { getByText, queryByRole, rerender } = render(call({ open: true, output: "" }));
  expect(queryByRole("button")).toBeNull();
  for (const output of [null, false, 0]) {
    rerender(call({ open: true, output }));
    expect(getByText(String(output))).toBeTruthy();
  }
});

it("obeys controlled state, disabled input and local disclosure changes", () => {
  const change = mock(() => {});
  const data = { output: "passed", onOpenChange: change, open: false };
  const { getByRole, rerender } = render(call(data));
  const row = getByRole("button");
  fireEvent.click(row);
  expect(change).toHaveBeenCalledWith(true);
  expect(row.getAttribute("aria-expanded")).toBe("false");
  rerender(call({ ...data, open: true, disabled: true }));
  expect(row.getAttribute("aria-disabled")).toBe("true");
  fireEvent.click(row);
  expect(change).toHaveBeenCalledTimes(1);
  expect(row.getAttribute("aria-expanded")).toBe("true");
});

it("uses the wrench by default, replaces it with a mark and inherits Trace list semantics", () => {
  const { container, getByRole, getByText, rerender } = render(call({ denied: true }));
  expect(ToolCall({ title: "Read log" }).props.icon).toBe("wrench");
  expect(container.querySelector('[aria-hidden="true"]')).toBeTruthy();
  const denied = container.innerHTML;
  rerender(call({ pending: true }));
  expect(container.innerHTML).toBe(denied);
  rerender(<ThemeProvider light glass><Trace><ToolCall title="Read log" mark={<Text>LOG</Text>} icon="search" /></Trace></ThemeProvider>);
  expect(getByRole("listitem").contains(getByText("LOG"))).toBe(true);
  expect(container.querySelector("svg, [data-material], [style*='backdrop-filter']")).toBeNull();
});

it("shows a lone result in the headerless reference frame and accepts an explicit label", () => {
  const { getByText, queryByText, queryByRole, rerender } = render(call({ output: "command not found", error: true, defaultOpen: true }));
  expect(getByText("command not found")).toBeTruthy();
  expect(queryByText("Error")).toBeNull();
  expect(queryByRole("button", { name: "Copy code" })).toBeNull();
  rerender(call({ output: "command not found", error: true, errorLabel: "Diagnostic", defaultOpen: true }));
  expect(getByText("Diagnostic")).toBeTruthy();
  expect(queryByRole("button", { name: "Copy code" })).toBeTruthy();
});
