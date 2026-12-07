import { useMaterialTheme } from "../../style/glass-surface/use-material-theme.js";
import { memo, useContext, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { type GestureResponderEvent, type ScrollView as NativeScrollView, StyleSheet } from "react-native";
import { useScrollFocus, useHorizontalScrollFocus } from "../../style/use-scroll-focus.js";
import { useFocusFrame } from "../../style/focus-frame.js";
import { View, Pressable, Text, ScrollView, useTheme, useControllableState, surfaceRipple, pressDim, RippleClip, cornerRadii, splitElevation, devWarn, FOCUS_RESET, type ColorTokens, type StyleProp, type ViewStyle, type TextStyle, type TouchTargetSkin, type LayoutStyle, GlassSurface, isGlass, withInnerFill, GlassPane, paneStyle, paneRipple, useHugStyle } from "../../style/index.js";
import { useHover, webHover } from "../../style/hover.js";
import { Icon } from "../../atoms/icon/icon.js";
import { AnatomyPart, AnatomyScope, useAnatomyPart } from "../../style/anatomy.js";
import { useSeededMinTargetSlop, styleBox } from "../../style/touch-target-seed.js";
import { MONO, TRANSCRIPT_MONO, type Variant } from "./code-block.styles.js";
import { tokenize, syntaxColor, sameSpans, type CodeToken } from "./tokenize.js";

import { useCopy, COPY_WORDS } from "../../style/clipboard.js";
import { useTailFollow } from "../../style/tail-follow.js";
import { TraceOutputContext } from "../../style/trace-output-context.js";
import { darkColors } from "../../style/tokens.js";
import { destructiveText } from "../../style/destructive-text.js";
import { parseAnsi, stripAnsi, ansiInk, ansiWash, sameAnsiSpans, type AnsiSpan } from "./ansi.js";
import type { IconName } from "../../atoms/icon/icon.glyphs.js";

// Shared CodeBlock shell. The structure (the muted code surface and its terminal /
// numbered / inline variants, the header/tab strip, the copy affordance, the
// highlight/diff/collapse row machinery), the boolean-prop axes, the variant
// precedence, and the tokenize/line-splitting logic live here once; a platform
// file supplies only its skin (shape, padding, type) and calls createCodeBlock.
//
// CodeBlock is a "Shared" platform treatment: neither iOS nor Android ships a code
// display control (apps roll their own monospaced view), and the web reference is the
// standard `pre`/`code` HTML pattern. So there is ONE look on every platform — the
// iOS and Android skins reference the same values as the web skin (see
// code-block.styles). The skin contract still exists so the file pattern matches the
// rest of the kit, but it carries no fabricated per-OS difference.
//
// Boolean-prop API: one boolean per option, grouped by axis, first-match precedence
// within an axis (mirrors Badge's toneOf). Axes:
//
// - Variant (pick one; default is the plain block):
//     `transcript` > `terminal` > `numbered` > `inline` > plain.
//   - plain: the sunken code card, padded, monospace, syntax-highlighted.
//   - terminal: a fixed dark window with a header row (status dots + a label)
//     over a dark body, for shell transcripts. Lines starting with the prompt
//     marker ("$ " by default) render as commands; when any line carries the
//     marker, the remaining lines render as dimmed output.
//   - numbered: the plain surface with a pinned left gutter of right-aligned
//     line numbers (offset by `startLine`), one per line.
//   - inline: a short, single token rendered as an inline pill (a muted chip), for code mentioned mid-sentence. With `copy` the pill becomes the
//     hand-off's import chip: a raised mono pill with a trailing copy glyph, the
//     whole pill one copy button.
// - Density (pick one; default is the comfortable ramp): `compact` tightens the
//   type ramp (12 / 1.7) and padding for dense contexts such as docs panes;
//   `playground` is the v4 hand-off component page's JSX card (Component.dc.html
//   lines 171 to 174): the card corner, a 40 px bar on the card fill, 16 in and 8 out,
//   its Copy a 28 px hairline button, and the code 16 by 18 at the default ramp;
//   `snippet` is the page's own snippet (line 283, the Usage section's block): the
//   code-card corner with the code 16 by 18 at the default ramp; `guide` is a card's
//   snippet (line 288, the guidance card's block): the card-snippet corner with the
//   code 12 by 14 at 12 / 1.65.
// - Orthogonal booleans that stack: `copy` (clipboard chip), `wrap` (soft-wrap
//   long lines instead of scrolling), `diff` (+/- line tinting), `collapsible`
//   (fold long blocks behind an expander), `attached` (square the top edge to
//   sit flush under an adjoining bar), `headerless` (highlight by `language`
//   with no header bar), `unbadged` (keep the header, drop the trailing language
//   badge a `filename` already names). The inline variant honours `copy` alone.
//
// Long lines scroll horizontally by default (never truncate); `wrap` trades the
// scroller for soft-wrapping. Syntax highlighting is driven by `language` via the
// in-kit tokenizer (see ./tokenize) — unknown languages render monochrome.
//
// RN has no font-mono utility, so the monospace face is requested via an inline
// `style={MONO}` on each code Text (the same approach Badge's `mono` uses).

// The contract a platform skin fulfills. Every piece is a self-contained style
// fragment (or a token-driven function) for one part of the surface; the shell wires
// them onto the structure. For the "Shared" treatment all three platform skins point
// at the same object, so these are the single source of truth for the one look.
export interface CodeBlockSkin extends TouchTargetSkin {
  /** Shared code type (size / line-height) used by code, gutter, and terminal text. */
  codeType: TextStyle;
  /** The tightened compact ramp. */
  codeTypeCompact: TextStyle;
  /** The card snippet's ramp (the `guide` density, 12 / 1.65). */
  codeTypeGuide: TextStyle;
  /** Code foreground color (token-driven so it follows light/dark). */
  codeText: (t: ColorTokens) => TextStyle;
  /** The muted, bordered, rounded code surface (plain + numbered base), per density. */
  surface: (t: ColorTokens, density?: Density) => ViewStyle;
  /** Squares the top edge for `attached` blocks (flush under an adjoining bar). */
  attachedTop: ViewStyle;
  /** Vertical padding of the rows column, per density. */
  bodyPad: (density: Density) => ViewStyle;
  /** One code row: direction + horizontal insets, per density and gutter presence. */
  rowPad: (density: Density, gutter: boolean) => ViewStyle;
  /** Header strip carrying the filename/language label or the tab strip, per density. */
  headerBar: (t: ColorTokens, density?: Density) => ViewStyle;
  /** Header adjustments when it hosts the tab strip. */
  headerBarWithTabs: ViewStyle;
  /** Header label type (the file/language name). */
  headerLabel: (t: ColorTokens, density?: Density) => TextStyle;
  /** The trailing language badge (shown when both filename and language are set). */
  headerBadge: (t: ColorTokens) => TextStyle;
  /** Squares off the surface's top corners when a header bar sits above it. */
  surfaceUnderHeader: ViewStyle;
  /** The tab row hosted by the header bar / terminal chrome. */
  tabStrip: ViewStyle;
  /** One tab (underline when active; `dark` styles the terminal incarnation). */
  tabItem: (t: ColorTokens, active: boolean, dark: boolean) => ViewStyle;
  /** One tab's label type. */
  tabLabel: (t: ColorTokens, active: boolean, dark: boolean) => TextStyle;
  /** The soft primary wash behind a `highlightLines` row. */
  highlightRow: (t: ColorTokens, dark: boolean) => ViewStyle;
  /** The green/red wash behind an added/removed diff row. */
  diffRow: (kind: "add" | "del", dark: boolean) => ViewStyle;
  /** The +/- marker glyph type (non-selectable). */
  diffMarker: (kind: "add" | "del" | "ctx", t: ColorTokens, dark: boolean) => TextStyle;
  /** The pinned line-number column, per density. */
  gutterCol: (density: Density) => ViewStyle;
  /** One gutter row (right-aligned number), per density. */
  gutterRow: (density: Density) => ViewStyle;
  /** Dimmed line-number color. */
  gutterText: (t: ColorTokens) => TextStyle;
  /** The expander bar under a collapsed block; its ripple clip follows the card's corner at each density. */
  expanderBar: (t: ColorTokens) => ViewStyle;
  /** The expander's ripple clip: the surface's bottom corners, inside its border. */
  expanderClip: (density?: Density) => ViewStyle;
  /** The expander label type. */
  expanderLabel: (t: ColorTokens) => TextStyle;
  /** Terminal outer window: shape, border, shadow/elevation, clipping. */
  terminalOuter: (t: ColorTokens) => ViewStyle;
  /** Terminal chrome bar (dots + label / tabs / copy chip). */
  terminalChrome: ViewStyle;
  /** Chrome adjustments when it hosts the tab strip. */
  terminalChromeWithTabs: ViewStyle;
  /** A single traffic-light dot, keyed by hue. */
  trafficDot: (hue: "red" | "amber" | "green") => ViewStyle;
  /** Terminal chrome label type. */
  terminalLabel: TextStyle;
  /** Terminal body container (dark fill + vertical padding), per density. */
  terminalBody: (density: Density) => ViewStyle;
  /** The non-selectable prompt glyph. */
  terminalPrompt: TextStyle;
  /** The command line text. */
  terminalLine: TextStyle;
  /** A dimmed transcript output line. */
  terminalOutput: TextStyle;
  /** The inline pill (short mid-sentence token). */
  inlineBox: (t: ColorTokens) => ViewStyle;
  /** Inline label type (its own smaller size). */
  inlineType: TextStyle;
  /** The copyable inline pill (`inline copy`): its shape, fill and hairline, at rest or hovered. */
  inlineCopyBox: (t: ColorTokens, hovered: boolean) => ViewStyle;
  /** The copyable inline pill's code type and ink, at rest or hovered. */
  inlineCopyType: (t: ColorTokens, hovered: boolean) => TextStyle;
  /** The copyable inline pill's trailing glyph size. */
  inlineCopyIcon: number;
  /** The copy chip shape/fill (`dark` picks the terminal chip; `floating` adds its shadow), per density. */
  copyButton: (t: ColorTokens, dark: boolean, floating: boolean, density?: Density) => ViewStyle;
  /** The copy chip label. */
  copyText: (t: ColorTokens, dark: boolean) => TextStyle;
  /** Press dim opacity for pressable chrome (iOS/web feedback). */
  copyPressedOpacity: number;
}

/** One snippet in a `tabs` group: a labeled code alternative (npm / yarn / bun…). */
export interface CodeBlockTab {
  /** The tab's visible label. */
  label: string;
  /** The code this tab shows. */
  code: string;
  /** Per-tab grammar; falls back to the block-level `language`. */
  language?: string;
  /** Per-tab filename; falls back to the block-level `filename`. */
  filename?: string;
}

export interface CodeBlockAction {
  /** Icon glyph. */
  icon: IconName;
  /** Accessible action name. */
  label: string;
  /** Activate the action. */
  onPress?: (event: GestureResponderEvent) => void;
  /** When present, exposes a toggle's pressed state. */
  selected?: boolean;
}

export interface CodeBlockProps {
  /** One string child; code and active tabs take precedence. */
  children?: string;
  /** Read ANSI terminal escapes instead of diff or syntax tokens. */
  ansi?: boolean;
  /** Destructive edge, title and base ink for failed output. */
  error?: boolean;
  /** Hold copy while text is arriving; reports busy. */
  streaming?: boolean;
  /** Exact copy payload, stripped of escapes under ansi. */
  copyValue?: string;
  /** The code to render. Newlines are preserved (RN Text honors "\n"). */
  code?: string;
  /**
   * Optional filename label shown in a header bar above the surface. Honored by
   * the plain and numbered variants (and the terminal chrome label); the inline
   * pill has no header. When both are set, `filename` takes the header label and
   * `language` renders as a trailing badge.
   */
  filename?: string;
  /**
   * The snippet's language. Drives syntax highlighting (ts/tsx/js/jsx, json,
   * bash/sh, css, html, python — anything else renders monochrome) and the
   * header/terminal label when no `filename` is given.
   */
  language?: string;

  // Variant (pick one; default is the plain block).
  /** Bare execution output: selectable, wrapped monochrome text with no card, header or expander. Takes precedence over terminal, numbered and inline; other display modifiers are ignored. */
  transcript?: boolean;
  terminal?: boolean;
  numbered?: boolean;
  inline?: boolean;

  // Density (pick one; default is the comfortable ramp).
  compact?: boolean;
  /**
   * The hand-off component page's JSX card (Component.dc.html lines 171 to 174, the
   * playground's output): the block at the card corner, its header a 40 px bar on the
   * card fill, 16 in and 8 out, with its Copy a 28 px hairline button, and the code 16
   * above and below, 18 in, at the default 13 / 1.7 ramp. `compact` wins when both are passed.
   */
  playground?: boolean;
  /**
   * The hand-off component page's own snippet (Component.dc.html line 283, the Usage
   * section's block under its paragraph): the code-card corner, with the code 16 above and
   * below and 18 in at the default 13 / 1.7 ramp. `compact` and `playground` win over it.
   */
  snippet?: boolean;
  /**
   * The hand-off component page's card snippet (Component.dc.html line 288, the block in
   * a Usage guidance card): the card-snippet corner, with the code 12 above and below and
   * 14 in at 12 / 1.65. Every other density wins over it.
   */
  guide?: boolean;

  // Orthogonal modifiers.
  /**
   * Show a copy affordance (header-hosted when a header/chrome exists, else pinned
   * top-right). On the `inline` variant the whole pill becomes the copy button: a raised
   * mono chip with a trailing copy glyph that turns to a check once copied (an import
   * line a reader takes away).
   */
  copy?: boolean;
  /** Soft-wrap long lines instead of scrolling them horizontally. An overflowing unwrapped block is a keyboard tab stop; arrow keys use the platform's normal scrolling. */
  wrap?: boolean;
  /**
   * Render the code as a unified diff: the first column of every line is the
   * marker ("+" added, "-" removed, anything else context). Added/removed rows
   * tint green/red, markers stay out of the selection, and the copy chip yields
   * the post-change code (context + added lines, markers stripped).
   */
  diff?: boolean;
  /** Square the top edge (no top radius/border) to sit flush under an adjoining bar. */
  attached?: boolean;
  /**
   * Draw no header bar: `language` still drives the highlighting, but neither it nor a
   * `filename` labels the block, and `copy` floats over the code's top-right corner. For
   * a snippet whose context already names it (a docs page's usage block). Plain and
   * numbered variants; a `tabs` strip still needs its header, and the terminal keeps its
   * chrome.
   */
  headerless?: boolean;
  /**
   * Keep the header bar but draw no trailing language badge beside the copy chip:
   * `language` still drives the highlighting, for a header whose `filename` already
   * names the language (the hand-off's playground bar, Component.dc.html lines 171 to
   * 174, is "JSX · <Interface>" and a Copy button only). Nothing changes when there is
   * no `filename`, since the language is then the header's label, not a badge.
   */
  unbadged?: boolean;

  /**
   * Emphasize lines: entries are 1-based line numbers or "start-end" ranges
   * (e.g. `[2, "5-7"]`). Numbers refer to the displayed numbering, so they
   * respect `startLine`. Plain and numbered variants only.
   */
  highlightLines?: ReadonlyArray<number | string>;
  /** First displayed line number for the numbered variant (default 1). */
  startLine?: number;

  /** Fold long blocks behind a "Show all" expander (plain + numbered variants). */
  collapsible?: boolean;
  /** How many lines a collapsed block shows (default 8). */
  collapsedLines?: number;
  /** Controlled expanded state for `collapsible`. */
  expanded?: boolean;
  /** Uncontrolled initial expanded state (default false). */
  defaultExpanded?: boolean;
  /** Called when the expander toggles (fires in both modes). */
  onExpandedChange?: (expanded: boolean) => void;

  /**
   * Labeled code alternatives rendered as a tab strip in the header (or the
   * terminal chrome) — the classic npm/yarn/bun switcher. Each tab supplies its
   * own code and optional language/filename.
   */
  tabs?: ReadonlyArray<CodeBlockTab>;
  /** Controlled active tab index. */
  active?: number;
  /** Uncontrolled initial tab index (default 0). */
  defaultActive?: number;
  /** Called with the next tab index when a tab is selected (fires in both modes). */
  onTabChange?: (index: number) => void;

  /** The terminal prompt marker (default "$"). Lines starting with it render as commands. */
  prompt?: string;

  /**
   * Called when the copy affordance is pressed, with the copied text. The chip
   * also writes the clipboard itself (navigator.clipboard on web, the optional
   * expo-clipboard peer on native), so this is for side effects, not plumbing.
   */
  onCopy?: (code: string, event: GestureResponderEvent) => void;

  /** E2E hook forwarded to the root element. */
  testID?: string;

  /** Composition within a parent only, never a restyle hook and never a width: the parent layout container provides the bounds. */
  style?: LayoutStyle;
  // Output
  /** Maximum visible code lines before vertical scrolling. No cap by default. */
  maxLines?: number;
  /** Follow the end until the reader scrolls up. Requires maxLines. */
  follows?: boolean;
  // Header and footer
  /** Named icon actions before the copy control. */
  actions?: ReadonlyArray<CodeBlockAction>;
  /** Content below the code and expander; terminal nodes own their colours. */
  footer?: ReactNode;
}

// Variant precedence when more than one is passed: first match wins.
export function variantOf(p: CodeBlockProps): Variant {
  if (p.transcript) return "transcript";
  if (p.terminal) return "terminal";
  if (p.numbered) return "numbered";
  if (p.inline) return "inline";
  return "plain";
}

/** The block's density (pick one): the tightened ramp, the hand-off's playground card, its page snippet, its card snippet, or the default. */
export type Density = "compact" | "playground" | "snippet" | "guide" | "default";

// Density precedence when more than one is passed: first match wins.
export function densityOf(p: CodeBlockProps): Density {
  if (p.compact) return "compact";
  if (p.playground) return "playground";
  if (p.snippet) return "snippet";
  if (p.guide) return "guide";
  return "default";
}

const DEFAULT_CODE = 'const theme = getTheme();\nsetTheme(theme === "dark" ? "light" : "dark");';

// --- pure helpers ------------------------------------------------------------

interface DiffLine {
  kind: "add" | "del" | "ctx";
  text: string;
}

// Unified-diff column parse: the FIRST character of each line is the marker
// ("+", "-", or a space for context; a line with no marker column is context
// verbatim), and the rest of the line is the content.
function parseDiffLine(line: string): DiffLine {
  const c = line[0];
  if (c === "+") return { kind: "add", text: line.slice(1) };
  if (c === "-") return { kind: "del", text: line.slice(1) };
  if (c === " ") return { kind: "ctx", text: line.slice(1) };
  return { kind: "ctx", text: line };
}

const DIFF_GLYPH: Record<DiffLine["kind"], string> = { add: "+", del: "-", ctx: " " };

// Expand a highlightLines spec into the set of displayed line numbers.
function parseHighlightLines(spec: ReadonlyArray<number | string> | undefined): Set<number> {
  const out = new Set<number>();
  if (!spec) return out;
  for (const entry of spec) {
    if (typeof entry === "number") {
      out.add(entry);
      continue;
    }
    const range = /^(\d+)\s*-\s*(\d+)$/.exec(entry.trim());
    if (range) {
      const a = Number(range[1]);
      const b = Number(range[2]);
      for (let n = Math.min(a, b); n <= Math.max(a, b); n++) out.add(n);
      continue;
    }
    const single = /^(\d+)$/.exec(entry.trim());
    if (single) {
      out.add(Number(single[1]));
      continue;
    }
    devWarn(
      true,
      `[canvas] <CodeBlock />: unrecognized highlightLines entry "${entry}" (use a line number or a "start-end" range); it is ignored.`,
    );
  }
  return out;
}

// --- local layout fragments --------------------------------------------------

// relative wrapper for the absolutely-positioned copy chip.
const RELATIVE: ViewStyle = { position: "relative" };
// Under glass the root takes the code surface's shape (its radius and border, where the
// material's rim sits) but not its clip. The root hosts the copy chips, whose touch area
// reaches past its edge on Android, and React Native hit-tests a clipping view only inside
// its own bounds plus its own slop (src/style/touch-target.ts). Nothing it holds paints into
// its rounded corners: the rows sit inside the inner surface's padding, the header's fill
// rounds its own corners inside the border, and the glass material clips itself.
const GLASS_ROOT: ViewStyle = { padding: 0, overflow: "visible" };
// Fill the remaining row width. Longhands on purpose: RNW compiles `flex: 1`
// shorthand to a 0% basis that collapses inside some containers.
const FLEX_FILL: ViewStyle = { flexGrow: 1, flexShrink: 1, flexBasis: "0%" };
// Horizontal-scroll content: grow to at least the viewport width, but NEVER
// shrink/zero-base — that would clamp the content to the scroller's width and
// soft-wrap long lines instead of letting them extend and scroll (seen on iOS).
const GROW: ViewStyle = { flexGrow: 1 };
// The floating copy chip's anchor (measured so code rows reserve an end inset).
const FLOATING_CHIP: ViewStyle = { flexDirection: "row", gap: 4, position: "absolute", top: 8, end: 8, zIndex: 10 };
// The header's trailing cluster (badge + copy chip).
const HEADER_END: ViewStyle = { flexDirection: "row", alignItems: "center", gap: 4, marginStart: "auto" };
// The chrome/tab strip wrapper next to the traffic dots.
const CHROME_TABS: ViewStyle = { marginStart: 8, flexDirection: "row", flexShrink: 1 };
const ROW: ViewStyle = { flexDirection: "row", direction: "ltr" };
const WRAP_TEXT: TextStyle = { flexShrink: 1 };
const DOCS_CODE_TYPE: TextStyle = { fontSize: 13, lineHeight: 22.1 };

function footerStyle(tokens: ColorTokens, density: Density): ViewStyle {
  return { flexDirection: "row", alignItems: "center", justifyContent: "center", paddingHorizontal: density === "compact" ? 10 : 12, paddingBottom: density === "compact" ? 10 : 12, gap: 8 };
}

type OutputAreaProps = {
  cap?: number; follows: boolean; frame: ReturnType<typeof useFocusFrame>;
  lineHeight: number; children: ReactNode;
};
function OutputArea(props: OutputAreaProps) {
  return props.cap == null ? props.children : <OutputViewport {...props} cap={props.cap} />;
}
function OutputViewport({ cap, follows, frame, lineHeight, children }: OutputAreaProps & { cap: number }) {
  const scroll = useRef<NativeScrollView>(null);
  const inactive = useRef<NativeScrollView>(null);
  const tail = useTailFollow(follows ? scroll : inactive, lineHeight);
  const focus = useScrollFocus("vertical");
  return <ScrollView {...focus} {...frame.target} ref={node => { scroll.current = node; frame.target.ref(node); }}
    nestedScrollEnabled scrollEventThrottle={16}
    style={[{ maxHeight: cap }, FOCUS_RESET]}
    onLayout={event => { focus.onLayout(event); tail.onLayout(event.nativeEvent.layout.height); }}
    onContentSizeChange={(width, height) => { focus.onContentSizeChange(width, height); tail.onContentSizeChange(height); }}
    onScroll={event => { const e = event.nativeEvent; tail.onScroll(e.contentOffset.y, e.layoutMeasurement.height, e.contentSize.height); }}
  >{children}</ScrollView>;
}

export function createCodeBlock(skin: CodeBlockSkin) {
  const AnsiText = memo(function AnsiText({ spans, base, dark, terminal = false }: { spans: AnsiSpan[]; base: StyleProp<TextStyle>; dark: boolean; terminal?: boolean }) {
    const theme = useTheme();
    const tokens = terminal ? darkColors : theme.tokens;
    const bed = terminal ? tokens.background : tokens["surface-sunken"];
    const baseInk = StyleSheet.flatten(base)?.color as string | undefined;
    return <Text selectable style={base}>{spans.map((span, i) => {
      const a = span.style;
      const ink = a.foreground == null ? undefined : ansiInk(a.foreground, tokens, dark);
      const fill = a.background == null ? undefined : ansiWash(a.background, tokens, dark);
      const style: TextStyle = {
        color: a.inverse ? bed : ink ?? (a.dim ? tokens["muted-foreground"] : undefined),
        backgroundColor: a.inverse ? ink ?? (a.dim ? tokens["muted-foreground"] : baseInk ?? tokens.foreground) : fill,
        fontWeight: a.bold ? "700" : undefined,
        fontStyle: a.italic ? "italic" : undefined,
        textDecorationLine: a.underline && a.strikethrough ? "underline line-through" : a.underline ? "underline" : a.strikethrough ? "line-through" : undefined,
      };
      return <Text key={i} style={style}>{span.text}</Text>;
    })}</Text>;
  }, (a, b) => a.dark === b.dark && a.terminal === b.terminal && a.base === b.base && sameAnsiSpans(a.spans, b.spans));
  function ActionChip({ action, dark, density }: { action: CodeBlockAction; dark: boolean; density: Density }) {
    const theme = useTheme();
    const tokens = dark ? darkColors : theme.tokens;
    const side = density === "playground" ? 28 : 24;
    const box: ViewStyle = { ...skin.copyButton(tokens, dark, false, density), width: side, height: side, minHeight: side, paddingHorizontal: 0, paddingVertical: 0, justifyContent: "center", backgroundColor: action.selected ? tokens["primary-soft"] : undefined };
    const target = useSeededMinTargetSlop(skin.minTarget, styleBox(box, side), { axis: "vertical" });
    return <RippleClip shape={cornerRadii(box)} hitSlop={target.hitSlop}>
      <Pressable {...target} accessibilityRole="button" accessibilityLabel={action.label}
        accessibilityState={action.selected == null ? undefined : { selected: action.selected }} aria-pressed={action.selected}
        onPress={action.onPress} style={box} android_ripple={surfaceRipple(tokens)}>
        <Icon {...{ [action.icon]: true }} decorative size={12} color={action.selected ? tokens["primary-text"] : tokens["muted-foreground"]} />
      </Pressable>
    </RippleClip>;
  }

  // One tokenized code line as nested spans. Kind "text" spans inherit the base
  // color (so the terminal's fixed-dark body keeps its own foreground), and every
  // other kind gets its theme-aware syntax color.
  const LineSpans = memo(function LineSpans({
    spans,
    base,
    dark,
  }: {
    spans: CodeToken[];
    base: StyleProp<TextStyle>;
    dark: boolean;
  }) {
    const { tokens } = useTheme();
    return (
      <Text selectable style={base}>
        {spans.map((s, i) =>
          s.kind === "text" ? (
            s.text
          ) : (
            <Text key={i} style={{ color: syntaxColor(s.kind, tokens, dark) }}>
              {s.text}
            </Text>
          ),
        )}
      </Text>
    );
  }, (a, b) => a.dark === b.dark && a.base === b.base && sameSpans(a.spans, b.spans));

  // The copy chip. Positioning belongs to the caller (header slot or the
  // measured floating wrapper); the chip itself is just the bordered pill.
  function CopyChip({
    dark,
    floating,
    density = "default",
    copied,
    failed = false,
    disabled = false,
    onPress,
  }: {
    dark: boolean;
    floating: boolean;
    /** The block's density: the playground card's Copy is the hand-off's 28 px button. */
    density?: Density;
    copied: boolean;
    failed?: boolean;
    disabled?: boolean;
    onPress: (event: GestureResponderEvent) => void;
  }) {
    const { tokens } = useTheme();
    // The bounded ripple is clipped to the rounded chip by the RippleClip parent
    // (Android only; a same-node overflow:"hidden" cannot clip it — see
    // src/style/ripple-clip). The chip's Android `elevation` moves to the wrapper
    // (whose own shadow is unclipped by its child-overflow); iOS `shadow*` stays
    // on the inner Pressable.
    const { elevation, ...box } = StyleSheet.flatten(
      skin.copyButton(tokens, dark, floating, density),
    ) as ViewStyle & { elevation?: number };
    const { parent: elevParent } = splitElevation({ elevation });
    // Seed the tap area before layout from the skin's icon box or labelled pill.
    // Its clipping wrapper must carry the same slop as the pressable.
    const target = useSeededMinTargetSlop(skin.minTarget, styleBox(box, skin.copyText(tokens, dark).lineHeight), { axis: "vertical" });
    return (
      <RippleClip shape={cornerRadii(box)} hitSlop={target.hitSlop} style={elevParent}>
        <Pressable
          {...target}
          android_ripple={surfaceRipple(tokens)}
          style={({ pressed }) => [box, pressDim(pressed, skin.copyPressedOpacity), disabled ? { opacity: 0.5 } : null]}
          onPress={onPress}
          accessibilityRole="button"
          disabled={disabled} accessibilityState={{ disabled }} aria-disabled={disabled}
          accessibilityLabel={failed ? COPY_WORDS.failed : copied ? COPY_WORDS.copied : "Copy code"}
        >
          {failed ? <Icon x size={12} decorative color={destructiveText(dark ? darkColors : tokens)} /> : copied ? (
            <Icon check size={12} decorative color={skin.copyText(tokens, dark).color as string} />
          ) : (
            <Icon copy size={12} decorative color={skin.copyText(tokens, dark).color as string} />
          )}
          {density !== "default" && density !== "compact" ? <Text style={skin.copyText(tokens, dark)}>{failed ? COPY_WORDS.failed : copied ? "Copied" : "Copy"}</Text> : null}
        </Pressable>
      </RippleClip>
    );
  }

  // A copyable pill hugs its code but never runs past the bounds its parent gives it: a
  // long line (a detail page's import) wraps inside the pill instead of pushing the page
  // sideways on a phone, as Card's reference row caps itself.
  const INLINE_COPY_CAP: ViewStyle = { maxWidth: "100%" };

  // The copyable inline pill (`inline copy`): the whole pill is one copy button, its code
  // in one ink with a trailing glyph that flips to a check once copied. A control with a
  // surface of its own, so under glass it is a control-layer pane; the hovered accent
  // hairline is a state border that stays over the pane.
  function InlineCopy({
    code,
    copied,
    failed,
    onPress,
    testID,
    style,
  }: {
    code: string;
    copied: boolean;
    failed: boolean;
    onPress: (event: GestureResponderEvent) => void;
    testID?: string;
    style?: LayoutStyle;
  }) {
    const theme = useMaterialTheme({ layer: "control" });
    const { tokens } = theme;
    // Hover feedback is the web's alone (src/style/hover.tsx, `webHover`).
    const { hovered, target: hoverTarget } = useHover(webHover(true) === true);
    const hug = useHugStyle();
    const box = skin.inlineCopyBox(tokens, hovered);
    const type = skin.inlineCopyType(tokens, hovered);
    const container = paneStyle(theme, box, hovered);
    // The pill is 34 tall, under both native minimums: its slop is seeded from its own
    // box so the touch area is in place before the first layout.
    const target = useSeededMinTargetSlop(skin.minTarget, styleBox(box, type.lineHeight));
    return (
      <RippleClip shape={cornerRadii(box)} hitSlop={target.hitSlop} style={[hug, INLINE_COPY_CAP, style]} {...hoverTarget}>
        <Pressable
          {...target}
          testID={testID}
          onPress={onPress}
          android_ripple={paneRipple(theme, surfaceRipple(tokens))}
          style={({ pressed }) => [container, pressDim(pressed, skin.copyPressedOpacity)]}
          accessibilityRole="button"
          accessibilityLabel={failed ? COPY_WORDS.failed : copied ? "Copied" : `Copy ${code}`}
        >
          <GlassPane layer="control" shape={box} stateBorder={hovered} />
          <Text selectable={false} style={[type, MONO]}>{code}</Text>
          <Icon
            {...(failed ? { x: true, color: destructiveText(tokens) } : copied ? { check: true, success: true } : { copy: true, color: type.color as string })}
            size={skin.inlineCopyIcon}
            decorative
          />
        </Pressable>
      </RippleClip>
    );
  }

  // The tab strip hosted by the header bar or the terminal chrome.
  function TabStrip({
    tabs,
    active,
    onSelect,
    dark,
  }: {
    tabs: ReadonlyArray<CodeBlockTab>;
    active: number;
    onSelect: (index: number) => void;
    dark: boolean;
  }) {
    const { tokens } = useTheme();
    return (
      <View style={skin.tabStrip} accessibilityRole="tablist">
        {tabs.map((tab, i) => {
          const isActive = i === active;
          return (
            <Pressable
              key={`${tab.label}-${i}`}
              onPress={() => onSelect(i)}
              accessibilityRole="tab"
              // Dual alias: RNW forwards neither accessibilityState nor its
              // aria mapping, so both are set (see test/a11y-state.test.tsx).
              accessibilityState={{ selected: isActive }}
              aria-selected={isActive}
              style={({ pressed }) => [
                skin.tabItem(tokens, isActive, dark),
                pressDim(pressed, skin.copyPressedOpacity),
              ]}
            >
              <Text style={skin.tabLabel(tokens, isActive, dark)} numberOfLines={1}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    );
  }

  return function CodeBlock(props: CodeBlockProps) {
    const {
      copy,
      wrap: wrapProp,
      diff: diffProp,
      onCopy,
      testID,
      style,
      highlightLines,
      startLine = 1,
      prompt = "$",
      collapsible,
      collapsedLines = 8,
      attached = false,
    } = props;
    const variant = variantOf(props);
    const density = densityOf(props);
    const traceOutput = useContext(TraceOutputContext);
    const wrap = wrapProp ?? traceOutput;
    const supportsOutput = variant !== "inline" && variant !== "transcript";
    const ansi = supportsOutput && !!props.ansi;
    const error = supportsOutput && !!props.error;
    const streaming = supportsOutput && !!props.streaming;
    const actions = supportsOutput ? props.actions : undefined;
    const diff = !ansi && diffProp;
    const regionId = useId();
    const outputFrame = useFocusFrame();
    const codeCopy = useCopy("CodeBlock");
    const copied = codeCopy.state === "copied";
    const failed = codeCopy.state === "failed";
    devWarn(supportsOutput && !!props.follows && !props.maxLines, "[canvas] CodeBlock: follows needs maxLines.");
    const scrollFocus = useHorizontalScrollFocus();
    // The overflowing scroller is a keyboard stop that sits flush inside the block's
    // clipping card, so the card draws its focus ring (src/style/focus-frame.tsx).
    const focusFrame = useFocusFrame();
    // The anatomy parts a docs AnatomyProvider numbers (src/style/anatomy.tsx), in the
    // hand-off's order: Frame, Filename, Code, Copy button, Line numbers, taken before the
    // tree's AnatomyScope so the tab strip and the caller's code register nothing of their own.
    const framePart = useAnatomyPart("Frame");
    const filenamePart = useAnatomyPart("Filename");
    const codePart = useAnatomyPart("Code");
    const copyPart = useAnatomyPart("Copy button");
    const lineNumbersPart = useAnatomyPart("Line numbers");
    const theme = useMaterialTheme({ static: true });
    const { tokens, dark } = theme;

    // Tabs: the active tab supplies code/language/filename, falling back to the
    // block-level props. Raw props go into the hook (controlled iff provided).
    const tabList = props.tabs && props.tabs.length > 0 ? props.tabs : undefined;
    const [activeRaw, setActive] = useControllableState<number>(
      props.active,
      props.defaultActive ?? 0,
      props.onTabChange,
    );
    const active = tabList ? Math.min(Math.max(activeRaw, 0), tabList.length - 1) : 0;
    const tab = tabList?.[active];

    const code = (tab?.code ?? props.code ?? props.children ?? DEFAULT_CODE).replace(/\r\n/g, "\n");
    const language = tab?.language ?? props.language;
    const filename = tab?.filename ?? props.filename;

    const [expanded, setExpanded] = useControllableState<boolean>(
      props.expanded,
      props.defaultExpanded ?? false,
      props.onExpandedChange,
    );

    // The floating chip's measured width, reserved as an end inset so long first
    // lines never render (or scroll) underneath it.
    const [copyInset, setCopyInset] = useState(0);

    const ansiLines = useMemo(() => ansi ? parseAnsi(code) : undefined, [ansi, code]);
    // Tokenized body for the plain/numbered variants (diff strips markers first
    // so highlighting sees clean code).
    const parsed = useMemo(() => {
      if (variant === "transcript") return { diffLines: undefined, contentLines: [], tokenLines: [] };
      const rawLines = ansiLines ? ansiLines.map(line => line.map(span => span.text).join("")) : code.split("\n");
      const diffLines = diff ? rawLines.map(parseDiffLine) : undefined;
      const contentLines = diffLines ? diffLines.map((d) => d.text) : rawLines;
      const tokenLines = ansiLines ? contentLines.map(text => [{ text, kind: "text" as const }]) : tokenize(contentLines.join("\n"), language);
      return { diffLines, contentLines, tokenLines };
    }, [code, language, diff, variant, ansiLines]);

    // Terminal rows: transcript mode (any line carrying the prompt marker) marks
    // the rest as dimmed output; otherwise every line is a command.
    const term = useMemo(() => {
      if (variant !== "terminal") return undefined;
      const rawLines = ansiLines ? ansiLines.map(line => line.map(span => span.text).join("")) : code.split("\n");
      const marker = `${prompt} `;
      const transcript = rawLines.some((l) => l.startsWith(marker));
      const rows = rawLines.map((line) => {
        if ((transcript && !line.startsWith(marker)) || (ansi && !transcript)) {
          return { kind: "out" as const, text: line, spans: [] as CodeToken[] };
        }
        const text = ansi ? stripAnsi(transcript ? line.slice(marker.length) : line) : transcript ? line.slice(marker.length) : line;
        return { kind: "cmd" as const, text, spans: tokenize(text, language ?? "bash")[0] ?? [] };
      });
      return { transcript, rows };
    }, [variant, code, prompt, language, ansi, ansiLines]);

    // What the copy chip yields: the runnable result, never chrome. A transcript
    // copies its commands (prompts stripped); a diff copies the post-change code
    // (context + added lines, markers stripped); everything else copies verbatim.
    const copyPayload = useMemo(() => {
      if (term?.transcript) {
        return term.rows.filter((r) => r.kind === "cmd").map((r) => r.text).join("\n");
      }
      if (parsed.diffLines) {
        return parsed.diffLines.filter((d) => d.kind !== "del").map((d) => d.text).join("\n");
      }
      return code;
    }, [term, parsed, code]);

    const payload = ansi ? stripAnsi(props.copyValue ?? copyPayload) : props.copyValue ?? copyPayload;
    function handleCopy(event: GestureResponderEvent) {
      if (streaming) return;
      onCopy?.(payload, event);
      codeCopy.copy(payload, !!onCopy);
    }

    const highlights = useMemo(() => parseHighlightLines(highlightLines), [highlightLines]);

    const type = density === "compact" ? skin.codeTypeCompact : density === "guide" ? skin.codeTypeGuide : density === "playground" || density === "snippet" ? DOCS_CODE_TYPE : skin.codeType;
    const terminalBase = useMemo(() => [type, MONO, skin.terminalLine, wrap ? WRAP_TEXT : null,
      error ? { color: destructiveText(darkColors) } : null], [type, wrap, error]);
    const terminalOutputBase = useMemo(() => [type, MONO, skin.terminalOutput, wrap ? WRAP_TEXT : null,
      error ? { color: destructiveText(darkColors) } : null], [type, wrap, error]);
    const codeBase = useMemo(() => [type, skin.codeText(tokens), MONO, wrap ? WRAP_TEXT : null,
      error ? { color: destructiveText(tokens) } : null], [type, tokens, wrap, error]);
    const maxLines = supportsOutput && props.maxLines != null && Number.isFinite(props.maxLines)
      ? Math.max(1, Math.floor(props.maxLines)) : undefined;
    const outputCap = maxLines == null ? undefined : maxLines * (type.lineHeight ?? 20) + Number(skin.bodyPad(density).paddingVertical ?? 0) * 2;
    const margin = (density === "default" || density === "compact") ? { marginTop: traceOutput ? 16 : 24 } : null;
    // Empty lines render an empty Text; the row keeps its height via minHeight.
    const rowMin: ViewStyle = { minHeight: type.lineHeight };

    // Preserve the execution stream as one selectable text node: no prompt parsing,
    // syntax highlighting, line-number gutter or collapse machinery.
    if (variant === "transcript") {
      return <View testID={testID} style={[{ width: "100%", minWidth: 0 }, style]}><Text selectable style={[type, TRANSCRIPT_MONO, skin.codeText(tokens), WRAP_TEXT]}>{tab?.code ?? props.code ?? props.children ?? ""}</Text></View>;
    }

    // Inline: a short token rendered as an inline pill. No header or wrap; `copy` turns
    // the pill into the copy button itself.
    if (variant === "inline" && copy) {
      return <InlineCopy code={code} copied={copied} failed={failed} onPress={handleCopy} testID={testID} style={style} />;
    }
    if (variant === "inline") {
      const inlineSpans = parsed.tokenLines.flatMap((line, i) =>
        i > 0 ? [{ text: "\n", kind: "text" as const }, ...line] : line,
      );
      return (
        <View testID={testID} style={[skin.inlineBox(tokens), style]}>
          <LineSpans
            spans={inlineSpans}
            base={[skin.codeText(tokens), MONO, skin.inlineType]}
            dark={dark}
          />
        </View>
      );
    }

    // Terminal: a dark window with a chrome bar over a dark body. The chrome
    // hosts the label (or the tab strip) and the copy chip; command lines get a
    // non-selectable prompt, transcript output lines render dimmed.
    if (variant === "terminal" && term) {
      const label = filename ?? language ?? "bash";
      const terminalFolds = !!collapsible && term.rows.length > collapsedLines;
      const terminalCount = terminalFolds && !expanded ? collapsedLines : term.rows.length;
      const rows = (
        <View nativeID={regionId} style={[GROW, { direction: "ltr" }, skin.terminalBody(density)]}>
          {term.rows.slice(0, terminalCount).map((row, i) => (
            <View key={i} style={[skin.rowPad(density, false), rowMin]}>
              {row.kind === "cmd" ? (
                <>
                  <Text style={[type, MONO, skin.terminalPrompt]}>{`${prompt} `}</Text>
                  <LineSpans
                    spans={row.spans}
                    base={terminalBase}
                    dark
                  />
                </>
              ) : ansi ? <AnsiText spans={ansiLines?.[i] ?? []} base={terminalOutputBase} dark terminal /> : (
                <Text selectable style={[type, MONO, skin.terminalOutput, wrap ? WRAP_TEXT : null, error ? { color: destructiveText(darkColors) } : null]}>
                  {row.text}
                </Text>
              )}
            </View>
          ))}
        </View>
      );
      return (
        <View testID={testID} aria-busy={streaming || undefined} accessibilityState={{ busy: streaming || undefined }} style={[skin.terminalOuter(tokens), margin, error ? { borderColor: darkColors.destructive } : null, outputFrame.ring(), attached ? skin.attachedTop : null, style, focusFrame.ring()]}>
          {/* Chrome bar: three traffic-light dots, the label or tab strip, the copy chip. */}
          <View style={[skin.terminalChrome, tabList ? skin.terminalChromeWithTabs : null]}>
            <View style={skin.trafficDot("red")} />
            <View style={skin.trafficDot("amber")} />
            <View style={skin.trafficDot("green")} />
            {tabList ? (
              <View style={CHROME_TABS}>
                <TabStrip tabs={tabList} active={active} onSelect={setActive} dark />
              </View>
            ) : (
              <Text style={[skin.terminalLabel, MONO, error ? { color: destructiveText(darkColors) } : null]}>{label}</Text>
            )}
            {copy || actions?.length ? (
              <View style={[HEADER_END, (density === "default" || density === "compact") ? { marginVertical: -4, marginEnd: -6 } : null]}>
                {actions?.map((action, i) => <ActionChip key={i} action={action} dark density={density} />)}
                {copy ? <CopyChip dark floating={false} density={density} copied={copied} failed={failed} disabled={streaming} onPress={handleCopy} /> : null}
              </View>
            ) : null}
          </View>
          <OutputArea cap={terminalFolds && !expanded ? undefined : outputCap} follows={!!props.follows} frame={outputFrame} lineHeight={type.lineHeight ?? 20}>
          {wrap ? (
            rows
          ) : (
            <ScrollView {...scrollFocus} {...focusFrame.target} horizontal showsHorizontalScrollIndicator={false} style={FOCUS_RESET} contentContainerStyle={GROW}>
              {rows}
            </ScrollView>
          )}
          </OutputArea>
          {terminalFolds ? <Pressable accessibilityRole="button" accessibilityState={{ expanded }} aria-expanded={expanded} aria-controls={regionId}
            onPress={() => setExpanded(!expanded)} style={skin.expanderBar(darkColors)}>
            <Text style={skin.expanderLabel(darkColors)}>{expanded ? "Show less" : `Show all ${term.rows.length} lines`}</Text>
          </Pressable> : null}
          {props.footer != null ? <View style={footerStyle(darkColors, density)}>{typeof props.footer === "string" ? <Text style={skin.terminalLabel}>{props.footer}</Text> : props.footer}</View> : null}
        </View>
      );
    }

    // Plain / numbered: the muted surface. Numbered pins a line-number gutter
    // outside the horizontal scroller so digits never scroll; rows carry the
    // full-bleed highlight/diff tints.
    const gutter = variant === "numbered";
    const { diffLines, contentLines, tokenLines } = parsed;
    const total = contentLines.length;
    const folds = !!collapsible && total > collapsedLines;
    const visibleCount = folds && !expanded ? collapsedLines : total;

    // The header exists when there is a tab strip or a filename/language label;
    // `headerless` drops the label, so only a tab strip still draws it.
    const headerLeft = props.headerless ? undefined : (filename ?? language);
    const hasHeader = !!(tabList || headerLeft);
    // The chip floats over the code only when no header can host it.
    const floatingCopy = (!!copy || !!actions?.length) && !hasHeader;

    const rowTint = (i: number): ViewStyle | null => {
      if (highlights.has(startLine + i)) return skin.highlightRow(tokens, dark);
      const kind = diffLines?.[i]?.kind;
      if (kind === "add" || kind === "del") return skin.diffRow(kind, dark);
      return null;
    };

    const rowsCol = (
      <View
        style={[
          GROW,
          skin.bodyPad(density),
          hasHeader && (density === "compact" || density === "default") ? { paddingTop: density === "compact" ? 6 : 8 } : null,
          props.footer != null && (density === "compact" || density === "default") ? { paddingBottom: density === "compact" ? 6 : 8 } : null,
          copyInset > 0 ? { paddingEnd: copyInset } : null,
        ]}
      >
        {tokenLines.slice(0, visibleCount).map((spans, i) => (
          <View key={i} style={[skin.rowPad(density, gutter && !wrap), rowMin, rowTint(i)]}>
            {gutter && wrap ? <Text ref={i === 0 ? lineNumbersPart?.ref : undefined} onLayout={i === 0 ? lineNumbersPart?.onLayout : undefined}
              aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
              style={[type, MONO, skin.gutterText(tokens), { marginEnd: 12, minWidth: String(startLine + total - 1).length * (type.fontSize ?? 14) * 0.65, textAlign: "right" }]}>{String(startLine + i)}</Text> : null}
            {diffLines ? (
              <Text style={[type, MONO, skin.diffMarker(diffLines[i].kind, tokens, dark)]}>
                {`${DIFF_GLYPH[diffLines[i].kind]} `}
              </Text>
            ) : null}
            {ansiLines ? <AnsiText spans={ansiLines[i] ?? []} base={codeBase} dark={dark} /> : <LineSpans spans={spans} base={codeBase} dark={dark} />}
          </View>
        ))}
      </View>
    );

    const glass = isGlass(theme);
    return (
      <AnatomyScope>
      <AnatomyPart part={framePart}>
      <GlassSurface
        layer="content"
        stateBorder={error}
        testID={testID}
        style={[
          RELATIVE, margin,
          glass ? skin.surface(tokens, density) : null,
          glass ? GLASS_ROOT : null,
          glass && error ? { borderColor: tokens.destructive } : null,
          outputFrame.ring(),
          style,
          // Under glass the root carries the card's corners; in solid mode the header
          // and the surface round their own, so the ring takes the card's shape.
          focusFrame.ring(glass ? undefined : [skin.surface(tokens, density), attached ? skin.attachedTop : null]),
        ]}
      >
        {hasHeader ? (
          <View
            style={[
              glass ? withInnerFill(theme, { ...skin.headerBar(tokens, density), borderWidth: 0, borderBottomWidth: 0 }, "soft") : skin.headerBar(tokens, density),
              tabList ? skin.headerBarWithTabs : null,
              attached ? skin.attachedTop : null,
              error ? { borderColor: tokens.destructive } : null,
            ]}
          >
            {tabList ? (
              <TabStrip tabs={tabList} active={active} onSelect={setActive} dark={false} />
            ) : (
              <Text ref={filenamePart?.ref} onLayout={filenamePart?.onLayout} style={[skin.headerLabel(tokens, density), error ? { color: destructiveText(tokens) } : null]} numberOfLines={1}>
                {headerLeft}
              </Text>
            )}
            <View style={[HEADER_END, (density === "default" || density === "compact") ? { marginVertical: -4, marginEnd: -6 } : null]}>
              {/* The hand-off's playground bar (Component.dc.html lines 171 to 174) is the
                  "JSX · <Interface>" label and the Copy button only; `unbadged` drops the
                  badge for a filename that already names the language. */}
              {!tabList && filename && language && !props.unbadged ? (
                <Text style={[skin.headerBadge(tokens), MONO]}>{language}</Text>
              ) : null}
              {actions?.map((action, i) => <ActionChip key={i} action={action} dark={false} density={density} />)}
              {copy ? (
                <AnatomyPart part={copyPart}>
                  <CopyChip dark={false} floating={false} density={density} copied={copied} failed={failed} disabled={streaming} onPress={handleCopy} />
                </AnatomyPart>
              ) : null}
            </View>
          </View>
        ) : null}
        {floatingCopy ? (
          <View
            style={FLOATING_CHIP}
            onLayout={(e) => {
              const width = e.nativeEvent.layout?.width ?? 0;
              // 16 = the chip's end offset (8) plus a small clearance gap.
              setCopyInset((prev) => Math.max(prev, Math.ceil(width) + 16));
            }}
          >
            {actions?.map((action, i) => <ActionChip key={i} action={action} dark={false} density={density} />)}
            {copy ? <CopyChip dark={false} floating density={density} copied={copied} failed={failed} disabled={streaming} onPress={handleCopy} /> : null}
          </View>
        ) : null}
        <View
          style={[
            glass ? { ...skin.surface(tokens, density), backgroundColor: "transparent", borderWidth: 0, borderTopWidth: 0, borderRadius: 0 } : skin.surface(tokens, density),
            hasHeader ? skin.surfaceUnderHeader : null,
            !hasHeader && attached ? skin.attachedTop : null,
            error ? { borderColor: tokens.destructive } : null,
          ]}
        >
          <OutputArea cap={folds && !expanded ? undefined : outputCap} follows={!!props.follows} frame={outputFrame} lineHeight={type.lineHeight ?? 20}>
          <View nativeID={regionId} aria-busy={streaming || undefined} accessibilityState={{ busy: streaming || undefined }} ref={codePart?.ref} onLayout={codePart?.onLayout} style={ROW}>
            {gutter && !wrap ? (
              <View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[skin.gutterCol(density), skin.bodyPad(density), hasHeader && (density === "default" || density === "compact") ? { paddingTop: density === "compact" ? 6 : 8 } : null]}>
                {Array.from({ length: visibleCount }, (_, i) => (
                  <View
                    key={i}
                    ref={i === 0 ? lineNumbersPart?.ref : undefined}
                    onLayout={i === 0 ? lineNumbersPart?.onLayout : undefined}
                    style={[skin.gutterRow(density), rowMin, rowTint(i)]}
                  >
                    <Text style={[type, skin.gutterText(tokens), MONO]}>
                      {String(startLine + i)}
                    </Text>
                  </View>
                ))}
              </View>
            ) : null}
            {wrap ? (
              <View style={FLEX_FILL}>{rowsCol}</View>
            ) : (
              <ScrollView
                {...scrollFocus}
                {...focusFrame.target}
                horizontal
                showsHorizontalScrollIndicator={false}
                style={[FLEX_FILL, FOCUS_RESET]}
                contentContainerStyle={GROW}
              >
                {rowsCol}
              </ScrollView>
            )}
          </View>
          </OutputArea>
          {folds ? (
            <RippleClip shape={skin.expanderClip(density)}>
              <Pressable
                android_ripple={surfaceRipple(tokens)}
                onPress={() => setExpanded(!expanded)}
                accessibilityRole="button"
                // Dual alias: RNW drops accessibilityState (see test/a11y-state.test.tsx).
                accessibilityState={{ expanded }}
                aria-expanded={expanded}
                aria-controls={regionId}
                style={({ pressed }) => [skin.expanderBar(tokens), pressDim(pressed, skin.copyPressedOpacity)]}
              >
                <Icon {...(expanded ? { chevronUp: true } : { chevronDown: true })} muted decorative size={14} />
                <Text style={skin.expanderLabel(tokens)}>
                  {expanded ? "Show less" : `Show all ${total} lines`}
                </Text>
              </Pressable>
            </RippleClip>
          ) : null}
          {props.footer != null ? <View style={footerStyle(tokens, density)}>{typeof props.footer === "string" ? <Text style={skin.headerLabel(tokens, density)}>{props.footer}</Text> : props.footer}</View> : null}
        </View>

      </GlassSurface>
      </AnatomyPart>
      </AnatomyScope>
    );
  };
}
