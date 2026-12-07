import { afterEach, beforeEach, expect, it, jest, mock, spyOn } from "bun:test";
import { act, cleanup, fireEvent, render, within } from "@testing-library/react";
import { AccessibilityInfo } from "react-native";
import { EnvironmentVariables, type EnvironmentVariablesProps } from "../src/molecules/environment-variables/environment-variables.tsx";
import { ThemeProvider } from "../src/style/theme.tsx";
import { resetDevWarnings } from "../src/style/dev-warn.ts";
import { COPY_FEEDBACK_MS } from "../src/style/clipboard.ts";

const items = [{ name: "A", value: "it's", required: true }, { name: "B", value: "secret-b" }];
function card(props: Partial<EnvironmentVariablesProps> = {}, glass = false) {
  return <ThemeProvider light solid={!glass} glass={glass}><EnvironmentVariables items={items} {...props} /></ThemeProvider>;
}
const original = Object.getOwnPropertyDescriptor(navigator, "clipboard");
function clipboard(writeText?: (text: string) => Promise<void>) {
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: writeText && { writeText } });
}
beforeEach(resetDevWarnings);
afterEach(() => {
  cleanup();
  jest.useRealTimers();
  if (original) Object.defineProperty(navigator, "clipboard", original);
  else Reflect.deleteProperty(navigator, "clipboard");
});

it("the switch shows and hides every value at once and reports it, controlled and uncontrolled", () => {
  for (const controlled of [false, true]) {
    const change = mock();
    const props = controlled ? { showValues: false, onShowValuesChange: change } : { onShowValuesChange: change };
    const view = render(card(props));
    const toggle = view.getByRole("switch", { name: "Show values" });
    fireEvent.click(toggle);
    if (controlled) {
      expect(view.getAllByRole("img", { name: "Hidden" })).toHaveLength(2);
      view.rerender(card({ ...props, showValues: true }));
    }
    for (const item of items) expect(view.getByText(item.value)).toBeTruthy();
    fireEvent.click(toggle);
    if (controlled) view.rerender(card(props));
    expect(view.getAllByRole("img", { name: "Hidden" })).toHaveLength(2);
    expect(change.mock.calls).toEqual([[true], [false]]);
    view.unmount();
  }
  expect(render(card({ defaultShowValues: true })).getByText("secret-b")).toBeTruthy();
});

it("keeps masked values out of text and every DOM attribute and reads the supplied mask label", () => {
  const view = render(card({ items: [{ name: "A", value: "sk_live_SENTINEL", copyValue: "SENTINEL_OVERRIDE" }], copy: true, maskedLabel: "Concealed" }));
  expect(view.container.innerHTML).not.toContain("SENTINEL");
  expect(view.getByRole("img", { name: "Concealed" }).textContent).toBe("••••••••");
});

it("a mask change announces nothing but the switch", () => {
  const announce = spyOn(AccessibilityInfo, "announceForAccessibility").mockImplementation(() => {});
  try {
    const view = render(card());
    fireEvent.click(view.getByRole("switch"));
    expect(view.container.querySelector("[aria-live]")).toBeNull();
    expect(announce).not.toHaveBeenCalled();
  } finally { announce.mockRestore(); }
});

it("a copy button writes the value, the name or the export line and reports the copied text", () => {
  for (const [props, name, text] of [
    [{}, "Copy the value of A", "it's"],
    [{ copiesName: true }, "Copy A", "A"],
    [{ copiesExport: true }, "Copy the export line for A", "export A='it'\\''s'"],
    [{ copiesExport: true, items: [{ ...items[0]!, copyValue: "" }] }, "Copy the export line for A", ""],
  ] as const) {
    const calls: string[] = [];
    clipboard(async value => { calls.push("write " + value); });
    const view = render(card({ ...props, copy: true, onCopy(value, event) {
      expect(event).toBeTruthy();
      calls.push("callback " + value);
    } }));
    fireEvent.click(view.getByRole("button", { name }));
    expect(calls).toEqual(["callback " + text, "write " + text]);
    expect(view.queryByText("it's")).toBeNull();
    view.unmount();
  }
});

it("keeps feedback per row and restores the localized copy label after two seconds", () => {
  jest.useFakeTimers();
  clipboard(async () => {});
  const view = render(card({ copy: true, items: [{ ...items[0]!, copyLabel: "Copy setting" }, items[1]!] }));
  fireEvent.click(view.getByRole("button", { name: "Copy setting" }));
  expect(view.getByRole("button", { name: "Copied" })).toBeTruthy();
  expect(view.getByRole("button", { name: "Copy the value of B" })).toBeTruthy();
  act(() => { jest.advanceTimersByTime(COPY_FEEDBACK_MS); });
  expect(view.getByRole("button", { name: "Copy setting" })).toBeTruthy();
});

it("reports failure when the clipboard is unavailable", () => {
  clipboard();
  const warn = spyOn(console, "warn").mockImplementation(() => {});
  try {
    const view = render(card({ copy: true }));
    fireEvent.click(view.getByRole("button", { name: "Copy the value of A" }));
    expect(view.getByRole("button", { name: "Copy failed" })).toBeTruthy();
  } finally { warn.mockRestore(); }
});

it("names the heading and list, badges required rows, and opts in to copy buttons", () => {
  const view = render(card({ requiredLabel: "Needed" }));
  expect(view.getByRole("heading", { name: "Environment variables", level: 3 })).toBeTruthy();
  const rows = within(view.getByRole("list", { name: "Environment variables" })).getAllByRole("listitem");
  expect(rows).toHaveLength(2);
  expect(within(rows[0]!).getByText("Needed")).toBeTruthy();
  expect(within(rows[1]!).queryByText("Needed")).toBeNull();
  expect(view.queryByRole("button")).toBeNull();
  view.rerender(card({ items: [] }));
  expect(view.queryByRole("list")).toBeNull();
});

it("warns once for duplicate names and conflicting copy formats without the value", () => {
  const warn = spyOn(console, "warn").mockImplementation(() => {});
  try {
    const props = { copy: true, copiesName: true, copiesExport: true, items: [items[0]!, items[0]!] };
    const view = render(card(props));
    view.rerender(card(props));
    const warnings = warn.mock.calls.map(([message]) => String(message)).filter(message => message.includes("<EnvironmentVariables"));
    expect(warnings).toHaveLength(2);
    expect(warnings.join(" ")).toContain('duplicate variable name "A"');
    expect(warnings.join(" ")).not.toContain("it's");
    expect(view.getAllByRole("button", { name: "Copy the export line for A" })).toHaveLength(2);
  } finally { warn.mockRestore(); }
});

it("pins the name and value directions and preserves their semantics in both materials", () => {
  for (const glass of [false, true]) {
    const view = render(card({ defaultShowValues: true }, glass));
    for (const text of ["A", "it's"]) {
      const group = view.getByText(text).parentElement!;
      expect(getComputedStyle(group).direction).toBe("ltr");
    }
    expect(view.getByRole("switch").getAttribute("aria-checked")).toBe("true");
    view.unmount();
  }
});
