import { shape, type TextStyle, type ViewStyle } from "../../style/index.js";

export const webSkin = {
  frame: { overflow: "hidden", borderRadius: shape.web.control } satisfies ViewStyle,
  face: { flex: 1, justifyContent: "center", alignItems: "center", padding: 16, gap: 8 } satisfies ViewStyle,
  words: { fontSize: 12, lineHeight: 16, textAlign: "center", fontWeight: "500" } satisfies TextStyle,
  glyph: 20,
};
export const iosSkin = webSkin;
export const androidSkin = webSkin;
