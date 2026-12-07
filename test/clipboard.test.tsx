import { afterEach, beforeEach, expect, jest, mock, spyOn, test } from "bun:test";
import { act, cleanup, renderHook } from "@testing-library/react";
import { AccessibilityInfo } from "react-native";
import { COPY_FEEDBACK_MS, useCopy, writeClipboard } from "../src/style/clipboard.ts";
import { resetDevWarnings } from "../src/style/dev-warn.ts";
import { ThemeProvider } from "../src/style/theme.tsx";

const originalClipboard = Object.getOwnPropertyDescriptor(navigator, "clipboard");
let announce: ReturnType<typeof spyOn>;
let warning: ReturnType<typeof spyOn>;

function setClipboard(writeText?: (text: string) => Promise<void>) {
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: writeText ? { writeText } : undefined,
  });
}

function setup() {
  return renderHook(() => useCopy("ClipboardTest"), { wrapper: ThemeProvider });
}

function advance(ms: number) {
  act(() => { jest.advanceTimersByTime(ms); });
}

beforeEach(() => {
  resetDevWarnings();
  jest.useFakeTimers();
  setClipboard();
  announce = spyOn(AccessibilityInfo, "announceForAccessibility").mockImplementation(() => {});
  warning = spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
  cleanup();
  announce.mockRestore();
  warning.mockRestore();
  jest.useRealTimers();
  if (originalClipboard) Object.defineProperty(navigator, "clipboard", originalClipboard);
  else Reflect.deleteProperty(navigator, "clipboard");
  resetDevWarnings();
});

test("returns null without a backend and announces immediate failure", () => {
  expect(writeClipboard("text")).toBeNull();
  const { result } = setup();
  act(() => result.current.copy("text", false));
  expect(result.current.state).toBe("failed");
  expect(announce.mock.calls).toEqual([["Copy failed"]]);
  expect(warning).toHaveBeenCalledTimes(1);
  expect(warning.mock.calls[0]?.[0]).toMatch(/<ClipboardTest \/>.*expo-clipboard/);
  advance(2000);
  expect(result.current.state).toBe("idle");
});

test("writes synchronously and announces copied once before resetting at two seconds", async () => {
  const writeText = mock(() => Promise.resolve());
  setClipboard(writeText);
  const { result } = setup();
  expect(COPY_FEEDBACK_MS).toBe(2000);
  act(() => result.current.copy("text", false));
  expect(writeText.mock.calls).toEqual([["text"]]);
  expect(result.current.state).toBe("copied");
  await act(async () => {});
  expect(announce.mock.calls).toEqual([["Copied"]]);
  advance(1999);
  expect(result.current.state).toBe("copied");
  advance(1);
  expect(result.current.state).toBe("idle");
  expect(announce.mock.calls).toEqual([["Copied"]]);
});

test("a rejected write announces failure once and starts a fresh feedback window", async () => {
  let refuse!: (error: Error) => void;
  setClipboard(() => new Promise<void>((_, reject) => { refuse = reject; }));
  const { result } = setup();
  act(() => result.current.copy("text", false));
  expect(result.current.state).toBe("copied");
  advance(1000);
  await act(async () => { refuse(new Error("permission denied")); });
  expect(result.current.state).toBe("failed");
  expect(announce.mock.calls).toEqual([["Copied"], ["Copy failed"]]);
  advance(1999);
  expect(result.current.state).toBe("failed");
  advance(1);
  expect(result.current.state).toBe("idle");
});

test("a synchronously throwing backend resolves false", async () => {
  setClipboard(() => { throw new Error("permission denied"); });
  expect(await writeClipboard("text")).toBe(false);
});

test("a caller-handled copy stays copied when the backend refuses", async () => {
  const writeText = mock(() => Promise.reject(new Error("permission denied")));
  setClipboard(writeText);
  const { result } = setup();
  await act(async () => result.current.copy("text", true));
  expect(writeText.mock.calls).toEqual([["text"]]);
  expect(result.current.state).toBe("copied");
  expect(announce.mock.calls).toEqual([["Copied"]]);
  expect(warning).not.toHaveBeenCalled();
});

test("a second press restarts feedback and supersedes the first write", async () => {
  let refuse!: (error: Error) => void;
  setClipboard(text => text === "first"
    ? new Promise<void>((_, reject) => { refuse = reject; })
    : Promise.resolve());
  const { result } = setup();
  act(() => result.current.copy("first", false));
  advance(1000);
  act(() => result.current.copy("second", false));
  await act(async () => { refuse(new Error("old request")); });
  advance(1999);
  expect(result.current.state).toBe("copied");
  expect(announce.mock.calls).toEqual([["Copied"], ["Copied"]]);
  advance(1);
  expect(result.current.state).toBe("idle");
});

test("unmount clears the feedback timer and ignores a late refusal", async () => {
  let refuse!: (error: Error) => void;
  setClipboard(() => new Promise<void>((_, reject) => { refuse = reject; }));
  const { result, unmount } = setup();
  const timers = jest.getTimerCount();
  act(() => result.current.copy("text", false));
  expect(jest.getTimerCount()).toBe(timers + 1);
  unmount();
  expect(jest.getTimerCount()).toBe(timers);
  await act(async () => { refuse(new Error("late request")); });
  expect(announce.mock.calls).toEqual([["Copied"]]);
});
