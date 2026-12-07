import { Button } from "../../atoms/button/button.android.js";
import { Spinner } from "../../atoms/spinner/spinner.android.js";
import { Progress } from "../../atoms/progress/progress.android.js";
import { createAttachment, createAttachmentGroup } from "./attachment.shared.js";
import { androidSkin } from "./attachment.styles.js";

/** A file preview with optional upload state and independent actions. */
export const Attachment = createAttachment(androidSkin, { Button, Spinner, Progress });
/** A named collection of files in a scrolling or wrapping row. */
export const AttachmentGroup = createAttachmentGroup(androidSkin);
export type { AttachmentProps, AttachmentGroupProps, AttachmentAction } from "./attachment.shared.js";
