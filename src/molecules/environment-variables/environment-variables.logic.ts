import type { EnvironmentVariablesItem } from "./environment-variables.shared.js";

export const MASK = "•".repeat(8);
type Copies = "copiesExport" | "copiesName" | null;

export function exportLine(name: string, value: string): string {
  return `export ${name}='${value.replace(/'/g, "'\\''")}'`;
}

export function copyText(item: EnvironmentVariablesItem, copies: Copies): string {
  if (item.copyValue !== undefined) return item.copyValue;
  if (copies === "copiesExport") return exportLine(item.name, item.value);
  return copies === "copiesName" ? item.name : item.value;
}

export function copyName(name: string, copies: Copies): string {
  if (copies === "copiesExport") return `Copy the export line for ${name}`;
  return copies === "copiesName" ? `Copy ${name}` : `Copy the value of ${name}`;
}

export function duplicateNames(items: readonly EnvironmentVariablesItem[]): Set<string> {
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const { name } of items) {
    if (seen.has(name)) duplicates.add(name);
    seen.add(name);
  }
  return duplicates;
}
