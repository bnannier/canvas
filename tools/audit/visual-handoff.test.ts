import { describe, expect, it } from "bun:test";
import { evaluateHandoff } from "./visual-handoff.ts";

const normal = {
  setup: "Open the empty Chat at a comfortable parent width.",
  action: "Select a welcome prompt.",
  expected: "The composer contains the full prompt and the user can edit it.",
};
const stress = {
  setup: "Narrow the Chat parent until the prompt wraps.",
  action: "Select the wrapped prompt.",
  expected: "The composer contains the full prompt and waits for Send.",
};
const brief = {
  route: "/components/chat",
  reference: "Canvas v4 Chat",
  platforms: ["web"],
  review: "self",
  cases: { normal, stress },
};
const candidate = "build-134";
const record = { brief, candidate };

function evidenceKey(input: typeof record): string {
  const { key } = evaluateHandoff(input);
  if (!key) throw new Error("Expected a key for a complete brief and identified candidate");
  return key;
}

const passes = {
  "web/normal": { outcome: "pass", evidence: "Chose a prompt and edited its text in the composer." },
  "web/stress": { outcome: "pass", evidence: "The two-line prompt populated the draft in full." },
};

describe("visual handoff", () => {
  it("keeps incomplete intent with Product and asks Engineering to identify the build", () => {
    const incomplete = { ...brief, cases: { normal } };
    expect(evaluateHandoff({ brief: incomplete })).toMatchObject({
      owner: "product", action: "specify-brief", skills: ["impeccable", "break-ui"],
    });
    expect(evaluateHandoff({ brief })).toMatchObject({ owner: "engineering", action: "identify-candidate" });
    expect(evaluateHandoff({ brief, engineering: { actor: "builder", key: evidenceKey(record), results: passes } }).action)
      .toBe("identify-candidate");
  });

  it("advances only when Engineering supplies both render cases", () => {
    const key = evidenceKey(record);
    expect(evaluateHandoff(record)).toMatchObject({
      owner: "engineering", action: "capture", cell: "web/normal", key,
      skills: ["impeccable", "redesign-existing-projects", "expo-design-system", "break-ui"],
    });
    const engineering = { actor: "builder", key, results: { "web/normal": passes["web/normal"] } };
    expect(evaluateHandoff({ ...record, engineering })).toMatchObject({ owner: "engineering", action: "capture", cell: "web/stress" });
    expect(evaluateHandoff({ ...record, engineering: { ...engineering, results: passes } })).toMatchObject({ owner: null, action: "complete" });
  });

  it("uses fixed ownership and precedence for simultaneous findings across platforms", () => {
    const scope = { candidate, brief: { ...brief, platforms: ["android", "web", "ios"] } };
    const engineering = { actor: "builder", key: evidenceKey(scope), results: {
      "android/stress": { outcome: "product-question", evidence: "Should a suggestion send immediately?" },
      "ios/stress": { outcome: "design-conflict", evidence: "The approved reference omits a requested action." },
      "ios/normal": { outcome: "fail", evidence: "The selected prompt was submitted immediately." },
      "web/stress": { outcome: "blocked", evidence: "The browser did not start." },
    } };
    const { results } = engineering;
    const evaluate = (currentResults: Record<string, unknown>) => evaluateHandoff({
      ...scope, engineering: { ...engineering, results: currentResults },
    });
    expect(evaluate(results)).toMatchObject({ owner: "product", action: "resolve-intent", cell: "android/stress" });
    expect(evaluate({ ...results, "android/stress": passes["web/stress"] })).toMatchObject({
      owner: "design", action: "resolve-reference", cell: "ios/stress", skills: ["impeccable"],
    });
    expect(evaluate({ "web/stress": results["web/stress"], "ios/normal": results["ios/normal"] })).toMatchObject({
      owner: "engineering", action: "repair", cell: "ios/normal",
    });
    expect(evaluate({ "web/stress": results["web/stress"] })).toMatchObject({
      owner: "engineering", action: "recover-evidence", cell: "web/stress",
    });
  });

  it("chooses a stable runtime and case order and canonical key regardless of insertion order", () => {
    const setupCases = { normal, stress, zebra: normal, alpha: stress };
    const first = { candidate, brief: { ...brief, platforms: ["ios", "web"], cases: setupCases } };
    const shuffled = { brief: { ...brief, platforms: ["web", "ios"], cases: { alpha: stress, zebra: normal, stress, normal } }, candidate };
    expect(evaluateHandoff(shuffled)).toEqual(evaluateHandoff(first));
    const engineering = { actor: "builder", key: evidenceKey(first), results: passes };
    expect(evaluateHandoff({ ...shuffled, engineering })).toMatchObject({ action: "capture", cell: "web/alpha" });
    const results = { ...passes, "web/alpha": passes["web/stress"], "web/zebra": passes["web/normal"] };
    expect(evaluateHandoff({ ...first, engineering: { ...engineering, results } })).toMatchObject({ action: "capture", cell: "ios/normal" });
  });

  it("invalidates results when the build, acceptance criterion or scope changes", () => {
    const original = { candidate, brief: { ...brief, platforms: ["web", "ios"] } };
    const engineering = { actor: "builder", key: evidenceKey(original), results: {
      ...passes, "ios/normal": passes["web/normal"], "ios/stress": passes["web/stress"],
    } };
    expect(evaluateHandoff({ ...original, engineering }).action).toBe("complete");
    const revisedCases = { ...brief.cases, normal: { ...normal, expected: "The prompt is sent immediately." } };
    for (const changed of [
      { ...original, candidate: "build-135" },
      { ...original, brief: { ...original.brief, cases: revisedCases } },
      record,
    ]) {
      const decision = evaluateHandoff({ ...changed, engineering });
      expect(decision.key).not.toBe(engineering.key);
      expect(decision).toMatchObject({ owner: "engineering", action: "capture", cell: "web/normal" });
    }
  });

  it("requires a distinct reviewer and sends confirmed Quality failures directly to Engineering", () => {
    const scope = { brief: { ...brief, review: "independent" }, candidate };
    const engineering = { actor: "builder", key: evidenceKey(scope), results: passes };
    const quality = { ...engineering, actor: "reviewer" };
    expect(evaluateHandoff({ ...scope, engineering })).toMatchObject({
      owner: "quality", action: "capture", skills: ["impeccable", "break-ui"],
    });
    expect(evaluateHandoff({ ...scope, quality })).toMatchObject({ owner: "engineering", action: "capture" });
    expect(evaluateHandoff({ ...scope, engineering, quality: engineering })).toMatchObject({
      owner: "quality", action: "assign-independent-reviewer",
    });
    expect(evaluateHandoff({ ...scope, engineering, quality: { ...quality, results: {} } })).toMatchObject({
      owner: "quality", action: "capture", cell: "web/normal",
    });
    const failed = { ...passes, "web/stress": { outcome: "fail", evidence: "The wrapped prompt was truncated." } };
    expect(evaluateHandoff({ ...scope, engineering, quality: { ...quality, results: failed } })).toMatchObject({
      owner: "engineering", action: "repair", cell: "web/stress",
    });
    expect(evaluateHandoff({ ...scope, engineering, quality })).toMatchObject({ owner: null, action: "complete" });
    const revised = { ...scope, candidate: "build-135" };
    const freshEngineering = { ...engineering, key: evidenceKey(revised) };
    expect(evaluateHandoff({ ...revised, engineering: freshEngineering, quality })).toMatchObject({
      owner: "quality", action: "capture", cell: "web/normal",
    });
  });

  it("rejects malformed runtime and observation input", () => {
    expect(() => evaluateHandoff(null)).toThrow();
    expect(() => evaluateHandoff({ ...record, brief: { ...brief, platforms: ["browser"] } })).toThrow();
    expect(() => evaluateHandoff({ ...record, brief: { ...brief, platforms: ["web", "web"] } })).toThrow();
    expect(() => evaluateHandoff({
      ...record, engineering: { key: evidenceKey(record), actor: "builder", results: {
        "web/normal": { outcome: "perhaps", evidence: "The view rendered." },
      } },
    })).toThrow();
    expect(() => evaluateHandoff({
      ...record, engineering: { key: evidenceKey(record), actor: "builder", results: {
        "web/normal": { outcome: "pass", evidence: " " },
      } },
    })).toThrow();
  });
});
