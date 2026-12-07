import { platformShape } from "../../style/platform-shape.js";
import { platformMinTarget } from "../../style/touch-target.js";
import { MONO_FONT } from "../../style/mono.js";

// The measured preview uses a 14px media frame, compact 28px controls and 8px toolbar insets.
export const webSkin = {
  frame: { borderRadius: platformShape.web.mediaFrame, borderWidth: 1, overflow: "hidden" },
  toolbar: { flexDirection: "row", alignItems: "center", padding: 8, gap: 4, borderBottomWidth: 1 },
  grow: { flexGrow: 1, flexShrink: 1, flexBasis: 0, minHeight: 0 },
  notice: { flex: 1, justifyContent: "center" },
  overlay: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, alignItems: "center", justifyContent: "center" },
  // Console measurements from the reference disclosure and log list.
  consoleBar: { flexDirection: "row", alignItems: "center", borderTopWidth: 1, paddingEnd: 12 },
  toggle: { flex: 1, flexDirection: "row", alignItems: "center", gap: 8, paddingStart: 14, justifyContent: "space-between", minHeight: 36 },
  minTarget: platformMinTarget(),
  mono: { fontFamily: MONO_FONT, fontSize: 12, lineHeight: 17.4 },
  list: { flexGrow: 0, maxHeight: 8 * 17.4 },
  lines: { paddingHorizontal: 12, paddingVertical: 4, gap: 2 },
  line: { flexDirection: "row", alignItems: "flex-start", gap: 6 },
} as const;
export type WebPreviewSkin = typeof webSkin;
export const iosSkin = webSkin;
export const androidSkin = webSkin;
