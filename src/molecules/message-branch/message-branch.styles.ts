import type { TextStyle, ViewStyle } from "react-native";
import { tabularNums } from "../../style/numerals.js";

export interface MessageBranchSkin {
  gap: number;
  selector: ViewStyle;
  iconSize: number;
  countType: TextStyle;
  bodyType: TextStyle;
}

export const webSkin: MessageBranchSkin = {
  gap: 8,
  selector: { flexDirection: "row", alignItems: "center", gap: 2 },
  iconSize: 12,
  countType: { fontSize: 12, lineHeight: 16, fontWeight: "500", minWidth: 40, paddingHorizontal: 4, textAlign: "center", ...tabularNums() },
  bodyType: { fontSize: 14, lineHeight: 20 },
};
export const iosSkin = webSkin;
export const androidSkin = webSkin;
