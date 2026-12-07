import { Button } from "../../atoms/button/button.js";
import { Input } from "../../atoms/input/input.js";
import { Tooltip } from "../../atoms/tooltip/tooltip.js";
import { Spinner } from "../../atoms/spinner/spinner.js";
import { EmptyState } from "../../molecules/empty-state/empty-state.js";
import { createWebPreview } from "./web-preview.shared.js";
import { webSkin } from "./web-preview.styles.js";

/** A page preview with address history, a browser action and an optional console. */
export const WebPreview = createWebPreview(webSkin, { Button, Input, Tooltip, Spinner, EmptyState });
export type { WebPreviewProps, WebPreviewAction, WebPreviewLog } from "./web-preview.shared.js";
