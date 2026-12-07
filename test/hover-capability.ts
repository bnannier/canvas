import { spyOn } from "bun:test";
import { act } from "@testing-library/react";

/** Stub only the live hover query, retaining the viewport and preference defaults. */
export function hoverCapability(initial: boolean) {
  let matches = initial;
  const listeners = new Set<(value: { matches: boolean }) => void>();
  const original = window.matchMedia.bind(window);
  const spy = spyOn(window, "matchMedia").mockImplementation(query => query !== "(hover: hover)" ? original(query) : ({
    matches, media: query,
    addEventListener: (_: string, listener: (value: { matches: boolean }) => void) => listeners.add(listener),
    removeEventListener: (_: string, listener: (value: { matches: boolean }) => void) => listeners.delete(listener),
  } as unknown as MediaQueryList));
  return { restore: () => spy.mockRestore(), flip: () => act(() => {
    matches = !matches;
    for (const listener of listeners) listener({ matches });
  }) };
}
