import { createInlineCitation } from "./inline-citation.shared.js";
import { webSkin } from "./inline-citation.styles.js";

/** A source chip that previews a cited page and opens it in the browser. */
export const InlineCitation = createInlineCitation(webSkin);
export type { InlineCitationProps } from "./inline-citation.shared.js";
