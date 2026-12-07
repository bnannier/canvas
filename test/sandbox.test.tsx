import { afterEach, expect, it, jest, mock, spyOn } from "bun:test";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { useEffect, type ReactNode } from "react";
import { Linking, Text } from "react-native";
import { ThemeProvider } from "../src/style/theme.tsx";
import { createSandbox } from "../src/organisms/sandbox/sandbox.shared.tsx";
import { webSkin } from "../src/organisms/sandbox/sandbox.styles.ts";
import { Button } from "../src/atoms/button/button.tsx";
import { Tabs } from "../src/organisms/tabs/tabs.tsx";
import { type WebPreviewProps } from "../src/organisms/web-preview/web-preview.tsx";
import { CodeEditor } from "../src/molecules/code-editor/code-editor.tsx";
import { Sandbox } from "../src/organisms/sandbox/sandbox.tsx";

afterEach(() => { cleanup(); jest.useRealTimers(); });

const files = [{ name: "index.html", code: "<p>Start</p>" }, { name: "app.js", code: "log()" }];
const show = (ui: ReactNode) => <ThemeProvider solid light>{ui}</ThemeProvider>;
const advance = (ms: number) => act(() => { jest.advanceTimersByTime(ms); });
it("sandbox rebuilds its document after the delay and at once on Run again", () => {
  jest.useFakeTimers();
  const onRun = mock();
  const mounted = mock();
  function Preview(p: WebPreviewProps) {
    useEffect(() => { mounted(); }, []);
    return <output>{p.html}</output>;
  }
  const Run = createSandbox(webSkin, { Button, Tabs, CodeEditor, WebPreview: Preview });
  const v = render(show(<Run delay={100} defaultFiles={files} onRun={onRun} />));
  expect(onRun).toHaveBeenCalledTimes(1);
  const input = v.getByRole("textbox", { name: "index.html" });
  fireEvent.change(input, { target: { value: "one" } });
  advance(99);
  fireEvent.change(input, { target: { value: "two" } });
  advance(99);
  expect(onRun).toHaveBeenCalledTimes(1);
  advance(1);
  expect(onRun.mock.calls[1]).toEqual(["two<script>log()</script>"]);
  expect(mounted).toHaveBeenCalledTimes(2);
  fireEvent.click(v.getByRole("button", { name: "Run again" }));
  expect(mounted).toHaveBeenCalledTimes(3);
  expect(onRun.mock.calls[2]).toEqual(onRun.mock.calls[1]);
  fireEvent.change(input, { target: { value: "three" } });
  fireEvent.click(v.getByRole("button", { name: "Run again" }));
  advance(101);
  expect(onRun).toHaveBeenCalledTimes(4);
  fireEvent.change(input, { target: { value: "unmounted" } });
  v.unmount();
  advance(101);
  expect(onRun).toHaveBeenCalledTimes(4);
});

it("sandbox reports every file after an edit and only accepts the parent's controlled files", () => {
  jest.useFakeTimers();
  const change = mock(), onRun = mock(), onValueChange = mock();
  const p = { onFilesChange: change, onRun, onValueChange, value: 0 };
  const v = render(show(<Sandbox {...p} files={files} />));
  const input = v.getByRole("textbox") as HTMLTextAreaElement;
  fireEvent.change(input, { target: { value: "new" } });
  expect(change.mock.calls[0]).toEqual([[{ name: "index.html", code: "new" }, files[1]]]);
  expect(input.value).toBe(files[0]!.code);
  fireEvent.click(v.getByRole("tab", { name: "app.js" }));
  expect(onValueChange).toHaveBeenCalledWith(1);
  expect(input.getAttribute("aria-label")).toBe("index.html");
  v.rerender(show(<Sandbox {...p} files={change.mock.calls[0]![0]} />));
  expect(input.value).toBe("new");
  advance(500);
  expect(onRun).toHaveBeenLastCalledWith("new<script>log()</script>");
  v.rerender(show(<Sandbox {...p} files={files} />));
  advance(500);
  expect(onRun.mock.calls[2]).toEqual(onRun.mock.calls[0]);
});

it("sandbox switches files without rerunning and a single file omits file tabs", () => {
  jest.useFakeTimers();
  const onRun = mock();
  const v = render(show(<Sandbox stacked defaultFiles={files} onRun={onRun} />));
  fireEvent.click(v.getByRole("tab", { name: "app.js" }));
  const field = v.getByRole("textbox", { name: "app.js" });
  expect((field as HTMLTextAreaElement).value).toBe(files[1]!.code);
  advance(800);
  expect(onRun).toHaveBeenCalledTimes(1);
  v.rerender(show(<Sandbox key="single" stacked defaultFiles={files.slice(0, 1)} readOnly />));
  expect(v.queryByRole("tab")).toBeNull();
  expect((v.getByRole("textbox") as HTMLTextAreaElement).readOnly).toBe(true);
});

it("sandbox arranges by its own width and keeps both panes mounted and the console state across runs", () => {
  const v = render(show(<Sandbox defaultFiles={files} testID="box" console accessibilityLabel="Lesson" previewLabel="Result" />));
  const root = v.getByTestId("box") as HTMLElement & { __reactLayoutHandler: (event: unknown) => void };
  const resize = (width: number) => act(() => root.__reactLayoutHandler({ nativeEvent: { layout: { x: 0, y: 0, width, height: 300 } } }));
  resize(641);
  expect(v.queryByRole("tab", { name: "Code" })).toBeNull();
  const input = v.getByRole("textbox");
  const result = v.getByRole("group", { name: "Result" });
  resize(640);
  expect(v.queryByRole("group", { name: "Result" })).toBeNull();
  expect(root.contains(result)).toBe(true);
  fireEvent.click(v.getByRole("tab", { name: "Result" }));
  expect(v.queryByRole("textbox")).toBeNull();
  expect(root.contains(input)).toBe(true);
  fireEvent.click(v.getByRole("button", { name: "Console, 0 lines" }));
  fireEvent.click(v.getByRole("button", { name: "Run again" }));
  expect(v.getByRole("button", { name: "Console, 0 lines" }).getAttribute("aria-expanded")).toBe("false");
  resize(641);
  expect(v.getByRole("textbox")).toBe(input);
  v.rerender(show(<Sandbox stacked defaultFiles={files} testID="box" />));
  resize(240);
  expect(v.queryByRole("tab", { name: "Code" })).toBeNull();
  v.rerender(show(<Sandbox tabbed defaultFiles={files} testID="box" />));
  resize(1200);
  expect(v.getByRole("tab", { name: "Code" })).toBeTruthy();
});

it("sandbox shows the HTML-only notice, opens a published URL and supports a custom page surface", () => {
  const v = render(show(<Sandbox stacked defaultFiles={files} />));
  expect(v.getByText("Preview unavailable")).toBeTruthy();
  expect(v.queryByRole("button", { name: "Open in browser" })).toBeNull();
  const field = v.getByRole("textbox") as HTMLTextAreaElement;
  fireEvent.change(field, { target: { value: "edited" } });
  expect(field.value).toBe("edited");
  const external = spyOn(Linking, "openURL").mockResolvedValue(undefined);
  try {
    v.rerender(show(<Sandbox stacked url="https://example.com" defaultFiles={files} />));
    fireEvent.click(v.getByRole("button", { name: "Open in browser" }));
    expect(external).toHaveBeenCalledWith("https://example.com");
  } finally { external.mockRestore(); }
  v.rerender(show(<Sandbox stacked defaultFiles={files}><Text>App page</Text></Sandbox>));
  expect(v.getByText("App page")).toBeTruthy();
  expect(v.queryByText("Preview unavailable")).toBeNull();
});

it("sandbox keeps one in-page frame and flush children across web surface preferences", () => {
  const files = [{ name: "lesson.html", code: "Lesson" }];
  for (const glass of [false, true]) {
    const v = render(<ThemeProvider glass={glass} solid={!glass}><Sandbox stacked defaultFiles={files} testID="frame"><Text>Page</Text></Sandbox></ThemeProvider>);
    const root = v.getByTestId("frame");
    expect(root.children).toHaveLength(1);
    // The web material resolver preserves the complete in-page design in either preference.
    expect(root.querySelector('[style*="backdrop-filter"]')).toBeNull();
    expect(root.firstElementChild?.getAttribute("style")).toContain("border-radius");
    expect(v.getByRole("textbox", { name: "lesson.html" })).toBeTruthy();
    v.unmount();
  }
});
