import { afterEach, expect, it, mock, spyOn } from "bun:test";
import { cleanup, render, fireEvent, screen, waitFor } from "@testing-library/react";
import { VoiceSelector, type VoiceSelectorProps } from "../src/organisms/voice-selector/voice-selector.tsx";
import { ThemeProvider } from "../src/style/theme.tsx";

afterEach(cleanup);
const voices = [
  { value: "a", label: "Alloy", gender: "Neutral", accent: "American" },
  { value: "f", label: "Fable", accent: "British", keywords: ["storyteller"] },
];
const component = (props: Partial<VoiceSelectorProps>) => <ThemeProvider><VoiceSelector defaultOpen voices={voices} {...props} /></ThemeProvider>;
const button = (name: string) => screen.getByRole("button", { name });
it("typing filters by attributes and keywords, Enter picks the highlighted voice and closes", () => {
  const onValueChange = mock();
  render(component({ onValueChange }));
  const input = screen.getByRole("textbox");
  for (const query of ["BRIT", " storyteller "]) {
    fireEvent.change(input, { target: { value: query } });
    expect(screen.getAllByRole("option").length).toBe(1);
    expect(screen.getByRole("option").textContent).toContain("Fable");
  }
  fireEvent.keyDown(input, { key: "Enter" });
  expect(onValueChange.mock.calls).toEqual([["f"]]);
  expect(button("Voice, Fable").getAttribute("aria-expanded")).toBe("false");
});
it("a preview button asks to play or stop and never picks its row", () => {
  const onPreview = mock(), onValueChange = mock();
  const view = render(component({ onPreview, onValueChange }));
  fireEvent.click(button("Play Fable"));
  view.rerender(component({ onPreview, onValueChange, previewing: "f" }));
  fireEvent.click(button("Pause Fable"));
  expect(onPreview.mock.calls).toEqual([["f"], [null]]);
  expect(onValueChange).not.toHaveBeenCalled();
  expect(screen.getByRole("dialog")).toBeDefined();
});
it("closing while a sample plays asks to stop it once", () => {
  const onPreview = mock();
  const view = render(component({ open: true, previewing: "a", onPreview }));
  view.rerender(component({ open: false, previewing: "a", onPreview }));
  view.rerender(component({ open: false, previewing: "f", onPreview }));
  expect(onPreview.mock.calls).toEqual([[null]]);
});
it("a pending preview is busy and ignores presses", () => {
  const onPreview = mock();
  render(component({ previewing: "f", previewPending: true, onPreview }));
  const pending = button("Pause Fable");
  expect(pending.getAttribute("aria-busy")).toBe("true");
  fireEvent.click(pending);
  expect(onPreview).not.toHaveBeenCalled();
});
it("picking the chosen voice closes without reporting", () => {
  const onValueChange = mock();
  render(component({ defaultValue: "a", onValueChange }));
  const trigger = button("Voice, Alloy");
  expect(trigger.getAttribute("aria-expanded")).toBe("true");
  expect(trigger.getAttribute("aria-haspopup")).toBe("dialog");
  const row = screen.getByRole("option", { name: /Alloy/ });
  expect(row.getAttribute("aria-checked")).toBe("true");
  fireEvent.click(row);
  expect(onValueChange).not.toHaveBeenCalled();
  expect(trigger.getAttribute("aria-expanded")).toBe("false");
});
it("a missing value is retained as options change, with a valid highlight", () => {
  const onValueChange = mock();
  const view = render(component({ value: "new", onValueChange }));
  expect(button("Voice, Select a voice")).toBeDefined();
  fireEvent.keyDown(screen.getByRole("textbox"), { key: "ArrowDown" });
  view.rerender(component({ value: "new", voices: [{ value: "new", label: "New" }], onValueChange }));
  expect(button("Voice, New")).toBeDefined();
  expect(screen.getByRole("option").getAttribute("aria-selected")).toBe("true");
  expect(onValueChange).not.toHaveBeenCalled();
  expect(screen.queryByRole("button", { name: /^Play / })).toBeNull();
});
for (const coarse of [false, true]) {
  it(`focuses ${coarse ? "the panel on a coarse pointer" : "the search on a fine pointer"}`, async () => {
    const match = window.matchMedia.bind(window);
    const media = spyOn(window, "matchMedia").mockImplementation(query => query === "(pointer: coarse)"
      ? { ...match(query), matches: coarse, addEventListener() {}, removeEventListener() {} } as MediaQueryList : match(query));
    try {
      render(component({}));
      const target = screen.getByRole(coarse ? "dialog" : "textbox");
      await waitFor(() => expect(document.activeElement === target).toBe(true));
    } finally { media.mockRestore(); }
  });
}
it("disabled keeps the list closed", () => {
  render(component({ disabled: true }));
  fireEvent.click(button("Voice, Select a voice"));
  expect(screen.queryByRole("dialog")).toBeNull();
});
