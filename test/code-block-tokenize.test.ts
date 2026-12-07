import { describe, expect, it } from "bun:test";
import { statusColors } from "../src/style/status.ts";
import { darkColors, lightColors } from "../src/style/tokens.ts";
import { resolveLanguage, sameSpans, syntaxColor, tokenize, type CodeToken } from "../src/molecules/code-block/tokenize.ts";

function expectTokens(source: string, language: string, expected: CodeToken[]) {
  const lines = tokenize(source, language);
  expect(lines.map((line) => line.map((span) => span.text).join("")).join("\n")).toBe(source);
  expect(lines.flat().filter((span) => span.kind !== "text")).toEqual(expected);
}

describe("CodeBlock syntax grammars", () => {
  it("recognizes diff metadata and hunk headers separately from insertions and deletions", () => {
    const patch = ["diff --git a/app b/app", "--- a/app", "+++ b/app", "@@ -1,2 +1,2 @@", "-obsolete", "+replacement", " context", "\\ No newline at end of file", ""].join("\n");
    expectTokens(patch, "patch", [
      { text: "diff --git a/app b/app", kind: "comment" },
      { text: "--- a/app", kind: "comment" },
      { text: "+++ b/app", kind: "comment" },
      { text: "@@ -1,2 +1,2 @@", kind: "keyword" },
      { text: "-obsolete", kind: "deleted" },
      { text: "+replacement", kind: "inserted" },
      { text: "\\ No newline at end of file", kind: "comment" },
    ]);
  });

  it("colors a diff insertion and deletion with the existing marker inks", () => {
    for (const [tokens, dark] of [[lightColors, false], [darkColors, true]] as const) {
      expect(syntaxColor("inserted", tokens, dark)).toBe(statusColors(tokens, "success").ink);
      expect(syntaxColor("deleted", tokens, dark)).toBe(statusColors(tokens, "error").ink);
    }
  });

  it("recognizes YAML keys, values, anchors and comments without coloring a URL fragment as a comment", () => {
    const yaml = "---\n'service name': &service 'Team''s app'\nenabled: false # optional\nworkers: 3\nurl: https://example.test#docs";
    expectTokens(yaml, "yml", [
      { text: "---", kind: "keyword" },
      { text: "'service name'", kind: "attr" },
      { text: "&service", kind: "tag" },
      { text: "'Team''s app'", kind: "string" },
      { text: "enabled", kind: "attr" },
      { text: "false", kind: "keyword" },
      { text: " # optional", kind: "comment" },
      { text: "workers", kind: "attr" },
      { text: "3", kind: "number" },
      { text: "url", kind: "attr" },
    ]);
  });

  it("recognizes Markdown headings, inline markup and fenced code", () => {
    const markdown = "# Guide\n- Run `**verbatim**` and read [notes](notes.md) with **care**.\n```sh\n# command comment\n```\n> Next";
    expectTokens(markdown, "md", [
      { text: "# Guide", kind: "keyword" },
      { text: "-", kind: "keyword" },
      { text: "`**verbatim**`", kind: "string" },
      { text: "[notes](notes.md)", kind: "tag" },
      { text: "**care**", kind: "attr" },
      { text: "```sh", kind: "string" },
      { text: "# command comment", kind: "string" },
      { text: "```", kind: "string" },
      { text: ">", kind: "keyword" },
    ]);
  });

  it("recognizes mixed-case SQL keywords, quoted identifiers and escaped string literals", () => {
    const sql = 'SeLeCt "select", \'can\'\'t\' FROM tasks WHERE done = FALSE AND cost < 1.4e2 -- note';
    expectTokens(sql, "SQL", [
      { text: "SeLeCt", kind: "keyword" },
      { text: '"select"', kind: "attr" },
      { text: "'can''t'", kind: "string" },
      { text: "FROM", kind: "keyword" },
      { text: "WHERE", kind: "keyword" },
      { text: "FALSE", kind: "keyword" },
      { text: "AND", kind: "keyword" },
      { text: "1.4e2", kind: "number" },
      { text: "-- note", kind: "comment" },
    ]);
  });

  it("recognizes Go control words, raw strings and rune and number literals", () => {
    const go = "package main\nfunc main() {\n // a note\n var name = `raw\nstring`\n const r = 'あ'\n const n = 0b1000_0100\n}";
    expectTokens(go, "golang", [
      { text: "package", kind: "keyword" },
      { text: "func", kind: "keyword" },
      { text: "main", kind: "fn" },
      { text: "// a note", kind: "comment" },
      { text: "var", kind: "keyword" },
      { text: "`raw", kind: "string" },
      { text: "string`", kind: "string" },
      { text: "const", kind: "keyword" },
      { text: "'あ'", kind: "string" },
      { text: "const", kind: "keyword" },
      { text: "0b1000_0100", kind: "number" },
    ]);
  });

  it("distinguishes Rust lifetimes, characters and hash-quoted raw strings", () => {
    const rust = "#[test]\nfn see<'a>(r#match: &'a str) {\n let n = 42u32;\n let c = 'x';\n println!(r#\"hello \"team\"\"#);\n}";
    expectTokens(rust, "rs", [
      { text: "#[test]", kind: "tag" },
      { text: "fn", kind: "keyword" },
      { text: "'a", kind: "var" },
      { text: "'a", kind: "var" },
      { text: "let", kind: "keyword" },
      { text: "42u32", kind: "number" },
      { text: "let", kind: "keyword" },
      { text: "'x'", kind: "string" },
      { text: "println", kind: "fn" },
      { text: 'r#"hello "team""#', kind: "string" },
    ]);
  });

  it("resolves new aliases and leaves unrecognized input monochrome", () => {
    const aliases = { PATCH: "diff", yml: "yaml", md: "markdown", SQL: "sql", golang: "go", rs: "rust", shellscript: "bash" };
    for (const [alias, language] of Object.entries(aliases)) expect(resolveLanguage(alias)).toBe(language);
    for (const language of ["svelte", "constructor", "__proto__"]) {
      expect(resolveLanguage(language)).toBeUndefined();
      expect(tokenize("let run", language)).toEqual([[{ text: "let run", kind: "text" }]]);
    }
  });

  it("compares independently tokenized spans by text and kind", () => {
    const [line] = tokenize("let ready = true;", "go");
    expect(sameSpans(line, tokenize("let ready = true;", "go")[0])).toBe(true);
    expect(sameSpans(line, tokenize("let ready = true;", "rs")[0])).toBe(false);
    expect(sameSpans(line, tokenize("let ready = false;", "go")[0])).toBe(false);
    expect(sameSpans(line, [])).toBe(false);
  });
});
