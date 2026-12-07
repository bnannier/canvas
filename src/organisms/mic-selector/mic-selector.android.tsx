import { Progress } from "../../atoms/progress/progress.android.js";
import { Button } from "../../atoms/button/button.android.js";
import { Popover } from "../../atoms/popover/popover.android.js";
import { Command } from "../command/command.android.js";
import { Icon } from "../../atoms/icon/icon.android.js";
import { createMicSelector } from "./mic-selector.shared.js";

/** Choose an audio input from the searchable list supplied by the app. */
export const MicSelector = createMicSelector({ Button, Popover, Command, Progress, Icon });
export type { MicSelectorProps, MicSelectorDevice } from "./mic-selector.shared.js";
