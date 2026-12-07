import { expect, test } from "bun:test";
import { clockText, keyAction, seekValueText, sourceFor, visibleControls } from "../src/molecules/audio-player/audio-player.logic.ts";

test("time labels distinguish the start from an unknown duration", () => {
  expect([4, 723, 3723, NaN, Infinity].map(n => clockText(n))).toEqual(["0:04", "12:03", "1:02:03", "--:--", "--:--"]);
  expect(seekValueText(4, 12)).toBe("0:04 of 0:12");
  expect(seekValueText(4, 0)).toBe("0:04 of --:--");
});

test("the row fits skip and volume to its measured width and pointer", () => {
  const controls = (width: number, coarse = false) => visibleControls({ showSkip: true, showVolume: true, showMute: true, measured: width > 0, width, coarse });
  expect(controls(0)).toEqual({ skip: true, mute: true, volume: true });
  expect(controls(255).skip).toBe(false);
  expect(controls(256).skip).toBe(true);
  expect(controls(447).volume).toBe(false);
  expect(controls(448).volume).toBe(true);
  expect(controls(480, true).volume).toBe(false);
});

test("keyboard shortcuts respect the focus owner", () => {
  expect(["K", "J", "L", "M", "End", "ArrowRight", "Tab"].map(k => keyAction(k, false))).toEqual(["toggle", "back", "forward", "mute", null, null, null]);
  expect(["End", "Home", "ArrowLeft", "ArrowUp"].map(k => keyAction(k, true))).toEqual(["end", "start", "backFive", "louder"]);
});

test("asset IDs and URI sources pass through and speech carries its MIME type", () => {
  expect(sourceFor(10)).toBe(10);
  expect(sourceFor("/bundled.m4a" as unknown as number)).toEqual({ uri: "/bundled.m4a" });
  const source = { uri: "/clip.m4a" };
  expect(sourceFor(source)).toBe(source);
  expect(sourceFor({ base64: "YWJj", mediaType: "audio/mpeg" })).toEqual({ uri: "data:audio/mpeg;base64,YWJj" });
});
