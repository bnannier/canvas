import { Button } from "../../atoms/button/button.ios.js";
import { createCommit } from "./commit.shared.js";
import { iosSkin } from "./commit.styles.js";

/** A commit summary with a disclosure for changed files and an optional hash copy button. */
export const Commit = createCommit(iosSkin, { Button });
export type { CommitProps, CommitFile, CommitAction } from "./commit.shared.js";
