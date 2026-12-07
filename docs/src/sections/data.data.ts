import { PLATFORM_COPY } from "../data/platform-copy";
// The Data section page's sample data (`Canvas v4.0.0 Data.dc.html`, its script's PEOPLE,
// ACC, CODE, CAL_EV and CHAT0 tables), as the kit's own item shapes. Plain data (React only
// for a type); docs/src/sections/data.tsx renders it.

import type { ComponentProps } from "react";
import type { BoardColumn, BoardItem, Calendar, ChatMessageData, CodeBlockTab, FlowEdge, FlowNode, TranscriptionSegment } from "@nannier/canvas";

/** A Calendar event (the kit exports the component, not this item type). */
type CalendarEvent = NonNullable<ComponentProps<typeof Calendar>["events"]>[number];

/** A member row of the DataTable card (the hand-off's PEOPLE). */
export interface Member {
  name: string;
  email: string;
  photo: string;
  team: string;
  status: "Active" | "Invited" | "Suspended";
  balance: string;
  activity: number[];
}

export const MEMBERS: readonly Member[] = [
  { name: "Ada Lovelace", email: "ada@ionize.io", photo: "/ada-lovelace.jpg", team: "Platform", status: "Active", balance: "12,480.00", activity: [40, 55, 45, 70, 62, 80, 74, 92] },
  { name: "Grace Hopper", email: "grace@ionize.io", photo: "/grace-hopper.jpg", team: "Compilers", status: "Active", balance: "9,120.50", activity: [30, 34, 52, 48, 66, 70, 84, 90] },
  { name: "Kira Tanaka", email: "kira@ionize.io", photo: "/kira-tanaka.jpg", team: "Design", status: "Invited", balance: "4,300.00", activity: [50, 52, 50, 55, 53, 58, 56, 60] },
  { name: "Noor Park", email: "noor@ionize.io", photo: "/noor-park.jpg", team: "Mobile", status: "Active", balance: "7,845.25", activity: [70, 62, 66, 50, 54, 42, 46, 38] },
  { name: "Marcus Allen", email: "marcus@ionize.io", photo: "/marcus-allen.jpg", team: "Growth", status: "Suspended", balance: "0.00", activity: [60, 58, 40, 42, 30, 28, 20, 18] },
  { name: "Liang Bao", email: "liang@ionize.io", photo: "/liang-bao.jpg", team: "Data", status: "Active", balance: "15,002.00", activity: [20, 30, 45, 60, 66, 75, 80, 95] },
];

/** The rows the reference image shows selected (Grace Hopper and Noor Park). */
export const SELECTED_MEMBERS = [1, 3] as const;

/** The Accordion card's questions (the hand-off's ACC). */
export const QUESTIONS = [
  { key: "glass", title: "Is glass a component prop?", body: "No. Glass is a theming mode: <ThemeProvider glass>. Each surface then takes its own tint layer, from sheer shells to dense menus." },
  { key: "variant", title: "Can I pass variant=\"primary\"?", body: "String enums are not part of the API. Pass the boolean that names the meaning: <Button primary>." },
  { key: "rebrand", title: "How do I rebrand?", body: "Set one hue. --ion is oklch(L C var(--hue)), so every fill, ring and glow moves together and stays in gamut." },
] as const;

/** The CodeBlock card's two tabs (the hand-off's CODE). */
export const CODE_TABS: CodeBlockTab[] = [
  {
    label: "Save.tsx",
    filename: "Save.tsx",
    language: "tsx",
    code: [
      "import { ThemeProvider, Button } from \"@nannier/canvas\";",
      "",
      "export function Save() {",
      "  return (",
      "    <ThemeProvider dark glass>",
      "      <Button primary large>Save</Button>",
      "    </ThemeProvider>",
      "  );",
      "}",
    ].join("\n"),
  },
  {
    label: "tokens.css",
    filename: "tokens.css",
    language: "css",
    code: [
      "[data-ion] {",
      "  --hue: 285;",
      "  --ion: oklch(.74 .17 var(--hue));",
      "  --ion-soft: oklch(.74 .17 var(--hue) / .16);",
      "  --ion-ring: oklch(.74 .17 var(--hue) / .35);",
      "}",
    ].join("\n"),
  },
];

/** October 2026's events (the hand-off's CAL_EV); hours are decimal (13.5 = 13:30). */
export const CALENDAR_EVENTS: CalendarEvent[] = [
  { day: 5, title: "Sprint planning", start: 10, end: 11 },
  { day: 12, title: "Token review", start: 14, end: 14.75 },
  { day: 12, title: "Design crit", start: 16.5, end: 17 },
  { day: 14, title: "Release v6.2" },
  { day: 21, title: "Accessibility audit", start: 9.5, end: 11.5 },
  { day: 26, title: "Design review", start: 10, end: 11 },
  { day: 26, title: "Token sync", start: 13.5, end: 14.25 },
  { day: 26, title: "Release v6.3" },
  { day: 28, title: `${PLATFORM_COPY.samplePlatform} blur rebuild`, start: 15, end: 16 },
  { day: 30, title: "Quarterly planning", start: 12, end: 15 },
];

/** The Chat card's opening thread (the hand-off's CHAT0). */
export const CHAT_THREAD: ChatMessageData[] = [
  { id: 1, role: "assistant", provider: "Claude", content: "Hi. Ask how any Canvas component sizes itself, or which props it takes." },
  { id: 2, role: "user", content: "Does Card take a style prop?" },
  { id: 3, role: "assistant", provider: "Claude", content: "No. There is no style escape hatch. Use the semantic booleans: `<Card raised selected>`." },
];

/** The canned replies the Chat card answers with, in turn. */
export const CHAT_REPLIES = [
  "Every component takes its width from its parent: a Container step, a Row span or a Grid cell.",
  "Glass is a ThemeProvider mode, so one switch moves every surface to its own tint layer.",
] as const;

export const TRACE_THOUGHT = "The install failed before the tests ran. I’ll compare the manifest with the lockfile first.";

/** The commands played in order by the Agent trace card. */
export const TRACE_RESEARCH = [
  { id: "search-cache", icon: "search", title: "Searched the code for cacheKey", detail: "4 files",
    output: "src/cache.ts, src/keys.ts\ntest/cache.test.ts, test/keys.test.ts" },
  { id: "read-cache", icon: "fileText", title: "Read src/cache.ts", detail: "120 lines",
    output: "const key = cacheKey(request);\nreturn cache.get(key);" },
] as const;

export const TRACE_STEPS = [
  {
    id: "install",
    todo: "Waiting to run pnpm install",
    doing: "Running pnpm install",
    done: "Ran pnpm install",
    detail: "2.1s",
    output: "Packages installed",
  },
  {
    id: "build",
    todo: "Waiting to run pnpm build",
    doing: "Running pnpm build",
    done: "Ran pnpm build",
    detail: "4.8s",
    output: "Compiled the application",
  },
  {
    id: "test",
    todo: "Waiting to run pnpm test",
    doing: "Running pnpm test",
    done: "Ran pnpm test",
    detail: "12 passed",
    output: "12 passed, 0 failed",
  },
] as const;

/** The Board card's columns and cards (the hand-off's c-board). */
export const BOARD_COLUMNS: BoardColumn[] = [
  { id: "backlog", label: "Backlog", badge: "3" },
  { id: "progress", label: "In progress", badge: "2" },
  { id: "review", label: "Review", badge: "1" },
];

export const BOARD_ITEMS: BoardItem[] = [
  { id: "timeline", columnId: "backlog", title: "Calendar week timeline", description: "Timed blocks on the hour grid, glass under the now-line.", badge: "organism" },
  { id: "geo", columnId: "backlog", title: "GeoMap zoom clusters", badge: "P2" },
  { id: "tooltip", columnId: "backlog", title: "Tooltip on glass", description: "Lifted 3°, ion ring, lg shadow.", badge: "atom" },
  { id: "overlays", columnId: "progress", title: "Overlays on glass-tint-dense", description: "Dialog, sheet, popover, toast and the command palette move to the densest tint.", badge: "#482" },
  { id: "series", columnId: "progress", title: "Chart series palette" },
  { id: "switch", columnId: "review", title: "Switch thumb spring", badge: "ready" },
];

/**
 * The FlowEditor card's graph (a repository card: the hand-off predates FlowEditor): the
 * delivery workflow of FlowEditor's own Usage, a rework edge returning work to Design. Three
 * cards keep the fitted graph legible in a phone-width card.
 */
export const FLOW_NODES: FlowNode[] = [
  { id: "product", label: "Product", description: "Requirements", x: 0, y: 48 },
  { id: "design", label: "Design", description: "Mockups", x: 240, y: 48 },
  { id: "build", label: "Engineering", x: 480, y: 48 },
];

export const FLOW_EDGES: FlowEdge[] = [
  { id: "e1", from: "product", to: "design", label: "Ready" },
  { id: "e2", from: "design", to: "build", label: "Ready" },
  { id: "e3", from: "build", to: "design", label: "Contract changed", rework: true },
];

type ConversationRow = { id: string; text: string; anchor?: boolean; files?: { id: string; name: string; description: string }[] };

export const CONVERSATION_FOLLOW_UPS = ["Show the changes", "Explain the fix"];

export const CONVERSATION_HISTORY: ConversationRow[] = [
  { id: "q1", anchor: true, text: "How do I lay out a form?" },
  { id: "a1", text: "Use a column to stack the fields. A field fills the space its parent gives it." },
  { id: "q2", anchor: true, text: "Can I keep two fields side by side?" },
  { id: "a2", text: "Place them in a Row and give each field a column with a six-column span." },
  { id: "q3", anchor: true, text: "What happens on narrow screens?" },
  { id: "a3", text: "A stacking Row moves the fields onto separate lines when the container gets narrow." },
];
export const CONVERSATION_TURN: ConversationRow[] = [
  { id: "q4", anchor: true, text: "Where does the submit button go?", files: [
    { id: "design", name: "form.pdf", description: "PDF · 80 KB" },
    { id: "notes", name: "notes.txt", description: "TXT · 2 KB" },
    { id: "sketch", name: "sketch.svg", description: "SVG · 11 KB" },
  ] },
  { id: "a4", text: "Place it below the fields, in the same column." },
  { id: "a5", text: "Its label sets the width. Give it the block prop to fill the column." },
];

/** Dependency changes from one package update, in review order. */
export const PACKAGE_CHANGES = [
  { title: "react-dom", major: true, currentVersion: "18.3.1", newVersion: "19.2.0", dependencies: [{ name: "scheduler", version: "^0.27.0" }] },
  { title: "@tanstack/react-query", added: true, newVersion: "5.66.0" },
  { title: "lodash", removed: true, currentVersion: "4.17.21" },
];

export const AGENT_BUILD_LINES = [
  "Loading configuration", "Compiling modules", "Checking types",
  "Bundling the client", "Writing assets", "Built in 4.8s",
];

export const TRACE_LINT_ERROR = "src/theme.ts\n  12:7  \u001b[31merror\u001b[0m  Unused import: tokens\n1 problem (1 error)";

export const TRACE_SOURCES = [
  { href: "https://react.dev/reference/react", title: "React reference" },
  { href: "https://www.typescriptlang.org/docs/" },
];

export const VOICE_SEGMENTS: readonly TranscriptionSegment[] = [
  { text: "I listened to the recording.", startSecond: 0, endSecond: 1.89 },
  { text: "The first take was quiet,", startSecond: 1.89, endSecond: 3.77 },
  { text: "but the second one sounds clear.", startSecond: 3.77, endSecond: 6.29 },
  { text: "I trimmed the silence", startSecond: 6.29, endSecond: 7.96 },
  { text: "and saved the new take.", startSecond: 7.96, endSecond: 9.74 },
  { text: "It is ready to review.", startSecond: 9.74, endSecond: 11.44 },
];

export const AGENT_SUITES = [
  { name: "checkout.test.ts", tests: [
    { name: "accepts a coupon" },
    { name: "reports a duplicate charge", failed: true, diff: true, message: "- 409\n+ 500" },
    { name: "emails a receipt", skipped: true },
  ] },
  { name: "cart.test.ts", tests: [{ name: "removes an item" }, { name: "adds an item" }] },
] as const;

export const AGENT_COMMIT = {
  message: "Update the build dependencies", hash: "c051baa92e80640a", time: "Just now", meta: "2 files",
  files: [{ path: "package.json", modified: true, additions: 2, deletions: 2 }, { path: "bun.lock", modified: true, additions: 16, deletions: 9 }],
};
