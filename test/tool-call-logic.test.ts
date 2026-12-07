import { expect, it } from "bun:test";
import { formatToolValue, hasValue } from "../src/molecules/tool-call/tool-call.logic.ts";
import { statusOf } from "../src/molecules/tool-call/tool-call.shared.tsx";

it("preserves strings and formats structured tool values as indented JSON", () => {
  expect(formatToolValue(" a\nb ")).toEqual({ text: " a\nb ", json: false });
  expect(formatToolValue({ a: 1 })).toEqual({ text: '{\n  "a": 1\n}', json: true });
  expect(formatToolValue(null)).toEqual({ text: "null", json: true });
  const cycle: Record<string, unknown> = {};
  cycle.self = cycle;
  expect(formatToolValue(cycle)).toEqual({ text: "[object Object]", json: false });
  expect(formatToolValue(BigInt(32))).toEqual({ text: "32", json: false });
  expect(formatToolValue(Symbol("result"))).toEqual({ text: "Symbol(result)", json: false });
});

it("treats only undefined and the empty string as missing values", () => {
  for (const value of [undefined, ""]) expect(hasValue(value)).toBe(false);
  for (const value of [null, false, 0, [], {}, " "]) expect(hasValue(value)).toBe(true);
});

it("resolves every pair of tool statuses in priority order", () => {
  const statuses = ["error", "running", "denied", "pending"] as const;
  for (const [i, status] of statuses.entries()) {
    for (const other of statuses.slice(i)) {
      expect(statusOf({ [other]: true, [status]: true })).toBe(status);
    }
  }
  expect(statusOf({})).toBe("done");
});
