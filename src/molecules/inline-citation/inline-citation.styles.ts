import type { ColorTokens, TextStyle } from "../../style/index.js";
import { typeRoles } from "../../style/type-scale.js";

export interface InlineCitationSkin {
  host(tokens: ColorTokens): TextStyle;
}

export const webSkin: InlineCitationSkin = {
  host: tokens => ({ ...typeRoles.caption, color: tokens["subtle-foreground"] }),
};
export const iosSkin = webSkin;
export const androidSkin = webSkin;
