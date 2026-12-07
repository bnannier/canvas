import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Animated, Easing, StyleSheet } from "react-native";
import { View, Text, useTheme, useReducedMotion, supportsNativeDriver } from "../../style/index.js";
import { useHugStyle, type LayoutStyle } from "../../style/sizing.js";
import { AnatomyScope, useAnatomyPart } from "../../style/anatomy.js";
import { BOX, type State, type Size } from "./persona.logic.js";
import { PERSONA_MOTION as M } from "./persona.motion.js";
import { PersonaScene } from "./persona.scene.js";
import type { webSkin } from "./persona.styles.js";

export interface PersonaProps {
  /** The assistant hears the user. Rings travel inward. */
  listening?: boolean;
  /** The assistant is preparing a reply. Sparks turn inside the orb. */
  thinking?: boolean;
  /** A reply is streaming or audio is playing. */
  speaking?: boolean;
  /** The session is paused. Wins over speaking, thinking and listening, in that order. */
  asleep?: boolean;
  /** 32 points, for an avatar gutter. */
  small?: boolean;
  /** 128 points. Wins over small. The default is 64. */
  large?: boolean;
  /** A visible status caption and polite live region. */
  children?: ReactNode;
  /** Centers the caption below the orb. */
  stacked?: boolean;
  /** Hides a bare orb from assistive technology. */
  decorative?: boolean;
  /** Localized name for a bare orb. Defaults to the current state. */
  accessibilityLabel?: string;
  style?: LayoutStyle;
  testID?: string;
}
export function stateOf(p: PersonaProps): State {
  if (p.asleep) return "asleep";
  if (p.speaking) return "speaking";
  if (p.thinking) return "thinking";
  if (p.listening) return "listening";
  return "idle";
}
export function sizeOf(p: PersonaProps): Size {
  if (p.large) return "large";
  if (p.small) return "small";
  return "base";
}

export type PersonaSkin = typeof webSkin;
const hidden = {
  "aria-hidden": true,
  accessibilityElementsHidden: true,
  importantForAccessibility: "no-hide-descendants" as const,
};
export function createPersona(skin: PersonaSkin) {
  return function Persona(props: PersonaProps) {
    const state = stateOf(props);
    const size = sizeOf(props);
    const reduced = useReducedMotion();
    const hug = useHugStyle();
    const { tokens } = useTheme();
    const colors = skin.colors(tokens);
    const parts = { body: useAnatomyPart("Body"), halo: useAnatomyPart("Halo"), ripples: useAnatomyPart("Ripples") };
    const label = useAnatomyPart("Label");
    const [fade] = useState(() => new Animated.Value(1));
    const [pose] = useState(() => new Animated.Value(Number(state === "asleep")));
    const [outgoing, setOutgoing] = useState<State | null>(null);
    const previous = useRef(state);
    useLayoutEffect(() => {
      const old = previous.current;
      previous.current = state;
      const sleep = Number(state === "asleep");
      if (old === state || reduced) {
        setOutgoing(null);
        fade.setValue(1);
        pose.setValue(sleep);
        return;
      }
      setOutgoing(old);
      fade.setValue(0);
      const config = {
        duration: sleep ? M.settleAsleep : M.settle,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: supportsNativeDriver,
      };
      const transition = Animated.parallel([
        Animated.timing(fade, { ...config, toValue: 1 }),
        Animated.timing(pose, { ...config, toValue: sleep }),
      ]);
      let active = true;
      transition.start(({ finished }) => {
        if (active && finished) setOutgoing(null);
      });
      return () => {
        active = false;
        transition.stop();
      };
    }, [state, reduced, fade, pose]);
    const hasCaption = props.children != null && typeof props.children !== "boolean";
    const named = !hasCaption && !props.decorative;
    const fading = !reduced && outgoing !== null && outgoing !== state;
    const poseStyle = reduced
      ? { opacity: state === "asleep" ? skin.dim : 1, transform: [{ scale: state === "asleep" ? M.asleepScale : 1 }] }
      : {
          opacity: pose.interpolate({ inputRange: [0, 1], outputRange: [1, skin.dim] }),
          transform: [{ scale: pose.interpolate({ inputRange: [0, 1], outputRange: [1, M.asleepScale] }) }],
        };
    const sceneProps = { size, reduced, colors };
    return (
      <AnatomyScope>
        <View
          testID={props.testID}
          accessible={named}
          accessibilityRole={named ? "image" : undefined}
          role={named ? "img" : undefined}
          accessibilityLabel={named ? props.accessibilityLabel ?? "Assistant is " + state : undefined}
          style={[
            hug,
            { flexDirection: props.stacked ? "column" : "row", alignItems: "center", gap: props.stacked ? 20 : 8 },
            props.style,
          ]}
        >
          <View {...hidden} style={{ width: BOX[size], height: BOX[size], pointerEvents: "none" }}>
            <Animated.View needsOffscreenAlphaCompositing style={[StyleSheet.absoluteFill, poseStyle]}>
              {fading && (
                <PersonaScene
                  key={outgoing}
                  {...sceneProps}
                  state={outgoing}
                  aura={fade.interpolate({ inputRange: [0, 1], outputRange: [1, 0] })}
                  figure={1}
                />
              )}
              <PersonaScene
                key={state}
                {...sceneProps}
                state={state}
                aura={fading ? fade : 1}
                figure={fading ? fade : 1}
                parts={parts}
              />
            </Animated.View>
          </View>
          {hasCaption && (
            <Text {...label} accessibilityLiveRegion="polite" aria-live="polite" style={skin.label(tokens)}>
              {props.children}
            </Text>
          )}
        </View>
      </AnatomyScope>
    );
  };
}
