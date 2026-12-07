import { afterEach, expect, jest, mock, test } from "bun:test";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { CodeEditor, type CodeEditorProps } from "../src/molecules/code-editor/code-editor";
import { ThemeProvider } from "../src/style/theme";
import { colorsFor } from "../src/style/tokens";

afterEach(cleanup);
const editor = (p: CodeEditorProps) => <ThemeProvider solid><CodeEditor {...p} /></ThemeProvider>;
const field = () => screen.getByRole("textbox") as HTMLTextAreaElement;

test("code editor indents with Tab and leaves with Escape then Tab", () => {
  const update = mock();
  render(editor({ onChangeText: update }));
  expect(fireEvent.keyDown(field(), { key: "Tab" })).toBe(false);
  expect(update).toHaveBeenCalledWith("  ");
  fireEvent.keyDown(field(), { key: "Escape" });
  fireEvent.keyDown(field(), { key: "Shift" });
  expect(fireEvent.keyDown(field(), { key: "Tab", shiftKey: true })).toBe(true);
  fireEvent.keyDown(field(), { key: "Escape" });
  fireEvent.keyDown(field(), { key: "x" });
  expect(fireEvent.keyDown(field(), { key: "Tab" })).toBe(false);
  expect(fireEvent.keyDown(field(), { key: "Tab", isComposing: true })).toBe(true);
});

test("code editor reports edits in both ownership modes and copies current text", () => {
  const onCopy = mock(), onChangeText = mock();
  const first = render(editor({ defaultValue: "a", copy: true, onCopy, onChangeText }));
  fireEvent.change(field(), { target: { value: "b" } });
  expect(field().value).toBe("b");
  expect(onChangeText).toHaveBeenCalledWith("b");
  fireEvent.click(screen.getByRole("button", { name: "Copy code" }));
  expect(onCopy.mock.calls[0]![0]).toBe("b");
  expect(screen.getByRole("button", { name: "Copied" })).toBeTruthy();
  first.unmount();
  render(editor({ value: "old", copy: true, copyValue: "alternative", onCopy, onChangeText }));
  fireEvent.change(field(), { target: { value: "new" } });
  expect(field().value).toBe("old");
  expect(onChangeText).toHaveBeenCalledWith("new");
  fireEvent.click(screen.getByRole("button", { name: "Copy code" }));
  expect(onCopy.mock.calls[1]![0]).toBe("alternative");
});

test("field has one accessible name and an associated description", () => {
  const { rerender } = render(editor({ description: "Edit carefully." }));
  expect(screen.getByRole("textbox", { name: "Code" })).toBeTruthy();
  const hint = () => document.getElementById(field().getAttribute("aria-describedby")!)?.textContent;
  expect(hint()).toBe("Edit carefully. Press Escape, then Tab, to leave the editor.");
  rerender(editor({ filename: "a.ts", readOnly: true, description: "Locked." }));
  expect(screen.getByRole("textbox", { name: "a.ts" })).toBeTruthy();
  expect(hint()).toBe("Locked.");
  expect(fireEvent.keyDown(field(), { key: "Tab" })).toBe(true);
  rerender(editor({ accessibilityLabel: "Edit code", filename: "a.ts", readOnly: true }));
  expect(screen.getByRole("textbox", { name: "Edit code" })).toBeTruthy();
  expect(field().hasAttribute("aria-describedby")).toBe(false);
});

test("line numbers and token text stay outside the accessible field", () => {
  const { rerender } = render(editor({ defaultValue: "hello\nworld\n", numbered: true }));
  for (const text of ["1","2","3","hello","world"]) expect(screen.getByText(text).closest('[aria-hidden="true"]')).toBeTruthy();
  rerender(editor({ numbered: false }));
  expect(screen.queryByText("1")).toBeNull();
  expect(screen.queryByTestId("glass-material")).toBeNull();
});

test("headerless hides filename and copy; disabled removes both tab stops; flush has no frame", () => {
  const { rerender } = render(editor({ filename: "draft", copy: true, disabled: true }));
  expect(screen.getByText("draft")).toBeTruthy();
  expect(field().tabIndex).toBe(-1);
  expect(screen.getByRole("button").getAttribute("aria-disabled")).toBe("true");
  rerender(<ThemeProvider glass><CodeEditor testID="editor" headerless filename="draft" copy flush /></ThemeProvider>);
  expect(screen.queryByText("draft")).toBeNull();
  expect(screen.queryByRole("button")).toBeNull();
  expect(screen.queryByTestId("glass-material")).toBeNull();
  expect(screen.getByTestId("editor").style.borderRadius).toBe("");
});

test("the flush editor marks its visible frame on focus and clears it on blur", () => {
  const onFocus = mock(), onBlur = mock();
  render(<ThemeProvider light mint glass><CodeEditor flush testID="editor" defaultValue="hello" maxRows={3}
    onFocus={onFocus} onBlur={onBlur} /></ThemeProvider>);
  const root = screen.getByTestId("editor");
  const ring = colorsFor("mint", "light").ring;
  const strokes = () => [...root.querySelectorAll<HTMLElement>("*")].filter(node => node.style.borderColor === ring);
  expect(strokes()).toHaveLength(0);
  act(() => field().focus());
  expect(onFocus).toHaveBeenCalledTimes(1);
  expect(strokes()).toHaveLength(1);
  const [stroke] = strokes();
  expect(stroke!.parentElement).toBe(root);
  expect(stroke!.getAttribute("aria-hidden")).toBe("true");
  expect(getComputedStyle(stroke!).position).toBe("absolute");
  expect(getComputedStyle(stroke!).pointerEvents).toBe("none");
  expect(stroke!.style.borderWidth).toBe("1px");
  act(() => field().blur());
  expect(onBlur).toHaveBeenCalledTimes(1);
  expect(strokes()).toHaveLength(0);
});

test("copy feedback returns to its idle label after two seconds", () => {
  jest.useFakeTimers();
  try {
    render(editor({ copy: true, onCopy: () => {}, defaultValue: "ready" }));
    fireEvent.click(screen.getByRole("button", { name: "Copy code" }));
    act(() => jest.advanceTimersByTime(1999));
    expect(screen.getByRole("button", { name: "Copied" })).toBeTruthy();
    act(() => jest.advanceTimersByTime(1));
    expect(screen.getByRole("button", { name: "Copy code" })).toBeTruthy();
  } finally {
    jest.useRealTimers();
  }
});

test("a three-digit gutter cannot wrap a number onto another code row", () => {
  render(editor({ defaultValue: "x\n".repeat(199) + "x", numbered: true, maxRows: 8 }));
  expect(getComputedStyle(screen.getByText("200")).whiteSpace).toBe("nowrap");
});
