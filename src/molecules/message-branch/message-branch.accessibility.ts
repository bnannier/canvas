import { AccessibilityInfo, Platform } from "react-native";

/** The count's live region handles web and Android. */
export function announceCount(text: string): void {
  if (Platform.OS === "ios") AccessibilityInfo.announceForAccessibility(text);
}
