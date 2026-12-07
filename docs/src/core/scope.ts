import type { ReactNode } from "react";
import type { ColorTokens, ToastHandle } from "@nannier/canvas";

// The scope an example fence renders against: every Canvas export (components,
// primitives, the alpha and palette style helpers) plus the live, theme-aware
// `tokens`. This mirrors the docs runtime LIVE_SCOPE (./live-scope.ts), but
// as a STATIC type, so every generated example fence is type-checked against the
// real component prop types at build time — a guarantee the old runtime sucrase +
// `new Function` engine could never give.
//
// A generated example module is a pure function of this scope: it destructures the
// names its fence uses and returns the fence as JSX. The consuming Playground builds
// the scope value and injects the active `tokens`:
//   - on web it builds three scopes (web / iOS / Android) by swapping in the
//     per-platform skins, to render the three-up comparison; and
//   - on native it builds one scope from the device skins Metro already resolved.
// No `eval`, no sucrase, Hermes-safe.
// The docs-only live-example state helper (./live-state.tsx). A render-prop state
// holder that lets a stateless fence demonstrate CONTROLLED usage: it owns state and
// hands it to its children with a setter, so an example can wire an external control
// to a component's `value`. Typed structurally here so this type module needs no value
// import; keep it in sync with the `Stateful` component in ./live-state.tsx.
type StatefulHelper = <T>(props: { initial: T; resetAfter?: number; children: (value: T, set: (next: T) => void) => ReactNode }) => ReactNode;

// The docs-only live-example ticker (./live-state.tsx): auto-steps a value through `values`
// so a fence can show a component driving itself (e.g. a Progress bar filling). Keep in sync
// with the `Ticker` component in ./live-state.tsx.
type TickerHelper = <T>(props: {
  values: T[];
  interval?: number;
  restIndex?: number;
  children: (value: T) => ReactNode;
}) => ReactNode;

// The docs-only DragDrop reducer (./live-state.tsx): applies a DropEvent to a flat list of
// `{ id, zone, … }` cards so a drag example's onDrop stays a single expression. Keep in sync
// with the `applyDrop` function in ./live-state.tsx.
type ApplyDropHelper = <T extends { id: string; zone: string }>(
  cards: T[],
  e: { id: string; to: string; index: number },
) => T[];

// The docs-only Icon catalog (./live-state.tsx): a searchable gallery of every kit glyph,
// used as the Icon page's "Gallery" example. Typed structurally so this type module needs no
// value import; keep it in sync with the `IconGallery` component in ./live-state.tsx.
type IconGalleryHelper = () => ReactNode;

// The docs-only imperative-Toast bridge (./live-state.tsx): rendered inside a <ToastProvider>,
// it calls the platform useToast hook it is handed and passes the live handle to its children,
// so a fence can wire a real Button to toast(...). Keep in sync with the `WithToast` component
// in ./live-state.tsx.
type WithToastHelper = (props: {
  hook: () => ToastHandle;
  children: (handle: ToastHandle) => ReactNode;
}) => ReactNode;

// The docs-only "app screen" frame (./live-state.tsx): a bounded region that hosts its own
// OverlayProvider so an imperative toast floats within view instead of at the bottom of the
// stage's code block. Keep in sync with the `AppScreen` component in ./live-state.tsx.
type AppScreenHelper = (props: { children: ReactNode }) => ReactNode;

// The docs-only responsive "app shell" frame (./live-state.tsx): mounts a Sidebar the way a
// real app does — rail + content on desktop, hamburger-opened drill-down drawer on narrow —
// so the Sidebar example reads as app chrome instead of a lone rail. Keep in sync with the
// `AppShell` component in ./live-state.tsx.
type AppShellHelper = (props: {
  children: (state: {
    open: boolean;
    setOpen: (next: boolean) => void;
    active: string;
    select: (item: { label: string }) => void;
  }) => ReactNode;
}) => ReactNode;

export type ExampleScope = typeof import("@nannier/canvas") & {
  tokens: ColorTokens;
  Stateful: StatefulHelper;
  Ticker: TickerHelper;
  applyDrop: ApplyDropHelper;
  IconGallery: IconGalleryHelper;
  WithToast: WithToastHelper;
  AppScreen: AppScreenHelper;
  ViewportOverlay: (props: { children: ReactNode }) => ReactNode;
  PreviewViewport: (props: { children: ReactNode; height?: number }) => ReactNode;
  AppShell: AppShellHelper;
};

// A generated example module's default export.
export interface PlaygroundValue {
  /** The evaluated expression, using the active platform's scope for JSX slots. */
  value: unknown;
  /** The very same value as a JSX expression (strings include their JSON quotes). */
  code: string;
}

export interface PlaygroundInput {
  props: Readonly<Record<string, PlaygroundValue>>;
  /** Original attributes controlled by the active knobs, including cleared choices. */
  omit: readonly string[];
}

export interface PlaygroundExample {
  render: (scope: ExampleScope, input: PlaygroundInput) => ReactNode;
  code: (input: PlaygroundInput) => string;
}

export type ExampleRender = ((scope: ExampleScope) => ReactNode) & {
  /** Generated from the same Usage JSX; no runtime compiler is needed on any platform. */
  playground?: Readonly<Record<string, PlaygroundExample>>;
};

// One preview column for the Playground. The web build returns three (iOS / Android /
// Web, each with the matching per-OS skins); the native build returns one (the running
// device, whose skins Metro already resolved). See build-scopes.{web,native}.ts.
export interface PreviewScope {
  label: string;
  platform: "ios" | "android" | "web";
  scope: ExampleScope;
}

// A paragraph of a component's .md prose as inline Markdown (its code spans and strong
// runs intact, its lines joined), or a bullet list of such paragraphs. The page renders
// it through docs/src/lib/inline-markdown.ts, the grammar the generator holds every
// page to.
export type DocProse = string | { list: string[] };

export interface DocExample {
  label: string;
  // The verbatim fence source, for the CodeBlock display beneath the preview.
  code: string;
  render: ExampleRender;
  // The prose written beside the fence (under its "### <label>", or in Usage for the
  // Default example), shown under the Playground rail while the example is selected.
  note?: DocProse[];
}

// A live example in a guidance section: its fence rendered, over its source.
export interface DocGuidanceExample {
  code: string;
  render: ExampleRender;
}

// What a guidance section holds, in page order: prose, a "###" heading, a live example.
export type DocGuidanceBlock = DocProse | { heading: string } | DocGuidanceExample;

// A section of the component's own after Do & Don't ("## Touch area").
export interface DocGuidance {
  title: string;
  blocks: DocGuidanceBlock[];
}

export interface DocDontSide {
  caption: string;
  code: string;
  render: ExampleRender;
}

export interface DocDontPair {
  title?: string;
  do: DocDontSide;
  dont: DocDontSide;
}

// Every line of a component's .md but its title and description, in the parts the page
// shows (tools/docgen/parse-md.ts, parseDoc). A part the .md leaves empty is left out.
export interface DocEntry {
  // The source directory / `.md` stem (src/<category>/<dir>/<dir>.md). The URL slug
  // can differ (see the components data); the consuming page maps slug -> dir.
  dir: string;
  category: "atoms" | "molecules" | "organisms" | "charts";
  // The intro after its first paragraph, shown under the lead.
  overview?: DocProse[];
  examples: DocExample[];
  // The prose before the first variant: a note on every example, under the rail.
  variantsNote?: DocProse[];
  donts: DocDontPair[];
  // The sections after Do & Don't, shown after the page's own Do & Don't.
  guidance?: DocGuidance[];
}

// One row of a generated prop table, extracted from the component's exported `*Props`
// interface by tools/docgen/extract-props.ts (the TypeScript checker).
export interface PropDoc {
  name: string;
  type: string;
  required: boolean;
  description: string;
  // The value taken when the prop is omitted, as source text: the shell's literal
  // initializer, `false` for an optional boolean with none; absent otherwise.
  default?: string;
  // Index into the group's `groups`: the `//` axis header the prop sits under.
  group?: number;
}

// One `//` axis header of a props interface ("Intent (pick one; ...)").
export interface PropAxis {
  title: string;
  // The header says "pick one": the axis's booleans are mutually exclusive.
  pickOne: boolean;
  // The whole header, when it says more than its title.
  note?: string;
}

export interface PropGroup {
  name: string;
  props: PropDoc[];
  groups: PropAxis[];
  // Shared interfaces inherited whole, as the interface writes its heritage
  // (`MeasureProps`); their rows are INHERITED_PROPS in examples/inherited-props.ts.
  inherits: string[];
}

// What a component's shell tells assistive tech (tools/docgen/scan-detail.ts).
export interface DocSemantics {
  roles: string[];
  states: string[];
  aria: string[];
  // The touch-target helpers (and a hand-set hitSlop) the shell meets the minimum with.
  touchTarget: string[];
}

// Everything a component page needs, generated into one module per component
// (docs/src/core/examples/<category>/<dir>/<dir>-docs.tsx) and reached through the
// registry, so the web export can ship it as that page's own chunk.
export interface ComponentDocs extends DocEntry {
  props: PropGroup[];
  semantics: DocSemantics;
  // The ColorTokens roles the component's skins read (`*.styles.ts`).
  tokens: string[];
  // Related components' URL slugs: the ones its docs compose it with, then its section's.
  related: string[];
}
