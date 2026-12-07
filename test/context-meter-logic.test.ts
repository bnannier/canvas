import { expect, it } from "bun:test";
import { contextPercent, contextLabel, contextTotals } from "../src/molecules/context-meter/context-meter.logic.ts";
import { stateOf } from "../src/molecules/context-meter/context-meter.shared.tsx";

it.each([[0, 0], [1, 1], [10660, 8], [127900, 99], [128000, 100], [140000, 100]])(
  "%d used gives %d percent of 128000", (used, percent) => expect(contextPercent(used!, 128000)).toBe(percent!),
);
it("handles invalid usage and limits", () => {
  for (const limit of [0, -1, NaN, Infinity]) expect(contextPercent(12, limit)).toBe(0);
  expect(contextPercent(NaN, 128000)).toBe(0);
});
it("formats totals and adds state only to the accessible name", () => {
  expect(contextLabel(8, "default", true)).toBe("8% context");
  expect(contextLabel(92, "warning", false)).toBe("92% context");
  expect(contextLabel(92, "warning", true)).toBe("92% context, nearly full");
  expect(contextLabel(100, "full", true)).toBe("100% context, full");
  expect(contextTotals(10660, 128000)).toBe("10.7k of 128k tokens");
  expect(stateOf({ warning: true, full: true })).toBe("full");
});
