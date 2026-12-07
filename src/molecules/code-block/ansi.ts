import { alpha } from "../../style/color.js";
import { SOFT_ALPHA } from "../../style/soft-roles.js";
import { statusColors } from "../../style/status.js";
import type { ColorTokens } from "../../style/tokens.js";
import { syntaxColor } from "./tokenize.js";

/** A standard or bright ANSI palette index. */
export type AnsiColor = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15;

export interface AnsiStyle {
  foreground?: AnsiColor;
  background?: AnsiColor;
  bold?: boolean;
  dim?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  inverse?: boolean;
}

export interface AnsiSpan {
  text: string;
  style: AnsiStyle;
}

const TONES = [undefined, "error", "success", "warning"] as const;
const HUES = [undefined, undefined, undefined, undefined, "chart-6", "chart-7", "chart-2"] as const;

/** The theme ink for an ANSI foreground index. */
export function ansiInk(color: AnsiColor, tokens: ColorTokens, dark = false): string {
  const index = color % 8;
  const tone = TONES[index];
  if (tone) return statusColors(tokens, tone).ink;
  if (index === 6 && !dark) return syntaxColor("tag", tokens, false);
  const hue = HUES[index];
  if (hue) return tokens[hue];
  if (color === 0) return tokens["subtle-foreground"] ?? tokens["muted-foreground"];
  if (color === 8) return tokens["muted-foreground"];
  return tokens.foreground;
}

/** The theme wash for an ANSI background index. */
export function ansiWash(color: AnsiColor, tokens: ColorTokens, dark: boolean): string {
  const index = color % 8;
  const tone = TONES[index];
  if (tone) return statusColors(tokens, tone).wash;
  const hue = HUES[index];
  return hue ? alpha(tokens[hue], SOFT_ALPHA[dark ? "dark" : "light"].info) : tokens.muted;
}

// The terminal's reference palette measures color distance only. Rendering uses theme inks.
const PALETTE = [
  [0, 0, 0], [128, 0, 0], [0, 128, 0], [128, 128, 0],
  [0, 0, 128], [128, 0, 128], [0, 128, 128], [192, 192, 192],
  [128, 128, 128], [255, 0, 0], [0, 255, 0], [255, 255, 0],
  [0, 0, 255], [255, 0, 255], [0, 255, 255], [255, 255, 255],
] as const;

function nearest(red: number, green: number, blue: number): AnsiColor {
  let index = 0;
  let closest = Infinity;
  PALETTE.forEach(([r, g, b], candidate) => {
    const distance = (r - red) ** 2 + (g - green) ** 2 + (b - blue) ** 2;
    if (distance < closest) {
      closest = distance;
      index = candidate;
    }
  });
  return index as AnsiColor;
}

const CUBE = [0, 95, 135, 175, 215, 255];

function indexedColor(index: number): AnsiColor {
  if (index < 16) return index as AnsiColor;
  if (index >= 232) {
    const gray = 8 + (index - 232) * 10;
    return nearest(gray, gray, gray);
  }
  const cube = index - 16;
  return nearest(CUBE[Math.floor(cube / 36)], CUBE[Math.floor(cube / 6) % 6], CUBE[cube % 6]);
}

function extendedColor(mode: number, channels: string[]): AnsiColor | undefined {
  const count = mode === 5 ? 1 : mode === 2 ? 3 : 0;
  if (!count || channels.length !== count || channels.some((channel) => !channel || Number(channel) > 255)) {
    return undefined;
  }
  const [r, g, b] = channels.map(Number);
  return mode === 5 ? indexedColor(r) : nearest(r, g, b);
}

const COLOR_CHANNELS: Record<number, number> = { 2: 3, 3: 3, 4: 4, 5: 1 };

function applySgr(previous: AnsiStyle, parameters: string): AnsiStyle {
  let style = { ...previous };
  const fields = parameters.split(";");
  for (let i = 0; i < fields.length; i++) {
    const parts = fields[i].split(":");
    const code = Number(parts[0]);
    if (code === 38 || code === 48 || code === 58) {
      const colon = parts.length > 1;
      const mode = Number(colon ? parts[1] : fields[++i]);
      const count = COLOR_CHANNELS[mode];
      if (!colon && !count) break;
      // With colon separators the RGB form can include a color-space field.
      const channels = colon ? parts.slice(parts.length === 6 && mode === 2 ? 3 : 2) : fields.slice(i + 1, i + 1 + count);
      if (!colon) i += count;
      const color = code === 58 ? undefined : extendedColor(mode, channels);
      if (color !== undefined && code === 38) style.foreground = color;
      if (color !== undefined && code === 48) style.background = color;
      continue;
    }
    if (parts.length > 1) continue;
    switch (code) {
      case 0: style = {}; break;
      case 1: style.bold = true; break;
      case 2: style.dim = true; break;
      case 3: style.italic = true; break;
      case 4: style.underline = true; break;
      case 7: style.inverse = true; break;
      case 9: style.strikethrough = true; break;
      case 22: delete style.bold; delete style.dim; break;
      case 23: delete style.italic; break;
      case 24: delete style.underline; break;
      case 27: delete style.inverse; break;
      case 29: delete style.strikethrough; break;
      case 39: delete style.foreground; break;
      case 49: delete style.background; break;
      default:
        if (code >= 30 && code <= 37) style.foreground = (code - 30) as AnsiColor;
        if (code >= 40 && code <= 47) style.background = (code - 40) as AnsiColor;
        if (code >= 90 && code <= 97) style.foreground = (code - 82) as AnsiColor;
        if (code >= 100 && code <= 107) style.background = (code - 92) as AnsiColor;
    }
  }
  return style;
}

// CSI, OSC and the other string controls, then ordinary ESC sequences, in that order.
// Optional terminators also consume a partial sequence at the end of a streaming chunk.
const ESCAPES = [
  /(?:\x1b\[|\x9b)[0-?]*[ -/]*[@-~]?/,
  /(?:\x1b\]|\x9d)[^\x07\x1b\x9c\r\n]*(?:\x07|\x1b\\|\x9c)?/,
  /(?:\x1b[PX^_]|[\x90\x98\x9e\x9f])[^\x1b\x9c\r\n]*(?:\x1b\\|\x9c)?/,
  /\x1b[ -/]*[0-~]?|[\x80-\x9f]/,
].map((pattern) => pattern.source).join("|");
const ESCAPE_SEQUENCE = new RegExp(ESCAPES, "g");
const CONTROLS = new RegExp(`${ESCAPES}|\r\n|\r|\n`, "g");
const SGR = /^(?:\x1b\[|\x9b)([0-9;:]*)m$/;

/** Remove terminal escape sequences while preserving the source text and line breaks. */
export function stripAnsi(text: string): string {
  return text.replace(ESCAPE_SEQUENCE, "");
}

function sameStyle(a: AnsiStyle, b: AnsiStyle): boolean {
  return a === b || (a.foreground === b.foreground && a.background === b.background &&
    a.bold === b.bold && a.dim === b.dim && a.italic === b.italic && a.underline === b.underline &&
    a.strikethrough === b.strikethrough && a.inverse === b.inverse);
}

/** Compare the text and style of individual runs for memoized output rows. */
export function sameAnsiSpans(a: readonly AnsiSpan[], b: readonly AnsiSpan[]): boolean {
  return a === b || (a.length === b.length && a.every((span, i) =>
    span.text === b[i].text && sameStyle(span.style, b[i].style)));
}

/** Read SGR into styled spans, with a fresh style on each line. */
export function parseAnsi(text: string): AnsiSpan[][] {
  let line: AnsiSpan[] = [];
  const lines = [line];
  let style: AnsiStyle = {};
  let restart = false;
  let start = 0;

  function append(end: number) {
    if (end === start) return;
    // A lone return puts the cursor at the start. Keep the current progress text
    // visible until the stream supplies its replacement.
    if (restart) {
      line.length = 0;
      restart = false;
    }
    const chunk = text.slice(start, end);
    const last = line[line.length - 1];
    if (last && sameStyle(last.style, style)) last.text += chunk;
    else line.push({ text: chunk, style });
  }

  for (const { 0: control, index: end = 0 } of text.matchAll(CONTROLS)) {
    append(end);
    start = end + control.length;
    switch (control) {
      case "\r": restart = true; break;
      case "\r\n":
      case "\n":
        line = [];
        lines.push(line);
        style = {};
        restart = false;
        break;
      default: {
        const sgr = SGR.exec(control);
        if (sgr) style = applySgr(style, sgr[1]);
      }
    }
  }
  append(text.length);
  return lines;
}
