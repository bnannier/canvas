export function hasValue(value: unknown): boolean {
  return value !== undefined && value !== "";
}

export function formatToolValue(value: unknown): { text: string; json: boolean } {
  if (typeof value === "string") return { text: value, json: false };
  try {
    const text = JSON.stringify(value, null, 2);
    if (text !== undefined) return { text, json: true };
  } catch {
    // Cycles and BigInt are valid tool data but have no JSON representation.
  }
  try {
    return { text: String(value), json: false };
  } catch {
    return { text: "[Unprintable value]", json: false };
  }
}
