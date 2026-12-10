import { randomUUID } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

// Scoped to the checkout and shared by the desktop terminal and its test workers.
const cache = path.resolve(__dirname, "../../node_modules/.cache/canvas-playwright");
const tokenFile = path.join(cache, "server-token");
const host = "127.0.0.1";
const port = 19451;

function readToken() {
  const token = readFileSync(tokenFile, "utf8").trim();
  if (!/^[0-9a-f-]{36}$/.test(token)) throw new Error("Invalid Canvas browser server token.");
  return token;
}

export function desktopBrowserEndpoint() {
  try {
    return `ws://${host}:${port}/${readToken()}`;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    throw new Error("Start the Canvas browser server from a macOS Terminal with bun run e2e:browser-server.");
  }
}

if (require.main === module) {
  mkdirSync(cache, { recursive: true, mode: 0o700 });
  try {
    writeFileSync(tokenFile, randomUUID(), { flag: "wx", mode: 0o600 });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
  }
  const cli = path.join(path.dirname(require.resolve("playwright/package.json")), "cli.js");
  const child = spawnSync("node", [cli, "run-server", "--host", host, "--port", String(port),
    "--path", `/${readToken()}`], { stdio: "inherit" });
  if (child.error) throw child.error;
  process.exitCode = child.status ?? 1;
}
