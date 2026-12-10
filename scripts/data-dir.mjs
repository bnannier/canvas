// Where development tools save their test data, screenshots, videos and run results: the folder the person chose in
// the Argus desktop app (owner, 2026-12-10: nothing of the kind is kept inside the Argus, server or Canvas
// repositories). `ARGUS_DATA_DIR` names it for one run; otherwise the desktop app's saved choice
// (`data-location.json` in its configuration folder, see the Argus repository's `src-tauri/src/data_location.rs`) is used. A tool never falls
// back to a folder inside this repository: without a choice it stops and says how to make one.
//
//   import { dataDir, dataFile } from '<path>/scripts/data-dir.mjs';
//   const shots = dataDir('shots', 'intake');            // <chosen>/canvas/shots/intake, made if missing
//   await writeFile(dataFile('runner', 'x-result.json'), report);
import { mkdirSync, readFileSync, realpathSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const IDENTIFIER = 'com.nannier.argus.desktop';
const REPOSITORY = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const NO_CHOICE = 'Choose where Argus saves test data, screenshots and videos: open the Argus desktop app (Settings › This computer), or set ARGUS_DATA_DIR to a folder outside the repositories.';

/** The desktop app's configuration folder on this system. */
export function appConfigFolder(env = process.env, platform = process.platform, home = homedir()) {
  if (platform === 'darwin') return join(home, 'Library', 'Application Support', IDENTIFIER);
  if (platform === 'win32') return join(env.APPDATA || join(home, 'AppData', 'Roaming'), IDENTIFIER);
  return join(env.XDG_CONFIG_HOME || join(home, '.config'), IDENTIFIER);
}

/** The chosen folder's text: `ARGUS_DATA_DIR`, else the desktop app's saved choice, else null. */
export function chosenFolder(env = process.env, config = appConfigFolder(env)) {
  const named = env.ARGUS_DATA_DIR?.trim();
  if (named) return named;
  try {
    const saved = JSON.parse(readFileSync(join(config, 'data-location.json'), 'utf8'));
    return typeof saved?.path === 'string' && saved.path.trim() ? saved.path.trim() : null;
  } catch { return null; }
}

const inside = (folder, parent) => { const path = relative(parent, folder); return path === '' || (!path.startsWith('..') && !isAbsolute(path)); };

/** The chosen folder, checked: absolute, present, and not inside this repository. */
export function dataRoot(env = process.env, config = appConfigFolder(env)) {
  const folder = chosenFolder(env, config);
  if (!folder) throw new Error(NO_CHOICE);
  if (!isAbsolute(folder)) throw new Error(`The folder for test data must be a full path: ${folder}`);
  let real;
  try { real = realpathSync(folder); } catch { throw new Error(`The folder for test data is not available: ${folder}. Connect its drive or choose another folder.`); }
  if (inside(real, realpathSync(REPOSITORY))) throw new Error(`The folder for test data is inside the Canvas repository: ${folder}. Choose one outside it.`);
  return real;
}

/** `<chosen>/<repository>/<parts>`, made if missing. `repository` keeps each repository's output apart. */
export function dataDirFor(repository, ...parts) {
  const folder = join(dataRoot(), repository, ...parts);
  mkdirSync(folder, { recursive: true });
  return folder;
}

/** A folder for this repository's tools: `<chosen>/canvas/<parts>`, made if missing. */
export const dataDir = (...parts) => dataDirFor('canvas', ...parts);

/** The same folder as a `file:` URL ending in `/`, for tools that build file URLs from it. */
export const dataDirUrl = (...parts) => pathToFileURL(`${dataDir(...parts)}/`);

/** A file path for this repository's tools, its folder made: `<chosen>/canvas/<parts>`. */
export function dataFile(...parts) {
  const file = join(dataDir(...parts.slice(0, -1)), parts.at(-1));
  return file;
}
