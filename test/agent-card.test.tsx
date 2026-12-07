import { afterEach, expect, mock, test } from "bun:test";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { AgentCard, type AgentCardProps } from "../src/organisms/agent-card/agent-card.tsx";
import { ThemeProvider } from "../src/style/theme.tsx";

afterEach(cleanup);
const schema = { type: "object", properties: { query: { type: "string" } } };
const tools = [{ name: "search_web", schema }, { name: "read_page", schema: "  raw schema" }, { name: "clock" }];
const example = (props: Partial<AgentCardProps> = {}, glass = false) => <ThemeProvider light glass={glass} solid={!glass}>
  <AgentCard title="Research agent" tools={tools} {...props} />
</ThemeProvider>;

test("agent card opens tools through its own rows and reports the open names", () => {
  const onExpandedChange = mock();
  const view = render(example({ onExpandedChange }));
  const search = view.getByRole("button", { name: "search_web" });
  const read = view.getByRole("button", { name: "read_page" });
  fireEvent.click(search);
  expect(search.getAttribute("aria-expanded")).toBe("true");
  expect(view.getByRole("button", { name: "Copy code" })).toBeTruthy();
  fireEvent.click(read);
  expect(search.getAttribute("aria-expanded")).toBe("true");
  expect(read.getAttribute("aria-expanded")).toBe("true");
  expect(onExpandedChange.mock.calls).toEqual([[["search_web"]], [["search_web", "read_page"]]]);
});

test("single mode opens only the first seed and replaces the open row", () => {
  const onExpandedChange = mock();
  const view = render(example({ single: true, defaultExpanded: ["search_web", "read_page"], onExpandedChange }));
  const read = view.getByRole("button", { name: "read_page" });
  expect(read.getAttribute("aria-expanded")).toBe("false");
  fireEvent.click(read);
  expect(view.getByRole("button", { name: "search_web" }).getAttribute("aria-expanded")).toBe("false");
  fireEvent.click(read);
  expect(onExpandedChange.mock.calls).toEqual([[["read_page"]], [[]]]);
});

test("controlled tools wait for their parent", () => {
  const onExpandedChange = mock();
  const view = render(example({ expanded: ["read_page"], onExpandedChange }));
  const search = view.getByRole("button", { name: "search_web" });
  fireEvent.click(search);
  expect(onExpandedChange).toHaveBeenCalledWith(["read_page", "search_web"]);
  expect(search.getAttribute("aria-expanded")).toBe("false");
  view.rerender(example({ expanded: ["search_web"] }));
  expect(search.getAttribute("aria-expanded")).toBe("true");
});

test("optional sections leave only the header until content is supplied", () => {
  const view = render(example({ tools: [] }));
  expect(view.getAllByRole("heading")).toHaveLength(1);
  expect(view.queryByRole("group")).toBeNull();
  expect(view.queryByRole("button")).toBeNull();
  view.rerender(example({ tools: [], instructions: "First\nSecond" }));
  expect(view.getByText("First Second").textContent).toBe("First\nSecond");
  expect(view.getAllByRole("heading")).toHaveLength(2);
  expect(view.queryByRole("group")).toBeNull();
});

test("custom headings name the sections and tools group", () => {
  const view = render(example({ toolsLabel: "Capabilities", instructionsLabel: "Prompt", outputSchemaLabel: "Result", instructions: "Help.", outputSchema: "type A = string" }));
  for (const name of ["Research agent", "Capabilities", "Prompt", "Result"]) expect(view.getByRole("heading", { name })).toBeTruthy();
  expect(view.getByRole("group", { name: "Capabilities" })).toBeTruthy();
});

test("schema panels print indented objects, literal text and the no-input label", () => {
  const view = render(example({ defaultExpanded: tools.map(tool => tool.name) }));
  expect(view.container.textContent).toContain("  raw schema");
  for (const line of JSON.stringify(schema, null, 2).split("\n")) expect(view.container.textContent).toContain(line);
  expect(view.getByText("Takes no input")).toBeTruthy();
});

test("a disabled group or item prevents toggles", () => {
  const changed = mock();
  const view = render(example({ disabled: true, onExpandedChange: changed }));
  const search = view.getByRole("button", { name: "search_web" });
  fireEvent.click(search);
  expect(search.getAttribute("aria-disabled")).toBe("true");
  expect(changed).not.toHaveBeenCalled();
  view.rerender(example({ tools: [{ ...tools[0]!, disabled: true }, tools[1]!], onExpandedChange: changed }));
  fireEvent.click(search);
  expect(changed).not.toHaveBeenCalled();
  fireEvent.click(view.getByRole("button", { name: "read_page" }));
  expect(changed).toHaveBeenCalledWith(["read_page"]);
});

test("named actions expose selection and receive presses", () => {
  const onPress = mock();
  const view = render(example({ actions: [{ label: "Expand all", icon: "chevronsUpDown", selected: true, onPress }] }));
  const action = view.getByRole("button", { name: "Expand all" });
  expect(action.getAttribute("aria-pressed")).toBe("true");
  fireEvent.click(action);
  expect(onPress).toHaveBeenCalledTimes(1);
});

test("the instructions well uses the theme's inner fill", () => {
  const props = { instructions: "Prompt text" };
  const view = render(example(props));
  const fill = () => (view.getByText("Prompt text").parentElement as HTMLElement).style.backgroundColor;
  const solid = fill();
  expect(solid).toBeTruthy();
  view.rerender(example(props, true));
  expect(fill()).not.toBe(solid);
});
