import { afterEach, expect, it, mock, spyOn } from "bun:test";
import { act, cleanup, fireEvent, render, within } from "@testing-library/react";
import type { GestureResponderEvent } from "react-native";
import { Sources, type SourcesProps } from "../src/molecules/sources/sources.tsx";
import { resetDevWarnings } from "../src/style/dev-warn.ts";
import { ThemeProvider } from "../src/style/theme.tsx";

afterEach(cleanup);
const items = [
  { href: "https://react.dev/learn", title: " Quick Start " },
  { href: "https://www.w3.org/WAI/", title: "  " },
  { href: "https://example.org/guide" },
];
const view = (props: Partial<SourcesProps> = {}, glass = false) => (
  <ThemeProvider light glass={glass} solid={!glass}><Sources items={items} {...props} /></ThemeProvider>
);

it("renders no line or list for an empty answer and counts the supplied pages", () => {
  const { queryByRole, getByRole, rerender } = render(view({ items: [] }));
  expect(queryByRole("button")).toBeNull();
  expect(queryByRole("list")).toBeNull();
  rerender(view({ items: items.slice(0, 1) }));
  expect(getByRole("button", { name: "Used 1 source" }).getAttribute("aria-expanded")).toBe("false");
  rerender(view());
  expect(getByRole("button", { name: "Used 3 sources" })).toBeTruthy();
  rerender(view({ title: "References", accessibilityLabel: "Read references" }));
  expect(getByRole("button", { name: "Read references" }).textContent).toBe("References");
});

it("labels the list, trims titles and supplies a host for untitled sources", () => {
  const { getByRole, rerender } = render(view({ defaultOpen: true }));
  const list = within(getByRole("list", { name: "Sources" }));
  expect(list.getAllByRole("listitem")).toHaveLength(3);
  for (const name of ["Quick Start", "w3.org", "example.org"]) {
    expect(list.getByRole("link", { name: name + ", opens in the browser" }).tagName).toBe("A");
  }
  rerender(view({ defaultOpen: true, label: "Quellen" }));
  expect(getByRole("list", { name: "Quellen" })).toBeTruthy();
});

it("reports a controlled toggle and blocks a disabled toggle", () => {
  const onOpenChange = mock((_: boolean) => {});
  const { getByRole, rerender } = render(view({ open: false, onOpenChange }));
  const line = getByRole("button");
  fireEvent.click(line);
  expect(line.getAttribute("aria-expanded")).toBe("false");
  rerender(view({ disabled: true, open: true, onOpenChange }));
  fireEvent.click(line);
  expect(line.tabIndex).toBe(-1);
  expect(line.getAttribute("aria-expanded")).toBe("true");
  expect(onOpenChange.mock.calls).toEqual([[true]]);
});

it("the counted line opens the list on Enter and Space and a source opens in the browser", () => {
  const onPressItem = mock((_: number, _event: GestureResponderEvent) => {});
  const { getByRole, queryByRole } = render(view({ onPressItem }));
  const line = getByRole("button");
  // Happy DOM omits a browser's keyboard-generated click on native button/anchor elements.
  function key(element: HTMLElement, value: string) {
    act(() => element.focus());
    const down = fireEvent.keyDown(element, { key: value });
    if (down && value === "Enter" && element.matches("button, a[href]")) fireEvent.click(element, { detail: 0 });
    const up = fireEvent.keyUp(element, { key: value });
    if (down && up && value === " " && element.matches("button")) fireEvent.click(element, { detail: 0 });
  }
  key(line, "Enter");
  const link = getByRole("link", { name: "w3.org, opens in the browser" });
  expect(link.getAttribute("href")).toBe(items[1]!.href);
  expect(link.getAttribute("target")).toBe("_blank");
  expect(link.getAttribute("rel")?.split(" ")).toContain("noreferrer");
  fireEvent.click(link, { ctrlKey: true });
  key(link, " ");
  expect(onPressItem).not.toHaveBeenCalled();
  key(link, "Enter");
  expect(onPressItem).toHaveBeenCalledTimes(1);
  const [index, event] = onPressItem.mock.calls[0]!;
  expect(index).toBe(1);
  expect(event.nativeEvent).toBeDefined();
  expect(event.defaultPrevented).toBe(false);
  key(line, " ");
  expect(line.getAttribute("aria-expanded")).toBe("false");
  expect(queryByRole("link")).toBeNull();
  expect(link.isConnected).toBe(true);
  expect(link.closest('[aria-hidden="true"][inert]')).not.toBeNull();
});

it("preserves repeated addresses and renders an empty address as text with one warning", () => {
  resetDevWarnings();
  const warn = spyOn(console, "warn").mockImplementation(() => {});
  const error = spyOn(console, "error").mockImplementation(() => {});
  try {
    const props = { defaultOpen: true, items: [items[0]!, items[0]!, { href: " ", title: "Notes" }, { href: "", title: "Memo" }] };
    const { getByRole, getAllByRole } = render(view(props));
    expect(getAllByRole("link")).toHaveLength(2);
    expect(getByRole("button", { name: "Used 4 sources" })).toBeTruthy();
    expect(getByRole("group", { name: "Notes" })).toBeTruthy();
    expect(warn.mock.calls.filter(([msg]) => String(msg).includes("empty href"))).toHaveLength(1);
    expect(error.mock.calls.flat().join(" ")).not.toMatch(/same key/i);
  } finally {
    warn.mockRestore();
    error.mockRestore();
  }
});

it("inherits its surface in glass and solid modes", () => {
  const { container, rerender } = render(view({ defaultOpen: true }));
  const solid = container.innerHTML;
  rerender(view({ defaultOpen: true }, true));
  expect(container.innerHTML).toBe(solid);
});
