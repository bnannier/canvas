import { Children, type ReactNode } from "react";

export function versionsOf(children: ReactNode) {
  return Children.toArray(children);
}

export function clampVersion(value: number, count: number): number {
  return Math.max(0, Math.min(count - 1, Math.trunc(value) || 0));
}

export function stepVersion(current: number, delta: 1 | -1, count: number, loop: boolean): number {
  if (count < 2) return 0;
  return loop ? (current + delta + count) % count : clampVersion(current + delta, count);
}

export function defaultCount(position: number, count: number): string {
  return position + " of " + count;
}
