import { createBubble } from "./bubble.shared.js";
import { androidSkin } from "./bubble.styles.js";

/** A conversation bubble with optional reactions or a suggested reply action. */
export const Bubble = createBubble(androidSkin);
export { BubbleGroup } from "./bubble.shared.js";
export type { BubbleGroupProps, BubbleProps } from "./bubble.shared.js";
