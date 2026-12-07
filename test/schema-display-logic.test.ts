import { expect, test } from "bun:test";
import { childrenOf, fieldLabel, methodTone, pathRuns, startsOpen } from "../src/organisms/schema-display/schema-display.logic.ts";

test("maps method data case-insensitively and leaves other methods neutral", () => {
  for (const [method, tone] of Object.entries({ GET: "success", POST: "info", PUT: "warning", PATCH: "warning", DELETE: "error", HEAD: "neutral", "": "neutral" })) {
    expect(methodTone(method)).toBe(tone);
    expect(methodTone(method.toLowerCase())).toBe(tone);
  }
});

test("marks every path parameter and breaks after path punctuation", () => {
  expect(pathRuns("/a-{projectId}/{task.id}?q=x&_y")).toEqual([
    { text: "/\u200Ba-\u200B", param: false }, { text: "{projectId}", param: true },
    { text: "/\u200B", param: false }, { text: "{task.\u200Bid}", param: true },
    { text: "?\u200Bq=\u200Bx&\u200B_\u200By", param: false },
  ]);
});

test("names only present field attributes", () => {
  const field = { name: "id", type: "string" };
  expect(fieldLabel("id", field, "required")).toBe("id, string");
  expect(fieldLabel("id", { ...field, required: true, location: "query" }, "needed")).toBe("id, string, query, needed");
});

test("opens objects and arrays by depth", () => {
  expect([0, 1, 2].map(startsOpen)).toEqual([true, true, false]);
  const leaf = { name: "x", type: "number" };
  expect(childrenOf(leaf, "x")).toEqual([]);
  expect(childrenOf({ name: "obj", type: "object", properties: [leaf] }, "obj")).toEqual([leaf]);
  expect(childrenOf({ name: "ids", type: "array", items: { type: "string" } }, "ids")).toEqual([{ name: "ids[]", type: "string" }]);
});
