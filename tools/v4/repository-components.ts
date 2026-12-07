// Components the repository ships that the vendored v4 hand-off predates, declared once.
//
// The hand-off stays verbatim (tools/v4/README.md), so where such a component sits, how its
// detail page is specified, which tier the Library index tags it with and which card shows
// it on its section page are the repository's own, declared here in the hand-off's forms
// and read by everything that would otherwise take them from the hand-off:
//
//   - tools/v4/derive-detail-specs.ts: the section (room) placement and the detail spec;
//   - tools/v4/derive-showcase.ts: the section page card (REPOSITORY_CARDS);
//   - test/docs-library.test.ts: the tier the Library index tags the component with;
//   - test/detail-presentation.test.ts: the components with no reference presentation.
//
// Each reader throws once the hand-off lists a slug declared here, so a declaration is
// dropped when the hand-off catches up instead of shadowing the hand-off's own. Plain data
// with no import, so the derivations and the unit tests read it without a kit build.
//
// Declare an entry after any repository entry it names in `after`; placement looks up that
// slug in the section as it stands. Declaration order must also match rail order, including
// in REPOSITORY_KEYBOARD. The entries between `chat` and `board` therefore come before
// `flow-editor` and form a chain, each `after` naming its immediate predecessor, starting at
// `chat`. Entries with the same `after` would land in reverse order. Keep the matching
// `docs/src/core/data/components.ts` ENTRIES rows in the same relative order.

/** A tier as the Library index tags it (docs/src/data/tiers.ts `Tier`). */
export type RepositoryTier = "atom" | "molecule" | "organism" | "chart" | "primitive";

/** A detail spec in the hand-off's `CVK.def` form: `k` knobs in the knob DSL, `st` states, `an` anatomy parts, `kb` keyboard pattern, `w` width nature. */
export interface RepositorySpec {
  k?: string;
  st?: string;
  an?: string[];
  /** Props specific to the anatomy specimen. */
  ap?: Record<string, boolean>;
  kb?: string;
  w?: string;
}

export interface RepositoryComponent {
  /** The hand-off section (room) the component is filed under. */
  section: string;
  /** The hand-off component or earlier repository component it follows in that section. */
  after: string;
  /** The props interface its detail page's knobs drive. */
  props: string;
  /** The tier the Library index tags it with (the hand-off's IDX letter for the component's `category`). */
  tier: RepositoryTier;
  spec: RepositorySpec;
}

/** Every post-hand-off component, by URL slug. */
export const REPOSITORY_COMPONENTS: Readonly<Record<string, RepositoryComponent>> = {
  trace: {
    section: "AI",
    after: "chat",
    props: "TraceLineProps",
    tier: "molecule",
    spec: {
      k: "title=Ran pnpm install;detail=2.1s;icon:terminal|search|globe|fileText=terminal;@Status:-|running|error|pending;live?;defaultOpen?1;disabled?",
      st: "-|hover|focus|disabled",
      an: ["Line", "Leading", "Title", "Detail", "Indicator", "Content"],
      kb: "trace",
      w: "fill",
    },
  },
  "message-scroller": {
    section: "AI",
    after: "trace",
    props: "MessageScrollerProps",
    tier: "organism",
    spec: {
      k: "label=Messages;follows?1;showJump?1;streaming?;flush?;list?;@Opens:opensAtStart|-|opensAtAnchor",
      an: ["Viewport", "Row", "Jump button"],
      kb: "message-scroller",
      w: "fill",
    },
  },
  bubble: {
    section: "AI", after: "message-scroller", props: "BubbleProps", tier: "atom",
    spec: { k: "children=Can you rename the button?;@Intent:-|primary|destructive|secondary|outline|ghost;end?1;reactions^=thumbsUp", an: ["Bubble", "Content", "Reactions"], kb: "button", w: "fill" },
  },
  message: {
    section: "AI", after: "bubble", props: "MessageProps", tier: "molecule",
    spec: { k: "author=Assistant;meta=Claude;children=Yes. Set one hue and every token follows.;description=10:42;avatar^=sparkles;footer^=copy;end?;compact?;indent?;streaming?;error?", an: ["Row", "Avatar", "Header", "Body", "Description", "Footer"], kb: "none", w: "fill" },
  },
  attachment: {
    section: "AI", after: "message", props: "AttachmentProps", tier: "molecule",
    spec: { k: "name=research-summary.pdf;description=PDF · 2.4 MB;@State:-|pending|processing|uploading|error;@Size:-|small|tiny;stacked?;icon:fileText|fileImage|fileCode|archive=fileText",
      an: ["Card", "Media", "Name", "Description", "Actions"], kb: "attachment" },
  },
  reasoning: {
    section: "AI",
    after: "attachment",
    props: "ReasoningProps",
    tier: "molecule",
    spec: {
      k: "children=Read the lockfile first and compare it with the manifest.;streaming?;detail=12s;icon:lightbulb|sparkles|search=lightbulb;defaultOpen?1;disabled?",
      st: "-|hover|focus|disabled",
      an: ["Line", "Leading", "Title", "Detail", "Indicator", "Content"],
      kb: "trace",
      w: "fill",
    },
  },
  "tool-call": {
    section: "AI",
    after: "reasoning",
    props: "ToolCallProps",
    tier: "molecule",
    spec: {
      k: "title=Ran git status --short;detail=0.4s;icon:wrench|terminal|search|globe|fileText=terminal;@Status:-|running|error|denied|pending;output=On branch main. Nothing to commit.;ansi?;defaultOpen?1;disabled?",
      st: "-|hover|focus|disabled",
      an: ["Line", "Leading", "Title", "Detail", "Indicator", "Content"],
      kb: "trace",
      w: "fill",
    },
  },
  confirmation: {
    section: "AI",
    after: "tool-call",
    props: "ConfirmationProps",
    tier: "molecule",
    spec: {
      k: "title=Run rm -rf dist?;description=The command runs in this project.;icon:wrench|terminal|trash2|send|globe=terminal;destructive?;@Sending:-|denying|approving;disabled?",
      st: "-|disabled",
      an: ["Frame", "Leading", "Title", "Description", "Actions"],
      kb: "confirmation",
      w: "fill",
    },
  },
  "chain-of-thought": {
    section: "AI",
    after: "confirmation",
    props: "ChainOfThoughtProps",
    tier: "molecule",
    spec: {
      k: "title=Researched in 3 steps;detail=8s;icon:listChecks|search|globe|terminal=listChecks;@Status:-|running|error;defaultOpen?1;disabled?",
      st: "-|hover|focus|disabled",
      an: ["Line", "Leading", "Title", "Detail", "Indicator", "Content", "Steps"],
      kb: "trace",
      w: "fill",
    },
  },
  subagent: {
    section: "AI",
    after: "chain-of-thought",
    props: "SubagentProps",
    tier: "molecule",
    spec: {
      k: "title=Ran the research subagent;detail=48s;icon:bot|users|sparkles=bot;@Status:-|running|error;model=anthropic/claude-sonnet-4.5;task=Find where the cache key is built.;defaultOpen?1;disabled?",
      st: "-|hover|focus|disabled",
      an: ["Line", "Leading", "Title", "Detail", "Indicator", "Content", "Details", "Task", "Steps", "Report"],
      kb: "trace",
      w: "fill",
    },
  },
  task: {
    section: "AI",
    after: "subagent",
    props: "TaskProps",
    tier: "molecule",
    spec: {
      k: "title=Found the project files;detail=3 files;icon:search|fileText|terminal|clipboardList=search;@Status:-|running|error;defaultOpen?1;disabled?",
      st: "-|hover|focus|disabled",
      an: ["Line", "Leading", "Title", "Detail", "Indicator", "Content", "Step"],
      kb: "trace",
      w: "fill",
    },
  },
  plan: {
    section: "AI",
    after: "task",
    props: "PlanProps",
    tier: "molecule",
    spec: {
      k: "title=Fix the failing build;icon:route|listOrdered|listChecks=route;@Status:-|running|error;defaultOpen?;disabled?",
      st: "-|hover|focus|disabled",
      an: ["Line", "Leading", "Title", "Detail", "Indicator", "Content", "Step"],
      kb: "plan",
      w: "fill",
    },
  },
  queue: {
    section: "AI",
    after: "plan",
    props: "QueueProps",
    tier: "molecule",
    spec: {
      k: "todoLabel=To do;completedLabel=Completed;running?1;defaultCompletedOpen?",
      st: "-|hover|focus",
      an: ["Section", "List", "Item"],
      kb: "queue",
      w: "fill",
    },
  },
  checkpoint: {
    section: "AI",
    after: "queue",
    props: "CheckpointProps",
    tier: "molecule",
    spec: { k: "title=Button renamed;restoreLabel=Restore;disabled?", an: ["Row", "Label", "Restore"], kb: "button", w: "fill" },
  },
  sources: {
    section: "AI",
    after: "checkpoint",
    props: "SourcesProps",
    tier: "molecule",
    spec: { k: "defaultOpen?1;disabled?", st: "-|hover|focus|disabled", an: ["Line", "Leading", "Title", "Indicator", "Content"], kb: "trace", w: "fill" },
  },
  "inline-citation": {
    section: "AI",
    after: "sources",
    props: "InlineCitationProps",
    tier: "molecule",
    spec: {
      k: "href=https://react.dev/reference/rsc/server-components;title=Server Components;description=Components that render ahead of time, on the server.;defaultOpen?;disabled?",
      st: "-|hover|focus|open|disabled",
      an: ["Trigger", "Panel", "Title", "Description"],
      ap: { open: true },
      kb: "inline-citation",
    },
  },
  suggestions: {
    section: "AI", after: "inline-citation", props: "SuggestionsProps", tier: "molecule",
    spec: { k: "label=Suggested prompts;wraps?;end?;plain?;disabled?", st: "-|hover|focus|pressed|disabled", an: ["Row", "Suggestion"], kb: "button", w: "fill" },
  },
  "model-selector": {
    section: "AI", after: "suggestions", props: "ModelSelectorProps", tier: "molecule",
    spec: { k: "label=Model;labeled?;defaultOpen?;end?;disabled?", st: "-|focus|open|disabled", an: ["Trigger", "Menu", "Section label", "Item"], kb: "menu" },
  },
  "context-meter": {
    section: "AI", after: "model-selector", props: "ContextMeterProps", tier: "molecule",
    spec: {
      k: "used#0..128000=10660;limit#1000..200000=128000;@State:-|warning|full;defaultOpen?;disabled?",
      st: "-|hover|focus|open|disabled", an: ["Trigger", "Panel", "Title"], ap: { open: true }, kb: "context-meter",
    },
  },
  "message-branch": {
    section: "AI", after: "context-meter", props: "MessageBranchProps", tier: "molecule",
    spec: { k: "loop?;end?;disabled?", st: "-|disabled", an: ["Version", "Selector", "Previous", "Count", "Next"], kb: "button", w: "fill" },
  },
  persona: {
    section: "AI",
    after: "message-branch",
    props: "PersonaProps",
    tier: "atom",
    spec: {
      k: "children=Listening;@State:listening|-|thinking|speaking|asleep;@Size:-|small|large;stacked?;decorative?",
      an: ["Halo", "Ripples", "Body", "Label"],
      kb: "none",
    },
  },
  "open-in-chat": {
    section: "AI", after: "persona", props: "OpenInChatProps", tier: "molecule",
    spec: { k: "children=Open in chat;prompt=How do I rebrand Canvas with one hue?;copy?;defaultOpen?;end?;disabled?", an: ["Trigger", "Menu", "Item"], kb: "menu" },
  },
  terminal: {
    section: "AI", after: "open-in-chat", props: "TerminalProps", tier: "molecule",
    spec: {
      k: "command=pnpm lint;@Status:-|running|error|pending;exitCode#0..2=1;detail=1.2s;output=Unused import;latest?;ansi?;copy?;disabled?",
      st: "-|hover|focus|disabled", an: ["Line", "Leading", "Title", "Detail", "Indicator", "Content"], kb: "terminal", w: "fill",
    },
  },
  "stack-trace": {
    section: "AI",
    after: "terminal",
    props: "StackTraceProps",
    tier: "molecule",
    spec: {
      k: "message=TypeError: Cannot read properties of undefined (reading 'email');detail=seed_database;defaultOpen?1;copy?;disabled?",
      st: "-|hover|focus|disabled",
      an: ["Line", "Leading", "Title", "Detail", "Indicator", "Content"],
      kb: "stack-trace",
      w: "fill",
    },
  },
  "test-results": {
    section: "AI", after: "stack-trace", props: "TestResultsProps", tier: "molecule",
    spec: {
      k: "command=pnpm test;@Status:-|running|error;detail=3.4s;ansi?;copy?;disabled?",
      st: "-|hover|focus|disabled", an: ["Line", "Leading", "Title", "Detail", "Indicator", "Content"],
      kb: "test-results", w: "fill",
    },
  },
  commit: {
    section: "AI", after: "test-results", props: "CommitProps", tier: "molecule",
    spec: {
      k: "message=Fix the login redirect loop;hash=a1b2c3d4e5f60718293a4b5c6d7e8f9012345678;author=Ada Lovelace;time=2 hours ago;meta=;copy?1;defaultOpen?1;disabled?",
      st: "-|hover|focus|disabled", an: ["Card", "Header", "Message", "Metadata", "Copy button", "Chevron", "File list", "File row"], kb: "commit", w: "fill",
    },
  },
  "file-tree": {
    section: "AI", after: "commit", props: "FileTreeProps", tier: "molecule",
    spec: { k: "label=Files changed;collapsed?", st: "-|hover|focus",
      an: ["Tree", "Folder row", "Chevron", "Glyph", "Name", "File row", "Status"], kb: "file-tree", w: "fill" },
  },
  "package-info": {
    section: "AI",
    after: "file-tree",
    props: "PackageInfoProps",
    tier: "molecule",
    spec: {
      k: "title=react;@Change:-|major|minor|patch|added|removed;compact?;currentVersion=18.2.0;newVersion=19.0.0;description=The library for web and native user interfaces.",
      an: ["Name", "Change", "Version", "Description", "Dependencies", "Content"],
      kb: "none",
      w: "fill",
    },
  },
  "environment-variables": {
    section: "AI", after: "package-info", props: "EnvironmentVariablesProps", tier: "molecule",
    spec: {
      k: "title=Environment variables;defaultShowValues?;copy?1;@Copies:-|copiesExport|copiesName",
      st: "-|focus", an: ["Title", "Show values", "Row", "Name", "Required", "Value", "Copy"],
      kb: "environment-variables", w: "fill",
    },
  },
  "sandbox-run": {
    section: "AI", after: "environment-variables", props: "SandboxRunProps", tier: "organism",
    spec: { k: "title=analyze.py;@Status:-|error|running|pending;collapsed?;copy?;disabled?", st: "-|focus|disabled",
      an: ["Header", "Title", "Status", "Tabs", "Panel"], kb: "sandbox-run", w: "fill" },
  },
  "generated-image": {
    section: "AI", after: "sandbox-run", props: "GeneratedImageProps", tier: "molecule",
    spec: { k: "alt=An abstract field of drifting colour;src=/video-sample.jpg;@Status:-|running|error;contain?", an: ["Frame", "Placeholder", "Image", "Error"], kb: "none", w: "fill" },
  },
  artifact: {
    section: "AI", after: "generated-image", props: "ArtifactProps", tier: "organism",
    spec: { k: "title=Release notes;description=Updated 1 minute ago;streaming?;flush?", st: "-|focus|streaming",
      an: ["Panel", "Header", "Title", "Description", "Actions", "Close", "Content"], kb: "artifact", w: "fill" },
  },
  "agent-card": {
    section: "AI", after: "artifact", props: "AgentCardProps", tier: "organism",
    spec: { k: "title=Research agent;model=claude-sonnet-4;detail=2 tools;single?;disabled?", st: "-|focus|disabled",
      an: ["Card", "Header", "Name", "Model", "Instructions", "Tools", "Output"], kb: "agent-card", w: "fill" },
  },
  "schema-display": {
    section: "AI", after: "agent-card", props: "SchemaDisplayProps", tier: "organism",
    spec: { k: "method=POST;path=/projects/{projectId}/tasks;description=Create a task in a project.;collapsed?", an: ["Card", "Header", "Method", "Path", "Description", "Section", "Field", "Example"], kb: "schema-display", w: "fill" },
  },
  "code-editor": {
    section: "AI", after: "schema-display", props: "CodeEditorProps", tier: "molecule",
    spec: { k: "filename=theme.ts;language:ts|json|css|python=ts;numbered?1;copy?1;wrap?;compact?;flush?;readOnly?;disabled?", st: "-|focus|disabled", an: ["Frame", "Header", "Title", "Copy button", "Gutter", "Code"], kb: "code-editor", w: "fill" },
  },
  "web-preview": {
    section: "AI", after: "code-editor", props: "WebPreviewProps", tier: "organism",
    spec: { k: "defaultUrl=https://example.com;accessibilityLabel=Preview;console?1;openInBrowser?1;streaming?;headerless?;flush?;scriptless?", an: ["Frame", "Toolbar", "Back", "Forward", "Reload", "Address", "Page", "Console toggle", "Console line"], kb: "web-preview", w: "fill" },
  },
  sandbox: {
    section: "AI", after: "web-preview", props: "SandboxProps", tier: "organism",
    spec: { k: "@Arrangement:-|stacked|tabbed;console?1;numbered?;wrap?;readOnly?;rows#6..24=14", an: ["Frame", "File tabs", "Editor", "Preview header", "Run again", "Preview"], kb: "sandbox", w: "fill" },
  },
  transcription: {
    section: "AI", after: "sandbox", props: "TranscriptionProps", tier: "molecule",
    spec: { k: "currentTime#0..12=4;maxLines#2..8=4;label=Transcript", st: "-|hover|focus", an: ["Transcript", "Past", "Current", "Upcoming", "Scroll box"], kb: "transcription", w: "fill" },
  },
  "audio-player": {
    section: "AI",
    after: "transcription",
    props: "AudioPlayerProps",
    tier: "molecule",
    spec: {
      k: "accessibilityLabel=Voice note;showSkip?1;showMute?1;showVolume?;remaining?;seekOffset#5..30=10",
      st: "-|hover|focus",
      an: ["Player", "Play", "Back", "Forward", "Time", "Seek bar", "Length", "Mute", "Volume"],
      kb: "audio-player",
      w: "fill",
    },
  },
  "voice-selector": {
    section: "AI", after: "audio-player", props: "VoiceSelectorProps", tier: "organism",
    spec: { k: "accessibilityLabel=Voice;placeholder=Select a voice;@Size:-|small|large;block?;disabled?", st: "-|hover|focus|disabled", an: ["Trigger", "Panel", "Preview"], kb: "voice-selector" },
  },
  "speech-input": {
    section: "AI", after: "voice-selector", props: "SpeechInputProps", tier: "molecule",
    spec: { k: "@Intent:-|secondary|outline|ghost;@Size:-|small|large;listening?;processing?;denied?;unsupported?;disabled?",
      st: "-|hover|focus|disabled", an: ["Button", "Glyph", "Ring"], kb: "button" },
  },
  "mic-selector": {
    section: "AI", after: "speech-input", props: "MicSelectorProps", tier: "organism",
    spec: { k: "accessibilityLabel=Microphone;placeholder=Select microphone;@Size:-|small|large;askPermission?;denied?;unsupported?;block?;disabled?", st: "-|hover|focus|disabled", an: ["Trigger", "Level", "Panel"], kb: "mic-selector" },
  },
  "flow-editor": {
    section: "Surfaces & data",
    after: "board",
    props: "FlowEditorProps",
    tier: "organism",
    spec: { k: "label=Delivery workflow;readOnly?;freePlacement?;showZoom?", an: ["Toolbar", "Canvas", "Node", "Port", "Edge", "Edge label"], kb: "flow-editor", w: "fill" },
  },
};

/** Keyboard patterns for REPOSITORY_COMPONENTS, as [keys, effect] rows (the hand-off's K.KB form). */
export const REPOSITORY_KEYBOARD: Readonly<Record<string, readonly (readonly [string, string])[]>> = {
  plan: [
    ["Tab · Shift+Tab", "Moves to the plan line and the controls in its open content. Steps are skipped."],
    ["Enter · Space", "Opens or folds the plan"],
  ],
  confirmation: [
    ["Tab · Shift+Tab", "Moves between Deny, Approve and surrounding controls"],
    ["Enter · Space", "Gives the focused button's answer"],
  ],
  trace: [
    ["Tab · Shift+Tab", "Moves to the next or previous interactive line and into an open line's content"],
    ["Enter · Space", "Opens or folds an expandable line or activates a press line"],
    ["Enter", "Follows a link line"],
  ],
  attachment: [
    ["Tab · Shift+Tab", "Moves between the card body and its actions"],
    ["Enter", "Opens a file or activates the focused action"],
    ["Space", "Presses a focused button"],
    ["Arrow keys", "Scroll a focused group"],
  ],
  sandbox: [
    ["Tab · Shift+Tab", "Move between the files, editor, Run again and preview controls"],
    ["Arrow keys · Home · End", "Move between file tabs or views"],
    ["Tab in the editor", "Indents. Escape then Tab leaves the editor"],
    ["Enter · Space", "Press Run again"],
  ],
  "stack-trace": [
    ["Tab · Shift+Tab", "Moves through the failed line, its open content and interactive frames"],
    ["Enter · Space", "Opens or folds the failed line or the framework frames"],
    ["Enter", "Follows a frame’s link"],
    ["← →", "Scrolls overflowing framework frames when the code is focused"],
  ],
  "test-results": [
    ["Tab · Shift+Tab", "Moves between the run, suites and failed tests that open, and into an open error"],
    ["Enter · Space", "Opens or folds the run, a suite or a failed test"],
    ["↑ ↓", "Scrolls the focused error"],
  ],
  commit: [
    ["Tab · Shift+Tab", "Moves through the header, copy button and additional actions"],
    ["Enter · Space", "Toggles the focused disclosure or presses the focused action"],
  ],
  "file-tree": [
    ["Tab · Shift+Tab", "Enters on the picked file or the first row, and leaves the tree"],
    ["ArrowUp · ArrowDown", "Moves to the previous or next visible row"],
    ["ArrowRight", "Opens a folder or moves to its first child"],
    ["ArrowLeft", "Closes a folder or moves to its parent"],
    ["Home · End", "Moves to the first or last visible row"],
    ["Enter · Space", "Toggles a folder or picks a file"],
  ],
  "environment-variables": [
    ["Tab · Shift+Tab", "Moves between the Show values switch and each row’s copy button"],
    ["Space · Enter", "Shows or hides all values from the switch, or copies the focused row"],
  ],
  "sandbox-run": [
    ["Tab · Shift+Tab", "Moves between the header, selected tab, panel controls and capped scroll area"],
    ["Enter · Space", "Opens or folds the run on the header and selects a focused tab"],
    ["Arrow Left · Arrow Right", "Moves between tabs and shows each panel"],
    ["Home · End", "Shows the first or last tab"],
  ],
  artifact: [
    ["Tab · Shift+Tab", "Move between Copy, document actions, Close and overflowing content"],
    ["Enter · Space", "Press the focused action"], ["Arrow keys", "Scroll the focused content"], ["Escape", "Hide the open tooltip"],
  ],
  "agent-card": [["Tab · Shift+Tab", "Move through header actions, tools and schema controls"], ["Enter · Space", "Toggle the focused tool or press an action"], ["Arrow keys", "Scroll a focused schema that overflows"]],
  "schema-display": [["Tab · Shift+Tab", "Move between sections, expandable fields and the example"], ["Enter · Space", "Toggle the focused section or field"], ["Arrow keys", "Scroll a focused example that overflows"]],
  "code-editor": [["Tab", "Indent to the next stop or indent selected lines"], ["Shift+Tab", "Outdent the selected lines"], ["Enter", "Continue indentation"], ["Esc, then Tab", "Leave the editor"]],
  "web-preview": [
    ["Tab · Shift+Tab", "Moves through the toolbar, address, page and console"],
    ["Enter", "Opens the typed address or reloads the current address"],
    ["Esc", "Restores the open address in the field"],
    ["Enter · Space", "Presses a button or the console toggle"],
  ],
  "message-scroller": [
    ["Tab · Shift+Tab", "Focus the overflowing transcript, its controls and the visible jump button"],
    ["Arrow Up · Arrow Down", "Scroll a short step"],
    ["Page Up · Page Down · Space", "Scroll about one view"],
    ["Home · End", "Scroll to the oldest or newest loaded row"],
    ["Enter · Space", "Activate the focused jump button"],
  ],
  queue: [
    ["Tab · Shift+Tab", "Moves between section lines, described items in open sections and overflowing capped lists"],
    ["Enter · Space", "Opens or folds the focused section or item"],
    ["Arrow keys · Page Up · Page Down · Home · End", "Scroll the focused capped list"],
  ],
  "mic-selector": [
    ["Enter · Space", "Opens the list and focuses search on a fine pointer"],
    ["Type", "Filters by device name and USB ID"],
    ["ArrowUp · ArrowDown", "Moves the highlighted device"],
    ["Enter", "Picks the device or requests access from the permission row"],
    ["Escape", "Closes and returns focus to the trigger"],
  ],
  "voice-selector": [
    ["Enter · Space", "Opens the list from the trigger"],
    ["Type", "Filters by name, attributes and keywords"],
    ["ArrowUp · ArrowDown", "Moves the highlighted voice"],
    ["Enter", "Picks the highlighted voice and closes"],
    ["Tab", "Moves between options and preview buttons"],
    ["Enter · Space on a preview", "Plays or pauses the sample"],
    ["Escape", "Closes and returns focus to the trigger"],
  ],
  "audio-player": [
    ["Tab · Shift+Tab", "Moves through the controls; the seek bar once the length is known"],
    ["K · Space", "Plays or pauses (Space on the Play button)"],
    ["J · L", "Moves back or forward by the seek offset"],
    ["M", "Mutes or unmutes"],
    ["← →", "Moves 5 seconds from a button, 1 second on the seek bar"],
    ["↑ ↓", "Changes the volume 5 percent from a button"],
    ["Home · End", "Goes to the start or the end"],
  ],
  transcription: [
    ["Tab · Shift+Tab", "Moves into and out of the transcript"],
    ["← →", "Moves to the previous or next segment"],
    ["Home · End", "Moves to the first or last segment"],
    ["Enter · Space", "Seeks to the focused segment"],
  ],
  "context-meter": [
    ["Tab · Shift+Tab", "Focus the meter to preview the breakdown on hover-capable devices"],
    ["Enter · Space", "Open the breakdown when closed"],
    ["Escape", "Close the breakdown and return focus to the meter"],
  ],
  "inline-citation": [
    ["Tab · Shift+Tab", "Moves between citations and previews a focused link"],
    ["Enter", "Opens the page, or the source card where the chip is a button"],
    ["Escape", "Closes the source card"],
  ],
  terminal: [
    ["Tab · Shift+Tab", "Moves to a command with output, its copy control and its overflowing log"],
    ["Enter · Space", "Opens or folds the output"],
    ["↑ ↓", "Scrolls the focused output"],
  ],
  "flow-editor": [["Tab · Shift+Tab", "Moves between the toolbar, the canvas and each card"], ["Arrow keys", "Move the focused card one grid step; on the canvas, pan the view"], ["Delete · Backspace", "Removes the selected card or edge"], ["+ · -", "Zooms the canvas in or out"], ["0", "Fits the whole graph in view"], ["Escape", "Clears the selection"]],
};

/**
 * A section page card the repository adds for post-hand-off components, in the form of a
 * hand-off card (`<div id="c-...">` in `Canvas v4.0.0 <Section>.dc.html`). It joins the
 * card grid of the card it follows and takes that card's tile floor, frame (inset, gap,
 * header rhythm) and subsection, so only what the card itself says is declared here.
 */
export interface RepositoryCard {
  /** The card id (`c-<slug>`): its anchor and its `showcase-<id>` test id. */
  id: string;
  /** The section page, by its rooms id (tools/v4/derive-showcase.ts `SECTION_PAGES`). */
  page: string;
  /** The hand-off card or earlier repository card it follows on that page. */
  after: string;
  /** The components its chips link to, each one declared in REPOSITORY_COMPONENTS. */
  links: readonly string[];
  /** The header row's left and right labels. */
  title: string;
  meta: string;
  /** The card spans the whole row (`grid-column: 1 / -1`). */
  full: boolean;
  /** The names the card's subsection header appends to the components it lists. */
  groupNames?: readonly string[];
}

/** Every repository card, in page order. */
export const REPOSITORY_CARDS: readonly RepositoryCard[] = [
  {
    id: "c-agent-trace",
    page: "ai",
    after: "c-chat",
    links: ["trace", "reasoning", "tool-call", "confirmation", "chain-of-thought", "subagent", "task", "plan", "queue", "checkpoint", "sources", "inline-citation"],
    title: "Agent trace",
    meta: "live · steps fold when done",
    full: false,
  },
  {
    id: "c-conversation",
    page: "ai",
    after: "c-agent-trace",
    links: ["message-scroller", "bubble", "message", "attachment", "suggestions", "model-selector", "context-meter", "message-branch", "persona", "open-in-chat"],
    title: "Conversation",
    meta: "anchor · follow · prepend · jump",
    full: false,
  },
  {
    id: "c-agent-output",
    page: "ai",
    after: "c-conversation",
    links: ["terminal", "stack-trace", "test-results", "commit", "file-tree", "package-info", "environment-variables", "sandbox-run", "generated-image", "artifact", "agent-card", "schema-display", "code-editor", "web-preview", "sandbox"],
    title: "Agent output",
    meta: "command output · dependency changes",
    full: false,
  },
  {
    id: "c-voice",
    page: "ai",
    after: "c-agent-output",
    links: ["transcription", "audio-player", "voice-selector", "speech-input", "mic-selector"],
    title: "Voice",
    meta: "follows the time · tap to seek",
    full: false,
  },
  {
    id: "c-agent-workflow",
    page: "ai",
    after: "c-voice",
    links: ["flow-editor"],
    title: "Agent workflow",
    meta: "branching run · connections · zoom",
    full: true,
  },
  {
    id: "c-flow-editor",
    page: "data",
    after: "c-board",
    links: ["flow-editor"],
    title: "FlowEditor",
    meta: "read only · pan · zoom · select",
    full: true,
    groupNames: ["FlowEditor"],
  },
];
