import { Tabs } from "../tabs/tabs.ios.js";
import { Button } from "../../atoms/button/button.ios.js";
import { CodeEditor } from "../../molecules/code-editor/code-editor.ios.js";
import { WebPreview } from "../web-preview/web-preview.ios.js";
import { createSandbox } from "./sandbox.shared.js";
import { iosSkin } from "./sandbox.styles.js";

/** An editable HTML, CSS and JavaScript playground with a page preview and console. */
export const Sandbox = createSandbox(iosSkin, { Tabs, Button, CodeEditor, WebPreview });
export type { SandboxProps } from "./sandbox.shared.js";
export type { SandboxFile } from "./sandbox.logic.js";
