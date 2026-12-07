import { AgentCard, Artifact, Attachment, AudioPlayer, Bubble, BubbleGroup, ChainOfThought, Checkpoint, CodeEditor, Commit, Confirmation, ContextMeter, EnvironmentVariables, FileTree, GeneratedImage, InlineCitation, Message, MessageBranch, MessageScroller, MessageScrollerItem, MicSelector, ModelSelector, OpenInChat, PackageInfo, Plan, Persona, Queue, Reasoning, Sandbox, SandboxRun, SchemaDisplay, Sources, SpeechInput, StackTrace, Suggestion, Suggestions, Subagent, Task, Terminal, TestResults, ToolCall, Trace, TraceLine, Transcription, Typography, VoiceSelector, WebPreview } from "@nannier/canvas";
import { PreviewViewport } from "../ui/preview-viewport";
import { useDemonstrationStep } from "./hero-showcase-activity";

export const HERO_AI_KINDS = ["trace", "message-scroller", "bubble", "message", "attachment", "reasoning", "tool-call", "confirmation", "chain-of-thought", "subagent", "task", "plan", "queue", "checkpoint", "sources", "inline-citation", "suggestions", "model-selector", "context-meter", "message-branch", "persona", "open-in-chat", "terminal", "stack-trace", "test-results", "commit", "file-tree", "package-info", "environment-variables", "sandbox-run", "generated-image", "artifact", "agent-card", "schema-display", "code-editor", "web-preview", "sandbox", "transcription", "audio-player", "voice-selector", "speech-input", "mic-selector"] as const;

export function HeroAiSpecimen({ kind }: { kind: typeof HERO_AI_KINDS[number] }) {
  const phase = useDemonstrationStep(1600) % 3;
  switch (kind) {
    case "schema-display":
      return <SchemaDisplay method="GET" path="/projects" responseBody={[{ name: "name", type: "string", required: true }]} />;
    case "agent-card":
      return <AgentCard title="Review agent" model="Canvas" instructions="Check the preview at desktop and phone widths." />;
    case "trace":
      return (
        <Trace label="Preview checks">
          <TraceLine icon="search" title="Found the component" />
          <TraceLine icon="terminal" running={phase === 1} title={phase === 1 ? "Running tests" : "Checked the preview"} />
        </Trace>
      );
    case "message-scroller":
      return (
        <PreviewViewport height={144}>
          <MessageScroller label="Review thread" follows>
            <MessageScrollerItem id="question" anchor><Typography>Which checks passed?</Typography></MessageScrollerItem>
            <MessageScrollerItem id="reply"><Typography>{phase === 0 ? "Checking…" : "The keyboard and layout checks passed."}</Typography></MessageScrollerItem>
          </MessageScroller>
        </PreviewViewport>
      );
    case "message":
      return <Message description="Canvas assistant" streaming={phase === 0}>{phase === 0 ? "Reviewing the preview…" : "The updated preview is ready."}</Message>;
    case "attachment":
      return <Attachment name="Design review.pdf" description="Meeting notes" />;
    case "reasoning":
      return <Reasoning streaming={phase === 0} detail="2s">Comparing the layout at desktop and phone widths.</Reasoning>;
    case "tool-call":
      return (
        <ToolCall
          icon="terminal"
          title={phase === 0 ? "Running the preview build" : "Built the preview"}
          running={phase === 0}
          output="Compiled 12 modules"
          defaultOpen
        />
      );
    case "confirmation":
      return <Confirmation icon="terminal" title="Run the preview build?" description="Builds the current project." />;
    case "chain-of-thought":
      return <ChainOfThought defaultOpen title="Reviewed in two steps"><ToolCall title="Read the changes" /><ToolCall title="Checked the preview" /></ChainOfThought>;
    case "subagent":
      return <Subagent title="Reviewed the preview" task="Check the narrow layout" report="All labels fit." defaultOpen />;
    case "task":
      return <Task title="Checked the preview" defaultOpen steps={[
        { id: "colors", title: "Compared both schemes" },
        { id: "layout", title: "Checked the phone layout" },
      ]} />;
    case "plan":
      return <Plan title="Review the release" defaultOpen steps={[
        { id: "build", title: "Build the kit" },
        { id: "review", title: "Review the preview", running: true },
      ]} />;
    case "queue":
      return <Queue items={[
        { id: "review", title: "Review the examples", running: true },
        { id: "docs", title: "Update the docs", pending: true },
      ]} />;
    case "checkpoint":
      return <Checkpoint icon="history" title="Preview approved" />;
    case "sources":
      return <Sources defaultOpen items={[{ href: "https://react.dev", title: "React documentation" }]} />;
    case "inline-citation":
      return <InlineCitation href="https://react.dev" title="React documentation" description="Components, hooks and more." />;
    case "suggestions":
      return <Suggestions wraps><Suggestion>Review my changes</Suggestion><Suggestion>Draft a reply</Suggestion></Suggestions>;
    case "model-selector":
      return <ModelSelector defaultValue="fast" options={[{ value: "fast", label: "Fast model" }, { value: "reasoning", label: "Reasoning model" }]} />;
    case "context-meter":
      return <ContextMeter used={10660} limit={128000} items={[{ label: "Input", value: 8420 }, { label: "Output", value: 2240 }]} />;
    case "message-branch":
      return <MessageBranch><Message key="short">Ready to review.</Message><Message key="long">The updated preview is ready to review.</Message></MessageBranch>;
    case "persona":
      return <Persona listening={phase === 0} thinking={phase === 1} speaking={phase === 2}>{["Listening", "Thinking", "Speaking"][phase]}</Persona>;
    case "open-in-chat":
      return <OpenInChat prompt="How do I use the Canvas palette?" />;
    case "terminal":
      return <Terminal command="pnpm build" exitCode={0} latest output="Build finished." />;
    case "stack-trace":
      return <StackTrace defaultOpen message="Missing preview title" frames={[{ text: "at preview (preview.ts:12:4)" }]} />;
    case "test-results":
      return <TestResults suites={[{ name: "Preview", tests: [{ name: "Fits a phone" }, { name: "Opens with the keyboard" }] }]} />;
    case "commit":
      return <Commit message="Fix the preview title" hash="a1b2c3d4" />;
    case "file-tree":
      return <FileTree label="Changed files" nodes={[{ path: "theme.ts", name: "theme.ts", modified: true }]} />;
    case "environment-variables":
      return <EnvironmentVariables items={[{ name: "PREVIEW_THEME", value: "violet" }]} />;
    case "package-info":
      return <PackageInfo title="@nannier/canvas" currentVersion="4.8.0" newVersion="4.9.0" minor />;
    case "sandbox":
      return <Sandbox url="https://example.com" defaultFiles={[{ name: "index.html", code: "<h1>Preview</h1>" }]} />;
    case "mic-selector":
      return <MicSelector defaultValue="built-in" devices={[{ deviceId: "built-in", label: "Built-in microphone" }]} />;
    case "speech-input":
      return <SpeechInput listening={phase === 1} processing={phase === 2} />;
    case "voice-selector":
      return <VoiceSelector defaultValue="alloy" voices={[{ value: "alloy", label: "Alloy" }, { value: "fable", label: "Fable" }]} />;
    case "transcription":
      return <Transcription currentTime={phase} segments={[
        { text: "The recording is ready.", startSecond: 0, endSecond: 1 },
        { text: "Review the transcript.", startSecond: 1, endSecond: 3 },
      ]} />;
    case "audio-player":
      return <AudioPlayer duration={12} currentTime={phase * 3} accessibilityLabel="Voice note" />;
    case "sandbox-run":
      return <SandboxRun title="Preview checks" language="js" code="console.log('Ready')" output="Ready" />;
    case "generated-image":
      return <GeneratedImage src="/video-sample.jpg" alt="An abstract field of drifting colour" />;
    case "artifact":
      return <Artifact title="Release notes"><Typography>Updated the preview and its examples.</Typography></Artifact>;
    case "code-editor":
      return <CodeEditor filename="theme.ts" language="ts" numbered defaultValue="export const hue = 285;" />;
    case "web-preview":
      return <WebPreview html="<h1>Release notes</h1>" defaultUrl="https://example.com" openInBrowser accessibilityLabel="Project preview" />;
    case "bubble":
      return (
        <BubbleGroup accessibilityLabel="Design review">
          <Bubble end>How does it look on a phone?</Bubble>
          <Bubble>{phase === 0 ? "Checking the preview…" : "The text fits on two lines."}</Bubble>
        </BubbleGroup>
      );
  }
}
