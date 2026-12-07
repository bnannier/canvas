import { Button } from "../../atoms/button/button.android.js";
import { Input } from "../../atoms/input/input.android.js";
import { Tooltip } from "../../atoms/tooltip/tooltip.android.js";
import { Spinner } from "../../atoms/spinner/spinner.android.js";
import { EmptyState } from "../../molecules/empty-state/empty-state.android.js";
import { createWebPreview } from "./web-preview.shared.js";
import { androidSkin } from "./web-preview.styles.js";

/** A page preview with address history, a browser action and an optional console. */
export const WebPreview = createWebPreview(androidSkin, { Button, Input, Tooltip, Spinner, EmptyState });
export type { WebPreviewProps, WebPreviewAction, WebPreviewLog } from "./web-preview.shared.js";
