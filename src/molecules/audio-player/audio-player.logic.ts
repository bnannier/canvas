import { widths } from "../../style/tokens.js";
import type { AudioPlayerProps, AudioPlayerSource } from "./audio-player.shared.js";

export function clockText(seconds: number, length = false): string {
  if (!Number.isFinite(seconds) || seconds < 0 || (length && seconds === 0)) return "--:--";
  const whole = Math.floor(seconds);
  const minutes = Math.floor(whole / 60);
  const pad = (n: number) => String(n).padStart(2, "0");
  return (minutes >= 60 ? Math.floor(minutes / 60) + ":" + pad(minutes % 60) : minutes) + ":" + pad(whole % 60);
}

export function seekValueText(position: number, length: number): string {
  return clockText(position) + " of " + clockText(length, true);
}

export function visibleControls(p: Pick<AudioPlayerProps, "showSkip" | "showMute" | "showVolume"> & {
  width: number; measured: boolean; coarse: boolean;
}) {
  return {
    skip: !!p.showSkip && (!p.measured || p.width >= widths.xxs),
    mute: !!p.showMute,
    volume: !!p.showVolume && !p.coarse && (!p.measured || p.width >= widths.md),
  };
}

const shortcuts = { k: "toggle", j: "back", l: "forward", m: "mute" } as const;
const buttonKeys = { ArrowLeft: "backFive", ArrowRight: "forwardFive", ArrowUp: "louder", ArrowDown: "quieter", Home: "start", End: "end" } as const;

export function keyAction(key: string, onButton: boolean) {
  const lower = key.toLowerCase();
  if (Object.prototype.hasOwnProperty.call(shortcuts, lower)) return shortcuts[lower as keyof typeof shortcuts];
  if (onButton && Object.prototype.hasOwnProperty.call(buttonKeys, key)) return buttonKeys[key as keyof typeof buttonKeys];
  return null;
}

export function sourceFor(source: AudioPlayerSource) {
  // Metro's require returns a numeric asset ID on native and can return its URL on web.
  if (typeof source === "string") return { uri: source };
  if (typeof source === "number" || "uri" in source) return source;
  return { uri: "data:" + source.mediaType + ";base64," + source.base64 };
}
