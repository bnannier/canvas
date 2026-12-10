import { FlowEditor, type ChatAttachmentData } from "@nannier/canvas";
import { useState } from "react";
import { Suggestions, Suggestion, AudioPlayer, Attachment, AttachmentGroup, Avatar, Bubble, Button, Column, Message, Persona, MessageScroller, MessageScrollerItem, Chat, CodeBlock, Checkbox, Plan, Confirmation, Terminal, TestResults, Commit, PackageInfo, EnvironmentVariables, ChainOfThought, Reasoning, ToolCall, Trace, TraceLine, Sources, Transcription, type ChatMessageData } from "@nannier/canvas";
import { ShowcaseCard, ShowcaseGrid, VignetteStage } from "../ui/showcase";
import { useShowcaseDemo } from "../ui/showcase/demo";
import { AGENT_COMMIT, VOICE_SEGMENTS, AGENT_SUITES, AGENT_BUILD_LINES, PACKAGE_CHANGES, CHAT_REPLIES, CHAT_THREAD, CODE_TABS, TRACE_RESEARCH, TRACE_SOURCES, TRACE_STEPS, TRACE_THOUGHT, TRACE_LINT_ERROR, CONVERSATION_HISTORY, CONVERSATION_TURN, CONVERSATION_FOLLOW_UPS } from "./data.data";

export function Vignette() {
  return (
    <VignetteStage>
      <Column alignCenter>
        <Persona large thinking decorative />
      </Column>
    </VignetteStage>
  );
}

const CODE_FRAMES = [
  { tab: 0, lines: [5] },
  { tab: 0, lines: [6] },
  { tab: 1, lines: [2, 3] },
  { tab: 1, lines: [4, 5] },
];

function CodeBlockCard() {
  const { value, setValue } = useShowcaseDemo("c-code-block", CODE_FRAMES, { interval: 2100 });
  return (
    <ShowcaseCard id="c-code-block" caption="<CodeBlock> highlight · line emphasis · diff · folding · tabbed alternatives · copy via expo-clipboard on native">
      <CodeBlock
        tabs={CODE_TABS}
        numbered
        copy
        active={value.tab}
        onTabChange={(tab) => setValue({ tab, lines: CODE_FRAMES.find((frame) => frame.tab === tab)?.lines ?? [] })}
        highlightLines={value.lines}
        testID="section-demo-code-block"
      />
      <Button small ghost onPress={() => {
        const index = CODE_FRAMES.findIndex(frame => frame.tab === value.tab && frame.lines[0] === value.lines[0]);
        setValue(CODE_FRAMES[(index + 1) % CODE_FRAMES.length]!);
      }}>Inspect next highlighted line</Button>
    </ShowcaseCard>
  );
}

type ChatFrame = { messages: ChatMessageData[]; pending?: boolean };

const CHAT_DEMO_QUESTION: ChatMessageData = { id: 4, role: "user", content: "How does a component get its width?" };
const CHAT_DEMO_ANSWER: ChatMessageData = { id: 5, role: "assistant", content: CHAT_REPLIES[0] };
const CHAT_QUESTION_THREAD = [...CHAT_THREAD, CHAT_DEMO_QUESTION];
const CHAT_COMPLETE_THREAD = [...CHAT_QUESTION_THREAD, CHAT_DEMO_ANSWER];
const CHAT_FRAMES: ChatFrame[] = [
  { messages: CHAT_THREAD },
  { messages: CHAT_QUESTION_THREAD, pending: true },
  { messages: [...CHAT_QUESTION_THREAD, { ...CHAT_DEMO_ANSWER, content: "Every component takes its width from its parent:", streaming: true }] },
  { messages: CHAT_COMPLETE_THREAD },
  { messages: CHAT_COMPLETE_THREAD },
];

const CHAT_WELCOME = {
  title: "Plan your first release",
  recap: "Turn a project idea into a milestone and a set of checks for release.",
  nextStep: "Outline the first milestone",
  prompts: ["Identify the acceptance criteria"],
};

function demoReply(prompt: string, hasFile: boolean): Pick<ChatMessageData, "content" | "body"> {
  if (/milestone|roadmap/i.test(prompt)) return {
    content: "Start with one workflow a teammate can complete from beginning to end.",
    body: <Plan title="First milestone" defaultOpen steps={[
      { id: "scope", title: "Choose the first user workflow", pending: true },
      { id: "build", title: "Build its smallest usable version", pending: true },
      { id: "verify", title: "Run a walkthrough with a teammate", pending: true },
    ]} />,
  };
  if (/acceptance|criteria|checklist/i.test(prompt)) return {
    content: "During the walkthrough, check each criterion you can demonstrate.",
    body: <Column cozy>
      <Checkbox>The user can finish the workflow without help.</Checkbox>
      <Checkbox>An interrupted step can be retried.</Checkbox>
      <Checkbox>The saved result is visible after reopening.</Checkbox>
    </Column>,
  };
  if (/width|siz(e|ing)|layout/i.test(prompt)) return { content: CHAT_REPLIES[0] };
  if (/glass|surface/i.test(prompt)) return { content: CHAT_REPLIES[1] };
  if (/card|style|styling/i.test(prompt)) return { content: CHAT_THREAD[2]!.content };
  if (hasFile && !prompt) return { content: "The sample brief is attached. Ask for a milestone to start planning." };
  return { content: "Try asking for a milestone or acceptance criteria. This local demo can also explain Canvas sizing, glass surfaces, and cards." };
}

function ChatCard() {
  const { value, setValue, stop, active, manual } = useShowcaseDemo("c-chat", CHAT_FRAMES, { interval: 1900 });
  const [draft, setDraft] = useState("");
  const [started, setStarted] = useState(false);
  const [attachments, setAttachments] = useState<ChatAttachmentData[]>([]);
  const streaming = value.messages.some((message) => message.streaming);
  const pending = active && value.pending;
  const unfinished = value.pending || streaming;
  const responding = pending || (active && streaming);
  let messages = value.messages;
  if (unfinished && manual) messages = CHAT_COMPLETE_THREAD;
  else if (unfinished && !active) messages = CHAT_QUESTION_THREAD;
  if (!started) messages = [];
  const send = (text: string) => {
    const content = text.trim();
    if (!content && !attachments.length) return;
    const thread = messages;
    const reply = demoReply(content, attachments.length > 0);
    setStarted(true);
    setValue({ messages: [
      ...thread,
      { id: thread.length + 1, role: "user", content, attachments },
      { id: thread.length + 2, role: "assistant", ...reply },
    ] });
    setAttachments([]);
    setDraft("");
  };
  return (
    <ShowcaseCard id="c-chat" caption="Choose a starter, edit it, and send to try the local Canvas assistant.">
      <Chat assistant flush style={{ height: 360 }}
        welcome={CHAT_WELCOME}
        onSelectPrompt={text => { stop(); setDraft(text); }}
        meta="Local demo"
        messages={messages}
        pending={started && pending}
        value={draft}
        onChangeText={(text) => { stop(); setDraft(text); }}
        onSend={send}
        placeholder="Ask about your plan…"
        attachments={attachments}
        onAttach={() => { stop(); setAttachments([{ id: "brief", name: "sample-brief.txt" }]); }}
        onRemoveAttachment={() => setAttachments([])}
        streaming={started && responding}
        onStop={() => setValue({ messages: value.messages.map(message => message.streaming ? { ...message, streaming: false } : message) })}
        testID="section-demo-chat"
      />
      {started ? <Button small ghost onPress={() => {
        setValue({ messages: [] });
        setDraft("");
        setAttachments([]);
        setStarted(false);
      }}>New chat</Button> : <Button small ghost onPress={() => {
        if (manual) setValue({ messages: CHAT_COMPLETE_THREAD });
        setStarted(true);
      }}>View sample conversation</Button>}
    </ShowcaseCard>
  );
}

/** Start on the finished run, then play each command in order. */
const TRACE_FRAMES = [TRACE_STEPS.length, 0, 1, 2, TRACE_STEPS.length];

function AgentTraceCard() {
  const [answer, setAnswer] = useState<"initial" | "again" | "approved" | "denied">("initial");
  const { value, active, setValue, manual } = useShowcaseDemo("c-agent-trace", TRACE_FRAMES, { interval: 1900 });
  return (
    <ShowcaseCard id="c-agent-trace" caption="<Trace> of <TraceLine running live> · the state is in the title's words · one shared pulse">
      <Trace label="Agent steps" testID="section-demo-agent-trace">
        <Reasoning streaming={active && value === 0} detail="4s">{TRACE_THOUGHT}</Reasoning>
        <ChainOfThought icon="search" title="Researched in 2 steps" detail="6s">
          {TRACE_RESEARCH.map(step => <ToolCall key={step.id} icon={step.icon} title={step.title} detail={step.detail} output={step.output} />)}
        </ChainOfThought>
        {TRACE_STEPS.map((step, index) => {
          const running = (active || manual) && index === value;
          const waiting = (active || manual) && index > value;
          return (
            <TraceLine key={step.id} icon="terminal" live running={running} pending={waiting}
              title={running ? step.doing : waiting ? step.todo : step.done}
              detail={running || waiting ? undefined : step.detail}>
              <CodeBlock terminal compact code={step.output} />
            </TraceLine>
          );
        })}
        <ToolCall error icon="terminal" title="Failed to run pnpm lint" detail="1 error" ansi output={TRACE_LINT_ERROR} />
        <Sources items={TRACE_SOURCES} />
      </Trace>
      <Button small ghost onPress={() => setValue((value + 1) % (TRACE_STEPS.length + 1))}>
        {value === TRACE_STEPS.length ? "Replay steps" : "Advance one step"}
      </Button>
      {answer === "initial" || answer === "again" ? (
        <Confirmation icon="terminal" destructive title="Run rm -rf dist?" description="The command runs in this project."
          autoFocus={answer === "again"} onApprove={() => setAnswer("approved")} onDeny={() => setAnswer("denied")} />
      ) : (
        <Column snug>
          <ToolCall icon="terminal" denied={answer === "denied"}
            title={answer === "approved" ? "Approved the cleanup" : "Denied the cleanup"} />
          <Button small outline ref={button => button?.focus()} onPress={() => setAnswer("again")}>Ask again</Button>
        </Column>
      )}
    </ShowcaseCard>
  );
}

const CONVERSATION_FRAMES = [3, 0, 1, 2, 3];

function ConversationCard() {
  const { value, active, setValue } = useShowcaseDemo("c-conversation", CONVERSATION_FRAMES, { interval: 1900 });
  const [sent, setSent] = useState("");
  const rows = [...CONVERSATION_HISTORY, ...CONVERSATION_TURN.slice(0, value)];
  const lastReply = [...rows].reverse().find(row => !row.anchor);
  return (
    <ShowcaseCard id="c-conversation" caption="An anchored question holds its place while the answer grows below it.">
      <MessageScroller follows showJump streaming={active && value < 3} label="Conversation demo" testID="section-demo-conversation" style={{ height: 320 }}>
        {rows.map((row) => (
          <MessageScrollerItem key={row.id} id={row.id} anchor={row.anchor}>
            <Message end={row.anchor} accessibilityLabel={row.anchor ? "You said" : undefined}
              author={row.anchor ? undefined : "Assistant"} avatar={row.anchor ? undefined : row === lastReply ? <Persona small decorative speaking={active && value < 3} /> : <Avatar account name="Assistant" />}>
              <Bubble>{row.text}</Bubble>
              {row.files && <AttachmentGroup tiny label="Question attachments">
                {row.files.map(file => <Attachment key={file.id} name={file.name} description={file.description} />)}
              </AttachmentGroup>}
            </Message>
          </MessageScrollerItem>
        ))}
        {value === 3 && <MessageScrollerItem id="suggested-reply" anchor={!!sent}>
          {sent ? <Message end accessibilityLabel="You said"><Bubble>{sent}</Bubble></Message> : (
            <Suggestions label="Follow-ups" onSelect={setSent}>
              {CONVERSATION_FOLLOW_UPS.map(text => <Suggestion key={text}>{text}</Suggestion>)}
            </Suggestions>
          )}
        </MessageScrollerItem>}
      </MessageScroller>
      <Button small ghost onPress={() => { setSent(""); setValue((value + 1) % (CONVERSATION_TURN.length + 1)); }}>
        {value === CONVERSATION_TURN.length ? "Replay conversation" : "Show next message"}
      </Button>
    </ShowcaseCard>
  );
}

const OUTPUT_FRAMES = [6, 0, 1, 2, 3, 4, 5, 6] as const;

function AgentOutputCard() {
  const { value: count, active, step } = useShowcaseDemo("c-agent-output", OUTPUT_FRAMES, { interval: 900 });
  const running = active && count < AGENT_BUILD_LINES.length;
  const [selectedChange, setSelectedChange] = useState<number | undefined>();
  const change = selectedChange ?? Math.floor(step / 3) % PACKAGE_CHANGES.length;
  const value = PACKAGE_CHANGES[change]!;
  return (
    <ShowcaseCard id="c-agent-output" caption="Inspect command output, test counts and dependency changes.">
      <Column relaxed>
        <Trace label="Agent steps">
          <Terminal command="pnpm lint" exitCode={1} output={TRACE_LINT_ERROR} ansi detail="1.2s" />
          <Terminal command="pnpm build" latest running={running} exitCode={running ? null : 0}
            detail={running ? undefined : "4.8s"}
            output={AGENT_BUILD_LINES.slice(0, running ? count : AGENT_BUILD_LINES.length).join("\n")} />
          <TestResults suites={AGENT_SUITES} detail="3.4s" />
        </Trace>
        <Commit copy message={AGENT_COMMIT.message} hash={AGENT_COMMIT.hash} time={AGENT_COMMIT.time} meta={AGENT_COMMIT.meta} files={AGENT_COMMIT.files} />
        <PackageInfo title={value.title} major={value.major} added={value.added} removed={value.removed}
          currentVersion={value.currentVersion} newVersion={value.newVersion}
          dependencies={value.dependencies} testID="section-demo-agent-output" />
        <Button small ghost onPress={() => setSelectedChange((change + 1) % PACKAGE_CHANGES.length)}>Inspect next dependency</Button>
        <EnvironmentVariables copy title="Deployment settings" items={[
          { name: "ASSET_BUCKET", value: "studio-preview", required: true },
          { name: "LOG_LEVEL", value: "info" },
        ]} />
      </Column>
    </ShowcaseCard>
  );
}

const VOICE_FRAMES = [5.2, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

function VoiceCard() {
  const { value, setValue } = useShowcaseDemo("c-voice", VOICE_FRAMES, { interval: 1000 });
  return (
    <ShowcaseCard id="c-voice" caption="AudioPlayer plays the reply. Pick a phrase in Transcription to seek.">
      <Column snug>
        <AudioPlayer source={require("../../public/voice-sample.m4a")} accessibilityLabel="Voice reply" showSkip showMute currentTime={value} onCurrentTimeChange={setValue} />
        <Transcription segments={VOICE_SEGMENTS} currentTime={value} onSeek={setValue} label="Reply transcript" testID="section-demo-voice" />
      </Column>
    </ShowcaseCard>
  );
}

export function Cards() {
  const [check, setCheck] = useState(0);
  return (
    <ShowcaseGrid minTileWidth={440}>
      <ChatCard />
      <AgentTraceCard />
      <ConversationCard />
      <AgentOutputCard />
      <VoiceCard />
      <ShowcaseCard id="c-agent-workflow" caption="Follow work as it moves between agents.">
        <FlowEditor readOnly showZoom label="Release checks" testID="section-demo-agent-workflow"
          nodes={[
            { id: "plan", label: "Planned checks", entry: true, x: 0, y: 48 },
            { id: "test", label: check === 0 ? "Running tests" : "Tests passed", running: check === 0, x: 264, y: 0 },
            { id: "lint", label: ["Waiting to lint", "Checking lint", "Lint passed"][check]!, pending: check === 0, running: check === 1, x: 264, y: 112 },
          ]}
          edges={[{ id: "tests", from: "plan", to: "test", running: check === 0 }, { id: "lint", from: "plan", to: "lint", pending: check === 0, running: check === 1 }]} />
        <Button small ghost onPress={() => setCheck((check + 1) % 3)}>{["Finish tests", "Finish lint", "Replay checks"][check]}</Button>
      </ShowcaseCard>
      <CodeBlockCard />
    </ShowcaseGrid>
  );
}
