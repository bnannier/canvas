import { Chip } from "../../atoms/chip/chip.android.js";
import { Button } from "../../atoms/button/button.android.js";
import { Popover } from "../../atoms/popover/popover.android.js";
import { createInlineCitation } from "./inline-citation.shared.js";
import { androidSkin } from "./inline-citation.styles.js";

/** A source chip that previews a cited page and opens it in the browser. */
export const InlineCitation = createInlineCitation(androidSkin, { Chip, Button, Popover });
export type { InlineCitationProps } from "./inline-citation.shared.js";
