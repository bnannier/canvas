import { Button } from "../../atoms/button/button.js";
import { createCommit } from "./commit.shared.js";
import { webSkin } from "./commit.styles.js";

/** A commit summary with a disclosure for changed files and an optional hash copy button. */
export const Commit = createCommit(webSkin, { Button });
export type { CommitProps, CommitFile, CommitAction } from "./commit.shared.js";
