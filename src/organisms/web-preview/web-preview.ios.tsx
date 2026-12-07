import { Button } from "../../atoms/button/button.ios.js";
import { Input } from "../../atoms/input/input.ios.js";
import { Tooltip } from "../../atoms/tooltip/tooltip.ios.js";
import { Spinner } from "../../atoms/spinner/spinner.ios.js";
import { EmptyState } from "../../molecules/empty-state/empty-state.ios.js";
import { createWebPreview } from "./web-preview.shared.js";
import { iosSkin } from "./web-preview.styles.js";

/** A page preview with address history, a browser action and an optional console. */
export const WebPreview = createWebPreview(iosSkin, { Button, Input, Tooltip, Spinner, EmptyState });
export type { WebPreviewProps, WebPreviewAction, WebPreviewLog } from "./web-preview.shared.js";
