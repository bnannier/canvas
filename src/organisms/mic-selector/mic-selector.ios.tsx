import { Progress } from "../../atoms/progress/progress.ios.js";
import { Button } from "../../atoms/button/button.ios.js";
import { Popover } from "../../atoms/popover/popover.ios.js";
import { Command } from "../command/command.ios.js";
import { Icon } from "../../atoms/icon/icon.ios.js";
import { createMicSelector } from "./mic-selector.shared.js";

/** Choose an audio input from the searchable list supplied by the app. */
export const MicSelector = createMicSelector({ Button, Popover, Command, Progress, Icon });
export type { MicSelectorProps, MicSelectorDevice } from "./mic-selector.shared.js";
