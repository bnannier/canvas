import type { ColorTokens, TextStyle } from "../../style/index.js";
import { platformDisabledDim } from "../../style/ripple.js";

export const webSkin = {
  dim: platformDisabledDim(),
  colors: (tokens: ColorTokens) => ({
    base: tokens.primary,
    blooms: [tokens["featured-middle"], tokens["featured-end"]],
    halo: tokens.glow,
    ring: tokens.ring,
    spark: tokens["primary-foreground"],
  }),
  label: (tokens: ColorTokens): TextStyle => ({
    color: tokens["muted-foreground"],
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "400",
    flexShrink: 1,
  }),
};
export const iosSkin = webSkin;
export const androidSkin = webSkin;
