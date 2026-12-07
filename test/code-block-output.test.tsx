import { afterEach, beforeEach, expect, spyOn, test } from "bun:test";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { CodeBlock } from "../src/molecules/code-block/code-block.tsx";
import { OUTPUT_LINES } from "../src/style/output-lines.ts";
import { ThemeProvider } from "../src/style/theme.tsx";

const LOG = Array.from({ length: 18 }, (_, i) => `output line ${i + 1}`).join("\n");

function output(code: string, follows: boolean) {
  return <ThemeProvider solid><CodeBlock testID="output" code={code} compact wrap maxLines={5} follows={follows} /></ThemeProvider>;
}

function verticalViewports(root: HTMLElement): HTMLElement[] {
  return [...root.querySelectorAll("div")].filter(node => getComputedStyle(node).overflowY === "auto");
}

function layout(node: Element, height: number) {
  const handler = (node as HTMLElement & { __reactLayoutHandler?: (event: unknown) => void }).__reactLayoutHandler;
  if (!handler) throw new Error("CodeBlock scroll host has no layout handler");
  act(() => handler({ nativeEvent: { layout: { x: 0, y: 0, width: 500, height } }, timeStamp: 1 }));
}

let frames: Map<number, FrameRequestCallback>;
let requestFrame: ReturnType<typeof spyOn>;
let cancelFrame: ReturnType<typeof spyOn>;

beforeEach(() => {
  let nextFrame = 0;
  frames = new Map();
  requestFrame = spyOn(globalThis, "requestAnimationFrame").mockImplementation((callback) => {
    const id = ++nextFrame;
    frames.set(id, callback);
    return id;
  });
  cancelFrame = spyOn(globalThis, "cancelAnimationFrame").mockImplementation((id) => { frames.delete(id); });
});

afterEach(() => {
  cleanup();
  requestFrame.mockRestore();
  cancelFrame.mockRestore();
});

function flushFrame() {
  act(() => {
    const ready = [...frames.values()];
    frames.clear();
    ready.forEach(callback => callback(0));
  });
}

function measureViewport(viewport: HTMLElement, height: number, content: number) {
  Object.defineProperty(viewport, "offsetHeight", { configurable: true, value: height });
  Object.defineProperty(viewport, "scrollHeight", { configurable: true, value: content });
  layout(viewport, height);
  layout(viewport.firstElementChild!, content);
}

test.each([
  ["default", {}, 5 * 22.75 + 24],
  ["compact", { compact: true }, 5 * 19.5 + 20],
  ["playground", { playground: true }, 5 * 22.1 + 32],
  ["snippet", { snippet: true }, 5 * 22.1 + 32],
  ["guide", { guide: true }, 5 * 19.8 + 24],
] as const)("maxLines caps the %s viewport at five lines plus both insets", (_density, props, cap) => {
  render(<ThemeProvider solid><CodeBlock {...props} testID="output" code={LOG} maxLines={5} /></ThemeProvider>);
  const viewports = verticalViewports(screen.getByTestId("output"));
  expect(viewports).toHaveLength(1);
  expect(getComputedStyle(viewports[0]!).maxHeight).toBe(`${cap}px`);
});

test("keeps an uncapped block out of vertical scrolling", () => {
  render(<ThemeProvider solid><CodeBlock testID="output" code={LOG} /></ThemeProvider>);
  expect(verticalViewports(screen.getByTestId("output"))).toEqual([]);
});

test("the shared twelve-line cap fits compact output within 254 px", () => {
  render(<ThemeProvider solid><CodeBlock testID="output" code={LOG} compact wrap maxLines={OUTPUT_LINES} /></ThemeProvider>);
  const [viewport] = verticalViewports(screen.getByTestId("output"));
  expect(OUTPUT_LINES).toBe(12);
  expect(getComputedStyle(viewport!).maxHeight).toBe("254px");
});

test("follows the end as the text grows until the reader scrolls up", () => {
  const { rerender } = render(output(LOG, true));
  const [viewport] = verticalViewports(screen.getByTestId("output"));
  const moves = spyOn(viewport!, "scroll").mockImplementation(() => {});
  const time = spyOn(Date, "now");
  try {
    time.mockReturnValue(1000);
    measureViewport(viewport!, 100, 400);
    expect(moves).not.toHaveBeenCalled();
    flushFrame();
    expect(moves.mock.calls).toEqual([[{ top: 400, left: 0, behavior: "auto" }]]);
    fireEvent.scroll(viewport!, { target: { scrollTop: 300 } });
    rerender(output(`${LOG}\nstreamed output`, true));
    measureViewport(viewport!, 100, 420);
    flushFrame();
    expect(moves.mock.calls[1]).toEqual([{ top: 420, left: 0, behavior: "auto" }]);

    time.mockReturnValue(1020);
    fireEvent.scroll(viewport!, { target: { scrollTop: 240 } });
    rerender(output(`${LOG}\nstreamed output\nmore streamed output`, true));
    measureViewport(viewport!, 100, 440);
    flushFrame();
    expect(moves).toHaveBeenCalledTimes(2);
  } finally {
    time.mockRestore();
    moves.mockRestore();
  }
});

test("a cap without follows leaves the viewport at the reader's position", () => {
  const { rerender } = render(output(LOG, false));
  const [viewport] = verticalViewports(screen.getByTestId("output"));
  const moves = spyOn(viewport!, "scroll").mockImplementation(() => {});
  try {
    measureViewport(viewport!, 100, 400);
    flushFrame();
    rerender(output(`${LOG}\nstreamed output`, false));
    measureViewport(viewport!, 100, 420);
    flushFrame();
    expect(moves).not.toHaveBeenCalled();
  } finally {
    moves.mockRestore();
  }
});

test("only an overflowing viewport joins the keyboard tab order", () => {
  render(output(LOG, false));
  const [viewport] = verticalViewports(screen.getByTestId("output"));
  expect(viewport!.tabIndex).toBe(-1);
  measureViewport(viewport!, 100, 90);
  expect(viewport!.tabIndex).toBe(-1);
  measureViewport(viewport!, 100, 101);
  expect(viewport!.tabIndex).toBe(0);
  measureViewport(viewport!, 100, 100);
  expect(viewport!.tabIndex).toBe(-1);
});

test("collapse limits the rows and the viewport mounts only when expanded", () => {
  render(<ThemeProvider solid><CodeBlock testID="output" code={LOG} wrap collapsible collapsedLines={3} maxLines={5} /></ThemeProvider>);
  const root = screen.getByTestId("output");
  expect(verticalViewports(root)).toEqual([]);
  expect(screen.getByText("output line 3")).toBeTruthy();
  expect(screen.queryByText("output line 4")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Show all 18 lines" }));
  expect(verticalViewports(root)).toHaveLength(1);
  expect(screen.getByText("output line 18")).toBeTruthy();
});
