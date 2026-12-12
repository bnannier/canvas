import { createDragDrop } from "./drag-drop.shared.js";
import { iosSkin } from "./drag-drop.styles.js";
// The move controls are the Button atom, so this build takes the platform's own Button: a barrel
// import would resolve the web one in the docs three-up.
import { Button as PlatformButton } from "../../atoms/button/button.ios.js";

// iOS (HIG) DragDrop. Metro resolves this file on iOS; the docs import it for preview.
export const { DragDropProvider, DropZone, Draggable, DragHandle, ReorderControls } = createDragDrop(iosSkin, PlatformButton);
export type { DropEvent, DragDropProviderProps, DropZoneProps, DraggableProps, DragHandleProps, ReorderControlsProps } from "./drag-drop.shared.js";
