import { afterEach, describe, expect, it } from "bun:test";
import { act, cleanup, renderHook } from "@testing-library/react";
import { useLiveDisclosure, type LiveDisclosureOptions } from "../src/style/use-live-disclosure.ts";
import { ThemeProvider } from "../src/style/theme.tsx";

afterEach(cleanup);

function disclosure(options: LiveDisclosureOptions = {}) {
  const changes: boolean[] = [];
  const hook = renderHook((props: LiveDisclosureOptions) => useLiveDisclosure({
    ...props,
    onOpenChange: (open) => changes.push(open),
  }), { initialProps: options, wrapper: ThemeProvider });
  return { ...hook, changes };
}

describe("useLiveDisclosure", () => {
  it("starts closed without an initial choice and reports uncontrolled changes", () => {
    const { result, changes } = disclosure({ running: true });
    expect(result.current[0]).toBe(false);
    act(() => result.current[1](true));
    expect(result.current[0]).toBe(true);
    act(() => result.current[1](false));
    expect(result.current[0]).toBe(false);
    expect(changes).toEqual([true, false]);
  });

  it("tracks live work until the reader chooses and keeps a fold across later runs", () => {
    const { result, rerender, changes } = disclosure({ live: true });
    expect(result.current[0]).toBe(false);
    rerender({ live: true, running: true });
    expect(result.current[0]).toBe(true);
    rerender({ live: true, running: false });
    expect(result.current[0]).toBe(false);
    rerender({ live: true, running: true });
    expect(result.current[0]).toBe(true);
    expect(changes).toEqual([]);
    act(() => result.current[1](false));
    expect(result.current[0]).toBe(false);
    rerender({ live: true, running: false });
    rerender({ live: true, running: true });
    expect(result.current[0]).toBe(false);
    expect(changes).toEqual([false]);
  });

  it("uses defaultOpen as the initial fallback through a live run", () => {
    const { result, rerender, changes } = disclosure({ live: true, defaultOpen: true });
    expect(result.current[0]).toBe(true);
    rerender({ live: true, running: true, defaultOpen: false });
    expect(result.current[0]).toBe(true);
    rerender({ live: true, running: false, defaultOpen: false });
    expect(result.current[0]).toBe(true);
    expect(changes).toEqual([]);
    act(() => result.current[1](false));
    rerender({ live: true, running: true, defaultOpen: true });
    expect(result.current[0]).toBe(false);
    expect(changes).toEqual([false]);
  });

  it("reports controlled choices while open remains owned by the caller", () => {
    const { result, rerender, changes } = disclosure({ open: false, live: true, running: true, defaultOpen: true });
    expect(result.current[0]).toBe(false);
    act(() => result.current[1](true));
    expect(result.current[0]).toBe(false);
    rerender({ open: true, live: true, running: false });
    expect(result.current[0]).toBe(true);
    act(() => result.current[1](false));
    expect(result.current[0]).toBe(true);
    expect(changes).toEqual([true, false]);
  });
});
