import { afterEach, expect, mock, test } from "bun:test";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { Terminal, type TerminalProps } from "../src/molecules/terminal/terminal.tsx";
import { ChatThread } from "../src/organisms/chat/chat.tsx";
import { Trace } from "../src/molecules/trace/trace.tsx";
import { ThemeProvider } from "../src/style/theme.tsx";

afterEach(cleanup);
const line = (props: Partial<TerminalProps> = {}) =>
  <ThemeProvider light solid><Terminal command="pnpm build" {...props} /></ThemeProvider>;

test("a terminal line opens on its output while the command runs and names how it ended", () => {
  const { container, getByRole, queryByRole, rerender } = render(line({ running: true, output: "" }));
  expect(queryByRole("button")).toBeNull();
  expect(container.querySelector('[tabindex="0"]')).toBeNull();
  const props = { output: "Compiling", running: true, copy: true };
  rerender(line(props));
  expect(getByRole("button", { name: "Running pnpm build" }).getAttribute("aria-expanded")).toBe("true");
  expect(container.textContent).not.toContain("bash");
  expect(container.querySelectorAll('[aria-busy="true"]').length).toBeGreaterThanOrEqual(2);
  expect(getByRole("button", { name: "Copy code" }).getAttribute("aria-disabled")).toBe("true");
  rerender(line({ ...props, running: false, exitCode: 0 }));
  expect(getByRole("button", { name: "Ran pnpm build" }).getAttribute("aria-expanded")).toBe("false");
  rerender(line({ ...props, exitCode: 1 }));
  expect(getByRole("button", { name: "pnpm build exited with code 1" }).getAttribute("aria-expanded")).toBe("true");
});

test("latest and failed commands follow the automatic rule until the reader chooses", () => {
  const onOpenChange = mock();
  const props = { output: " ", latest: true, onOpenChange };
  const { getByRole, rerender } = render(line(props));
  const row = getByRole("button");
  expect(row.getAttribute("aria-expanded")).toBe("true");
  rerender(line({ ...props, latest: false }));
  expect(row.getAttribute("aria-expanded")).toBe("false");
  rerender(line(props));
  expect(onOpenChange).not.toHaveBeenCalled();
  fireEvent.click(row);
  rerender(line({ ...props, error: true, running: true, pending: true }));
  expect(getByRole("button", { name: "Failed to run pnpm build" }).getAttribute("aria-expanded")).toBe("false");
  expect(onOpenChange.mock.calls).toEqual([[false]]);
});

test("controlled lines report the toggle and keep the app’s value", () => {
  const onOpenChange = mock();
  const props = { command: "pnpm\n build", output: "ready", running: true, open: false, onOpenChange };
  const { getByRole } = render(line(props));
  const row = getByRole("button", { name: "Running pnpm build" });
  fireEvent.click(row);
  expect(row.getAttribute("aria-expanded")).toBe("false");
  expect(onOpenChange.mock.calls).toEqual([[true]]);
});

test("disabled lines follow automatic disclosure without accepting presses", () => {
  const onOpenChange = mock();
  const { getByRole, rerender } = render(line({ pending: true, disabled: true, output: "queued" }));
  const pending = getByRole("button", { name: "Waiting to run pnpm build" });
  expect(pending.getAttribute("aria-disabled")).toBe("true");
  expect(pending.tabIndex).toBeLessThan(0);
  rerender(line({ running: true, disabled: true, title: "Building", output: "working", onOpenChange }));
  const busy = getByRole("button", { name: "Building" });
  fireEvent.click(busy);
  expect(busy.getAttribute("aria-expanded")).toBe("true");
  expect(onOpenChange).not.toHaveBeenCalled();
});

test("the output viewport renders an explicit prompt and caps the compact log at twelve lines", () => {
  const props = { prompt: ">", output: Array.from({ length: 14 }, (_, i) => "line " + i).join("\n"), latest: true };
  const { container, getByText, rerender } = render(line(props));
  expect(getByText(">")).toBeTruthy();
  const viewport = [...container.querySelectorAll("div")].find(node => getComputedStyle(node).overflowY === "auto")!;
  expect(getComputedStyle(viewport).maxHeight).toBe("254px");
  rerender(line({ ...props, maxLines: 2 }));
  expect(getComputedStyle(viewport).maxHeight).toBe("59px");
});

test.each([
  { output: "plain output", expected: "plain output" },
  { output: "\u001b[31mred\u001b[0m", ansi: true, expected: "red" },
  { output: "log", ansi: true, copyValue: "issue report", expected: "issue report" },
])("copies $expected separately from the disclosure", ({ expected, ...props }) => {
  const onCopy = mock();
  const { getByRole } = render(line({ ...props, latest: true, copy: true, onCopy }));
  const copy = getByRole("button", { name: "Copy code" });
  expect(getByRole("button", { name: "Ran pnpm build" }).contains(copy)).toBe(false);
  fireEvent.click(copy);
  expect(onCopy.mock.calls[0]?.[0]).toBe(expected);
});

test("the line and console introduce no extra glass surface", () => {
  const command = <Terminal command="build" output="ready" latest />;
  const { container, rerender } = render(<ThemeProvider light solid>{command}</ThemeProvider>);
  const solid = container.innerHTML;
  rerender(<ThemeProvider light glass>{command}</ThemeProvider>);
  expect(container.innerHTML).toBe(solid);
});


test("a reader’s fold survives updates to a command in the same chat reply", () => {
  const thread = (output: string) => <ThemeProvider light solid>
    <ChatThread messages={[{ id: "build", role: "assistant", content: "", body:
      <Trace label="Build checks"><Terminal command="build" running output={output} /></Trace> }]} />
  </ThemeProvider>;
  const { getByRole, rerender } = render(thread("Checking"));
  const row = getByRole("button", { name: "Running build" });
  fireEvent.click(row);
  rerender(thread("Checking\nCompiling"));
  expect(getByRole("button", { name: "Running build" })).toBe(row);
  expect(row.getAttribute("aria-expanded")).toBe("false");
});
