import { expect, it } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";

it("Chat imports only the parts it is rebuilt on", () => {
  const root = resolve(import.meta.dir, "../src");
  const chat = join(root, "organisms/chat");
  const allowed = new Set(["atoms/button", "atoms/textarea", "atoms/radio", "atoms/checkbox", "atoms/divider", "atoms/switch", "atoms/icon", "atoms/bubble",
    "molecules/card", "molecules/form", "molecules/message", "molecules/attachment", "molecules/trace", "organisms/data-table", "organisms/message-scroller", "organisms/chat"]);
  for (const file of readdirSync(chat).filter(name => /\.tsx?$/.test(name))) {
    const source = readFileSync(join(chat, file), "utf8");
    for (const [, path] of source.matchAll(/\bfrom\s+["'](\.[^"']+)["']/g)) {
      const [tier, name] = relative(root, resolve(chat, path!)).split("/");
      if (tier !== "style") expect(allowed.has(`${tier}/${name}`), `${file}: ${path} (AI Chat decisions §10)`).toBe(true);
    }
  }
});
