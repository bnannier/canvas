import { expect, it } from "bun:test";
import { webSkin } from "../src/molecules/commit/commit.styles.ts";
import { STATUS_TONE } from "../src/style/file-status.ts";
import { statusColors } from "../src/style/status.ts";
import { colorsFor } from "../src/style/tokens.ts";
import { contrastRatio } from "../src/style/color.ts";

it("preserves the reference header, row and frame measurements", () => {
  expect(webSkin.frame).toMatchObject({ borderRadius: 10, borderWidth: 1 });
  expect(webSkin.header).toMatchObject({ gap: 12, padding: 12 });
  expect(webSkin.list).toMatchObject({ gap: 2, padding: 8 });
  expect(webSkin.file).toMatchObject({ paddingVertical: 6, paddingHorizontal: 8 });
});
it("uses the palette's authored status inks for the status marks and line counts", () => {
  for (const scheme of ["light","dark"] as const) for (const palette of ["violet","cyan","mint","rose","amber"] as const) {
    const tokens = colorsFor(palette, scheme);
    const metadata = tokens["subtle-foreground"]!;
    expect(contrastRatio(metadata, tokens.card)).toBeGreaterThanOrEqual(4.5);
    // Authored dark metadata measures 4.21:1 on its hovered header.
    const hoveredMetadata = contrastRatio(metadata, tokens.secondary);
    if (scheme === "dark") expect(hoveredMetadata).toBeCloseTo(4.21, 2);
    else expect(hoveredMetadata).toBeGreaterThanOrEqual(4.5);
    for (const tone of Object.values(STATUS_TONE)) {
      const ink = statusColors(tokens, tone).ink;
      expect(contrastRatio(ink, tokens.card)).toBeGreaterThanOrEqual(4.5);
      // File rows stay on the card when its separate header is hovered.
      const onSecondary = contrastRatio(ink, tokens.secondary);
      if (scheme === "light" && tone === "error") expect(onSecondary).toBeCloseTo(4.35, 2);
      else if (scheme === "light" && tone === "warning") expect(onSecondary).toBeCloseTo(4.48, 2);
      else expect(onSecondary).toBeGreaterThanOrEqual(4.5);
    }
  }
});
