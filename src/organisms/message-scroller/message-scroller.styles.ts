import type { ViewStyle } from "react-native";

/** Thread geometry shared by the three platform skins. */
export interface Skin {
  root: ViewStyle;
  content: ViewStyle;
  flushContent: ViewStyle;
  jump: ViewStyle;
  metrics: { padding: number; gap: number };
}
export const webSkin: Skin = {
  root: { flexGrow: 1, flexShrink: 1, flexBasis: "auto", minHeight: 0 },
  content: { flexGrow: 1, padding: 16, gap: 14 },
  flushContent: { flexGrow: 1 },
  jump: { position: "absolute", left: 0, right: 0, bottom: 16, alignItems: "center", pointerEvents: "box-none" },
  metrics: { padding: 16, gap: 14 },
};
export const iosSkin = webSkin;
export const androidSkin = webSkin;
