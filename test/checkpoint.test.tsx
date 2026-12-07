import { afterEach, expect, it, mock, spyOn } from "bun:test";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { Checkpoint, type CheckpointProps } from "../src/molecules/checkpoint/checkpoint.tsx";
import { Checkpoint as CheckpointIOS } from "../src/molecules/checkpoint/checkpoint.ios.tsx";
import { Checkpoint as CheckpointAndroid } from "../src/molecules/checkpoint/checkpoint.android.tsx";
import { Button as ButtonIOS } from "../src/atoms/button/button.ios.tsx";
import { Button as ButtonAndroid } from "../src/atoms/button/button.android.tsx";
import { ThemeProvider } from "../src/style/theme.tsx";
import { resetDevWarnings } from "../src/style/dev-warn.ts";

afterEach(cleanup);
const title = "Button renamed";
const mark = (props: Partial<CheckpointProps> = {}, glass = false) => (
  <ThemeProvider light glass={glass} solid={!glass}><Checkpoint title={title} testID="mark" {...props} /></ThemeProvider>
);

it("restore reports intent once and hands focus to the title when its button leaves", () => {
  const onRestore = mock(() => {});
  const ui = render(mark({ onRestore }));
  const restore = ui.getByRole("button", { name: "Restore, Button renamed" });
  act(() => restore.focus());
  fireEvent.click(restore);
  expect(onRestore.mock.calls).toEqual([[]]);
  ui.rerender(mark());
  expect(ui.queryByRole("button")).toBeNull();
  const label = ui.getByLabelText(title);
  expect(document.activeElement).toBe(label);
  expect(label.tabIndex).toBe(-1);
});

it("retains focus in a field the application focused during restore", () => {
  const input = document.createElement("input");
  document.body.append(input);
  try {
    const ui = render(mark({ onRestore: () => input.focus() }));
    const restore = ui.getByRole("button");
    act(() => restore.focus());
    fireEvent.click(restore);
    ui.rerender(mark());
    expect(document.activeElement).toBe(input);
  } finally { input.remove(); }
});

it("renders one accessible title and decorative rules and glyph under both surface modes", () => {
  const ui = render(mark({ icon: "history" }));
  const root = ui.getByTestId("mark");
  expect(ui.queryByRole("separator")).toBeNull();
  expect(ui.queryByRole("button")).toBeNull();
  expect(ui.getAllByLabelText(title)).toHaveLength(1);
  expect(ui.getByText(title).closest('[aria-hidden="true"]')).toBeNull();
  expect(ui.getByLabelText(title).firstElementChild?.getAttribute("aria-hidden") === "true").toBeTruthy();
  const solid = root.innerHTML;
  ui.rerender(mark({ icon: "history" }, true));
  expect(ui.getByTestId("mark").innerHTML).toBe(solid);
});

it("uses the translated action word in the button and its name and blocks disabled presses", () => {
  const onRestore = mock(() => {});
  const ui = render(mark({ restoreLabel: "Restaurar", onRestore, disabled: true }));
  const button = ui.getByRole("button", { name: "Restaurar, Button renamed" });
  expect(button.textContent).toBe("Restaurar");
  expect(button.getAttribute("aria-disabled")).toBe("true");
  fireEvent.click(button);
  expect(onRestore).not.toHaveBeenCalled();
});

it("warns for a missing title and for disabled without an action", () => {
  resetDevWarnings();
  const warn = spyOn(console, "warn").mockImplementation(() => {});
  try {
    render(mark({ title: " ", disabled: true }));
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("disabled requires an onRestore"));
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("give the checkpoint a title"));
  } finally { warn.mockRestore(); }
});

for (const [platform, Entry, Button] of [
  ["iOS", CheckpointIOS, ButtonIOS], ["Android", CheckpointAndroid, ButtonAndroid],
] as const) {
  it("uses the " + platform + " button", () => {
    const ui = render(<ThemeProvider light solid><Entry title={title} onRestore={() => {}} />
      <Button ghost small accessibilityLabel="Reference">Restore</Button></ThemeProvider>);
    const [restore, reference] = ui.getAllByRole("button");
    expect(restore!.innerHTML).toBe(reference!.innerHTML);
    expect(restore!.getAttribute("style")).toBe(reference!.getAttribute("style"));
  });
}
