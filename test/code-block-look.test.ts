import { describe, expect, it } from "bun:test";
import { lightColors as t, darkColors, colorsFor } from "../src/style/tokens.ts";
import { statusColors } from "../src/style/status.ts";
import { contrastRatio, composite } from "../src/style/color.ts";
import { platformShape } from "../src/style/platform-shape.ts";
import { webSkin as s, iosSkin, androidSkin } from "../src/molecules/code-block/code-block.styles.ts";
import { syntaxColor, type TokenKind } from "../src/molecules/code-block/tokenize.ts";

// The v4 hand-off's code block: K.def('code-block') in tools/v4/handoff/cv-kit-data.js
// and its code-driven form, cv-kit-code3.js O('code-block').
describe("the v4 code block", () => {
  it("is the sunken well on a hairline at the 10 px output corner", () => {
    expect(platformShape.web.codeOutput).toBe(10);
    expect(s.surface(t)).toMatchObject({ borderRadius: 10, borderWidth: 1, borderColor: t.border, backgroundColor: t["surface-sunken"] });
  });
  it("uses the measured code type and insets for default and compact blocks", () => {
    expect(s.codeType).toEqual({ fontSize: 14, lineHeight: 22.75 });
    expect(s.codeTypeCompact).toEqual({ fontSize: 12, lineHeight: 19.5 });
    expect(s.bodyPad("default")).toEqual({ paddingVertical: 12 });
    expect(s.bodyPad("compact")).toEqual({ paddingVertical: 10 });
    expect(s.rowPad("default", false)).toMatchObject({ paddingStart: 12, paddingEnd: 12 });
    expect(s.rowPad("compact", false)).toMatchObject({ paddingStart: 10, paddingEnd: 10 });
    expect(s.gutterRow("default")).toMatchObject({ paddingEnd: 12 });
    expect(s.gutterRow("compact")).toMatchObject({ paddingEnd: 12 });
    expect(s.gutterText(t).color).toBe(t["subtle-foreground"]);
  });
  it("uses the measured header type and the 24 px copy button", () => {
    expect(s.headerBar(t)).toMatchObject({ paddingTop: 12, paddingHorizontal: 12 });
    expect(s.headerBar(t, "compact")).toMatchObject({ paddingTop: 10, paddingHorizontal: 10 });
    expect(s.headerLabel(t)).toMatchObject({ fontSize: 14, lineHeight: 20, color: t.foreground, flexShrink: 1 });
    expect(s.headerLabel(t, "compact")).toMatchObject({ fontSize: 12, lineHeight: 16, color: t.foreground, flexShrink: 1 });
    expect(s.copyButton(t, false, false)).toMatchObject({ width: 24, height: 24, minHeight: 24, borderColor: "transparent" });
    expect(s.copyText(t, false)).toMatchObject({ fontSize: 12, fontWeight: "500", color: t["muted-foreground"] });
    expect(s.tabLabel(t, true, false)).toMatchObject({ fontSize: 12, fontWeight: "500", color: t.foreground });
    expect(s.tabItem(t, true, false)).toMatchObject({ paddingHorizontal: 10, borderBottomWidth: 2, borderBottomColor: t.primary });
  });
  it("draws the playground card as the hand-off page's JSX card: the card corner, a 40 px bar on the card fill 16 / 8 in, a 28 px Copy, code 16 by 18", () => {
    // Component.dc.html lines 171 to 174: the page's own card around the playground's JSX.
    expect(platformShape.web.copyButton).toBe(8);
    expect(s.surface(t, "playground")).toMatchObject({ borderRadius: 16, borderWidth: 1, borderColor: t.border, backgroundColor: t["surface-sunken"] });
    expect(s.headerBar(t, "playground")).toMatchObject({ minHeight: 40, paddingStart: 16, paddingEnd: 8, backgroundColor: t.card, borderTopStartRadius: 16 });
    expect(s.copyButton(t, false, false, "playground")).toMatchObject({ minHeight: 28, paddingHorizontal: 10, borderRadius: 8, gap: 6, borderColor: t["field-border"] });
    expect(s.bodyPad("playground")).toEqual({ paddingVertical: 16 });
    expect(s.rowPad("playground", false)).toMatchObject({ paddingStart: 18, paddingEnd: 18 });
    expect(s.expanderClip("playground")).toEqual({ borderBottomStartRadius: 15, borderBottomEndRadius: 15 });
    expect(s.headerLabel(t, "playground")).toMatchObject({ fontSize: 12, lineHeight: 16, color: t["subtle-foreground"] });
  });
  it("preserves the hand-off corners and insets of the snippet and guide densities", () => {
    expect(platformShape.web.codeCard).toBe(14);
    expect(s.surface(t, "snippet")).toMatchObject({ borderRadius: 14, borderWidth: 1 });
    expect(s.expanderClip("snippet")).toEqual({ borderBottomStartRadius: 13, borderBottomEndRadius: 13 });
    expect(s.bodyPad("snippet")).toEqual({ paddingVertical: 16 });
    expect(s.rowPad("snippet", false)).toMatchObject({ paddingStart: 18, paddingEnd: 18 });
    expect(s.surface(t, "guide")).toMatchObject({ borderRadius: 10, borderWidth: 1 });
    expect(s.bodyPad("guide")).toEqual({ paddingVertical: 12 });
    expect(s.rowPad("guide", false)).toMatchObject({ paddingStart: 14, paddingEnd: 14 });
  });
  it("washes a highlighted row in the accent and a diff row in its status", () => {
    expect(s.highlightRow(t, false)).toEqual({ backgroundColor: t["primary-soft"] });
    expect(s.diffRow("add", false)).toEqual({ backgroundColor: t["success-soft"] });
    expect(s.diffRow("del", true)).toEqual({ backgroundColor: darkColors["destructive-soft"] });
    expect(s.expanderLabel(t)).toMatchObject({ fontSize: 12, fontWeight: "500", color: t["primary-text"] });
  });
  it("draws the terminal as the dark page in every scheme, the prompt in green", () => {
    expect(s.terminalOuter(t)).toMatchObject({ borderRadius: 10, backgroundColor: darkColors.background });
    expect(s.terminalPrompt.color).toBe(darkColors.success);
    expect(s.trafficDot("red")).toMatchObject({ width: 9, height: 9 });
  });
  it("holds every light code ink to 4.5:1 on the well, and each hue ink on every palette's highlighted row", () => {
    // The comment is the kit's subtle ink, as the hand-off draws it: 4.9:1 on the well,
    // about 4.2:1 on a highlighted row (a recorded difference, not a solved ink).
    const kinds: TokenKind[] = ["string", "keyword", "number", "tag", "component", "attr", "text"];
    for (const palette of ["violet", "cyan", "mint", "rose", "amber"] as const) {
      const tokens = colorsFor(palette, "light");
      const beds = [tokens["surface-sunken"]!, composite(tokens["primary-soft"]!, tokens["surface-sunken"]!)];
      for (const kind of kinds) for (const bed of beds) expect(contrastRatio(syntaxColor(kind, tokens, false), bed)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(syntaxColor("comment", tokens, false), beds[0]!)).toBeGreaterThanOrEqual(4.5);
    }
  });
  it("paints the dark scheme's inks in the terminal of a light page", () => {
    expect(syntaxColor("string", t, true)).toBe(darkColors["chart-3"]!);
    expect(syntaxColor("keyword", t, true)).toBe(darkColors["primary-text"]!);
  });
  it("maps added and deleted patch lines to the readable status inks", () => {
    for (const [tokens, dark] of [[t, false], [darkColors, true]] as const) {
      expect(syntaxColor("inserted", tokens, dark)).toBe(statusColors(tokens, "success").ink);
      expect(syntaxColor("deleted", tokens, dark)).toBe(statusColors(tokens, "error").ink);
    }
  });
  // The component page's `hl` (Component.dc.html line 324): the tag name in
  // var(--ion-tx), an attribute name in var(--cyan), a string in var(--mint), a comment
  // in var(--tx3).
  it("paints a component tag name in the accent's text ink, the jsx grammar's four inks", () => {
    expect(syntaxColor("component", darkColors, true)).toBe(darkColors["primary-text"]!);
    expect(syntaxColor("attr", darkColors, true)).toBe(darkColors["chart-2"]!);
    expect(syntaxColor("string", darkColors, true)).toBe(darkColors["chart-3"]!);
    expect(syntaxColor("comment", darkColors, true)).toBe(darkColors["subtle-foreground"]!);
    expect(syntaxColor("text", darkColors, true)).toBe(darkColors.foreground);
  });
  it("is one look on every platform", () => {
    expect(iosSkin).toBe(s);
    expect(androidSkin).toBe(s);
  });
});
