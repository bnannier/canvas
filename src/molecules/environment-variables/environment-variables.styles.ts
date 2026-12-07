import { webSkin as badgeSkin } from "../../atoms/badge/badge.styles.js";
import { MONO_FONT } from "../../style/mono.js";
import { platformShape } from "../../style/platform-shape.js";

// The reference uses the same inset and gap for its header and variable rows.
const line = {
  paddingVertical: 12, paddingHorizontal: 16, gap: 16,
  flexDirection: "row", alignItems: "center", justifyContent: "space-between",
} as const;
const group = { flexDirection: "row", alignItems: "center", gap: 8 } as const;
const mono = { fontFamily: MONO_FONT, fontSize: 14, lineHeight: 20, flexShrink: 1 } as const;
export const webSkin = {
  frame: { padding: 0, gap: 0, borderRadius: platformShape.web.environmentCard },
  header: line,
  row: { ...line, borderTopWidth: 1 },
  title: { fontSize: 14, lineHeight: 20, fontWeight: "500", flexShrink: 1 },
  toggle: group,
  nameGroup: { ...group, direction: "ltr", minWidth: 0, flexShrink: 1 },
  // Keep ordinary variable names intact at phone widths. The remaining space goes to
  // the value, with room for an ellipsis, the gap and the 24 px copy button.
  valueGroup: { ...group, direction: "ltr", justifyContent: "flex-end", flexBasis: 0, flexGrow: 1, minWidth: 48 },
  name: { ...mono, fontWeight: "500" },
  value: mono,
} as const;
export type EnvironmentVariablesSkin = typeof webSkin;
export const iosSkin = webSkin;
export const androidSkin = webSkin;

export const requiredSkin = {
  ...badgeSkin,
  sizes: { ...badgeSkin.sizes, default: { ...badgeSkin.sizes.default, height: 20 } },
};
