import { afterEach, expect, mock, spyOn, test } from "bun:test";
import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { AccessibilityInfo, I18nManager } from "react-native";
import { SandboxRun, type SandboxRunProps } from "../src/organisms/sandbox-run/sandbox-run.tsx";
import { ChatThread } from "../src/organisms/chat/chat.tsx";
import { TraceLine } from "../src/molecules/trace/trace.tsx";
import { resetDevWarnings } from "../src/style/dev-warn.ts";
import { ThemeProvider } from "../src/style/theme.tsx";
import * as block from "../src/molecules/code-block/code-block.tsx";

afterEach(cleanup);
const example = (props: Partial<SandboxRunProps> = {}) => <ThemeProvider light solid>
  <SandboxRun title="analyze.py" code="print(1)" output="1" {...props} />
</ThemeProvider>;

test("the header folds and unfolds the run, starts open, and reports the reader's choice", () => {
  const onOpenChange = mock();
  const view = render(example({ onOpenChange }));
  const header = view.getByRole("button", { name: "analyze.py, Completed" });
  expect(header.getAttribute("aria-expanded")).toBe("true");
  fireEvent.click(view.getByRole("tab", { name: "Output" }));
  fireEvent.click(header);
  expect(view.queryByRole("tabpanel")).toBeNull();
  fireEvent.click(header);
  expect(onOpenChange.mock.calls).toEqual([[false], [true]]);
  expect(view.getByRole("tabpanel", { name: "Output" })).toBeTruthy();
  view.unmount();
  const folded = render(example({ collapsed: true }));
  expect(folded.queryByRole("tablist")).toBeNull();
  folded.unmount();
  const seeded = render(example({ collapsed: true, defaultOpen: true }));
  expect(seeded.getByRole("tablist")).toBeTruthy();
});

test("controlled disclosure waits for its parent and disabled blocks the header and tabs", () => {
  const onOpenChange = mock();
  const onValueChange = mock();
  const view = render(example({ open: false, onOpenChange }));
  const header = view.getByRole("button");
  fireEvent.click(header);
  expect(view.queryByRole("tablist")).toBeNull();
  view.rerender(example({ open: true, disabled: true, onOpenChange, onValueChange }));
  fireEvent.click(header);
  fireEvent.click(view.getByRole("tab", { name: "Output" }));
  expect(view.getByRole("tabpanel", { name: "Code" })).toBeTruthy();
  expect(onOpenChange.mock.calls).toEqual([[true]]);
  expect(onValueChange).not.toHaveBeenCalled();
});

test("the status word names the header and conflicts resolve once in precedence order", () => {
  resetDevWarnings();
  const warn = spyOn(console, "warn").mockImplementation(() => {});
  try {
    const view = render(example());
    for (const [state, word] of [["running", "Running"], ["error", "Error"], ["pending", "Pending"]] as const) {
      view.rerender(example({ [state]: true }));
      expect(view.getByRole("button", { name: "analyze.py, " + word })).toBeTruthy();
    }
    view.rerender(example({ running: true, pending: true, error: true }));
    expect(view.getByRole("button", { name: "analyze.py, Error" })).toBeTruthy();
    view.rerender(example({ running: true, pending: true, error: true, statusLabel: "Failed" }));
    expect(view.getByRole("button", { name: "analyze.py, Failed" })).toBeTruthy();
    expect(warn.mock.calls.filter(([message]) => String(message).includes("multiple status props"))).toHaveLength(1);
  } finally { warn.mockRestore(); }
});

test("only tabs with content show, and the selection follows value, defaultValue and onValueChange", () => {
  const onValueChange = mock();
  const first = render(example());
  expect(first.getAllByRole("tab")).toHaveLength(2);
  expect(first.getByRole("tabpanel", { name: "Code" })).toBeTruthy();
  first.unmount();
  const seeded = render(example({ defaultValue: "output", onValueChange }));
  expect(seeded.getByRole("tabpanel", { name: "Output" })).toBeTruthy();
  fireEvent.click(seeded.getByRole("tab", { name: "Code" }));
  expect(seeded.getByRole("tabpanel", { name: "Code" })).toBeTruthy();
  seeded.unmount();
  const controlled = render(example({ value: "output", onValueChange }));
  fireEvent.click(controlled.getByRole("tab", { name: "Code" }));
  expect(controlled.getByRole("tabpanel", { name: "Output" })).toBeTruthy();
  controlled.rerender(example({ value: "code", codeLabel: "Source" }));
  expect(controlled.getByRole("tabpanel", { name: "Source" })).toBeTruthy();
  expect(onValueChange.mock.calls).toEqual([["code"], ["code"]]);
});

test("an absent selected panel falls back without invoking a callback, and single panels have no tabs", () => {
  resetDevWarnings();
  const warn = spyOn(console, "warn").mockImplementation(() => {});
  try {
    const onValueChange = mock();
    const view = render(example({ value: "files", onValueChange }));
    expect(view.getByRole("tabpanel", { name: "Code" })).toBeTruthy();
    expect(warn.mock.calls.some(([message]) => String(message).includes("files panel has no content"))).toBe(true);
    view.rerender(example({ output: undefined, value: "code", onValueChange }));
    expect(view.queryByRole("tablist")).toBeNull();
    expect(view.queryByRole("tabpanel")).toBeNull();
    expect(view.container.textContent).toContain("print(1)");
    expect(onValueChange).not.toHaveBeenCalled();
  } finally { warn.mockRestore(); }
});

test("output streams busy, holds copy and turns to the error treatment when it fails", () => {
  const codeBlock = spyOn(block, "CodeBlock");
  try {
    const props = { value: "output" as const, copy: true, maxLines: 4 };
    const view = render(example({ ...props, output: "", running: true }));
    expect(view.getByRole("tabpanel", { name: "Output" }).getAttribute("aria-busy")).toBe("true");
    expect(view.getByRole("button", { name: "Copy code" }).getAttribute("aria-disabled")).toBe("true");
    expect(codeBlock.mock.calls.at(-1)?.[0]).toMatchObject({ ansi: true, follows: true, streaming: true, maxLines: 4 });
    view.rerender(example({ ...props, error: true, output: "Error importing data" }));
    expect(codeBlock.mock.calls.at(-1)?.[0]).toMatchObject({ error: true, streaming: false });
  } finally { codeBlock.mockRestore(); }
});

test("files show the count and every panel exposes copy and named actions", () => {
  const onCopy = mock();
  const onPress = mock();
  const files = ["reports/out.csv", "chart.png"];
  const view = render(example({ files, copy: true, onCopy, actions: [{ label: "Download", icon: "download", onPress }] }));
  for (const [name, contents] of [[/^Code$/, "print(1)"], [/^Output$/, "1"], [/^Files.*2/, files.join("\n")]] as const) {
    fireEvent.click(view.getByRole("tab", { name }));
    fireEvent.click(view.getByRole("button", { name: "Download" }));
    fireEvent.click(view.getByRole("button", { name: "Copy code" }));
    expect(onCopy.mock.calls.at(-1)?.[0]).toBe(contents);
  }
  expect(onPress).toHaveBeenCalledTimes(3);
});

test("the running badge shares the trace phase and both hold still under Reduce Motion", async () => {
  const clock = spyOn(Date, "now").mockReturnValue(10000);
  const preference = spyOn(AccessibilityInfo, "isReduceMotionEnabled").mockResolvedValue(false);
  const pair = <ThemeProvider light solid><TraceLine running title="Processing" /><SandboxRun title="analyze.py" running /></ThemeProvider>;
  const pulse = (node: HTMLElement) => node.closest<HTMLElement>('[class*="animationKeyframes"]');
  try {
    const moving = render(pair);
    await waitFor(() => expect(pulse(moving.getByText("Running"))).not.toBeNull());
    const common = pulse(moving.getByText("Processing"))!;
    expect(pulse(moving.getByText("Running"))!.className).toBe(common.className);
    expect(pulse(moving.getByText("Running"))!.style.animationDelay).toBe(common.style.animationDelay);
    moving.unmount();
    preference.mockResolvedValue(true);
    const still = render(pair);
    await act(async () => {});
    expect(pulse(still.getByText("Running"))).toBeNull();
    expect(pulse(still.getByText("Processing"))).toBeNull();
  } finally { preference.mockRestore(); clock.mockRestore(); }
});

test("a run inside a reply handles right-to-left tab navigation and keeps its selection through updates", () => {
  const rtl = spyOn(I18nManager, "getConstants").mockReturnValue({ ...I18nManager.getConstants(), isRTL: true });
  const thread = (output: string) => <ThemeProvider light solid><ChatThread messages={[{
    id: "run", role: "assistant", content: "", body: <SandboxRun title="export.py" code="write()" output={output} files={["out.csv"]} />,
  }]} /></ThemeProvider>;
  try {
    const view = render(thread("Writing"));
    const code = view.getByRole("tab", { name: "Code" });
    act(() => code.focus());
    fireEvent.keyDown(code, { key: "ArrowRight" });
    expect(view.getByRole("tabpanel", { name: "Files" })).toBeTruthy();
    view.rerender(thread("Done"));
    expect(view.getByRole("tabpanel", { name: "Files" }).textContent).toContain("out.csv");
  } finally { rtl.mockRestore(); }
});
