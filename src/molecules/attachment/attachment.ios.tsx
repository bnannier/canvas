import { Button } from "../../atoms/button/button.ios.js";
import { Spinner } from "../../atoms/spinner/spinner.ios.js";
import { Progress } from "../../atoms/progress/progress.ios.js";
import { createAttachment, createAttachmentGroup } from "./attachment.shared.js";
import { iosSkin } from "./attachment.styles.js";

/** A file preview with optional upload state and independent actions. */
export const Attachment = createAttachment(iosSkin, { Button, Spinner, Progress });
/** A named collection of files in a scrolling or wrapping row. */
export const AttachmentGroup = createAttachmentGroup(iosSkin);
export type { AttachmentProps, AttachmentGroupProps, AttachmentAction } from "./attachment.shared.js";
