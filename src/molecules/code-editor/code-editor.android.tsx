import { Button } from "../../atoms/button/button.android.js";
import { createCodeEditor } from "./code-editor.shared.js";
import { androidSkin } from "./code-editor.styles.js";
/** Edit a snippet with syntax colours, line numbers and keyboard indentation. */
export const CodeEditor = createCodeEditor(androidSkin, { Button });
export type { CodeEditorProps } from "./code-editor.shared.js";
