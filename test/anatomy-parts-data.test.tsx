import { afterEach, describe, expect, it } from "bun:test";
import { cleanup } from "@testing-library/react";
import { Attachment } from "../src/molecules/attachment/attachment.tsx";
import { Text } from "react-native";
import { anatomyParts } from "./fixtures/anatomy-parts.tsx";
import { Commit } from "../src/molecules/commit/commit.tsx";
import { Collapsible } from "../src/molecules/collapsible/collapsible.tsx";
import { GeneratedImage } from "../src/molecules/generated-image/generated-image.tsx";
import { CodeEditor } from "../src/molecules/code-editor/code-editor.tsx";
import { CodeBlock } from "../src/molecules/code-block/code-block.tsx";
import { MessageScroller, MessageScrollerItem } from "../src/organisms/message-scroller/message-scroller.tsx";
import { Persona } from "../src/atoms/persona/persona.tsx";
import { WebPreview } from "../src/organisms/web-preview/web-preview.tsx";
import { Artifact } from "../src/organisms/artifact/artifact.tsx";
import { SchemaDisplay } from "../src/organisms/schema-display/schema-display.tsx";
import { AgentCard } from "../src/organisms/agent-card/agent-card.tsx";
import { SandboxRun } from "../src/organisms/sandbox-run/sandbox-run.tsx";
import { Sandbox } from "../src/organisms/sandbox/sandbox.tsx";
import { Terminal } from "../src/molecules/terminal/terminal.tsx";
import { StackTrace } from "../src/molecules/stack-trace/stack-trace.tsx";
import { FileTree, fileTreeFrom } from "../src/molecules/file-tree/file-tree.tsx";
import { TestResults } from "../src/molecules/test-results/test-results.tsx";
import { PackageInfo } from "../src/molecules/package-info/package-info.tsx";
import { EnvironmentVariables } from "../src/molecules/environment-variables/environment-variables.tsx";
import { Plan } from "../src/molecules/plan/plan.tsx";
import { Reasoning } from "../src/molecules/reasoning/reasoning.tsx";
import { ChainOfThought } from "../src/molecules/chain-of-thought/chain-of-thought.tsx";
import { Queue } from "../src/molecules/queue/queue.tsx";
import { Task } from "../src/molecules/task/task.tsx";
import { Subagent } from "../src/molecules/subagent/subagent.tsx";
import { VoiceSelector } from "../src/organisms/voice-selector/voice-selector.tsx";
import { MicSelector } from "../src/organisms/mic-selector/mic-selector.tsx";
import { SpeechInput } from "../src/molecules/speech-input/speech-input.tsx";
import { AudioPlayer } from "../src/molecules/audio-player/audio-player.tsx";
import { Transcription } from "../src/molecules/transcription/transcription.tsx";
import { ToolCall } from "../src/molecules/tool-call/tool-call.tsx";
import { MessageBranch } from "../src/molecules/message-branch/message-branch.tsx";
import { Checkpoint } from "../src/molecules/checkpoint/checkpoint.tsx";
import { Sources } from "../src/molecules/sources/sources.tsx";
import { Confirmation } from "../src/molecules/confirmation/confirmation.tsx";
import { TraceLine } from "../src/molecules/trace/trace.tsx";
import { Carousel } from "../src/organisms/carousel/carousel.tsx";
import { Image } from "../src/atoms/image/image.tsx";
import { Video } from "../src/atoms/video/video.tsx";
import { QRCode } from "../src/atoms/qrcode/qrcode.tsx";
import { Calendar } from "../src/organisms/calendar/calendar.tsx";
import { Chat } from "../src/organisms/chat/chat.tsx";
import { Board } from "../src/organisms/board/board.tsx";
import { DragDropProvider, DropZone, Draggable } from "../src/organisms/drag-drop/drag-drop.tsx";
import { Suggestions, Suggestion } from "../src/molecules/suggestions/suggestions.tsx";
import { Message } from "../src/molecules/message/message.tsx";
import { Bubble } from "../src/atoms/bubble/bubble.tsx";
import { Badge } from "../src/atoms/badge/badge.tsx";

// Pins the anatomy parts the data and media components register with an AnatomyProvider
// (src/style/anatomy.tsx), by the names their docs specs list, and that the kit components
// each one composes (Board's drop zones and cards, Chat's markdown) register none of theirs.

afterEach(cleanup);

describe("anatomy parts, data and media", () => {
  it("MicSelector", async () => {
    expect(await anatomyParts(<MicSelector defaultOpen level={0.4} devices={[{ deviceId: "a", label: "Studio" }]} />))
      .toEqual(["Level", "Panel", "Trigger"]);
  });
  it("VoiceSelector", async () => {
    expect(await anatomyParts(<VoiceSelector defaultOpen defaultValue="a" voices={[{ value: "a", label: "Alloy" }, { value: "n", label: "Nova" }]} onPreview={() => {}} />))
      .toEqual(["Panel", "Preview", "Trigger"]);
  });

  it("SchemaDisplay", async () => {
    expect(await anatomyParts(<SchemaDisplay method="GET" path="/items/{id}" description="Read an item." parameters={[{ name: "id", type: "string" }]} example="{}" />))
      .toEqual(["Card", "Description", "Example", "Field", "Header", "Method", "Path", "Section"]);
  });

  it("AgentCard", async () => {
    expect(await anatomyParts(<AgentCard title="Agent" model="sonnet" instructions="Research." tools={[{ name: "search_web" }]} outputSchema="string" />))
      .toEqual(["Card", "Header", "Instructions", "Model", "Name", "Output", "Tools"]);
    expect(await anatomyParts(<AgentCard title="Agent" />)).toEqual(["Card", "Header", "Name"]);
  });
  it("GeneratedImage", async () => {
    expect(await anatomyParts(<GeneratedImage src="/picture.jpg" />)).toEqual(["Frame", "Image"]);
    expect(await anatomyParts(<GeneratedImage />)).toEqual(["Frame", "Placeholder"]);
    expect(await anatomyParts(<GeneratedImage error />)).toEqual(["Error", "Frame"]);
  });

  it("CodeEditor", async () => {
    expect(await anatomyParts(<CodeEditor filename="theme.ts" copy numbered defaultValue="let hue = 285;" />)).toEqual(["Code", "Copy button", "Frame", "Gutter", "Header", "Title"]);
  });

  it("Commit", async () => {
    expect(await anatomyParts(<Commit copy defaultOpen message="Add tests" hash="a1b2c3d" files={[{ path: "tests.ts", added: true }]} />))
      .toEqual(["Card", "Chevron", "Copy button", "File list", "File row", "Header", "Message", "Metadata"]);
  });
  it("Collapsible", async () => {
    expect(await anatomyParts(<Collapsible title="Advanced options" defaultOpen>Body</Collapsible>)).toEqual(["Chevron", "Content", "Trigger"]);
  });

  it("Suggestions", async () => {
    expect(await anatomyParts(<Suggestions><Suggestion>Draft a reply</Suggestion><Suggestion>Review</Suggestion></Suggestions>)).toEqual(["Row", "Suggestion"]);
  });

  it("Message", async () => {
    expect(await anatomyParts(<Message avatar={<Badge>OG</Badge>} author="Oliver" description="Read" copyValue="Hello"><Bubble>Hello</Bubble></Message>))
      .toEqual(["Avatar", "Body", "Description", "Footer", "Header", "Row"]);
  });

  it("Bubble", async () => {
    expect(await anatomyParts(<Bubble reactions={<Badge>2</Badge>}>Hello</Bubble>)).toEqual(["Bubble", "Content", "Reactions"]);
  });

  it("MessageScroller", async () => {
    expect(await anatomyParts(<MessageScroller><MessageScrollerItem id="one"><Text>First row</Text></MessageScrollerItem></MessageScroller>)).toEqual(["Row", "Viewport"]);
  });

  it("Persona", async () => {
    expect(await anatomyParts(<Persona listening>Listening</Persona>)).toEqual(["Body", "Halo", "Label", "Ripples"]);
  });

  it("Attachment", async () => {
    expect(await anatomyParts(<Attachment name="report.pdf" description="PDF" onRemove={() => {}} />)).toEqual(["Actions", "Card", "Description", "Media", "Name"]);
  });
  it("Sandbox", async () => {
    expect(await anatomyParts(<Sandbox console defaultFiles={[{ name: "index.html", code: "Hi" }, { name: "app.js", code: "log()" }]} />))
      .toEqual(["Editor", "File tabs", "Frame", "Preview", "Preview header", "Run again"]);
  });
  it("WebPreview", async () => {
    expect(await anatomyParts(<WebPreview defaultUrl="https://example.com" console defaultConsoleOpen logs={[{ message: "ready" }]} />))
      .toEqual(["Address", "Back", "Console line", "Console toggle", "Forward", "Frame", "Page", "Reload", "Toolbar"]);
  });
  it("Terminal", async () => {
    expect(await anatomyParts(<Terminal command="pnpm build" output="Ready" detail="2.1s" defaultOpen />))
      .toEqual(["Content", "Detail", "Indicator", "Leading", "Line", "Title"]);
  });
  it("FileTree", async () => {
    expect(await anatomyParts(<FileTree nodes={fileTreeFrom([{ path: "src/main.ts", added: true }])} />))
      .toEqual(["Chevron", "File row", "Folder row", "Glyph", "Name", "Status", "Tree"]);
  });
  it("TestResults", async () => {
    expect(await anatomyParts(<TestResults detail="3.4s" suites={[{ tests: [{ name: "works", failed: true, message: "expected 1" }] }]} />))
      .toEqual(["Content", "Detail", "Indicator", "Leading", "Line", "Title"]);
  });
  it("StackTrace", async () => {
    expect(await anatomyParts(<StackTrace defaultOpen detail="seed" message="Error: No table"
      frames={[{ text: "at f (a.ts:1)", file: "a.ts", line: 1 }]} />))
      .toEqual(["Content", "Detail", "Indicator", "Leading", "Line", "Title"]);
  });

  it("EnvironmentVariables", async () => {
    expect(await anatomyParts(<EnvironmentVariables copy items={[{ name: "A", value: "1", required: true }]} />))
      .toEqual(["Copy", "Name", "Required", "Row", "Show values", "Title", "Value"]);
  });

  it("Artifact", async () => {
    expect(await anatomyParts(<Artifact title="Notes" description="Ready" copyValue="Text" onClose={() => {}} />))
      .toEqual(["Actions", "Close", "Content", "Description", "Header", "Panel", "Title"]);
  });
  it("SandboxRun", async () => {
    expect(await anatomyParts(<SandboxRun title="analyze.py" running code="print(1)" output="1" files={["out.csv"]} />))
      .toEqual(["Header", "Panel", "Status", "Tabs", "Title"]);
  });
  it("PackageInfo", async () => {
    const parts = await anatomyParts(<PackageInfo title="react" major currentVersion="18" newVersion="19"
      description="UI library" dependencies={[{ name: "scheduler" }]}>Migration notes</PackageInfo>);
    expect(parts).toEqual(["Change", "Content", "Dependencies", "Description", "Name", "Version"]);
  });

  it("Subagent", async () => {
    expect(await anatomyParts(<Subagent title="Reviewed" detail="3s" model="Sonnet" task="Check logs" report="Passed" defaultOpen>
      <ToolCall title="Read logs" /></Subagent>))
      .toEqual(["Content", "Detail", "Details", "Indicator", "Leading", "Line", "Report", "Steps", "Task", "Title"]);
  });
  it("Plan", async () => {
    expect(await anatomyParts(<Plan title="Fix the failing build" steps={[{ title: "Read the logs" }, { title: "Fix the type error", running: true }]} />))
      .toEqual(["Content", "Detail", "Indicator", "Leading", "Line", "Step", "Title"]);
  });
  it("Queue", async () => {
    expect(await anatomyParts(<Queue running items={[{ title: "Read the sources" }, { title: "Checking", running: true }]} />))
      .toEqual(["Item", "List", "Section"]);
  });
  it("Task", async () => {
    expect(await anatomyParts(<Task icon="search" title="Found files" detail="1 file" steps={[{ title: "Read button.tsx" }]} defaultOpen />))
      .toEqual(["Content", "Detail", "Indicator", "Leading", "Line", "Step", "Title"]);
  });

  it("ChainOfThought", async () => {
    expect(await anatomyParts(<ChainOfThought title="Checked" detail="2s" defaultOpen><ToolCall title="Read file" /></ChainOfThought>))
      .toEqual(["Content", "Detail", "Indicator", "Leading", "Line", "Steps", "Title"]);
  });
  it("Sources", async () => {
    expect(await anatomyParts(<Sources defaultOpen items={[{ href: "https://react.dev" }]} />))
      .toEqual(["Content", "Indicator", "Leading", "Line", "Title"]);
  });

  it("MessageBranch", async () => {
    expect(await anatomyParts(<MessageBranch>{["First", "Second"]}</MessageBranch>)).toEqual(["Count", "Next", "Previous", "Selector", "Version"]);
  });
  it("Checkpoint", async () => {
    expect(await anatomyParts(<Checkpoint title="Button renamed" onRestore={() => {}} />)).toEqual(["Label", "Restore", "Row"]);
  });

  it("Confirmation", async () => {
    expect(await anatomyParts(<Confirmation title="Clear the build?" description="Deletes generated files." />))
      .toEqual(["Actions", "Description", "Frame", "Leading", "Title"]);
  });

  it("SpeechInput", async () => {
    expect(await anatomyParts(<SpeechInput listening />)).toEqual(["Button", "Glyph", "Ring"]);
  });
  it("AudioPlayer", async () => {
    expect(await anatomyParts(<AudioPlayer duration={12} showSkip showMute showVolume />))
      .toEqual(["Back", "Forward", "Length", "Mute", "Play", "Player", "Seek bar", "Time", "Volume"]);
  });
  it("Transcription", async () => {
    const segments = ["Hello", "and", "welcome"].map((text, index) => ({ text, startSecond: index, endSecond: index + 1 }));
    expect(await anatomyParts(<Transcription segments={segments} currentTime={1} maxLines={2} />))
      .toEqual(["Current", "Past", "Scroll box", "Transcript", "Upcoming"]);
  });
  it("ToolCall", async () => {
    expect(await anatomyParts(<ToolCall title="Ran tests" detail="2s" input={{ all: true }} output="Passed" defaultOpen />))
      .toEqual(["Content", "Detail", "Indicator", "Leading", "Line", "Title"]);
  });

  it("Reasoning", async () => {
    expect(await anatomyParts(<Reasoning detail="12s" defaultOpen>First thought</Reasoning>))
      .toEqual(["Content", "Detail", "Indicator", "Leading", "Line", "Title"]);
  });

  it("TraceLine", async () => {
    expect(await anatomyParts(
      <TraceLine icon="terminal" title="Ran pnpm install" detail="2.1s" defaultOpen><Text>Installed packages</Text></TraceLine>,
    )).toEqual(["Content", "Detail", "Indicator", "Leading", "Line", "Title"]);
  });

  it("CodeBlock", async () => {
    expect(await anatomyParts(<CodeBlock numbered copy filename="Button.tsx" language="tsx" code={"const a = 1;\nconst b = 2;"} />)).toEqual(["Code", "Copy button", "Filename", "Frame", "Line numbers"]);
  });

  it("Carousel", async () => {
    expect(await anatomyParts(<Carousel showArrows showDots />)).toEqual(["Arrow", "Dots", "Slide", "Viewport"]);
  });

  it("Image", async () => {
    expect(await anatomyParts(<Image width={240} height={180} alt="Portrait" source={{ uri: "https://example.com/a.jpg" }} />)).toEqual(["Frame", "Image"]);
  });

  it("Video", async () => {
    expect(await anatomyParts(<Video controls poster={{ uri: "https://example.com/a.jpg" }} source={{ uri: "https://example.com/a.mp4" }} />)).toEqual(["Frame", "Play control", "Poster", "Scrubber"]);
  });

  it("QRCode", async () => {
    expect(await anatomyParts(<QRCode value="https://canvas.nannier.com" />)).toEqual(["Code", "Quiet zone"]);
  });

  it("Calendar", async () => {
    expect(await anatomyParts(<Calendar month="October 2026" daysInMonth={31} startWeekday={4} today={15} selected={26} events={[{ day: 3 }, { day: 26 }]} />)).toEqual(["Day", "Event dot", "Header", "Selected day", "Weekday row"]);
  });

  it("Chat", async () => {
    const messages = [
      { id: "u", role: "user" as const, content: "Can the accent follow our brand hue?" },
      { id: "a", role: "assistant" as const, content: "Yes. Set one hue.", providerIcon: <Text>*</Text> },
    ];
    expect(await anatomyParts(<Chat messages={messages} value="" onChangeText={() => {}} onSend={() => {}} />)).toEqual(["Assistant message", "Avatar", "Composer", "Thread", "User message"]);
  });

  it("Board, with its cards' badges and its drop zones and draggables registering none of theirs", async () => {
    const columns = [{ id: "todo", label: "To do" }, { id: "done", label: "Done" }];
    const items = [
      { id: "1", columnId: "todo", title: "Token audit", badge: "3" },
      { id: "2", columnId: "done", title: "Ship", badge: "5" },
    ];
    expect(await anatomyParts(<Board columns={columns} defaultItems={items} />)).toEqual(["Board", "Card", "Column", "Count"]);
  });

  it("DragDrop registers its first zone and draggable", async () => {
    expect(
      await anatomyParts(
        <DragDropProvider>
          <DropZone id="a" label="A">
            <Draggable id="1"><Text>One</Text></Draggable>
            <Draggable id="2"><Text>Two</Text></Draggable>
          </DropZone>
          <DropZone id="b" label="B">
            <Badge>Not a part</Badge>
          </DropZone>
        </DragDropProvider>,
      ),
    ).toEqual(["Draggable", "Drop zone"]);
  });
});
