import { Button } from "../../atoms/button/button.android.js";
import { Popover } from "../../atoms/popover/popover.android.js";
import { Progress } from "../../atoms/progress/progress.android.js";
import { createContextMeter } from "./context-meter.shared.js";
import { androidSkin } from "./context-meter.styles.js";

/** A compact context-window meter with a token usage breakdown. */
export const ContextMeter = createContextMeter(androidSkin, { Button, Popover, Progress });
export type { ContextMeterProps, ContextMeterItem } from "./context-meter.shared.js";
