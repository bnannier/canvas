import { createTrace, createTraceLine } from "./trace.shared.js";
import { webSkin } from "./trace.styles.js";
/** A named list of agent steps. */
export const Trace = createTrace(webSkin);
/** A status line that can expand, link or report a press. */
export const TraceLine = createTraceLine(webSkin);
export type { TraceProps, TraceLineProps } from "./trace.shared.js";
