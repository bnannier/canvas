import { afterEach, beforeEach, expect, mock, spyOn, test } from "bun:test";
import { AccessibilityInfo, Platform, type View } from "react-native";
import { MessageScrollerEngine } from "../src/organisms/message-scroller/message-scroller-engine.ts";
import { type MessageScrollerProps } from "../src/organisms/message-scroller/message-scroller.tsx";

let frames: Map<number, FrameRequestCallback>;
let request: ReturnType<typeof spyOn>, cancel: ReturnType<typeof spyOn>;
let serial = 0;
beforeEach(() => {
  frames = new Map();
  request = spyOn(globalThis, "requestAnimationFrame").mockImplementation(fn => { frames.set(++serial, fn); return serial; });
  cancel = spyOn(globalThis, "cancelAnimationFrame").mockImplementation(id => { frames.delete(id); });
});
afterEach(() => { request.mockRestore(); cancel.mockRestore(); });
async function tick() {
  const ready = [...frames.values()]; frames.clear();
  ready.forEach(fn => fn(0));
  await Promise.resolve(); await Promise.resolve(); await Promise.resolve();
}
function fixture(props: MessageScrollerProps = {}) {
  const engine = new MessageScrollerEngine();
  const end = mock(() => {}), move = mock((_options: { y: number; animated: boolean }) => {});
  engine.scroll = { scrollToEnd: end, scrollTo: move, getInnerViewRef: () => ({}) } as never;
  engine.configure(props, 16, true);
  const measure = (y: () => number, height = 40) => ({ measureLayout: (_inner: View, done: (...args: number[]) => void) => done(0, y(), 100, height) }) as unknown as View;
  let naturalEnd = 584;
  let first = 16;
  engine.nodes.set("a", measure(() => first));

  engine.spacerNode = measure(() => naturalEnd);
  engine.commit([{ id: "a" }], "end");
  engine.size(300, 600);
  engine.nodes.set("q", measure(() => 600));
  return { engine, end, move, setNaturalEnd: (n: number) => { naturalEnd = n; }, setFirst: (n: number) => { first = n; } };
}

test("opening moves once without follows, repeated content growth stays put", async () => {
  const { engine, end } = fixture();
  await tick();
  engine.size(320, 800);
  await tick();
  expect(end.mock.calls).toEqual([[{ animated: false }]]);
  engine.dispose();
});
test("hold anchors, shrinks the spacer and releases to the reader", async () => {
  const { engine, move, setNaturalEnd, end } = fixture({ follows: true });
  await tick();
  setNaturalEnd(650);
  engine.commit([{ id: "a" }, { id: "q", anchor: true }], "end");
  engine.size(300, 666);
  await tick();
  expect(engine.getSpacer()).toBe(170);
  engine.size(300, 836);
  await tick();
  expect(move).toHaveBeenLastCalledWith({ y: 536, animated: false });
  engine.onScroll(220, 300, 836);
  setNaturalEnd(700); engine.size(300, 886); await tick();
  expect(engine.getSpacer()).toBe(120);
  expect(move).toHaveBeenCalledTimes(2);
  engine.reader(); engine.onScroll(180, 300, 886);
  setNaturalEnd(850); engine.size(300, 986); await tick();
  expect(engine.getSpacer()).toBe(0);
  expect(move).toHaveBeenCalledTimes(2);
  expect(end).toHaveBeenCalledTimes(1);
  expect(engine.getEnd()).toBe(true);
  engine.dispose();
});
test("prepended history restores the old row on web only", async () => {
  const platform = Platform.OS;
  try {
    for (const os of ["web", "ios", "android"] as const) {
      Platform.OS = os;
      const { engine, setFirst, move } = fixture();
      await tick();
      engine.onScroll(0, 300, 600);
      setFirst(616);
      engine.commit([{ id: "earlier" }, { id: "a" }], "start");
      await tick();
      engine.size(300, 1200); await tick();
      expect(move.mock.calls).toEqual(os === "web" ? [[{ y: 600, animated: false }]] : []);
      engine.dispose();
    }
  } finally { Platform.OS = platform; }
});
test("announce only appended rows and new announcement values", async () => {
  const spoken = spyOn(AccessibilityInfo, "announceForAccessibility").mockImplementation(() => {});
  try {
    const { engine } = fixture();
    const history = { id: "before", announcement: "History" };
    const a = { id: "a", announcement: "Opening" };
    engine.commit([history, a, { id: "q", announcement: "Question" }], "end");
    engine.commit([history, a, { id: "q", announcement: "Question" }], "end");
    engine.commit([history, a, { id: "q", announcement: "Answered" }], "end");
    expect(spoken.mock.calls).toEqual([["Question"], ["Answered"]]);
    engine.dispose();
    expect(frames.size).toBe(0);
  } finally { spoken.mockRestore(); }
});

test("a pending permalink wins over the opening and commands return acceptance", async () => {
  const { engine, move, end } = fixture();
  engine.commit([], "start");
  expect(engine.scrollToStart()).toBe(false);
  expect(engine.scrollToEnd()).toBe(false);
  expect(engine.scrollToMessage("q", { center: true, animated: true })).toBe(true);
  engine.commit([{ id: "a" }, { id: "q" }], "end");
  engine.size(300, 1000);
  await tick();
  expect(move).toHaveBeenLastCalledWith({ y: 470, animated: false });
  expect(end).not.toHaveBeenCalled();
  expect(engine.scrollToMessage("missing")).toBe(false);
  engine.dispose();
});

test("last-anchor opening scrolls to a long turn and opens short turns at the end", async () => {
  for (const short of [true, false]) {
    const { engine, end, move, setNaturalEnd } = fixture();
    engine.commit([], "start");
    engine.commit([{ id: "a" }, { id: "q", anchor: true }], "anchor");
    setNaturalEnd(short ? 684 : 984);
    engine.size(300, short ? 700 : 1000);
    await tick();
    expect(engine.getSpacer()).toBe(0);
    if (short) expect(end).toHaveBeenCalledTimes(1);
    else expect(move).toHaveBeenLastCalledWith({ y: 536, animated: false });
    engine.dispose();
  }
});

test("opening, arrival, repeated offsets and prepends notify the start once", async () => {
  const reached = mock(() => {});
  const changed = mock(() => {});
  const { engine } = fixture({ onReachStart: reached, onScrollableChange: changed });
  engine.commit([], "start");
  engine.commit([{ id: "a" }], "start");
  await tick();
  engine.onScroll(0, 300, 600); engine.onScroll(0, 300, 600);
  expect(reached).toHaveBeenCalledTimes(1);
  engine.onScroll(200, 300, 600); engine.onScroll(80, 300, 600);
  engine.onScroll(8, 300, 600); engine.onScroll(4, 300, 600);
  expect(reached).toHaveBeenCalledTimes(2);
  expect(changed).toHaveBeenCalledTimes(3);
  engine.commit([{ id: "old" }, { id: "a" }], "start");
  await tick();
  expect(reached).toHaveBeenCalledTimes(3);
  engine.dispose();
});

test("reading position reports visible rows in order and keeps the current long-turn anchor", async () => {
  const visible = mock(() => {});
  const { engine } = fixture({ onVisibleChange: visible });
  engine.commit([], "start");
  const nodes = Array.from({ length: 12 }, (_, index) => {
    const id = "r" + index;
    engine.nodes.set(id, { measureLayout: (_inner: unknown, done: (...args: number[]) => void) => done(0, 100 * index, 100, 90) } as unknown as View);
    return { id, anchor: index === 2 || index === 7 };
  });
  engine.commit(nodes, "start");
  engine.size(250, 1200);
  await tick();
  engine.onScroll(450, 250, 1200);
  await new Promise(resolve => setTimeout(resolve, 140));
  expect(visible.mock.calls).toEqual([[{ anchorId: "r2", ids: ["r4", "r5", "r6"] }]]);
  engine.onScroll(451, 250, 1200);
  engine.onScroll(452, 250, 1200);
  await new Promise(resolve => setTimeout(resolve, 140));
  expect(visible.mock.calls.at(-1)).toEqual([{ anchorId: "r2", ids: ["r4", "r5", "r6", "r7"] }]);
  engine.onScroll(453, 250, 1200);
  await new Promise(resolve => setTimeout(resolve, 140));
  expect(visible).toHaveBeenCalledTimes(2);
  engine.dispose();
});

test("outdated anchor measurements cannot reopen a spacer", async () => {
  const { engine, setNaturalEnd } = fixture({ follows: true });
  await tick();
  let report: ((x: number, y: number, width: number, height: number) => void) | undefined;
  engine.nodes.set("q", { measureLayout: (_: unknown, done: typeof report) => { report = done; } } as unknown as View);
  setNaturalEnd(650);
  engine.commit([{ id: "a" }, { id: "q", anchor: true }], "end");
  await tick();
  const stale = report!;
  engine.nodes.set("q", { measureLayout: (_: unknown, done: NonNullable<typeof report>) => done(0, 600, 100, 40) } as unknown as View);
  setNaturalEnd(840);
  engine.size(300, 856);
  await tick();
  stale(0, 600, 100, 40);
  await Promise.resolve(); await Promise.resolve();
  expect(engine.getSpacer()).toBe(0);
  engine.dispose();
});

test("the engine shares the kit tail decisions and tolerance", async () => {
  const engine = await Bun.file(new URL("../src/organisms/message-scroller/message-scroller-engine.ts", import.meta.url)).text();
  const logic = await Bun.file(new URL("../src/organisms/message-scroller/message-scroller.logic.ts", import.meta.url)).text();
  for (const source of [engine, logic]) {
    expect(source).toContain('from "../../style/tail-follow.js"');
    expect(source).not.toMatch(/\b48\b/);
  }
  expect(engine).toContain("followsAfterScroll(");
});
