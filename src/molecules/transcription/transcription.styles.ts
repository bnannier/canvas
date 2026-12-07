import type { ColorTokens } from "../../style/index.js";
import { platformShape } from "../../style/platform-shape.js";
import { webHover } from "../../style/hover.js";
import type { SegmentPhase } from "./transcription.logic.js";

// The shadcn.io preview uses 14px text with a 1.625 line height.
export const LINE = 22.75;
export const webSkin = {
  paragraph: { fontSize: 14, lineHeight: LINE },
  run: { borderRadius: platformShape.web.key },
};
export const iosSkin = webSkin;
export const androidSkin = webSkin;

export function runInk(tokens: ColorTokens, phase: SegmentPhase, hovered: boolean) {
  const resting = { past: tokens["muted-foreground"], current: tokens["primary-text"], upcoming: tokens["subtle-foreground"] };
  return (hovered && webHover(tokens["primary-text"])) || resting[phase];
}
