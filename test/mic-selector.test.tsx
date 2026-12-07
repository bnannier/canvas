import { afterEach, expect, it, mock } from "bun:test";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MicSelector, type MicSelectorProps } from "../src/organisms/mic-selector/mic-selector.tsx";
import { ThemeProvider } from "../src/style/theme.tsx";

afterEach(cleanup);
const devices = [{ deviceId: "a", label: "Studio (046d:0ab7)" }, { deviceId: "b", label: "" }];
const component = (props: Partial<MicSelectorProps>) =>
  <ThemeProvider><MicSelector devices={devices} {...props} /></ThemeProvider>;
const trigger = () => screen.getByRole("button", { name: /^Microphone,/ });
const field = () => screen.getByRole("textbox", { name: "Search microphones" });
function measure(width: number) {
  const anchor = trigger().parentElement!.parentElement as HTMLElement & { __reactLayoutHandler: (event: unknown) => void };
  act(() => anchor.__reactLayoutHandler({ nativeEvent: { layout: { width, height: 40, x: 0, y: 0 } } }));
}

it("picking a device reports its id, closes and returns focus to the trigger", async () => {
  const onValueChange = mock();
  render(component({ onValueChange }));
  act(() => trigger().focus());
  fireEvent.click(trigger());
  await waitFor(() => expect(document.activeElement === field()).toBe(true));
  fireEvent.change(field(), { target: { value: "0AB7" } });
  fireEvent.keyDown(field(), { key: "Enter" });
  expect(onValueChange.mock.calls).toEqual([["a"]]);
  expect(trigger().getAttribute("aria-label")).toBe("Microphone, Studio");
  expect(trigger().getAttribute("aria-expanded")).toBe("false");
  await waitFor(() => expect(document.activeElement === trigger()).toBe(true));
});
it("the permission row asks the app for access and keeps the list open", () => {
  const ask = mock(), pick = mock();
  render(component({ defaultOpen: true, askPermission: true, onRequestPermission: ask, onValueChange: pick }));
  fireEvent.change(field(), { target: { value: "missing" } });
  fireEvent.keyDown(field(), { key: "Enter" });
  expect(ask).toHaveBeenCalledTimes(1);
  expect(pick).not.toHaveBeenCalled();
  expect(trigger().getAttribute("aria-expanded")).toBe("true");
});
it("a refused permission row asks again", async () => {
  const ask = mock();
  render(component({ askPermission: true, denied: true, defaultOpen: true, onRequestPermission: ask }));
  const row = screen.getByRole("option", { name: "Couldn't access the microphone" });
  act(() => row.focus());
  fireEvent.click(row);
  await waitFor(() => expect(document.activeElement === field()).toBe(true));
  expect(ask).toHaveBeenCalledTimes(1);
  expect(trigger().getAttribute("aria-expanded")).toBe("true");
});
it("a new device list re-renders the open list and keeps a valid highlight and the focus", async () => {
  const view = render(component({ defaultOpen: true }));
  await waitFor(() => expect(document.activeElement === field()).toBe(true));
  fireEvent.keyDown(field(), { key: "ArrowDown" });
  view.rerender(component({ defaultOpen: true, devices: [{ deviceId: "c", label: "Headset" }] }));
  expect(screen.getByRole("option", { name: "Headset" }).id).toBe(field().getAttribute("aria-activedescendant"));
  expect(document.activeElement === field()).toBe(true);
});
it("an unplugged choice shows the placeholder, keeps the value and is named again when it returns, with no report", () => {
  const onValueChange = mock();
  const view = render(component({ defaultValue: "a", onValueChange }));
  view.rerender(component({ devices: [], defaultValue: "a", onValueChange }));
  expect(trigger().getAttribute("aria-label")).toBe("Microphone, Select microphone");
  view.rerender(component({ devices, defaultValue: "a", onValueChange }));
  expect(trigger().getAttribute("aria-label")).toBe("Microphone, Studio");
  expect(onValueChange).not.toHaveBeenCalled();
});
it("picking the chosen device closes without reporting", () => {
  const onValueChange = mock();
  render(component({ defaultValue: "a", defaultOpen: true, onValueChange }));
  const option = screen.getByRole("option", { name: /Studio/ });
  expect(option.getAttribute("aria-checked")).toBe("true");
  fireEvent.click(option);
  expect(trigger().getAttribute("aria-expanded")).toBe("false");
  expect(onValueChange).not.toHaveBeenCalled();
});
it("opening asks for nothing", () => {
  const onRequestPermission = mock();
  render(component({ askPermission: true, onRequestPermission }));
  fireEvent.click(trigger());
  expect(screen.getByRole("option", { name: "Allow microphone access" })).toBeDefined();
  expect(onRequestPermission).not.toHaveBeenCalled();
});
it("the level bar is as wide as the trigger and hidden from assistive tech", () => {
  render(component({ level: 0.45 }));
  measure(305);
  const bar = screen.getByRole("progressbar", { hidden: true });
  expect(screen.queryByRole("progressbar")).toBeNull();
  expect(bar.closest('[aria-hidden="true"]')?.parentElement === trigger().parentElement?.parentElement?.parentElement).toBe(true);
  expect(bar.closest<HTMLElement>('[aria-hidden="true"]')?.style.width).toBe("100%");
});
it("unsupported disables the trigger and names why", () => {
  render(component({ unsupported: true, defaultOpen: true }));
  expect(trigger().getAttribute("aria-label")).toBe("Microphone, not available");
  expect(trigger().getAttribute("aria-disabled")).toBe("true");
  expect(screen.queryByRole("dialog")).toBeNull();
});
it("pending with no devices shows Looking for microphones", () => {
  render(component({ pending: true, devices: [], defaultOpen: true }));
  expect(screen.getByText("Looking for microphones")).toBeDefined();
});
it("the list is at least 256 wide and as wide as a wider trigger", () => {
  render(component({ defaultOpen: true }));
  for (const [triggerWidth, panelWidth] of [[130, 256], [382, 382]]) {
    measure(triggerWidth);
    expect(screen.getByRole("dialog").closest(`[style*="width: ${panelWidth}px"]`)).not.toBeNull();
  }
});
it("accepts device objects with extra fields", () => {
  const inputs = [{ deviceId: "__permission", label: "USB input", kind: "audioinput", groupId: "one" }];
  const onValueChange = mock();
  render(component({ devices: inputs, defaultOpen: true, askPermission: true, onValueChange }));
  fireEvent.click(screen.getByRole("option", { name: "USB input" }));
  expect(onValueChange.mock.calls).toEqual([["__permission"]]);
});
