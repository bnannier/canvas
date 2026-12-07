import { type TextStyle, type ViewStyle } from "react-native";
import { shape } from "../../style/index.js";
import { platformShape } from "../../style/platform-shape.js";

// MediaObject's bordered frame and compact icon well, ActionPanel's wrapping copy
// and content rhythm, and Alert's spacing between adjacent actions.
export interface ConfirmationSkin {
  frame: ViewStyle;
  head: ViewStyle;
  copy: ViewStyle;
  leading: ViewStyle;
  glyphSize: number;
  text: ViewStyle;
  title: TextStyle;
  description: TextStyle;
  actions: ViewStyle;
  content: ViewStyle;
}

export const webSkin: ConfirmationSkin = {
  frame: { borderWidth: 1, borderRadius: shape.web.tile, paddingVertical: 12, paddingHorizontal: 14, gap: 12 },
  head: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 12 },
  copy: { flexDirection: "row", alignItems: "center", gap: 12, flexGrow: 1, flexShrink: 1, flexBasis: 220, minWidth: 0 },
  leading: { width: 28, height: 28, flexShrink: 0, alignItems: "center", justifyContent: "center", borderRadius: platformShape.web.emblemSmall },
  glyphSize: 13,
  text: { flex: 1, minWidth: 0 },
  title: { fontSize: 14, lineHeight: 20, fontWeight: "500" },
  description: { fontSize: 12, lineHeight: 16, fontWeight: "400" },
  actions: { flexDirection: "row", flexWrap: "wrap", justifyContent: "flex-end", gap: 8, marginStart: "auto", maxWidth: "100%" },
  content: { gap: 12 },
};

export const iosSkin = webSkin;
export const androidSkin = webSkin;
