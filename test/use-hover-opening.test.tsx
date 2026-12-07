import { afterEach, expect, it, jest, mock } from "bun:test";
import { act, cleanup, renderHook } from "@testing-library/react";
import { useState } from "react";
import { HOVER_OPENING, useHoverOpening } from "../src/style/hover-opening.ts";

afterEach(() => { cleanup(); jest.useRealTimers(); });

function harness(initialOpen = false) {
  jest.useFakeTimers();
  const change = mock();
  const hook = renderHook(({ enabled }) => {
    const [open, setOpen] = useState(initialOpen);
    const hover = useHoverOpening({ enabled, open, onRequest: value => { change(value); setOpen(value); } });
    return { ...hover, open, setOpen };
  }, { initialProps: { enabled: true } });
  const hold = (place: "trigger" | "card", event: "onFocus" | "onBlur" | "onPointerEnter" | "onPointerLeave", pointerType = "mouse") =>
    act(() => hook.result.current[place][event]?.({ nativeEvent: { pointerType } } as never));
  const advance = (ms: number) => act(() => jest.advanceTimersByTime(ms));
  return { ...hook, hold, advance, change };
}

it("waits for a resting pointer and ignores touch and a passing pointer", () => {
  const h = harness();
  h.hold("trigger", "onPointerEnter", "touch");
  h.advance(HOVER_OPENING.openDelay);
  h.hold("trigger", "onPointerEnter");
  h.advance(HOVER_OPENING.openDelay - 1);
  h.hold("trigger", "onPointerLeave");
  h.advance(HOVER_OPENING.openDelay);
  expect(h.change).not.toHaveBeenCalled();
  h.hold("trigger", "onPointerEnter", "pen");
  h.advance(HOVER_OPENING.openDelay);
  expect(h.result.current.previewing).toBe(true);
});

it("holds a preview across the gap and while focus stays in the card", () => {
  const h = harness();
  h.hold("trigger", "onFocus");
  h.hold("trigger", "onBlur");
  h.advance(HOVER_OPENING.closeDelay - 1);
  h.hold("card", "onPointerEnter");
  h.hold("card", "onFocus");
  h.hold("card", "onPointerLeave");
  h.advance(HOVER_OPENING.closeDelay);
  expect(h.result.current.previewing).toBe(true);
  h.hold("card", "onBlur");
  h.advance(HOVER_OPENING.closeDelay);
  expect(h.change.mock.calls).toEqual([[true], [false]]);
});

it("suppresses returning focus after Escape until the trigger blurs", () => {
  const h = harness();
  h.hold("trigger", "onFocus");
  act(() => h.result.current.setOpen(false));
  h.hold("trigger", "onFocus");
  expect(h.result.current.open).toBe(false);
  h.hold("trigger", "onBlur");
  h.hold("trigger", "onFocus");
  expect(h.result.current.previewing).toBe(true);
});

it("leaves an app-opened or pressed-open panel alone and suppresses restored focus", () => {
  const h = harness(true);
  h.hold("trigger", "onPointerEnter");
  h.hold("trigger", "onPointerLeave");
  h.advance(HOVER_OPENING.closeDelay);
  expect(h.result.current.open).toBe(true);
  expect(h.result.current.previewing).toBe(false);
  act(() => h.result.current.setOpen(false));
  h.hold("trigger", "onFocus");
  expect(h.change).not.toHaveBeenCalled();
});

it("closes a preview when hover goes away and cancels pending work on unmount", () => {
  const h = harness();
  h.hold("trigger", "onFocus");
  h.rerender({ enabled: false });
  expect(h.change.mock.calls).toEqual([[true], [false]]);
  h.rerender({ enabled: true });
  h.hold("trigger", "onPointerEnter");
  h.unmount();
  h.advance(HOVER_OPENING.openDelay);
  expect(h.change).toHaveBeenCalledTimes(2);
});
