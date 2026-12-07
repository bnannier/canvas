import { afterEach, expect, it, mock } from "bun:test";
import { cleanup, fireEvent, render, renderHook, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { ChainOfThought, type ChainOfThoughtProps } from "../src/molecules/chain-of-thought/chain-of-thought.tsx";
import { ToolCall } from "../src/molecules/tool-call/tool-call.tsx";
import { Trace, TraceLine } from "../src/molecules/trace/trace.tsx";
import { ThemeProvider } from "../src/style/theme.tsx";

afterEach(cleanup);
const theme = (node: ReactNode) => <ThemeProvider light solid>{node}</ThemeProvider>;
const step = <ToolCall title="Read file" output="File contents" />;
const chain = (props: Partial<ChainOfThoughtProps>) => theme(<ChainOfThought title="Summary" children={step} {...props} />);
const expanded = (row: HTMLElement) => row.getAttribute("aria-expanded");

it("an empty chain has no button or tab stop, even while running", () => {
  const { queryByRole, container, rerender } = render(chain({ children: <>{false}</> }));
  for (const running of [false, true]) {
    rerender(chain({ running, children: [] }));
    expect(queryByRole("button")).toBeNull();
    expect(container.querySelector('[tabindex="0"]')).toBeNull();
  }
});

it("a chain opens while it runs, folds when it ends, and keeps the reader's choice", () => {
  const onOpenChange = mock(() => {});
  const { getByRole, rerender } = render(chain({ running: true, onOpenChange }));
  const summary = getByRole("button", { name: "Summary" });
  expect(expanded(summary)).toBe("true");
  expect(summary.getAttribute("aria-busy")).toBe("true");
  rerender(chain({ onOpenChange }));
  expect(expanded(summary)).toBe("false");
  rerender(chain({ running: true, onOpenChange }));
  expect(onOpenChange).not.toHaveBeenCalled();
  fireEvent.click(summary);
  rerender(chain({ onOpenChange }));
  rerender(chain({ running: true, onOpenChange }));
  expect(expanded(summary)).toBe("false");
  expect(onOpenChange.mock.calls).toEqual([[false]]);
});

it("a step opened inside a chain stays open when the chain folds and opens again", () => {
  const { getByRole, container } = render(chain({}));
  const summary = getByRole("button", { name: "Summary" });
  fireEvent.click(summary);
  const child = getByRole("button", { name: "Read file" });
  fireEvent.click(child);
  fireEvent.click(summary);
  expect(expanded(summary)).toBe("false");
  fireEvent.click(summary);
  expect(expanded(getByRole("button", { name: "Read file" }))).toBe("true");
  expect(container.textContent).toContain("File contents");
});

it("names the nested list and inherits the outer Trace list item", () => {
  const { getByRole } = render(theme(<Trace label="Activity"><ChainOfThought defaultOpen title="Summary"
    detail="8s" accessibilityLabel="Research progress" label="Research steps">{step}<TraceLine title="Read policy" /></ChainOfThought></Trace>));
  const outer = getByRole("button", { name: "Research progress" }).closest('[role="listitem"], li')!;
  expect(outer.parentElement).toBe(getByRole("list", { name: "Activity" }));
  const steps = getByRole("list", { name: "Research steps" });
  expect(within(steps).getAllByRole("listitem")).toHaveLength(2);
});

it("uses error ink while still following the raw running flag", () => {
  const { getByRole, getByText, rerender } = render(chain({ error: true, running: true }));
  const summary = getByRole("button", { name: "Summary" });
  const ink = getComputedStyle(getByText("Summary")).color;
  expect(summary.hasAttribute("aria-busy")).toBe(false);
  expect(expanded(summary)).toBe("true");
  rerender(chain({ error: true }));
  expect(expanded(summary)).toBe("false");
  expect(getComputedStyle(getByText("Summary")).color).toBe(ink);
  rerender(chain({}));
  expect(getComputedStyle(getByText("Summary")).color).not.toBe(ink);
});

it("respects controlled open state and reports reader toggles", () => {
  const onOpenChange = mock(() => {});
  const { getByRole, rerender } = render(chain({ open: false, running: true, onOpenChange }));
  const summary = getByRole("button");
  expect(expanded(summary)).toBe("false");
  fireEvent.click(summary);
  expect(onOpenChange.mock.calls).toEqual([[true]]);
  expect(expanded(summary)).toBe("false");
  rerender(chain({ open: true, onOpenChange }));
  expect(expanded(summary)).toBe("true");
});

it("a disabled chain ignores toggles and still follows work", () => {
  const { getByRole, rerender } = render(chain({ disabled: true }));
  const summary = getByRole("button");
  expect(summary.getAttribute("aria-disabled")).toBe("true");
  expect(summary.tabIndex).toBe(-1);
  fireEvent.click(summary);
  expect(expanded(summary)).toBe("false");
  rerender(chain({ disabled: true, running: true }));
  expect(expanded(summary)).toBe("true");
});

it("defaults to listChecks and draws an identical tree in either material mode", () => {
  const { result } = renderHook(() => ChainOfThought({ title: "Checked" }));
  expect(result.current.props.icon).toBe("listChecks");
  const content = <ChainOfThought defaultOpen title="Summary"><TraceLine title="Step" /></ChainOfThought>;
  const { container, rerender } = render(theme(content));
  const solid = container.innerHTML;
  rerender(<ThemeProvider light glass>{content}</ThemeProvider>);
  expect(container.innerHTML).toBe(solid);
  expect(container.querySelector('[data-material], [style*="backdrop-filter"]')).toBeNull();
});
