import { afterEach, expect, mock, test } from "bun:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { ModelSelector, type ModelSelectorProps } from "../src/molecules/model-selector/model-selector.tsx";
import { createModelSelector, itemsOf } from "../src/molecules/model-selector/model-selector.shared.tsx";
import { ThemeProvider } from "../src/style/theme.tsx";

afterEach(cleanup);
const options = [
  { value: "gpt-5", label: "GPT-5", group: "OpenAI" },
  { value: "gpt-5-mini", label: "GPT-5 mini", group: "OpenAI" },
  { value: "haiku", label: "Claude Haiku", group: "Anthropic", disabled: true },
];
const show = (props: Partial<ModelSelectorProps> = {}) =>
  render(<ThemeProvider light solid><ModelSelector options={options} {...props} /></ThemeProvider>);
const trigger = (name: string) => screen.getByRole("button", { name });
const row = (name: string) => screen.getByRole("menuitemradio", { name });

test("model selector chooses one option, keeps the chosen one and names its trigger with the setting", () => {
  const changes = mock();
  show({ onValueChange: changes });
  expect(trigger("Model: GPT-5").textContent).toBe("GPT-5");
  fireEvent.click(trigger("Model: GPT-5"));
  expect(screen.getByRole("menu", { name: "Model" })).toBeDefined();
  expect(row("GPT-5").getAttribute("aria-checked")).toBe("true");
  expect(screen.getAllByRole("menuitemradio", { checked: true })).toHaveLength(1);
  fireEvent.click(row("GPT-5 mini"));
  expect(screen.queryByRole("menu")).toBeNull();
  fireEvent.click(trigger("Model: GPT-5 mini"));
  fireEvent.click(row("GPT-5 mini"));
  expect(changes.mock.calls).toEqual([["gpt-5-mini"]]);
  cleanup();
  show({ accessibilityLabel: "Choose GPT-5 for this reply" });
  expect(trigger("Choose GPT-5 for this reply")).toBeDefined();
});

test("model selector defaults to the first enabled option, respects initial and controlled values", () => {
  show({ options: [options[2], options[1]] });
  expect(trigger("Model: GPT-5 mini")).toBeDefined();
  cleanup();
  show({ defaultValue: "gpt-5-mini" });
  expect(trigger("Model: GPT-5 mini")).toBeDefined();
  cleanup();
  const changes = mock();
  show({ value: "removed", placeholder: "Choose model", onValueChange: changes, defaultOpen: true });
  expect(trigger("Choose model")).toBeDefined();
  expect(screen.queryByRole("menuitemradio", { checked: true })).toBeNull();
  fireEvent.click(row("GPT-5"));
  expect(changes.mock.calls).toEqual([["gpt-5"]]);
  expect(trigger("Choose model")).toBeDefined();
});

test("model selector draws group headings where the group changes", () => {
  const grouped = [...options, { value: "other", label: "Other" }, { value: "fast", label: "Fast", group: "OpenAI" }];
  expect(itemsOf(grouped).map(item => item.sectionBefore)).toEqual(["OpenAI", undefined, "Anthropic", undefined, "OpenAI"]);
  show({ label: "Effort", labeled: true, defaultOpen: true, options: [{ value: "medium", label: "Medium", group: "Settings" }] });
  expect(screen.getByText("Settings")).toBeDefined();
  expect(trigger("Effort: Medium").textContent).toBe("Effort: Medium");
});

test("a disabled model is inert and a disabled selector never opens", () => {
  const changes = mock();
  show({ defaultOpen: true, onValueChange: changes });
  fireEvent.click(row("Claude Haiku"));
  expect(changes).not.toHaveBeenCalled();
  expect(screen.getByRole("menu")).toBeDefined();
  cleanup();
  show({ disabled: true, open: true, onOpenChange: changes });
  fireEvent.click(trigger("Model: GPT-5"));
  expect(changes).not.toHaveBeenCalled();
  expect(screen.queryByRole("menu")).toBeNull();
});

test("model selector reports open changes in both modes", () => {
  const changes = mock();
  show({ defaultOpen: true, onOpenChange: changes });
  fireEvent.click(trigger("Model: GPT-5"));
  fireEvent.click(trigger("Model: GPT-5"));
  expect(changes.mock.calls).toEqual([[false], [true]]);
  cleanup();
  show({ open: false, onOpenChange: changes });
  fireEvent.click(trigger("Model: GPT-5"));
  expect(changes.mock.calls).toEqual([[false], [true], [true]]);
  expect(screen.queryByRole("menu")).toBeNull();
});

test("end requests trailing alignment from the platform menu", () => {
  const dropdown = mock(() => <></>);
  const Selector = createModelSelector(dropdown);
  render(<Selector options={options} end />);
  expect(dropdown).toHaveBeenCalledWith(expect.objectContaining({ alignEnd: true }), undefined);
});

test("a read-only open specimen preserves the menu's nonblocking hosted overlay", () => {
  const dropdown = mock(() => <></>);
  const Selector = createModelSelector(dropdown);
  render(<Selector options={options} open />);
  expect(dropdown).toHaveBeenCalledWith(expect.objectContaining({ open: true, onOpenChange: undefined }), undefined);
});
