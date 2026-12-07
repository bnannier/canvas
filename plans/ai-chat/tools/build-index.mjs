#!/usr/bin/env node
// Rebuilds the phase table in plans/ai-chat/README.md from the phase files' header tables,
// between the markers <!-- phases:start --> and <!-- phases:end -->, and checks the
// dependency graph: every dependency exists, has a lower number, and "Unblocks" is the
// reverse of "Depends on".
//   node plans/ai-chat/tools/build-index.mjs            rewrite the README block
//   node plans/ai-chat/tools/build-index.mjs --check    report only, exit 1 on a problem
//   node plans/ai-chat/tools/build-index.mjs --json     print the parsed phases
import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const PLAN = resolve(here, "..");
const PHASES = join(PLAN, "phases");
const README = join(PLAN, "README.md");
const mode = process.argv[2] ?? "";

const cell = (text, row) => {
  const m = text.match(new RegExp(`^\\| ${row.replace(/\./g, "\\.")} \\| (.*) \\|\\s*$`, "m"));
  return m ? m[1].trim() : "";
};
const numbersIn = (s) => [...new Set([...s.matchAll(/(?<![\w.:#-])(0[1-9]|[1-3]\d|4[0-6])(?![\w%]| ?(?:px|pt|ms|KB|B|KiB|lines?|steps?|rules?|parts?|percent)\b|\.\d)/g)].map((m) => m[1]))].sort();

const phases = readdirSync(PHASES).filter((f) => /^\d\d-.*\.md$/.test(f)).sort().map((f) => {
  const text = readFileSync(join(PHASES, f), "utf8");
  const head = text.split("\n## 1. ")[0];
  const title = (text.split("\n")[0].match(/^# Phase (\d\d): (.+?) → (.+)$/) ?? []);
  const dep = cell(head, "Depends on");
  const unb = cell(head, "Unblocks");
  return {
    n: f.slice(0, 2), file: f, lines: text.split("\n").length,
    name: title[2] ?? "?", target: title[3] ?? "?",
    kind: cell(head, "Kind"), exports: cell(head, "Canvas exports"), dir: cell(head, "Tier and directory"),
    docs: cell(head, "Docs page"), size: cell(head, "Size"), capability: cell(head, "New capability needed"),
    dependsText: dep, unblocksText: unb,
    depends: /^none\b/i.test(dep) ? [] : numbersIn(dep),
    unblocks: /^none\b/i.test(unb) ? [] : numbersIn(unb),
  };
});

const problems = [];
const byN = new Map(phases.map((p) => [p.n, p]));
for (const p of phases) {
  if (p.n !== p.file.slice(0, 2)) problems.push(`${p.file}: title number differs from the file name`);
  for (const d of p.depends) {
    if (!byN.has(d)) problems.push(`${p.file}: depends on ${d}, which has no phase file`);
    else if (d >= p.n) problems.push(`${p.file}: depends on ${d}, which is not an earlier phase`);
  }
}
const reverse = new Map(phases.map((p) => [p.n, []]));
for (const p of phases) for (const d of p.depends) reverse.get(d)?.push(p.n);
for (const p of phases) {
  const want = (reverse.get(p.n) ?? []).sort();
  const missing = want.filter((n) => !p.unblocks.includes(n));
  const extra = p.unblocks.filter((n) => !want.includes(n));
  if (missing.length) problems.push(`${p.file}: Unblocks omits ${missing.join(", ")} (they list ${p.n} in Depends on)`);
  if (extra.length) problems.push(`${p.file}: Unblocks names ${extra.join(", ")}, which do not list ${p.n} in Depends on`);
}

if (mode === "--json") { console.log(JSON.stringify(phases, null, 1)); process.exit(0); }
const short = (s, n) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s);
const sizeOf = (s) => (s.match(/^\**([SML])\b/) ?? [, "?"])[1];
const rows = phases.map((p) => `| [${p.n}](phases/${p.file}) | ${p.name} | ${short(p.target, 60)} | ${short(p.kind.replace(/ kit component/, ""), 34)} | ${sizeOf(p.size)} | ${p.depends.length ? p.depends.join(", ") : "none"} | ${/^none\b/i.test(p.capability) ? "" : short(p.capability, 70)} |`);
const table = ["| # | shadcn.io component | Canvas | Kind | Size | Depends on | New capability |", "|---|---|---|---|---|---|---|", ...rows].join("\n");

for (const line of problems) console.log("problem: " + line);
console.log(`${phases.length} phase files, ${phases.reduce((n, p) => n + p.lines, 0)} lines, ${problems.length} problem(s)`);
if (mode === "--check") process.exit(problems.length ? 1 : 0);
if (!existsSync(README)) { console.log(table); process.exit(0); }
const readme = readFileSync(README, "utf8");
const a = "<!-- phases:start -->", b = "<!-- phases:end -->";
if (!readme.includes(a) || !readme.includes(b)) { console.error("README has no phases markers"); process.exit(2); }
writeFileSync(README, readme.slice(0, readme.indexOf(a) + a.length) + "\n" + table + "\n" + readme.slice(readme.indexOf(b)));
console.log("README phase table rewritten");
