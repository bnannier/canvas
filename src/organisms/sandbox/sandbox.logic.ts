/** One editable playground file. */
export interface SandboxFile {
  /** File name used by the editor and local document references. */
  name: string;
  /** Contents of the file. */
  code: string;
  /** Editor grammar override. Defaults to the extension. */
  language?: string;
}

export const DEFAULT_DELAY = 500;
export const DEFAULT_ROWS = 14;

export function fileKey(name: string) {
  return name.replace(/^(?:\.\/|\/)/, "");
}

function extension(name: string) {
  return /\.([^.\/]+)$/.exec(name)?.[1]?.toLowerCase();
}

export function languageOf(file: SandboxFile) {
  if (file.language !== undefined) return file.language;
  const ext = extension(file.name);
  switch (ext) {
    case "htm": return "html";
    case "mjs": return "js";
    case "html": case "css": case "js": case "json": case "ts": case "tsx": case "jsx": case "md":
      return ext;
    default: return undefined;
  }
}

export function kindOf(name: string) {
  switch (extension(name)) {
    case "html": case "htm": return "html";
    case "css": return "css";
    case "js": return "script";
    case "mjs": return "module";
    default: return "data";
  }
}

// Consume whole attribute values so text inside a quoted value cannot become an attribute.
function attributes(tag: string) {
  const values = new Map<string, string>();
  for (const match of tag.matchAll(/([^\s=\/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
    const key = match[1]!.toLowerCase();
    if (!values.has(key)) values.set(key, match[2] ?? match[3] ?? match[4] ?? "");
  }
  return values;
}

function inlineStyle(file: SandboxFile) {
  return "<style>" + file.code.replace(/<\/style/gi, tag => "<\\/" + tag.slice(2)) + "</style>";
}

function inlineScript(file: SandboxFile, type?: string) {
  const scriptType = type ?? (kindOf(file.name) === "module" ? "module" : undefined);
  const attr = scriptType === undefined ? "" : ' type="' + scriptType.replace(/"/g, "&quot;") + '"';
  return "<script" + attr + ">" + file.code.replace(/<\/script/gi, tag => "<\\/" + tag.slice(2)) + "</script>";
}

export function buildSandboxDocument(files: ReadonlyArray<SandboxFile>): string {
  const entry = files.find(file => kindOf(file.name) === "html")?.code ?? "<!doctype html><html><head></head><body></body></html>";
  const byKey = new Map(files.map(file => [fileKey(file.name), file]));
  const linked = new Set<SandboxFile>();
  // Tokenize the entry once. Offsets refer to the output chunks, so added code and
  // tag-shaped text inside comments, raw text or quoted attributes are never revisited.
  const tags = /<!--[\s\S]*?(?:-->|$)|<(script|style|textarea|title)\b((?:"[^"]*"|'[^']*'|[^'">])*)>[\s\S]*?(?:<\/\1\s*>|$)|<(\/?[\w:-]+)\b((?:"[^"]*"|'[^']*'|[^'">])*)>/gi;
  const chunks: string[] = [];
  let offset = 0;
  let head = -1;
  let body = -1;
  for (const token of entry.matchAll(tags)) {
    chunks.push(entry.slice(offset, token.index));
    const name = (token[1] ?? token[3])?.toLowerCase();
    let markup = token[0];
    if (name === "link" || name === "script") {
      const attrs = attributes(token[2] ?? token[4] ?? "");
      const target = attrs.get(name === "link" ? "href" : "src");
      const file = target === undefined ? undefined : byKey.get(fileKey(target));
      if (file && (name === "script" || kindOf(file.name) === "css")) {
        linked.add(file);
        markup = name === "link" ? inlineStyle(file) : inlineScript(file, attrs.get("type"));
      }
    }
    if (name === "/body" && body < 0) body = chunks.length;
    chunks.push(markup);
    if (name === "head" && head < 0) head = chunks.length;
    offset = token.index + token[0].length;
  }
  chunks.push(entry.slice(offset));
  const styles: string[] = [];
  const scripts: string[] = [];
  for (const file of files) {
    if (linked.has(file)) continue;
    const kind = kindOf(file.name);
    if (kind === "css") styles.push(inlineStyle(file));
    if (kind === "script" || kind === "module") scripts.push(inlineScript(file));
  }
  chunks.splice(body < 0 ? chunks.length : body, 0, scripts.join(""));
  chunks.splice(head < 0 ? 0 : head, 0, styles.join(""));
  return chunks.join("");
}

export function clampActive(index: number, count: number) {
  return Math.max(0, Math.min(count - 1, Math.trunc(index) || 0));
}

export function replaceCode(files: ReadonlyArray<SandboxFile>, index: number, code: string) {
  return files.map((file, i) => i === index ? { ...file, code } : file);
}

export function arrangementOf(props: { stacked?: boolean; tabbed?: boolean }, narrow: boolean) {
  if (props.stacked) return "stacked";
  if (props.tabbed || narrow) return "tabbed";
  return "split";
}

export function shouldRun(previous: string, next: string, forced: boolean) {
  return forced || previous !== next;
}
