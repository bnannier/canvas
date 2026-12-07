import type { ColorTokens, TextStyle } from "../../style/index.js";
import { MONO_FONT } from "../../style/mono.js";
import { tabularNums } from "../../style/numerals.js";
import { typeRoles } from "../../style/type-scale.js";

export interface ContextMeterSkin {
  bodyGap: number;
  rowGap: number;
  nestedInset: number;
  label(tokens: ColorTokens, nested?: boolean): TextStyle;
  value(tokens: ColorTokens, nested?: boolean): TextStyle;
}

export const webSkin: ContextMeterSkin = {
  bodyGap: 12,
  rowGap: 4,
  nestedInset: 12,
  label: (tokens, nested) => ({
    ...typeRoles.small, flexShrink: 1, color: nested ? tokens["subtle-foreground"] : tokens["muted-foreground"],
  }),
  value: (tokens, nested) => ({
    ...typeRoles.caption, ...tabularNums(), fontFamily: MONO_FONT, fontWeight: "500",
    lineHeight: typeRoles.small.lineHeight, flexShrink: 1, textAlign: "right",
    color: nested ? tokens["subtle-foreground"] : tokens.foreground,
  }),
};
export const iosSkin = webSkin;
export const androidSkin = webSkin;
