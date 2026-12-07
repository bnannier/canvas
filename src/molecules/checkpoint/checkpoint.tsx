import { Button } from "../../atoms/button/button.js";
import { createCheckpoint } from "./checkpoint.shared.js";
import { webSkin } from "./checkpoint.styles.js";

/** A labelled rule after a turn with an optional Restore action. */
export const Checkpoint = createCheckpoint(webSkin, { Button });
export type { CheckpointProps } from "./checkpoint.shared.js";
