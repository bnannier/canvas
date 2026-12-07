import { Chip } from "../../atoms/chip/chip.ios.js";
import { Button } from "../../atoms/button/button.ios.js";
import { Popover } from "../../atoms/popover/popover.ios.js";
import { createInlineCitation } from "./inline-citation.shared.js";
import { iosSkin } from "./inline-citation.styles.js";

/** A source chip that previews a cited page and opens it in the browser. */
export const InlineCitation = createInlineCitation(iosSkin, { Chip, Button, Popover });
export type { InlineCitationProps } from "./inline-citation.shared.js";
