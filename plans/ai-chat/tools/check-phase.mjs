#!/usr/bin/env node
// Mechanical checks for plans/ai-chat/phases/*.md. Read-only.
//   node plans/ai-chat/tools/check-phase.mjs [file ...]      (no file: every phase file)
// Checks: the template's headings in order, the header table rows, every `path:line`
// citation (the file exists and has that many lines), kit-grammar slips inside the
// section 4 code fences, and em dashes. Exit code 1 when any file has an error.
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(here, "../../..");
const PHASES = resolve(here, "../phases");
const HEADINGS = [
  "## 1. What the shadcn component does",
  "## 2. What Canvas has today",
  "## 3. Conversion decisions",
  "## 4. Canvas API",
  "## 5. Anatomy and look",
  "## 6. Behaviour",
  "## 7. Motion",
  "## 8. Work breakdown",
  "## 9. Chat integration",
  "## 10. Tests and verification",
  "## 11. Acceptance criteria",
  "## 12. Risks and open questions",
];
const ROWS = ["shadcn.io page", "shadcn.io facts", "Kind", "Canvas exports", "Tier and directory", "Docs page", "Depends on", "Unblocks", "Size", "New capability needed"];
const lineCounts = new Map();
const linesOf = (abs) => {
  if (!lineCounts.has(abs)) lineCounts.set(abs, readFileSync(abs, "utf8").split("\n").length);
  return lineCounts.get(abs);
};

const files = process.argv.slice(2).length
  ? process.argv.slice(2).map((f) => resolve(f))
  : readdirSync(PHASES).filter((f) => /^\d\d-.*\.md$/.test(f)).sort().map((f) => join(PHASES, f));

let failed = 0;
const json = process.env.JSON_OUT === "1";
const report = [];
for (const file of files) {
  const text = readFileSync(file, "utf8");
  const lines = text.split("\n");
  const errors = [];
  const warnings = [];

  // Title and headings.
  if (!/^# Phase \d\d: .+ → .+/.test(lines[0] ?? "")) errors.push(`line 1 is not "# Phase NN: <shadcn name> → <Canvas exports>"`);
  const h2 = lines.map((l, i) => ({ l, i })).filter(({ l }) => /^## /.test(l));
  const inFence = [];
  let fence = false;
  lines.forEach((l, i) => { if (/^\s*```/.test(l)) fence = !fence; inFence[i] = fence; });
  const realH2 = h2.filter(({ i }) => !inFence[i]).map(({ l }) => l.trim());
  if (realH2.join("\n") !== HEADINGS.join("\n")) {
    const missing = HEADINGS.filter((h) => !realH2.includes(h));
    const extra = realH2.filter((h) => !HEADINGS.includes(h));
    errors.push(`headings differ from the template${missing.length ? `; missing: ${missing.join(" | ")}` : ""}${extra.length ? `; extra: ${extra.join(" | ")}` : ""}${!missing.length && !extra.length ? "; wrong order" : ""}`);
  }
  const head = lines.slice(0, 40).join("\n");
  for (const row of ROWS) if (!new RegExp(`^\\| ${row.replace(/\./g, "\\.")} \\|`, "m").test(head)) errors.push(`header table has no "${row}" row`);

  // Citations: `path:line`, `path:line-line`, `path:line,line`.
  const cite = /(?<![\w/.-])((?:src|docs|tools|test|scripts|e2e|smoke|styles|android|plans|\.agents|\.changeset|\.github)\/[\w@./()[\]-]+?\.(?:tsx?|mjs|cjs|jsx?|json|md|css|html|ya?ml|gradle|kt))(?::(\d+)(?:[-,](\d+))?)?/g;
  let cited = 0, bad = 0;
  const seen = new Set();
  lines.forEach((l, i) => {
    for (const m of l.matchAll(cite)) {
      const [, rel, a, b] = m;
      const key = `${rel}:${a ?? ""}:${b ?? ""}`;
      if (seen.has(key)) continue;
      seen.add(key);
      cited++;
      const abs = join(ROOT, rel);
      const isNew = /\b(create|creates|created|new file|add|adds|to be written|will|write)\b/i.test(l);
      if (!existsSync(abs) || !statSync(abs).isFile()) {
        if (a || !isNew) { if (a) { bad++; errors.push(`line ${i + 1}: cites ${rel}${a ? ":" + a : ""} but the file does not exist`); } else warnings.push(`line ${i + 1}: names ${rel}, which does not exist (fine if this phase creates it)`); }
        continue;
      }
      if (a) {
        const n = linesOf(abs);
        const last = Number(b ?? a);
        if (Number(a) < 1 || last > n) { bad++; errors.push(`line ${i + 1}: cites ${rel}:${a}${b ? "-" + b : ""} but the file has ${n} lines`); }
      }
    }
  });

  // Kit grammar inside the section 4 fences.
  const s4 = lines.findIndex((l) => l.trim() === HEADINGS[3]);
  const s5 = lines.findIndex((l) => l.trim() === HEADINGS[4]);
  if (s4 >= 0 && s5 > s4) {
    for (let i = s4; i < s5; i++) {
      if (!inFence[i]) continue;
      const l = lines[i];
      if (/\b(variant|size|tone|status|align|side|elevation|intent|density)\s*[?]?:\s*("[\w-]+"\s*\|)/.test(l)) errors.push(`line ${i + 1}: string-enum style prop in the API sketch: ${l.trim().slice(0, 90)}`);
      if (/\b(variant|size|tone|status|align|elevation|intent)="/.test(l)) errors.push(`line ${i + 1}: string-valued style prop in an API example: ${l.trim().slice(0, 90)}`);
      if (/style=\{\{/.test(l)) errors.push(`line ${i + 1}: raw style object in an API example`);
      if (/\bclassName\b/.test(l)) errors.push(`line ${i + 1}: className in an API sketch`);
    }
  }
  const dashes = lines.reduce((n, l, i) => n + (inFence[i] ? 0 : (l.match(/—/g) ?? []).length), 0);
  if (dashes) warnings.push(`${dashes} em dash(es) in prose`);

  if (errors.length) failed++;
  report.push({ file: file.replace(ROOT + "/", ""), lines: lines.length, citations: cited, badCitations: bad, errors, warnings });
}
if (json) console.log(JSON.stringify(report, null, 1));
else for (const r of report) {
  console.log(`${r.errors.length ? "FAIL" : "ok  "} ${r.file}  (${r.lines} lines, ${r.citations} citations, ${r.badCitations} bad)`);
  for (const e of r.errors) console.log(`     error: ${e}`);
  for (const w of r.warnings) console.log(`     warn:  ${w}`);
}
process.exit(failed ? 1 : 0);
