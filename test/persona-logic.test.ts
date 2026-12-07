import { expect, it } from "bun:test";
import { BOX, bodyDiameter, tracksFor, stillFor, type Size, type State } from "../src/atoms/persona/persona.logic.ts";
import { PERSONA_MOTION as M } from "../src/atoms/persona/persona.motion.ts";

const states = Object.keys(M.stills) as State[];
it("fits the body and halo within the box at the peak of every track", () => {
  for (const size of Object.keys(BOX) as Size[])
    for (const state of states) {
      const drawing = tracksFor(state, size);
      const max = (scale: typeof drawing.swell.scale) =>
        typeof scale === "object" ? Math.max(...scale.outputRange) : scale ?? 1;
      expect(bodyDiameter(size) * max(drawing.swell.scale) * max(drawing.beat?.scale)).toBeLessThanOrEqual(BOX[size]);
      expect(max(drawing.halo?.scale)).toBeLessThanOrEqual(1);
    }
});
it("wraps linear rotations by full turns and hides the traveling rings at the wrap", () => {
  for (const period of Object.values(M.clocks)) expect(24000 % period).toBe(0);
  for (const state of states) {
    const scene = tracksFor(state, "base");
    for (const layer of [scene.swell, scene.beat, scene.halo, ...scene.blooms, ...scene.rings, ...scene.sparks]) {
      for (const [property, track] of Object.entries(layer ?? {})) {
        if (typeof track !== "object") continue;
        expect(track.inputRange[0]).toBe(0);
        expect(track.inputRange.at(-1)).toBe(1);
        track.inputRange.slice(1).forEach((v, i) => expect(v).toBeGreaterThan(track.inputRange[i]!));
        if (property === "rotate") expect(Math.abs(track.outputRange.at(-1)! - track.outputRange[0]!) % 360).toBe(0);
        if (track.clock === "ripple") {
          const opacity = layer!.opacity;
          if (typeof opacity !== "object") throw Error("Missing ripple opacity");
          expect(opacity.outputRange[0]).toBe(0);
          expect(opacity.outputRange.at(-1)).toBe(0);
        }
      }
    }
  }
});
it("has five distinct stills", () => {
  expect(new Set(states.map((state) => JSON.stringify(stillFor(state)))).size).toBe(5);
});
