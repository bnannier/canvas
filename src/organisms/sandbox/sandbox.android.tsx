import { Tabs } from "../tabs/tabs.android.js";
import { Button } from "../../atoms/button/button.android.js";
import { CodeEditor } from "../../molecules/code-editor/code-editor.android.js";
import { WebPreview } from "../web-preview/web-preview.android.js";
import { createSandbox } from "./sandbox.shared.js";
import { androidSkin } from "./sandbox.styles.js";

/** An editable HTML, CSS and JavaScript playground with a page preview and console. */
export const Sandbox = createSandbox(androidSkin, { Tabs, Button, CodeEditor, WebPreview });
export type { SandboxProps } from "./sandbox.shared.js";
export type { SandboxFile } from "./sandbox.logic.js";
