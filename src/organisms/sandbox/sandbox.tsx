import { Tabs } from "../tabs/tabs.js";
import { Button } from "../../atoms/button/button.js";
import { CodeEditor } from "../../molecules/code-editor/code-editor.js";
import { WebPreview } from "../web-preview/web-preview.js";
import { createSandbox } from "./sandbox.shared.js";
import { webSkin } from "./sandbox.styles.js";

/** An editable HTML, CSS and JavaScript playground with a page preview and console. */
export const Sandbox = createSandbox(webSkin, { Tabs, Button, CodeEditor, WebPreview });
export type { SandboxProps } from "./sandbox.shared.js";
export type { SandboxFile } from "./sandbox.logic.js";
