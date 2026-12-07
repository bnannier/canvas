import { useTheme } from "../../style/index.js";
import { createTabs, type TabsProps } from "./tabs.shared.js";
import { webSkin } from "./tabs.styles.js";

// The embedded console strip spans the run card, with an inset row of choices.
const RunTabList = createTabs({
  ...webSkin,
  underlineRow: (tokens, wrap, block) => ({
    ...webSkin.underlineRow(tokens, wrap, block),
    minHeight: 40, alignItems: "center", paddingHorizontal: 12,
    columnGap: 8, borderBottomWidth: 0,
  }),
  underlineTrigger: (tokens, selected, dark) => ({
    ...webSkin.underlineTrigger(tokens, selected, dark), height: 33, paddingHorizontal: 8, gap: 6,
  }),
});

export function RunTabs(props: TabsProps) {
  const { tokens } = useTheme();
  return <RunTabList {...props} style={[{
    alignSelf: "stretch", borderTopWidth: 1, borderBottomWidth: 1,
    borderColor: tokens.border, backgroundColor: tokens.muted,
  }, props.style]} />;
}
