// Metro config for the universal Canvas docs app (iOS / Android / web from one
// React Native codebase). The PUBLISHED @nannier/canvas is a compiled dist
// package, but the docs develop against the LIVE SOURCE via a symlink (see
// package.json postinstall):
//   - the resolver pins the bare "@nannier/canvas" import to src/index.ts, so
//     docs never load a stale dist build during development;
//   - watchFolders sees the out-of-tree source;
//   - nodeModulesPaths + disableHierarchicalLookup force a single react/RN/svg copy;
//   - the resolver maps the library's NodeNext ".js" specifiers to their .ts/.tsx
//     source (which also restores per-OS .ios/.android skin resolution on native).
// Expo probes the standalone DevTools app during Metro startup. macOS aborts
// that GUI process in Codex sessions, producing a crash dialog on each start.
if (process.platform === "darwin" && process.env.CODEX_THREAD_ID) {
  process.env.EXPO_UNSTABLE_HEADLESS ??= "1";
}

const { getDefaultConfig } = require("expo/metro-config");
const fs = require("fs");
const path = require("path");
const { createHash } = require("node:crypto");
const { readBuildInfo } = require("./scripts/build-info.cjs");
const { createDevDocumentMiddleware } = require("./scripts/dev-documents.cjs");

const projectRoot = __dirname;
const repoRoot = path.resolve(projectRoot, "..");

const config = getDefaultConfig(projectRoot);

// Expo embeds Constants.expoConfig in its web transform. That transform does not
// track dynamic app-config inputs such as Git revision or package metadata.
// Include the same identity in Metro's cache key so a new candidate never reuses
// a prior candidate's embedded manifest, on either a local export or CI.
//
// The component audit's flag is in the key for the same reason: Expo inlines
// EXPO_PUBLIC_CANVAS_AUDIT into a production transform and the key does not track it,
// so without this a flagged `expo export` run after an ordinary one reused the root
// layout's transform and carried no driver (seen), and the other order would put the
// driver into an ordinary bundle.
const auditBuild = process.env.EXPO_PUBLIC_CANVAS_AUDIT === "1" ? ":canvas-audit" : "";
config.cacheVersion = `${config.cacheVersion ?? ""}:canvas-${createHash("sha256")
  .update(JSON.stringify(readBuildInfo(repoRoot))).digest("hex")}${auditBuild}`;

// Web images keep their density variants (grain@2x.png on a 2x screen): Expo's web asset
// transform names the 1x file only, so the worker in ./scripts/web-asset-scales.cjs
// registers an image that has variants the way iOS and Android do, and react-native-web's
// Image picks the scale matching the screen. Expo's cache key does not track a custom
// worker's source, so its hash joins the cache version.
const webAssetScales = path.join(projectRoot, "scripts", "web-asset-scales.cjs");
config.transformerPath = webAssetScales;
config.cacheVersion += `:web-asset-scales-${createHash("sha256")
  .update(fs.readFileSync(webAssetScales)).digest("hex").slice(0, 16)}`;

config.watchFolders = [repoRoot];
// The whole repo is watched so the kit source is live, and that root also holds
// `.claude/` (peer sessions' worktrees: full checkouts with their own node_modules and
// exports) and `docs/dist` (a web export, 1,350 documents). None of it is this app's:
// indexing it costs startup and memory, and every change inside it (a peer's edit, a
// peer's pre-push export) invalidated the dev document cache (scripts/dev-documents.cjs)
// under the user's feet. The block list is Metro's ignore pattern for the crawler and the
// watcher alike.
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
config.resolver.blockList = [
  ...(Array.isArray(config.resolver.blockList) ? config.resolver.blockList : [config.resolver.blockList]).filter(Boolean),
  new RegExp(`^${escape(repoRoot)}/(\\.claude|docs/dist)/`),
];
config.resolver.nodeModulesPaths = [path.resolve(projectRoot, "node_modules")];
config.resolver.disableHierarchicalLookup = true;

config.resolver.resolveRequest = (context, moduleName, platform) => {
  // Live-source pin: the package's main/exports point at dist (the publish
  // artifact), but docs development must track src edits without a rebuild.
  // The prior scope is pinned too while examples/starter (a real consumer of the
  // published package) still depends on @nannier-com/canvas. The smoke app's fixtures,
  // which the docs' testing routes import, use @nannier/canvas.
  if (moduleName === "@nannier/canvas" || moduleName === "@nannier-com/canvas") {
    // Resolve through the node_modules symlink path (docs/node_modules/@nannier/
    // canvas -> repoRoot), NOT a raw repoRoot path: Metro's file map indexes the kit
    // under the node_modules path it crawls, so the raw out-of-tree path misses on the
    // Linux CI runner and `expo export` fails "Failed to get the SHA-1 for src/index.ts".
    return {
      type: "sourceFile",
      filePath: path.join(projectRoot, "node_modules", "@nannier", "canvas", "src", "index.ts"),
    };
  }
  // No stub is needed for the kit's optional peers, and adding one back would hide a
  // real regression. The kit loads them through a require sitting DIRECTLY inside a
  // try block, which is the shape Metro's isOptionalDependency recognises, so an
  // absent peer resolves to nothing and the runtime catch takes over.
  if (moduleName.endsWith(".js") && (moduleName.startsWith("./") || moduleName.startsWith("../"))) {
    try {
      return context.resolveRequest(context, moduleName, platform);
    } catch {
      return context.resolveRequest(context, moduleName.slice(0, -3), platform);
    }
  }
  return context.resolveRequest(context, moduleName, platform);
};

// The dev server serves each pre-rendered document gzipped and rewritten to paint before
// its bundle runs, as the export does (scripts/dev-documents.cjs). This is the one hook
// Expo's dev server offers a project; an export serves no request and never calls it.
config.server = { ...config.server, enhanceMiddleware: createDevDocumentMiddleware() };

module.exports = config;
