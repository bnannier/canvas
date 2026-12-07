import { useEffect, useMemo } from "react";
import { View, useReducedMotion, useTheme } from "../../style/index.js";
import { createLoopChannel, LoopView } from "../../style/loop.js";
import { type ViewCamera } from "../../style/view-camera.js";
import { flowEdgeTrack, type FlowNode } from "./flow-editor.logic.js";
import { FLOW_EDGE_RUNNING } from "./flow-editor.motion.js";
import { type FlowEditorSkin } from "./flow-editor.styles.js";

const channel = createLoopChannel({ period: FLOW_EDGE_RUNNING.period });
let activeDots = 0;

export function EdgeRunDot({ from, to, labelled, camera, skin, testID }: {
  from: FlowNode; to: FlowNode; labelled: boolean; camera: ViewCamera; skin: FlowEditorSkin; testID?: string;
}) {
  const reduced = useReducedMotion();
  const { tokens } = useTheme();
  const track = useMemo(() => flowEdgeTrack(from, to), [from, to]);
  useEffect(() => {
    if (reduced) return;
    if (activeDots++ === 0) channel.play();
    return () => { if (--activeDots === 0) channel.stop(); };
  }, [reduced]);
  const rest = (track.inputRange.length - 1) * (labelled ? 0.25 : 0.5);
  return (
    <View pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden
      style={[skin.edgeDotLayer, { transform: [{ translateX: camera.tx }, { translateY: camera.ty }, { scale: camera.k }] }]}>
      {reduced ? <View testID={testID} style={[skin.edgeDot(tokens), { transform: [{ translateX: track.xs[rest]! }, { translateY: track.ys[rest]! }] }]} />
        : <LoopView testID={testID} style={skin.edgeDot(tokens)}
            translateX={{ channel, inputRange: track.inputRange, outputRange: track.xs }}
            translateY={{ channel, inputRange: track.inputRange, outputRange: track.ys }} />}
    </View>
  );
}
