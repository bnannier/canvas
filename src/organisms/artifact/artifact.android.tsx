import { Button } from "../../atoms/button/button.android.js";
import { Tooltip } from "../../atoms/tooltip/tooltip.android.js";
import { createArtifact } from "./artifact.shared.js";
import { androidSkin } from "./artifact.styles.js";

/** A document panel with a fixed action header and an independently scrolling body. */
export const Artifact = createArtifact(androidSkin, Button, Tooltip);
export type { ArtifactProps, ArtifactAction } from "./artifact.shared.js";
