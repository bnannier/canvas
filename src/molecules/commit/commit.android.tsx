import { Button } from "../../atoms/button/button.android.js";
import { createCommit } from "./commit.shared.js";
import { androidSkin } from "./commit.styles.js";

/** A commit summary with a disclosure for changed files and an optional hash copy button. */
export const Commit = createCommit(androidSkin, { Button });
export type { CommitProps, CommitFile, CommitAction } from "./commit.shared.js";
