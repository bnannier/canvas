import { expect, test } from "bun:test";
import { presentTabs, resolveTab, statusTone } from "../src/organisms/sandbox-run/sandbox-run.logic.ts";

test("all combinations keep present panels in Code, Output, Files order", () => {
  for (let mask = 0; mask < 8; mask++) {
    const code = mask & 1 ? "print(1)" : "";
    const output = mask & 2 ? "1" : "";
    const files = mask & 4 ? ["out.csv"] : [];
    expect(presentTabs({ code, output, files })).toEqual(
      ["code", "output", "files"].filter((_, index) => mask & (1 << index)),
    );
  }
  expect(presentTabs({ running: true, output: "" })).toEqual(["output"]);
  expect(presentTabs({ running: true })).toEqual([]);
});

test("selection falls back to the first remaining panel", () => {
  expect(resolveTab("output", ["output", "files"])).toBe("output");
  expect(resolveTab("code", ["files"])).toBe("files");
  expect(resolveTab(undefined, ["code", "output"])).toBe("code");
  expect(resolveTab("files", [])).toBeUndefined();
});

test("status tones", () => {
  expect([statusTone("error"), statusTone("running"), statusTone("pending"), statusTone(null)])
    .toEqual(["error", "info", "neutral", "success"]);
});
