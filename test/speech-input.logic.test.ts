import { expect, it } from "bun:test";
import { intentOf, sizeOf, statusOf } from "../src/molecules/speech-input/speech-input.shared.tsx";
import { nextPress, speechName } from "../src/molecules/speech-input/speech-input.logic.ts";

it("resolves capture states, idle intent and box size in precedence order", () => {
  expect(statusOf({})).toBe("idle");
  expect(statusOf({ listening: true })).toBe("listening");
  expect(statusOf({ listening: true, processing: true })).toBe("processing");
  expect(statusOf({ listening: true, processing: true, denied: true })).toBe("denied");
  expect(statusOf({ listening: true, processing: true, denied: true, unsupported: true })).toBe("unsupported");
  expect(intentOf({})).toBe("default");
  expect(intentOf({ ghost: true })).toBe("ghost");
  expect(intentOf({ outline: true, ghost: true })).toBe("outline");
  expect(intentOf({ outline: true, ghost: true, secondary: true })).toBe("secondary");
  expect(sizeOf({})).toBe("default");
  expect(sizeOf({ large: true })).toBe("large");
  expect(sizeOf({ small: true, large: true })).toBe("small");
});

it("names each action, permits retry after refusal and honors custom idle copy", () => {
  const states = ["idle", "listening", "processing", "denied", "unsupported"] as const;
  expect(speechName("idle")).toBe("Start voice input");
  expect(states.map(state => speechName(state, "Dictate"))).toEqual([
    "Dictate", "Stop voice input", "Transcribing", "Start voice input, microphone access is blocked", "Voice input isn't available",
  ]);
  expect(states.map(nextPress)).toEqual(["start", "stop", null, "start", null]);
});
