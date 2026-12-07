import { expect, it } from "bun:test";
import { Fragment, createElement } from "react";
import { clampVersion, defaultCount, stepVersion, versionsOf } from "../src/molecules/message-branch/message-branch.logic.ts";

it("flattens lists, skips empty children and keeps fragments together", () => {
  const versions = versionsOf([null, false, undefined, ["A", "B"], createElement(Fragment, {}, "C", "D")]);
  expect(versions).toHaveLength(3);
  expect(versions.slice(0, 2)).toEqual(["A", "B"]);
});
it("clamps empty, invalid and out-of-range indices", () => {
  expect([-1, 0, 1, 2.9, 4, NaN].map(n => clampVersion(n, 3))).toEqual([0, 0, 1, 2, 2, 0]);
  expect(clampVersion(1, 0)).toBe(0);
});
it("steps at both ends with optional wrapping and reports a readable count", () => {
  expect([false, true].map(loop => stepVersion(2, 1, 3, loop))).toEqual([2, 0]);
  expect([false, true].map(loop => stepVersion(0, -1, 3, loop))).toEqual([0, 2]);
  expect(stepVersion(0, -1, 1, true)).toBe(0);
  expect(defaultCount(2, 3)).toBe("2 of 3");
});
