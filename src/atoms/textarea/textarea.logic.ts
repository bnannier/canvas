/** Round fractional text layout up so its last line remains visible. */
export function grownHeight(natural: number, floor: number, ceiling: number): number {
  return Math.max(floor, Math.min(ceiling, Math.ceil(natural)));
}

/** Keep the final empty line measurable when a draft ends in a newline. */
export function sizerText(text: string): string {
  return text + "\u200b";
}
