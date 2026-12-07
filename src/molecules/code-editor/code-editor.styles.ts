import { MONO_FONT } from "../../style/mono.js";
import { webSkin as codeCard } from "../code-block/code-block.styles.js";

// Measured editor geometry, with the shared code card's snippet surface.
export const webSkin = {
  surface: (tokens: Parameters<typeof codeCard.surface>[0]) => codeCard.surface(tokens, "snippet"),
  dot: { width: 10, height: 10, borderRadius: 9999 },
  headerLabel: codeCard.headerLabel,
  gutterText: codeCard.gutterText,
  type: { fontFamily: MONO_FONT, fontSize: 13, lineHeight: 20, fontWeight: "400", includeFontPadding: false } as const,
  compactType: { fontFamily: MONO_FONT, fontSize: 12, lineHeight: 18, fontWeight: "400", includeFontPadding: false } as const,
};
export type CodeEditorSkin = typeof webSkin;
export const iosSkin = webSkin;
export const androidSkin = webSkin;
