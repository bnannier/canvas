import { afterEach, beforeEach, expect, spyOn, test } from "bun:test";
import { act, cleanup, render, screen } from "@testing-library/react";
import { ThemeProvider } from "../src/style/theme.tsx";

let nextFrame = 0;
let frames: Map<number, FrameRequestCallback>;
let requestSpy: ReturnType<typeof spyOn>;
let cancelSpy: ReturnType<typeof spyOn>;

beforeEach(() => {
  nextFrame = 0;
  frames = new Map();
  requestSpy = spyOn(globalThis, "requestAnimationFrame").mockImplementation((callback) => {
    const id = ++nextFrame;
    frames.set(id, callback);
    return id;
  });
  cancelSpy = spyOn(globalThis, "cancelAnimationFrame").mockImplementation((id) => { frames.delete(id); });
});
afterEach(() => { cleanup(); requestSpy.mockRestore(); cancelSpy.mockRestore(); });
const flushFrame = () => act(() => {
  const ready = [...frames.values()];
  frames.clear();
  ready.forEach((callback) => callback(0));
});
for (const platform of ["web", "ios", "android"] as const) {
  test(`the ${platform} ChatThread connects initial layout, message commits, local content changes, and viewport resize to tail following`, async () => {
    const suffix = platform === "web" ? "" : `.${platform}`;
    const { ChatThread } = await import(`../src/organisms/chat/chat${suffix}.tsx`);
    const message = { id: "stream", role: "assistant" as const, content: "First words", streaming: true };
    const { rerender } = render(<ThemeProvider light solid><ChatThread testID="thread" messages={[message]} /></ThemeProvider>);
    const host = screen.getByTestId("thread").firstElementChild!.firstElementChild as HTMLElement;
    const calls: ScrollToOptions[] = [];
    const originalScroll = host.scroll;
    host.scroll = ((options: ScrollToOptions) => { calls.push(options); }) as typeof host.scroll;
    Object.defineProperty(host, "scrollHeight", { configurable: true, value: 1000 });
    const layout = (node: Element, height: number) => {
      const handler = (node as HTMLElement & { __reactLayoutHandler?: (event: unknown) => void }).__reactLayoutHandler;
      if (!handler) throw new Error("Chat scroll host has no layout handler");
      act(() => handler({ nativeEvent: { layout: { x: 0, y: 0, width: 500, height } }, timeStamp: 1 }));
    };
    try {
      layout(host, 400);
      layout(host.firstElementChild!, 1000);
      flushFrame();
      expect(calls).toEqual([{ top: 1000, left: 0, behavior: "auto" }]);
      rerender(<ThemeProvider light solid><ChatThread testID="thread" messages={[{ ...message, content: "More streamed words under the same message id" }]} /></ThemeProvider>);
      flushFrame();
      expect(calls).toHaveLength(2);
      layout(host.firstElementChild!, 1400);
      flushFrame();
      expect(calls).toHaveLength(3);
      layout(host, 300);
      flushFrame();
      expect(calls).toHaveLength(4);
    } finally {
      host.scroll = originalScroll;
    }
  });
}
