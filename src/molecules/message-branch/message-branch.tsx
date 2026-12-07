import { Button } from "../../atoms/button/button.js";
import { createMessageBranch } from "./message-branch.shared.js";
import { webSkin } from "./message-branch.styles.js";

/** Several versions of one message with Previous, Next and an N of M count. */
export const MessageBranch = createMessageBranch(webSkin, { Button });
export type { MessageBranchProps } from "./message-branch.shared.js";
