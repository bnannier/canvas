import { useEffect, useMemo } from "react";
import { Easing, StyleSheet } from "react-native";
import { LoopView, View, createLoopChannel, useReducedMotion } from "../../style/index.js";
import type { AnatomyTarget } from "../../style/anatomy.js";
import { SPEECH_RING } from "./speech-input.motion.js";

const ease = Easing.bezier(...SPEECH_RING.curve);
export const ringShape = (phase: number) => ease(Math.min(phase / SPEECH_RING.fadeAt, 1));

export function SpeechRings({ diameter, color, part }: {
  diameter: number;
  color: string;
  part?: AnatomyTarget;
}) {
  const reduced = useReducedMotion();
  const channel = useMemo(() => createLoopChannel({ period: SPEECH_RING.period, shape: ringShape }), []);
  useEffect(() => {
    if (reduced) return;
    channel.play(0);
    return () => channel.stop();
  }, [channel, reduced]);
  if (reduced) return null;
  return (
    <View {...part} style={[StyleSheet.absoluteFill, { pointerEvents: "none" }]} aria-hidden
      accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {SPEECH_RING.offsets.map(offset => {
        const track = { channel, offset, inputRange: [0, 1] };
        return <LoopView key={offset}
          style={[StyleSheet.absoluteFill, { borderRadius: 9999, backgroundColor: color }]}
          opacity={{ ...track, outputRange: [1, 0] }}
          scale={{ ...track, outputRange: [1, 1 + 2 * SPEECH_RING.travel / diameter] }} />;
      })}
    </View>
  );
}
