import { MIC_TEXT } from "../../molecules/speech-input/speech-input.logic.js";
import type { CommandGroup } from "../command/command.js";
import type { MicSelectorDevice, MicSelectorProps } from "./mic-selector.shared.js";

export const MIC_SELECTOR_TEXT = {
  purpose: "Microphone", placeholder: "Select microphone", search: "Search microphones",
  empty: "No microphones found", looking: "Looking for microphones",
  denied: "Couldn't access the microphone", unknown: "Unknown microphone", unavailable: "not available",
} as const;

export function splitUsbId(label: string) {
  const match = /\s*\(([0-9a-f]{4}:[0-9a-f]{4})\)\s*$/i.exec(label);
  return { name: match ? label.slice(0, match.index) : label, usbId: match?.[1] };
}

export function deviceName(device: MicSelectorDevice, unknownLabel: string) {
  return splitUsbId(device.label).name.trim() || unknownLabel;
}

export function deviceMatches(device: MicSelectorDevice, query: string, unknownLabel: string) {
  const { name, usbId } = splitUsbId(device.label);
  const needle = query.trim().toLowerCase();
  return (name.trim() || unknownLabel).toLowerCase().includes(needle) || !!usbId?.toLowerCase().includes(needle);
}

export function micGroups(devices: readonly MicSelectorDevice[], query: string, value: string | undefined, {
  askPermission, denied, permissionLabel = MIC_TEXT.allow, deniedLabel = MIC_SELECTOR_TEXT.denied,
  unknownLabel = MIC_SELECTOR_TEXT.unknown,
}: Pick<MicSelectorProps, "askPermission" | "denied" | "permissionLabel" | "deniedLabel" | "unknownLabel">): CommandGroup[] {
  const groups: CommandGroup[] = [];
  if (askPermission) groups.push({ items: [{
    id: "__permission", icon: denied ? "circleAlert" : "mic", label: denied ? deniedLabel : permissionLabel,
  }] });
  const items = devices.filter(device => deviceMatches(device, query, unknownLabel)).map(device => ({
    id: device.deviceId, label: deviceName(device, unknownLabel),
    shortcut: splitUsbId(device.label).usbId, checked: value === device.deviceId,
  }));
  if (items.length) groups.push({ items });
  return groups;
}

export function micTriggerName({ purpose, chosen, placeholder, denied, unsupported }: {
  purpose: string; chosen?: string; placeholder: string; denied?: boolean; unsupported?: boolean;
}) {
  return [purpose, unsupported ? MIC_SELECTOR_TEXT.unavailable : chosen ?? placeholder, !unsupported && denied && MIC_TEXT.blocked]
    .filter(Boolean).join(", ");
}
