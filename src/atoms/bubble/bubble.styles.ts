import { platformMinTarget, statusColors, type ColorTokens, type TextStyle, type ViewStyle } from "../../style/index.js";
import { webHover } from "../../style/hover.js";
import { platformShape } from "../../style/platform-shape.js";

export type BubbleIntent = "default" | "primary" | "destructive" | "secondary" | "outline" | "ghost";

export interface BubbleSkin {
  row(end: boolean, ghost: boolean): ViewStyle;
  box(tokens: ColorTokens, intent: BubbleIntent, end: boolean): ViewStyle;
  body(tokens: ColorTokens, intent: BubbleIntent): TextStyle;
  ink(tokens: ColorTokens, intent: BubbleIntent): string;
  tint(tokens: ColorTokens, intent: BubbleIntent, end: boolean): string | undefined;
  brand(tokens: ColorTokens, intent: BubbleIntent): string | undefined;
  hoverBrightness: number | null;
  disabledOpacity: number;
  minTarget: number | null;
  reactionText: TextStyle;
  reactions: { inset: number; overlap: number };
}

export const GROUP_GAP = 8;

function ink(t: ColorTokens, intent: BubbleIntent) {
  if (intent === "primary") return t["primary-foreground"];
  if (intent === "destructive") return statusColors(t, "error").ink;
  return t.foreground;
}

function tint(t: ColorTokens, intent: BubbleIntent, end: boolean) {
  if (intent === "secondary") return t.secondary;
  if (intent === "destructive") return statusColors(t, "error").wash;
  if (intent === "default" && end) return t["primary-soft"];
}

export const webSkin: BubbleSkin = {
  row: (end, ghost) => ({
    flexDirection: "row", justifyContent: end ? "flex-end" : "flex-start",
    ...(!ghost && (end ? { paddingStart: "20%" } : { paddingEnd: "20%" })),
  }),
  box: (t, intent, end) => {
    const base: ViewStyle = { minWidth: 0, flexShrink: 1, overflow: "hidden", gap: 4, borderWidth: 1, borderColor: "transparent" };
    if (intent === "ghost") return base;
    const hairline = intent === "outline" || (intent === "default" && !end);
    return {
      ...base, paddingHorizontal: 12, paddingVertical: 8, borderRadius: platformShape.web.messageBubble,
      backgroundColor: intent === "primary" ? t.primary : intent === "default" && !end ? t.popover : tint(t, intent, end),
      borderColor: hairline ? t.border : "transparent",
    };
  },
  ink, tint,
  brand: (t, intent) => intent === "primary" ? t.primary : undefined,
  body: (t, intent) => ({ fontSize: 14, lineHeight: 22.75, color: ink(t, intent) }),
  hoverBrightness: webHover(1.12),
  disabledOpacity: 0.4,
  minTarget: platformMinTarget(),
  reactionText: { fontSize: 14, lineHeight: 20, paddingVertical: 2, paddingHorizontal: 6, borderRadius: 9999, overflow: "hidden" },
  reactions: { inset: 12, overlap: 6 },
};

export const iosSkin = webSkin;
export const androidSkin = webSkin;

/** The v4 Chat user turn has the authored trailing tail and its own padding. */
export const threadBubbleBox = (tokens: ColorTokens): ViewStyle => ({ flexShrink: 1, minWidth: 0, backgroundColor: tokens["primary-soft"], borderRadius: platformShape.web.bubble, borderBottomEndRadius: platformShape.web.bubbleTail, paddingHorizontal: 13, paddingVertical: 9 });
