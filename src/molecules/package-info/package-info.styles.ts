import { platformShape } from "../../style/platform-shape.js";
import { MONO_FONT } from "../../style/mono.js";
import { webSkin as badgeSkin } from "../../atoms/badge/badge.styles.js";

// Resting cards and the denser change-type preview measured in the Package Info reference.
export const webSkin = {
  frame: { padding: 16, gap: 8, borderRadius: platformShape.web.packageCard },
  compactFrame: { paddingVertical: 12, paddingHorizontal: 16, gap: 4, borderRadius: platformShape.web.packageCard },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  nameRow: { flex: 1, minWidth: 0, flexDirection: "row", alignItems: "center", gap: 8 },
  name: { fontFamily: MONO_FONT, fontSize: 14, lineHeight: 20, fontWeight: "500", flexShrink: 1 },
  versionRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 8 },
  version: { fontFamily: MONO_FONT, fontSize: 14, lineHeight: 20, flexShrink: 1 },
  description: { fontSize: 14, lineHeight: 20 },
  compactText: { fontSize: 12, lineHeight: 16 },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: "500" },
  content: { marginTop: 4, gap: 12 },
  dependencies: { gap: 8 },
  items: { gap: 4 },
  item: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 16 },
  itemText: { fontFamily: MONO_FONT, fontSize: 12, lineHeight: 16 },
} as const;
export type PackageInfoSkin = typeof webSkin;
export const iosSkin = webSkin;
export const androidSkin = webSkin;

export const changeBadgeSkin = {
  ...badgeSkin,
  gap: 4,
  sizes: { ...badgeSkin.sizes, default: { ...badgeSkin.sizes.default, height: 20 } },
};
