import { Linking, Platform, type GestureResponderEvent } from "react-native";
import { browserOwnsClick } from "./link-press.js";
import { devWarn } from "./dev-warn.js";

interface TraceLinkOptions {
  href?: string;
  external?: boolean;
  onPress?: (event: GestureResponderEvent) => void;
}

/** Native has no anchor/router: a missing in-app handler must not be a live dead link. */
export function traceLinkUnavailable(options: TraceLinkOptions, os: string = Platform.OS): boolean {
  return os !== "web" && !!options.href && !options.external && !options.onPress;
}

/**
 * Keep real anchor navigation on web (including target, rel and modifier clicks).
 * Native external navigation hands off to Linking after the app callback and
 * reports launch failures in development.
 */
export function activateTraceLink(
  options: TraceLinkOptions,
  event: GestureResponderEvent,
  os: string = Platform.OS,
): void {
  if (os === "web" && browserOwnsClick(event)) return;
  options.onPress?.(event);
  if (os === "web" || !options.external || !options.href) return;
  void Linking.openURL(options.href).catch(() => {
    devWarn(true, "[canvas] TraceLine: the system browser could not open the external link.");
  });
}
