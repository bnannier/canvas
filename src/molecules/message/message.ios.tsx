import { Button } from "../../atoms/button/button.ios.js";
import { createMessage } from "./message.shared.js";
import { iosSkin } from "./message.styles.js";

/** One conversation turn on its sender's side, with a header, body, status and actions. */
export const Message = createMessage(iosSkin, { Button });
export { MessageGroup } from "./message.shared.js";
export type { MessageProps, MessageGroupProps } from "./message.shared.js";
