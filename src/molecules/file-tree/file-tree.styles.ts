import { MONO_FONT, platformMinTarget, surfaceRipple, statusColors, type ColorTokens, type ColorScheme } from "../../style/index.js";
import { hoverFill, webHover } from "../../style/hover.js";
import { platformShape } from "../../style/platform-shape.js";

import { STATUS_TONE } from "../../style/file-status.js";

function statusInk(tokens: ColorTokens, scheme: ColorScheme, status: keyof typeof STATUS_TONE, washed: boolean) {
  // The light destructive label is below 4.5:1 on the page. Light interaction
  // washes also reduce contrast for the other status inks. The letter carries
  // its meaning on these surfaces, with the ordinary text ink for legibility.
  if (scheme === "light" && (washed || status === "deleted")) return tokens.foreground;
  return statusColors(tokens, STATUS_TONE[status]).ink;
}

function glyphInk(tokens: ColorTokens, washed: boolean) {
  return washed ? tokens["muted-foreground"] : tokens["subtle-foreground"] ?? tokens["muted-foreground"];
}

export const webSkin = {
  statusInk, glyphInk,
  indent: 24, rowInset: 10, size: 16, minTarget: platformMinTarget(), ripple: surfaceRipple,
  rowHover: webHover(hoverFill),
  row: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 6, paddingEnd: 10,
    borderRadius: platformShape.web.insetRow, overflow: "hidden" },
  caret: { width: 16 },
  name: { flex: 1, minWidth: 0, fontSize: 14, lineHeight: 18.2 },
  status: { fontFamily: MONO_FONT, fontSize: 12, lineHeight: 16, fontWeight: "600" },
} as const;
export type FileTreeSkin = typeof webSkin;
export const iosSkin = webSkin;
export const androidSkin = webSkin;
