import { expect, test } from "bun:test";
import { deviceMatches, deviceName, micGroups, micTriggerName, splitUsbId } from "../src/organisms/mic-selector/mic-selector.logic.ts";

const devices = [{ deviceId: "a", label: "Studio Condenser (046d:0ab7)" }, { deviceId: "b", label: "" }];
test("only trailing USB identifiers split from the microphone name", () => {
  expect(splitUsbId(devices[0].label)).toEqual({ name: "Studio Condenser", usbId: "046d:0ab7" });
  for (const label of ["Headset (USB)", "Mic (1)", "Built-in", "Mix (046d:0ab7) Output"]) {
    expect(splitUsbId(label)).toEqual({ name: label, usbId: undefined });
  }
});
test("names and USB IDs are searchable, including the unnamed fallback", () => {
  expect(deviceName(devices[0], "Unnamed")).toBe("Studio Condenser");
  expect(deviceName(devices[1], "Unnamed")).toBe("Unnamed");
  for (const query of [" STUDIO ", "0AB7"]) expect(deviceMatches(devices[0], query, "Unnamed")).toBe(true);
  expect(deviceMatches(devices[1], "NAMED", "Unnamed")).toBe(true);
});
test("groups retain device identity and show the permission action regardless of the query", () => {
  const result = micGroups(devices, "", "b", { askPermission: true });
  expect(result[0].items).toEqual([{ id: "__permission", icon: "mic", label: "Allow microphone access" }]);
  expect(result[1].items.map(({ id, checked }) => [id, checked])).toEqual([["a", false], ["b", true]]);
  expect(result[1].items[0].shortcut).toBe("046d:0ab7");
  expect(micGroups(devices, "no match", "a", { askPermission: true, denied: true, deniedLabel: "Retry" }))
    .toEqual([{ items: [{ id: "__permission", icon: "circleAlert", label: "Retry" }] }]);
  expect(micGroups(devices, "no match", "a", {})).toEqual([]);
});
test("trigger names the input, the missing selection and the permission state", () => {
  const base = { purpose: "Microphone", placeholder: "Select microphone" };
  expect(micTriggerName(base)).toBe("Microphone, Select microphone");
  expect(micTriggerName({ ...base, chosen: "Studio Condenser" })).toBe("Microphone, Studio Condenser");
  expect(micTriggerName({ ...base, denied: true })).toBe("Microphone, Select microphone, microphone access is blocked");
  expect(micTriggerName({ ...base, denied: true, unsupported: true })).toBe("Microphone, not available");
});
