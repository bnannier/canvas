import { Easing } from "react-native";

/** The v4 hand-off's dots keyframes, sampled along CSS ease between each pair. */
export const TYPING = {
  period: 1200, stops: [0, 0.4, 0.8, 1], opacity: [0.25, 1, 0.25, 0.25],
  lift: [0, -2, 0, 0], stagger: 150, curve: [0.25, 0.1, 0.25, 1] as const, parked: 0.4,
};
function track(values: number[]) {
  const ease = Easing.bezier(...TYPING.curve);
  const inputRange = [0], outputRange = [values[0]!];
  for (let i = 1; i < TYPING.stops.length; i++) {
    const start = TYPING.stops[i - 1]!, end = TYPING.stops[i]!;
    const from = values[i - 1]!, to = values[i]!;
    for (let step = 1; step <= 8; step++) {
      inputRange.push(start + (end - start) * step / 8);
      outputRange.push(from + (to - from) * ease(step / 8));
    }
  }
  return { inputRange, outputRange };
}
export const typingOpacity = track(TYPING.opacity);
export const typingLift = track(TYPING.lift);
