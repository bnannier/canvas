import { expect, it } from "bun:test";
import { SPEECH_RING } from "../src/molecules/speech-input/speech-input.motion.ts";
import { ringShape } from "../src/molecules/speech-input/speech-input.ring.tsx";

it("the ring table follows the hand-off timeline pulse and staggers three rings", () => {
  expect(SPEECH_RING).toEqual({ period: 2400, travel: 10, fadeAt: 0.7, curve: [0.25, 0.1, 0.25, 1], offsets: [0, 1/3, 2/3], alpha: { dark: 0.35, light: 0.28 } });
  expect(ringShape(0)).toBe(0);
  expect(ringShape(0.5)).toBeGreaterThan(ringShape(0.25));
  expect(ringShape(0.7)).toBe(1);
  expect(ringShape(1)).toBe(1);
});
