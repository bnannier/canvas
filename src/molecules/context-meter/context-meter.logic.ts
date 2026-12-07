import { formatCompact } from "../../charts/shared/chart-math.js";

export type ContextState = "default" | "warning" | "full";

export function contextPercent(used: number, limit: number): number {
  if (!Number.isFinite(used) || !Number.isFinite(limit) || used <= 0 || limit <= 0) return 0;
  if (used >= limit) return 100;
  return Math.min(99, Math.max(1, Math.round(used / limit * 100)));
}

export function contextLabel(percent: number, state: ContextState, named: boolean): string {
  const label = `${percent}% context`;
  if (!named || state === "default") return label;
  return label + (state === "full" ? ", full" : ", nearly full");
}

export function contextTotals(used: number, limit: number, format = formatCompact): string {
  return `${format(used)} of ${format(limit)} tokens`;
}

export { formatCompact };
