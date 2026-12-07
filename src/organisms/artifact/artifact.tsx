import { Button } from "../../atoms/button/button.js";
import { Tooltip } from "../../atoms/tooltip/tooltip.js";
import { createArtifact } from "./artifact.shared.js";
import { webSkin } from "./artifact.styles.js";

/** A document panel with a fixed action header and an independently scrolling body. */
export const Artifact = createArtifact(webSkin, Button, Tooltip);
export type { ArtifactProps, ArtifactAction } from "./artifact.shared.js";
