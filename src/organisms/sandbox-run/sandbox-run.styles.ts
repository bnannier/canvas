import { webSkin as badgeSkin } from "../../atoms/badge/badge.styles.js";
import { pageRoles } from "../../style/type-scale.js";

export const webSkin = {
  header: { flexDirection: "row", alignItems: "center", gap: 8 },
  title: { ...pageRoles.variantTitle, lineHeight: 20, minWidth: 0, flexShrink: 1 },
} as const;
export type SandboxRunSkin = typeof webSkin;
export const iosSkin = webSkin;
export const androidSkin = webSkin;

export const runBadgeSkin = {
  ...badgeSkin,
  sizes: { ...badgeSkin.sizes, default: { ...badgeSkin.sizes.default, height: 20 } },
  runningDot: { width: 6, height: 6, borderRadius: badgeSkin.radius },
};
