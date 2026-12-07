import { Button } from "../../atoms/button/button.js";
import { createCodeEditor } from "./code-editor.shared.js";
import { webSkin } from "./code-editor.styles.js";
/** Edit a snippet with syntax colours, line numbers and keyboard indentation. */
export const CodeEditor = createCodeEditor(webSkin, { Button });
export type { CodeEditorProps } from "./code-editor.shared.js";
