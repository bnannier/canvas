import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { SIGN_OFF_PLATFORMS } from "./sign-off.ts";
import { oneOf } from "./table.ts";

const skills = {
  product: ["impeccable", "break-ui"],
  engineering: ["impeccable", "redesign-existing-projects", "expo-design-system", "break-ui"],
  design: ["impeccable"],
  quality: ["impeccable", "break-ui"],
} as const;
type Owner = keyof typeof skills;
type Stage = "engineering" | "quality";
type Action = "specify-brief" | "identify-candidate" | "capture" | "repair" | "resolve-intent"
  | "resolve-reference" | "recover-evidence" | "assign-independent-reviewer" | "complete";
type Handoff = { owner: Owner | null; action: Action; skills: string[]; key?: string; cell?: string; detail?: string };
const outcomes = ["product-question", "design-conflict", "fail", "blocked", "pass"] as const;
type Observation = { outcome: (typeof outcomes)[number]; evidence: string };
type Fields = Record<string, unknown>;

function decision(owner: Owner | null, action: Action, data: Pick<Handoff, "key" | "cell" | "detail"> = {}): Handoff {
  return { owner, action, skills: owner ? [...skills[owner]] : [], ...data };
}

function fields(value: unknown, path: string, allowed?: string[]): Fields {
  if (value === null || typeof value !== "object" || ![Object.prototype, null].includes(Object.getPrototypeOf(value))) {
    throw new Error(`${path} must be a JSON object`);
  }
  const keys = Object.keys(value).sort();
  const unknown = allowed && keys.find(key => !allowed.includes(key));
  if (unknown !== undefined) throw new Error(`Unknown field ${path}.${unknown}`);
  return value as Fields;
}

function textField(record: Fields, name: string): string {
  const value = record[name];
  if (value === undefined) return "";
  if (typeof value !== "string") throw new Error(`${name} must be a string`);
  return value.trim();
}

function normalizeBrief(value: unknown) {
  const data = fields(value === undefined ? {} : value, "brief", ["route", "reference", "platforms", "review", "cases"]);
  const route = textField(data, "route");
  const reference = textField(data, "reference");
  const review = textField(data, "review");
  if (review && review !== "self" && review !== "independent") throw new Error("brief.review must be self or independent");
  const targets = data.platforms === undefined ? [] : data.platforms;
  if (!Array.isArray(targets)) throw new Error("brief.platforms must be an array");
  for (const target of targets) {
    if (typeof target !== "string" || !oneOf(SIGN_OFF_PLATFORMS, target)) throw new Error("Unknown platform in brief.platforms");
  }
  if (new Set(targets).size !== targets.length) throw new Error("Duplicate platform in brief.platforms");
  const platforms = SIGN_OFF_PLATFORMS.filter(target => targets.includes(target));

  const rows = fields(data.cases === undefined ? {} : data.cases, "brief.cases");
  const base = ["normal", "stress"];
  const names = [...base, ...Object.keys(rows).filter(name => !base.includes(name)).sort()];
  const cases = names.map(name => {
    if (!name.trim() || name.trim() !== name) throw new Error("Case names must be nonempty and have no surrounding whitespace");
    const row = fields(Object.hasOwn(rows, name) ? rows[name] : {}, `brief.cases.${name}`, ["setup", "action", "expected"]);
    return { name, setup: textField(row, "setup"), action: textField(row, "action"), expected: textField(row, "expected") };
  });
  return { route, reference, platforms, review, cases };
}

function readReport(value: unknown, stage: Stage, key: string, cells: string[]) {
  if (value === undefined) return undefined;
  const record = fields(value, stage, ["key", "actor", "results"]);
  const reportKey = textField(record, "key");
  if (!reportKey) throw new Error(`${stage}.key is required`);
  // The previous brief may have had different cases. Its results cannot attest to this key.
  if (reportKey !== key) return undefined;
  const actor = textField(record, "actor");
  if (!actor) throw new Error(`${stage}.actor is required`);
  const rows = fields(record.results, `${stage}.results`, cells);
  const results = new Map<string, Observation>();
  for (const cell of cells) {
    if (!Object.hasOwn(rows, cell)) continue;
    const row = fields(rows[cell], `${stage}.results.${cell}`, ["outcome", "evidence"]);
    const outcome = oneOf(outcomes, textField(row, "outcome"));
    const evidence = textField(row, "evidence");
    if (!outcome || !evidence) throw new Error(`${stage}.results.${cell} needs a valid outcome and nonempty evidence`);
    results.set(cell, { outcome, evidence });
  }
  return { actor, results };
}

function nextCheck(stage: Stage, key: string, cells: string[], report: ReturnType<typeof readReport>): Handoff | undefined {
  if (!report) return decision(stage, "capture", { key, cell: cells[0] });
  const routes = [
    ["product-question", "product", "resolve-intent"],
    ["design-conflict", "design", "resolve-reference"],
    ["fail", "engineering", "repair"],
    ["blocked", stage, "recover-evidence"],
  ] as const;
  for (const [outcome, owner, action] of routes) {
    for (const [cell, observation] of report.results) {
      if (observation.outcome === outcome) return decision(owner, action, { key, cell, detail: observation.evidence });
    }
  }
  const missing = cells.find(cell => !report.results.has(cell));
  if (missing) return decision(stage, "capture", { key, cell: missing });
}

/** Derive exactly one next action from a recorded snapshot. No I/O, clock or model calls. */
export function evaluateHandoff(input: unknown): Handoff {
  const record = fields(input, "record", ["brief", "candidate", "engineering", "quality"]);
  const brief = normalizeBrief(record.brief);
  const candidate = textField(record, "candidate");
  for (const name of ["route", "reference", "platforms", "review"] as const) {
    if (!brief[name].length) return decision("product", "specify-brief", { detail: `brief.${name}` });
  }
  for (const row of brief.cases) {
    for (const field of ["setup", "action", "expected"] as const) {
      if (!row[field]) return decision("product", "specify-brief", { detail: `brief.cases.${row.name}.${field}` });
    }
  }
  if (!candidate) return decision("engineering", "identify-candidate");

  const key = createHash("sha256").update(JSON.stringify({ version: 1, brief, candidate })).digest("hex");
  const cells = brief.platforms.flatMap(platform => brief.cases.map(row => `${platform}/${row.name}`));
  const engineering = readReport(record.engineering, "engineering", key, cells);
  const next = nextCheck("engineering", key, cells, engineering);
  if (next) return next;
  if (brief.review === "independent") {
    const quality = readReport(record.quality, "quality", key, cells);
    if (quality && quality.actor === engineering?.actor) return decision("quality", "assign-independent-reviewer", { key });
    const review = nextCheck("quality", key, cells, quality);
    if (review) return review;
  }
  return decision(null, "complete", { key });
}

if (import.meta.main) {
  try {
    if (process.argv.length !== 3) throw new Error("Usage: bun tools/audit/visual-handoff.ts <record.json>");
    const result = evaluateHandoff(JSON.parse(readFileSync(process.argv[2], "utf8")));
    console.log(JSON.stringify(result));
    process.exitCode = result.action === "complete" ? 0 : 1;
  } catch (err) {
    console.log(JSON.stringify({ error: err instanceof Error ? err.message : String(err) }));
    process.exitCode = 2;
  }
}
