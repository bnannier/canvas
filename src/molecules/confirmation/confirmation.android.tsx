import { Button } from "../../atoms/button/button.android.js";
import { createConfirmation } from "./confirmation.shared.js";
import { androidSkin } from "./confirmation.styles.js";

/** Ask for approval inline before the app runs a tool call. */
export const Confirmation = createConfirmation(androidSkin, { Button });
export type { ConfirmationProps } from "./confirmation.shared.js";
