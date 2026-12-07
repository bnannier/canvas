import { beforeEach, afterEach, describe, expect, spyOn, test } from "bun:test";
import { act, renderHook } from "@testing-library/react";
import { TAIL_TOLERANCE, atTail, followsAfterScroll, useTailFollow } from "../src/style/tail-follow.ts";
import { ThemeProvider } from "../src/style/theme.tsx";

test("atTail defaults to 48 px and accepts a custom tolerance", () => {
  expect(TAIL_TOLERANCE).toBe(48);
  expect(atTail(500, 400, 920)).toBe(true);
  expect(atTail(200, 400, 920)).toBe(false);
  expect(atTail(472, 400, 920)).toBe(true);
  expect(atTail(471, 400, 920)).toBe(false);
  expect(atTail(500, 400, 920, 20)).toBe(true);
  expect(atTail(500, 400, 920, 19)).toBe(false);
});

test("followsAfterScroll resumes at the tail and releases on upward movement outside it", () => {
  expect(followsAfterScroll(false, 100, 500, 400, 920)).toBe(true);
  expect(followsAfterScroll(true, 502, 500, 400, 920, 20)).toBe(true);
  expect(followsAfterScroll(true, 502, 500, 400, 920, 19)).toBe(false);
  expect(followsAfterScroll(true, 500, 499, 400, 1200)).toBe(true);
  expect(followsAfterScroll(false, 500, 499, 400, 1200)).toBe(false);
  expect(followsAfterScroll(true, 500, 500, 400, 1200)).toBe(true);
});

test("a custom hook tolerance follows within one line and releases beyond it", () => {
  const frames = new Map<number, FrameRequestCallback>();
  let nextFrame = 0;
  const request = spyOn(globalThis, "requestAnimationFrame").mockImplementation((callback) => {
    const id = ++nextFrame;
    frames.set(id, callback);
    return id;
  });
  const cancel = spyOn(globalThis, "cancelAnimationFrame").mockImplementation((id) => { frames.delete(id); });
  const flushFrame = () => act(() => {
    const ready = [...frames.values()];
    frames.clear();
    ready.forEach(callback => callback(0));
  });
  const moves: { animated?: boolean }[] = [];
  const scroll = { current: { scrollToEnd: (options: { animated?: boolean } = {}) => moves.push(options) } };
  const { result, unmount } = renderHook(() => useTailFollow(scroll, 20), { wrapper: ThemeProvider });
  try {
    flushFrame();
    act(() => {
      result.current.onScroll(600, 400, 1000);
      result.current.onScroll(580, 400, 1000);
      result.current.onContentSizeChange(1100);
    });
    flushFrame();
    expect(moves).toEqual([{ animated: false }, { animated: false }]);
    act(() => {
      result.current.onScroll(700, 400, 1100);
      result.current.onScroll(679, 400, 1100);
      result.current.onContentSizeChange(1200);
    });
    flushFrame();
    expect(moves).toHaveLength(2);
  } finally {
    unmount();
    request.mockRestore();
    cancel.mockRestore();
  }
});

describe("committed tail following", () => {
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
afterEach(() => { requestSpy.mockRestore(); cancelSpy.mockRestore(); });
const flushFrame = () => act(() => {
  const ready = [...frames.values()];
  frames.clear();
  ready.forEach((callback) => callback(0));
});
const setup = () => {
  const moves: { animated?: boolean }[] = [];
  const scroll = { current: { scrollToEnd: (options: { animated?: boolean } = {}) => moves.push(options) } };
  const hook = renderHook(() => useTailFollow(scroll));
  return { ...hook, moves };
};

test("initial layout and repeated content updates follow once after the committed frame without animation", () => {
  const { result, moves } = setup();
  act(() => {
    result.current.onLayout(400);
    result.current.onContentSizeChange(1000);
    result.current.requestFollow();
    result.current.onContentSizeChange(1200);
  });
  expect(moves).toEqual([]);
  expect(frames.size).toBe(1);
  flushFrame();
  expect(moves).toEqual([{ animated: false }]);
  act(() => result.current.onScroll(800, 400, 1200));
  act(() => {
    result.current.onContentSizeChange(1600);
    result.current.requestFollow();
  });
  flushFrame();
  expect(moves).toEqual([{ animated: false }, { animated: false }]);
});

test("a geometry event at the old offset cannot cancel following while streamed text grows", () => {
  const { result, moves } = setup();
  flushFrame();
  act(() => result.current.onScroll(600, 400, 1000));
  flushFrame();
  moves.length = 0;
  act(() => {
    result.current.onScroll(600, 400, 1400);
    result.current.onContentSizeChange(1400);
    result.current.onScroll(600, 400, 1400);
  });
  flushFrame();
  expect(moves).toEqual([{ animated: false }]);
});

test("scrolling up cancels an already queued follow and leaves later answer growth or resize alone", () => {
  const { result, moves } = setup();
  flushFrame();
  act(() => result.current.onScroll(600, 400, 1000));
  flushFrame();
  moves.length = 0;
  act(() => {
    result.current.onContentSizeChange(1500);
    result.current.onScroll(200, 400, 1500);
  });
  flushFrame();
  expect(moves).toEqual([]);
  act(() => {
    result.current.requestFollow();
    result.current.onContentSizeChange(1800);
    result.current.onLayout(320);
  });
  flushFrame();
  expect(moves).toEqual([]);
});

test("returning to the bottom resumes following for new answers and local question-height changes", () => {
  const { result, moves } = setup();
  flushFrame();
  act(() => result.current.onScroll(600, 400, 1000));
  flushFrame();
  act(() => result.current.onScroll(100, 400, 1000));
  moves.length = 0;
  act(() => result.current.onContentSizeChange(1500));
  flushFrame();
  expect(moves).toEqual([]);
  act(() => result.current.onScroll(1100, 400, 1500));
  flushFrame();
  expect(moves).toEqual([{ animated: false }]);
  moves.length = 0;
  act(() => {
    result.current.onContentSizeChange(1700);
    result.current.requestFollow();
  });
  flushFrame();
  expect(moves).toEqual([{ animated: false }]);
});

test("a viewport resize follows the current tail, and shrinking content that fits resumes a paused reader", () => {
  const { result, moves } = setup();
  flushFrame();
  act(() => result.current.onScroll(600, 400, 1000));
  flushFrame();
  moves.length = 0;
  act(() => result.current.onLayout(280));
  flushFrame();
  expect(moves).toEqual([{ animated: false }]);
  act(() => result.current.onScroll(720, 280, 1000));
  act(() => result.current.onScroll(100, 280, 1000));
  moves.length = 0;
  act(() => result.current.onContentSizeChange(200));
  flushFrame();
  expect(moves).toEqual([{ animated: false }]);
  act(() => result.current.onContentSizeChange(1100));
  flushFrame();
  expect(moves).toHaveLength(2);
});

test("unmount cancels queued scrolling and stale callbacks cannot start another move", () => {
  const { result, moves, unmount } = setup();
  const callbacks = result.current;
  expect(frames.size).toBe(1);
  unmount();
  expect(frames.size).toBe(0);
  callbacks.requestFollow();
  callbacks.onContentSizeChange(1500);
  flushFrame();
  expect(moves).toEqual([]);
});

});
