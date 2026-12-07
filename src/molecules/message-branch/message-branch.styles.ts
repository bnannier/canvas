import type { TextStyle, ViewStyle } from "react-native";
import { tabularNums } from "../../style/numerals.js";

export const webSkin = {
  gap: 8,
  selector: { flexDirection: "row", alignItems: "center", gap: 2 } satisfies ViewStyle,
  iconSize: 12,
  countType: { fontSize: 12, lineHeight: 16, fontWeight: "500", minWidth: 40, paddingHorizontal: 4, textAlign: "center", ...tabularNums() } satisfies TextStyle,
  bodyType: { fontSize: 14, lineHeight: 20 } satisfies TextStyle,
};
export type MessageBranchSkin = typeof webSkin;
export const iosSkin = webSkin;
export const androidSkin = webSkin;
