import { describe, it, expect, afterEach } from "bun:test";
import { render, cleanup, screen } from "@testing-library/react";
import { createElement, type ReactNode } from "react";
import { Text } from "react-native";
import { join } from "node:path";
import { Glob } from "bun";
import { ThemeProvider } from "../src/style/theme.tsx";

// Skin smoke test: the floor every per-OS entry (*.ios.tsx / *.android.tsx) is held to.
// Many component suites load their native entries for behaviour (phone-input,
// checkbox-idiom, the touch-target and focus suites, ...), but each covers its own
// component; this table mounts EVERY component a platform entry exports, so a skin that
// references a missing token, mis-shapes a StyleSheet, or throws at render on iOS or
// Android alone fails here even when no behaviour test loads it. Each row runs on the
// web build too. The guard at the bottom keeps the table complete: a component exported
// from a platform entry with no row (a new export, or a re-export such as BadgeGroup
// or the Card parts) fails it.
//
// Data-driven: one row per exported component, keyed by its directory + file base +
// export name, with the minimal props needed to render its body. We import the skin
// file by a variable path (../src/<dir>/<file>.<platform>.tsx); bun resolves the
// react-native -> react-native-web alias transitively through the dynamic import,
// exactly as the static suites get it, and renders with React.createElement so a
// single loop covers every mount without hand-writing each JSX case.
//
// Deliberately NOT a row: `useToast` (a hook, not a renderable component; it is
// exercised via ToastProvider below and in components-extra.test.tsx), and the
// helpers and constants the entries re-export beside their components (gridColumns,
// FLUID, PHONE_COUNTRIES), which the guard does not count as components. StackedBar,
// Gauge, and Heatmap live in the platform-neutral charts-viz.tsx but are re-exported
// from the charts skin files, so importing them through the skin still loads and
// mounts them per platform.

afterEach(cleanup);

/** Wrap raw strings in <Text> so View-only panels (Drawer, ToastProvider) are legal RN. */
const txt = (s: string) => createElement(Text, null, s);
const noop = () => {};

type Kids = ReactNode | ((mod: Record<string, unknown>) => ReactNode);

interface SkinCase {
  /** Exported symbol to render (also the test's display name unless `label` is set). */
  name: string;
  /** Display name, when two rows exercise the same export in different shapes. */
  label?: string;
  /** Component directory under src/, e.g. "atoms/avatar". */
  dir: string;
  /** File base name — the part before `.ios.tsx` / `.android.tsx`. */
  file: string;
  /** Minimal props satisfying the component's required props and rendering a body. */
  props?: Record<string, unknown>;
  /** Children; a function receives the resolved module (for AvatarGroup's Avatars). */
  children?: Kids;
}

const CASES: SkinCase[] = [
  // ---- atoms ----
  { name: "Avatar", dir: "atoms/avatar", file: "avatar", children: "AB" },
  // The `tiny` (24px) step the identity pill is built around: its own labelType
  // row on every skin, so a missing one throws here instead of at a call site.
  { name: "Avatar", label: "Avatar (tiny)", dir: "atoms/avatar", file: "avatar", props: { tiny: true }, children: "AB" },
  {
    name: "AvatarGroup",
    dir: "atoms/avatar",
    file: "avatar",
    props: { max: 2 },
    children: (mod) => [
      createElement(mod.Avatar as never, { key: "a" }, "AB"),
      createElement(mod.Avatar as never, { key: "b" }, "CD"),
      createElement(mod.Avatar as never, { key: "c" }, "EF"),
    ],
  },
  {
    // Opened, so the per-OS pill AND the menu it drives both mount on each platform.
    name: "AvatarMenu",
    dir: "atoms/avatar",
    file: "avatar",
    props: {
      open: true,
      name: "Rachel Chen",
      email: "rachel@example.com",
      items: [{ label: "Profile" }, { label: "Sign out", destructive: true }],
    },
  },
  { name: "Message", dir: "molecules/message", file: "message", props: { author: "Oliver", description: "Read", copyValue: "Hello" }, children: "Hello" },
  { name: "MessageGroup", dir: "molecules/message", file: "message", children: mod => createElement(mod.Message as never, {}, "Hi") },
  { name: "Bubble", dir: "atoms/bubble", file: "bubble", children: "Hello" },
  { name: "BubbleGroup", dir: "atoms/bubble", file: "bubble", children: (mod) => [
    createElement(mod.Bubble as never, { key: "a" }, "Hi"), createElement(mod.Bubble as never, { key: "b" }, "Hello"),
  ] },
  { name: "Badge", dir: "atoms/badge", file: "badge", children: "New" },
  {
    // Layout-only and re-exported unchanged, but it is the platform entry's export, so a
    // dropped re-export on one platform fails here.
    name: "BadgeGroup",
    dir: "atoms/badge",
    file: "badge",
    props: { accessibilityLabel: "Roles" },
    children: (mod) => [
      createElement(mod.Badge as never, { key: "a" }, "Admin"),
      createElement(mod.Badge as never, { key: "b", success: true }, "Active"),
    ],
  },
  { name: "Breadcrumb", dir: "atoms/breadcrumb", file: "breadcrumb", props: { items: ["Home", "Library", "Data"] } },
  { name: "BreadcrumbItem", dir: "atoms/breadcrumb", file: "breadcrumb", props: { current: true }, children: "Home" },
  { name: "ButtonGroup", dir: "atoms/button-group", file: "button-group", props: { items: ["Day", "Week", "Month"], active: 0 } },
  { name: "Button", dir: "atoms/button", file: "button", children: "Save" },
  { name: "Checkbox", dir: "atoms/checkbox", file: "checkbox", props: { checked: false, description: "Secondary line" }, children: "Accept" },
  { name: "Suggestions", dir: "molecules/suggestions", file: "suggestions", props: { label: "Prompts", onSelect: noop },
    children: mod => [createElement(mod.Suggestion as never, { key: "a" }, "Draft a reply"), createElement(mod.Suggestion as never, { key: "b" }, "Explain the error")] },
  { name: "Suggestion", dir: "molecules/suggestions", file: "suggestions", children: "Draft a reply" },
  { name: "Chip", dir: "atoms/chip", file: "chip", children: "Filter" },
  {
    // Re-exported unchanged on every platform, but each entry's own export, so a dropped
    // re-export fails here; its chips are that entry's own Chip.
    name: "ChipGroup",
    dir: "atoms/chip",
    file: "chip",
    props: { label: "Plan", defaultValue: "pro" },
    children: (mod) => [
      createElement(mod.Chip as never, { key: "a", value: "free" }, "Free"),
      createElement(mod.Chip as never, { key: "b", value: "pro" }, "Pro"),
    ],
  },
  { name: "Autocomplete", dir: "atoms/autocomplete", file: "autocomplete", props: { options: ["Apple", "Banana"], open: true, label: "Fruit", required: true } },
  { name: "Divider", dir: "atoms/divider", file: "divider" },
  { name: "OpenInChat", dir: "molecules/open-in-chat", file: "open-in-chat", props: { prompt: "Hello" } },
  { name: "ModelSelector", dir: "molecules/model-selector", file: "model-selector", props: { options: [{ value: "a", label: "Alpha" }, { value: "b", label: "Beta" }] } },
  { name: "ContextMeter", dir: "molecules/context-meter", file: "context-meter", props: { used: 10660, limit: 128000 } },
  { name: "Dropdown", dir: "atoms/dropdown", file: "dropdown", props: { label: "Menu", items: [{ label: "One" }, { label: "Two" }] } },
  { name: "Emblem", dir: "atoms/emblem", file: "emblem", props: { label: "AB", primary: true } },
  { name: "Icon", dir: "atoms/icon", file: "icon", props: { check: true } },
  { name: "InputOTP", dir: "atoms/input-otp", file: "input-otp", props: { value: "12", length: 6, onChangeText: noop } },
  { name: "Input", dir: "atoms/input", file: "input", props: { placeholder: "Email" } },
  { name: "Kbd", dir: "atoms/kbd", file: "kbd", children: "K" },
  { name: "Row", dir: "atoms/layout", file: "layout", children: txt("row") },
  { name: "Column", dir: "atoms/layout", file: "layout", children: txt("col") },
  // A capped, padded measure, so the step and the gutter both read the native skin.
  { name: "Container", dir: "atoms/container", file: "container", props: { sm: true, pad: true }, children: txt("Contained") },
  {
    // A tile floor and a column cap, with one wide tile, so the measured cells mount.
    name: "Grid",
    dir: "atoms/grid",
    file: "grid",
    props: { minTileWidth: 160, columns: 3 },
    children: (mod) => [
      createElement(mod.GridItem as never, { key: "a" }, txt("Tile A")),
      createElement(mod.GridItem as never, { key: "b", wide: true }, txt("Tile B")),
      createElement(mod.GridItem as never, { key: "c" }, txt("Tile C")),
    ],
  },
  { name: "GridItem", dir: "atoms/grid", file: "grid", children: txt("Lone tile") },
  { name: "Listbox", dir: "atoms/listbox", file: "listbox", props: { items: [{ label: "One", selected: true }, { label: "Two" }] } },
  { name: "Listbox", label: "Listbox multi", dir: "atoms/listbox", file: "listbox", props: { multi: true, accessibilityLabel: "Teams", items: [{ label: "One", selected: true }, { label: "Two" }] } },
  { name: "Stepper", dir: "atoms/stepper", file: "stepper", props: { value: 3, min: 0, max: 10, onChange: noop } },
  { name: "Pagination", dir: "atoms/pagination", file: "pagination", props: { page: 1, total: 5, onChange: noop } },
  // `inline` renders the popover card body directly (no trigger click needed).
  { name: "InlineCitation", dir: "molecules/inline-citation", file: "inline-citation", props: { href: "https://react.dev", title: "React" } },
  { name: "MicSelector", dir: "organisms/mic-selector", file: "mic-selector", props: { defaultOpen: true, askPermission: true, level: 0.4, devices: [{ deviceId: "a", label: "Studio (046d:0ab7)" }, { deviceId: "b", label: "" }] } },
  { name: "VoiceSelector", dir: "organisms/voice-selector", file: "voice-selector", props: { defaultOpen: true, defaultValue: "a", voices: [{ value: "a", label: "Alloy" }, { value: "b", label: "Nova" }], onPreview: () => {} } },
  { name: "Popover", dir: "atoms/popover", file: "popover", props: { inline: true, title: "Title", description: "Body", actionLabel: "OK" } },
  { name: "Progress", dir: "atoms/progress", file: "progress", props: { value: 0.6 } },
  { name: "QRCode", dir: "atoms/qrcode", file: "qrcode", props: { value: "https://example.com" } },
  { name: "Video", dir: "atoms/video", file: "video", props: { source: { uri: "https://example.com/clip.mp4" }, controls: true } },
  { name: "Radio", dir: "atoms/radio", file: "radio", props: { checked: false }, children: "Option" },
  {
    // The group builds from the Radio skin, so iOS mounts its checkmark list section here.
    name: "RadioGroup",
    dir: "atoms/radio",
    file: "radio",
    props: { defaultValue: "a", label: "Letter" },
    children: (mod) => [
      createElement(mod.Radio as never, { key: "a", value: "a" }, "A"),
      createElement(mod.Radio as never, { key: "b", value: "b" }, "B"),
    ],
  },
  { name: "Reveal", dir: "atoms/reveal", file: "reveal", children: txt("Revealed content") },
  { name: "Select", dir: "atoms/select", file: "select", props: { options: ["A", "B", "C"], value: "A", open: true, label: "Letter", required: true } },
  { name: "Skeleton", dir: "atoms/skeleton", file: "skeleton" },
  { name: "Slider", dir: "atoms/slider", file: "slider", props: { value: 40, min: 0, max: 100 } },
  { name: "Sparkline", dir: "charts/sparkline", file: "sparkline", props: { values: [1, 3, 2, 5, 4, 6] } },
  { name: "Persona", dir: "atoms/persona", file: "persona", props: { listening: true }, children: "Listening" },
  { name: "Spinner", dir: "atoms/spinner", file: "spinner" },
  // `value` + `detail` render both mono label lines alongside the block.
  { name: "Swatch", dir: "atoms/swatch", file: "swatch", props: { color: "#4f39f6", value: "--primary", detail: "oklch(0.511 0.262 276.966)" }, children: "primary" },
  { name: "Switch", dir: "atoms/switch", file: "switch", props: { checked: true }, children: "Wi-Fi" },
  { name: "Textarea", dir: "atoms/textarea", file: "textarea", props: { placeholder: "Notes", label: "Notes", required: true, rows: 3 } },
  // `open` renders the tip bubble body.
  { name: "Tooltip", dir: "atoms/tooltip", file: "tooltip", props: { label: "Tip", trigger: "Hover", open: true } },
  { name: "Typography", dir: "atoms/typography", file: "typography", props: { h1: true }, children: "Heading" },

  // ---- molecules ----
  // `card` + a per-item `description` + `defaultValue` exercise the card-surface
  // and stacked-label skin fields with an open panel on both native skins.
  { name: "Accordion", dir: "molecules/accordion", file: "accordion", props: { card: true, items: [{ key: "a", title: "Section A", description: "Secondary line", content: "Body A" }], defaultValue: "a" } },
  { name: "ActionPanel", dir: "molecules/action-panels", file: "action-panels", props: { title: "Delete project", description: "This cannot be undone.", actionLabel: "Delete", destructive: true } },
  { name: "AlertDialog", dir: "molecules/alert-dialog", file: "alert-dialog", props: { open: true, title: "Are you sure?", description: "This deletes the record.", confirmLabel: "Delete", cancelLabel: "Cancel" } },
  { name: "Alert", dir: "molecules/alert", file: "alert", props: { title: "Heads up", description: "Your trial ends soon.", info: true } },
  { name: "Card", dir: "molecules/card", file: "card", props: { title: "Card", description: "Subtitle", body: "Body copy", footer: "Footer" } },
  // The composition parts, each its own row so a dropped re-export fails per platform,
  // then all of them composed in a flush Card under the skinned cover.
  { name: "CardMedia", dir: "molecules/card", file: "card", props: { src: "https://example.com/cover.png", alt: "Cover" } },
  { name: "CardHeader", dir: "molecules/card", file: "card", children: txt("Header") },
  { name: "CardTitle", dir: "molecules/card", file: "card", children: "Title" },
  { name: "CardDescription", dir: "molecules/card", file: "card", children: "Description" },
  { name: "CardContent", dir: "molecules/card", file: "card", children: txt("Content") },
  { name: "CardFooter", dir: "molecules/card", file: "card", children: txt("Footer") },
  { name: "CardSeparator", dir: "molecules/card", file: "card" },
  {
    name: "Card",
    label: "Card composition",
    dir: "molecules/card",
    file: "card",
    props: { flush: true },
    children: (mod) => [
      createElement(mod.CardMedia as never, { key: "media", src: "https://example.com/cover.png", alt: "Cover", height: 120 }),
      createElement(
        mod.CardHeader as never,
        { key: "header" },
        createElement(mod.CardTitle as never, null, "Title"),
        createElement(mod.CardDescription as never, null, "Description"),
      ),
      createElement(mod.CardSeparator as never, { key: "separator" }),
      createElement(mod.CardContent as never, { key: "content" }, txt("Content")),
      createElement(mod.CardFooter as never, { key: "footer" }, txt("Footer")),
    ],
  },
  { name: "CodeBlock", dir: "molecules/code-block", file: "code-block", props: { code: "const x = 1;\nconsole.log(x);", language: "ts" } },
  // `card` + `description` exercise the card-surface and stacked-label skin
  // fields with an open panel on both native skins.
  { name: "Commit", dir: "molecules/commit", file: "commit", props: { message: "Fix routing", hash: "123456789", copy: true, defaultOpen: true, files: [{ path: "router.ts", modified: true, additions: 2 }] } },
  { name: "Collapsible", dir: "molecules/collapsible", file: "collapsible", props: { title: "More", description: "Secondary line", card: true, defaultOpen: true }, children: "Panel body" },
  { name: "DescriptionList", dir: "molecules/description-lists", file: "description-lists", props: { items: [{ term: "Name", value: "Ada" }, { term: "Role", value: "Engineer" }] } },
  { name: "EmptyState", dir: "molecules/empty-state", file: "empty-state", props: { icon: "∅", title: "No results", description: "Try a different search.", actionLabel: "Reset" } },
  { name: "Field", dir: "molecules/field", file: "field", props: { label: "Email", helper: "We'll never share your email." }, children: "control" },
  { name: "Feed", dir: "molecules/feeds", file: "feeds", props: { items: [{ actor: "Rachel Chen", action: "approved the request", time: "2 hours ago" }] } },
  { name: "Form", dir: "molecules/form", file: "form", props: { submitLabel: "Save", cancelLabel: "Cancel", children: "Stitched fields" } },
  { name: "FormSection", dir: "molecules/form", file: "form", props: { title: "Personal info", description: "Displayed on your profile.", children: "Stitched fields" } },
  { name: "GridList", dir: "molecules/grid-lists", file: "grid-lists", props: { items: [{ title: "Design", subtitle: "12 files" }, { title: "Research", subtitle: "3 files" }] } },
  { name: "MediaObject", dir: "molecules/media-objects", file: "media-objects", props: { title: "Rachel Chen", description: "Product designer", avatar: "RC" } },
  { name: "PhoneInput", dir: "molecules/phone-input", file: "phone-input", props: { label: "Phone number", defaultCountry: "US" } },
  { name: "StackedList", dir: "molecules/stacked-lists", file: "stacked-lists", props: { items: [{ name: "Ada Lovelace", detail: "ada@acme.dev" }, { name: "Alan Turing", detail: "alan@acme.dev" }] } },
  // Reorderable + trailing mount the per-OS drag grips and the trailing-slot branch.
  {
    name: "StackedList",
    dir: "molecules/stacked-lists",
    file: "stacked-lists",
    props: {
      reorderable: true,
      items: [
        { id: "ada", name: "Ada Lovelace", detail: "ada@acme.dev", trailing: txt("Owner") },
        { id: "alan", name: "Alan Turing", detail: "alan@acme.dev" },
      ],
    },
  },
  { name: "Stats", dir: "molecules/stats", file: "stats", props: { items: [{ label: "Total users", value: "12,847", delta: "+12.5%" }, { label: "Revenue", value: "$48.2k" }] } },
  {
    name: "Trace",
    dir: "molecules/trace",
    file: "trace",
    props: { label: "Agent steps" },
    children: (mod) => createElement(mod.TraceLine as never, { title: "Searched the codebase" }),
  },
  { name: "Attachment", dir: "molecules/attachment", file: "attachment", props: { name: "report.pdf", uploading: true, progress: 0.4, onRemove: () => {} } },
  { name: "AttachmentGroup", dir: "molecules/attachment", file: "attachment", props: { label: "Files" }, children: mod => ["a.pdf", "b.csv"].map(name => createElement(mod.Attachment as never, { key: name, name })) },
  { name: "MessageScroller", dir: "organisms/message-scroller", file: "message-scroller", props: { label: "Messages", follows: true, showJump: true }, children: (mod) => createElement(mod.MessageScrollerItem as never, { id: "q", anchor: true }, txt("Question")) },
  { name: "MessageScrollerItem", dir: "organisms/message-scroller", file: "message-scroller", props: { id: "lone" }, children: txt("Lone row") },
  { name: "WebPreview", dir: "organisms/web-preview", file: "web-preview", props: { defaultUrl: "https://example.com", console: true, logs: [{ message: "ready" }] } },
  { name: "Sandbox", dir: "organisms/sandbox", file: "sandbox", props: { console: true, defaultFiles: [{ name: "index.html", code: "<p>Hi</p>" }, { name: "app.js", code: "console.log(1)" }] } },
  { name: "Terminal", dir: "molecules/terminal", file: "terminal", props: { command: "pnpm build", exitCode: 0, output: "Built in 2.1s" } },
  { name: "StackTrace", dir: "molecules/stack-trace", file: "stack-trace", props: { message: "TypeError: x is undefined", frames: [{ text: "at f (a.ts:1:1)", name: "f", file: "a.ts", line: 1, column: 1 }] } },
  { name: "FileTree", dir: "molecules/file-tree", file: "file-tree", props: { label: "Files", nodes: [{ path: "app", name: "app", children: [{ path: "app/index.ts", name: "index.ts", modified: true }] }] } },
  { name: "TestResults", dir: "molecules/test-results", file: "test-results", props: { suites: [{ name: "a.test.ts", tests: [{ name: "works" }, { name: "fails", failed: true, message: "expected 1" }] }] } },
  { name: "Artifact", dir: "organisms/artifact", file: "artifact", props: { title: "Notes", copyValue: "Ready", actions: [{ icon: "download", label: "Download" }], onClose: () => {} } },
  { name: "SchemaDisplay", dir: "organisms/schema-display", file: "schema-display", props: { method: "GET", path: "/items/{id}", parameters: [{ name: "id", type: "string", required: true }] } },
  { name: "AgentCard", dir: "organisms/agent-card", file: "agent-card", props: { title: "Agent", instructions: "Help.", tools: [{ name: "search_web", schema: { type: "object" } }] } },
  { name: "SandboxRun", dir: "organisms/sandbox-run", file: "sandbox-run", props: { title: "analyze.py", running: true, code: "print(1)", language: "python", output: "1", files: ["out.csv"] } },
  { name: "PackageInfo", dir: "molecules/package-info", file: "package-info", props: { title: "react", major: true, currentVersion: "18.2.0", newVersion: "19.0.0", description: "UI library", dependencies: [{ name: "scheduler", version: "^0.25.0" }] }, children: txt("Breaking changes") },
  { name: "EnvironmentVariables", dir: "molecules/environment-variables", file: "environment-variables", props: { copy: true, items: [{ name: "A", value: "1", required: true }] } },
  { name: "Plan", dir: "molecules/plan", file: "plan", props: { title: "Fix the failing build", steps: [{ title: "Reproduce the failure" }, { title: "Fix the type error", running: true }] } },
  { name: "Reasoning", dir: "molecules/reasoning", file: "reasoning", props: { detail: "12s", defaultOpen: true }, children: "First thought" },
  { name: "Subagent", dir: "molecules/subagent", file: "subagent", props: { title: "Ran the research subagent", model: "Sonnet", report: "Found the key", defaultOpen: true } },
  { name: "ChainOfThought", dir: "molecules/chain-of-thought", file: "chain-of-thought", props: { title: "Researched in 1 step", defaultOpen: true }, children: createElement(Text, null, "Searched the docs") },
  { name: "Queue", dir: "molecules/queue", file: "queue", props: { items: [{ title: "Read the sources" }, { title: "Add the prop", running: true }] } },
  { name: "Task", dir: "molecules/task", file: "task", props: { title: "Found the project files", defaultOpen: true, steps: [{ title: "Read button.tsx" }] } },
  { name: "GeneratedImage", dir: "molecules/generated-image", file: "generated-image", props: { running: true } },
  { name: "CodeEditor", dir: "molecules/code-editor", file: "code-editor", props: { filename: "main.ts", language: "ts", numbered: true, copy: true, defaultValue: "const x = 1;" } },
  { name: "SpeechInput", dir: "molecules/speech-input", file: "speech-input", props: { listening: true } },
  { name: "AudioPlayer", dir: "molecules/audio-player", file: "audio-player", props: { source: { uri: "https://example.com/clip.m4a" }, showSkip: true, showMute: true } },
  { name: "Transcription", dir: "molecules/transcription", file: "transcription", props: { segments: [{ text: "Hello there.", startSecond: 0, endSecond: 1.2 }], currentTime: 0.5 } },
  { name: "ToolCall", dir: "molecules/tool-call", file: "tool-call", props: { title: "Ran git status", detail: "0.4s", input: { short: true }, output: "clean", defaultOpen: true } },
  { name: "MessageBranch", dir: "molecules/message-branch", file: "message-branch", props: {}, children: ["Version one", "Version two"] },
  { name: "Checkpoint", dir: "molecules/checkpoint", file: "checkpoint", props: { title: "Button renamed", onRestore: () => {} } },
  { name: "Sources", dir: "molecules/sources", file: "sources", props: { defaultOpen: true, items: [{ href: "https://react.dev" }] } },
  { name: "Confirmation", dir: "molecules/confirmation", file: "confirmation", props: { title: "Run rm -rf dist?", description: "The command runs in this project.", destructive: true } },
  { name: "TraceLine", dir: "molecules/trace", file: "trace", props: { title: "Ran pnpm install", defaultOpen: true }, children: txt("Installed packages") },

  // ---- organisms ----
  { name: "ActionSheet", dir: "organisms/action-sheet", file: "action-sheet", props: { open: true, onOpenChange: noop, title: "Options", actions: [{ label: "Delete", destructive: true, onPress: noop }, { label: "Share", onPress: noop }] } },
  // Board mounts the full kanban anatomy per platform: lanes, column header badges, a
  // pressable card body, the drag grip, a kebab menu, an item badge, and an empty column.
  {
    name: "Board",
    dir: "organisms/board",
    file: "board",
    props: {
      columns: [{ id: "todo", label: "To do" }, { id: "doing", label: "Doing", badge: "WIP" }],
      items: [
        { id: "a", columnId: "todo", title: "Task A", description: "Two-line description copy.", badge: "3", chips: txt("frontend"), menu: [{ label: "Archive" }] },
        { id: "b", columnId: "todo", title: "Task B" },
      ],
      onPressItem: noop,
    },
  },
  // FlowEditor mounts its toolbar (the platform Button and Select), two cards with their
  // ports, and a labelled edge.
  {
    name: "FlowEditor",
    dir: "organisms/flow-editor",
    file: "flow-editor",
    props: {
      label: "Workflow",
      nodes: [{ id: "a", label: "Product", description: "Requirements", x: 0, y: 0 }, { id: "b", label: "Design", running: true, detail: "2.1s", x: 240, y: 0 }],
      edges: [{ id: "ab", from: "a", to: "b", running: true, label: "Ready" }],
    },
  },
  { name: "Calendar", dir: "organisms/calendar", file: "calendar", props: { month: "June 2026", selected: 10, today: 12, daysInMonth: 30, startWeekday: 1, events: [{ day: 10, title: "Standup", start: 9 }, { day: 12 }] } },
  // Week + day views mount the timeline half of every skin (hour axis, slot lines, event blocks).
  { name: "Calendar", dir: "organisms/calendar", file: "calendar", props: { week: true, month: "June 2026", selected: 10, today: 12, daysInMonth: 30, startWeekday: 1, events: [{ day: 10, title: "Standup", start: 9 }, { day: 11, title: "Review", start: 9.5, end: 11 }] } },
  { name: "Calendar", dir: "organisms/calendar", file: "calendar", props: { day: true, month: "June 2026", selected: 10, daysInMonth: 30, startWeekday: 1, events: [{ day: 10, title: "Standup", start: 9 }, { day: 10, title: "Overlap", start: 9.5, end: 11 }] } },
  // Range mode mounts the band + endpoint treatment of every skin.
  { name: "Calendar", dir: "organisms/calendar", file: "calendar", props: { range: true, month: "June 2026", daysInMonth: 30, startWeekday: 1, defaultRangeStart: 8, defaultRangeEnd: 14 } },
  { name: "Carousel", dir: "organisms/carousel", file: "carousel", props: { index: 0, onIndexChange: noop, items: [{ key: "a", content: "A" }, { key: "b", content: "B" }, { key: "c", content: "C" }] } },
  // Chat mounts both author treatments (a user bubble with an Attachment, an assistant
  // reply rendered as markdown with its provider and notice lines) over the composer with
  // its attach and send Buttons, and the pending indicator with its dots.
  {
    name: "Chat",
    dir: "organisms/chat",
    file: "chat",
    props: {
      style: { height: 320 },
      messages: [
        { id: "ask", role: "user", content: "Help me plan the release.", attachments: [{ id: "plan", name: "release-plan.pdf" }] },
        { id: "reply", role: "assistant", author: "Planner", provider: "OpenAI", content: "Start with **scope**.\n\n1. Confirm acceptance criteria\n2. Run the affected checks", notice: "Saved to the project." },
      ],
      value: "A follow-up",
      onChangeText: noop,
      onSend: noop,
      onAttach: noop,
      onOpenAttachment: noop,
      pending: true,
    },
  },
  // The thread's message choices and question form mount the injected per-platform parts:
  // the choice Buttons, the framing Card, the RadioGroup and Checkbox options and the
  // answer-mode Switch.
  {
    name: "ChatThread",
    dir: "organisms/chat",
    file: "chat",
    props: {
      style: { height: 320 },
      onAction: noop,
      messages: [
        { id: "checkpoint", role: "assistant", content: "Your answers are saved.", actions: [{ id: "draft", label: "Draft plan", primary: true }, { id: "continue", label: "Continue" }] },
        {
          id: "questions",
          role: "assistant",
          content: "Which release approach should we plan?",
          questions: [
            { id: "scope", title: "What should the first release include?", options: [{ id: "focused", label: "A focused first release", description: "Ship the essential workflow." }, { id: "complete", label: "The complete workflow" }] },
            { id: "checks", title: "Which checks should we include?", multiple: true, options: [{ id: "desktop", label: "Desktop" }, { id: "mobile", label: "Mobile" }] },
          ],
        },
      ],
    },
  },
  // A failed reply: the error ink on the failure label and the notice under it.
  { name: "ChatMessage", dir: "organisms/chat", file: "chat", props: { message: { id: "failed", role: "assistant", author: "Planner", provider: "OpenAI", content: "The reply could not be completed.", error: true, notice: "Your draft is preserved." } } },
  { name: "ChatComposer", dir: "organisms/chat", file: "chat", props: { value: "", onChangeText: noop, onSend: noop, onAttach: noop, attachments: [{ id: "notes", name: "notes.txt" }], onRemoveAttachment: noop, streaming: true, onStop: noop, tools: txt("Mode"), footer: txt("Shift+Enter for a new line") } },
  { name: "Markdown", dir: "organisms/chat", file: "chat", children: "# Saved scope\n\n- [ ] Criterion\n\n| Child | Status |\n| --- | --- |\n| Scoped child | Backlog |" },
  { name: "Chart", dir: "charts/chart", file: "chart", props: { title: "Signups", data: [{ label: "Mon", value: 3 }, { label: "Tue", value: 5 }, { label: "Wed", value: 2 }] } },
  { name: "StackedBar", dir: "charts/stacked-bar", file: "stacked-bar", props: { label: "Traffic sources", segments: [{ label: "Direct", value: 60 }, { label: "Search", value: 40 }] } },
  { name: "Gauge", dir: "charts/gauge", file: "gauge", props: { value: 72, label: "Uptime" } },
  { name: "Heatmap", dir: "charts/heatmap", file: "heatmap", props: { label: "Activity", values: [0.1, 0.4, 0.8, 0.2, 0.9, 0.5] } },
  { name: "BarList", dir: "charts/bar-list", file: "bar-list", props: { title: "Top pages", items: [{ label: "/docs", value: 4 }, { label: "/blog", value: 2 }] } },
  { name: "MetricBreakdown", dir: "charts/metric-breakdown", file: "metric-breakdown", props: { value: "12.4k", label: "Requests", breakdown: [{ label: "GET", value: 8 }, { label: "POST", value: 4 }] } },
  { name: "UptimeBar", dir: "charts/uptime-bar", file: "uptime-bar", props: { label: "Uptime", periods: [{}, { down: true }, { degraded: true }] } },
  { name: "ServiceHealthList", dir: "charts/service-health-list", file: "service-health-list", props: { title: "Status", items: [{ label: "API" }, { label: "Web", degraded: true }] } },
  { name: "BulletChart", dir: "charts/bullet-chart", file: "bullet-chart", props: { title: "Targets", data: [{ label: "Revenue", value: 275, target: 300, ranges: [200, 350] }] } },
  { name: "ProgressRing", dir: "charts/progress-ring", file: "progress-ring", props: { value: 72, label: "Complete" } },
  { name: "ComposedChart", dir: "charts/composed-chart", file: "composed-chart", props: { title: "Revenue", labels: ["Q1", "Q2"], series: [{ label: "Revenue", values: [4, 5] }, { label: "Margin", values: [1, 2], line: true }] } },
  { name: "RangeAreaChart", dir: "charts/range-area-chart", file: "range-area-chart", props: { title: "Band", label: "Range", labels: ["Mon", "Tue"], data: [{ low: 1, high: 3, mid: 2 }, { low: 2, high: 4, mid: 3 }] } },
  { name: "Histogram", dir: "charts/histogram", file: "histogram", props: { title: "Latency", label: "ms", values: [1, 2, 2, 3, 3, 3, 4, 8] } },
  { name: "BoxPlot", dir: "charts/box-plot", file: "box-plot", props: { title: "Spread", data: [{ label: "A", values: [1, 2, 3, 4, 5] }, { label: "B", values: [2, 3, 4, 5, 9] }] } },
  { name: "WaterfallChart", dir: "charts/waterfall-chart", file: "waterfall-chart", props: { title: "Bridge", steps: [{ label: "Start", value: 100, total: true }, { label: "Up", value: 30 }, { label: "Down", value: -12 }] } },
  { name: "RadialBarChart", dir: "charts/radial-bar-chart", file: "radial-bar-chart", props: { label: "Activation", data: [{ label: "iOS", value: 64 }, { label: "Web", value: 82 }], max: 100 } },
  { name: "FunnelChart", dir: "charts/funnel-chart", file: "funnel-chart", props: { title: "Funnel", stages: [{ label: "Visits", value: 100 }, { label: "Paid", value: 20 }] } },
  { name: "RadarChart", dir: "charts/radar-chart", file: "radar-chart", props: { title: "Profile", axes: ["A", "B", "C"], series: [{ label: "X", values: [1, 2, 3] }] } },
  { name: "Treemap", dir: "charts/treemap", file: "treemap", props: { title: "Storage", data: [{ label: "Media", value: 6 }, { label: "Logs", value: 2 }] } },
  { name: "GeoMap", dir: "charts/geo-map", file: "geo-map", props: { title: "Installs", points: [{ label: "London", lat: 51.5, lng: -0.13, count: 40 }, { label: "Tokyo", lat: 35.69, lng: 139.69, count: 12 }] } },
  { name: "GeoMap", label: "GeoMap zoomable", dir: "charts/geo-map", file: "geo-map", props: { zoomable: true, title: "Installs", points: [{ label: "London", lat: 51.5, lng: -0.13, count: 40 }, { label: "Tokyo", lat: 35.69, lng: 139.69, count: 12 }] } },
  { name: "LineChart", dir: "charts/line-chart", file: "line-chart", props: { title: "Signups", labels: ["Jan", "Feb", "Mar"], series: [{ label: "Web", values: [1, 3, 2] }, { label: "Mobile", values: [2, 1, 4] }] } },
  { name: "PieChart", dir: "charts/pie-chart", file: "pie-chart", props: { label: "Traffic", donut: true, slices: [{ label: "Direct", value: 60 }, { label: "Search", value: 40 }] } },
  { name: "ScatterPlot", dir: "charts/scatter-plot", file: "scatter-plot", props: { title: "Load vs latency", series: [{ label: "A", points: [{ x: 1, y: 2 }, { x: 3, y: 4 }] }] } },
  { name: "CandlestickChart", dir: "charts/candlestick-chart", file: "candlestick-chart", props: { title: "Daily", labels: ["Mon", "Tue"], candles: [{ open: 1, high: 3, low: 0.5, close: 2 }, { open: 2, high: 4, low: 1.5, close: 1.8 }], volume: [10, 12] } },
  { name: "DepthChart", dir: "charts/depth-chart", file: "depth-chart", props: { title: "Book", bids: [{ price: 10, size: 5 }], asks: [{ price: 11, size: 4 }] } },
  { name: "AreaChart", dir: "charts/area-chart", file: "area-chart", props: { title: "Traffic", labels: ["Jan", "Feb", "Mar"], series: [{ label: "Direct", values: [1, 3, 2] }, { label: "Search", values: [2, 1, 4] }], stacked: true } },
  { name: "Command", dir: "organisms/command", file: "command", props: { open: true, placeholder: "Search…", active: 0, groups: [{ heading: "Actions", items: [{ label: "New file" }, { label: "Open" }] }] } },
  // Unlocked, so each platform mounts the customize-mode anatomy too: the cell affordance,
  // the grip row, and that platform's own DragDrop family around every cell.
  {
    name: "DashboardGrid",
    dir: "organisms/dashboard-grid",
    file: "dashboard-grid",
    props: {
      unlocked: true,
      items: [
        { id: "a", span: 8, title: "Revenue", content: txt("Revenue widget") },
        { id: "b", span: 4, narrowSpan: 6, title: "Signups", content: txt("Signups widget") },
      ],
    },
  },
  { name: "DataTable", dir: "organisms/data-table", file: "data-table", props: { columns: ["Name", "Role"], rows: [["Ada", "Eng"], ["Bob", "PM"]] } },
  { name: "Dialog", dir: "organisms/dialog", file: "dialog", props: { open: true, onOpenChange: noop, title: "Edit profile", description: "Update your details.", confirmLabel: "Save", cancelLabel: "Cancel" } },
  // DragDropProvider renders a full mini-board so all four skin-consuming members (provider,
  // zone, draggable, handle) mount together with real context on each platform.
  {
    name: "DragDropProvider",
    dir: "organisms/drag-drop",
    file: "drag-drop",
    children: (mod) =>
      createElement(
        mod.DropZone as never,
        { id: "z", label: "Zone" },
        createElement(
          mod.Draggable as never,
          { id: "d", data: { n: 1 } },
          createElement(mod.DragHandle as never, { label: "Reorder item" }),
          txt("Card"),
        ),
      ),
  },
  { name: "DropZone", dir: "organisms/drag-drop", file: "drag-drop", props: { id: "z", label: "Zone" }, children: txt("Zone body") },
  { name: "Draggable", dir: "organisms/drag-drop", file: "drag-drop", props: { id: "d", data: {} }, children: txt("Card") },
  { name: "DragHandle", dir: "organisms/drag-drop", file: "drag-drop", props: { label: "Reorder" } },
  { name: "ReorderControls", dir: "organisms/drag-drop", file: "drag-drop", props: { label: "Item" } },
  { name: "Drawer", dir: "organisms/drawer", file: "drawer", props: { open: true, onOpenChange: noop, left: true }, children: txt("Drawer panel content") },
  { name: "FilterPanel", dir: "organisms/filter-panel", file: "filter-panel", props: { groups: [{ title: "Status", options: [{ label: "Active", checked: true }, { label: "Archived" }] }] } },
  { name: "Navbar", dir: "organisms/navbars", file: "navbars", props: { brand: "Acme", links: ["Home", "Docs", "Pricing"], active: 0, actionLabel: "Sign in" } },
  { name: "RowMenu", dir: "organisms/row-menu", file: "row-menu", props: { open: true, items: [{ label: "Edit" }, { label: "Delete", destructive: true }] } },
  { name: "Sidebar", dir: "organisms/sidebar", file: "sidebar", props: { items: [{ label: "Dashboard", icon: "■" }, { label: "Settings", badge: "3" }], active: 0 } },
  { name: "Steps", dir: "organisms/steps", file: "steps", props: { current: 1, steps: [{ label: "Cart" }, { label: "Shipping" }, { label: "Payment" }] } },
  { name: "TabBar", dir: "organisms/tab-bar", file: "tab-bar", props: { active: "a", onSelect: noop, items: [{ key: "a", label: "Home", icon: () => txt("H") }, { key: "b", label: "Search", icon: () => txt("S") }] } },
  { name: "Tabs", dir: "organisms/tabs", file: "tabs", props: { tabs: ["One", "Two", "Three"], active: 0 } },
  { name: "Toast", dir: "organisms/toast", file: "toast", props: { message: "Saved", success: true } },
  { name: "ToastProvider", dir: "organisms/toast", file: "toast", children: txt("App content") },
  // Open, with a named previous stage, a status and an action, so each platform mounts its
  // Dialog workspace, its Steps header and its footer Buttons around the scrolled body.
  {
    name: "Wizard",
    dir: "organisms/wizard",
    file: "wizard",
    props: { open: true, onOpenChange: noop, title: "Set up a project", description: "Choose the basics.", steps: [{ label: "Details" }, { label: "Review" }], current: 1, previous: { label: "Details", onPress: noop }, status: "Step 2 of 2", actions: txt("Create project") },
    children: txt("Ready to create"),
  },
  // A header and a body, so each platform mounts the safe-area frame, the banner and the root host.
  { name: "AppFrame", dir: "organisms/app-frame", file: "app-frame", props: { header: txt("Brand") }, children: txt("Body") },
  // A step, so the page's measure reads through Container on each platform.
  { name: "Page", dir: "organisms/app-frame", file: "app-frame", props: { md: true }, children: txt("Page content") },
];

// "web" is the bare `<file>.tsx` build (no platform suffix); ios/android are the
// per-OS skin forks. Mounting the web build here too means the components that live
// ONLY in this suite (the behaviorally smoke-only ones) still get their web render
// exercised, not just their native skins.
const PLATFORMS = ["web", "ios", "android"] as const;

for (const platform of PLATFORMS) {
  describe(`${platform} skins mount inside ThemeProvider`, () => {
    for (const c of CASES) {
      it(`${c.label ?? c.name}`, async () => {
        const suffix = platform === "web" ? "" : `.${platform}`;
        const mod = (await import(`../src/${c.dir}/${c.file}${suffix}.tsx`)) as Record<string, unknown>;
        const Comp = mod[c.name];
        // A renamed/dropped export in a skin file is itself a defect this catches.
        expect(Comp, `${c.name} not exported from ${c.dir}/${c.file}${suffix}.tsx`).toBeDefined();
        const kids = typeof c.children === "function" ? (c.children as (m: Record<string, unknown>) => ReactNode)(mod) : c.children;
        // The core assertion: the skin renders on this platform without throwing
        // (a missing token, bad StyleSheet, or runtime error surfaces here).
        expect(() => {
          render(createElement(ThemeProvider, null, createElement(Comp as never, c.props ?? null, kids)));
        }).not.toThrow();
        if (c.name === "Stepper") {
          // An iOS/Android skin preview in a browser still needs web semantics.
          const field = screen.getByRole("spinbutton", { name: "Number" });
          expect(field.tagName).toBe("INPUT");
          expect(screen.getByRole("group", { name: "Number" }).contains(field)).toBe(true);
          expect(screen.queryByRole("slider")).toBeNull();
        }
        if (c.name === "Listbox" && c.props?.multi) {
          const group = screen.getByRole("group", { name: "Teams" });
          expect(screen.getAllByRole("checkbox")).toHaveLength(2);
          expect(group.querySelectorAll('[tabindex="0"]')).toHaveLength(1);
          expect(group.querySelector('[aria-hidden="true"] [tabindex]')).toBeNull();
        }
      });
    }

    // Neither iOS nor Material 3 ships a listbox (PLATFORM-REFERENCES.md), so every
    // platform draws the hand-off's list: a chosen row carries a trailing check in its
    // own hidden slot, in single and multi select alike, and no Checkbox artwork.
    it("Listbox multi-select marks each chosen row with a trailing check and no Checkbox artwork", async () => {
      const suffix = platform === "web" ? "" : `.${platform}`;
      const { Listbox } = await import(`../src/atoms/listbox/listbox${suffix}.tsx`);
      for (const checked of [false, true]) {
        const list = render(
          <ThemeProvider><Listbox multi items={[{ label: "Choice" }]} selected={checked ? [0] : []} /></ThemeProvider>,
        );
        const row = list.getByRole("checkbox", { name: "Choice" });
        const slot = row.lastElementChild as HTMLElement;
        expect(slot.getAttribute("aria-hidden")).toBe("true");
        expect(slot.childElementCount).toBe(checked ? 1 : 0);
        expect(row.querySelector('[role], [tabindex], button, input')).toBeNull();
        list.unmount();
      }
    });

    if (platform !== "ios") {
      // The FilterPanel's decorative indicator mirrors the SELECTION Checkbox: a
      // one-setting Checkbox is the switch on Android (the design language's item 5).
      it("the private Checkbox indicator keeps the platform selection Checkbox artwork without its interaction", async () => {
        const suffix = platform === "web" ? "" : `.${platform}`;
        const { Checkbox } = await import(`../src/atoms/checkbox/checkbox${suffix}.tsx`);
        const { CheckboxIndicator } = await import(`../src/atoms/checkbox/indicator/index${suffix}.tsx`);
        for (const checked of [false, true]) {
          for (const disabled of [false, true]) {
            const publicControl = render(
              <ThemeProvider><Checkbox selection checked={checked} disabled={disabled} accessibilityLabel="Choice" /></ThemeProvider>,
            );
            const checkbox = publicControl.getByRole("checkbox", { name: "Choice" });
            const expectedArtwork = checkbox.firstElementChild?.outerHTML;
            const expectedOpacity = getComputedStyle(checkbox).opacity;
            publicControl.unmount();
            const decorative = render(<ThemeProvider><CheckboxIndicator checked={checked} disabled={disabled} /></ThemeProvider>);
            const indicator = decorative.container.firstElementChild as HTMLElement;
            expect(indicator.firstElementChild?.outerHTML).toBe(expectedArtwork);
            expect(getComputedStyle(indicator).opacity).toBe(expectedOpacity);
            expect(decorative.container.querySelector('[role], [tabindex], button, input')).toBeNull();
            decorative.unmount();
          }
        }
      });
    }
  });
}

// The completeness guard. A component is an export named like one: a capital letter
// and at least one lowercase letter, so `QRCode` counts while the constants (FLUID,
// PHONE_COUNTRIES) and the helpers (gridColumns, useToast) do not. The names are read
// off each loaded entry, so a re-export (`export { BadgeGroup } from ...`, the Card
// parts) counts exactly like a component the entry builds itself.
const ROOT = join(import.meta.dir, "..");
const PLATFORM_ENTRIES = "src/{atoms,molecules,organisms,charts}/**/*.{ios,android}.tsx";
const isComponentName = (name: string) => /^[A-Z]/.test(name) && /[a-z]/.test(name);

/** Platform-entry components with no row, keyed `<dir>/<file>#<export>`, each with why. */
const EXEMPT: Record<string, string> = {
  "atoms/checkbox/indicator/index#CheckboxIndicator":
    "an internal part with an Android entry only (no iOS file for a row to load); the indicator test above mounts it on the web and Android against the platform Checkbox",
};

async function platformEntryComponents(): Promise<{ key: string; entry: string }[]> {
  const out: { key: string; entry: string }[] = [];
  for (const entry of [...new Glob(PLATFORM_ENTRIES).scanSync(ROOT)].sort()) {
    const mod = (await import(join(ROOT, entry))) as Record<string, unknown>;
    const base = entry.replace(/^src\//, "").replace(/\.(ios|android)\.tsx$/, "");
    for (const name of Object.keys(mod).filter(isComponentName)) out.push({ key: `${base}#${name}`, entry });
  }
  return out;
}

describe("every component a platform entry exports has a CASES row", () => {
  it("finds no platform-entry component without a row or a recorded exemption", async () => {
    const rows = new Set(CASES.map((c) => `${c.dir}/${c.file}#${c.name}`));
    const missing = (await platformEntryComponents())
      .filter(({ key }) => !rows.has(key) && !(key in EXEMPT))
      .map(({ key, entry }) => `${entry}: ${key.split("#")[1]}`);
    expect(missing, "add a CASES row (or an EXEMPT entry with its reason) for each").toEqual([]);
  });

  it("exempts only real platform-entry components that have no row", async () => {
    const rows = new Set(CASES.map((c) => `${c.dir}/${c.file}#${c.name}`));
    const found = new Set((await platformEntryComponents()).map(({ key }) => key));
    for (const key of Object.keys(EXEMPT)) {
      expect(found.has(key), `${key} is exempted but no platform entry exports it`).toBe(true);
      expect(rows.has(key), `${key} is exempted but has a row`).toBe(false);
    }
  });
});
