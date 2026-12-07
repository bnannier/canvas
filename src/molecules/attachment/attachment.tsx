import { Button } from "../../atoms/button/button.js";
import { Spinner } from "../../atoms/spinner/spinner.js";
import { Progress } from "../../atoms/progress/progress.js";
import { createAttachment, createAttachmentGroup } from "./attachment.shared.js";
import { webSkin } from "./attachment.styles.js";

/** A file preview with optional upload state and independent actions. */
export const Attachment = createAttachment(webSkin, { Button, Spinner, Progress });
/** A named collection of files in a scrolling or wrapping row. */
export const AttachmentGroup = createAttachmentGroup(webSkin);
export type { AttachmentProps, AttachmentGroupProps, AttachmentAction } from "./attachment.shared.js";
