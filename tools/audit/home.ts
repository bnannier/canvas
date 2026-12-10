// Where the audit keeps what it captures (runs, the current view, sheets, analysis and Playwright's output): the folder
// chosen for test data, under `canvas/` (the Argus desktop app's Settings › This computer, or `ARGUS_DATA_DIR`), never
// this checkout. The `.audit/...` paths the audit records are relative to this folder. Native build state (the parked
// projects, the Xcode build and the Maestro install) stays in the checkout.
// @ts-expect-error: a plain ES module shared with the Argus and server repositories, without type declarations.
import { dataDirFor } from "../../scripts/data-dir.mjs";

/** The audit's home folder, made if missing; throws, saying how to choose one, when no folder was chosen. */
export const auditHome = (): string => dataDirFor("canvas") as string;
