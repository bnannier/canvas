import { Button } from "../../atoms/button/button.ios.js";
import { createCheckpoint } from "./checkpoint.shared.js";
import { iosSkin } from "./checkpoint.styles.js";

/** A labelled rule after a turn with an optional Restore action. */
export const Checkpoint = createCheckpoint(iosSkin, { Button });
export type { CheckpointProps } from "./checkpoint.shared.js";
