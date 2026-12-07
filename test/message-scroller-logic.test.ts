import { expect, test } from "bun:test";
import { createElement, Fragment } from "react";
import { alignedOffset, anchorTarget, diffOrder, edgesOf, orderOf, spacerFor } from "../src/organisms/message-scroller/message-scroller.logic.ts";
import { MessageScrollerItem } from "../src/organisms/message-scroller/message-scroller.tsx";

test("anchor geometry leaves a fixed peek and uses only missing room", () => {
  expect(anchorTarget(300)).toBe(236);
  expect(anchorTarget(20)).toBe(0);
  expect(spacerFor(236, 400, 420, 16)).toBe(200);
  expect(spacerFor(236, 400, 800, 16)).toBe(0);
});
test("scrollable edges are independent from tail-follow tolerance", () => {
  expect(edgesOf(9, 100, 120, false)).toEqual({ start: true, end: true });
  expect(edgesOf(9, 100, 120, true)).toEqual({ start: true, end: false });
  expect(edgesOf(8, 100, 116, false)).toEqual({ start: false, end: false });
  expect(edgesOf(12, 0, 0, false)).toEqual({ start: false, end: false });
});
test("alignment honors precedence, in-view rows and the nearer edge", () => {
  const align = (options: Parameters<typeof alignedOffset>[5]) => alignedOffset(120, 40, 100, 200, 16, options);
  expect(align({ center: true, end: true, nearest: true })).toBe(40);
  expect(align({ end: true, nearest: true })).toBe(-24);
  expect(align({ nearest: true })).toBe(100);
  expect(align({})).toBe(104);
  expect(alignedOffset(310, 40, 100, 200, 16, { nearest: true })).toBe(166);
});
test("walk fragments, ignore wrappers, and distinguish history from appended turns", () => {
  const row = (id: string, anchor = false) => createElement(MessageScrollerItem, { id, anchor, key: id });
  const order = orderOf([row("old"), createElement(Fragment, null, row("a"), row("new", true)), createElement("span", null, row("wrapped"))], MessageScrollerItem);
  expect(order.map(item => item.id)).toEqual(["old", "a", "new"]);
  const diff = diffOrder([{ id: "a" }], order);
  expect(diff.prepended).toBe(1);
  expect(diff.anchor).toBe("new");
  expect(diffOrder([{ id: "missing" }], order).replaced).toBe(true);
});
