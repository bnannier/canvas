import { useEffect, useId, useMemo, type ReactNode } from "react";
import { Animated, Easing, StyleSheet, type ViewStyle } from "react-native";
import Svg, { Circle, Defs, RadialGradient, Stop } from "react-native-svg";
import { View, createLoopChannel, LoopView, thereAndBack, keyframes } from "../../style/index.js";
import type { AnatomyTarget } from "../../style/anatomy.js";
import {
  BOX,
  bodyDiameter,
  stillFor,
  tracksFor,
  type Clock,
  type Layer,
  type State,
  type Size,
} from "./persona.logic.js";
import { PERSONA_MOTION as M } from "./persona.motion.js";
import type { webSkin } from "./persona.styles.js";

const breath = thereAndBack(Easing.inOut(Easing.ease));
const shapes = {
  drift: undefined,
  breath,
  sleep: breath,
  ripple: undefined,
  churn: undefined,
  flicker: breath,
  voiceSlow: breath,
  voiceFast: keyframes(M.voice),
};
const clockKeys = Object.keys(M.clocks) as Clock[];
export const channels = Object.fromEntries(
  clockKeys.map((key) => [key, createLoopChannel({ period: M.clocks[key], shape: shapes[key] })])
) as Record<Clock, ReturnType<typeof createLoopChannel>>;
const users = new Map<Clock, number>();

function bind(value: Layer["scale"]) {
  return typeof value === "object" ? { ...value, channel: channels[value.clock] } : value;
}
function MotionLayer({ layer, style, children }: { layer: Layer; style?: ViewStyle; children: ReactNode }) {
  const { scale, rotate, opacity } = layer;
  if (typeof scale === "object" || typeof rotate === "object" || typeof opacity === "object") {
    return (
      <LoopView
        scale={bind(scale)}
        rotate={bind(rotate)}
        opacity={typeof opacity === "object" ? { ...opacity, channel: channels[opacity.clock] } : undefined}
        style={style}
      >
        {children}
      </LoopView>
    );
  }
  return (
    <View style={[style, { opacity, transform: [{ scale: scale ?? 1 }, { rotate: (rotate ?? 0) + "deg" }] }]}>
      {children}
    </View>
  );
}

function Bloom({
  diameter,
  x,
  y,
  r,
  color,
  plateau = 0,
  alpha = 1,
}: {
  diameter: number;
  x: number;
  y: number;
  r: number;
  color: string;
  plateau?: number;
  alpha?: number;
}) {
  const id = "persona-" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <Svg width={diameter} height={diameter}>
      <Defs>
        <RadialGradient id={id} gradientUnits="userSpaceOnUse" cx={x} cy={y} r={r} fx={x} fy={y}>
          <Stop offset={plateau} stopColor={color} stopOpacity={alpha} />
          <Stop offset={1} stopColor={color} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={diameter / 2} cy={diameter / 2} r={diameter / 2} fill={`url(#${id})`} />
    </Svg>
  );
}

type Fade = number | Animated.Value | Animated.AnimatedInterpolation<number>;
interface Props {
  state: State;
  size: Size;
  reduced: boolean;
  aura: Fade;
  figure: Fade;
  colors: ReturnType<typeof webSkin.colors>;
  parts?: { body?: AnatomyTarget; halo?: AnatomyTarget; ripples?: AnatomyTarget };
}
const centered: ViewStyle = { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center" };
const overlay = StyleSheet.absoluteFill;
export function PersonaScene({ state, size, reduced, aura, figure, colors, parts }: Props) {
  const box = BOX[size];
  const body = bodyDiameter(size);
  const drawing = useMemo(() => (reduced ? stillFor(state) : tracksFor(state, size)), [reduced, state, size]);
  useEffect(() => {
    const keys = new Set<Clock>();
    for (const layer of [
      drawing.swell,
      drawing.beat,
      drawing.halo,
      ...drawing.rings,
      ...drawing.blooms,
      ...drawing.sparks,
    ]) {
      for (const property of Object.values(layer ?? {})) if (typeof property === "object") keys.add(property.clock);
    }
    for (const key of keys) {
      const count = users.get(key) ?? 0;
      if (!count) channels[key].play();
      users.set(key, count + 1);
    }
    return () => {
      for (const key of keys) {
        const count = users.get(key)! - 1;
        users.set(key, count);
        if (!count) channels[key].stop();
      }
    };
  }, [drawing]);
  const disc = (
    <View
      {...parts?.body}
      style={{ width: body, height: body, borderRadius: 9999, overflow: "hidden", backgroundColor: colors.base }}
    >
      {drawing.blooms.map((layer, i) => {
        const [x, y] = M.drawing.blooms[i]!;
        return (
          <MotionLayer key={i} layer={layer} style={overlay}>
            <Bloom
              diameter={body}
              x={body * x}
              y={body * y}
              r={body * M.drawing.bloomRadius}
              alpha={M.drawing.bloomAlpha}
              color={colors.blooms[i] ?? colors.base}
            />
          </MotionLayer>
        );
      })}
      {drawing.sparks.map((layer, i) => (
        <MotionLayer key={i} layer={layer} style={overlay}>
          <Svg width={body} height={body}>
            <Circle
              cx={(body / 2) * (1 + M.drawing.orbits[i]!)}
              cy={body / 2}
              r={M.drawing.sparkRadius[size]}
              fill={colors.spark}
            />
          </Svg>
        </MotionLayer>
      ))}
    </View>
  );
  const stroke = M.drawing.ringStroke[size];
  return (
    <View style={overlay}>
      <Animated.View needsOffscreenAlphaCompositing style={[overlay, { opacity: aura }]}>
        {drawing.halo && (
          <View {...parts?.halo} style={overlay}>
            <MotionLayer layer={drawing.halo}>
              <Bloom
                diameter={box}
                x={box / 2}
                y={box / 2}
                r={box / 2}
                color={colors.halo ?? colors.ring}
                plateau={body / box}
              />
            </MotionLayer>
          </View>
        )}
        {drawing.rings.length > 0 && (
          <View {...parts?.ripples} style={overlay}>
            {drawing.rings.map((layer, i) => (
              <MotionLayer key={i} layer={layer} style={overlay}>
                <Svg width={box} height={box}>
                  <Circle
                    cx={box / 2}
                    cy={box / 2}
                    r={(box - stroke) / 2}
                    fill="none"
                    stroke={colors.ring}
                    strokeWidth={stroke}
                  />
                </Svg>
              </MotionLayer>
            ))}
          </View>
        )}
      </Animated.View>
      <Animated.View needsOffscreenAlphaCompositing style={[centered, { opacity: figure }]}>
        <MotionLayer layer={drawing.swell}>
          {drawing.beat ? <MotionLayer layer={drawing.beat}>{disc}</MotionLayer> : disc}
        </MotionLayer>
      </Animated.View>
    </View>
  );
}
