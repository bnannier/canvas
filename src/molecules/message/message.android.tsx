import { Button } from "../../atoms/button/button.android.js";
import { createMessage } from "./message.shared.js";
import { androidSkin } from "./message.styles.js";

/** One conversation turn on its sender's side, with a header, body, status and actions. */
export const Message = createMessage(androidSkin, { Button });
export { MessageGroup } from "./message.shared.js";
export type { MessageProps, MessageGroupProps } from "./message.shared.js";
