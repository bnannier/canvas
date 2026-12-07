import { expect, test } from "bun:test";
import { applyKey, applyTyped, caretLine, editorLabel, editorSpans, gutterDigits, HIGHLIGHT_LIMIT, lineCount } from "../src/molecules/code-editor/code-editor.logic";

test("indent to a tab stop, and indent or outdent each selected line", () => {
  for (const step of [2, 4]) for (const col of [0, 1, 2]) {
    const edit = applyKey({ value: "x".repeat(col), start: col, end: col }, { key: "Tab" }, step)!;
    expect(edit.value).toBe("x".repeat(col) + " ".repeat(step - col % step));
    expect(edit.start).toBe(edit.value.length);
  }
  const edit = { value: "a\nb\nc", start: 0, end: 5 };
  const deeper = applyKey(edit, { key: "Tab" }, 2)!;
  expect(deeper).toEqual({ value: "  a\n  b\n  c", start: 2, end: 11 });
  expect(applyKey(deeper, { key: "Tab", shiftKey: true }, 2)).toEqual(edit);
  expect(applyKey({ value: " a", start: 1, end: 1 }, { key: "Tab", shiftKey: true }, 2)?.value).toBe("a");
  expect(applyKey(edit, { key: "Tab", shiftKey: true }, 2)).toEqual(edit);
});

test("Enter preserves nesting and places a matching closer on a separate line", () => {
  for (const [open, close] of [["{", "}"], ["[", "]"], ["(", ")"]]) {
    expect(applyKey({ value: "  " + open + close, start: 3, end: 3 }, { key: "Enter" }, 2))
      .toEqual({ value: "  " + open + "\n    \n  " + close, start: 8, end: 8 });
  }
  expect(applyKey({ value: "  a+b", start: 3, end: 4 }, { key: "Enter" }, 2)?.value).toBe("  a\n  b");
});

test("composition, shortcuts and unowned keys stay in the platform input", () => {
  for (const key of [{ key: "b" }, { key: "Escape" }, { key: "Tab", isComposing: true }, { key: "Enter", keyCode: 229 }, { key: "Tab", ctrlKey: true }])
    expect(applyKey({ value: "", start: 0, end: 0 }, key, 2)).toBeNull();
});

test("native typed rules rewrite only a single inserted tab or newline at the caret", () => {
  expect(applyTyped("a", "a\t", 1, 4)?.value).toBe("a   ");
  expect(applyTyped("{}", "{\n}", 1, 2)?.value).toBe("{\n  \n}");
  for (const next of ["a\n\tb", "", "\n", "b\t"]) expect(applyTyped("a", next, 1, 2)).toBeNull();
});

test("line numbers, names and highlight fallback", () => {
  expect([1,9,10,99,100,1000].map(gutterDigits)).toEqual([2,2,2,2,3,4]);
  expect(["", "hello", "hello\n"].map(lineCount)).toEqual([1,1,2]);
  expect([0,2,4].map(index => caretLine("one\ntwo", index))).toEqual([0,0,1]);
  expect([editorLabel(), editorLabel(undefined,"file"), editorLabel("Code sample","file")]).toEqual(["Code","file","Code sample"]);
  for (const [text, language] of [["const x\nreturn", "unknown"], ["const x\n" + " ".repeat(HIGHLIGHT_LIMIT), "ts"]])
    expect(editorSpans(text,language)).toEqual(text.split("\n").map(text => [{ text, kind: "text" }]));
});
