import { expect, it } from "bun:test";
import { fileTreeFolders, fileTreeFrom, nearestVisible, rowLabel, visibleRows } from "../src/molecules/file-tree/file-tree.logic.ts";

it("normalizes paths and keeps the first position with the latest status", () => {
  const nodes = fileTreeFrom(["/lib//x", "./lib/sub/y", { path: "app.ts", renamed: true }, { path: "/lib/x", added: true }, "///"]);
  expect(nodes).toEqual([{ name: "lib", path: "lib", children: [
    { name: "x", path: "lib/x", added: true },
    { name: "sub", path: "lib/sub", children: [{ name: "y", path: "lib/sub/y" }] },
  ] }, { name: "app.ts", path: "app.ts", renamed: true }]);
  expect(fileTreeFolders(nodes)).toEqual(["lib", "lib/sub"]);
  expect(rowLabel(nodes[1]!, "renamed")).toBe("app.ts, renamed");
  expect(rowLabel(nodes[0]!, undefined)).toBe("lib");
});

it("tracks depth, sibling position and the actual parent even for unrelated path names", () => {
  const nodes = [{ path: "root", name: "src", children: [{ path: "lib", name: "lib", children: [{ path: "main", name: "main" }] }] }, { name: "readme", path: "r" }];
  const all = visibleRows(nodes, () => true);
  expect(all.map(({ depth, parent, position, count }) => [depth, parent, position, count])).toEqual([
    [0, -1, 1, 2], [1, 0, 1, 1], [2, 1, 1, 1], [0, -1, 2, 2],
  ]);
  const folded = visibleRows(nodes, path => path !== "lib");
  expect(folded.map(row => row.node.path)).toEqual(["root", "lib", "r"]);
  expect(nearestVisible(folded, "main", all)).toBe(1);
  expect(nearestVisible(folded, "removed", all)).toBe(0);
});
