import { Button } from "../../atoms/button/button.ios.js";
import { Popover } from "../../atoms/popover/popover.ios.js";
import { Command } from "../command/command.ios.js";
import { Icon } from "../../atoms/icon/icon.ios.js";
import { createVoiceSelector } from "./voice-selector.shared.js";

/** Search text-to-speech voices and request samples from the app. */
export const VoiceSelector = createVoiceSelector({ Button, Popover, Command, Icon });
export type { VoiceSelectorProps, VoiceSelectorVoice } from "./voice-selector.shared.js";
