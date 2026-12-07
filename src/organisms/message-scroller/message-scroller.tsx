import { createMessageScroller } from "./message-scroller.shared.js";
import { webSkin } from "./message-scroller.styles.js";
import { Button } from "../../atoms/button/button.js";

/** A scrolling conversation with anchored turns and optional tail following. */
export const MessageScroller = createMessageScroller(webSkin, { Button });
/** A stable row of the transcript. */
export { MessageScrollerItem } from "./message-scroller.shared.js";
export type { MessageScrollerProps, MessageScrollerItemProps, MessageScrollerHandle, MessageScrollerScrollOptions, MessageScrollerScrollable, MessageScrollerVisibility } from "./message-scroller.shared.js";
