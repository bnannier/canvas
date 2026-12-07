import type { ColorTokens, TextStyle, ViewStyle } from "../../style/index.js";
import { MONO_FONT, tabularNums, platformDisabledDim, surfaceRipple } from "../../style/index.js";
import { platformMinTarget } from "../../style/touch-target.js";
import { platformShape } from "../../style/platform-shape.js";
import { traceContentTextStyle } from "../../style/trace-content-text.js";
import { destructiveText } from "../../style/destructive-text.js";

export interface TraceSkin {
  minTarget: number | null;
  root: ViewStyle;
  row: ViewStyle;
  line: ViewStyle;
  leading: ViewStyle;
  indicator: ViewStyle;
  title: TextStyle;
  detail: TextStyle;
  numericDetail: TextStyle;
  titleCell: ViewStyle;
  panel: ViewStyle;
  content: (tokens: ColorTokens) => ViewStyle;
  contentText: (tokens: ColorTokens) => TextStyle;
  ink: (tokens: ColorTokens, status: string, hovered: boolean) => string;
  disabledOpacity: number;
  pendingOpacity: number;
  ripple: typeof surfaceRipple;
}
export const TRACE_LIST_GAP = 8;

/** Geometry from measured/trace.md; the platform face and inks remain Canvas's. */
export const webSkin: TraceSkin = {
  minTarget: platformMinTarget(),
  root: { gap: TRACE_LIST_GAP },
  row: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: platformShape.web.traceTrigger, minWidth: 0, flexShrink: 1, maxWidth: "100%" },
  line: { flexDirection: "row", alignItems: "center", gap: 8, minWidth: 0, flexShrink: 1 },
  leading: { width: 16, height: 16, flexShrink: 0, alignItems: "center", justifyContent: "center" },
  indicator: { width: 16, height: 16, flexShrink: 0, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 14, lineHeight: 20, fontWeight: "400" },
  detail: { fontSize: 14, lineHeight: 20, fontWeight: "400", flexShrink: 0, ...tabularNums() },
  numericDetail: { fontFamily: MONO_FONT },
  titleCell: { minWidth: 0, flexShrink: 1 },
  panel: { overflow: "hidden" },
  content: t => ({ marginTop: 8, marginBottom: 4, marginStart: 7, paddingStart: 16, paddingEnd: 4, borderStartWidth: 1, borderStartColor: t.border, gap: 8 }),
  contentText: traceContentTextStyle,
  ink: (t, status, hovered) => status === "error" ? destructiveText(t) : hovered ? t.foreground : t["muted-foreground"],
  disabledOpacity: platformDisabledDim(),
  // Preserve the reference fade and authored inks; contrast is audited in tests.
  pendingOpacity: 0.6,
  ripple: surfaceRipple,
};
// Neither native platform defines an agent trace control; both use the shared geometry.
export const iosSkin = webSkin;
export const androidSkin = webSkin;
