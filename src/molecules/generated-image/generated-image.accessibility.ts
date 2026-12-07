import { AccessibilityInfo, Platform } from "react-native";

/** Android and web announce through the frame's live region. */
export function announceTransition(message?: string) {
  if (message && Platform.OS === "ios") AccessibilityInfo.announceForAccessibility(message);
}
