import { Button } from "../../atoms/button/button.android.js";
import { createCheckpoint } from "./checkpoint.shared.js";
import { androidSkin } from "./checkpoint.styles.js";

/** A labelled rule after a turn with an optional Restore action. */
export const Checkpoint = createCheckpoint(androidSkin, { Button });
export type { CheckpointProps } from "./checkpoint.shared.js";
