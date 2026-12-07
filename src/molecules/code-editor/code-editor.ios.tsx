import { Button } from "../../atoms/button/button.ios.js";
import { createCodeEditor } from "./code-editor.shared.js";
import { iosSkin } from "./code-editor.styles.js";
/** Edit a snippet with syntax colours, line numbers and keyboard indentation. */
export const CodeEditor = createCodeEditor(iosSkin, { Button });
export type { CodeEditorProps } from "./code-editor.shared.js";
