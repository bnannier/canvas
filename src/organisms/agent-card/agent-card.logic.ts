export function hasText(text?: string): text is string {
  return text !== undefined && text.length > 0;
}

export function schemaText(schema?: string | object): string | undefined {
  return typeof schema === "string" ? schema : JSON.stringify(schema, null, 2);
}

export function openNames(value?: string | readonly string[]): string[] {
  return (typeof value === "string" ? [value] : value ?? []).filter(Boolean);
}

export function accordionValue(names: readonly string[] | undefined, single: boolean) {
  if (!names) return undefined;
  return single ? names[0] ?? "" : [...names];
}
