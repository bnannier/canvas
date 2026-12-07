import { MONO_FONT } from "../../style/mono.js";
import { tabularNums } from "../../style/numerals.js";
import { platformShape } from "../../style/platform-shape.js";
import { platformMinTarget } from "../../style/touch-target.js";
import { surfaceRipple } from "../../style/ripple.js";

const row = { flexDirection: "row", alignItems: "center" } as const;
const minTarget = platformMinTarget();
export const webSkin = {
  minTarget, ripple: surfaceRipple,
  frame: { borderWidth: 1, borderRadius: platformShape.web.commitCard, overflow: "hidden" },
  header: { ...row, padding: 12, gap: 12, minHeight: minTarget ?? 0 },
  body: { flex: 1, minWidth: 0, gap: 4 },
  message: { fontSize: 14, lineHeight: 20, fontWeight: "500" },
  metadata: { ...row, flexWrap: "wrap", columnGap: 8, rowGap: 4 },
  hash: { ...row, gap: 4 },
  detail: { fontSize: 12, lineHeight: 16, flexShrink: 1 },
  mono: { fontFamily: MONO_FONT, fontSize: 12, lineHeight: 16 },
  actions: { ...row, gap: Math.max(4, (minTarget ?? 0) - 28) },
  list: { padding: 8, gap: 2, borderTopWidth: 1 },
  file: { ...row, gap: 8, paddingVertical: 6, paddingHorizontal: 8 },
  letter: { width: 12, textAlign: "center", fontWeight: "500" },
  path: { flex: 1, minWidth: 0 },
  count: tabularNums(),
} as const;
export type CommitSkin = typeof webSkin;
export const iosSkin = webSkin;
export const androidSkin = webSkin;
