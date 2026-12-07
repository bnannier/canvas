import { useEffect, useRef, type ReactNode } from "react";
import { createLoopChannel, LoopView, Text, useReducedMotion, useTheme, View, type TextStyle } from "../../style/index.js";
import { TYPING, typingLift, typingOpacity } from "./message.motion.js";
import type { MessageSkin } from "./message.styles.js";

export function TypingLine({ skin, label, icon, labelStyle }: { skin: MessageSkin; label: string; icon?: ReactNode; labelStyle?: TextStyle }) {
  const { tokens } = useTheme();
  const reduced = useReducedMotion();
  const channel = useRef<ReturnType<typeof createLoopChannel> | null>(null);
  channel.current ??= createLoopChannel({ period: TYPING.period });
  const pulse = channel.current;
  useEffect(() => {
    if (reduced) { pulse.park(TYPING.parked); return; }
    pulse.play();
    return () => pulse.stop();
  }, [pulse, reduced]);
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={label} accessibilityState={{ busy: true }} aria-busy style={skin.typing.row}>
      {icon != null && <View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">{icon}</View>}
      <View style={skin.typing.dots} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {[0, 1, 2].map(index => <LoopView key={index} style={skin.typing.dot(tokens)} opacity={{
          ...typingOpacity, channel: pulse, offset: -index * TYPING.stagger / TYPING.period,
        }} translateY={reduced ? undefined : { ...typingLift, channel: pulse, offset: -index * TYPING.stagger / TYPING.period }} />)}
      </View>
      <Text style={labelStyle ?? skin.typing.label(tokens)}>{label}</Text>
    </View>
  );
}
