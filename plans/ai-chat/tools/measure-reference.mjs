#!/usr/bin/env node
// Measures what a shadcn.io component page renders: every part of every live preview,
// its box relative to the preview, and the computed layout and type values.
// Text only, no captures. Usage, from the repository root (so `playwright` resolves):
//   node plans/ai-chat/tools/measure-reference.mjs <slug> [--width 1280] [--out file.md]
// Default output: plans/ai-chat/briefs/shadcn/measured/<slug>.md
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
const slug = args.find((a) => !a.startsWith("--"));
if (!slug) { console.error("usage: measure-reference.mjs <slug> [--width N] [--out file]"); process.exit(2); }
const flag = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const widths = String(flag("--width", "1280,390")).split(",").map(Number);
const here = dirname(fileURLToPath(import.meta.url));
const out = flag("--out", join(here, "..", "briefs", "shadcn", "measured", `${slug}.md`));
const url = `https://www.shadcn.io/ui/${slug}`;

const browser = await chromium.launch();
let md = `# Measured: ${slug}\n\nSource: ${url}. Rendered values read with Playwright (headless Chromium), in the scheme the site loads by default (dark): use the colours for roles, not values.\nBoxes are CSS px relative to the preview's top-left. Resting state only: hover, focus, open and\nrunning states are not in this file unless the page renders them at load.\n`;
for (const width of widths) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, colorScheme: "light" });
  await page.goto(url, { waitUntil: "networkidle", timeout: 90000 }).catch(() => {});
  await page.waitForTimeout(1500);
  // Variant previews mount only when scrolled into view.
  const count = await page.locator('[data-slot="preview"]').count();
  for (let i = 0; i < count; i++) {
    await page.locator('[data-slot="preview"]').nth(i).scrollIntoViewIfNeeded().catch(() => {});
    await page.waitForTimeout(700);
  }
  await page.waitForTimeout(800);
  const previews = await page.evaluate(() => {
    const px = (v) => Math.round(parseFloat(v) * 100) / 100;
    const four = (cs, p, s = "") => ["Top", "Right", "Bottom", "Left"].map((k) => px(cs[p + k + s])).join(" ");
    const rows = [];
    document.querySelectorAll('[data-slot="preview"]').forEach((root, pi) => {
      const o = root.getBoundingClientRect();
      const list = [];
      const walk = (el, depth) => {
        const cs = getComputedStyle(el);
        if (cs.display === "none") return;
        const r = el.getBoundingClientRect();
        const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(" ").trim();
        const slot = el.getAttribute("data-slot");
        const isSvg = el.tagName.toLowerCase() === "svg";
        if (slot || own || isSvg || el === root) {
          list.push({
            depth, tag: el.tagName.toLowerCase(), slot: slot || "", text: own.slice(0, 48),
            box: [r.left - o.left, r.top - o.top, r.width, r.height].map((n) => Math.round(n * 100) / 100).join(" "),
            display: cs.display + (cs.display.includes("flex") ? ` ${cs.flexDirection} align:${cs.alignItems} justify:${cs.justifyContent} wrap:${cs.flexWrap}` : ""),
            gap: cs.gap, padding: four(cs, "padding"), margin: four(cs, "margin"),
            border: four(cs, "border", "Width") + " " + cs.borderTopColor, radius: cs.borderTopLeftRadius,
            font: `${cs.fontSize}/${cs.lineHeight} w${cs.fontWeight} ls:${cs.letterSpacing} ${/mono/i.test(cs.fontFamily) ? "mono" : "sans"}`,
            color: cs.color, bg: cs.backgroundColor, opacity: cs.opacity, overflow: cs.overflow,
            clamp: cs.webkitLineClamp + " " + cs.textOverflow + " " + cs.whiteSpace, shadow: cs.boxShadow === "none" ? "" : cs.boxShadow.slice(0, 60),
            state: [...el.attributes].filter((a) => /^(data-(state|open|closed|status|variant|size|panel-open|starting-style)|aria-(expanded|disabled|busy))$/.test(a.name)).map((a) => `${a.name}=${a.value}`).join(" "),
          });
        }
        if (isSvg) return;
        [...el.children].forEach((c) => walk(c, depth + 1));
      };
      walk(root, 0);
      let h = root.closest("section,[data-slot=docs-figure],[data-slot=component-preview]");
      let title = "";
      for (let n = root; n && !title; n = n.parentElement) {
        let s = n.previousElementSibling;
        while (s && !title) { const hd = s.matches("h1,h2,h3,h4") ? s : s.querySelector?.("h2,h3,h4"); if (hd) title = hd.textContent.trim(); s = s.previousElementSibling; }
      }
      rows.push({ index: pi, title, size: `${Math.round(o.width)} x ${Math.round(o.height)}`, list });
    });
    return rows;
  });
  md += `\n## Viewport ${width} px: ${previews.length} previews\n`;
  for (const p of previews) {
    md += `\n### Preview ${p.index + 1}${p.title ? `: under "${p.title}"` : ""} (${p.size})\n\n`;
    md += "| Part | Text | Box x y w h | Display | Gap | Padding t r b l | Margin t r b l | Border t r b l, colour | Radius | Font | Colour | Background | Other |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|\n";
    for (const e of p.list) {
      const name = "· ".repeat(e.depth) + (e.slot || e.tag);
      const other = [e.state, e.opacity !== "1" ? `opacity ${e.opacity}` : "", e.overflow !== "visible" ? `overflow ${e.overflow}` : "", /ellipsis|nowrap/.test(e.clamp) || !/^none/.test(e.clamp) ? e.clamp : "", e.shadow].filter(Boolean).join("; ");
      md += `| ${name} | ${e.text.replace(/\|/g, "/")} | ${e.box} | ${e.display} | ${e.gap} | ${e.padding} | ${e.margin} | ${e.border} | ${e.radius} | ${e.font} | ${e.color} | ${e.bg} | ${other} |\n`;
    }
  }
  await page.close();
}
await browser.close();
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, md);
console.log(`wrote ${out} (${md.split("\n").length} lines)`);
