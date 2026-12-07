import { MONO_FONT } from "../../style/mono.js";
import { shape, spacing } from "../../style/tokens.js";
import { typeRoles } from "../../style/type-scale.js";

export const webSkin = {
  column: { gap: spacing["4"] }, // Relaxed section spacing.
  header: { flexDirection: "row", alignItems: "center", gap: spacing["2"] },
  section: { gap: spacing["2"] },
  glyphSize: 16, // The disclosure glyph size in the hand-off.
  name: { ...typeRoles.subheading, minWidth: 0, flexShrink: 1 },
  detail: { ...typeRoles.caption, fontFamily: MONO_FONT, flexShrink: 0 },
  sectionLabel: { ...typeRoles.eyebrow, fontFamily: MONO_FONT },
  instructions: typeRoles.small,
  well: { borderRadius: shape.web.tile, padding: spacing["3"] },
  schemaLines: 14, // At the compact code line height, the source's 18rem cap.
} as const;

export type AgentCardSkin = typeof webSkin;
export const iosSkin = webSkin;
export const androidSkin = webSkin;
