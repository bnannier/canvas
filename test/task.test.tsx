import { afterEach, expect, it, mock } from "bun:test";
import { cleanup, fireEvent, render, within } from "@testing-library/react";
import type { GestureResponderEvent } from "react-native";
import { Task, type TaskProps } from "../src/molecules/task/task.tsx";
import { Trace } from "../src/molecules/trace/trace.tsx";
import { ThemeProvider } from "../src/style/theme.tsx";

afterEach(cleanup);
const steps = [{ id: "manifest", title: "Read manifest" }];
const task = (props: Partial<TaskProps> = {}) => (
  <ThemeProvider light solid><Task title="Files" steps={steps} {...props} /></ThemeProvider>
);
const expanded = (row: HTMLElement) => row.getAttribute("aria-expanded");

it("a task opens while it runs, folds when it finishes, stays open when it fails, and keeps the reader's choice", () => {
  const onOpenChange = mock((_: boolean) => {});
  const { getByRole, rerender } = render(task({ running: true, onOpenChange }));
  const line = getByRole("button", { name: "Files" });
  expect(expanded(line)).toBe("true");
  rerender(task({ onOpenChange }));
  expect(expanded(line)).toBe("false");
  rerender(task({ running: true, onOpenChange }));
  rerender(task({ error: true, onOpenChange }));
  expect(expanded(line)).toBe("true");
  expect(onOpenChange).not.toHaveBeenCalled();
  fireEvent.click(line);
  rerender(task({ running: true, onOpenChange }));
  expect(expanded(line)).toBe("false");
  expect(onOpenChange.mock.calls).toEqual([[false]]);
});

it("a linked step is a tab stop that follows its link and a plain step is not", () => {
  const route = mock((event: GestureResponderEvent) => event.preventDefault());
  const press = mock((_: GestureResponderEvent) => {});
  const { getByRole } = render(task({ defaultOpen: true, steps: [
    ...steps, { title: "Source", href: "/files/manifest", onPress: route },
    { title: "Docs", href: "https://react.dev", external: true },
    { title: "Inspect", onPress: press },
  ] }));
  const list = within(getByRole("list"));
  expect(list.getAllByRole("listitem")).toHaveLength(4);
  const plain = list.getByRole("group", { name: "Read manifest" });
  expect(plain.tabIndex).toBe(-1);
  const link = list.getByRole("link", { name: "Source" });
  expect(link.tagName).toBe("A");
  expect(link.getAttribute("href")).toBe("/files/manifest");
  expect(link.tabIndex).toBe(0);
  expect(fireEvent.click(link)).toBe(false);
  expect(route).toHaveBeenCalledTimes(1);
  const external = list.getByRole("link", { name: "Docs, opens in the browser" });
  expect(external.getAttribute("href")).toBe("https://react.dev");
  expect(external.getAttribute("target")).toBe("_blank");
  fireEvent.click(list.getByRole("button", { name: "Inspect" }));
  expect(press.mock.calls[0]?.[0].nativeEvent).toBeDefined();
});

it("keeps empty tasks static and exposes each task as an item of its reply", () => {
  const { getByRole, queryByRole, container, rerender } = render(task({ running: true, steps: [] }));
  expect(queryByRole("button")).toBeNull();
  expect(container.querySelector('[tabindex="0"]')).toBeNull();
  rerender(<ThemeProvider><Trace label="Agent tasks"><Task title="First" /><Task title="Second" steps={steps} /></Trace></ThemeProvider>);
  const items = within(getByRole("list", { name: "Agent tasks" })).getAllByRole("listitem");
  expect(items.map(item => item.textContent)).toEqual(["First", "Second"]);
});

it("takes controlled disclosure over status and reports the requested value", () => {
  const onOpenChange = mock((_: boolean) => {});
  const { getByRole } = render(task({ running: true, open: false, onOpenChange }));
  const line = getByRole("button");
  fireEvent.click(line);
  expect(onOpenChange.mock.calls).toEqual([[true]]);
  expect(expanded(line)).toBe("false");
});

it("keeps disabled tasks out of tab order while following status", () => {
  const { getByRole, rerender } = render(task({ disabled: true }));
  const line = getByRole("button");
  expect(line.getAttribute("aria-disabled")).toBe("true");
  expect(line.tabIndex).toBe(-1);
  fireEvent.click(line);
  expect(expanded(line)).toBe("false");
  rerender(task({ disabled: true, running: true }));
  expect(expanded(line)).toBe("true");
});

it("marks running tasks and steps busy, and gives error ink precedence", () => {
  const props = { steps: [{ title: "Reading", running: true }], running: true };
  const { getByRole, getByText, rerender, container } = render(task(props));
  const line = getByRole("button", { name: "Files" });
  expect(line.getAttribute("aria-busy")).toBe("true");
  expect(getByRole("group", { name: "Reading" }).getAttribute("aria-busy")).toBe("true");
  rerender(task({ ...props, error: true }));
  expect(line.hasAttribute("aria-busy")).toBe(false);
  const errorInk = getComputedStyle(getByText("Files")).color;
  rerender(task({ error: true }));
  expect(getComputedStyle(getByText("Files")).color).toBe(errorInk);
  rerender(task());
  expect(getComputedStyle(getByText("Files")).color).not.toBe(errorInk);
  expect(container.querySelector("[aria-live]")).toBeNull();
});

it("keeps keyed rows mounted across updates and after folding", () => {
  const { getByRole, getByText, rerender } = render(task({ defaultOpen: true }));
  const line = getByRole("button");
  const firstStep = getByText("Read manifest");
  expect(expanded(line)).toBe("true");
  rerender(task({ running: true, steps: [...steps, { id: "page", title: "Read page" }] }));
  expect(getByText("Read manifest")).toBe(firstStep);
  fireEvent.click(line);
  expect(firstStep.isConnected).toBe(true);
  fireEvent.click(line);
  expect(getByText("Read manifest")).toBe(firstStep);
});

it("renders the same task in either material mode", () => {
  const content = <Task title="Files" defaultOpen steps={steps} />;
  const { container, rerender } = render(<ThemeProvider light solid>{content}</ThemeProvider>);
  const solid = container.innerHTML;
  rerender(<ThemeProvider light glass>{content}</ThemeProvider>);
  expect(container.innerHTML).toBe(solid);
});
