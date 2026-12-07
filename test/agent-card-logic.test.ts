import { expect, test } from "bun:test";
import { accordionValue, hasText, openNames, schemaText } from "../src/organisms/agent-card/agent-card.logic.ts";

test("schemas retain text and indent objects", () => {
  expect(schemaText("  text")).toBe("  text");
  expect(schemaText({ query: "term" })).toBe('{\n  "query": "term"\n}');
  expect(schemaText()).toBeUndefined();
  expect(hasText("")).toBe(false);
  expect(hasText("a")).toBe(true);
});

test("single and multiple accordion values normalize to fresh open-name arrays", () => {
  const names = ["search", "read"];
  expect(accordionValue(names, false)).toEqual(names);
  expect(accordionValue(names, true)).toBe("search");
  expect(accordionValue([], true)).toBe("");
  expect(accordionValue(undefined, true)).toBeUndefined();
  expect(openNames(names)).not.toBe(names);
  expect(openNames("search")).toEqual(["search"]);
  expect(openNames(["", "read"])).toEqual(["read"]);
  expect(openNames("")).toEqual([]);
  expect(openNames()).toEqual([]);
});
