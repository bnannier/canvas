import { afterEach, expect, it } from "bun:test";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import type { ReactNode } from "react";
import { Subagent, type SubagentProps } from "../src/molecules/subagent/subagent.tsx";
import { ToolCall } from "../src/molecules/tool-call/tool-call.tsx";
import { Trace, TraceLine } from "../src/molecules/trace/trace.tsx";
import { Text } from "../src/style/primitives.ts";
import { ThemeProvider } from "../src/style/theme.tsx";

afterEach(cleanup);
const title = "Ran the research subagent";
const theme = (node: ReactNode) => <ThemeProvider light solid>{node}</ThemeProvider>;
const line = (props: Partial<SubagentProps>) => theme(<Subagent title={title} {...props} />);
const expanded = (node: HTMLElement) => node.getAttribute("aria-expanded");

it("a run opens while it works, folds when it ends, and keeps the reader's choice", () => {
  const choices: boolean[] = [];
  const onOpenChange = (v: boolean) => choices.push(v);
  const { container, getByRole, queryByRole, rerender } = render(line({ running: true, onOpenChange }));
  expect(getByRole("group", { name: title }).getAttribute("aria-busy")).toBe("true");
  expect(queryByRole("button")).toBeNull();
  expect(container.querySelector('[tabindex="0"]')).toBeNull();
  const props = { children: <ToolCall running title="Searching" />, onOpenChange };
  rerender(line({ ...props, running: true }));
  expect(expanded(getByRole("button"))).toBe("true");
  rerender(line(props));
  expect(expanded(getByRole("button"))).toBe("false");
  rerender(line({ ...props, running: true }));
  fireEvent.click(getByRole("button"));
  rerender(line(props));
  rerender(line({ ...props, running: true }));
  expect(expanded(getByRole("button"))).toBe("false");
  expect(choices).toEqual([false]);
  expect(container.querySelector('[aria-live], [role="status"]')).toBeNull();
});

it("a call opened inside a run stays open when the run folds and opens again", () => {
  const { getByRole, getByText } = render(line({ children: <ToolCall title="Read file" output="cacheKey" /> }));
  const run = getByRole("button", { name: title });
  fireEvent.click(run);
  const call = getByRole("button", { name: "Read file" });
  fireEvent.click(call);
  const output = getByText("cacheKey");
  fireEvent.click(run);
  fireEvent.click(run);
  expect(expanded(call)).toBe("true");
  expect(getByText("cacheKey")).toBe(output);
});

it("names and orders the details, task, calls and report", () => {
  const props = { defaultOpen: true, model: "Model A", tools: ["Search", "Read"], task: "Find the cache", label: "Research calls",
    children: <TraceLine title="Read file" />, report: "New commit.\nNew cache." };
  const { getByRole, getByText, rerender } = render(line(props));
  expect(getByRole("group", { name: "Model and tools" }).textContent).toBe("Model ASearchRead");
  const order = [getByRole("group", { name: "Model and tools" }), getByText(props.task), getByRole("list", { name: props.label }), getByText("New commit. New cache.")];
  order.slice(1).forEach((node, i) => expect(order[i]!.compareDocumentPosition(node) & 4).toBe(4));
  expect(order[3]!.textContent).toBe(props.report);
  rerender(line({ ...props, detailsLabel: "Outils", report: <Text testID="rich">Rich report</Text> }));
  expect(getByRole("group", { name: "Outils" })).toBeTruthy();
  expect(getByText("Rich report")).toBeTruthy();
});

it("turns details alone into a disclosure and omits empty content", () => {
  const { getByRole, queryByRole, rerender } = render(line({ model: "Model A" }));
  expect(expanded(getByRole("button"))).toBe("false");
  rerender(line({ task: "Read files" }));
  expect(expanded(getByRole("button"))).toBe("false");
  rerender(line({ tools: [], report: "", children: <>{false}</> }));
  expect(queryByRole("button")).toBeNull();
  expect(queryByRole("group", { name: "Model and tools" })).toBeNull();
});

it("gives error precedence and preserves busy-independent disclosure control", () => {
  const { getByRole, rerender } = render(line({ error: true, running: true, report: "Failed", disabled: true }));
  const run = getByRole("button");
  expect(run.getAttribute("aria-busy")).toBeNull();
  expect(expanded(run)).toBe("true");
  expect(run.getAttribute("aria-disabled")).toBe("true");
  fireEvent.click(run);
  expect(expanded(run)).toBe("true");
  rerender(theme(<Subagent key="controlled" title={title} open={false} running report="First" />));
  expect(expanded(getByRole("button"))).toBe("false");
});

it("restores focus to the named run when it folds around a focused call", () => {
  const props = { accessibilityLabel: "Investigate", mark: <Text>Logo</Text>, icon: "terminal" as const,
    children: <ToolCall title="Read file" output="contents" /> };
  const view = (running: boolean) => theme(<Trace label="Run list"><Subagent title={title} running={running} {...props} /></Trace>);
  const { getByRole, getByText, getAllByRole, rerender } = render(view(true));
  expect(getAllByRole("listitem").length).toBe(2);
  expect(getByText("Logo").closest('[aria-hidden="true"]')).toBeTruthy();
  act(() => getByRole("button", { name: "Read file" }).focus());
  rerender(view(false));
  expect(document.activeElement).toBe(getByRole("button", { name: "Investigate" }));
});

it("keeps text and nested lines unbacked under glass", () => {
  const run = <Subagent title={title} defaultOpen report="Finished"><TraceLine title="Read file" /></Subagent>;
  const { container, rerender } = render(theme(run));
  const solid = container.innerHTML;
  rerender(<ThemeProvider light glass>{run}</ThemeProvider>);
  expect(container.innerHTML).toBe(solid);
});
