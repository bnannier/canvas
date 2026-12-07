import { Button } from "../../atoms/button/button.ios.js";
import { createMessageBranch } from "./message-branch.shared.js";
import { iosSkin } from "./message-branch.styles.js";

/** Several versions of one message with Previous, Next and an N of M count. */
export const MessageBranch = createMessageBranch(iosSkin, { Button });
export type { MessageBranchProps } from "./message-branch.shared.js";
