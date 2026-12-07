import { createTrace, createTraceLine } from "./trace.shared.js";
import { iosSkin } from "./trace.styles.js";
/** A named list of agent steps. */
export const Trace = createTrace(iosSkin);
/** A status line that can expand, link or report a press. */
export const TraceLine = createTraceLine(iosSkin);
export type { TraceProps, TraceLineProps } from "./trace.shared.js";
