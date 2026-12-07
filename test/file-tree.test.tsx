import { afterEach, expect, it, mock, spyOn } from "bun:test";
import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { AccessibilityInfo, I18nManager } from "react-native";
import { ThemeProvider } from "../src/style/theme.tsx";
import { Icon } from "../src/atoms/icon/icon.tsx";
import { FileTree, fileTreeFrom, type FileTreeProps } from "../src/molecules/file-tree/file-tree.tsx";

afterEach(cleanup);
const nodes = fileTreeFrom(["app/auth/a.ts", "app/index.ts", { path: "old.ts", deleted: true, modified: true }]);
const tree = (props: Partial<FileTreeProps> = {}, glass = false) =>
  <ThemeProvider light glass={glass} solid={!glass}><FileTree nodes={nodes} {...props} /></ThemeProvider>;

it("pressing a file picks it and pressing a folder only opens or closes it", () => {
  const changed = mock();
  const expanded = mock();
  const ui = render(tree({ defaultValue: "old.ts", onValueChange: changed, onExpandedChange: expanded }));
  const row = (name: string) => ui.getByRole("treeitem", { name });
  expect(ui.getByRole("tree", { name: "Files changed" })).toBeDefined();
  expect(row("old.ts, deleted").textContent).toBe("old.tsD");
  expect(row("old.ts, deleted").tabIndex).toBe(0);
  expect(row("old.ts, deleted").getAttribute("aria-selected")).toBe("true");
  const file = row("a.ts");
  expect(["aria-level", "aria-setsize", "aria-posinset"].map(a => file.getAttribute(a))).toEqual(["3", "1", "1"]);
  fireEvent.click(file);
  fireEvent.click(file);
  expect(changed.mock.calls).toEqual([["app/auth/a.ts"]]);
  fireEvent.click(row("auth"));
  expect(expanded.mock.lastCall).toEqual([["app"]]);
  fireEvent.click(row("app"));
  expect(expanded.mock.lastCall).toEqual([[]]);
  fireEvent.click(row("app"));
  expect(row("auth").getAttribute("aria-expanded")).toBe("false");
  expect(changed).toHaveBeenCalledTimes(1);
});

it("honours controlled selection, expansion and an explicitly empty pick", () => {
  const changed = mock(), expanded = mock();
  const ui = render(tree({ value: null, expanded: [], onValueChange: changed, onExpandedChange: expanded }));
  const folder = ui.getByRole("treeitem", { name: "app" });
  fireEvent.click(folder);
  expect(expanded.mock.lastCall).toEqual([["app"]]);
  expect(folder.getAttribute("aria-expanded")).toBe("false");
  const file = ui.getByRole("treeitem", { name: /old/ });
  fireEvent.click(file);
  expect(file.getAttribute("aria-selected")).toBe("false");
  expect(changed.mock.lastCall).toEqual(["old.ts"]);
  ui.rerender(tree({ value: "old.ts", expanded: ["app"] }));
  expect(file.getAttribute("aria-selected")).toBe("true");
  expect(folder.getAttribute("aria-expanded")).toBe("true");
});

it("applies the starting rule to new folders while preserving manual changes", () => {
  const ui = render(tree());
  fireEvent.click(ui.getByRole("treeitem", { name: "app" }));
  ui.rerender(tree({ nodes: [...nodes, ...fileTreeFrom(["new/late.ts"])] }));
  expect(ui.queryByRole("treeitem", { name: "index.ts" })).toBeNull();
  expect(ui.getByRole("treeitem", { name: "late.ts" })).toBeDefined();
  ui.unmount();
  const closed = render(tree({ collapsed: true }));
  expect(closed.getAllByRole("treeitem")).toHaveLength(2);
  closed.unmount();
  const initial = render(tree({ collapsed: true, defaultExpanded: ["app"] }));
  expect(initial.getAllByRole("treeitem")).toHaveLength(4);
});

it("the arrow keys move through visible rows, open and close folders, and step to a parent", () => {
  const changed = mock(), ui = render(tree({ onValueChange: changed }));
  const row = (name: string) => ui.getByRole("treeitem", { name });
  act(() => row("app").focus());
  const key = (key: string, name: string) => {
    fireEvent.keyDown(document.activeElement!, { key });
    fireEvent.keyUp(document.activeElement!, { key });
    expect(document.activeElement).toBe(row(name));
    expect(ui.getAllByRole("treeitem").filter(node => node.tabIndex === 0)).toEqual([row(name)]);
  };
  key("ArrowUp", "app");
  key("ArrowRight", "auth");
  key("ArrowRight", "a.ts");
  key("ArrowLeft", "auth");
  key("ArrowLeft", "auth");
  expect(row("auth").getAttribute("aria-expanded")).toBe("false");
  key("ArrowRight", "auth");
  key("End", "old.ts, deleted");
  key("ArrowDown", "old.ts, deleted");
  expect(changed).toHaveBeenCalledTimes(0);
  key(" ", "old.ts, deleted");
  expect(changed.mock.lastCall).toEqual(["old.ts"]);
  key("ArrowUp", "index.ts");
  key("Enter", "index.ts");
  expect(changed.mock.lastCall).toEqual(["app/index.ts"]);
  key("Home", "app");
  key("Enter", "app");
  expect(row("app").getAttribute("aria-expanded")).toBe("false");
  key(" ", "app");
  expect(row("app").getAttribute("aria-expanded")).toBe("true");
});

it("mirrors the caret and horizontal navigation in RTL", () => {
  const rtl = spyOn(I18nManager, "getConstants").mockReturnValue({ ...I18nManager.getConstants(), isRTL: true });
  try {
    const ui = render(tree());
    const folder = ui.getByRole("treeitem", { name: "app" });
    act(() => folder.focus());
    expect(Array.from(folder.querySelectorAll("div")).some(node => node.style.transform === "rotate(-90deg)")).toBe(true);
    fireEvent.keyDown(folder, { key: "ArrowLeft" });
    const child = ui.getByRole("treeitem", { name: "auth" });
    expect(document.activeElement).toBe(child);
    fireEvent.keyDown(child, { key: "ArrowRight" });
    expect(child.getAttribute("aria-expanded")).toBe("false");
    fireEvent.keyDown(child, { key: "ArrowRight" });
    expect(document.activeElement).toBe(folder);
  } finally { rtl.mockRestore(); }
});

it("recovers focus when a controlled folder closes", () => {
  const ui = render(tree({ expanded: ["app", "app/auth"] }));
  act(() => ui.getByRole("treeitem", { name: "a.ts" }).focus());
  ui.rerender(tree({ expanded: ["app"] }));
  expect(document.activeElement).toBe(ui.getByRole("treeitem", { name: "auth" }));
});

it("warns once when hidden nodes share a path", () => {
  const warn = spyOn(console, "warn").mockImplementation(() => {});
  const repeated = fileTreeFrom(["folder/a"]);
  repeated[0]!.children = [...repeated[0]!.children!, ...repeated[0]!.children!];
  try {
    const ui = render(tree({ nodes: repeated, collapsed: true }));
    ui.rerender(tree({ nodes: [...repeated], collapsed: true }));
    expect(warn.mock.calls.filter(args => String(args[0]).includes('duplicate path "folder/a"'))).toHaveLength(1);
  } finally { warn.mockRestore(); }
});

it("uses a quarter turn for folders and preserves the Icon disclosure half turn under reduced motion", async () => {
  const reduce = spyOn(AccessibilityInfo, "isReduceMotionEnabled").mockResolvedValue(true);
  try {
    const ui = render(<ThemeProvider light><FileTree nodes={nodes} /><Icon chevronDown disclosure expanded /></ThemeProvider>);
    const turns = Array.from(ui.container.querySelectorAll("div")).filter(node => node.style.transform.includes("rotate"));
    expect(turns.map(node => node.style.transform)).toContain("rotate(90deg)");
    expect(turns.map(node => node.style.transform)).toContain("rotate(180deg)");
    await waitFor(() => expect(turns.every(node => node.style.transitionDuration === "0ms")).toBe(true));
  } finally { reduce.mockRestore(); }
});

it("inherits the surrounding surface in solid and glass", () => {
  const ui = render(tree());
  const solid = ui.getByRole("tree").outerHTML;
  ui.rerender(tree({}, true));
  expect(ui.getByRole("tree").outerHTML).toBe(solid);
});
