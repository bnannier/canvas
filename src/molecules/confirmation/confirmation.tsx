import { Button } from "../../atoms/button/button.js";
import { createConfirmation } from "./confirmation.shared.js";
import { webSkin } from "./confirmation.styles.js";

/** Ask for approval inline before the app runs a tool call. */
export const Confirmation = createConfirmation(webSkin, { Button });
export type { ConfirmationProps } from "./confirmation.shared.js";
