import { afterEach, expect, test } from "bun:test";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Textarea } from "../src/atoms/textarea/textarea";
import { grownHeight, sizerText } from "../src/atoms/textarea/textarea.logic";
import { ThemeProvider } from "../src/style/theme";

afterEach(cleanup);

test("a field with maxRows is as tall as its text between rows and maxRows", () => {
  for (const [props, floor, ceiling] of [[{ composer: true, small: true }, 32, 164], [{ composer: true }, 32, 152], [{ terminal: true }, 20, 140]] as const) {
    const { unmount } = render(<ThemeProvider light><Textarea {...props} embedded rows={1} maxRows={7} value={"draft\n"} /></ThemeProvider>);
    const editor = screen.getByRole("textbox");
    const mirror = screen.getByText(sizerText("draft\n"), { normalizer: text => text });
    expect(mirror.getAttribute("aria-hidden")).toBe("true");
    const layout = (mirror as HTMLElement & { __reactLayoutHandler(event: unknown): void }).__reactLayoutHandler;
    for (const [height, expected] of [[63.5, 64], [400, ceiling], [10, floor]]) {
      act(() => layout({ nativeEvent: { layout: { width: 320, height, x: 0, y: 0 } } }));
      expect(editor.style.height).toBe(expected + "px");
    }
    unmount();
  }
});

test("an uncontrolled mirror follows edits and is absent without maxRows", () => {
  const { rerender } = render(<ThemeProvider light><Textarea rows={1} maxRows={4} defaultValue="one" /></ThemeProvider>);
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "two" } });
  expect(screen.getByText(sizerText("two")).getAttribute("aria-hidden")).toBe("true");
  rerender(<ThemeProvider light><Textarea rows={1} defaultValue="one" /></ThemeProvider>);
  expect(screen.queryByText(sizerText("two"))).toBeNull();
  expect(screen.getByRole("textbox").style.height).toBe("");
  expect(grownHeight(2.5, 1, 7)).toBe(3);
});
