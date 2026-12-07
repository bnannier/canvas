import { MONO_FONT } from "../../style/mono.js";
import { platformShape } from "../../style/platform-shape.js";
import { spacing } from "../../style/tokens.js";
import { platformMinTarget } from "../../style/touch-target.js";

// Measured endpoint rows have 12 px vertical padding, 16 px horizontal padding,
// a 20 px line, and a further 16 px indent for every nested property.
const inset = { paddingHorizontal: spacing["4"], paddingVertical: spacing["3"] };
const line = { fontSize: 14, lineHeight: 20 } as const;

export const webSkin = {
  inset,
  header: { ...inset, flexDirection: "row", alignItems: "center", gap: spacing["3"] },
  mono: { ...line, fontFamily: MONO_FONT, fontWeight: "500", minWidth: 0, flexShrink: 1 },
  description: { ...line, ...inset },
  sectionRow: { ...inset, flexDirection: "row", alignItems: "center", gap: spacing["2"] }, // Accordion trigger.
  sectionTitle: { fontSize: 14, lineHeight: 20, fontWeight: "500", flexShrink: 1 },
  chevronSize: 16,
  trailing: { marginStart: "auto" },
  fieldRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", ...inset, gap: spacing["2"] },
  described: { paddingBottom: 0 },
  fieldIndent: (depth: number, underChevron = false) => ({ paddingStart: 40 + spacing["4"] * depth + (underChevron ? 24 : 0) }),
  fieldDescription: { ...line, paddingEnd: spacing["4"], paddingBottom: spacing["3"] },
  border: { borderTopWidth: 1 },
  hover: { borderRadius: platformShape.web.insetRow },
  pressedOpacity: 0.85, // Accordion press feedback.
  minTarget: platformMinTarget(),
} as const;
export type SchemaDisplaySkin = typeof webSkin;
export const iosSkin = webSkin;
export const androidSkin = webSkin;
