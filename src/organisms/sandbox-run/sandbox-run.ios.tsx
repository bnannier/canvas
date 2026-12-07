import { Collapsible } from "../../molecules/collapsible/collapsible.ios.js";
import { Tabs } from "../tabs/tabs.ios.js";
import { createSandboxRun } from "./sandbox-run.shared.js";
import { iosSkin } from "./sandbox-run.styles.js";

/** Code an agent ran in a sandbox, with its status and tabs for source, console output and written files. */
export const SandboxRun = createSandboxRun(iosSkin, { Collapsible, Tabs });
export type { SandboxRunProps } from "./sandbox-run.shared.js";
