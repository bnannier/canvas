import type { ColorTokens, TextStyle, ViewStyle } from "../../style/index.js";
import { destructiveText } from "../../style/destructive-text.js";

export const GROUP_GAP = 8;

function line(end: boolean): ViewStyle {
  return { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: end ? "flex-end" : "flex-start", gap: 8 };
}

export const webSkin = {
  row: (end: boolean): ViewStyle => ({ flexDirection: end ? "row-reverse" : "row", alignItems: "flex-start", gap: 8, minWidth: 0 }),
  gutter: (withFooter: boolean): ViewStyle => ({ width: 32, flexShrink: 0, alignSelf: "flex-end", alignItems: "center", ...(withFooter && { marginBottom: 32 }) }),
  content: (end: boolean): ViewStyle => ({ flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: 0, gap: 10, alignItems: end ? "flex-end" : "stretch" }),
  header: (end: boolean): ViewStyle => ({ ...line(end), paddingHorizontal: 12 }),
  author: (t: ColorTokens): TextStyle => ({ fontSize: 12, lineHeight: 16, fontWeight: "500", color: t["subtle-foreground"] }),
  meta: (t: ColorTokens): TextStyle => ({ fontSize: 12, lineHeight: 16, fontWeight: "500", color: t["subtle-foreground"] }),
  body: (t: ColorTokens): TextStyle => ({ fontSize: 14, lineHeight: 20, color: t.foreground }),
  description: (t: ColorTokens, error: boolean): TextStyle => ({ paddingHorizontal: 12, fontSize: 12, lineHeight: 16, fontWeight: "500", color: error ? destructiveText(t) : t["subtle-foreground"] }),
  footer: line,
  typing: {
    row: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 8, minHeight: 20 } satisfies ViewStyle,
    dots: { flexDirection: "row", alignItems: "center", gap: 3 } satisfies ViewStyle,
    dot: (t: ColorTokens): ViewStyle => ({ width: 5, height: 5, borderRadius: 9999, backgroundColor: t["subtle-foreground"] }),
    label: (t: ColorTokens): TextStyle => ({ fontSize: 14, lineHeight: 20, color: t["muted-foreground"] }),
  },
};

export type MessageSkin = typeof webSkin;
export const iosSkin = webSkin;
export const androidSkin = webSkin;
