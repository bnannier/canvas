import { Button } from "../../atoms/button/button.ios.js";
import { Tooltip } from "../../atoms/tooltip/tooltip.ios.js";
import { createArtifact } from "./artifact.shared.js";
import { iosSkin } from "./artifact.styles.js";

/** A document panel with a fixed action header and an independently scrolling body. */
export const Artifact = createArtifact(iosSkin, Button, Tooltip);
export type { ArtifactProps, ArtifactAction } from "./artifact.shared.js";
