import { expect, it } from "bun:test";
import { arrangementOf, buildSandboxDocument, clampActive, fileKey, kindOf, languageOf, replaceCode, shouldRun } from "../src/organisms/sandbox/sandbox.logic.ts";

const file = (name: string, code: string) => ({ name, code });

it("builds the first HTML entry, keeping linked files in place and unlinked files in order", () => {
  for (const path of ["page.css", "./page.css", "/page.css"]) {
    const html = buildSandboxDocument([
      file("index.htm", `<head><link href='${path}'><link href="remote.css"></head><body><script src="/app.mjs"></script><script type="application/json" src="raw.json"></script><script src="app.ts"></script><script src="//cdn.test/remote.js"></script></body>`),
      file("other.html", "IGNORED"), file("./page.css", "LINKED"), file("extra.css", "EXTRA"), file("last.css", "LAST"),
      file("app.mjs", "MODULE"), file("raw.json", "{}"), file("app.ts", "DIRECT"), file("data.ts", "IGNORED"), file("data.json", "IGNORED"),
      file("before.js", "FIRST"), file("after.mjs", "SECOND"),
    ]);
    expect(html).toBe('<head><style>EXTRA</style><style>LAST</style><style>LINKED</style><link href="remote.css"></head><body><script type="module">MODULE</script><script type="application/json">{}</script><script>DIRECT</script><script src="//cdn.test/remote.js"></script><script>FIRST</script><script type="module">SECOND</script></body>');
  }
});

it("supports fragments and an absent entry and escapes embedded closing tags", () => {
  const styles = file("page.css", 'a::after {content: "</STYLE>"}');
  const script = file("app.js", 'const tag = "</script>";');
  const css = '<style>a::after {content: "<\\/STYLE>"}</style>';
  const js = '<script>const tag = "<\\/script>";</script>';
  expect(buildSandboxDocument([file("page.html", "<p>Hi</p>"), styles, script])).toBe(css + "<p>Hi</p>" + js);
  expect(buildSandboxDocument([styles, script])).toBe("<!doctype html><html><head>" + css + "</head><body>" + js + "</body></html>");
});

it("leaves tag-shaped text in comments, source strings and attributes untouched", () => {
  const entry = `<!-- <script src="app.js"></script> --><textarea><link href="app.css"></textarea><div title="<head>"></div><script>let tag = '<link href="app.css">'</script>`;
  expect(buildSandboxDocument([file("a.htm", entry), file("app.js", "log()"), file("app.css", "p {}")])).toBe("<style>p {}</style>" + entry + "<script>log()</script>");
});

it("resolves file grammars, selection, layouts, and deliberate reruns", () => {
  for (const [ext, lang] of Object.entries({ html: "html", htm: "html", css: "css", js: "js", mjs: "js", json: "json", ts: "ts", tsx: "tsx", jsx: "jsx", md: "md" }))
    expect(languageOf(file("a." + ext, ""))).toBe(lang);
  expect(languageOf(file("a.txt", ""))).toBeUndefined();
  expect(languageOf({ ...file("a.js", ""), language: "json" })).toBe("json");
  expect(kindOf("/file.MJS")).toBe("module");
  expect(fileKey("./app/index.html")).toBe("app/index.html");
  const files = [file("a", "A"), file("b", "B")];
  const next = replaceCode(files, 1, "C");
  expect(next[0]).toBe(files[0]);
  expect(next[1]?.code).toBe("C");
  expect(files[1]?.code).toBe("B");
  expect([clampActive(-1, 2), clampActive(9, 0), clampActive(9, 2)]).toEqual([0, 0, 1]);
  for (const narrow of [false, true]) {
    expect(arrangementOf({ stacked: true, tabbed: true }, narrow)).toBe("stacked");
    expect(arrangementOf({ tabbed: true }, narrow)).toBe("tabbed");
    expect(arrangementOf({}, narrow)).toBe(narrow ? "tabbed" : "split");
  }
  expect([shouldRun("A", "A", false), shouldRun("A", "B", false), shouldRun("A", "A", true)]).toEqual([false, true, true]);
});
