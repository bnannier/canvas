import { createContext, useContext, useEffect, useMemo, useRef, useState, type ComponentType, type ReactNode, type RefAttributes, type RefObject } from "react";
import { Animated, Easing, type TextInput as RNTextInput } from "react-native";
import { View, Text, Pressable, GlassSurface, useTheme, useFillStyle, useControllableState, FOCUS_RESET, LoopView, createLoopChannel, useReducedMotion, useContainerWidth, type LayoutStyle } from "../../style/index.js";
import { AnatomyPart, AnatomyScope, useAnatomyPart, type AnatomyTarget } from "../../style/anatomy.js";
import { usePinnedFocus } from "../../style/interaction-override.js";
import { focusInto } from "../../style/accessibility-focus.js";
import { LIST_ITEM } from "../../style/list-semantics.js";
import { ChatAttachmentAppearance } from "../../molecules/attachment/attachment.shared.js";
import { Attachment as WebAttachment, AttachmentGroup as WebAttachmentGroup, type AttachmentProps, type AttachmentGroupProps } from "../../molecules/attachment/attachment.js";
import { LayoutAxisProvider, ROW_AXIS } from "../../style/sizing.js";
import { usePointerCoarse } from "../../style/pointer.js";
import { useIsomorphicLayoutEffect } from "../../style/use-isomorphic-layout-effect.js";
import { Button as WebButton, type ButtonProps } from "../../atoms/button/button.js";
import { Textarea as WebTextarea, type TextareaProps } from "../../atoms/textarea/textarea.js";
import { Radio as WebRadio, RadioGroup as WebRadioGroup, type RadioProps, type RadioGroupProps } from "../../atoms/radio/radio.js";
import { Checkbox as WebCheckbox, type CheckboxProps } from "../../atoms/checkbox/checkbox.js";
import { FormSection as WebFormSection, type FormSectionProps } from "../../molecules/form/form.js";
import { Switch as WebSwitch, type SwitchProps } from "../../atoms/switch/switch.js";
import { Card as WebCard, type CardProps } from "../../molecules/card/card.js";
import { Icon } from "../../atoms/icon/icon.js";
import { chatEnteringRows, chatHasBody, chatComposerControl, chatSubmitsOnEnter, chatThreadRows } from "./chat.logic.js";
import { createMarkdown, type MarkdownParts } from "./markdown.shared.js";
import { webSkin as markdownSkin } from "./markdown.styles.js";
import { Message as WebMessage } from "../../molecules/message/message.js";
import { TypingLine } from "../../molecules/message/typing-line.js";
import { createBubble } from "../../atoms/bubble/bubble.shared.js";
import { Trace, TraceLine } from "../../molecules/trace/trace.js";
import { MessageScroller as WebScroller } from "../message-scroller/message-scroller.js";
import { createMessageScroller, MessageScrollerItem } from "../message-scroller/message-scroller.shared.js";
import { supportsNativeDriver } from "../../style/motion.js";
import { CHAT_CARET, CHAT_RISE } from "./chat.motion.js";
import * as s from "./chat.styles.js";

/** Application-owned file metadata. Picking, uploading, and opening files belong to the app. */
export interface ChatAttachmentData {
  id: string;
  name: string;
  uploading?: boolean;
  error?: boolean;
  notice?: string;
}

/** One application-owned question, single-choice unless multiple is set. Reserve the option id `__custom` for freeform answers. */
export interface ChatQuestionData {
  id: string;
  title: string;
  /** Allow any nonempty set of choices, including a custom answer alongside other options. */
  multiple?: boolean;
  options: readonly { id: string; label: string; description?: string }[];
}

/** A controlled answer. `__custom` requires nonempty customText, limited to 1000 characters. */
export interface ChatQuestionAnswerData {
  questionId: string;
  optionId?: string;
  /** Multi-select answers use optionIds instead of optionId. */
  optionIds?: string[];
  /** Human-selected multi-answer mode for a question originally supplied as single-choice. */
  multiple?: boolean;
  customText?: string;
}

/** A snapshot of a passage. Stable message identity survives later source edits. */
export interface ChatQuote {
  messageId: string | number;
  text: string;
}

interface MessageActionCallbacks {
  /** Resolve a proposed replacement for this message. The host saves the decision. */
  onReviewEdit?: (messageId: string | number, editId: string, decision: "accept" | "dismiss") => void;
  /** The app owns action handling, persistence, and removing resolved actions. */
  onAction?: (messageId: string | number, actionId: string) => void;
}

interface QuestionCallbacks {
  /** Update the message's controlled questionAnswers; the app owns saving the draft. */
  onQuestionAnswerChange?: (messageId: string | number, answers: ChatQuestionAnswerData[]) => void;
  /** Submit the final complete answer set; the app owns transport and setting questionsSubmitted. */
  onSubmitQuestionAnswers?: (messageId: string | number, answers: ChatQuestionAnswerData[]) => void;
  /** Save the zero-based current question index; omit questionIndex for local navigation state. */
  onQuestionIndexChange?: (messageId: string | number, index: number) => void;
  /** Disable question forms while other application work is in progress. */
  disabled?: boolean;
  pending?: boolean;
}

/** Application-owned message data. Update content under the same id while streaming. */
export interface ChatMessageData {
  id: string | number;
  role: "user" | "assistant" | "system";
  /** The message's text. Pass "" on a row that carries only `body`. */
  content: string;
  /**
   * Content the app renders for this row: one kit part such as a `Trace`, a `CodeBlock` or an
   * `Attachment`. It sits in the row's column directly under `content`, outside the bubble, and
   * spans the column. A row may carry `body` alone. Order inside a turn is the order of rows, so
   * text, a tool call, more text and the sources are four messages with the same `role`. Chat
   * adds no role, label or state to it: the part names itself and shows its own status. On an
   * `activity` row it sits in the expanded panel under the markdown.
   */
  body?: ReactNode;
  /** Quoted context saved with this turn. */
  quote?: ChatQuote;
  /** Preview a replacement for this passage. A changed original cannot be accepted. */
  proposedEdit?: { id: string; original: string; replacement: string };
  author?: string;
  provider?: string;
  /** Application-supplied provider mark; give the image/icon an accessible provider name. */
  providerIcon?: ReactNode;
  attachments?: readonly ChatAttachmentData[];
  /** Application-owned choices beneath the message; omit once the choice is resolved. */
  actions?: readonly { id: string; label: string; primary?: boolean }[];
  /** Content is still arriving. The Responding line stays busy and text replies outside terminal mode show a caret until a body is supplied. */
  streaming?: boolean;
  /** Optional structured question form beneath assistant content. */
  questions?: readonly ChatQuestionData[];
  /** Controlled answers, one entry per question. */
  questionAnswers?: readonly ChatQuestionAnswerData[];
  /** Controlled zero-based position within questions; the counter always uses the actual question count. */
  questionIndex?: number;
  /** Saved answers are shown read-only with an Answers sent receipt. */
  questionsSubmitted?: boolean;
  /** Show every original question and option read-only for an earlier or inactive batch. */
  questionsDisabled?: boolean;
  /** Marks a failed reply with an explicit error label as well as error ink. */
  error?: boolean;
  /** Persisted delivery, fallback, or other supplementary information. */
  notice?: string;
  /**
   * Work the assistant did rather than said (a command, a tool call, a process log): one muted
   * line, `author` then `notice`, that expands to its markdown `content`, the way a desktop
   * assistant folds its tool use between replies.
   */
  activity?: boolean;
}

export interface ChatMessageProps extends QuestionCallbacks, MessageActionCallbacks {
  message: ChatMessageData;
  onOpenAttachment?: (attachment: ChatAttachmentData) => void;
  /** Render assistant markdown punctuation literally. User messages are always plain text. */
  plain?: boolean;
  /** Flat, compact monospace terminal transcript. */
  terminal?: boolean;
  /**
   * Lay the conversation out like a desktop assistant's window (the Claude desktop window,
   * reference claude-desktop-chat): one centered reading column, plain 15 / 21 replies, a
   * neutral user bubble, a wider rhythm between turns, and a raised 44 px composer with a
   * quiet send control and the `meta` line. Without it, Chat draws the v4 hand-off's look.
   */
  assistant?: boolean;
  testID?: string;
}

export interface ChatThreadProps extends QuestionCallbacks, MessageActionCallbacks {
  messages: readonly ChatMessageData[];
  onOpenAttachment?: (attachment: ChatAttachmentData) => void;
  /** A reply is being prepared; no artificial message is added to the data. */
  pending?: boolean;
  pendingLabel?: string;
  /** Application-supplied provider mark for a reply that has not started streaming. */
  pendingIcon?: ReactNode;
  label?: string;
  emptyState?: ReactNode;
  /** Project context and starter prompts for an empty thread. A custom emptyState takes precedence. */
  welcome?: { title: string; recap: string; nextStep: string; prompts: readonly string[] };
  onSelectPrompt?: (prompt: string) => void;
  plain?: boolean;
  /** Flat, compact monospace terminal transcript. */
  terminal?: boolean;
  /** Draw no frame: the conversation sits on its host's fill, as a desktop assistant's window does. */
  flush?: boolean;
  /**
   * Lay the conversation out like a desktop assistant's window (the Claude desktop window,
   * reference claude-desktop-chat): one centered reading column, plain 15 / 21 replies, a
   * neutral user bubble, a wider rhythm between turns, and a raised 44 px composer with a
   * quiet send control and the `meta` line. Without it, Chat draws the v4 hand-off's look.
   */
  assistant?: boolean;
  testID?: string;
  /** Parent composition only. Supply a bounded height, or a bounded flex parent. */
  style?: LayoutStyle;
}

export interface ChatComposerProps {
  /** Bare terminal prompt; hardware Enter sends and Shift+Enter inserts a newline. */
  terminal?: boolean;
  /** Focus the message input on mount. */
  autoFocus?: boolean;
  value: string;
  onChangeText: (value: string) => void;
  /** Receives the trimmed draft. The app owns clearing the draft and starting transport. */
  onSend: (value: string, quote?: ChatQuote) => void;
  /** Controlled quoted context, kept separately from the editable draft. */
  quote?: ChatQuote;
  onRemoveQuote?: () => void;
  placeholder?: string;
  composerLabel?: string;
  sendLabel?: string;
  /** Accessible name for the stop control. Defaults to "Stop response". */
  stopLabel?: string;
  /** A response is streaming. Sending is blocked while edits and file staging remain available. */
  streaming?: boolean;
  /** Cancel the current response. Replaces Send while pending or streaming. */
  onStop?: () => void;
  /** Compact controls beside the attach action, or under a terminal prompt. */
  tools?: ReactNode;
  /** Send on unmodified Enter with a fine pointer and hardware keyboard. Shift+Enter adds a line. */
  sendsOnEnter?: boolean;
  /** Block only sending, keeping the draft, attachments, and message choices interactive. */
  sendDisabled?: boolean;
  /** Optional application input limit; enforced by the native text field. */
  maxLength?: number;
  /** Prevent sending while a reply is pending; the draft remains editable. */
  pending?: boolean;
  disabled?: boolean;
  /** Show an attachment control; the app owns its file picker and upload service. */
  onAttach?: () => void;
  attachments?: readonly ChatAttachmentData[];
  onRemoveAttachment?: (id: string) => void;
  /** File selection or upload is in progress; prevents attaching or sending again. */
  attaching?: boolean;
  /** Anchored actions or help below the composer, outside the scrolling thread. */
  footer?: ReactNode;
  /** With `assistant`, a short muted line at the composer's end below it, naming the model or mode that will answer. */
  meta?: string;
  /**
   * Lay the conversation out like a desktop assistant's window (the Claude desktop window,
   * reference claude-desktop-chat): one centered reading column, plain 15 / 21 replies, a
   * neutral user bubble, a wider rhythm between turns, and a raised 44 px composer with a
   * quiet send control and the `meta` line. Without it, Chat draws the v4 hand-off's look.
   */
  assistant?: boolean;
  testID?: string;
}

export interface ChatProps extends ChatThreadProps, ChatComposerProps {}

// The anatomy parts a docs AnatomyProvider numbers (src/style/anatomy.tsx): Chat takes
// their handlers and hands them down this context, below its AnatomyScope, to the thread,
// message and composer that draw them. Standalone pieces see none.
interface ChatAnatomy {
  assistant?: AnatomyTarget;
  user?: AnatomyTarget;
  avatar?: AnatomyTarget;
  composer?: AnatomyTarget;
}
const ChatAnatomyContext = createContext<ChatAnatomy | undefined>(undefined);

/** The anatomy handlers one message takes, the first of its part in the thread. */
interface MessageAnatomy {
  body?: AnatomyTarget;
  avatar?: AnatomyTarget;
}

interface ChatParts extends MarkdownParts {
  Attachment: ComponentType<AttachmentProps>;
  AttachmentGroup: ComponentType<AttachmentGroupProps>;
  Button: ComponentType<ButtonProps>;
  Textarea: ComponentType<TextareaProps & RefAttributes<RNTextInput>>;
  Message: typeof WebMessage;
  MessageScroller: typeof WebScroller;
  AssistantScroller: typeof WebScroller;
  TerminalScroller: typeof WebScroller;
  Radio: ComponentType<RadioProps>;
  RadioGroup: ComponentType<RadioGroupProps>;
  Checkbox: ComponentType<CheckboxProps>;
  FormSection: ComponentType<FormSectionProps>;
  Switch: ComponentType<SwitchProps>;
  Card: ComponentType<CardProps>;
}

function bodyNode(body: ReactNode) {
  return typeof body === "string" || typeof body === "number" ? <Text>{body}</Text> : body;
}

const caretBlink = createLoopChannel({ period: CHAT_CARET.period });
const caretTrack = { ...CHAT_CARET, channel: caretBlink };
let blinkingCarets = 0;

function Caret({ lineHeight }: { lineHeight: number }) {
  const reduced = useReducedMotion();
  const { tokens } = useTheme();
  useEffect(() => {
    if (reduced) return;
    if (++blinkingCarets === 1) caretBlink.play();
    return () => { if (--blinkingCarets === 0) caretBlink.stop(); };
  }, [reduced]);
  return <View testID="chat-caret" aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={s.caretLine(lineHeight)}>
    {reduced ? <View style={s.caret(tokens)} /> : <LoopView style={s.caret(tokens)} opacity={caretTrack} />}
  </View>;
}

function RowEntrance({ enter, children }: { enter: boolean; children: ReactNode }) {
  const reduced = useReducedMotion();
  const [progress] = useState(() => enter && !reduced ? new Animated.Value(0) : null);
  useIsomorphicLayoutEffect(() => {
    if (!progress) return;
    if (reduced) { progress.setValue(1); return; }
    const animation = Animated.timing(progress, { toValue: 1, duration: CHAT_RISE.duration, easing: Easing.bezier(...CHAT_RISE.curve), useNativeDriver: supportsNativeDriver });
    animation.start();
    return () => animation.stop();
  }, [progress, reduced]);
  if (!progress) return <View>{children}</View>;
  return <Animated.View testID="chat-entering-row" style={reduced ? undefined : { opacity: progress, transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [CHAT_RISE.travel, 0] }) }] }}>{children}</Animated.View>;
}

/** Both layout-specific scrollports share their geometry across platforms, with the platform button injected. */
export function createChatScrollers(Button = WebButton) {
  return {
    AssistantScroller: createMessageScroller(s.assistantScrollerSkin, { Button }),
    TerminalScroller: createMessageScroller(s.terminalScrollerSkin, { Button }),
  };
}

export function createChat(skin: s.ChatSkin, parts: Partial<ChatParts> = {}) {
  const Textarea = parts.Textarea ?? WebTextarea;
  const { Attachment = WebAttachment, AttachmentGroup = WebAttachmentGroup, Button = WebButton, Message = WebMessage, MessageScroller = WebScroller, AssistantScroller = createMessageScroller(s.assistantScrollerSkin), TerminalScroller = createMessageScroller(s.terminalScrollerSkin), Radio = WebRadio, RadioGroup = WebRadioGroup, Checkbox = WebCheckbox, FormSection = WebFormSection, Switch = WebSwitch, Card = WebCard, DataTable, Divider } = parts;
  const Markdown = createMarkdown(markdownSkin, { Checkbox, DataTable, Divider }, false);
  // An `assistant` reply reads at that layout's body size (15 / 21), not the document's 14,
  // with list items on the line rhythm and paragraphs 12 apart.
  const AssistantMarkdown = createMarkdown({ ...markdownSkin, body: (tokens) => skin.assistantBody(tokens), spacing: s.REPLY_SPACING }, { Checkbox, DataTable, Divider }, false);

  const ThreadBubble = createBubble(s.threadBubbleSkin);
  const DeskBubble = createBubble({ ...s.threadBubbleSkin, box: skin.assistantMessage, body: skin.assistantBody, tint: tokens => tokens.muted });

  function Questions({ message, disabled, pending, terminal, assistant, onQuestionAnswerChange, onSubmitQuestionAnswers, onQuestionIndexChange }: ChatMessageProps) {
    const stack = assistant ? s.assistantQuestionStack : s.questionStack;
    const { tokens } = useTheme();
    const [position, setPosition] = useControllableState(message.questionIndex, 0, (next) => onQuestionIndexChange?.(message.id, next));
    const questions = message.questions ?? [];
    const index = Math.max(0, Math.min(questions.length - 1, Number.isFinite(position) ? Math.trunc(position) : 0));
    const question = questions[index];
    // Guard activations until controlled navigation catches up, and guard the final
    // batch while the application records submission. Answers remain app-owned.
    const submitted = useRef(false);
    const advancing = useRef<number | null>(null);
    const progress = useRef<View>(null);
    const previousIndex = useRef(index);
    useEffect(() => {
      advancing.current = null;
      if (previousIndex.current !== index) focusInto(progress.current);
      previousIndex.current = index;
    }, [index]);
    const answers = message.questionAnswers ?? [];
    const busy = !!(disabled || pending || message.streaming);
    const wasBusy = useRef(busy);
    useEffect(() => {
      if (wasBusy.current && !busy && !message.questionsSubmitted) {
        submitted.current = false;
        advancing.current = null;
      }
      wasBusy.current = busy;
    }, [busy, message.questionsSubmitted]);
    const locked = busy || !!(message.questionsDisabled || message.questionsSubmitted);
    const editable = !locked && !!onQuestionAnswerChange && !!onSubmitQuestionAnswers;
    const multipleFor = (item: ChatQuestionData, answer?: ChatQuestionAnswerData) => item.multiple || answer?.multiple === true;
    const valid = (item: ChatQuestionData, answer?: ChatQuestionAnswerData) => {
      const multiple = multipleFor(item, answer);
      const selected = multiple ? answer?.optionIds ?? [] : answer?.optionId ? [answer.optionId] : [];
      return selected.length > 0 && new Set(selected).size === selected.length
        && (answer?.multiple === undefined || answer.multiple === true)
        && (multiple ? answer?.optionId === undefined : answer?.optionIds === undefined)
        && selected.every((id) => id === "__custom"
          ? !!answer?.customText?.trim() && answer.customText.length <= 1000
          : item.options.some((option) => option.id !== "__custom" && option.id === id));
    };
    const normalized = (item: ChatQuestionData, answer: ChatQuestionAnswerData): ChatQuestionAnswerData => {
      const multiple = multipleFor(item, answer);
      const selected = multiple ? { optionIds: [...answer.optionIds!], ...(answer.multiple === true ? { multiple: true } : {}) } : { optionId: answer.optionId };
      const custom = multiple ? answer.optionIds!.includes("__custom") : answer.optionId === "__custom";
      return { questionId: item.id, ...selected, ...(custom ? { customText: answer.customText!.trim() } : {}) };
    };
    const replacing = (answer: ChatQuestionAnswerData | undefined, questionId = answer?.questionId) => questions.flatMap((item) => {
      const next = item.id === questionId ? answer : answers.find((entry) => entry.questionId === item.id);
      return next ? [next] : [];
    });
    const change = (answer: ChatQuestionAnswerData | undefined, questionId = answer?.questionId) => {
      if (!editable || submitted.current || advancing.current === index) return;
      onQuestionAnswerChange?.(message.id, replacing(answer, questionId));
    };
    const advance = (answer: ChatQuestionAnswerData) => {
      if (!editable || submitted.current || advancing.current === index || !valid(question, answer)) return;
      advancing.current = index;
      const nextAnswers = replacing(normalized(question, answer));
      onQuestionAnswerChange?.(message.id, nextAnswers);
      if (index < questions.length - 1) { setPosition(index + 1); return; }
      const unresolved = questions.findIndex((item) => !valid(item, nextAnswers.find((entry) => entry.questionId === item.id)));
      if (unresolved >= 0) { setPosition(unresolved); return; }
      submitted.current = true;
      onSubmitQuestionAnswers?.(message.id, questions.map((item) => normalized(item, nextAnswers.find((entry) => entry.questionId === item.id)!)));
    };
    if (message.questionsSubmitted) return <View style={s.questions}>
      {questions.map((item) => {
        const answer = answers.find((entry) => entry.questionId === item.id);
        const selected = multipleFor(item, answer) ? answer?.optionIds ?? [] : answer?.optionId ? [answer.optionId] : [];
        return <View key={item.id} style={stack}>
          <Text style={skin.label(tokens)}>{item.title}</Text>
          {!item.multiple && answer?.multiple ? <Text style={skin.muted(tokens)}>Multiple answers selected by you</Text> : null}
          {selected.map((id) => <Text key={id} selectable style={assistant ? skin.assistantBody(tokens) : skin.body(tokens)}>{id === "__custom" ? answer?.customText : item.options.find((option) => option.id === id)?.label ?? "No answer"}</Text>)}
        </View>;
      })}
      <Text accessibilityLiveRegion="polite" style={skin.muted(tokens)}>Answers sent</Text>
    </View>;
    const renderModeSwitch = (question: ChatQuestionData) => {
      const answer = answers.find((entry) => entry.questionId === question.id);
      const multiple = multipleFor(question, answer);
      const selected = multiple ? answer?.optionIds ?? [] : answer?.optionId ? [answer.optionId] : [];
      const custom = selected.includes("__custom");
      return <Switch small accessibilityLabel="Select multiple" checked={!!multiple} disabled={!editable} onChange={(next) => {
        if (next) change({ questionId: question.id, multiple: true, optionIds: [...selected], ...(custom ? { customText: answer?.customText ?? "" } : {}) });
        else {
          const first = selected[0];
          change(first ? { questionId: question.id, optionId: first, ...(first === "__custom" ? { customText: answer?.customText ?? "" } : {}) } : undefined, question.id);
        }
      }}>Select multiple</Switch>;
    };
    const renderQuestion = (question: ChatQuestionData) => {
      const answer = answers.find((entry) => entry.questionId === question.id);
      const multiple = multipleFor(question, answer);
      const override = !question.multiple && answer?.multiple === true ? { multiple: true } : {};
      const selected = multiple ? answer?.optionIds ?? [] : answer?.optionId ? [answer.optionId] : [];
      const custom = selected.includes("__custom");
      const selectMany = (id: string, checked: boolean) => {
        const optionIds = checked ? [...new Set([...selected, id])] : selected.filter((value) => value !== id);
        change({ questionId: question.id, ...override, optionIds, ...(optionIds.includes("__custom") ? { customText: answer?.customText ?? "" } : {}) });
      };
      return <View key={question.id} style={stack}>
        {multiple ? <FormSection title={question.title} description="Select all that apply">
          {question.options.filter((option) => option.id !== "__custom").map((option) => <Checkbox selection accessibilityLabel={option.label} key={option.id} checked={selected.includes(option.id)} disabled={!editable} description={option.description} onChange={(checked) => selectMany(option.id, checked)}>{option.label}</Checkbox>)}
          <Checkbox selection accessibilityLabel="Write my own answer" checked={custom} disabled={!editable} onChange={(checked) => selectMany("__custom", checked)}>Write my own answer</Checkbox>
        </FormSection> : <RadioGroup label={question.title} value={answer?.optionId ?? ""} disabled={!editable} onChange={(value) => {
          const next = { questionId: question.id, optionId: String(value), ...(value === "__custom" ? { customText: answer?.customText ?? "" } : {}) };
          if (value !== "__custom" && index < questions.length - 1) advance(next);
          else change(next);
        }}>
          {question.options.filter((option) => option.id !== "__custom").map((option) => <Radio key={option.id} value={option.id} description={option.description}>{option.label}</Radio>)}
          <Radio value="__custom">Write my own answer</Radio>
        </RadioGroup>}
        {custom ? <Textarea dense label={`Your answer: ${question.title}`} value={answer?.customText ?? ""} maxLength={1000} rows={3} readOnly={!editable} onChangeText={(customText) => change({ questionId: question.id, ...(multiple ? { ...override, optionIds: selected } : { optionId: "__custom" }), customText: customText.slice(0, 1000) })} /> : null}
        {message.questionsDisabled && !question.multiple ? <View style={s.questionActions}><View style={s.questionMode}>{renderModeSwitch(question)}</View></View> : null}
      </View>;
    };
    if (message.questionsDisabled) return <View style={s.questions}>{questions.map(renderQuestion)}</View>;
    if (!question) return null;
    const answer = answers.find((entry) => entry.questionId === question.id);
    const showSubmit = multipleFor(question, answer) || index === questions.length - 1;
    const showNext = !showSubmit && (answer?.optionId === "__custom" || valid(question, answer));
    const QuestionFrame = terminal ? View : Card;
    return <QuestionFrame flat selected compact testID="chat-active-question"><View style={s.questions}>
      <View ref={progress} accessible accessibilityRole="text" tabIndex={-1} accessibilityLabel={`Question ${index + 1} of ${questions.length}`} aria-label={`Question ${index + 1} of ${questions.length}`} accessibilityLiveRegion="polite" aria-live="polite" style={FOCUS_RESET}>
        <Text style={skin.muted(tokens)}>{index + 1} of {questions.length}</Text>
      </View>
      {renderQuestion(question)}
      <View style={s.questionActions}>
        <View style={s.questionButtons}>
          <Button outline small accessibilityLabel="Previous question" disabled={!editable || index === 0} onPress={() => {
            if (!editable || index === 0 || submitted.current || advancing.current === index) return;
            advancing.current = index;
            setPosition(index - 1);
          }}>Back</Button>
          {showNext ? <Button primary small accessibilityLabel="Next question" disabled={!editable || !valid(question, answer)} onPress={() => { if (answer) advance(answer); }}>Next</Button> : null}
          {showSubmit ? <Button primary small accessibilityLabel="Submit answer" disabled={!editable || !valid(question, answer)} onPress={() => { if (answer) advance(answer); }}>Submit</Button> : null}
        </View>
        {!question.multiple ? <View style={s.questionMode}>{renderModeSwitch(question)}</View> : null}
      </View>
    </View></QuestionFrame>;
  }

  function ChatMessage(props: ChatMessageProps) {
    return <MessageRow {...props} alone />;
  }

  type RowProps = ChatMessageProps & { anatomy?: MessageAnatomy; alone?: boolean };

  function ActivityLine({ message, assistant, terminal, alone, testID }: RowProps) {
    const { tokens } = useTheme();
    const [open, setOpen] = useState(false);
    const summary = [message.author ?? "Activity", message.notice].filter(Boolean).join(" · ");
    const label = `${summary}, ${open ? "hide" : "show"} details`;
    const Details = assistant && !terminal ? AssistantMarkdown : Markdown;
    const details = message.content || chatHasBody(message) ? <>
      {!!message.content && <Details compact terminal={terminal}>{message.content}</Details>}
      {bodyNode(message.body)}
    </> : undefined;
    return <View {...(alone && LIST_ITEM)} style={assistant && !terminal ? s.assistantActivity : undefined} testID={testID}>
      {terminal ? <View style={s.activity}>
        <Button plainLink start accessibilityLabel={label} {...({ "aria-expanded": open } as object)} disabled={!details}
          iconRight={details && <Icon {...(open ? { chevronDown: true } : { chevronRight: true })} color={tokens["subtle-foreground"]} size={12} />} onPress={() => setOpen(!open)}>
          <Text style={s.terminalMuted(tokens)}>{summary}</Text>
        </Button>
        {open && details && <View style={s.activityBody(tokens)}>{details}</View>}
      </View> : <TraceLine title={summary} accessibilityLabel={details ? label : undefined} open={open} onOpenChange={setOpen}>{details}</TraceLine>}
    </View>;
  }

  function ActivityRun({ items, assistant }: { items: readonly ChatMessageData[]; assistant: boolean }) {
    const [open, setOpen] = useState(false);
    const summary = items.map(item => item.author ?? "Activity").join(", ");
    return <View style={assistant ? s.assistantActivity : undefined}>
      <TraceLine title={summary} open={open} onOpenChange={setOpen} accessibilityLabel={`${items.length} steps: ${summary}, ${open ? "hide" : "show"} details`}>
        <Trace>{items.map(message => <ActivityLine key={message.id} message={message} assistant={assistant} />)}</Trace>
      </TraceLine>
    </View>;
  }

  function MessageRow(props: RowProps) {
    return props.message.activity ? <ActivityLine {...props} /> : <SpokenRow {...props} />;
  }

  function QuotedPassage({ quote, onRemove, disabled }: { quote: ChatQuote; onRemove?: () => void; disabled?: boolean }) {
    const { tokens } = useTheme();
    return <View style={s.activityBody(tokens)}>
      <Text style={skin.muted(tokens)}>Quoted passage</Text>
      <Text selectable numberOfLines={3} style={skin.body(tokens)}>{quote.text}</Text>
      {onRemove && <Button small ghost disabled={disabled} onPress={onRemove}>Remove quote</Button>}
    </View>;
  }

  function SpokenRow({ message, plain, terminal, assistant, onOpenAttachment, onAction, onReviewEdit, testID, anatomy, alone, ...questionProps }: RowProps) {
    const { tokens } = useTheme();
    const fill = useFillStyle("ChatMessage");
    const busy = !!(questionProps.disabled || questionProps.pending || message.streaming);
    const actionsDisabled = busy || !onAction;
    const edit = message.proposedEdit;
    const staleEdit = edit && message.content !== edit.original;
    const reviewDisabled = busy || !onReviewEdit;
    const user = message.role === "user";
    const author = message.author ?? (user ? "You" : message.role === "system" ? "System" : "Assistant");
    const desk = assistant && !terminal;
    const body = terminal ? s.terminalBody(tokens) : desk ? skin.assistantBody(tokens) : skin.body(tokens);
    const Reply = desk ? AssistantMarkdown : Markdown;
    const content = user || plain ? <Text selectable style={body}>{message.content}</Text> : <Reply compact terminal={terminal}>{message.content}</Reply>;
    const Bubble = desk ? DeskBubble : ThreadBubble;
    const named = !!message.author || !!message.provider || message.providerIcon != null;
    const hasBody = chatHasBody(message);
    const identified = terminal ? named || !!message.content || !hasBody : named && (desk || !user);
    const files = message.attachments?.length ? <ChatAttachmentAppearance.Provider value><AttachmentGroup tiny wraps end={user}>
      {message.attachments.map(attachment => {
        const { id, ...file } = attachment;
        return <Attachment key={id} {...file} onPress={onOpenAttachment && !file.error && !file.uploading ? () => onOpenAttachment(attachment) : undefined} />;
      })}
    </AttachmentGroup></ChatAttachmentAppearance.Provider> : null;
    // The v4 identity line shares the content width, including long provider names and notices.
    const column = <View style={[s.messageContent, terminal ? s.terminalMessage : user ? [s.userContent, s.stretchContent] : s.hugContent,
      (hasBody || message.questions?.length) ? s.stretchContent : null]}>
      {identified && <View style={s.identity}>
        {!terminal && message.providerIcon != null && <AnatomyPart part={anatomy?.avatar}>{message.providerIcon}</AnatomyPart>}
        <Text style={terminal ? s.terminalLabel(tokens) : skin.label(tokens)}>{terminal ? `${user ? "❯" : message.role === "system" ? "·" : "●"} ${author}` : author}</Text>
        {message.provider ? <Text style={terminal ? s.terminalMuted(tokens) : skin.muted(tokens)}>{message.provider}</Text> : null}
      </View>}
      {message.quote && <QuotedPassage quote={message.quote} />}
      {message.content ? <AnatomyPart part={anatomy?.body}><View>
        {user && !terminal ? <Bubble secondary={desk}>{message.content}</Bubble> : content}
        {message.streaming && !terminal && !hasBody ? <Caret lineHeight={desk ? 21 : 21.7} /> : null}
      </View></AnatomyPart> : null}
      {edit && <View style={s.activityBody(tokens)}>
        <Text style={skin.label(tokens)}>Proposed edit</Text>
        <Text selectable style={body}>{edit.replacement}</Text>
        {staleEdit && <Text accessibilityLiveRegion="polite" style={skin.muted(tokens)}>The original passage has changed.</Text>}
        <View style={s.questionButtons}>
          <Button small primary disabled={reviewDisabled || staleEdit} onPress={() => onReviewEdit?.(message.id, edit.id, "accept")}>Accept</Button>
          <Button small ghost disabled={reviewDisabled} onPress={() => onReviewEdit?.(message.id, edit.id, "dismiss")}>Dismiss</Button>
        </View>
      </View>}
      {hasBody && bodyNode(message.body)}
      {message.role === "assistant" && message.questions?.length ? <Questions key={message.id} message={message} terminal={terminal} assistant={desk} {...questionProps} /> : null}
      {!terminal && !desk && message.notice ? <GlassSurface static layer="content" tint={tokens["warning-soft"]} style={s.notice(tokens)}><Icon circleAlert decorative size={14} color={tokens.warning} /><Text style={s.noticeText(tokens)}>{message.notice}</Text></GlassSurface> : null}
      {!terminal && !desk ? files : null}
      {message.actions?.length ? <View style={!terminal && !desk ? s.messageActions : s.questionButtons}>
        {message.actions.map((action) => <Button key={action.id} small primary={action.primary} outline={(terminal || desk) && !action.primary} secondary={!terminal && !desk && !action.primary} disabled={actionsDisabled} onPress={() => {
          if (!actionsDisabled) onAction?.(message.id, action.id);
        }}>{action.label}</Button>)}
      </View> : null}
      {terminal || desk ? files : null}
      {message.streaming ? <TypingLine skin={s.chatTypingSkin} label="Responding…" labelStyle={terminal ? s.terminalMuted(tokens) : undefined} /> : null}
      {message.error ? <Text accessibilityLiveRegion="polite" style={terminal ? s.terminalMuted(tokens, true) : skin.muted(tokens, true)}>Reply failed</Text> : null}
      {(terminal || desk) && message.notice ? <Text style={terminal ? s.terminalMuted(tokens, message.error) : skin.muted(tokens, message.error)}>{message.notice}</Text> : null}
    </View>;
    return <View {...(alone && LIST_ITEM)} testID={testID} style={[fill, s.messageRow, terminal ? null : user ? (desk ? s.assistantUserRow : s.userRow) : (desk ? s.assistantAssistantRow : s.assistantRow)]}>
      {terminal ? column : <Message compact end={user}>
        {column}
      </Message>}
    </View>;
  }

  // A standalone thread or composer is framed like the conversation; inside Chat the frame is
  // the conversation's own.
  function ChatThread(props: ChatThreadProps) {
    return <Thread {...props} framed />;
  }

  function WelcomePrompt({ prompt, index, disabled, onSelect }: {
    prompt: string; index: number; disabled?: boolean; onSelect?: (prompt: string) => void;
  }) {
    const { tokens } = useTheme();
    const reduced = useReducedMotion();
    const [hovered, setHovered] = useState(false);
    const [focused, setFocused] = useState(false);
    const [pressed, setPressed] = useState(false);
    const [motion] = useState(() => new Animated.Value(0));
    const [arrival] = useState(() => new Animated.Value(0));
    const locked = disabled || !onSelect;
    const active = !locked && (hovered || focused);
    useIsomorphicLayoutEffect(() => {
      if (reduced) return;
      arrival.setValue(10);
      const animation = Animated.timing(arrival, {
        toValue: 0, duration: CHAT_RISE.duration, delay: Math.min(index, 4) * 55,
        easing: Easing.bezier(...CHAT_RISE.curve), useNativeDriver: supportsNativeDriver,
      });
      animation.start();
      return () => animation.stop();
    }, [arrival, index, reduced]);
    useIsomorphicLayoutEffect(() => {
      if (reduced) return;
      const animation = Animated.spring(motion, {
        toValue: !locked && pressed ? -1 : active ? 1 : 0, stiffness: 290,
        damping: 23, mass: 0.7, useNativeDriver: supportsNativeDriver,
      });
      animation.start();
      return () => animation.stop();
    }, [active, locked, motion, pressed, reduced]);
    const range = [-1, 0, 1];
    const travel = motion.interpolate({ inputRange: range, outputRange: [1, 0, -4] });
    const scale = motion.interpolate({ inputRange: range, outputRange: [0.975, 1, 1.01] });
    const arrow = motion.interpolate({ inputRange: range, outputRange: [0, 0, 3] });
    return <View style={s.promptCell}>
      <Pressable accessibilityRole="button" accessibilityLabel={prompt} disabled={locked}
        accessibilityState={{ disabled: locked }} onPress={() => onSelect?.(prompt)}
        onHoverIn={() => setHovered(true)} onHoverOut={() => setHovered(false)}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        onPressIn={() => setPressed(true)} onPressOut={() => setPressed(false)}>
        <Animated.View style={reduced ? undefined : { transform: [{ translateY: Animated.add(arrival, travel) }, { scale }] }}>
          <Card outlined calloutCorners panel selected={active || (!locked && pressed)} dimmed={locked}>
            <View style={s.promptIcons}>
              <Icon {...(index === 0 ? { sparkles: true } : { messageSquare: true })} decorative size={18} color={tokens.primary} />
              <Animated.View style={reduced ? undefined : { transform: [{ translateX: arrow }] }}>
                <Icon arrowUpRight decorative size={16} color={active ? tokens.primary : tokens["muted-foreground"]} />
              </Animated.View>
            </View>
            <Text style={[skin.body(tokens), s.promptLabel]}>{prompt}</Text>
          </Card>
        </Animated.View>
      </Pressable>
    </View>;
  }

  function Thread({ messages, pending, pendingLabel = "Assistant is thinking…", pendingIcon, label = "Conversation", emptyState, welcome, onSelectPrompt, plain, terminal, flush, assistant, onOpenAttachment, testID, style, disabled, onAction, onReviewEdit, onQuestionAnswerChange, onSubmitQuestionAnswers, onQuestionIndexChange, framed }: ChatThreadProps & { framed: boolean }) {
    const { tokens } = useTheme();
    const fill = useFillStyle("ChatThread");
    const streaming = messages.some((message) => message.streaming);
    const desk = !!assistant && !terminal;
    const width = useContainerWidth();
    const narrow = desk && width.width > 0 && width.width < s.NARROW_WIDTH;
    const Frame = framed && !terminal ? GlassSurface : View;
    const parts = useContext(ChatAnatomyContext);
    // A part drawn by many messages goes to the first one that draws it.
    const firstUser = parts ? messages.findIndex((message) => message.role === "user" && message.content) : -1;
    const firstAssistant = parts ? messages.findIndex((message) => message.role !== "user" && !message.activity && message.content) : -1;
    const firstAvatar = parts ? messages.findIndex((message) => message.providerIcon != null) : -1;
    const anatomyOf = (message: ChatMessageData, index: number): MessageAnatomy | undefined =>
      parts ? { body: index === (message.role === "user" ? firstUser : firstAssistant) ? (message.role === "user" ? parts.user : parts.assistant) : undefined, avatar: index === firstAvatar ? parts.avatar : undefined } : undefined;
    const Scroller = terminal ? TerminalScroller : desk ? AssistantScroller : MessageScroller;
    const gutter = desk ? (narrow ? s.assistantNarrowContentGutter : s.assistantRowGutter) : undefined;
    const rows = chatThreadRows(messages, terminal);
    const keys = rows.map(row => row.message.id);
    const previous = useRef<typeof keys | null>(null);
    const entering = chatEnteringRows(previous.current, keys);
    useIsomorphicLayoutEffect(() => { previous.current = keys; });
    return (
      <Frame layer="content" onLayout={width.onLayout} style={[fill, s.thread, framed && !terminal ? s.frame(tokens) : null, framed && flush ? s.flush : null, style]} testID={testID}>
        <Scroller follows list showJump={desk} jumpLabel="Jump to latest" label={label} streaming={streaming}>
          {!messages.length && !pending ? <View style={[s.empty, gutter]}>{emptyState ?? (welcome && <View style={s.welcome}>
            <Text accessibilityRole="header" style={[skin.body(tokens), s.welcomeTitle]}>{welcome.title}</Text>
            <Text style={skin.body(tokens)}>{welcome.recap}</Text>
            <View style={s.promptGrid}>
              {[welcome.nextStep, ...welcome.prompts].map((prompt, index) =>
                <WelcomePrompt key={prompt} prompt={prompt} index={index} disabled={disabled} onSelect={onSelectPrompt} />)}
            </View>
          </View>)}</View> : null}
          {rows.map(({ message, index, items }) => {
            const turn = index > 0 && (message.role === "user") !== (messages[index - 1].role === "user");
            return <MessageScrollerItem key={message.id} id={String(message.id)} style={{ ...gutter, ...(desk && index > 0 && { marginTop: turn ? s.TURN_GAP : s.BLOCK_GAP }) }}>
              <RowEntrance enter={entering.has(message.id)}>
                {items ? <ActivityRun items={items} assistant={desk} />
                  : <MessageRow anatomy={anatomyOf(message, index)} message={message} plain={plain} terminal={terminal} assistant={desk} onOpenAttachment={onOpenAttachment} onAction={onAction} onReviewEdit={onReviewEdit} disabled={disabled} pending={pending || streaming} onQuestionAnswerChange={onQuestionAnswerChange} onSubmitQuestionAnswers={onSubmitQuestionAnswers} onQuestionIndexChange={onQuestionIndexChange} />}
              </RowEntrance>
            </MessageScrollerItem>;
          })}
          {pending && !streaming ? <View style={[s.pending, gutter, desk && messages.length ? { marginTop: s.TURN_GAP } : null]}><TypingLine skin={s.chatTypingSkin} label={pendingLabel} icon={pendingIcon} labelStyle={terminal ? s.terminalMuted(tokens) : undefined} /></View> : null}
        </Scroller>
      </Frame>
    );
  }

  function ChatComposer(props: ChatComposerProps & { flush?: boolean }) {
    const editor = useRef<RNTextInput>(null);
    return <Composer {...props} editor={editor} framed />;
  }

  function Composer({ editor, value, onChangeText, onSend, quote, onRemoveQuote, terminal, autoFocus, placeholder = "Message the assistant…", composerLabel = "Message", sendLabel = "Send message", stopLabel = "Stop response", streaming, onStop, sendsOnEnter, tools, maxLength, disabled, sendDisabled, pending, onAttach, attachments, onRemoveAttachment, attaching, footer, meta, assistant, testID, framed, flush }: ChatComposerProps & { editor: RefObject<RNTextInput | null>; framed: boolean; flush?: boolean }) {
    const { tokens } = useTheme();
    const previousQuote = useRef(quote);
    useIsomorphicLayoutEffect(() => {
      const previous = previousQuote.current;
      previousQuote.current = quote;
      if (quote && !disabled && (previous?.messageId !== quote.messageId || previous.text !== quote.text)) editor.current?.focus();
    }, [quote, disabled]);
    const [focusedState, setFocused] = useState(false);
    // An InteractionOverride's pinned focus shows the focused look (src/style/interaction-override.tsx).
    const focused = usePinnedFocus(!disabled) || focusedState;
    const fill = useFillStyle("ChatComposer");
    const filesPending = attaching || attachments?.some((attachment) => attachment.uploading || attachment.error);
    const { stops, canSend } = chatComposerControl({ disabled, sendDisabled, pending, streaming, stoppable: !!onStop, filesPending, hasDraft: !!(value.trim() || attachments?.length) });
    const controlDisabled = !stops && !canSend;
    const controlFocused = useRef(false);
    const coarse = usePointerCoarse();
    useIsomorphicLayoutEffect(() => {
      if (controlFocused.current && controlDisabled && !disabled) editor.current?.focus();
    }, [controlDisabled, disabled]);
    const part = useContext(ChatAnatomyContext)?.composer;
    const desk = !!assistant && !terminal;
    const width = useContainerWidth();
    const narrow = desk && width.width > 0 && width.width < s.NARROW_WIDTH;
    const send = () => {
      if (!canSend) return;
      if (quote) onSend(value.trim(), quote);
      else onSend(value.trim());
      if (terminal) editor.current?.focus();
    };
    const onKeyPress: TextareaProps["onKeyPress"] = (event) => {
      if (!(terminal || (sendsOnEnter && !coarse)) || !chatSubmitsOnEnter(event)) return;
      // RNW keyboard events are cancelable; soft-keyboard native events keep newline.
      event.preventDefault();
      send();
    };
    const Surface = terminal ? View : GlassSurface;
    const staged = attachments?.length ? (
      <ChatAttachmentAppearance.Provider value>
        <AttachmentGroup tiny wraps label="Attached files">
          {attachments.map(({ id, ...file }) => (
            <Attachment key={id} {...file} onRemove={onRemoveAttachment ? () => onRemoveAttachment(id) : undefined} disabled={disabled || pending} />
          ))}
        </AttachmentGroup>
      </ChatAttachmentAppearance.Provider>
    ) : null;
    const attach = onAttach ? <Button ghost mediumIcon circle={!terminal} disabled={disabled || pending || attaching || attachments?.some((attachment) => attachment.uploading)} accessibilityLabel="Attach files" iconLeft={<Icon {...(desk ? { plus: true } : { paperclip: true })} color={tokens["subtle-foreground"] ?? tokens["muted-foreground"]} size={16} />} onPress={onAttach} /> : null;
    const action = {
      disabled: controlDisabled,
      accessibilityLabel: stops ? stopLabel : sendLabel,
      onPress: stops ? onStop : send,
      onFocus: () => { controlFocused.current = true; },
      onBlur: () => { controlFocused.current = false; },
    };
    const quiet = desk && controlDisabled;
    const iconColor = controlDisabled ? (quiet ? tokens["muted-foreground"] : tokens["subtle-foreground"] ?? tokens["muted-foreground"]) : tokens["action-foreground"] ?? tokens["primary-foreground"];
    const control = terminal
      ? <Button ghost small {...action}><Text style={s.terminalFace}>{stops ? "Stop" : "Send"}</Text></Button>
      : <Button primary={!quiet} ghost={quiet} composerSend={!desk} mediumIcon circle {...action} iconLeft={<Icon {...(stops ? { square: true } : { arrowUp: true })} color={iconColor} size={stops ? 13 : 15} />} />;
    const actionsBelow = tools != null && !terminal;
    const toolsLine = tools != null ? <LayoutAxisProvider value={ROW_AXIS}><View style={terminal ? s.terminalTools : s.composerTools(desk ? 4 : 8)}>{tools}</View></LayoutAxisProvider> : null;
    const body = (
      <View ref={part?.ref} onLayout={(event) => { part?.onLayout?.(); width.onLayout(event); }} style={[framed && !terminal ? null : fill, terminal ? s.terminalComposer(tokens, focused) : desk ? [s.assistantComposer, narrow ? s.assistantNarrowGutter : null] : s.composer(tokens)]} testID={framed && !terminal ? undefined : testID}>
        {!desk && !terminal ? staged : null}
        <Surface static layer="control" stateBorder={focused} style={terminal ? s.terminalComposerSurface(tokens, focused) : desk ? s.assistantComposerSurface(tokens, focused) : s.composerSurface(tokens, focused)}>
          {quote && <QuotedPassage quote={quote} onRemove={onRemoveQuote && (() => {
            onRemoveQuote();
            editor.current?.focus();
          })} disabled={disabled} />}
          {desk || terminal ? staged : null}
          <View style={terminal ? s.terminalComposerRow : desk ? s.assistantComposerRow : s.composerRow}>
            {terminal ? <Text aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={s.terminalPrompt(tokens, disabled)}>❯</Text> : null}
            {!actionsBelow ? attach : null}
            <View style={s.editor}>
              <Textarea ref={editor} autoFocus={autoFocus} terminal={terminal} onKeyPress={onKeyPress} value={value} onChangeText={onChangeText} placeholder={placeholder} accessibilityLabel={composerLabel} rows={1} maxRows={s.EDITOR_MAX_ROWS} {...(terminal ? { dense: true } : { composer: true, small: !desk })} embedded maxLength={maxLength} disabled={disabled} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} />
            </View>
            {!actionsBelow ? control : null}
          </View>
          {actionsBelow ? <View style={desk ? s.assistantComposerRow : s.composerRow}>{attach}{toolsLine}{control}</View> : null}
          {terminal ? toolsLine : null}
        </Surface>
        {meta && desk ? <Text style={s.meta(tokens)}>{meta}</Text> : null}
        {footer ? <View style={[s.footer, terminal ? s.terminalFooter : null]}>{footer}</View> : null}
      </View>
    );
    return framed && !terminal ? <GlassSurface layer="content" style={[fill, s.frame(tokens), flush ? s.flush : null]} testID={testID}>{body}</GlassSurface> : body;
  }

  function Chat(props: ChatProps) {
    const editor = useRef<RNTextInput>(null);
    const { tokens } = useTheme();
    const fill = useFillStyle("Chat");
    // The hand-off's parts in its order: Thread, Assistant message, User message, Avatar,
    // Composer, taken before the AnatomyScope so the messages' markdown, Buttons and
    // Textarea register nothing; the last four reach their nodes through the context.
    const threadPart = useAnatomyPart("Thread");
    const assistantPart = useAnatomyPart("Assistant message");
    const userPart = useAnatomyPart("User message");
    const avatarPart = useAnatomyPart("Avatar");
    const composerPart = useAnatomyPart("Composer");
    const anatomy = useMemo<ChatAnatomy>(() => ({ assistant: assistantPart, user: userPart, avatar: avatarPart, composer: composerPart }), [assistantPart, userPart, avatarPart, composerPart]);
    const ChatFrame = props.terminal ? View : GlassSurface;
    return <AnatomyScope><ChatAnatomyContext.Provider value={anatomy}><AnatomyPart part={threadPart}>
      <ChatFrame layer="content" style={[fill, s.root, props.terminal ? null : s.frame(tokens), props.flush && !props.terminal ? s.flush : null, props.style]} testID={props.testID}>
        <Thread {...props} onSelectPrompt={props.onSelectPrompt && (prompt => {
          props.onSelectPrompt?.(prompt);
          editor.current?.focus();
        })} framed={false} style={undefined} testID={props.testID ? `${props.testID}-thread` : undefined} />
        <Composer {...props} editor={editor} streaming={props.streaming ?? (!!props.onStop && props.messages.some((message) => message.streaming))} framed={false} testID={props.testID ? `${props.testID}-composer` : undefined} />
      </ChatFrame>
    </AnatomyPart></ChatAnatomyContext.Provider></AnatomyScope>;
  }
  return { Chat, ChatThread, ChatMessage, ChatComposer };
}
