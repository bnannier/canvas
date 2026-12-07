import { expect, it } from "bun:test";
import { copyName, copyText, duplicateNames, exportLine } from "../src/molecules/environment-variables/environment-variables.logic.ts";

it("quotes shell export values including empty and repeated quotes", () => {
  expect(exportLine("A", "")).toBe("export A=''");
  expect(exportLine("A", "1")).toBe("export A='1'");
  expect(exportLine("A", "it's")).toBe("export A='it'\\''s'");
  expect(exportLine("A", "'x'")).toBe("export A=''\\''x'\\'''");
});

it("copies the requested format or the exact override and names the format", () => {
  const item = { name: "A", value: "1" };
  expect(copyText(item, null)).toBe("1");
  expect(copyText(item, "copiesName")).toBe("A");
  expect(copyText(item, "copiesExport")).toBe("export A='1'");
  expect(copyText({ ...item, copyValue: "" }, "copiesName")).toBe("");
  expect(copyName("A", null)).toBe("Copy the value of A");
  expect(copyName("A", "copiesName")).toBe("Copy A");
  expect(copyName("A", "copiesExport")).toBe("Copy the export line for A");
});

it("finds each duplicate variable name once", () => {
  expect([...duplicateNames(["A", "B", "A", "A", "B", "C"].map(name => ({ name, value: "" })))])
    .toEqual(["A", "B"]);
});
