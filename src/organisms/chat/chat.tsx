import { createMarkdown } from "./markdown.shared.js";
import { webSkin as markdownSkin } from "./markdown.styles.js";
import { Message } from "../../molecules/message/message.js";
import { MessageScroller } from "../message-scroller/message-scroller.js";
import { createChat, createChatScrollers } from "./chat.shared.js";
import { webSkin } from "./chat.styles.js";
import { Attachment, AttachmentGroup } from "../../molecules/attachment/attachment.js";
import { Button } from "../../atoms/button/button.js";
import { Textarea } from "../../atoms/textarea/textarea.js";
import { Radio, RadioGroup } from "../../atoms/radio/radio.js";
import { Checkbox } from "../../atoms/checkbox/checkbox.js";
import { FormSection } from "../../molecules/form/form.js";
import { Switch } from "../../atoms/switch/switch.js";
import { Card } from "../../molecules/card/card.js";

import { DataTable } from "../data-table/data-table.js";
import { Divider } from "../../atoms/divider/divider.js";

const { AssistantScroller, TerminalScroller } = createChatScrollers(Button);
const components = createChat(webSkin, { Attachment, AttachmentGroup, Button, Textarea, Message, MessageScroller, AssistantScroller, TerminalScroller, Radio, RadioGroup, Checkbox, FormSection, Switch, Card, DataTable, Divider });

/** A controlled conversation with an independently scrolling thread and anchored composer. */
export const Chat = components.Chat;
/** A bounded message scrollport that follows the tail while the reader remains at the bottom. */
export const ChatThread = components.ChatThread;
/** One authored conversation message with safe assistant markdown and delivery state. */
export const ChatMessage = components.ChatMessage;
/** A controlled multiline draft with send and stop, staged files, a tools row and an anchored footer. */
export const ChatComposer = components.ChatComposer;
export type { ChatProps, ChatQuote, ChatThreadProps, ChatMessageProps, ChatComposerProps, ChatMessageData, ChatAttachmentData, ChatQuestionData, ChatQuestionAnswerData } from "./chat.shared.js";

/** Safe document Markdown shared with Chat, including template sections, lists and tables. */
export const Markdown = createMarkdown(markdownSkin, { Checkbox, DataTable, Divider });
export type { MarkdownProps } from "./markdown.shared.js";
