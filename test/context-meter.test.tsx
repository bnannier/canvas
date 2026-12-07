import { afterEach, expect, it, jest, mock } from "bun:test";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { Button } from "../src/atoms/button/button.tsx";
import { ContextMeter, type ContextMeterProps } from "../src/molecules/context-meter/context-meter.tsx";
import { ChatComposer } from "../src/organisms/chat/chat.tsx";
import { HOVER_OPENING } from "../src/style/hover-opening.ts";
import { ThemeProvider } from "../src/style/theme.tsx";
import { hoverCapability } from "./hover-capability.ts";
import { layoutEntrance } from "./entrance-layout.ts";

afterEach(() => { cleanup(); jest.useRealTimers(); mock.restore(); });
const items = [{ label: "Input", value: 8420 }, { label: "Output", value: 2240 }, { label: "Reasoning", value: 980, nested: true }];
const meter = (props: Partial<ContextMeterProps> = {}) => <ThemeProvider solid>
  <ContextMeter used={10660} limit={128000} items={items} {...props} />
</ThemeProvider>;

function reveal(role: "group" | "dialog") {
  const panel = screen.getByRole(role, { hidden: true });
  layoutEntrance(panel, { width: 280, height: 160 });
  return panel;
}

it("focus previews the breakdown and Escape closes it with focus on the meter", () => {
  hoverCapability(true);
  render(meter({ children: <Button>New chat</Button> }));
  const trigger = screen.getByRole("button", { name: "8% context" });
  expect(trigger.getAttribute("aria-haspopup")).toBe("dialog");
  expect(trigger.getAttribute("aria-expanded")).toBe("false");
  act(() => trigger.focus());
  const panel = within(reveal("group"));
  expect(document.activeElement).toBe(trigger);
  expect(panel.getByText("Context")).toBeTruthy();
  expect(panel.getByText("10.7k of 128k tokens")).toBeTruthy();
  expect(panel.getByRole("progressbar", { name: "Context used" }).getAttribute("aria-valuenow")).toBe("8");
  const rows = within(panel.getByRole("list", { name: "Context breakdown" })).getAllByRole("listitem");
  expect(rows.map(row => row.textContent)).toEqual(["Input8.4k", "Output2.2k", "Reasoning980"]);
  expect(rows[2]!.style.paddingInlineStart || rows[2]!.style.paddingLeft).toBe("12px");
  act(() => panel.getByRole("button", { name: "New chat" }).focus());
  fireEvent.keyDown(document, { key: "Escape" });
  expect(screen.queryByRole("group", { hidden: true })).toBeNull();
  expect(document.activeElement).toBe(trigger);
});

it("where no pointer hovers a press opens the breakdown as a dialog", () => {
  hoverCapability(false);
  render(meter());
  const trigger = screen.getByRole("button", { name: "8% context" });
  act(() => trigger.focus());
  expect(screen.queryByText("Context")).toBeNull();
  fireEvent.click(trigger);
  const panel = reveal("dialog");
  expect(screen.getByRole("dialog", { name: "Context" })).toBe(panel);
  fireEvent.click(trigger);
  expect(screen.getByRole("dialog", { name: "Context" })).toBe(panel);
});

it("holds a hover preview while the pointer crosses onto its card", () => {
  hoverCapability(true);
  jest.useFakeTimers();
  render(meter());
  const trigger = screen.getByRole("button");
  fireEvent.pointerOver(trigger, { pointerType: "mouse" });
  expect(screen.queryByText("Context")).toBeNull();
  act(() => jest.advanceTimersByTime(HOVER_OPENING.openDelay));
  const panel = reveal("group");
  fireEvent.pointerOut(trigger, { pointerType: "mouse" });
  fireEvent.pointerOver(panel, { pointerType: "mouse" });
  act(() => jest.advanceTimersByTime(HOVER_OPENING.closeDelay));
  expect(screen.getByRole("group", { name: "Context" })).toBe(panel);
});

it("updates the count, tone and status in an open card without losing disclosure", () => {
  hoverCapability(false);
  const { rerender } = render(meter({ warning: true, defaultOpen: true, used: 117760 }));
  reveal("dialog");
  expect(screen.getByRole("button", { name: "92% context, nearly full" }).textContent).toBe("92% context");
  expect(screen.getByText("Nearly full")).toBeTruthy();
  rerender(meter({ used: 140000, full: true, warning: true, formatValue: value => String(value) }));
  expect(screen.getByRole("button", { name: "100% context, full" }).textContent).toBe("100% context");
  expect(screen.getByText("140000 of 128000 tokens")).toBeTruthy();
  expect(screen.getByRole("progressbar", { name: "Context used" }).getAttribute("aria-valuenow")).toBe("100");
  expect(screen.getByText("Full")).toBeTruthy();
  expect(screen.getByText("8420")).toBeTruthy();
  rerender(meter({ items: [], accessibilityLabel: "Usage" }));
  expect(screen.getByRole("button", { name: "Usage" })).toBeTruthy();
  expect(screen.queryByRole("list")).toBeNull();
  expect(screen.getByText("8%")).toBeTruthy();
});

it("reports controlled changes and disables both preview and press", () => {
  hoverCapability(true);
  const change = mock();
  const { rerender } = render(meter({ open: false, onOpenChange: change }));
  fireEvent.click(screen.getByRole("button"));
  expect(change.mock.calls).toEqual([[true]]);
  expect(screen.queryByText("Context")).toBeNull();
  rerender(meter({ open: true, onOpenChange: change }));
  reveal("dialog");
  fireEvent.keyDown(document, { key: "Escape" });
  expect(change.mock.calls.at(-1)).toEqual([false]);
  rerender(meter({ open: true, disabled: true, onOpenChange: change }));
  const disabled = screen.getByRole("button", { name: "8% context" });
  expect(disabled.tabIndex).toBe(-1);
  fireEvent.click(disabled);
  expect(screen.queryByText("Context")).toBeNull();
  expect(change.mock.calls).toHaveLength(2);
});

it("sits between Attach and Send in the composer tools row", () => {
  render(<ThemeProvider><ChatComposer value="Draft" onChangeText={() => {}} onAttach={() => {}} onSend={() => {}}
    tools={<ContextMeter used={10660} limit={128000} />} /></ThemeProvider>);
  const buttons = screen.getAllByRole("button");
  expect(buttons.map(button => button.getAttribute("aria-label"))).toEqual(["Attach files", "8% context", "Send message"]);
  expect(buttons[1]!.tabIndex).toBe(0);
});
