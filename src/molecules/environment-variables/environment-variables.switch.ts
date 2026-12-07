import { webSkin } from "../../atoms/switch/switch.styles.js";
import type { SwitchSkin } from "../../atoms/switch/switch.shared.js";
import { isRTL } from "../../style/rtl.js";

// The small reveal switch in the reference has a 24 × 14 track and a 12 px thumb.
export const revealSwitchSkin: SwitchSkin = {
  ...webSkin,
  track: (tokens, dark, checked, size) => ({
    ...webSkin.track(tokens, dark, checked, size), width: 24, height: 14,
  }),
  thumb: (tokens, checked, size) => ({
    ...webSkin.thumb(tokens, checked, size), top: 0, start: 0, width: 12, height: 12,
    transform: [{ translateX: checked ? 10 * (isRTL() ? -1 : 1) : 0 }],
  }),
};
