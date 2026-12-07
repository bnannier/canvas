import { AccessibilityInfo, Platform } from "react-native";

/** The live region handles web and Android. */
export function announceDescription(description: string): void {
  if (Platform.OS === "ios") AccessibilityInfo.announceForAccessibility(description);
}
