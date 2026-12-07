import { afterEach, expect, it, jest, mock, spyOn } from "bun:test";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Popover } from "../src/atoms/popover/popover.tsx";
import { createRef, useState } from "react";
import { Button } from "../src/atoms/button/button.tsx";
import { resetDevWarnings } from "../src/style/dev-warn.ts";
import { ThemeProvider } from "../src/style/theme.tsx";
import { HOVER_OPENING } from "../src/style/hover-opening.ts";
import { hoverCapability } from "./hover-capability.ts";
import { layoutEntrance } from "./entrance-layout.ts";

afterEach(() => { cleanup(); jest.useRealTimers(); mock.restore(); });

it("a hover or a focus opens a preview that takes no focus and closes when both leave", () => {
  hoverCapability(true);
  jest.useFakeTimers();
  render(<ThemeProvider><Popover opensOnHover trigger="Details" title="Title" actionLabel="Done" /></ThemeProvider>);
  const trigger = screen.getByRole("button", { name: "Details" });
  act(() => trigger.focus());
  const panel = screen.getByRole("group", { hidden: true });
  layoutEntrance(panel, { width: 280, height: 100 });
  expect(document.activeElement).toBe(trigger);
  fireEvent.click(trigger);
  expect(screen.queryByRole("dialog", { hidden: true })).toBeNull();
  act(() => screen.getByRole("button", { name: "Done" }).focus());
  act(() => jest.advanceTimersByTime(HOVER_OPENING.closeDelay));
  expect(screen.queryByRole("group", { name: "Title" })).toBe(panel);
  act(() => (document.activeElement as HTMLElement).blur());
  act(() => jest.advanceTimersByTime(HOVER_OPENING.closeDelay));
  expect(screen.queryByRole("group", { hidden: true })).toBeNull();
  act(() => trigger.focus());
  fireEvent.keyDown(document, { key: "Escape" });
  expect(screen.queryByRole("group", { hidden: true })).toBeNull();
  expect(document.activeElement).toBe(trigger);
  fireEvent.click(trigger);
  expect(screen.getByRole("dialog", { hidden: true })).toBeTruthy();
});

it("a touch device opens the usual dialog on press", () => {
  hoverCapability(false);
  render(<ThemeProvider><Popover opensOnHover trigger="Open" title="Title" /></ThemeProvider>);
  const trigger = screen.getByRole("button");
  act(() => trigger.focus());
  expect(screen.queryByRole("group", { hidden: true })).toBeNull();
  fireEvent.click(trigger);
  expect(screen.getByRole("dialog", { hidden: true })).toBeTruthy();
});

it("a quick pointer press on a closed trigger opens the dismissable dialog", () => {
  hoverCapability(true);
  render(<ThemeProvider><Popover opensOnHover trigger="Open" title="Title" /></ThemeProvider>);
  const trigger = screen.getByRole("button");
  fireEvent.pointerDown(trigger, { pointerType: "mouse" });
  act(() => trigger.focus());
  fireEvent.pointerUp(trigger, { pointerType: "mouse" });
  fireEvent.click(trigger);
  const panel = screen.getByRole("dialog", { hidden: true });
  layoutEntrance(panel, { width: 280, height: 100 });
  expect(document.activeElement).toBe(panel);
  fireEvent.keyDown(document, { key: "Escape" });
  expect(screen.queryByRole("group", { hidden: true })).toBeNull();
  expect(document.activeElement).toBe(trigger);
});

it("Escape from a preview action returns focus to the trigger", () => {
  hoverCapability(true);
  render(<ThemeProvider><Popover opensOnHover trigger="Details" title="Title" actionLabel="Done" /></ThemeProvider>);
  const trigger = screen.getByRole("button", { name: "Details" });
  act(() => trigger.focus());
  layoutEntrance(screen.getByRole("group", { hidden: true }), { width: 280, height: 100 });
  act(() => screen.getByRole("button", { name: "Done" }).focus());
  fireEvent.keyDown(document, { key: "Escape" });
  expect(document.activeElement === trigger).toBe(true);
  expect(screen.queryByRole("group", { hidden: true }) === null).toBe(true);
});

it("reports both controlled changes and keeps the custom trigger's own button", () => {
  hoverCapability(true);
  const change = mock();
  function Example() {
    const [open, setOpen] = useState(false);
    return <Popover title="Panel" opensOnHover open={open} onOpenChange={next => { change(next); setOpen(next); }}
      trigger={<Button onPress={() => setOpen(true)}>Existing control</Button>} />;
  }
  render(<ThemeProvider><Example /></ThemeProvider>);
  expect(screen.getAllByRole("button")).toHaveLength(1);
  act(() => screen.getByRole("button", { name: "Existing control" }).focus());
  fireEvent.keyDown(document, { key: "Escape" });
  expect(change.mock.calls).toEqual([[true], [false]]);
});

it("warns for an uncontrolled press-only element or an external hover anchor", () => {
  resetDevWarnings();
  const warn = spyOn(console, "warn").mockImplementation(() => {});
  const { rerender } = render(<ThemeProvider><Popover trigger={<Button>Open</Button>} /></ThemeProvider>);
  rerender(<ThemeProvider><Popover opensOnHover anchorRef={createRef()} /></ThemeProvider>);
  const messages = warn.mock.calls.map(([s]) => String(s)).join("\n");
  expect(messages).toContain("controlled open state");
  expect(messages).toContain("a rendered trigger");
  expect(messages).toContain("title or accessibilityLabel");
});
