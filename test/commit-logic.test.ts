import { expect, it } from "bun:test";
import { commitLabel, countText, fileLabel, shortHash } from "../src/molecules/commit/commit.logic.ts";
import { STATUS_LETTER, STATUS_TONE, STATUS_WORD } from "../src/style/file-status.ts";
import { isolate } from "../src/style/isolate.ts";

it("shortens the displayed hash and skips absent metadata", () => {
  expect(shortHash("1234567890")).toBe("1234567");
  expect(commitLabel("Renamed router", "123456789")).toBe("Renamed router, 1234567");
});
it("isolates the signed counts and omits zero or missing counts", () => {
  expect(countText("+", 48)).toBe(isolate("+48"));
  expect(countText("-", 12)).toBe(isolate("-12"));
  expect(countText("+", 0)).toBeNull();
  expect(countText("-")).toBeNull();
});
it("maps each git status to its letter, word, tone and row name", () => {
  for (const [status, letter, tone] of [["added","A","success"], ["modified","M","warning"], ["deleted","D","error"], ["renamed","R","info"]] as const) {
    expect([STATUS_LETTER[status], STATUS_WORD[status], STATUS_TONE[status]]).toEqual([letter,status,tone]);
    expect(fileLabel({ path: "a.txt", additions: 1, deletions: 3 }, status)).toBe("a.txt, " + status + ", 1 line added, 3 lines removed");
  }
  expect(fileLabel({ path: "a.txt", deletions: 0 })).toBe("a.txt");
});
