import { expect, test } from "bun:test";
import { previewName, triggerName, voiceDetail, voiceGroups, voiceMatches } from "../src/organisms/voice-selector/voice-selector.logic.ts";

const voice = { value: "voice-id", label: "Alloy", gender: "Neutral", accent: "American", age: "Young", description: "Clear", keywords: ["narrator", "news"], group: "Narration" };
test("voice search trims and matches all visible and hidden attributes", () => {
  for (const query of [" ID ", "LLOY", "neutral", "american", "Young", "CLEAR", "narr", "NEWS", ""]) expect(voiceMatches(voice, query)).toBe(true);
  expect(voiceMatches(voice, "absent")).toBe(false);
  expect(voiceDetail(voice)).toBe("Neutral · American · Young · Clear");
  expect(voiceDetail({ value: "x", label: "X", gender: " " })).toBeUndefined();
});
test("group order follows first appearance, with identity and selection preserved after search", () => {
  const other = { value: "other", label: "Clear voice", group: "News" };
  const final = { ...voice, value: "final", label: "Clear voice" };
  const groups = voiceGroups([{ ...voice, description: undefined }, other, final], "clear", "final");
  expect(groups.map(g => g.heading)).toEqual(["Narration", "News"]);
  expect(groups.flatMap(g => g.items.map(item => [item.id, item.checked]))).toEqual([["final", true], ["other", false]]);
  expect(voiceGroups([voice], "missing")).toEqual([]);
});
test("preview and trigger name their action and choice once", () => {
  expect(previewName(voice, false)).toBe("Play Alloy");
  expect(previewName(voice, true)).toBe("Pause Alloy");
  expect(triggerName("Voice", "Alloy", "Select a voice")).toBe("Voice, Alloy");
  expect(triggerName("Voice", undefined, "Select a voice")).toBe("Voice, Select a voice");
  expect(triggerName("Voice", "Voice", "Select a voice")).toBe("Voice");
});
