import { createTrace, createTraceLine } from "./trace.shared.js";
import { androidSkin } from "./trace.styles.js";
/** A named list of agent steps. */
export const Trace = createTrace(androidSkin);
/** A status line that can expand, link or report a press. */
export const TraceLine = createTraceLine(androidSkin);
export type { TraceProps, TraceLineProps } from "./trace.shared.js";
