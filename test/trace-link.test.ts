import { expect, it, spyOn } from "bun:test";
import { Linking, type GestureResponderEvent } from "react-native";
import { resetDevWarnings } from "../src/style/dev-warn.ts";
import { activateTraceLink, traceLinkUnavailable } from "../src/style/trace-link.ts";

function gestureEvent(): GestureResponderEvent {
  return {
    defaultPrevented: false,
    nativeEvent: {},
    preventDefault() {
      this.defaultPrevented = true;
    },
  } as GestureResponderEvent;
}

it("activates native internal links through the app's handler", () => {
  const open = spyOn(Linking, "openURL").mockResolvedValue(undefined);
  const events: GestureResponderEvent[] = [];
  const onPress = (event: GestureResponderEvent) => events.push(event);
  const link = { href: "/guide", onPress };
  try {
    for (const os of ["ios", "android"] as const) {
      const event = gestureEvent();
      expect(traceLinkUnavailable(link, os)).toBe(false);
      activateTraceLink(link, event, os);
      expect(events.at(-1)).toBe(event);
    }
    expect(events).toHaveLength(2);
    expect(open).not.toHaveBeenCalled();
  } finally {
    open.mockRestore();
  }
});

it("opens a native external link after the app handler calls preventDefault", () => {
  const calls: string[] = [];
  const href = "https://example.com/guide";
  const open = spyOn(Linking, "openURL").mockImplementation(async () => {
    calls.push("open");
  });
  try {
    for (const os of ["ios", "android"] as const) {
      calls.length = 0;
      open.mockClear();
      const event = gestureEvent();
      const onPress = (received: GestureResponderEvent) => {
        expect(received).toBe(event);
        calls.push("press");
        received.preventDefault();
      };
      const link = { href, external: true };
      expect(traceLinkUnavailable(link, os)).toBe(false);
      activateTraceLink({ ...link, onPress }, event, os);
      expect(event.defaultPrevented).toBe(true);
      expect(calls).toEqual(["press", "open"]);
      expect(open).toHaveBeenCalledTimes(1);
      expect(open).toHaveBeenCalledWith(href);
    }
  } finally {
    open.mockRestore();
  }
});

it("reports a rejected native external launch in development", async () => {
  resetDevWarnings();
  const warn = spyOn(console, "warn").mockImplementation(() => {});
  const open = spyOn(Linking, "openURL").mockRejectedValue(new Error("Unavailable"));
  try {
    const href = "https://example.com/guide";
    await activateTraceLink({ href, external: true }, gestureEvent(), "ios");
    expect(open).toHaveBeenCalledWith(href);
    expect(warn).toHaveBeenCalledWith(expect.stringMatching(/TraceLine.*(?:open|launch)/i));
  } finally {
    open.mockRestore();
    warn.mockRestore();
  }
});
