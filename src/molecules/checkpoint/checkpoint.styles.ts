import { MONO_FONT, type TextStyle, type ViewStyle } from "../../style/index.js";

export interface CheckpointSkin {
  labelGap: number;
  iconSize: number;
  titleType: TextStyle;
}

export const webSkin: CheckpointSkin = {
  labelGap: 8,
  iconSize: 12,
  titleType: {
    fontFamily: MONO_FONT, fontSize: 11, lineHeight: 14, fontWeight: "500",
    letterSpacing: 0.88, textTransform: "uppercase", flexShrink: 1,
  },
};

// The labelled rule is shared. Each platform supplies its own Restore button.
export const iosSkin = webSkin;
export const androidSkin = webSkin;

export const inlineRow: ViewStyle = { flexDirection: "row", alignItems: "center", flexShrink: 1, minWidth: 0 };
// Leave room for both Divider hairlines even when a long title truncates.
export const groupBounds: ViewStyle = { maxWidth: "85%" };
