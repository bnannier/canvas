import { expect, it } from "bun:test";
import { changeTone, versionPhrase } from "../src/molecules/package-info/package-info.logic.ts";

it("reads both version ranges verbatim, either alone, or neither", () => {
  expect(versionPhrase("^1", "~2")).toBe("^1 to ~2");
  expect(versionPhrase(undefined, "^1")).toBe("^1");
  expect(versionPhrase("~2")).toBe("~2");
  expect(versionPhrase()).toBeNull();
});

it("maps each manifest change to its status tone", () => {
  expect((["major", "minor", "patch", "added", "removed"] as const).map(changeTone))
    .toEqual(["error", "warning", "success", "info", "neutral"]);
});
