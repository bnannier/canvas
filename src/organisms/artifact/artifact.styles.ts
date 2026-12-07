import { platformShape } from "../../style/platform-shape.js";

const flex = { flexGrow: 1, flexShrink: 1, flexBasis: "auto", minHeight: 0 } as const;

export const webSkin = {
  panel: { ...flex, borderRadius: platformShape.web.codeCard, borderWidth: 1, overflow: "hidden" },
  header: { flexShrink: 0, paddingHorizontal: 16, paddingVertical: 12, flexDirection: "row", alignItems: "center", gap: 12, borderBottomWidth: 1 },
  group: { flex: 1, minWidth: 0 },
  title: { fontWeight: "500", fontSize: 14, lineHeight: 20 },
  description: { fontSize: 14, lineHeight: 20 },
  actions: { flexDirection: "row", alignItems: "center", flexShrink: 0, gap: 4 },
  body: flex,
  padded: { padding: 16 },
} as const;
export type ArtifactSkin = typeof webSkin;
export const iosSkin = webSkin;
export const androidSkin = webSkin;
