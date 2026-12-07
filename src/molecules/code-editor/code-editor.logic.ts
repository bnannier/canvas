import { tokenize } from "../code-block/tokenize.js";

export interface Edit { value: string; start: number; end: number }
interface Key { key: string; shiftKey?: boolean; altKey?: boolean; ctrlKey?: boolean; metaKey?: boolean; isComposing?: boolean; keyCode?: number }
export const HIGHLIGHT_LIMIT = 20000;
export const indentOf = (line: string) => line.match(/^[ \t]*/)?.[0] ?? "";
export const nextStop = (column: number, size: number) => size - column % size;
export const lineCount = (value: string) => value.split("\n").length;
export const caretLine = (value: string, offset: number) => lineCount(value.slice(0, offset)) - 1;
export const gutterDigits = (count: number) => Math.max(2, String(count).length);
export const editorLabel = (label?: string, filename?: string) => label || filename || "Code";
export const editorSpans = (value: string, language?: string) => tokenize(value, value.length > HIGHLIGHT_LIMIT ? undefined : language);

export function applyKey({ value, start, end }: Edit, key: Key, tabSize: number): Edit | null {
  if (key.isComposing || key.keyCode === 229 || key.altKey || key.ctrlKey || key.metaKey) return null;
  const size = Number.isFinite(tabSize) ? Math.min(64, Math.max(1, Math.floor(tabSize))) : 2;
  const before = value.slice(0, start);
  const lineStart = before.lastIndexOf("\n") + 1;
  const prefix = before.slice(lineStart);
  const after = value.slice(end);
  function insert(text: string, trailing = "") {
    const caret = start + text.length;
    return { value: before + text + trailing + after, start: caret, end: caret };
  }
  if (key.key === "Enter") {
    const indent = indentOf(prefix);
    const opener = prefix.trimEnd().slice(-1);
    const closer = ({ "{": "}", "[": "]", "(": ")" } as Record<string,string>)[opener];
    return insert("\n" + indent + (closer ? " ".repeat(size) : ""), closer && after.startsWith(closer) ? "\n" + indent : "");
  }
  if (key.key !== "Tab") return null;
  if (!key.shiftKey && start === end) return insert(" ".repeat(nextStop(prefix.length, size)));
  const changes: { at: number; delta: number }[] = [];
  let at = lineStart;
  do {
    const delta = key.shiftKey ? -(value[at] === "\t" ? 1 : Math.min(size, value.slice(at).match(/^ */)![0].length)) : size;
    changes.push({ at, delta });
    const newline = value.indexOf("\n", at);
    if (newline === -1) break;
    at = newline + 1;
  } while (at < end);
  function move(offset: number) {
    return changes.reduce((result, change) => result + (change.at > offset ? 0 : Math.max(change.delta, change.at - offset)), offset);
  }
  const chunks: string[] = [];
  let pos = 0;
  for (const { at, delta } of changes) {
    chunks.push(value.slice(pos, at), " ".repeat(Math.max(0, delta)));
    pos = at - Math.min(0, delta);
  }
  return { value: chunks.join("") + value.slice(pos), start: move(start), end: move(end) };
}

export function applyTyped(previous: string, next: string, caret: number, tabSize: number) {
  const character = next[caret];
  if (next.length !== previous.length + 1 || (character !== "\n" && character !== "\t") ||
      previous !== next.slice(0, caret) + next.slice(caret + 1)) return null;
  return applyKey({ value: previous, start: caret, end: caret }, { key: character === "\n" ? "Enter" : "Tab" }, tabSize);
}
