import type { SchemaDisplayItem } from "./schema-display.shared.js";

const METHOD_TONES = new Map<string, "success" | "info" | "warning" | "error">([
  ["GET", "success"], ["POST", "info"], ["PUT", "warning"], ["PATCH", "warning"], ["DELETE", "error"],
] as const);

export function methodTone(method = "") {
  return METHOD_TONES.get(method.toUpperCase()) ?? "neutral";
}

export function pathRuns(path: string) {
  return path.split(/(\{[^{}]+\})/u).filter(Boolean).map(run => ({
    text: run.replace(/[/_.?&=-]/gu, "$&\u200B"),
    param: /^\{[^{}]+\}$/u.test(run),
  }));
}

export function fieldLabel(name: string, item: SchemaDisplayItem, requiredWord: string) {
  return [name, item.type, item.location, item.required && requiredWord].filter(Boolean).join(", ");
}

export function startsOpen(depth: number) {
  return depth < 2;
}

export function childrenOf(item: SchemaDisplayItem, name: string): readonly SchemaDisplayItem[] {
  if (item.properties?.length) return item.properties;
  return item.items ? [{ ...item.items, name: name + "[]" }] : [];
}
