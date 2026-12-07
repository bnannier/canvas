import { createGeneratedImage } from "./generated-image.shared.js";
import { webSkin } from "./generated-image.styles.js";

/** Shows a generated picture in a frame that holds its shape while loading or after failure. */
export const GeneratedImage = createGeneratedImage(webSkin);
export type { GeneratedImageProps } from "./generated-image.shared.js";
