import { expect, it } from "bun:test";
import * as w from "../src/organisms/web-preview/web-preview.logic.ts";

it("normalizes addresses and rejects non-web schemes and unlisted origins", () => {
  for (const [value, normalized] of Object.entries({
    "  example.com  ": "https://example.com", "example.com/a?b=1": "https://example.com/a?b=1",
    "localhost:5173": "http://localhost:5173", "127.0.0.1:8080": "http://127.0.0.1:8080", "[::1]:3000": "http://[::1]:3000",
    "http://a.test": "http://a.test", "/docs": "/docs", "": "",
  })) expect(w.normalizeAddress(value)).toBe(normalized);
  for (const scheme of ["javascript:", "data:", "file:", "tel:", "intent:"]) expect(w.allows(w.normalizeAddress(scheme + "example"))).toBe(false);
  expect(w.loads("https://a.test/a", ["https://a.test"])).toBe(true);
  expect(w.loads("https://a.test:8081", ["https://a.test"])).toBe(false);
  expect(w.allows("about:blank")).toBe(true);
  expect(w.loads("about:blank")).toBe(false);
});

it("discards forward entries on a visit and replaces redirect entries", () => {
  const a = w.createHistory("a"), b = w.visit(a, "b");
  expect(w.back(a)).toBe(a);
  expect(w.forward(b)).toBe(b);
  expect(w.visit(b, "b")).toBe(b);
  expect(w.forward(w.back(b))).toEqual(b);
  expect(w.visit(w.back(b), "c").entries).toEqual(["a", "c"]);
  expect(w.settle(b, "c").entries).toEqual(["a", "c"]);
});

it("captures page output while preserving the original console and rejecting unrelated messages", () => {
  const posts: string[] = [], calls: unknown[][] = [];
  const target = { ReactNativeWebView: { postMessage: (msg: string) => posts.push(msg) }, addEventListener() {} };
  const sink = { log: (...args: unknown[]) => calls.push(args), warn() {}, error() {} };
  new Function("window", "console", w.bridgeScript("mount"))(target, sink);
  sink.log("result", { x: 1 });
  expect(calls[0]).toEqual(["result", { x: 1 }]);
  expect(w.parseBridge(posts[0]!, "mount")?.message).toBe('result {"x":1}');
  expect(w.parseBridge(posts[0]!, "other")).toBeNull();
  expect(w.parseBridge("garbage", "mount")).toBeNull();
  for (const level of ["log", "warn", "error"]) {
    const line = w.parseBridge(JSON.stringify({ token: "t", level, message: "x".repeat(2001) }), "t")!;
    expect(line.message.length).toBe(2000);
    expect(w.levelOf(line)).toBe(({ log: "plain", warn: "warning", error: "error" })[level as "log"]);
  }
  for (const html of ["<head><title>A</title></head>", "<h1>A</h1>", "<!doctype html><h1>A</h1>"])
    expect(w.withBridge(html, "mount").replace(/<script>[\s\S]*?<\/script>/, "")).toBe(html);
});

it("bounds the captured log and describes its level, local time and count", () => {
  const entries = Array.from({ length: 200 }, (_, i) => ({ message: String(i) }));
  const lines = w.appendLog(entries, { message: "latest" });
  expect(lines.length).toBe(200);
  expect(lines[0]?.message).toBe("1");
  expect(lines.at(-1)?.message).toBe("latest");
  const timestamp = new Date(2026, 3, 2, 15, 3, 9);
  expect(w.clock(timestamp)).toBe("15:03:09");
  expect(w.logName({ error: true, warning: true, message: "Stopped", timestamp }, { warning: "Warning", error: "Error" })).toBe("Error: Stopped, 15:03:09");
  expect(w.consoleName("Console", 1)).toBe("Console, 1 line");
});
