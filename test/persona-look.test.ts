import { expect, it } from "bun:test";
import { androidSkin, iosSkin, webSkin } from "../src/atoms/persona/persona.styles.ts";
import { contrastRatio } from "../src/style/color.ts";
import { colorsFor } from "../src/style/tokens.ts";
it("uses the palette's accent, two bloom inks, halo, ring and spark in each scheme", () => {
  expect(androidSkin).toBe(webSkin);
  expect(iosSkin).toBe(webSkin);
  for (const palette of ["violet", "cyan", "mint", "rose", "amber"] as const)
    for (const scheme of ["dark", "light"] as const) {
      const tokens = colorsFor(palette, scheme);
      expect(webSkin.colors(tokens)).toEqual({
        base: tokens.primary,
        blooms: [tokens["featured-middle"], tokens["featured-end"]],
        halo: tokens.glow,
        ring: tokens.ring,
        spark: tokens["primary-foreground"],
      });
      expect(contrastRatio(tokens.primary, tokens.background)).toBeGreaterThanOrEqual(3);
    }
});
