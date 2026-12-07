import { expect, it } from "bun:test";
import { colorsFor } from "../src/style/tokens.ts";
import { contrastRatio, composite } from "../src/style/color.ts";
import { webSkin as skin } from "../src/molecules/file-tree/file-tree.styles.ts";

it("keeps names, glyphs and status letters legible on page and card surfaces under the tree washes", () => {
  for (const scheme of ["light", "dark"] as const) for (const palette of ["violet", "cyan", "mint", "rose", "amber"] as const) {
    const t = colorsFor(palette, scheme);
    for (const base of [t.background, t.card]) for (const wash of [undefined, t["primary-soft"], skin.rowHover!(t)]) {
      const surface = wash ? composite(wash, base) : base;
      const inks = [t.foreground, skin.glyphInk(t, !!wash),
        ...(["deleted", "renamed", "modified", "added"] as const).map(s => skin.statusInk(t, scheme, s, !!wash))];
      for (const ink of inks) expect(contrastRatio(ink, surface)).toBeGreaterThanOrEqual(4.5);
    }
  }
});
