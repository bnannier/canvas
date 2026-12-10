// Where Playwright writes its results and HTML reports. On CI they stay in the job's own workspace, which the workflows
// upload from and throw away; on a person's computer they go to the folder chosen for test data, under `canvas/` (the
// Argus desktop app's Settings › This computer, or `ARGUS_DATA_DIR`), never into this checkout.
import { join, resolve } from "node:path";
// @ts-expect-error: a plain ES module shared with the Argus and server repositories, without type declarations.
import { dataDirFor } from "../../scripts/data-dir.mjs";

const REPOSITORY = resolve(__dirname, "../..");

/** `parts` (such as `test-results/starter`) under the job's workspace on CI, else under the chosen folder. */
export const testOutput = (...parts: string[]): string =>
  process.env.CI ? resolve(REPOSITORY, ...parts) : join(dataDirFor("canvas") as string, ...parts);
