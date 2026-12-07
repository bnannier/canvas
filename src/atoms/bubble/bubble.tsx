import { createBubble } from "./bubble.shared.js";
import { webSkin } from "./bubble.styles.js";

/** A conversation bubble with optional reactions or a suggested reply action. */
export const Bubble = createBubble(webSkin);
export { BubbleGroup } from "./bubble.shared.js";
export type { BubbleGroupProps, BubbleProps } from "./bubble.shared.js";
