// Build-time docs codegen (run with `bun run docs:gen`).
//
// Reads every component's co-located markdown (src/<category>/<dir>/<dir>.md) into
// the shared document model (parseDoc: the overview, the Playground examples with their
// notes, the Do/Don't pairs and the guidance sections after them, every line of the page
// but its title and description), and emits, for each fence, a real statically-importable
// example module under docs/src/core/examples/, one `<dir>-docs.tsx` module per component
// beside them that carries that model with its fences wired up, its prop tables (with their
// axes, defaults and inherited interfaces, the shared ones in examples/inherited-props.ts)
// and its detail scans (semantics, colour roles, related components; scan-detail.ts),
// docs/src/core/descriptions.ts, every component's description (its intro's first
// paragraph, the one place a description is written),
// and docs/src/core/registry.ts, which reaches those modules through a
// `require.context` whose mode follows expo-router's own route loading: synchronous
// on native and for the static render, lazy (one chunk per component) in the web
// export, so a component page ships only its own examples.
//
// This replaces the previous docs web shell's runtime engine (sucrase transpile + `new
// Function` against a live scope), which cannot run under React Native's Hermes engine
// (no runtime eval). The generated modules are ordinary TSX: Metro bundles them natively
// and `tsc` type-checks every fence against the real Canvas component types.
//
// A page that scopes lines to some builds (`<!-- only: web android -->` ...
// `<!-- /only -->`, the platform blocks in parse-md.ts's header comment) is read
// once per build. The web build's modules are written exactly as for a page with no
// block. A native build whose view differs gets its own docs module beside the web one,
// `<dir>-docs.ios.tsx` or `<dir>-docs.android.tsx`, which Metro resolves in place of
// `<dir>-docs.tsx` in that build (a static import of `./<dir>-docs` picks the platform
// file; docs-index.ts needs no change). Its fences reuse the web build's example modules
// where the code is the same, and a fence only the native builds show gets an
// `alt-<hash>.tsx` module. require.context does not resolve platform extensions, so the
// registry gets a sibling per native build (registry.ios.ts, registry.android.ts) whose
// context and keys pick that build's docs module, and the descriptions and previews get a
// sibling only when a native build's text differs. No file carries a Platform.OS check:
// each build bundles only what it shows.

import * as crypto from "node:crypto";
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { parseDoc, bannedWords, DOC_PLATFORMS, type DocPlatform, type NativePlatform, scopeNamesFromLiveScope, fenceReferences, bannedStyleViolations, widthShimViolations, bareWidthViolations, prosePhantomApiViolations, BARE_WIDTH_MIN, type ParsedDoc, type Prose } from "./parse-md.ts";
import { componentPages, pageStructureViolations, registeredComponents, type Category } from "./pages.ts";
import { docBlockProblems, extractInherited, extractProps, isPropSource, program, PROP_SOURCES, type PropGroup } from "./extract-props.ts";
import { exportedTags, relatedSlugs, scanSemantics, scanTokens, type Semantics } from "./scan-detail.ts";
import { COMPONENTS } from "../../docs/src/core/data/components.ts";
import { SECTIONS } from "../../docs/src/core/data/detail-sections.ts";
import { DETAIL_SPECS } from "../../docs/src/core/data/detail-specs.ts";
import { aiPlaygroundScenarios } from "./ai-playground-scenarios.ts";
import { playgroundExample } from "./playground.ts";
import { renderRouteMetadata } from "../api/docs.ts";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, "..", "..");

const EXAMPLES_DIR = path.join(REPO, "docs", "src", "core", "examples");
const REGISTRY_FILE = path.join(REPO, "docs", "src", "core", "registry.ts");
const DOCS_INDEX_FILE = path.join(REPO, "docs", "src", "core", "docs-index.ts");
const CHUNKS_FILE = path.join(REPO, "docs", "src", "core", "docs-chunks.json");
const PREVIEWS_FILE = path.join(REPO, "docs", "src", "core", "previews.ts");
const DESCRIPTIONS_FILE = path.join(REPO, "docs", "src", "core", "descriptions.ts");
const ROUTE_METADATA_FILE = path.join(REPO, "docs", "src", "core", "data", "route-metadata.ts");
const INHERITED_FILE = path.join(EXAMPLES_DIR, "inherited-props.ts");
// A native build's sibling of one of the files above (registry.ios.ts), which Metro resolves
// in that build in place of the web file.
const forBuild = (file: string, platform: NativePlatform) => file.replace(/\.ts$/, `.${platform}.ts`);
const NATIVE_PLATFORMS = DOC_PLATFORMS.filter((p): p is NativePlatform => p !== "web");

// `--check` (the pre-push gate) answers "is the generated output in sync with the
// component markdown?" without touching the working tree: every would-be write and
// every orphan is recorded as drift instead of applied, and the run exits non-zero
// naming the stale paths.
//
// The gate used to regenerate for real and then ask `git status --porcelain
// docs/src/core` whether the tree went dirty. That conflated two different things:
// docs/src/core holds the three paths below AND hand-written modules (photos.ts,
// build-scopes.*.ts, scope.ts), so any uncommitted edit to a hand-written file failed
// the push and blamed codegen for work codegen never did. Asking the generator itself
// keeps the gate scoped to exactly what it owns, needs no second copy of that path list
// here or in package.json, names the offending file instead of the whole directory, and
// leaves a dirty tree alone on failure.
const CHECK = process.argv.includes("--check");
const drift: string[] = [];
const rel = (file: string) => path.relative(REPO, file);

// The source files a dir's prop tables are extracted from: every `.tsx` in the dir
// except the platform forks (which only wire skins, no Props) and tests. Scanning
// all of them lets a dir with more than one Props-bearing file (e.g. charts.shared
// + charts-viz) contribute every group.
const IS_PROP_SOURCE = isPropSource;

// The names an example fence may reference, taken straight from the docs runtime
// scope so the destructure list never drifts from the single source of truth.
const SCOPE_NAMES = scopeNamesFromLiveScope(
  fs.readFileSync(path.join(REPO, "docs", "src", "core", "live-scope.ts"), "utf8"),
);
if (SCOPE_NAMES.length === 0) {
  throw new Error("Could not extract LIVE_SCOPE names from docs/src/core/live-scope.ts");
}

const SCOPE_NAME_SET = new Set(SCOPE_NAMES);

// Every capitalized JSX tag a fence uses must be a known scope name; otherwise the
// generated module would destructure nothing for it and reference an unbound
// identifier (a cryptic `tsc` "Cannot find name" / a runtime ReferenceError). The
// scope (docs/src/core/live-scope.ts) and the type each fence is checked against (the
// `@nannier/canvas` barrel) are separate sources, so a component added to the
// barrel and used in a fence — but not to the scope — would slip through. Collect
// any such tags during generation and fail fast with a clear, source-located error.
const tagViolations: { tag: string; source: string }[] = [];
function recordFenceTags(code: string, source: string) {
  for (const m of code.matchAll(/<([A-Z][A-Za-z0-9]*)/g)) {
    if (!SCOPE_NAME_SET.has(m[1])) tagViolations.push({ tag: m[1], source });
  }
}

// Style-shim guardrail (CLAUDE.md "No styling escape hatches"). Run only over the
// example and "Do" fences — "Don't" fences hand-roll the wrong way on purpose.
// The example sweep reached zero, so this HARD-FAILS by default: any new banned
// `style={{…}}` in a fence breaks `docs:gen` (and thus the pre-push hook + CI).
// Set DOCGEN_STYLE_STRICT=0 to downgrade to a warning (a last-resort escape).
const STYLE_STRICT = process.env.DOCGEN_STYLE_STRICT !== "0";
// The primitive doc pages legitimately style the raw primitive: their whole point
// is to teach `<View style={…}>` / `<Image style={…}>` etc. The 6 primitives are
// the explicitly-allowed foundation (and RN's Image can't take semantic props), so
// their own pages are exempt from the styling-escape-hatch guardrail.
const EXEMPT_STYLE_DIRS = new Set(["view", "text", "text-input", "pressable", "scroll-view", "image"]);
// Prose guardrail (companion to the style guardrail): the intro + "Do" captions
// must name the real component API, not a web/CSS-framework idiom the RN kit does
// not expose (a Tailwind class, a CSS property, an HTML element). Same STRICT gate.
const proseViolations: { source: string; hits: { line: number; token: string; kind: string }[] }[] = [];
function recordProse(md: string, source: string) {
  const hits = prosePhantomApiViolations(md);
  if (hits.length) proseViolations.push({ source, hits });
}

// Bare-width guardrail: a fixed width >= BARE_WIDTH_MIN with no maxWidth in the
// same style overflows the docs page at phone width (the content box is the
// viewport minus 56px). Runs over EVERY fence — "Don't" fences included (a
// wrong-way demo must still not overflow the page) — and over the primitive
// pages too (EXEMPT_STYLE_DIRS covers WHICH style keys they may teach, not
// overflow). Same STRICT gate and `// docgen-allow-style` line opt-out.
const bareWidthFindings: { source: string; kind: string; widths: string[] }[] = [];
function recordFenceBareWidth(code: string, source: string, kind: string) {
  const widths = bareWidthViolations(code);
  if (widths.length) bareWidthFindings.push({ source, kind, widths });
}

const styleViolations: { source: string; kind: string; props: string[] }[] = [];
function recordFenceStyle(code: string, source: string, kind: string, dir: string) {
  if (EXEMPT_STYLE_DIRS.has(dir)) return;
  // width/max/minWidth directly on a non-layout tag is the shim the layout tier
  // (Container steps, Row spans) replaced; report it alongside the banned style
  // keys.
  const props = [...bannedStyleViolations(code), ...widthShimViolations(code)];
  if (props.length) styleViolations.push({ source, kind, props });
}

const GENERATED_HEADER = "/* @generated by tools/docgen. DO NOT EDIT. Run `bun run docs:gen`. */";

// Absolute paths of every example module this run produces. Used to prune orphan
// modules left by deleted fences without nuking the whole tree up front (see
// pruneOrphans), so an unchanged run touches nothing on disk.
const writtenExampleFiles = new Set<string>();

// Write `content` to `file` only when it differs from what's already on disk, so a
// no-op codegen run leaves the file's mtime and inode untouched. Metro's module map
// and watchman key off mtime, so rewriting byte-identical files on every push would
// invalidate the docs dev client's index and break the running iOS bundler.
function writeFileIfChanged(file: string, content: string): void {
  let existing: string | null = null;
  try {
    existing = fs.readFileSync(file, "utf8");
  } catch {
    existing = null;
  }
  if (existing === content) return;
  if (CHECK) {
    drift.push(`${rel(file)} (${existing === null ? "never generated" : "stale"})`);
    return;
  }
  fs.writeFileSync(file, content);
}

// A file only some runs need (a native build's sibling): written when there is content,
// removed when there is none (recorded as drift under --check).
function writeOrRemove(file: string, content: string | null): void {
  if (content !== null) return writeFileIfChanged(file, content);
  if (!fs.existsSync(file)) return;
  if (CHECK) drift.push(`${rel(file)} (no build needs it any more)`);
  else fs.rmSync(file);
}

// Remove any file under `root` this run did not (re)generate, then drop directories
// left empty by the removal. Replaces the old up-front rmSync of EXAMPLES_DIR: a
// deleted fence still loses its orphan module, but surviving modules keep their
// identity when their content is unchanged.
function pruneOrphans(root: string): void {
  if (!fs.existsSync(root)) return;
  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    const full = path.join(root, entry.name);
    if (entry.isDirectory()) {
      pruneOrphans(full);
      if (!CHECK && fs.readdirSync(full).length === 0) fs.rmdirSync(full);
    } else if (!writtenExampleFiles.has(full)) {
      if (CHECK) drift.push(`${rel(full)} (orphan; its fence is gone)`);
      else fs.rmSync(full);
    }
  }
}

// A valid JS identifier fragment for a dir/name (e.g. "button-group" -> "button_group").
const ident = (s: string) => s.replace(/[^A-Za-z0-9_$]/g, "_");

// The scope names a fence references (fenceReferences: identifiers in a reference
// position, never a word inside a string). All SCOPE_NAMES are value exports, so the
// destructure is always valid, and it holds no binding the example never reads.
function usedScopeNames(code: string): string[] {
  return fenceReferences(code, SCOPE_NAMES);
}

// Emit one example module. `depth` is how many dirs the module sits below docs/src/core
// (examples/<category>/<dir>/ = 3), used to reach docs/src/core/scope.ts.
function playgroundFamilies(dir: string): readonly (readonly string[])[] {
  return COMPONENTS.filter((component) => (component.dir ?? component.slug) === dir).flatMap((component) => {
    const spec = DETAIL_SPECS[component.slug];
    if (!spec) return [];
    const selector = spec.knobs.find((knob) => knob.kind === "component");
    return [selector?.kind === "component" ? selector.options : [spec.propsInterface.replace(/^react-native:/, "").replace(/Props$/, "")]];
  });
}

function exampleModule(code: string, source: string, families: readonly (readonly string[])[]): string {
  const used = usedScopeNames(code);
  const destructure = used.length ? `  const { ${used.join(", ")} } = scope;\n` : "";
  const examples = new Map<string, ReturnType<typeof playgroundExample>>();
  for (const family of families) for (const target of family) {
    if (!examples.has(target)) examples.set(target, playgroundExample(code, family, target));
  }
  const playgrounds = [...examples].flatMap(([target, example]) => example ? [`  ${JSON.stringify(target)}: {\n    code: (input: PlaygroundInput) => playgroundCode(${JSON.stringify(example.source)}, input),\n    render: (scope: ExampleScope, input: PlaygroundInput) => {\n${destructure}      return (\n${example.expression}\n      );\n    },\n  },`] : []);
  const helpers = playgrounds.length ? `\nimport type { PlaygroundInput } from "../../../scope";\nimport { applyPlaygroundElement, playgroundCode } from "../../../playground-example";` : "";
  const metadata = playgrounds.length ? `\n\nExample.playground = {\n${playgrounds.join("\n")}\n};` : "";
  return `${GENERATED_HEADER}
// Source: ${source}
import type { ExampleScope } from "../../../scope";${helpers}

export default function Example(scope: ExampleScope) {
${destructure}  return (
${code.trim()}
  );
}${metadata}
`;
}

type ModuleRef = { code: string; importName: string; file: string };
type ExampleRef = ModuleRef & { label: string; note: Prose[] };
type DontRef = {
  title?: string;
  do: ModuleRef & { caption: string };
  dont: ModuleRef & { caption: string };
};
type GuidanceRef = { title: string; blocks: (Prose | { kind: "heading"; text: string } | ({ kind: "example" } & ModuleRef))[] };
type Entry = {
  dir: string;
  category: Category;
  description: string;
  overview: Prose[];
  examples: ExampleRef[];
  variantsNote: Prose[];
  donts: DontRef[];
  guidance: GuidanceRef[];
  // The fences that show the component used the right way (every example, every "Do",
  // every guidance example), in page order: the components they name are its related ones.
  fences: string[];
};

// What a component's detail page shows beside its prop tables, read from its source
// (tools/docgen/scan-detail.ts): its semantics from its shell, the colour roles its skins
// and shell read, and its related components.
type Detail = { semantics: Semantics; tokens: string[]; related: string[] };

// A platform-specific entry may select a shared fence that the web did not select.
// Accumulate its targets so reusing that module cannot lose another build's playground.
const modulePlaygroundFamilies = new Map<string, readonly (readonly string[])[]>();
const exampleModuleContents = new Map<string, { code: string; source: string }>();

function writeModule(category: Category, dir: string, name: string, code: string, source: string, families: readonly (readonly string[])[] = []): {
  importName: string;
  file: string;
} {
  const outDir = path.join(EXAMPLES_DIR, category, dir);
  if (!CHECK) fs.mkdirSync(outDir, { recursive: true });
  const file = path.join(outDir, `${name}.tsx`);
  const previous = modulePlaygroundFamilies.get(file) ?? [];
  const combined = [...previous, ...families.filter(family => !previous.some(existing => existing.join("\0") === family.join("\0")))];
  modulePlaygroundFamilies.set(file, combined);
  exampleModuleContents.set(file, { code, source });
  writtenExampleFiles.add(file);
  return {
    importName: `e_${ident(category)}_${ident(dir)}_${ident(name)}`,
    file: `./examples/${category}/${dir}/${name}`,
  };
}

// Every fence module an entry imports, by its code: what a native build's entry reuses.
function modulesByCode(e: Entry): Map<string, ModuleRef> {
  const out = new Map<string, ModuleRef>();
  const add = (m: ModuleRef) => { if (!out.has(m.code)) out.set(m.code, { code: m.code, importName: m.importName, file: m.file }); };
  e.examples.forEach(add);
  for (const d of e.donts) { add(d.do); add(d.dont); }
  for (const g of e.guidance) for (const b of g.blocks) if (b.kind === "example") add(b);
  return out;
}

// The entry of one build's view of a page. The web build (no `base`) names its modules by
// position, as it always has. A native build (`base`, the web entry's modules by code)
// reuses a web module wherever its fence's code is the same, and names a fence of its own
// by its content (`alt-<hash>`), so the builds that share one share its module; only
// those fences are held to the guardrails again.
function buildEntry(category: Category, dir: string, doc: ParsedDoc, base?: Map<string, ModuleRef>): Entry {
  const { donts, guidance } = doc;
  const source = `src/${category}/${dir}/${dir}.md`;
  const fresh = (code: string) => !base?.has(code);
  const examples = doc.examples.filter((ex) => fresh(ex.code));
  const module = (name: string, code: string, families: readonly (readonly string[])[] = []): ModuleRef => {
    const hit = base?.get(code);
    if (hit) {
      if (families.length) writeModule(category, dir, path.basename(hit.file), code, source, families);
      return hit;
    }
    const alt = base ? `alt-${crypto.createHash("sha1").update(code).digest("hex").slice(0, 10)}` : name;
    return { code, ...writeModule(category, dir, alt, code, source, families) };
  };
  for (const ex of examples) { recordFenceTags(ex.code, source); recordFenceStyle(ex.code, source, "example", dir); recordFenceBareWidth(ex.code, source, "example"); }
  for (const d of donts) {
    if (!fresh(d.do.code) && !fresh(d.dont.code)) continue;
    recordFenceTags(d.do.code, source);
    recordFenceTags(d.dont.code, source);
    // Only the "Do" side is held to the no-escape-hatches rule; the "Don't" side
    // intentionally hand-rolls the anti-pattern it is teaching against.
    recordFenceStyle(d.do.code, source, "Do", dir);
    // The bare-width rule binds BOTH sides: a "Don't" demo still renders on the
    // page, so it must not overflow it either.
    recordFenceBareWidth(d.do.code, source, "Do");
    recordFenceBareWidth(d.dont.code, source, "Don't");
  }
  // A guidance section's fence is a live example like a variant's, held to the same rules.
  for (const g of guidance) {
    for (const b of g.blocks) {
      if (b.kind !== "example" || !fresh(b.code)) continue;
      recordFenceTags(b.code, source);
      recordFenceStyle(b.code, source, "example", dir);
      recordFenceBareWidth(b.code, source, "example");
    }
  }
  const claimed = new Set<string>();
  const families = playgroundFamilies(dir);
  const exampleRefs: ExampleRef[] = doc.examples.map((ex, i) => {
    // A vertical divider needs its authored Row composition, not a prop swap in
    // the horizontal Column. Compile that alternative through the same source path.
    const orientationExample = dir === "divider" && ex.label === "Vertical";
    const selected = families.filter(family => (!claimed.has(family[0]) || orientationExample || ex.label === aiPlaygroundScenarios[dir]) && playgroundExample(ex.code, family, family[0]));
    for (const family of selected) claimed.add(family[0]);
    const m = module(`example-${i}`, ex.code, selected);
    return { label: ex.label, code: ex.code, note: ex.note, importName: m.importName, file: m.file };
  });
  const dontRefs: DontRef[] = donts.map((d, i) => {
    const doMod = module(`dont-${i}-do`, d.do.code);
    const dontMod = module(`dont-${i}-dont`, d.dont.code);
    return {
      title: d.title,
      do: { caption: d.do.caption, code: d.do.code, importName: doMod.importName, file: doMod.file },
      dont: { caption: d.dont.caption, code: d.dont.code, importName: dontMod.importName, file: dontMod.file },
    };
  });
  const guidanceRefs: GuidanceRef[] = guidance.map((g, i) => ({
    title: g.title,
    blocks: g.blocks.map((b, j) => {
      if (b.kind !== "example") return b;
      const m = module(`guidance-${i}-${j}`, b.code);
      return { kind: "example", code: b.code, importName: m.importName, file: m.file };
    }),
  }));
  // S2 holds every page to an intro that opens with a paragraph, so a page that reaches
  // here has its description.
  if (doc.description === null) throw new Error(`${source}: no description; its intro must open with a paragraph (S2)`);
  const fences = [
    ...doc.examples.map((ex) => ex.code),
    ...donts.map((d) => d.do.code),
    ...guidance.flatMap((g) => g.blocks.flatMap((b) => (b.kind === "example" ? [b.code] : []))),
  ];
  return { dir, category, description: doc.description, overview: doc.overview, examples: exampleRefs, variantsNote: doc.variantsNote, donts: dontRefs, guidance: guidanceRefs, fences };
}

// Prose as the docs module carries it (DocProse in docs/src/core/scope.ts): a paragraph
// as its inline Markdown string, a list as `{ list: [...] }`. No kind tag, so the module's
// literals are only what the page shows (tools/api/docs.ts reads them as the page's text).
const proseLiteral = (p: Prose) => (p.kind === "paragraph" ? JSON.stringify(p.text) : `{ list: ${JSON.stringify(p.items)} }`);
const proseArray = (blocks: Prose[]) => `[${blocks.map(proseLiteral).join(", ")}]`;

// The module a component's docs live in, beside its example modules: the DocEntry
// (its fences with their sources and labels) and its prop tables. Everything a
// component page needs, and nothing another page's needs, so the web export can
// ship it as that page's own chunk.
// Named `<dir>-docs`, one token with no dot: Metro names a split chunk after the part of
// the module basename before its first dot, and `<dir>` alone collides with the routes
// that share a component's name (carousel, tabs, listbox, layout, typography).
// A native build's own module, when its view of the page differs, is `<dir>-docs.<platform>.tsx`
// beside it, which Metro resolves in that build in place of the web one.
const docsModuleFile = (category: Category, dir: string, platform: DocPlatform = "web") =>
  path.join(EXAMPLES_DIR, category, dir, platform === "web" ? `${dir}-docs.tsx` : `${dir}-docs.${platform}.tsx`);

function renderDocsModule(e: Entry, props: PropGroup[], detail: Detail, platform: DocPlatform = "web"): string {
  const imports: string[] = [];
  const local = (file: string) => `./${path.basename(file)}`;
  for (const ex of e.examples) imports.push(`import ${ex.importName} from "${local(ex.file)}";`);
  for (const d of e.donts) {
    imports.push(`import ${d.do.importName} from "${local(d.do.file)}";`);
    imports.push(`import ${d.dont.importName} from "${local(d.dont.file)}";`);
  }
  for (const g of e.guidance) for (const b of g.blocks) if (b.kind === "example") imports.push(`import ${b.importName} from "${local(b.file)}";`);
  const examples = e.examples
    .map((ex) => {
      const note = ex.note.length ? `, note: ${proseArray(ex.note)}` : "";
      return `    { label: ${JSON.stringify(ex.label)}, code: ${JSON.stringify(ex.code)}, render: ${ex.importName}${note} },`;
    })
    .join("\n");
  const donts = e.donts
    .map((d) => {
      const title = d.title === undefined ? "" : `title: ${JSON.stringify(d.title)}, `;
      const side = (s: DontRef["do"]) =>
        `{ caption: ${JSON.stringify(s.caption)}, code: ${JSON.stringify(s.code)}, render: ${s.importName} }`;
      return `    { ${title}do: ${side(d.do)}, dont: ${side(d.dont)} },`;
    })
    .join("\n");
  const guidanceBlock = (b: GuidanceRef["blocks"][number]) =>
    b.kind === "heading" ? `{ heading: ${JSON.stringify(b.text)} }` : b.kind === "example" ? `{ code: ${JSON.stringify(b.code)}, render: ${b.importName} }` : proseLiteral(b);
  const guidance = e.guidance
    .map((g) => `    {\n      title: ${JSON.stringify(g.title)},\n      blocks: [\n${g.blocks.map((b) => `        ${guidanceBlock(b)},`).join("\n")}\n      ],\n    },`)
    .join("\n");
  // The parts a page leaves empty are left out of its module (each is optional in DocEntry).
  const overview = e.overview.length ? `\n  overview: [\n${e.overview.map((p) => `    ${proseLiteral(p)},`).join("\n")}\n  ],` : "";
  const variantsNote = e.variantsNote.length ? `\n  variantsNote: ${proseArray(e.variantsNote)},` : "";
  const guidanceField = e.guidance.length ? `\n  guidance: [\n${guidance}\n  ],` : "";
  const view = platform === "web" ? "" : `\n// The ${platform} build's view of the page (its platform blocks resolved); Metro resolves this\n// module in place of ${e.dir}-docs.tsx in that build.`;
  // A native build's entry reuses one web module wherever its fences repeat a code, so it
  // imports each module once.
  return `${GENERATED_HEADER}
// Source: src/${e.category}/${e.dir}/${e.dir}.md${view}
import type { ComponentDocs } from "../../../scope";
${[...new Set(imports)].join("\n")}

export const docs: ComponentDocs = {
  dir: ${JSON.stringify(e.dir)},
  category: ${JSON.stringify(e.category)},${overview}
  examples: [
${examples}
  ],${variantsNote}
  donts: [
${donts}
  ],${guidanceField}
  // Extracted from the component's exported \`*Props\` interfaces by
  // tools/docgen/extract-props.ts (the TypeScript checker).
  props: ${JSON.stringify(props)},
  // Read from the component's source by tools/docgen/scan-detail.ts: what its shell tells
  // assistive tech, the colour roles its skins read, and the components it is used with.
  semantics: ${JSON.stringify(detail.semantics)},
  tokens: ${JSON.stringify(detail.tokens)},
  related: ${JSON.stringify(detail.related)},
};
`;
}

// The detail scans of every documented component (tools/docgen/scan-detail.ts), by dir.
// Related components are URL slugs: the tags a component's right-way fences name, mapped
// through each dir's exports (Row and Column to row-column), then its hand-off section's
// other components in the section's order.
function detailScans(entries: Entry[], propSources: { dir: string; file: string }[]): Map<string, Detail> {
  const prog = program();
  const slugOfDir = new Map<string, string>();
  for (const c of COMPONENTS) if (!slugOfDir.has(c.dir ?? c.slug)) slugOfDir.set(c.dir ?? c.slug, c.slug);
  const tagToSlug = new Map<string, string>();
  const tags = exportedTags(prog, entries.map((e) => ({ dir: e.dir, entry: path.join(REPO, "src", e.category, e.dir, `${e.dir}.tsx`) })));
  for (const [tag, dir] of tags) {
    const slug = slugOfDir.get(dir);
    if (slug) tagToSlug.set(tag, slug);
  }
  // A primitive the kit re-exports from React Native (View, Text) has no web entry of its
  // own; its registry name is its tag.
  for (const c of COMPONENTS) if (/^[A-Z]\w*$/.test(c.name) && !tagToSlug.has(c.name)) tagToSlug.set(c.name, c.slug);
  const out = new Map<string, Detail>();
  for (const e of entries) {
    const slug = slugOfDir.get(e.dir) ?? e.dir;
    const srcDir = path.join(REPO, "src", e.category, e.dir);
    const shells = propSources.filter((s) => s.dir === e.dir).map((s) => ({ file: s.file, text: fs.readFileSync(s.file, "utf8") }));
    // The skins (`*.styles.ts`) hold most of a look, but a shell can paint too (a chart's
    // `ctx.tokens.card` ring, an Alert's tone), so every source file of the dir is read.
    const sources = fs.readdirSync(srcDir).filter((f) => /\.tsx?$/.test(f) && !/\.test\.tsx?$/.test(f)).sort().map((f) => path.join(srcDir, f));
    const section = SECTIONS.find((s) => s.slugs.includes(slug));
    out.set(e.dir, {
      semantics: scanSemantics(shells),
      tokens: scanTokens(prog, sources),
      related: relatedSlugs(slug, e.fences, tagToSlug, section?.slugs ?? []),
    });
  }
  return out;
}

// The shared interfaces documented once (extract-props.ts INHERITED_INTERFACES), each a
// prop group a page shows wherever a group's \`inherits\` names it.
function renderInherited(groups: Record<string, PropGroup>): string {
  const rows = Object.entries(groups).map(([name, group]) => `  ${JSON.stringify(name)}: ${JSON.stringify(group)},`).join("\n");
  return `${GENERATED_HEADER}
import type { PropGroup } from "../scope";

// The shared props interfaces a component's prop group names in \`inherits\` instead of
// listing their members, each documented once here. Extracted by
// tools/docgen/extract-props.ts (extractInherited).
export const INHERITED_PROPS: Record<string, PropGroup> = {
${rows}
};
`;
}

// The first fence's source per component, for the pages that quote a component's API
// without rendering it (the home page's three-looks rotator): a few kilobytes of
// strings, so no page has to load a component's whole docs chunk for a code chip.
function renderPreviews(entries: Entry[]): string {
  const rows = entries
    .filter((e) => e.examples.length > 0)
    .map((e) => `  ${JSON.stringify(e.dir)}: ${JSON.stringify(e.examples[0].code)},`)
    .join("\n");
  return `${GENERATED_HEADER}
// The verbatim source of each documented component's first (default) example, keyed by
// its source directory. The full docs (every fence, rendered, plus the prop tables) live
// in the per-component modules the registry loads; this is the light companion for a
// page that only quotes the API.
export const FIRST_EXAMPLE_CODE: Record<string, string> = {
${rows}
};
`;
}

// Every component's description, by its source directory: the first paragraph of its
// .md intro, as inline Markdown. A few kilobytes, read synchronously by the page's lead
// and the search index, so neither waits on a component's docs chunk; the registry entry
// (docs/src/core/data/components.ts) carries no description of its own, so the .md is the
// one place it is written.
function renderDescriptions(entries: Entry[]): string {
  const rows = entries.map((e) => `  ${JSON.stringify(e.dir)}: ${JSON.stringify(e.description)},`).join("\n");
  return `${GENERATED_HEADER}
import type { ComponentDoc } from "./data/types";

// The description of every documented component, by its source directory (the \`.md\`
// stem): the first paragraph of the intro in src/<category>/<dir>/<dir>.md, as inline
// Markdown, its code spans and strong runs intact (docs/src/lib/inline-markdown.ts reads
// it). The component page's lead, the search index and the public API docs check
// (tools/api/docs.ts) read it here.
export const COMPONENT_DESCRIPTIONS: Record<string, string> = {
${rows}
};

/** A registered component's description, from the first paragraph of its page's intro. */
export function componentDescription(component: Pick<ComponentDoc, "slug" | "dir">): string {
  const dir = component.dir ?? component.slug;
  const description = COMPONENT_DESCRIPTIONS[dir];
  // docs:gen fails on a registered component with no page (S1) or a page with no
  // description (S2), so this is unreachable while the generated output is in sync.
  if (description === undefined) throw new Error(\`No description for the component in \${dir}: run bun run docs:gen\`);
  return description;
}
`;
}

// The registry reaches every component's docs module through one require.context in
// lazy mode, the mode expo-router loads its routes with: Metro emits one chunk per
// module in a split web export, and hands back Expo's async require promise, whose
// `_result` is the module itself whenever the module is already registered. That is
// the case on native and in the static render (single bundles) and on a component
// page that ships its own docs chunk, so those reads are synchronous; only a
// client-side navigation to a component whose chunk is not on the page waits. (The
// mode is a literal on purpose: Expo inlines EXPO_ROUTER_IMPORT_MODE as "sync" for
// every file outside expo-router itself, so following the router's constant would
// never split.)
//
// A native build's registry (registry.<platform>.ts, `platform` and the dirs whose page that
// build reads differently, `own`) keys those dirs to their `<dir>-docs.<platform>.tsx`, and
// its context takes those modules and every other dir's web module, never the web module a
// platform module replaces: a require.context matches files, not resolved imports, so it is
// the context's own pattern that keeps the web text out of the native bundle.
function renderRegistry(entries: Entry[], platform: DocPlatform = "web", own: ReadonlySet<string> = new Set()): string {
  const file = (e: Entry) => (own.has(e.dir) ? `${e.dir}-docs.${platform}.tsx` : `${e.dir}-docs.tsx`);
  const keys = entries
    .map((e) => `  ${JSON.stringify(e.dir)}: ${JSON.stringify(`./${e.category}/${e.dir}/${file(e)}`)},`)
    .join("\n");
  const dirs = [...own].sort().map((d) => d.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")).join("|");
  const pattern = own.size ? `/\\/(?:(?:${dirs})-docs\\.${platform}\\.tsx|(?!(?:${dirs})-docs\\.tsx$)[^/]+-docs\\.tsx)$/` : `/\\/[^/]+-docs\\.tsx$/`;
  const view =
    platform === "web"
      ? ""
      : `
// The ${platform} build's registry: Metro resolves it in place of ./registry.ts there. The dirs
// whose page this build reads differently load their \`<dir>-docs.${platform}.tsx\`, and the
// context's pattern leaves out the web module each of them replaces.
`;
  return `${GENERATED_HEADER}
import type { ComponentDocs } from "./scope";
${view}
// The context key of every documented component's docs module, by its source directory
// (the \`.md\` stem). The consuming page maps a URL slug to its dir via the components
// data, then loads that module (see loadComponentDocs and use-component-docs.ts).
export const COMPONENT_DOC_KEYS: Record<string, string> = {
${keys}
};

// Lazy on purpose (a split web export gets one chunk per module); the promise carries
// \`_result\`, the module itself, wherever the module is already registered.
const context = require.context("./examples", true, ${pattern}, "lazy");

export type LoadedComponentDocs = { docs: ComponentDocs };
export type ComponentDocsRequest = Promise<LoadedComponentDocs> & { _result?: LoadedComponentDocs | Promise<LoadedComponentDocs> };

/** The docs module request for a component dir, or undefined for a dir with no fences. */
export function loadComponentDocs(dir: string): ComponentDocsRequest | undefined {
  const key = COMPONENT_DOC_KEYS[dir];
  if (key === undefined) return undefined;
  return context(key) as ComponentDocsRequest;
}
`;
}

// Every component's docs module by static import, for an app that bundles the docs from
// outside its own project (the smoke app, smoke/): Expo roots Metro's server at the
// repository, and a require.context there resolves its keys against the wrong directory.
function renderDocsIndex(entries: Entry[]): string {
  const sorted = [...entries].sort((a, b) => a.dir.localeCompare(b.dir));
  const name = (e: Entry) => `d_${e.category}_${e.dir.replace(/[^a-z0-9]/gi, "_")}`;
  const imports = sorted
    .map((e) => `import { docs as ${name(e)} } from ${JSON.stringify(`./examples/${e.category}/${e.dir}/${e.dir}-docs`)};`)
    .join("\n");
  const rows = sorted.map((e) => `  ${name(e)},`).join("\n");
  return `${GENERATED_HEADER}
import type { ComponentDocs } from "./scope";
${imports}

/** Every documented component's docs, eagerly, in source-directory order. */
export const ALL_COMPONENT_DOCS: readonly ComponentDocs[] = [
${rows}
];
`;
}

function main() {
  // The shape of every page comes first (S1 to S10, docStructureViolations in
  // parse-md.ts), before anything is written. Unlike the style and prose guardrails it
  // has no DOCGEN_STYLE_STRICT downgrade: a page without its Usage, Variants or
  // Do & Don't is not a component page, and a line the page would drop is lost
  // guidance, so it always fails, the way an unbound fence tag does.
  const pages = componentPages(REPO);
  const structure = pageStructureViolations(pages, registeredComponents(REPO));
  if (structure.length) {
    throw new Error(
      `docs:gen: ${structure.length} component page structure violation(s). A page is "# <Name>" and a prose intro, ` +
        `then "## Usage" (one fence), "## Variants" ("### <label>" over one fence each) and "## Do & Don't" ` +
        `("### <title>" groups of one **Do** and one different **Don't**, each a caption over its own fence), then ` +
        `any guidance sections of the page's own, and every line of it something the page renders ` +
        `(.agents/skills/canvas-new-component/SKILL.md, section 3):\n` +
        structure.map((v) => `    ${v}`).join("\n"),
    );
  }

  fs.mkdirSync(EXAMPLES_DIR, { recursive: true });

  const entries: Entry[] = [];
  // Each native build's entry for a page it reads differently from the web, by dir.
  const nativeEntries: Record<NativePlatform, Map<string, Entry>> = { ios: new Map(), android: new Map() };
  const propSources: { dir: string; file: string }[] = [];
  let exampleCount = 0;
  let dontCount = 0;
  let guidanceCount = 0;
  let guidanceExampleCount = 0;

  for (const { category, dir, source, content } of pages) {
    recordProse(content, source);
    const doc = parseDoc(content);
    const { examples, donts } = doc;
    const entry = buildEntry(category, dir, doc);
    entries.push(entry);
    // A native build whose view of the page differs gets an entry of its own.
    const model = (d: ParsedDoc) => JSON.stringify({ ...d, unconsumed: [] });
    for (const platform of NATIVE_PLATFORMS) {
      const view = parseDoc(content, platform);
      if (model(view) !== model(doc)) nativeEntries[platform].set(dir, buildEntry(category, dir, view, modulesByCode(entry)));
    }
    // Collect this dir's Props-bearing source files for the prop tables.
    const srcDir = path.join(REPO, "src", category, dir);
    for (const f of fs.readdirSync(srcDir).sort()) {
      if (IS_PROP_SOURCE(f)) propSources.push({ dir, file: path.join(srcDir, f) });
    }
    exampleCount += examples.length;
    dontCount += donts.length;
    guidanceCount += doc.guidance.length;
    guidanceExampleCount += doc.guidance.reduce((n, g) => n + g.blocks.filter((b) => b.kind === "example").length, 0);
  }

  if (tagViolations.length) {
    const uniq = [...new Map(tagViolations.map((v) => [`${v.tag}|${v.source}`, v])).values()];
    throw new Error(
      `docs:gen — ${uniq.length} JSX tag(s) used in a fence are not in the example scope ` +
        `(docs/src/core/live-scope.ts LIVE_SCOPE); the generated module would reference an unbound ` +
        `identifier. Add them to LIVE_SCOPE:\n` +
        uniq.map((v) => `  <${v.tag}> in ${v.source}`).join("\n"),
    );
  }

  if (styleViolations.length) {
    const bySource = new Map<string, Set<string>>();
    for (const v of styleViolations) {
      const set = bySource.get(v.source) ?? new Set<string>();
      v.props.forEach((p) => set.add(p));
      bySource.set(v.source, set);
    }
    const lines = [...bySource.entries()]
      .sort()
      .map(([src, props]) => `    ${src}: ${[...props].sort().join(", ")}`);
    const header =
      `${styleViolations.length} example/"Do" fence(s) across ${bySource.size} component(s) still pass a banned ` +
      `style={{…}} (CLAUDE.md "No styling escape hatches"). Fix with Row/Column, Typography tone/weight, Chip, ` +
      `Emblem, Divider, or the component's own props.`;
    if (STYLE_STRICT) {
      throw new Error(`docs:gen — ${header}\n${lines.join("\n")}`);
    }
    console.warn(`\n⚠ docs:gen — ${header}\n${lines.join("\n")}\n  (warning only; set DOCGEN_STYLE_STRICT=1 to fail.)\n`);
  }

  if (bareWidthFindings.length) {
    const bySource = new Map<string, Set<string>>();
    for (const v of bareWidthFindings) {
      const set = bySource.get(v.source) ?? new Set<string>();
      v.widths.forEach((w) => set.add(w));
      bySource.set(v.source, set);
    }
    const lines = [...bySource.entries()]
      .sort()
      .map(([src, widths]) => `    ${src}: ${[...widths].sort().join(", ")}`);
    const header =
      `${bareWidthFindings.length} fence(s) across ${bySource.size} component(s) pin a bare fixed width >= ` +
      `${BARE_WIDTH_MIN} with no maxWidth in the same style; that overflows the docs page at phone width. ` +
      `Add maxWidth: "100%" beside the width ("Don't" fences included).`;
    if (STYLE_STRICT) {
      throw new Error(`docs:gen: ${header}\n${lines.join("\n")}`);
    }
    console.warn(`\n⚠ docs:gen: ${header}\n${lines.join("\n")}\n  (warning only; set DOCGEN_STYLE_STRICT=1 to fail.)\n`);
  }

  if (proseViolations.length) {
    const totalHits = proseViolations.reduce((n, v) => n + v.hits.length, 0);
    const lines = proseViolations
      .sort((a, b) => a.source.localeCompare(b.source))
      .flatMap((v) => v.hits.map((h) => `    ${v.source}:${h.line}  "${h.token}"  (${h.kind})`));
    const header =
      `${totalHits} web/CSS-framework idiom(s) in prose across ${proseViolations.length} component(s). Canvas is a ` +
      `React Native kit: docs prose must name the real prop or token (rows, mono, links, the muted tone, the width ` +
      `axis), not a Tailwind class, CSS property, or HTML element. Reword the "Do"/intro text, or add ` +
      `docgen-allow-prose to the line as a last resort.`;
    if (STYLE_STRICT) {
      throw new Error(`docs:gen — ${header}\n${lines.join("\n")}`);
    }
    console.warn(`\n⚠ docs:gen — ${header}\n${lines.join("\n")}\n  (warning only; set DOCGEN_STYLE_STRICT=1 to fail.)\n`);
  }

  const prog = program();
  const props = extractProps(propSources, prog);
  const inherited = extractInherited(prog);
  // Each native build's prop tables, from the kit's comments read through their platform
  // blocks (extract-props.ts), and the dirs whose tables read differently there: such a
  // dir gets that build's own docs module even when its page reads the same.
  const nativeProps = {} as Record<NativePlatform, Record<string, PropGroup[]>>;
  const nativeInherited = {} as Record<NativePlatform, Record<string, PropGroup>>;
  for (const platform of NATIVE_PLATFORMS) {
    nativeProps[platform] = extractProps(propSources, prog, platform);
    nativeInherited[platform] = extractInherited(prog, platform);
    for (const e of entries) {
      if (!nativeEntries[platform].has(e.dir) && JSON.stringify(nativeProps[platform][e.dir] ?? []) !== JSON.stringify(props[e.dir] ?? [])) {
        nativeEntries[platform].set(e.dir, e);
      }
    }
  }
  // S12 over the prop tables: no row a native build shows names another mobile platform,
  // and S11 over the comments' platform blocks.
  const propWords: string[] = docBlockProblems().map((p) => `    ${p} S11`);
  for (const platform of NATIVE_PLATFORMS) {
    const tables = [...Object.values(nativeProps[platform]).flat(), ...Object.values(nativeInherited[platform])];
    for (const g of tables) {
      for (const row of g.props) {
        const words = bannedWords(row.description, platform);
        if (words.length) propWords.push(`    ${PROP_SOURCES.get(row) ?? g.name} ${g.name}.${row.name}: ${words.map((w) => `"${w}"`).join(", ")} in the ${platform} app`);
      }
      for (const axis of g.groups) {
        const words = bannedWords(`${axis.title} ${axis.note ?? ""}`, platform);
        if (words.length) propWords.push(`    ${g.name} axis "${axis.title}": ${words.map((w) => `"${w}"`).join(", ")} in the ${platform} app`);
      }
    }
  }
  if (propWords.length) {
    throw new Error(
      `docs:gen: ${propWords.length} prop description(s) would name another mobile platform in a native app (rule S12, App Store guideline 2.3.10). ` +
        `Scope the clause in the kit's comment with "<!-- only: web android -->" ... "<!-- /only -->" lines (tools/docgen/extract-props.ts), ` +
        `or, for a prop React Native declares, add that build's text to tools/docgen/foreign-docs.ts:\n${[...new Set(propWords)].join("\n")}`,
    );
  }
  const details = detailScans(entries, propSources);
  for (const e of entries) {
    const file = docsModuleFile(e.category, e.dir);
    writeFileIfChanged(file, renderDocsModule(e, props[e.dir] ?? [], details.get(e.dir)!));
    writtenExampleFiles.add(file);
  }
  // A native build's docs module carries that build's prop tables and the web module's detail
  // scans (read from the component's source, not its page).
  for (const platform of NATIVE_PLATFORMS) {
    for (const e of nativeEntries[platform].values()) {
      const file = docsModuleFile(e.category, e.dir, platform);
      writeFileIfChanged(file, renderDocsModule(e, nativeProps[platform][e.dir] ?? [], details.get(e.dir)!, platform));
      writtenExampleFiles.add(file);
    }
  }
  writeFileIfChanged(INHERITED_FILE, renderInherited(inherited));
  writtenExampleFiles.add(INHERITED_FILE);
  // A native build's shared tables get a sibling only when they read differently there.
  for (const platform of NATIVE_PLATFORMS) {
    const native = renderInherited(nativeInherited[platform]);
    if (native === renderInherited(inherited)) continue;
    const file = forBuild(INHERITED_FILE, platform);
    writeFileIfChanged(file, native);
    writtenExampleFiles.add(file);
  }

  // Drop modules from fences that no longer exist before writing the registry that
  // reaches them, so a stale orphan can't satisfy a key that should have failed.
  for (const [file, { code, source }] of exampleModuleContents) writeFileIfChanged(file, exampleModule(code, source, modulePlaygroundFamilies.get(file) ?? []));
  pruneOrphans(EXAMPLES_DIR);

  writeFileIfChanged(REGISTRY_FILE, renderRegistry(entries));
  writeFileIfChanged(DOCS_INDEX_FILE, renderDocsIndex(entries));
  writeFileIfChanged(PREVIEWS_FILE, renderPreviews(entries));
  writeFileIfChanged(DESCRIPTIONS_FILE, renderDescriptions(entries));
  writeFileIfChanged(ROUTE_METADATA_FILE, renderRouteMetadata(REPO));
  // Each native build's siblings: a registry whenever a page reads differently there, and
  // the descriptions and previews only when their text differs from the web's.
  for (const platform of NATIVE_PLATFORMS) {
    const own = nativeEntries[platform];
    const built = entries.map((e) => own.get(e.dir) ?? e);
    const sibling = (web: string, native: string) => (native === web ? null : native);
    writeOrRemove(forBuild(REGISTRY_FILE, platform), own.size ? renderRegistry(entries, platform, new Set(own.keys())) : null);
    writeOrRemove(forBuild(PREVIEWS_FILE, platform), sibling(renderPreviews(entries), renderPreviews(built)));
    writeOrRemove(forBuild(DESCRIPTIONS_FILE, platform), sibling(renderDescriptions(entries), renderDescriptions(built)));
  }
  // Which chunk carries each page's docs, for the export's post-processing: a page's
  // URL slug maps to a docs module basename, which Metro names the chunk after.
  const chunks: Record<string, string> = {};
  for (const c of COMPONENTS) {
    const dir = c.dir ?? c.slug;
    if (entries.some((e) => e.dir === dir)) chunks[c.slug] = `${dir}-docs`;
  }
  writeFileIfChanged(CHUNKS_FILE, `${JSON.stringify(chunks, null, 2)}\n`);
  const propGroupCount = Object.values(props).reduce((n, groups) => n + groups.length, 0);
  const propRowCount = Object.values(props).reduce(
    (n, groups) => n + groups.reduce((m, g) => m + g.props.length, 0),
    0,
  );

  if (CHECK) {
    if (drift.length) {
      throw new Error(
        `docs:gen --check found ${drift.length} generated file(s) out of sync with their sources. ` +
          `Run \`bun run docs:gen\` and commit the result:\n${drift
            .sort()
            .map((d) => `    ${d}`)
            .join("\n")}`,
      );
    }
    console.log(`docs:gen --check verified ${entries.length} components; the generated output is in sync.`);
    return;
  }

  console.log(
    `docs:gen: ${entries.length} components, ${exampleCount} examples, ${dontCount} Do/Don't pairs, ` +
      `${guidanceCount} guidance sections with ${guidanceExampleCount} examples ` +
      `(${exampleCount + dontCount * 2 + guidanceExampleCount} modules); ${propGroupCount} prop tables, ${propRowCount} rows → docs/src/core/`,
  );
}

main();
