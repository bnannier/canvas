import { createContextMeter } from "./context-meter.shared.js";
import { webSkin } from "./context-meter.styles.js";

/** A compact context-window meter with a token usage breakdown. */
export const ContextMeter = createContextMeter(webSkin);
export type { ContextMeterProps, ContextMeterItem } from "./context-meter.shared.js";
