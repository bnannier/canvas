import { afterEach, expect, it, jest, mock, spyOn } from "bun:test";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AccessibilityInfo, Platform } from "react-native";
import { Artifact, type ArtifactProps } from "../src/organisms/artifact/artifact.tsx";
import { Text } from "../src/style/text.tsx";
import { ThemeProvider } from "../src/style/theme.tsx";
import { COPY_FEEDBACK_MS } from "../src/style/clipboard.ts";

afterEach(() => { cleanup(); jest.useRealTimers(); });
const panel = (props: Partial<ArtifactProps> = {}, glass = false) => (
  <ThemeProvider light glass={glass} solid={!glass}><Artifact title="Notes" {...props}><Text>Document</Text></Artifact></ThemeProvider>
);
const action = (name: string) => screen.getByRole("button", { name });
const body = () => screen.getByText("Document").parentElement!.parentElement!;
const layout = (element: Element, height: number) => {
  const host = element as Element & { __reactLayoutHandler: (event: unknown) => void };
  act(() => host.__reactLayoutHandler({ nativeEvent: { layout: { width: 300, height, x: 0, y: 0 } } }));
};

it("renders the title as a heading and names the region by it", () => {
  const view = render(panel());
  expect(screen.getByRole("heading", { name: "Notes" })).toBeTruthy();
  expect(screen.getByRole("region", { name: "Notes" })).toBeTruthy();
  view.rerender(panel({ accessibilityLabel: "Draft document" }));
  expect(screen.getByRole("region", { name: "Draft document" })).toBeTruthy();
  expect(body().getAttribute("aria-label")).toBe("Draft document");
});

it("shows Copy only with copyValue and reports the text to onCopy", () => {
  const onCopy = mock();
  const view = render(panel());
  expect(view.queryByRole("button")).toBeNull();
  view.rerender(panel({ copyValue: "", onCopy }));
  fireEvent.click(action("Copy"));
  expect(onCopy).not.toHaveBeenCalled();
  view.rerender(panel({ copyValue: "file contents", onCopy }));
  fireEvent.click(action("Copy"));
  expect(onCopy.mock.calls[0]?.[0]).toBe("file contents");
  expect(onCopy.mock.calls[0]?.[1]).toBeTruthy();
});

it("shows Copied for two seconds after a copy", () => {
  jest.useFakeTimers();
  render(panel({ copyLabel: "Copy notes", copyValue: "text", onCopy: () => {} }));
  fireEvent.click(action("Copy notes"));
  act(() => { jest.advanceTimersByTime(COPY_FEEDBACK_MS - 1); });
  expect(action("Copied")).toBeTruthy();
  act(() => { jest.advanceTimersByTime(1); });
  expect(action("Copy notes")).toBeTruthy();
});

it("renders actions in order after Copy and before Close", () => {
  const onPress = mock();
  render(panel({ copyValue: "text", actions: [{ icon: "download", label: "Download", onPress }, { icon: "share2", label: "Share", disabled: true, onPress }], onClose: () => {} }));
  expect(screen.getAllByRole("button").map(item => item.getAttribute("aria-label"))).toEqual(["Copy", "Download", "Share", "Close"]);
  fireEvent.click(action("Download"));
  fireEvent.click(action("Share"));
  expect(onPress.mock.calls).toHaveLength(1);
  expect(onPress.mock.calls[0]?.[0]).toBeTruthy();
});

it("disables Copy and every action while streaming, and keeps Close enabled", () => {
  const onPress = mock(), onClose = mock();
  render(panel({ streaming: true, copyValue: "Text", onCopy: onPress, actions: [{ label: "Download", icon: "download", onPress }], onClose }));
  fireEvent.click(action("Copy"));
  fireEvent.click(action("Download"));
  expect(onPress).not.toHaveBeenCalled();
  fireEvent.click(action("Close"));
  expect(onClose.mock.calls).toEqual([[]]);
});

it("marks the body busy while streaming", () => {
  const view = render(panel({ streaming: true }));
  expect(body().getAttribute("aria-busy")).toBe("true");
  view.rerender(panel());
  expect(body().getAttribute("aria-busy")).not.toBe("true");
});

it("shows Close only with onClose, named by closeLabel", () => {
  const view = render(panel({ closeLabel: "Close notes" }));
  expect(screen.queryByRole("button")).toBeNull();
  view.rerender(panel({ closeLabel: "Close notes", onClose: () => {} }));
  expect(action("Close notes")).toBeTruthy();
});

it("drops the body padding when flush", () => {
  const view = render(panel());
  expect(getComputedStyle(body().firstElementChild!).paddingTop).toBe("16px");
  view.rerender(panel({ flush: true }));
  expect(getComputedStyle(body().firstElementChild!).paddingTop).not.toBe("16px");
});

it("marks the description as a polite live region", () => {
  render(panel({ description: "Writing" }));
  expect(screen.getByText("Writing").closest('[aria-live="polite"]')).toBeTruthy();
});

it("announces the description on iOS when streaming changes", () => {
  const original = Platform.OS;
  const announce = spyOn(AccessibilityInfo, "announceForAccessibility").mockImplementation(() => {});
  try {
    Object.defineProperty(Platform, "OS", { configurable: true, value: "ios" });
    const view = render(panel({ description: "Ready" }));
    view.rerender(panel({ streaming: true, description: "Writing" }));
    view.rerender(panel({ streaming: true, description: "Writing chapter two" }));
    view.rerender(panel({ description: "Ready" }));
    expect(announce.mock.calls).toEqual([["Writing"], ["Ready"]]);
  } finally {
    Object.defineProperty(Platform, "OS", { configurable: true, value: original });
    announce.mockRestore();
  }
});

it("gives the body a tab stop only while it overflows", () => {
  render(panel());
  const scroller = body();
  layout(scroller, 120);
  layout(scroller.firstElementChild!, 110);
  expect(scroller.tabIndex).toBe(-1);
  layout(scroller.firstElementChild!, 180);
  expect(scroller.tabIndex).toBe(0);
  expect(scroller.getAttribute("aria-label")).toBe("Notes");
  layout(scroller, 200);
  expect(scroller.tabIndex).toBe(-1);
});

it("renders the same tree in solid and glass apart from the pane", () => {
  const view = render(panel({ description: "Ready" }));
  const bodyMarkup = body().outerHTML;
  view.rerender(panel({ description: "Ready" }, true));
  expect(screen.getByRole("heading", { name: "Notes" })).toBeTruthy();
  expect(body().outerHTML).toBe(bodyMarkup);
});
