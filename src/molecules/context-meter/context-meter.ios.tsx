import { Button } from "../../atoms/button/button.ios.js";
import { Popover } from "../../atoms/popover/popover.ios.js";
import { Progress } from "../../atoms/progress/progress.ios.js";
import { createContextMeter } from "./context-meter.shared.js";
import { iosSkin } from "./context-meter.styles.js";

/** A compact context-window meter with a token usage breakdown. */
export const ContextMeter = createContextMeter(iosSkin, { Button, Popover, Progress });
export type { ContextMeterProps, ContextMeterItem } from "./context-meter.shared.js";
