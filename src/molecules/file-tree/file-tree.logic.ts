import { STATUS_WORD } from "../../style/file-status.js";
import type { FileTreeNode } from "./file-tree.shared.js";

type PathEntry = Pick<FileTreeNode, "path" | "added" | "modified" | "deleted" | "renamed">;
type MutableNode = Omit<FileTreeNode, "children"> & { children?: MutableNode[] };

/** Build a hierarchy in arrival order. Repeating a path updates its change status. */
export function fileTreeFrom(files: readonly (string | PathEntry)[]): FileTreeNode[] {
  const roots: MutableNode[] = [];
  const seen = new Map<string, MutableNode>();
  for (const entry of files) {
    const raw = typeof entry === "string" ? entry : entry.path;
    const segments = raw.replace(/^(?:\.\/|\/)+/, "").split("/").filter(Boolean);
    let siblings = roots;
    let path = "";
    segments.forEach((name, index) => {
      path = path ? path + "/" + name : name;
      let node = seen.get(path);
      if (!node) {
        node = { path, name };
        siblings.push(node);
        seen.set(path, node);
      }
      if (index < segments.length - 1) siblings = node.children ??= [];
      else {
        for (const status of ["added", "modified", "deleted", "renamed"] as const) {
          if (typeof entry !== "string" && entry[status]) node[status] = true;
          else delete node[status];
        }
      }
    });
  }
  return roots;
}

export interface TreeRow {
  node: FileTreeNode;
  depth: number;
  parent: number;
  position: number;
  count: number;
  open: boolean;
}

export function visibleRows(nodes: readonly FileTreeNode[], isOpen: (path: string) => boolean): TreeRow[] {
  const rows: TreeRow[] = [];
  function visit(siblings: readonly FileTreeNode[], depth: number, parent: number) {
    siblings.forEach((node, index) => {
      const open = node.children !== undefined && isOpen(node.path);
      const row = rows.length;
      rows.push({ node, depth, parent, position: index + 1, count: siblings.length, open });
      if (node.children && open) visit(node.children, depth + 1, row);
    });
  }
  visit(nodes, 0, -1);
  return rows;
}

/** List the folder paths in depth-first tree order for an expand-all action. */
export function fileTreeFolders(nodes: readonly FileTreeNode[]): string[] {
  return visibleRows(nodes, () => true).filter(row => row.node.children).map(row => row.node.path);
}

export function rowLabel(node: FileTreeNode, status: keyof typeof STATUS_WORD | undefined) {
  return status ? node.name + ", " + STATUS_WORD[status] : node.name;
}

export function nearestVisible(rows: readonly TreeRow[], path: string, previous: readonly TreeRow[]): number {
  const indices = new Map(rows.map((row, i) => [row.node.path, i]));
  let index = previous.findIndex(row => row.node.path === path);
  while (index >= 0) {
    const row = previous[index]!;
    const visible = indices.get(row.node.path);
    if (visible !== undefined) return visible;
    index = row.parent;
  }
  return 0;
}
