import { Collapsible } from "../../molecules/collapsible/collapsible.android.js";
import { Tabs } from "../tabs/tabs.android.js";
import { createSandboxRun } from "./sandbox-run.shared.js";
import { androidSkin } from "./sandbox-run.styles.js";

/** Code an agent ran in a sandbox, with its status and tabs for source, console output and written files. */
export const SandboxRun = createSandboxRun(androidSkin, { Collapsible, Tabs });
export type { SandboxRunProps } from "./sandbox-run.shared.js";
