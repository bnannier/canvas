import { Button } from "../../atoms/button/button.android.js";
import { createMessageBranch } from "./message-branch.shared.js";
import { androidSkin } from "./message-branch.styles.js";

/** Several versions of one message with Previous, Next and an N of M count. */
export const MessageBranch = createMessageBranch(androidSkin, { Button });
export type { MessageBranchProps } from "./message-branch.shared.js";
