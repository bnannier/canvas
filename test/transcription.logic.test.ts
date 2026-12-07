import { expect, it } from "bun:test";
import { currentSegment, keptSegments, lineTops, scrollTargetFor, segmentPhase, tabStopSegment } from "../src/molecules/transcription/transcription.logic.ts";

const segments = [
  { text: "first", startSecond: 2, endSecond: 4 },
  { text: "second", startSecond: 5, endSecond: 7 },
];

it("uses an inclusive start, exclusive end and leaves gaps silent", () => {
  expect(segmentPhase(segments[0], segments[1], 2)).toBe("current");
  expect(segmentPhase(segments[0], segments[1], 4)).toBe("past");
  expect(currentSegment(segments, 1)).toBe(-1);
  expect(currentSegment(segments, 4)).toBe(-1);
  expect(segmentPhase({ ...segments[0], endSecond: 2 }, segments[1], 4)).toBe("current");
});
it("takes the focused, current, last-started, or first segment as the stop", () => {
  expect([0, 2, 4, 5, 8].map(time => tabStopSegment(segments, time, null))).toEqual([0, 0, 0, 1, 1]);
  expect(tabStopSegment(segments, 6, 0)).toBe(0);
});
it("removes blank segments and trims the rest", () => {
  expect(keptSegments(["", "  ", " first "].map(text => ({ ...segments[0], text })))).toEqual([segments[0]]);
});
it("maps starts inside a line and at the next line boundary", () => {
  expect(lineTops([{ text: "First bit ", y: 0, height: 23 }, { text: "next", y: 23, height: 23 }], [0, 6, 10])).toEqual([0, 0, 23]);
});
it("positions an offscreen line one third down while respecting a reader who scrolled away", () => {
  const dimensions = { height: 300, viewport: 90, offset: 0, previousVisible: true };
  expect(scrollTargetFor({ ...dimensions, top: 80 })).toBeNull();
  expect(scrollTargetFor({ ...dimensions, top: 120 })).toBe(90);
  expect(scrollTargetFor({ ...dimensions, top: 120, previousVisible: false })).toBeNull();
  expect(scrollTargetFor({ ...dimensions, top: 4, offset: 100 })).toBe(0);
});
