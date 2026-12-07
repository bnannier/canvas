import { expect, it } from "bun:test";
import { frameLabel, frameLocation, frameTitle, frameworkWords, isFrameworkFrame, stackCopy, stackTitle } from "../src/molecules/stack-trace/stack-trace.logic.ts";

const frame = { text: "at f (src/a.ts:7:4)", name: "f", file: "src/a.ts", line: 7, column: 4 };

it("classifies framework files and honors both explicit overrides", () => {
  expect(isFrameworkFrame(frame)).toBe(false);
  for (const file of [undefined, "", "/app/node_modules/pkg/a.js", "node:events"]) {
    expect(isFrameworkFrame({ ...frame, file })).toBe(true);
    expect(isFrameworkFrame({ ...frame, file, framework: false })).toBe(false);
  }
  expect(isFrameworkFrame({ ...frame, framework: true })).toBe(true);
});

it("formats each available location part and isolates the readable frame title", () => {
  expect(frameLocation(frame)).toBe("src/a.ts:7:4");
  expect(frameLocation({ ...frame, line: undefined })).toBe("src/a.ts:4");
  expect(frameLocation({ ...frame, file: undefined })).toBe("7:4");
  expect(frameLocation({ ...frame, column: undefined })).toBe("src/a.ts:7");
  expect(frameTitle(frame)).toBe("\u2066f (src/a.ts:7:4)\u2069");
  expect(frameTitle({ ...frame, name: undefined })).toBe("\u2066src/a.ts:7:4\u2069");
  expect(frameTitle({ text: "at <anonymous>", framework: false })).toBe("\u2066at <anonymous>\u2069");
});

it("names frames without bidi marks and lets the app replace the entire name", () => {
  const link = { ...frame, href: "https://example.com/a", external: true };
  expect(frameLabel(link)).toBe("f, src/a.ts, line 7, opens in the browser");
  expect(frameLabel({ ...link, accessibilityLabel: "Open the failed call" })).toBe("Open the failed call");
});

it("names only the first message line and copies the original raw stack in order", () => {
  const message = "  Error: missing file  \r\nSee configuration.";
  expect(stackTitle(message)).toBe("Failed: Error: missing file");
  expect(stackTitle(message, "Seed failed")).toBe("Seed failed");
  expect(stackCopy(message, [frame, frame])).toBe([message, frame.text, frame.text].join("\n"));
  expect(stackCopy(message, [])).toBe(message);
  expect(frameworkWords(1)).toBe("1 framework frame");
  expect(frameworkWords(3)).toBe("3 framework frames");
});
