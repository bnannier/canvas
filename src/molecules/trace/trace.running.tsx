import { useEffect, type ReactNode } from "react";
import { Easing, type StyleProp, type ViewStyle } from "react-native";
import { useReducedMotion } from "../../style/index.js";
import { createLoopChannel, LoopView } from "../../style/loop.js";
import { thereAndBack } from "../../style/motion.js";
import { TRACE_RUNNING } from "./trace.motion.js";

const channel = createLoopChannel({ period: TRACE_RUNNING.period, shape: thereAndBack(Easing.inOut(Easing.ease)) });
const opacity = { channel, inputRange: [0, 1], outputRange: [1, TRACE_RUNNING.floor] };
let users = 0;
/** Internal shared running treatment. No React updates occur during its frames. */
export function RunningText({ running, style, children }: { running: boolean; style?: StyleProp<ViewStyle>; children: ReactNode }): ReactNode {
  const reduced = useReducedMotion();
  const active = running && !reduced;
  useEffect(() => {
    if (!active) return;
    if (users++ === 0) channel.play();
    return () => { if (--users === 0) channel.stop(); };
  }, [active]);
  return <LoopView style={style} opacity={active ? opacity : undefined}>{children}</LoopView>;
}
