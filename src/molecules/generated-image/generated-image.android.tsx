import { createGeneratedImage } from "./generated-image.shared.js";
import { androidSkin } from "./generated-image.styles.js";

/** Shows a generated picture in a frame that holds its shape while loading or after failure. */
export const GeneratedImage = createGeneratedImage(androidSkin);
export type { GeneratedImageProps } from "./generated-image.shared.js";
