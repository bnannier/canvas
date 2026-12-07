import { createFileTree } from "./file-tree.shared.js";
import { androidSkin } from "./file-tree.styles.js";

/** Browse changed files in an expandable hierarchy and pick a file by path. */
export const FileTree = createFileTree(androidSkin);
export type { FileTreeProps, FileTreeNode } from "./file-tree.shared.js";
export { fileTreeFrom, fileTreeFolders } from "./file-tree.logic.js";
