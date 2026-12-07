import { PERSONA_MOTION as M } from "./persona.motion.js";

export type State = keyof typeof M.stills;
export type Clock = keyof typeof M.clocks;
export const BOX = { small: 32, base: 64, large: 128 } as const;
export type Size = keyof typeof BOX;
export function bodyDiameter(size: Size) {
  const fraction = size === "small" ? 0.86 : 0.72;
  return BOX[size] * fraction;
}

interface Track {
  clock: Clock;
  inputRange: readonly number[];
  outputRange: readonly number[];
  offset: number;
}
export interface Layer {
  scale?: Track | number;
  opacity?: Track | number;
  rotate?: Track | number;
}
interface Drawing {
  swell: Layer;
  beat?: Layer;
  halo?: Layer;
  rings: Layer[];
  sparks: Layer[];
  blooms: Layer[];
}

function track(
  clock: Clock,
  outputRange: readonly number[],
  offset = 0,
  inputRange: readonly number[] = [0, 1]
): Track {
  return { clock, inputRange, outputRange, offset };
}

export function tracksFor(state: State, size: Size): Drawing {
  const config = M[state];
  const scene: Drawing = { swell: { scale: track(config.pulse, config.swell) }, rings: [], sparks: [], blooms: [] };
  if (state === "asleep") {
    scene.blooms = [{}, { rotate: M.stills.asleep.bloomTurn }];
    return scene;
  }
  const active = M[state];
  const haloClock = state === "speaking" ? "voiceFast" : active.pulse;
  scene.halo = { scale: track(haloClock, active.halo), opacity: track(haloClock, active.intensity) };
  const churn = state === "thinking";
  const orbit = churn ? "churn" : "drift";
  scene.blooms = [
    { rotate: track(orbit, M.turns.forward) },
    {
      rotate: track(orbit, churn ? M.turns.churnReverse : M.turns.reverse, churn ? 0 : M.turns.reverseOffset),
    },
  ];
  if (state === "listening") {
    scene.rings = M.drawing.offsets.map((offset) => ({
      scale: track("ripple", [1, bodyDiameter(size) / BOX[size]], offset),
      opacity: track("ripple", M.listening.ringAlpha, offset, M.listening.ringTime),
    }));
  }
  if (churn) {
    scene.sparks = M.drawing.offsets.map((offset, i) => ({
      rotate: track("churn", i === 1 ? M.turns.reverse : M.turns.forward, offset),
      opacity: track("flicker", M.thinking.sparkAlpha, offset),
    }));
  }
  if (state === "speaking") scene.beat = { scale: track("voiceFast", M.speaking.beat) };
  return scene;
}

export function stillFor(state: State): Drawing {
  const still = M.stills[state];
  return {
    swell: { scale: still.swell },
    halo: "halo" in still ? { scale: still.halo[0], opacity: still.halo[1] } : undefined,
    rings: "rings" in still ? still.rings.map(([scale, opacity]) => ({ scale, opacity })) : [],
    sparks: "sparks" in still ? still.sparks.map((rotate) => ({ rotate })) : [],
    blooms: [{}, { rotate: "bloomTurn" in still ? still.bloomTurn : 0 }],
  };
}
