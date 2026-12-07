import { createSandboxRun } from "./sandbox-run.shared.js";
import { webSkin } from "./sandbox-run.styles.js";

/** Code an agent ran in a sandbox, with its status and tabs for source, console output and written files. */
export const SandboxRun = createSandboxRun(webSkin);
export type { SandboxRunProps } from "./sandbox-run.shared.js";
