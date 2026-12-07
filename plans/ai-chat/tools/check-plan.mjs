#!/usr/bin/env node
// Cross-phase checks for the whole plan. Read-only for the phase files and the kit.
//   node plans/ai-chat/tools/check-plan.mjs [--out <report.md>] [--quiet] [--phases <dir>]
//   node plans/ai-chat/tools/check-plan.mjs --explain TraceLine Button   (the props it reads)
// DECISIONS.md is the source of truth for what is fixed: section 2 (numbers, names, export
// names, kinds, docs slugs, provisional dependencies) and section 9 (the showcase cards).
// Every phase file is held to it, and every use of a component in any phase's code fences is
// held to the props that component declares (in its own phase's section 4, or in the kit).
//   1 files     one file per table row, named NN-<shadcn-slug>.md, the title naming the row
//   2 header    Kind, the fixed export names, the docs page
//   3 depends   the header's numbers against the table (the phase wins; DECISIONS follows)
//   4 filing    each New phase's repository entry (`after` chain) and its showcase card
//   5 names     a type declared by two phases, or a new name the kit already exports
//   6 usage     JSX attributes in code fences against the declared props
//   7 steps     the registries, generators and commands a work breakdown names
//   8 phrases   forms the foundation review ruled out (fallbacks, a bare tsc, hrefAttrs)
// Exit code 1 when check 1, 2 or 4 reports a problem. Checks 3 and 5 to 8 report for review:
// their findings need a reader (a corrected dependency is right, a sketch may show a prop on
// purpose that its phase adds).
import { readFileSync, readdirSync, writeFileSync, existsSync, statSync } from "node:fs";
import { dirname, join, resolve, relative } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const PLAN = resolve(here, "..");
const ROOT = resolve(PLAN, "../..");
const argv = process.argv.slice(2);
// --phases <dir> reads another copy of the phase files (a snapshot taken before a review).
const PHASES = argv.includes("--phases") ? resolve(argv[argv.indexOf("--phases") + 1]) : join(PLAN, "phases");
const outPath = argv.includes("--out") ? argv[argv.indexOf("--out") + 1] : null;
const quiet = argv.includes("--quiet");

// ---------------------------------------------------------------- DECISIONS.md tables
const decisions = readFileSync(join(PLAN, "DECISIONS.md"), "utf8").split("\n");
const ticked = (s) => [...s.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
const numbersIn = (s) => [...new Set([...s.matchAll(/(?<![\w.:#-])(0[1-9]|[1-3]\d|4[0-6])(?![\w%]|\.\d)/g)].map((m) => m[1]))].sort();
const rows = decisions
  .map((l) => l.match(/^\| (\d\d) \| ([^|]+) \| ([^|]+) \| ([^|]+) \| ([^|]+) \| ([^|]+) \| ([^|]+) \|\s*$/))
  .filter(Boolean)
  .map((m) => ({
    n: m[1], name: m[2].trim(), exports: ticked(m[3]), kind: m[4].trim(), dir: ticked(m[5])[0] ?? "",
    docs: ticked(m[6])[0] ?? "", docsExists: /exists/.test(m[6]), depends: /^none/.test(m[7].trim()) ? [] : numbersIn(m[7]),
    slug: m[2].trim().toLowerCase().replace(/ /g, "-"),
  }));
const cards = decisions
  .map((l) => l.match(/^\s*\| `(c-[\w-]+)` \| (\d\d) \| `(c-[\w-]+)` \| ([^|]+) \| `(\w+)` \| ([^|]+) \|\s*$/))
  .filter(Boolean)
  .map((m) => ({ id: m[1], by: m[2], after: m[3], title: m[4].trim(), demo: m[5], links: m[6].split(",").map((s) => s.trim()).filter(Boolean) }));

// ---------------------------------------------------------------- a small TypeScript scan
const UTIL = new Set(["Omit", "Pick", "Partial", "Readonly", "Required", "Record", "Array", "ReadonlyArray", "Promise", "React", "ReactNode", "ReactElement", "ComponentProps", "ComponentType", "ComponentPropsWithoutRef", "ComponentRef", "Exclude", "Extract", "NonNullable", "Parameters", "ReturnType", "JSX", "Ref", "RefObject", "ForwardedRef", "PropsWithChildren", "T", "K", "V"]);
// Walks one line, updating brace, paren and bracket depth, outside strings and comments.
// Returns the line with strings and comments blanked, so later regexes see code only.
const walk = (line, st) => {
  let out = "";
  for (let i = 0; i < line.length; i++) {
    const c = line[i], d = line[i + 1];
    if (st.block) { if (c === "*" && d === "/") { st.block = false; i++; } out += " "; continue; }
    if (st.quote) { if (c === "\\") { i++; out += "  "; continue; } if (c === st.quote) st.quote = null; out += " "; continue; }
    if (c === "/" && d === "*") { st.block = true; i++; out += "  "; continue; }
    if (c === "/" && d === "/") break;
    if (c === '"' || c === "'" || c === "`") { st.quote = c; out += " "; continue; }
    if (c === "{") st.brace++; else if (c === "}") st.brace--;
    else if (c === "(") st.paren++; else if (c === ")") st.paren--;
    else if (c === "[") st.bracket++; else if (c === "]") st.bracket--;
    out += c;
  }
  if (st.quote !== "`") st.quote = null; // only a template string may span lines
  return out;
};
const parentsIn = (text) => [...text.matchAll(/\b([A-Z][A-Za-z0-9]*)\b/g)].map((m) => m[1]).filter((n) => !UTIL.has(n));
// Declarations (interface, type alias) found in lines[from, to): name, parents, members.
const parseDecls = (lines, from = 0, to = lines.length, keep = () => true) => {
  const decls = [];
  const st = { brace: 0, paren: 0, bracket: 0, block: false, quote: null };
  let cur = null;
  for (let i = from; i < to; i++) {
    if (!keep(i)) { cur = null; st.brace = st.paren = st.bracket = 0; st.block = false; st.quote = null; continue; }
    const before = { ...st };
    const code = walk(lines[i], st);
    if (!cur) {
      if (before.block || before.brace !== 0) { if (st.brace < 0) st.brace = 0; continue; }
      let m = code.match(/^\s*(?:export\s+)?(?:declare\s+)?interface\s+(\w+)(?:<[^{]*?>)?\s*(?:extends\s+([^{]+))?\{/);
      if (m) {
        // A commented-out extends clause still names the parents the author means.
        const raw = lines[i].match(/extends\s+([^{]+)\{/);
        cur = { kind: "interface", name: m[1], parents: parentsIn(m[2] ?? raw?.[1] ?? ""), members: [], line: i + 1 };
        if (st.brace === 0) { decls.push(cur); cur = null; }
        continue;
      }
      m = code.match(/^\s*(?:export\s+)?(?:declare\s+)?type\s+(\w+)(?:<[^=]*?>)?\s*=\s*(.*)$/);
      if (m) {
        cur = { kind: "type", name: m[1], parents: [], members: [], line: i + 1, depth0: m[2].replace(/\{.*$/, "") };
        if (st.brace === 0 && st.paren === 0 && /;\s*$/.test(code)) { cur.parents = parentsIn(cur.depth0); delete cur.depth0; decls.push(cur); cur = null; }
        continue;
      }
      st.brace = Math.max(0, st.brace);
      continue;
    }
    // Inside a declaration.
    if (cur.kind === "type" && before.brace === 0) cur.depth0 += " " + code.replace(/\{.*$/, "");
    if (before.brace === 1 && before.paren === 0 && before.bracket === 0) {
      const m = code.match(/^\s*(?:readonly\s+)?["']?([A-Za-z_$][\w$-]*)["']?\??\s*(?::|\(|<)/);
      if (m) cur.members.push(m[1]);
    }
    const ended = cur.kind === "interface" ? st.brace <= 0 : st.brace <= 0 && st.paren <= 0 && (/;\s*$/.test(code) || !(lines[i + 1] ?? "").trim() || /^\s*(export|\/\*\*|interface|type|const|function)\b/.test(lines[i + 1] ?? ""));
    if (ended) {
      if (cur.kind === "type") { cur.parents = parentsIn(cur.depth0); delete cur.depth0; }
      decls.push(cur); cur = null; st.brace = st.paren = st.bracket = 0;
    }
  }
  if (cur) { if (cur.kind === "type") { cur.parents = parentsIn(cur.depth0 ?? ""); delete cur.depth0; } decls.push(cur); }
  return decls;
};

// ---------------------------------------------------------------- the phase files
const cell = (head, row) => (head.match(new RegExp(`^\\| ${row.replace(/\./g, "\\.")} \\| (.*) \\|\\s*$`, "m")) ?? [, ""])[1].trim();
const files = existsSync(PHASES) ? readdirSync(PHASES).filter((f) => /^\d\d-.*\.md$/.test(f)).sort() : [];
const phases = files.map((file) => {
  const text = readFileSync(join(PHASES, file), "utf8");
  const lines = text.split("\n");
  const fenced = [];
  let fence = false;
  lines.forEach((l, i) => { const edge = /^\s*(```|~~~)/.test(l); if (edge) fence = !fence; fenced[i] = fence && !edge; });
  const starts = new Map();
  lines.forEach((l, i) => { const m = !fenced[i] && l.match(/^## (\d+)\. /); if (m && !starts.has(Number(m[1]))) starts.set(Number(m[1]), i); });
  const head = lines.slice(0, starts.get(1) ?? 40).join("\n");
  const title = lines[0].match(/^# Phase (\d\d): (.+?) → (.+)$/) ?? [];
  const s4 = [starts.get(4) ?? 0, starts.get(5) ?? 0];
  const dep = cell(head, "Depends on");
  return {
    n: file.slice(0, 2), file, text, lines, fenced, starts, head, titleN: title[1], titleName: title[2], titleTarget: title[3],
    kind: cell(head, "Kind"), exportsCell: cell(head, "Canvas exports"), docsCell: cell(head, "Docs page"), dirCell: cell(head, "Tier and directory"),
    depends: /^none\b/i.test(dep) ? [] : numbersIn(dep),
    decls: s4[1] > s4[0] ? parseDecls(lines, s4[0], s4[1], (i) => fenced[i]) : [],
  };
});
const byN = new Map(phases.map((p) => [p.n, p]));

const problems = []; // fail the run
const review = []; // need a reader
const info = [];
const P = (check, msg) => problems.push(`[${check}] ${msg}`);
const R = (check, msg) => review.push(`[${check}] ${msg}`);

// 1 files
for (const r of rows) {
  const want = `${r.n}-${r.slug}.md`;
  const p = byN.get(r.n);
  if (!p) { P("files", `${want}: missing`); continue; }
  if (p.file !== want) P("files", `${p.file}: expected the name ${want}`);
  if (p.titleN !== r.n) P("files", `${p.file}: the title's number is ${p.titleN ?? "unreadable"}`);
  if ((p.titleName ?? "").toLowerCase() !== r.name.toLowerCase()) P("files", `${p.file}: the title names "${p.titleName}", the table names "${r.name}"`);
}
for (const p of phases) if (!rows.some((r) => r.n === p.n)) P("files", `${p.file}: no row in DECISIONS.md section 2`);

// 2 header
const kindWord = (k) => (/^New/i.test(k) ? "New" : /^Extension/i.test(k) ? "Extension" : /^Recomposition/i.test(k) ? "Recomposition" : /^Gap analysis/i.test(k) ? "Gap analysis" : k);
for (const r of rows) {
  const p = byN.get(r.n);
  if (!p) continue;
  if (kindWord(p.kind) !== r.kind) P("header", `${p.file}: Kind is "${p.kind}", the table says ${r.kind}`);
  for (const name of r.exports) if (!new RegExp("`" + name + "`").test(p.exportsCell) && !new RegExp(`\\b${name}\\b`).test(p.exportsCell)) P("header", `${p.file}: Canvas exports omits the fixed name ${name}`);
  if (r.docs && !p.docsCell.includes(`components/${r.docs}`)) P("header", `${p.file}: Docs page is "${p.docsCell.slice(0, 60)}", the table says components/${r.docs}`);
  if (r.dir && !p.dirCell.includes(r.dir.replace(/\/$/, ""))) R("header", `${p.file}: Tier and directory is "${p.dirCell.slice(0, 70)}", the table says ${r.dir} (the phase may correct the tier; DECISIONS.md section 2 then follows)`);
}

// 3 depends
for (const r of rows) {
  const p = byN.get(r.n);
  if (!p) continue;
  const added = p.depends.filter((d) => !r.depends.includes(d));
  const dropped = r.depends.filter((d) => !p.depends.includes(d));
  if (added.length || dropped.length) R("depends", `${p.file}: header says ${p.depends.join(", ") || "none"}; the table says ${r.depends.join(", ") || "none"}${added.length ? `; added ${added.join(", ")}` : ""}${dropped.length ? `; dropped ${dropped.join(", ")}` : ""}`);
}

// 4 filing
const news = rows.filter((r) => r.kind === "New");
let prev = "chat";
const cardOf = (slug) => cards.find((c) => c.links.includes(slug));
for (const r of news) {
  const expected = prev;
  prev = r.docs;
  const p = byN.get(r.n);
  const card = cardOf(r.docs);
  if (!card) P("filing", `DECISIONS.md section 9: no showcase card links "${r.docs}" (phase ${r.n})`);
  if (!p) continue;
  const afters = [...p.text.matchAll(/after:\s*"([^"]+)"/g)].map((m) => m[1]);
  const own = afters.filter((a) => !a.startsWith("c-"));
  if (!own.includes(expected)) P("filing", `${p.file}: no repository entry with after: "${expected}" (found: ${[...new Set(own)].join(", ") || "none"})`);
  const others = [...new Set(own.filter((a) => a !== expected && a !== "board"))];
  if (others.length) R("filing", `${p.file}: also writes after: ${others.map((a) => `"${a}"`).join(", ")}; confirm each is another phase's entry quoted for context`);
  if (!new RegExp(`(^|[\\s{,\`(])"?${r.docs}"?:\\s*\\{`, "m").test(p.text)) R("filing", `${p.file}: no "${r.docs}: {" entry text found for REPOSITORY_COMPONENTS`);
  if (card) {
    if (!p.text.includes(card.id)) P("filing", `${p.file}: never names its showcase card ${card.id}`);
    if (card.by === r.n) {
      if (!new RegExp(`id:\\s*"${card.id}"`).test(p.text)) P("filing", `${p.file}: creates ${card.id} but declares no id: "${card.id}"`);
      if (!afters.includes(card.after)) P("filing", `${p.file}: creates ${card.id} but declares no after: "${card.after}"`);
      if (!p.text.includes(card.demo)) P("filing", `${p.file}: creates ${card.id} but never names its demo component ${card.demo}`);
    } else if (!/groupNames/.test(p.text)) R("filing", `${p.file}: joins ${card.id} without naming groupNames`);
    const foreign = cards.filter((c) => c.id !== card.id && p.text.includes(`"${r.docs}"`) && new RegExp(`${c.id}[^\\n]{0,160}append`).test(p.text));
    for (const c of foreign) R("filing", `${p.file}: seems to append to ${c.id}, but its card is ${card.id}`);
  }
}
const linked = cards.flatMap((c) => c.links);
for (const slug of linked) if (!news.some((r) => r.docs === slug)) P("filing", `DECISIONS.md section 9: a card links "${slug}", which is not a New phase's docs slug`);
if (new Set(linked).size !== linked.length) P("filing", "DECISIONS.md section 9: a slug is linked from two cards");

// ---------------------------------------------------------------- the kit's declarations
const kitIndex = new Map(); // name -> [{ file, line, exported }]
const kitLines = new Map();
const walkDir = (dir) => {
  for (const name of readdirSync(dir)) {
    const abs = join(dir, name);
    const s = statSync(abs);
    if (s.isDirectory()) { if (name !== "node_modules" && !name.startsWith(".")) walkDir(abs); continue; }
    if (!/\.tsx?$/.test(name) || /\.test\.tsx?$/.test(name) || /\.d\.ts$/.test(name)) continue;
    const lines = readFileSync(abs, "utf8").split("\n");
    kitLines.set(abs, lines);
    lines.forEach((l, i) => {
      const m = l.match(/^(export\s+)?(?:declare\s+)?(?:interface|type|const|function|class|enum)\s+(\w+)/) ?? l.match(/^(export)\s+default\s+function\s+(\w+)/);
      if (m) (kitIndex.get(m[2]) ?? kitIndex.set(m[2], []).get(m[2])).push({ file: abs, line: i + 1, exported: !!m[1] });
    });
  }
};
walkDir(join(ROOT, "src"));
const kitDeclCache = new Map();
const kitDecl = (name, preferFile) => {
  const hits = kitIndex.get(name);
  if (!hits) return null;
  const hit = hits.find((h) => h.file === preferFile) ?? hits.find((h) => h.exported) ?? hits[0];
  const key = `${hit.file}:${hit.line}`;
  if (!kitDeclCache.has(key)) {
    const lines = kitLines.get(hit.file);
    const d = parseDecls(lines, hit.line - 1, Math.min(lines.length, hit.line + 400)).find((x) => x.name === name && x.line === hit.line) ?? null;
    kitDeclCache.set(key, d ? { ...d, file: hit.file } : null);
  }
  return kitDeclCache.get(key);
};

// 5 names
const planDecls = new Map(); // name -> [{ phase, decl }]
for (const p of phases) for (const d of p.decls) (planDecls.get(d.name) ?? planDecls.set(d.name, []).get(d.name)).push({ phase: p.n, decl: d });
for (const [name, list] of planDecls) {
  const owners = [...new Set(list.map((x) => x.phase))];
  if (owners.length > 1) R("names", `${name} is declared in the section 4 of phases ${owners.join(", ")}; one phase owns a type, the others extend or cite it`);
}
for (const r of news) {
  const p = byN.get(r.n);
  for (const name of r.exports) {
    const hit = (kitIndex.get(name) ?? []).find((h) => h.exported);
    if (hit) P("names", `phase ${r.n}: the new export ${name} already exists in the kit at ${relative(ROOT, hit.file)}:${hit.line}`);
  }
  if (!p) continue;
  for (const d of p.decls) {
    if (r.exports.includes(d.name)) continue;
    const hit = (kitIndex.get(d.name) ?? []).find((h) => h.exported);
    if (hit) R("names", `${p.file}: declares ${d.name}, which the kit already exports at ${relative(ROOT, hit.file)}:${hit.line} (fine when the phase extends that type, a collision otherwise)`);
  }
}

// 6 usage
const resolved = new Map();
const propsOf = (typeName, preferFile, seen = new Set()) => {
  if (seen.has(typeName)) return { members: new Set(), open: [] };
  seen.add(typeName);
  const members = new Set();
  const open = [];
  const plan = planDecls.get(typeName) ?? [];
  const kit = kitDecl(typeName, preferFile);
  if (!plan.length && !kit) return { members, open: [typeName] };
  for (const d of [...plan.map((x) => ({ ...x.decl, file: null })), ...(kit ? [kit] : [])]) {
    for (const m of d.members) members.add(m);
    for (const parent of d.parents) {
      if (parent === typeName) continue;
      const r = propsOf(parent, d.file ?? preferFile, seen);
      for (const m of r.members) members.add(m);
      open.push(...r.open);
    }
  }
  return { members, open };
};
const ALWAYS = new Set(["key", "ref", "children"]);
const attrsOf = (text, at) => {
  // text[at] is the first char after "<Name". Returns { attrs: [{ name, offset }], end }.
  const attrs = [];
  let i = at;
  const skipBraces = () => { let depth = 0, q = null; for (; i < text.length; i++) { const c = text[i]; if (q) { if (c === "\\") i++; else if (c === q) q = null; continue; } if (c === '"' || c === "'" || c === "`") { q = c; continue; } if (c === "{") depth++; else if (c === "}") { depth--; if (depth === 0) { i++; return; } } } };
  while (i < text.length) {
    const c = text[i];
    if (c === ">" ) return { attrs, end: i };
    if (c === "/" && text[i + 1] === ">") return { attrs, end: i + 1 };
    if (c === "{") { skipBraces(); continue; }
    if (c === "<") return { attrs, end: i }; // not a tag after all
    const m = /^[A-Za-z_][\w-]*/.exec(text.slice(i, i + 80));
    if (!m) { i++; continue; }
    const name = m[0];
    const offset = i;
    i += name.length;
    if (text[i] === "=") {
      i++;
      if (text[i] === '"' || text[i] === "'") { const q = text[i]; i++; while (i < text.length && text[i] !== q) i++; i++; }
      else if (text[i] === "{") skipBraces();
    }
    attrs.push({ name, offset });
  }
  return { attrs, end: i };
};
const usage = []; // { file, line, component, attr, open }
let tagsChecked = 0, attrsChecked = 0;
for (const p of phases) {
  // Fence blocks as strings, with the line number of each block's first line.
  let block = null;
  const blocks = [];
  p.lines.forEach((l, i) => {
    if (p.fenced[i]) { if (!block) { block = { start: i, text: "" }; blocks.push(block); } block.text += l + "\n"; } else block = null;
  });
  for (const b of blocks) {
    for (const m of b.text.matchAll(/(?<![\w.$])<([A-Z][A-Za-z0-9]*)(?=[\s/>])/g)) {
      const comp = m[1];
      const key = comp + "Props";
      if (!resolved.has(key)) resolved.set(key, propsOf(key, null));
      const r = resolved.get(key);
      if (r.open.includes(key)) continue; // not a component the plan or the kit declares
      const { attrs } = attrsOf(b.text, m.index + m[0].length);
      tagsChecked++;
      for (const a of attrs) {
        attrsChecked++;
        if (ALWAYS.has(a.name) || r.members.has(a.name)) continue;
        const line = b.start + b.text.slice(0, a.offset).split("\n").length;
        usage.push({ file: p.file, line, component: comp, attr: a.name, open: r.open });
      }
    }
  }
}
if (argv.includes("--explain")) {
  // node check-plan.mjs --explain TraceLine Button : what the scan believes a component takes
  for (const name of argv.slice(argv.indexOf("--explain") + 1)) {
    const r = propsOf(name + "Props", null);
    const from = [...(planDecls.get(name + "Props") ?? []).map((x) => "phase " + x.phase), ...(kitDecl(name + "Props", null) ? ["the kit"] : [])];
    console.log(`${name}: ${r.members.size} props from ${from.join(" and ") || "nowhere"}${r.open.length ? `; unresolved parents: ${[...new Set(r.open)].join(", ")}` : ""}\n  ${[...r.members].sort().join(", ")}`);
  }
  process.exit(0);
}
const firm = usage.filter((u) => !u.open.length);
const soft = usage.filter((u) => u.open.length);
const group = (list) => {
  const m = new Map();
  for (const u of list) { const k = `${u.component}.${u.attr}`; (m.get(k) ?? m.set(k, []).get(k)).push(`${u.file}:${u.line}`); }
  return [...m].sort((a, b) => a[0].localeCompare(b[0]));
};
for (const [k, where] of group(firm)) R("usage", `${k} is not a declared prop: ${where.slice(0, 8).join(", ")}${where.length > 8 ? ` and ${where.length - 8} more` : ""}`);

// 7 steps: the registries and commands every New phase's work breakdown names
const STEP_MARKERS = [
  ["the tier barrel", /src\/(atoms|molecules|organisms)\/index\.ts/],
  ["the docs ENTRIES file", "docs/src/core/data/components.ts"],
  ["the docs nav", "nav.config.json"],
  ["the live scope", "live-scope.ts"],
  ["repository-components.ts", "repository-components.ts"],
  ["PLATFORM-REFERENCES.md", "PLATFORM-REFERENCES.md"],
  ["the API manifest", "tools/api/manifest.ts"],
  ["the materials manifest", "tools/materials/manifest.ts"],
  ["the interactions registry", "tools/interactions/registry.ts"],
  ["the state recipes", "state-recipes.ts"],
  ["plan-specifics.ts", "plan-specifics.ts"],
  ["the skins smoke test", "skins-smoke.test.tsx"],
  ["the anatomy test", "anatomy-parts-data.test.tsx"],
  ["the axes registry", "tools/axes"],
  ["shape roles", "shape-roles"],
  ["type roles", "type-roles"],
  ["platform-skins.ts", "platform-skins.ts"],
  ["a changeset", ".changeset"],
  ["the size ceiling", "JS_MAX_GZIP"],
  ["bun run typecheck", "bun run typecheck"],
  ["v4:specs", "v4:specs"],
  ["derive-showcase", "derive-showcase"],
  ["docs:gen", "docs:gen"],
  ["agent-docs:gen", "agent-docs:gen"],
  ["check:api", "check:api"],
  ["check:materials", "check:materials"],
  ["check:interactions", "check:interactions"],
  ["check:nav", "check:nav"],
  ["check:skins", "check:skins"],
  ["check:docs-components", "check:docs-components"],
  ["the showcase demo module", "docs/src/sections/data.tsx"],
  ["the Preview block", "Preview"],
  ["an Unverified list", "Unverified"],
];
const CHANGE_MARKERS = STEP_MARKERS.filter(([label]) => ["a changeset", "bun run typecheck", "docs:gen", "the Preview block", "an Unverified list", "the size ceiling"].includes(label));
for (const r of rows) {
  const p = byN.get(r.n);
  if (!p || r.kind === "Gap analysis") continue;
  const missing = (r.kind === "New" ? STEP_MARKERS : CHANGE_MARKERS).filter(([, m]) => (typeof m === "string" ? !p.text.includes(m) : !m.test(p.text))).map(([label]) => label);
  if (missing.length) R("steps", `${p.file}: never mentions ${missing.join("; ")}`);
}

// 8 phrases: forms the foundation review ruled out
const PHRASES = [
  [/\bhas(?: not|n't) (?:yet )?landed\b|\bif phase \d\d (?:has|is) not\b/i, "a fallback for a phase that has not landed (phases land in number order)"],
  [/REPOSITORY_(?:COMPONENTS|KEYBOARD)(?:\.\w+|\[[^\]]+\])\s*=/, "a repository entry assigned after the literal"],
];
const SKETCH = [
  [/^\s*hrefAttrs\??:/, "hrefAttrs in a props sketch (web-only bag)"],
  [/^\s*(?:busy|loading)\??:\s*boolean/, "busy or loading as a status prop (running, streaming, error, pending are the family's words)"],
  [/^\s*onAction\??:\s*\(\s*(?:id|actionId)\b/, "onAction(id): an action item carries its own onPress"],
  [/^\s*(?:progress|value|level)\??:\s*number;?\s*\/\/.*\b(?:0 ?(?:to|-) ?100|percent)/i, "a fraction given as 0 to 100 (the kit's contract is 0 to 1)"],
];
for (const p of phases) {
  const row = rows.find((r) => r.n === p.n);
  const s4a = p.starts.get(4) ?? -1, s4b = p.starts.get(5) ?? -1;
  p.lines.forEach((l, i) => {
    for (const [re, what] of PHRASES) if (re.test(l) && !/\b(no|never|not write|write no|without|do not|does not)\b[^.]{0,80}$/i.test(l.slice(0, l.search(re)))) R("phrases", `${p.file}:${i + 1}: ${what}`);
    if (p.fenced[i] && /bunx tsc --noEmit(?!\s+-p)/.test(l)) R("phrases", `${p.file}:${i + 1}: a bare bunx tsc --noEmit as a command (use bun run typecheck)`);
    if (p.fenced[i] && i > s4a && i < s4b && row?.kind === "New") for (const [re, what] of SKETCH) if (re.test(l)) R("phrases", `${p.file}:${i + 1}: ${what}`);
  });
  if (row?.kind === "New") for (const d of p.decls) if (/Data$/.test(d.name)) R("phrases", `${p.file}:${d.line}: the new type ${d.name} ends in Data (DECISIONS.md section 3.12)`);
}

// ---------------------------------------------------------------- report
const out = [
  "# Plan check",
  "",
  `Generated by \`plans/ai-chat/tools/check-plan.mjs\`: ${phases.length} of ${rows.length} phase files, ${cards.length} showcase cards, ${news.length} New phases.`,
  `JSX usage: ${tagsChecked} tags and ${attrsChecked} attributes read; ${firm.length} attribute uses not declared, ${soft.length} more on components whose props type has an unresolved parent.`,
  "",
  `## Problems (${problems.length})`, "",
  ...(problems.length ? problems.map((l) => "- " + l) : ["none"]),
  "",
  `## For review (${review.length})`, "",
  ...(review.length ? review.map((l) => "- " + l) : ["none"]),
  "",
  `## Usage on components with an unresolved parent type (${group(soft).length})`, "",
  "These are not findings: the props type extends a type this scan could not read, so an attribute may be inherited.", "",
  ...(soft.length ? group(soft).map(([k, where]) => `- ${k} (unresolved: ${[...new Set(soft.find((u) => `${u.component}.${u.attr}` === k).open)].join(", ")}): ${where.slice(0, 4).join(", ")}${where.length > 4 ? ` and ${where.length - 4} more` : ""}`) : ["none"]),
  "",
  ...(info.length ? ["## Notes", "", ...info.map((l) => "- " + l), ""] : []),
].join("\n");
if (outPath) writeFileSync(resolve(outPath), out);
if (!quiet) {
  for (const l of problems) console.log("problem: " + l);
  for (const l of review) console.log("review:  " + l);
}
console.log(`${phases.length}/${rows.length} phase files; ${problems.length} problem(s), ${review.length} for review; usage: ${tagsChecked} tags, ${attrsChecked} attributes, ${firm.length} undeclared, ${soft.length} unverifiable${outPath ? `; report: ${outPath}` : ""}`);
process.exit(problems.length ? 1 : 0);
