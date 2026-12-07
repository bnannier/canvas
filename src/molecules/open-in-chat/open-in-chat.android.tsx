import { Dropdown } from "../../atoms/dropdown/dropdown.android.js";
import { createOpenInChat } from "./open-in-chat.shared.js";

/** Open a prompt in another AI app, or copy it for later. */
export const OpenInChat = createOpenInChat(Dropdown);
export type { OpenInChatItem, OpenInChatProps } from "./open-in-chat.shared.js";
