import type { ColorTokens, TextStyle } from "../../style/index.js";
import { traceContentTextStyle } from "../../style/trace-content-text.js";

export interface PlanSkin {
  noteText: (tokens: ColorTokens) => TextStyle;
}

/** The measured plan rationale uses the same 14px prose as reasoning text. */
export const webSkin: PlanSkin = { noteText: tokens => traceContentTextStyle(tokens, true) };
export const iosSkin = webSkin;
export const androidSkin = webSkin;
