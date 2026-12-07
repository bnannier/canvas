import { Button } from "../../atoms/button/button.ios.js";
import { createConfirmation } from "./confirmation.shared.js";
import { iosSkin } from "./confirmation.styles.js";

/** Ask for approval inline before the app runs a tool call. */
export const Confirmation = createConfirmation(iosSkin, { Button });
export type { ConfirmationProps } from "./confirmation.shared.js";
