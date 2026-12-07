import { afterEach, expect, it, mock, spyOn } from "bun:test";
import { cleanup, fireEvent, render, within } from "@testing-library/react";
import { Linking, type GestureResponderEvent } from "react-native";
import { ThemeProvider } from "../src/style/theme.tsx";
import { StackTrace, type StackTraceProps, type StackFrame } from "../src/molecules/stack-trace/stack-trace.tsx";

afterEach(cleanup);

const message = "TypeError: user is undefined\nExpected a user record";
const frames: StackFrame[] = [
  { text: "at next (node:events:1)", file: "node:events" },
  { text: "at seed (seed.ts:22:4)", name: "seed", file: "seed.ts", line: 22, column: 4, href: "vscode://file/app/seed.ts:22:4" },
  { text: "at run (node_modules/a.js:9)", file: "node_modules/a.js" },
  { text: "at main.ts:2", file: "main.ts", line: 2, href: "https://example.com/main#L2", external: true },
  { text: "at new Promise (<anonymous>)" },
];
const tree = (props: Partial<StackTraceProps> = {}, glass = false) =>
  <ThemeProvider light glass={glass} solid={!glass}><StackTrace message={message} frames={frames} defaultOpen {...props} /></ThemeProvider>;

it("a stack trace lists the app's frames as links first and folds the framework frames under their own line", () => {
  const ui = render(tree());
  const list = ui.getByRole("list", { name: "Stack frames" });
  const [first, second, fold] = within(list).getAllByRole("listitem");
  expect(within(first!).getByRole("link", { name: "seed, seed.ts, line 22" }).textContent).toBe("\u2066seed (seed.ts:22:4)\u2069");
  expect(within(second!).getByRole("link", { name: "main.ts, line 2, opens in the browser" }).getAttribute("href")).toBe(frames[3]!.href!);
  const toggle = within(fold!).getByRole("button", { name: "3 framework frames" });
  expect(toggle.getAttribute("aria-expanded")).toBe("false");
  fireEvent.click(toggle);
  expect(toggle.getAttribute("aria-expanded")).toBe("true");
  for (const index of [0, 2, 4]) expect(fold!.textContent).toContain(frames[index]!.text);
  const scroller = Array.from(fold!.querySelectorAll("div")).find(el => getComputedStyle(el).overflowX === "auto");
  expect(scroller?.textContent).toContain(frames[0]!.text);
});

it("repeats the complete error under the first-line title and localizes the labels", () => {
  const ui = render(tree());
  expect(ui.getByRole("button", { name: "Failed: TypeError: user is undefined" })).toBeDefined();
  expect(ui.getByText("Expected a user record")).toBeDefined();
  ui.rerender(tree({ title: "Seed failed", formatFrameworkFrames: n => `Runtime (${n})`, framesLabel: "Callers" }));
  expect(ui.getByRole("button", { name: "Seed failed" })).toBeDefined();
  expect(within(ui.getByRole("list", { name: "Callers" })).getByRole("button", { name: "Runtime (3)" })).toBeDefined();
});

it("uses a browser-owned external anchor, passes the event to app links and leaves static frames outside the tab sequence", () => {
  const open = spyOn(Linking, "openURL").mockResolvedValue(undefined);
  const onPress = mock((event: GestureResponderEvent) => event.preventDefault());
  try {
    const ui = render(tree({ frames: [frames[3]!, { ...frames[1]!, onPress }, { file: "plain.ts", text: "at plain.ts" }] }));
    const link = ui.getByRole("link", { name: /opens in the browser/ });
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toContain("noopener");
    expect(fireEvent.click(link)).toBe(true);
    expect(open).not.toHaveBeenCalled();
    fireEvent.click(ui.getByRole("link", { name: /^seed,/ }));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(onPress.mock.calls[0]![0].defaultPrevented).toBe(true);
    expect(ui.getByRole("group", { name: "plain.ts" }).tabIndex).toBeLessThan(0);
    expect(ui.queryByRole("button", { name: /framework/ })).toBeNull();
  } finally {
    open.mockRestore();
  }
});

it("omits an empty frames list and forwards controlled, uncontrolled and disabled disclosure states", () => {
  const onOpenChange = mock((_open: boolean) => {});
  const ui = render(tree({ frames: [], defaultOpen: false, onOpenChange }));
  const trigger = ui.getByRole("button", { name: /^Failed/ });
  expect(trigger.getAttribute("aria-expanded")).toBe("false");
  fireEvent.click(trigger);
  expect(trigger.getAttribute("aria-expanded")).toBe("true");
  expect(ui.queryByRole("list")).toBeNull();
  ui.unmount();
  const controlled = render(tree({ open: false, onOpenChange }));
  const controlledTrigger = controlled.getByRole("button", { name: /^Failed/ });
  fireEvent.click(controlledTrigger);
  expect(controlledTrigger.getAttribute("aria-expanded")).toBe("false");
  expect(onOpenChange.mock.calls).toEqual([[true], [true]]);
  controlled.rerender(tree({ open: true, disabled: true, onOpenChange }));
  fireEvent.click(controlledTrigger);
  expect(controlledTrigger.getAttribute("aria-expanded")).toBe("true");
  expect(controlledTrigger.getAttribute("aria-disabled")).toBe("true");
  expect(controlledTrigger.tabIndex).toBeLessThan(0);
  expect(onOpenChange).toHaveBeenCalledTimes(2);
});

it("copies the complete stack in runtime order or the caller's exact replacement", () => {
  for (const copyValue of [undefined, "redacted"]) {
    const onCopy = mock((_text: string) => {});
    const ui = render(tree({ copy: true, copyValue, onCopy }));
    fireEvent.click(ui.getByRole("button", { name: "Copy code" }));
    expect(onCopy.mock.calls[0]![0]).toBe(copyValue ?? [message, ...frames.map(f => f.text)].join("\n"));
    ui.unmount();
  }
});

it("keeps the closed failed line's tree identical in solid and glass", () => {
  const ui = render(tree({ defaultOpen: false }));
  const elements = () => Array.from(ui.container.querySelectorAll("*"), el => el.tagName);
  const solid = elements();
  ui.rerender(tree({ defaultOpen: false }, true));
  expect(elements()).toEqual(solid);
});
