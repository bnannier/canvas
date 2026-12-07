import { describe, expect, it } from "bun:test";
import { isolateStat } from "../src/molecules/trace/trace.logic.ts";
import { TRACE_RUNNING } from "../src/molecules/trace/trace.motion.ts";
import { androidSkin, iosSkin, webSkin } from "../src/molecules/trace/trace.styles.ts";
import { alpha, composite, contrastRatio } from "../src/style/color.ts";
import { destructiveText } from "../src/style/destructive-text.ts";
import { isolate } from "../src/style/isolate.ts";
import { MONO_FONT } from "../src/style/mono.ts";
import { tabularNums } from "../src/style/numerals.ts";
import { colorsFor, lightColors } from "../src/style/tokens.ts";

const palettes = ["violet", "cyan", "mint", "rose", "amber"] as const;
const schemes = ["light", "dark"] as const;
const beds = ["background", "card"] as const;

describe("Trace look", () => {
  it("uses the measured row, glyph, and type metrics in the shared skin", () => {
    expect(iosSkin).toBe(webSkin);
    expect(androidSkin).toBe(webSkin);
    expect(webSkin.root.gap).toBe(8);
    expect(webSkin.row).toMatchObject({ gap: 4, borderRadius: 8, alignItems: "center" });
    expect(webSkin.line).toMatchObject({ gap: 8, alignItems: "center" });
    for (const glyph of [webSkin.leading, webSkin.indicator]) {
      expect(glyph).toMatchObject({ width: 16, height: 16, flexShrink: 0 });
    }
    expect(webSkin.title).toMatchObject({ fontSize: 14, lineHeight: 20, fontWeight: "400" });
    expect(webSkin.titleCell).toMatchObject({ minWidth: 0, flexShrink: 1 });
    expect(webSkin.detail).toMatchObject({ fontSize: 14, lineHeight: 20, fontWeight: "400", flexShrink: 0, ...tabularNums() });
    expect(webSkin.detail.fontFamily).toBeUndefined();
    expect(webSkin.numericDetail.fontFamily).toBe(MONO_FONT);
  });

  it("insets expanded content behind the measured logical start rule", () => {
    expect(webSkin.content(lightColors)).toMatchObject({
      marginTop: 8,
      marginBottom: 4,
      marginStart: 7,
      paddingStart: 16,
      paddingEnd: 4,
      borderStartWidth: 1,
      borderStartColor: lightColors.border,
    });
    expect(webSkin.contentText(lightColors)).toMatchObject({ fontSize: 16, lineHeight: 26 });
  });

  it("uses the authored status inks and opacity in every palette and scheme", () => {
    expect(webSkin.pendingOpacity).toBe(0.6);
    expect(TRACE_RUNNING).toEqual({ period: 1400, floor: 0.6 });
    for (const scheme of schemes) {
      for (const palette of palettes) {
        const tokens = colorsFor(palette, scheme);
        for (const status of ["done", "running", "pending"] as const) {
          expect(webSkin.ink(tokens, status, false)).toBe(tokens["muted-foreground"]);
          expect(webSkin.ink(tokens, status, true)).toBe(tokens.foreground);
        }
        expect(webSkin.ink(tokens, "error", false)).toBe(destructiveText(tokens));
        expect(webSkin.ink(tokens, "error", true)).toBe(destructiveText(tokens));
      }
    }
  });

  it("records which status treatments fall below 4.5:1 on page and card backgrounds", () => {
    const audit = [];
    for (const scheme of schemes) {
      for (const palette of palettes) {
        const tokens = colorsFor(palette, scheme);
        const done = webSkin.ink(tokens, "done", false);
        const running = webSkin.ink(tokens, "running", false);
        const pending = webSkin.ink(tokens, "pending", false);
        const error = webSkin.ink(tokens, "error", false);
        for (const bed of beds) {
          const surface = tokens[bed];
          const ratios = {
            done: contrastRatio(done, surface),
            running: contrastRatio(running, surface),
            "running trough": contrastRatio(composite(alpha(running, TRACE_RUNNING.floor), surface), surface),
            pending: contrastRatio(composite(alpha(pending, webSkin.pendingOpacity), surface), surface),
            error: contrastRatio(error, surface),
          };
          const shortfalls = Object.entries(ratios).filter(([, ratio]) => ratio < 4.5).map(([status]) => status);
          const expected = ["running trough", "pending"];
          if (scheme === "light" && bed === "background") expected.push("error");
          expect(shortfalls, `${scheme} ${palette} on ${bed}`).toEqual(expected);
          audit.push({
            scheme, palette, bed,
            done: ratios.done.toFixed(3),
            running: ratios.running.toFixed(3),
            "running trough": ratios["running trough"].toFixed(3),
            pending: ratios.pending.toFixed(3),
            error: ratios.error.toFixed(3),
            shortfalls: shortfalls.join(", "),
          });
        }
      }
    }
    if (process.env.CANVAS_TRACE_CONTRAST_AUDIT === "1") console.table(audit);
  });

  it("keeps numeric stats left-to-right while labels follow the paragraph direction", () => {
    expect(isolateStat("+48 -12")).toBe("\u2066+48 -12\u2069");
    expect(isolateStat(0)).toBe("\u20660\u2069");
    expect(isolateStat("12 results")).toBe("12 results");
    expect(isolate("a/b")).toBe("\u2066a/b\u2069");
  });
});
