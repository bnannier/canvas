import { describe, expect, it } from "bun:test";
import { alpha, contrastRatio } from "../src/style/color.ts";
import { SOFT_ALPHA } from "../src/style/soft-roles.ts";
import { statusColors } from "../src/style/status.ts";
import { colorsFor, darkColors, lightColors, PALETTES } from "../src/style/tokens.ts";
import { ansiInk, ansiWash, parseAnsi, sameAnsiSpans, stripAnsi, type AnsiColor } from "../src/molecules/code-block/ansi.ts";
import { syntaxColor } from "../src/molecules/code-block/tokenize.ts";

const ESC = "\u001b";
const sgr = (codes: string, text: string) => `${ESC}[${codes}m${text}`;
const indices = Array.from({ length: 16 }, (_, i) => i as AnsiColor);

describe("ANSI output parsing", () => {
  it("retains all sixteen foreground and background indices", () => {
    const source = indices.map((i) => {
      const foreground = i < 8 ? 30 + i : 90 + i - 8;
      const background = i < 8 ? 40 + i : 100 + i - 8;
      return sgr(`${foreground};${background}`, `color ${i}`);
    }).join("");
    expect(parseAnsi(source)).toEqual([indices.map((i) => ({ text: `color ${i}`, style: { foreground: i, background: i } }))]);
  });

  it("maps indexed, cube, grayscale and direct RGB colors to the palette", () => {
    const source = sgr("38;5;4;48;5;46", "indexed") +
      sgr("38;5;196;48;5;248", "cube and gray") +
      sgr("38;02;15;15;255;48;2;120;0;130", "RGB") +
      sgr("38:2::0:250:250;48:2:80:80:0", "colon RGB") +
      sgr("38:5:13", "colon index");
    expect(parseAnsi(source)).toEqual([[
      { text: "indexed", style: { foreground: 4, background: 10 } },
      { text: "cube and gray", style: { foreground: 9, background: 7 } },
      { text: "RGB", style: { foreground: 12, background: 5 } },
      { text: "colon RGB", style: { foreground: 14, background: 3 } },
      { text: "colon index", style: { foreground: 13, background: 3 } },
    ]]);
  });

  it("does not interpret incomplete or out-of-range extended color channels as decorations", () => {
    expect(parseAnsi(sgr("31", "red") + sgr("38;2;2;7", "still red") +
      sgr("48;5;999;1", "bold red") + sgr("58;5;9", " still bold red") +
      sgr("38;3;9;3;4", " and no other decoration"))).toEqual([[
      { text: "redstill red", style: { foreground: 1 } },
      { text: "bold red still bold red and no other decoration", style: { foreground: 1, bold: true } },
    ]]);
  });

  it("applies decoration, individual resets and both forms of a full reset", () => {
    const source = sgr("32;43;1;2;3;4;7;9", "all") +
      sgr("22;23;24;27;29", "colors") + sgr("39", "background") +
      sgr("49", "plain") + sgr("1", "bold") + sgr("0", "reset") +
      sgr("3", "italic") + sgr("", "plain again");
    expect(parseAnsi(source)).toEqual([[
      { text: "all", style: { foreground: 2, background: 3, bold: true, dim: true, italic: true, underline: true, inverse: true, strikethrough: true } },
      { text: "colors", style: { foreground: 2, background: 3 } },
      { text: "background", style: { background: 3 } },
      { text: "plain", style: {} },
      { text: "bold", style: { bold: true } },
      { text: "reset", style: {} },
      { text: "italic", style: { italic: true } },
      { text: "plain again", style: {} },
    ]]);
  });

  it("resets all styles at CRLF and LF and keeps empty rows", () => {
    expect(parseAnsi(sgr("35;44;1;4", "first\r\nsecond\n\n"))).toEqual([
      [{ text: "first", style: { foreground: 5, background: 4, bold: true, underline: true } }],
      [{ text: "second", style: {} }], [], [],
    ]);
  });

  it("restarts a progress row after a carriage return once replacement text arrives", () => {
    const firstFrame = sgr("32", "Working 10%") + "\r";
    expect(parseAnsi(firstFrame)).toEqual([[{ text: "Working 10%", style: { foreground: 2 } }]]);
    const complete = firstFrame + "Done\r\nNext";
    expect(parseAnsi(complete)).toEqual([
      [{ text: "Done", style: { foreground: 2 } }],
      [{ text: "Next", style: {} }],
    ]);
    expect(stripAnsi(complete)).toBe("Working 10%\rDone\r\nNext");
  });

  it("removes CSI, OSC, string controls and character set selectors while keeping their visible text", () => {
    const source = `${ESC}[?25l${ESC}]8;;https://example.test${ESC}\\docs${ESC}]8;;\u0007` +
      `${ESC}Pinternal data${ESC}\\${ESC}(B normal${ESC}[2K\u009d0;title\u009c` +
      `\u009b91m red`;
    expect(parseAnsi(source)).toEqual([[
      { text: "docs normal", style: {} },
      { text: " red", style: { foreground: 9 } },
    ]]);
    expect(stripAnsi(source)).toBe("docs normal red");
  });

  it("withholds incomplete SGR and OSC sequences while a chunk streams in", () => {
    const before = "visible";
    for (const cut of [ESC, `${ESC}[`, `${ESC}[38;2;255`, `${ESC}]8;;https://example.test`, `${ESC}]0;title${ESC}`]) {
      expect(parseAnsi(before + cut)).toEqual([[{ text: before, style: {} }]]);
      expect(stripAnsi(before + cut)).toBe(before);
    }
    expect(parseAnsi(before + sgr("38;2;255;0;0", " red"))[0][1]).toEqual({ text: " red", style: { foreground: 9 } });
  });

  it("compares spans by text and individual style fields", () => {
    const [row] = parseAnsi(sgr("31;4", "same text"));
    expect(sameAnsiSpans(row, parseAnsi(sgr("4;31", "same text"))[0])).toBe(true);
    expect(sameAnsiSpans(row, parseAnsi(sgr("32;4", "same text"))[0])).toBe(false);
    expect(sameAnsiSpans(row, parseAnsi(sgr("31;4", "longer text"))[0])).toBe(false);
  });
});

describe("ANSI rendering colors", () => {
  it("reads ANSI ink and wash colors from the bed's theme roles", () => {
    for (const [tokens, dark] of [[lightColors, false], [darkColors, true]] as const) {
      expect(ansiInk(0, tokens, dark)).toBe(tokens["subtle-foreground"]!);
      expect(ansiInk(8, tokens, dark)).toBe(tokens["muted-foreground"]);
      expect(ansiInk(15, tokens, dark)).toBe(tokens.foreground);
      expect(ansiInk(9, tokens, dark)).toBe(statusColors(tokens, "error").ink);
      expect(ansiInk(2, tokens, dark)).toBe(statusColors(tokens, "success").ink);
      expect(ansiInk(11, tokens, dark)).toBe(statusColors(tokens, "warning").ink);
      expect(ansiInk(4, tokens, dark)).toBe(tokens["chart-6"]);
      expect(ansiInk(13, tokens, dark)).toBe(tokens["chart-7"]);
      expect(ansiInk(6, tokens, dark)).toBe(syntaxColor("tag", tokens, dark));
      expect(ansiWash(8, tokens, dark)).toBe(tokens.muted);
      expect(ansiWash(2, tokens, dark)).toBe(statusColors(tokens, "success").wash);
      expect(ansiWash(12, tokens, dark)).toBe(alpha(tokens["chart-6"], SOFT_ALPHA[dark ? "dark" : "light"].info));
    }
  });

  it("meets 4.5:1 on the code wells and the fixed dark terminal", () => {
    for (const palette of PALETTES) {
      for (const scheme of ["light", "dark"] as const) {
        const tokens = colorsFor(palette, scheme);
        for (const index of indices) {
          expect(contrastRatio(ansiInk(index, tokens, scheme === "dark"), tokens["surface-sunken"]!)).toBeGreaterThanOrEqual(4.5);
        }
      }
    }
    for (const index of indices) {
      expect(contrastRatio(ansiInk(index, darkColors, true), darkColors.background)).toBeGreaterThanOrEqual(4.5);
    }
  });
});
