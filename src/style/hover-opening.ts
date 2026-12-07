import { useEffect, useRef, useState } from "react";
import type { PressableProps, ViewProps } from "react-native";
import { useIsomorphicLayoutEffect } from "./use-isomorphic-layout-effect.js";

export const HOVER_OPENING = { openDelay: 150, closeDelay: 100 } as const;

export interface HoverOpeningOptions {
  enabled: boolean;
  open: boolean;
  onRequest: (open: boolean) => void;
}

export type HoverOpeningHandlers = Pick<PressableProps, "onPointerEnter" | "onPointerLeave" | "onFocus" | "onBlur">;
export interface HoverOpening {
  previewing: boolean;
  /** A preview control owns keyboard focus and can return it on Escape. */
  cardFocused: boolean;
  trigger: HoverOpeningHandlers & Pick<ViewProps, "onPointerDown" | "onPointerUp" | "onPointerCancel">;
  card: HoverOpeningHandlers;
}

/** Track the pointer and keyboard independently across the trigger and its portalled panel. */
export function useHoverOpening({ enabled, open, onRequest }: HoverOpeningOptions): HoverOpening {
  const [preview, setPreview] = useState(false);
  const [cardFocused, setCardFocused] = useState(false);
  const state = useRef({ open, enabled, onRequest, suppressFocus: false, pressing: false, held: new Set<string>() }).current;
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  function cancel() {
    clearTimeout(timer.current);
    timer.current = undefined;
  }
  useIsomorphicLayoutEffect(() => {
    const opened = !state.open && open;
    const closed = state.open && !open;
    state.open = open;
    state.enabled = enabled;
    state.onRequest = onRequest;
    if (closed || !enabled) {
      cancel();
      state.suppressFocus = closed && (!preview || state.held.has("trigger-focus") || cardFocused);
      state.held.clear();
      if (!enabled && open && preview) onRequest(false);
      setPreview(false);
      setCardFocused(false);
    } else if (opened) {
      cancel();
    } else if (!open && preview) {
      // A controlled owner may decline a request. Its next, independent opening
      // must still take the ordinary dismissable presentation.
      setPreview(false);
    }
  }, [enabled, open, onRequest, preview, state, cardFocused]);
  useEffect(() => cancel, []);

  function show() {
    if (!state.enabled || state.open) return;
    setPreview(true);
    state.onRequest(true);
  }
  function enter(key: string, trigger: boolean, focus: boolean) {
    if (!enabled) return;
    cancel();
    state.held.add(key);
    if (!trigger || open) return;
    if (focus) {
      if (!state.pressing && !state.suppressFocus) show();
    } else timer.current = setTimeout(show, HOVER_OPENING.openDelay);
  }
  function leave(key: string) {
    if (!enabled) return;
    if (key === "trigger-focus") {
      state.suppressFocus = false;
      state.pressing = false;
    }
    state.held.delete(key);
    if (state.held.size) return;
    cancel();
    if (open && preview) timer.current = setTimeout(() => {
      if (state.enabled && state.open && !state.held.size) state.onRequest(false);
    }, HOVER_OPENING.closeDelay);
  }
  function handlers(place: "card" | "trigger"): HoverOpeningHandlers {
    const pointer = place + "-pointer";
    const focus = place + "-focus";
    return {
      onPointerEnter: e => { if (e.nativeEvent.pointerType !== "touch") enter(pointer, place === "trigger", false); },
      onPointerLeave: e => { if (e.nativeEvent.pointerType !== "touch") leave(pointer); },
      onFocus: () => {
        if (place === "card") setCardFocused(true);
        enter(focus, place === "trigger", true);
      },
      onBlur: () => {
        if (place === "card") setCardFocused(false);
        leave(focus);
      },
    };
  }
  return {
    previewing: enabled && open && preview,
    cardFocused,
    trigger: {
      ...handlers("trigger"),
      // Mouse and touch focus their target between pointer-down and click. Let the
      // click open the dismissable form if a preview was not already showing.
      onPointerDown: () => { state.pressing = true; cancel(); },
      onPointerUp: () => { state.pressing = false; },
      onPointerCancel: () => { state.pressing = false; },
    },
    card: handlers("card"),
  };
}
