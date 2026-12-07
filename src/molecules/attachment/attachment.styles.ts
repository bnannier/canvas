import { shape, widths, platformMinTarget, type TextStyle } from "../../style/index.js";
import { platformShape } from "../../style/platform-shape.js";
import { platformDisabledDim } from "../../style/ripple.js";
import { webHover } from "../../style/hover.js";

export const webSkin = {
  sizes: {
    default: { height: 58, corner: platformShape.web.attachment, inset: 8, gap: 8, media: 40, mediaCorner: shape.web.control, glyph: 16, name: 14, line: 17.5 },
    small: { height: 47, corner: platformShape.web.attachment, inset: 6, gap: 10, media: 32, mediaCorner: shape.web.control, glyph: 16, name: 12, line: 15 },
    tiny: { height: 38, corner: shape.web.control, inset: 4, gap: 6, media: 28, mediaCorner: platformShape.web.attachmentMediaTiny, glyph: 16, name: 12, line: 15 },
  },
  chat: { height: 28, corner: platformShape.web.attachmentMediaTiny, inset: 10, gap: 6, media: 13, mediaCorner: 0, glyph: 13, name: 12, line: 16 },
  imageCell: 120,
  notice: { fontSize: 11, lineHeight: 14 } satisfies TextStyle,
  description: { fontSize: 12, lineHeight: 16 } satisfies TextStyle,
  cell: widths.xxs,
  hoverBrightness: webHover(1.12),
  disabledOpacity: platformDisabledDim(),
  minTarget: platformMinTarget(),
};
export type AttachmentSkin = typeof webSkin;
export const iosSkin = webSkin;
export const androidSkin = webSkin;
