import { createGeneratedImage } from "./generated-image.shared.js";
import { iosSkin } from "./generated-image.styles.js";

/** Shows a generated picture in a frame that holds its shape while loading or after failure. */
export const GeneratedImage = createGeneratedImage(iosSkin);
export type { GeneratedImageProps } from "./generated-image.shared.js";
