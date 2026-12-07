import { afterEach, expect, it, mock, spyOn } from "bun:test";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { ThemeProvider } from "../src/style/theme.tsx";
import { resetDevWarnings } from "../src/style/dev-warn.ts";
import { Suggestion, Suggestions, type SuggestionsProps } from "../src/molecules/suggestions/suggestions.tsx";

afterEach(cleanup);

const row = (props: SuggestionsProps = {}, secondDisabled = false, glass = false) => (
  <ThemeProvider light glass={glass} solid={!glass}>
    <Suggestions {...props}>
      <Suggestion icon="search">Find issues</Suggestion>
      <Suggestion disabled={secondDisabled} accessibilityLabel="Send a draft">Draft a reply</Suggestion>
    </Suggestions>
  </ThemeProvider>
);

it("suggestions sends a chip's own text and nothing while disabled", () => {
  const onSelect = mock<NonNullable<SuggestionsProps["onSelect"]>>(() => {});
  const ui = render(row({ onSelect }));
  for (const button of ui.getAllByRole("button")) fireEvent.click(button);
  expect(onSelect.mock.calls.map(([text]) => text)).toEqual(["Find issues", "Draft a reply"]);
  expect(onSelect.mock.calls.every(([, event]) => event.nativeEvent != null)).toBe(true);
  ui.rerender(row({ onSelect, disabled: true }));
  for (const button of ui.getAllByRole("button")) {
    expect(button.getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(button);
  }
  ui.rerender(row({ onSelect }, true));
  fireEvent.click(ui.getByRole("button", { name: "Send a draft" }));
  expect(onSelect).toHaveBeenCalledTimes(2);
  fireEvent.click(ui.getByRole("button", { name: "Find issues" }));
  expect(onSelect).toHaveBeenCalledTimes(3);
});

it("suggestions is a named list of action buttons", () => {
  const ui = render(row());
  const list = ui.getByRole("list", { name: "Suggested prompts" });
  expect(list.tabIndex).toBe(-1);
  expect(ui.getAllByRole("listitem")).toHaveLength(2);
  for (const button of ui.getAllByRole("button")) {
    expect(button.closest("li,[role=listitem]")).toBeTruthy();
    expect(button.hasAttribute("aria-pressed")).toBe(false);
    expect(button.hasAttribute("aria-selected")).toBe(false);
  }
  ui.rerender(row({ label: "Follow-ups" }));
  expect(ui.getByRole("list", { name: "Follow-ups" })).toBeTruthy();
});

it("an empty suggestions row renders nothing", () => {
  const ui = render(<ThemeProvider><Suggestions testID="row">{false}</Suggestions></ThemeProvider>);
  expect(ui.queryByTestId("row")).toBeNull();
  expect(ui.queryByRole("list")).toBeNull();
});

it("counts each prompt in a fragment and skips an empty fragment", () => {
  const ui = render(<ThemeProvider><Suggestions><><Suggestion>A</Suggestion><Suggestion>B</Suggestion></></Suggestions></ThemeProvider>);
  expect(ui.getAllByRole("listitem")).toHaveLength(2);
  ui.rerender(<ThemeProvider><Suggestions><></></Suggestions></ThemeProvider>);
  expect(ui.queryByRole("list")).toBeNull();
});

it("wraps renders no scroller and end packs the row", () => {
  const ui = render(row({ wraps: true, end: true }));
  const list = ui.getByRole("list");
  expect(list.style.flexWrap).toBe("wrap");
  expect(list.style.justifyContent).toBe("flex-end");
  expect(list.hasAttribute("tabindex")).toBe(false);
  expect(list.children.length).toBe(2);
});

it("a suggestion outside a row warns once and sends nothing", () => {
  resetDevWarnings();
  const warn = spyOn(console, "warn").mockImplementation(() => {});
  try {
    const ui = render(<ThemeProvider><Suggestion>First</Suggestion><Suggestion>Second</Suggestion></ThemeProvider>);
    expect(ui.queryByRole("button")).toBeNull();
    expect(warn.mock.calls.filter(([message]) => String(message).includes("<Suggestion />"))).toHaveLength(1);
  } finally { warn.mockRestore(); }
});

it("suggestions keeps the solid chip tree under a glass request", () => {
  const ui = render(row({ plain: true }));
  const solid = ui.getByRole("list").innerHTML;
  ui.rerender(row({ plain: true }, false, true));
  expect(ui.getByRole("list").innerHTML).toBe(solid);
});
