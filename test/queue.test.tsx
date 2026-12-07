import { afterEach, expect, it } from "bun:test";
import { act, cleanup, fireEvent, render, within } from "@testing-library/react";
import { Queue, type QueueItem, type QueueProps } from "../src/molecules/queue/queue.tsx";
import { ThemeProvider } from "../src/style/theme.tsx";

afterEach(cleanup);
const items = [
  { id: "read", title: "Read" }, { id: "edit", title: "Edit" }, { id: "check", title: "Check", running: true },
  { id: "review", title: "Review", pending: true }, { id: "send", title: "Send", pending: true },
];
const queue = (props: Partial<QueueProps> = {}) => <ThemeProvider light solid><Queue items={items} {...props} /></ThemeProvider>;

it("a queue places each item in To do or Completed by its status, counts both, and hides an empty section", () => {
  const { getByRole, rerender, queryByRole } = render(queue());
  expect(getByRole("button", { name: "To do, 3" }).getAttribute("aria-expanded")).toBe("true");
  expect(getByRole("button", { name: "Completed, 2" }).getAttribute("aria-expanded")).toBe("false");
  rerender(queue({ items: items.map(item => ({ ...item, running: false })) }));
  expect(getByRole("button", { name: "To do, 2" })).toBeDefined();
  fireEvent.click(getByRole("button", { name: "Completed, 3" }));
  expect(within(getByRole("list", { name: "Completed" })).getByText("Check")).toBeDefined();
  rerender(queue({ items: [{ title: "Failed to send", error: true, pending: true, running: true }] }));
  expect(within(getByRole("list", { name: "To do" })).getByLabelText("Failed to send, failed").hasAttribute("aria-busy")).toBe(false);
  expect(queryByRole("button", { name: /Completed/ })).toBeNull();
  rerender(queue({ todoLabel: "Remaining", completedLabel: "Finished", defaultCompletedOpen: true, items: [{ title: "Read" }] }));
  expect(getByRole("list", { name: "Finished" })).toBeDefined();
  expect(queryByRole("button", { name: /Remaining/ })).toBeNull();
  rerender(queue({ items: [] }));
  expect(queryByRole("list")).toBeNull();
});

it("described items disclose text, static items skip tab order, and the stream gates only the busy treatment", () => {
  const data: QueueItem[] = [
    { title: "Check", running: true, pending: true },
    { title: "Review", description: "Look for missing steps.", pending: true, accessibilityLabel: "Leer" },
  ];
  const { getByRole, getByText, rerender } = render(queue({ running: true, items: data, todoLabel: "Por hacer" }));
  const busy = getByRole("group", { name: "Check, in progress" });
  const glyph = busy.querySelector('[aria-hidden="true"]')!.innerHTML;
  expect(busy.getAttribute("aria-busy")).toBe("true");
  expect(busy.hasAttribute("tabindex")).toBe(false);
  rerender(queue({ items: data, todoLabel: "Por hacer" }));
  expect(busy.hasAttribute("aria-busy")).toBe(false);
  expect(busy.querySelector('[aria-hidden="true"]')!.innerHTML).toBe(glyph);
  const line = within(getByRole("list", { name: "Por hacer" })).getByRole("button", { name: "Leer" });
  expect(line.getAttribute("aria-expanded")).toBe("false");
  fireEvent.click(line);
  expect(line.getAttribute("aria-expanded")).toBe("true");
  expect(getByText("Look for missing steps.")).toBeDefined();
});

function layout(node: Element, height: number) {
  const handler = (node as Element & { __reactLayoutHandler?: (event: unknown) => void }).__reactLayoutHandler;
  if (!handler) throw new Error("Missing layout handler");
  act(() => handler({ nativeEvent: { layout: { x: 0, y: 0, width: 320, height } } }));
}

it("a capped section scrolls past its limit and is a tab stop only while it overflows", () => {
  const data = items.map(item => ({ ...item, pending: true, description: item.title + " details" }));
  const { getByRole, rerender } = render(queue({ items: data, maxItems: 3 }));
  const list = getByRole("list", { name: "To do" });
  const port = list.closest("[tabindex]")!;
  const rows = Array.from(list.children);
  rows.forEach((row, index) => layout(row, index === 1 ? 40 : 20));
  expect(getComputedStyle(port).maxHeight).toBe("96px");
  layout(port, 96);
  layout(port.firstElementChild!, 152);
  expect(port.getAttribute("tabindex")).toBe("0");
  const fourth = getByRole("button", { name: "Review" });
  fireEvent.click(fourth);
  rerender(queue({ maxItems: 3, items: data.slice(2) }));
  expect(getByRole("button", { name: "Review" })).toBe(fourth);
  expect(fourth.getAttribute("aria-expanded")).toBe("true");
  expect(getComputedStyle(port).maxHeight).not.toBe("96px");
  layout(port, 76);
  layout(port.firstElementChild!, 76);
  expect(port.getAttribute("tabindex")).toBe("-1");
});

it("keeps the same queue tree in glass and solid", () => {
  const { container, rerender } = render(queue());
  const solid = container.innerHTML;
  rerender(<ThemeProvider light glass><Queue items={items} /></ThemeProvider>);
  expect(container.innerHTML).toBe(solid);
});
