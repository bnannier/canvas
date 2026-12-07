import { platformShape } from "../../style/platform-shape.js";
import { MONO_FONT } from "../../style/mono.js";

export const webSkin = {
  // CodeBlock card frame and header metrics.
  frame: { borderRadius: platformShape.web.codeCard, borderWidth: 1, overflow: "hidden" },
  header: { minHeight: 36, paddingStart: 14, paddingEnd: 12, flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderBottomWidth: 1 },
  tabHeader: { paddingStart: 8, paddingTop: 6, paddingBottom: 0 },
  label: { fontFamily: MONO_FONT, fontSize: 12, lineHeight: 16, flexShrink: 1 },
  flex: { flex: 1, minWidth: 0 },
  hidden: { display: "none" },
} as const;
export type SandboxSkin = typeof webSkin;
export const iosSkin = webSkin;
export const androidSkin = webSkin;
