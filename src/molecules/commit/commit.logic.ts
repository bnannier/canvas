import { STATUS_WORD } from "../../style/file-status.js";
import { isolate } from "../../style/isolate.js";
import type { CommitFile } from "./commit.shared.js";

export const shortHash = (hash: string) => hash.slice(0, 7);

export function countText(sign: "+" | "-", count?: number) {
  return count && count > 0 ? isolate(sign + count) : null;
}

export function fileLabel(file: CommitFile, status?: keyof typeof STATUS_WORD) {
  const counts = ([["added", file.additions], ["removed", file.deletions]] as const)
    .filter(([, n]) => n != null && n > 0)
    .map(([word, n]) => `${n} ${n === 1 ? "line" : "lines"} ${word}`);
  return [file.path, status && STATUS_WORD[status], ...counts].filter(Boolean).join(", ");
}

export function commitLabel(message: string, hash: string, author?: string, time?: string, meta?: string) {
  return [message, shortHash(hash), author, time, meta].filter(Boolean).join(", ");
}
