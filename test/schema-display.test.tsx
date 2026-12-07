import { afterEach, expect, spyOn, test } from "bun:test";
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { AccessibilityInfo, LayoutAnimation } from "react-native";
import { SchemaDisplay, type SchemaDisplayProps } from "../src/organisms/schema-display/schema-display.tsx";
import { ThemeProvider } from "../src/style/theme.tsx";

afterEach(cleanup);
const field = { name: "projectId", type: "string", required: true, location: "path", description: "The project identifier." };
const props = { method: "post", path: "/projects/{projectId}/tasks", parameters: [field],
  requestBody: [{ name: "assignee", type: "object", properties: [{ name: "email", type: "string" }] }] };
const example = (changes: Partial<SchemaDisplayProps> = {}) => <ThemeProvider light solid><SchemaDisplay {...props} {...changes} /></ThemeProvider>;

test("schema display opens sections and fields from their own rows", () => {
  const view = render(example());
  const params = view.getByRole("button", { name: "Parameters, 1" });
  expect(params.getAttribute("aria-expanded")).toBe("true");
  expect(view.getByText(field.description)).toBeTruthy();
  fireEvent.click(params);
  expect(view.queryByText(field.description)).toBeNull();
  const assignee = view.getByRole("button", { name: "assignee, object" });
  expect(assignee.getAttribute("aria-expanded")).toBe("true");
  fireEvent.click(assignee);
  expect(view.queryByLabelText("email, string")).toBeNull();
  fireEvent.click(assignee);
  expect(view.getByLabelText("email, string")).toBeTruthy();
});

test("schema display opens fields two levels deep", () => {
  const view = render(example({ responseBody: [{ name: "a", type: "object", properties: [
    { name: "b", type: "object", properties: [{ name: "c", type: "object", properties: [field] }] },
  ] }] }));
  for (const name of ["a", "b"]) expect(view.getByRole("button", { name: name + ", object" }).getAttribute("aria-expanded")).toBe("true");
  expect(view.getByRole("button", { name: "c, object" }).getAttribute("aria-expanded")).toBe("false");
  expect(view.getAllByText(field.description)).toHaveLength(1);
});

test("schema display names a field by its name, type and required word", () => {
  const view = render(example({ parameters: [{ ...field, properties: [{ name: "value", type: "string" }] }] }));
  const row = view.getByRole("button", { name: "projectId, string, path, required" });
  expect(row.contains(view.getByText(field.description))).toBe(false);
  view.rerender(example({ requiredLabel: "requis" }));
  expect(view.getByRole("group", { name: "projectId, string, path, requis" }).contains(view.getByText("requis"))).toBe(true);
});

test("schema display draws an array element as name[]", () => {
  const view = render(example({ responseBody: [{ name: "labels", type: "array", items: { type: "string" } }] }));
  expect(view.getByRole("group", { name: "labels[], string" })).toBeTruthy();
});

test("schema display omits empty sections", () => {
  const view = render(example({ parameters: [], requestBody: undefined, responseBody: [field] }));
  expect(view.getAllByRole("button")).toHaveLength(1);
  expect(view.getByRole("button", { name: "Response" })).toBeTruthy();
  view.rerender(example({ parameters: [], requestBody: [] }));
  expect(view.queryByRole("button")).toBeNull();
  expect(view.getByRole("heading")).toBeTruthy();
});

test("schema display starts collapsed when asked", () => {
  const view = render(example({ collapsed: true }));
  for (const row of view.getAllByRole("button")) expect(row.getAttribute("aria-expanded")).toBe("false");
  expect(view.queryByRole("list")).toBeNull();
});

test("schema display names the header with the raw path", () => {
  const view = render(example());
  expect(view.getByRole("heading", { name: "POST /projects/{projectId}/tasks" })).toBeTruthy();
});

test("schema display shows an example with copy", () => {
  const view = render(example({ example: '{"id":1}' }));
  expect(view.getByRole("button", { name: "Copy code" })).toBeTruthy();
  expect(view.getByText("Example response")).toBeTruthy();
});

test("solid schema display respects reduced motion and contains no material host", async () => {
  const reduce = spyOn(AccessibilityInfo, "isReduceMotionEnabled").mockResolvedValue(true);
  const animate = spyOn(LayoutAnimation, "configureNext");
  try {
    const view = render(example());
    const button = view.getByRole("button", { name: "Parameters, 1" });
    const turn = button.querySelector<HTMLElement>('[style*="rotate"]');
    await waitFor(() => expect(turn?.style.transitionDuration).toBe("0ms"));
    fireEvent.click(button);
    expect(animate).not.toHaveBeenCalled();
    expect(view.container.querySelector('[data-material], [style*="backdrop-filter"]')).toBeNull();
  } finally {
    animate.mockRestore();
    reduce.mockRestore();
  }
});
