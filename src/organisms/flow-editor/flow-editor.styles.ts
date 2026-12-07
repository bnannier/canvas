import { type TextStyle, type ViewStyle } from "react-native";
import { type ColorTokens, shadow, shape } from "../../style/index.js";
import { destructiveText } from "../../style/destructive-text.js";
import { tabularNums } from "../../style/numerals.js";
import { type flowNodeStatus } from "./flow-editor.logic.js";
import { MONO_FONT } from "../../style/mono.js";
import { FLOW_EDGE_LABEL_HEIGHT, FLOW_NODE_HEIGHT, FLOW_NODE_WIDTH } from "./flow-editor.logic.js";

// The FlowEditor skin. Neither iOS nor Android ships a node-graph editor
// (PLATFORM-REFERENCES.md), so the web look is the skin on every platform (design-language
// item 4); the iOS and Android entries inject only their platform's Button and Select.
//
//   Canvas: the sunken well (`surface-sunken`) on a `border` hairline at the card corner,
//     with a dot grid every grid step in the subtle ink at low alpha.
//   Node: the `card` fill on a `border` hairline under the small shade, at the tile corner,
//     10 by 12 in; the title 600 13 in the foreground, the description 400 12 in the subtle
//     ink. Selected: a 2 px `ring` edge. Ports: 12 px dots on the card's left and right
//     middles, `card` filled on a `field-border` ring, `primary` while connecting.
//   Edge: a 1.5 px `muted-foreground` curve with a filled arrowhead, 2.5 px `primary` when
//     selected, dashed 6 4 for a rework edge. Its label is the 11 px mono caption in the
//     muted ink on a `background` capsule edged in the edge's ink, 0.75 wide (1.5 selected).
//   Toolbar: kit Buttons and inline small Selects (each 168 wide, shrinking to 120), 8
//     apart, wrapping on a narrow editor.

export interface FlowEditorSkin {
  root: ViewStyle;
  toolbar: ViewStyle;
  /** The From and To selects' slot in the toolbar: a select fills its parent, so this sizes it. */
  connectField: ViewStyle;
  viewport: (t: ColorTokens) => ViewStyle;
  /** The SVG layer under the cards, filling the viewport. */
  drawing: ViewStyle;
  /** A transparent box over an SVG-drawn part (an edge) for the docs Anatomy figure. */
  mark: ViewStyle;
  /** A palette entry's card while it is dragged onto the canvas. */
  ghost: ViewStyle;
  node: (t: ColorTokens, selected: boolean) => ViewStyle;
  nodeTitleRow: ViewStyle;
  nodeTitleRowAttention: ViewStyle;
  nodeTitleCell: ViewStyle;
  nodeDetail: (t: ColorTokens) => TextStyle;
  liveRegion: ViewStyle;
  liveText: TextStyle;
  edgeDot: (t: ColorTokens) => ViewStyle;
  edgeDotLayer: ViewStyle;
  nodeLabel: (t: ColorTokens, state?: ReturnType<typeof flowNodeStatus>) => TextStyle;
  nodeDescription: (t: ColorTokens) => TextStyle;
  /** The compact third line naming who acts on the card. */
  nodeAgent: (t: ColorTokens) => TextStyle;
  /** A card with a third line keeps its height by tightening its padding. */
  nodeWithAgent: ViewStyle;
  /** The warning mark in a card's top-right corner. */
  nodeAttention: (t: ColorTokens) => ViewStyle;
  port: (t: ColorTokens, active: boolean) => ViewStyle;
  gridDot: (t: ColorTokens) => string;
  edge: (t: ColorTokens, selected: boolean, pending: boolean) => { stroke: string; width: number; dash?: string };
  /** An edge label's capsule, placed over the drawing by the camera like a node card. */
  edgeLabelBox: (t: ColorTokens, selected: boolean) => ViewStyle;
  edgeLabelText: (t: ColorTokens) => TextStyle;
}

export const FLOW_EDGE_DOT = 6;
const PORT = 12;

export const webSkin: FlowEditorSkin = {
  root: { width: "100%", flexShrink: 1, minWidth: 0, flex: 1, minHeight: 360, gap: 8 },
  toolbar: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 },
  connectField: { width: 168, flexShrink: 1, minWidth: 120 },
  viewport: (t) => ({
    flex: 1,
    minHeight: 320,
    overflow: "hidden",
    position: "relative",
    backgroundColor: t["surface-sunken"] ?? t.background,
    borderWidth: 1,
    borderColor: t.border,
    borderRadius: shape.web.card,
  }),
  drawing: { position: "absolute", left: 0, right: 0, top: 0, bottom: 0 },
  ghost: { opacity: 0.7 },
  mark: { position: "absolute" },
  node: (t, selected) => ({
    position: "absolute",
    left: 0,
    top: 0,
    width: FLOW_NODE_WIDTH,
    height: FLOW_NODE_HEIGHT,
    paddingVertical: 10,
    paddingHorizontal: 12,
    justifyContent: "center",
    gap: 2,
    backgroundColor: t.card,
    borderRadius: shape.web.tile,
    borderWidth: selected ? 2 : 1,
    borderColor: selected ? t.ring : t.border,
    transformOrigin: "top left",
    ...shadow("sm"),
  }),
  nodeTitleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  nodeTitleRowAttention: { marginEnd: 8 },
  nodeTitleCell: { flexShrink: 1, minWidth: 0 },
  nodeDetail: (t) => ({ fontFamily: MONO_FONT, fontSize: 12, lineHeight: 18, color: t["subtle-foreground"], flexShrink: 0, ...tabularNums() }),
  liveRegion: { position: "absolute", top: 0, left: 0, width: 1, height: 1, overflow: "hidden" },
  liveText: { color: "transparent" },
  edgeDotLayer: { position: "absolute", top: 0, left: 0, transformOrigin: "top left" },
  edgeDot: (t) => ({ position: "absolute", left: -FLOW_EDGE_DOT / 2, top: -FLOW_EDGE_DOT / 2, width: FLOW_EDGE_DOT, height: FLOW_EDGE_DOT, borderRadius: 9999, backgroundColor: t.primary }),
  nodeLabel: (t, state) => ({ color: { error: destructiveText(t), pending: t["subtle-foreground"], running: t.foreground, done: t.foreground }[state ?? "done"], fontSize: 13, lineHeight: 18, fontWeight: "600" }),
  nodeDescription: (t) => ({ color: t["subtle-foreground"] ?? t["muted-foreground"], fontSize: 12, lineHeight: 16 }),
  nodeAgent: (t) => ({ color: t["subtle-foreground"] ?? t["muted-foreground"], fontSize: 11, lineHeight: 14 }),
  nodeWithAgent: { paddingVertical: 6 },
  nodeAttention: (t) => ({ position: "absolute", top: 6, right: 6, width: 8, height: 8, borderRadius: 9999, backgroundColor: t.warning }),
  port: (t, active) => ({
    position: "absolute",
    top: FLOW_NODE_HEIGHT / 2 - PORT / 2 - 1,
    width: PORT,
    height: PORT,
    borderRadius: 9999,
    borderWidth: 2,
    borderColor: active ? t.primary : t["field-border"] ?? t.input,
    backgroundColor: active ? t.primary : t.card,
  }),
  gridDot: (t) => t["subtle-foreground"] ?? t["muted-foreground"],
  edge: (t, selected, pending) => ({ stroke: selected ? t.primary : t[pending ? "subtle-foreground" : "muted-foreground"] ?? t["muted-foreground"], width: selected ? 2.5 : 1.5, dash: pending ? "4 4" : undefined }),
  edgeLabelBox: (t, selected) => ({
    position: "absolute",
    left: 0,
    top: 0,
    height: FLOW_EDGE_LABEL_HEIGHT,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9999,
    borderWidth: selected ? 1.5 : 0.75,
    borderColor: selected ? t.primary : t["muted-foreground"],
    backgroundColor: t.background,
    transformOrigin: "top left",
  }),
  edgeLabelText: (t) => ({ fontFamily: MONO_FONT, fontSize: 11, lineHeight: 14, color: t["muted-foreground"] }),
};
export const iosSkin: FlowEditorSkin = webSkin;
export const androidSkin: FlowEditorSkin = webSkin;

/** The left offset of the input and output port dots inside a node card. */
export const FLOW_PORT_OFFSET = { in: -PORT / 2 - 1, out: FLOW_NODE_WIDTH - PORT / 2 - 1 };
