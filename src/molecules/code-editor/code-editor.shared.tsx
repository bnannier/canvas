import { memo, useId, useMemo, useRef, useState } from "react";
import type { ComponentRef } from "react";
import type { GestureResponderEvent, TextStyle } from "react-native";
import type { Button as WebButton } from "../../atoms/button/button.js";
import { Icon } from "../../atoms/icon/icon.js";
import { useMaterialTheme } from "../../style/glass-surface/use-material-theme.js";
import { useInputEscapeBridge } from "../../style/escape-layer.js";
import { innerFill, GlassSurface, ScrollView, StyleSheet, Text, View, useControllableState, useFillStyle, useTheme, type LayoutStyle } from "../../style/index.js";
import { AnatomyPart, AnatomyScope, useAnatomyPart } from "../../style/anatomy.js";
import { useCopy, COPY_WORDS } from "../../style/clipboard.js";
import { CodeInput, CODE_INPUT_PAINTS } from "../../style/code-input/code-input.js";
import { sameSpans, syntaxColor, type CodeToken } from "../code-block/tokenize.js";
import { applyKey, applyTyped, caretLine, editorLabel, editorSpans, gutterDigits, type Edit } from "./code-editor.logic.js";
import type { CodeEditorSkin } from "./code-editor.styles.js";

/** A syntax-coloured field for editing snippets and small files. */
export interface CodeEditorProps {
  // Value.
  /** The code. Omit for uncontrolled use. */
  value?: string;
  /** The code the editor starts with, uncontrolled. Default "". */
  defaultValue?: string;
  /** Called with the whole text after every edit, in both modes. */
  onChangeText?: (text: string) => void;

  // Content.
  /** The grammar ("ts", "json", "python"). An unknown or absent name edits as plain text. */
  language?: string;
  /** The file name, drawn as the header's label. */
  filename?: string;
  /** The field's accessible name. Default: `filename`, or "Code". */
  accessibilityLabel?: string;
  /** A sentence read after the name: what the code is for, or what is wrong with it. */
  description?: string;
  /** Shown in the muted ink while the editor is empty. */
  placeholder?: string;

  // Density (default is the comfortable ramp).
  /** The 12 px code type and the tighter insets. */
  compact?: boolean;

  // Orthogonal modifiers.
  /** Draws a line-number gutter. Numbers are never selected or copied. */
  numbered?: boolean;
  /**
   * Wraps long lines in place of scrolling sideways; a wrapped line keeps one number.
   * <!-- only: web -->
   * On iOS and Android the editor always wraps, with or without this prop.
   * <!-- /only -->
   * <!-- only: ios -->
   * On iOS the editor always wraps, with or without this prop.
   * <!-- /only -->
   * <!-- only: android -->
   * On Android the editor always wraps, with or without this prop.
   * <!-- /only -->
   */
  wrap?: boolean;
  /** Draws the copy control in the header. Draws the header when no `filename` is set. */
  copy?: boolean;
  /** Removes the header. Wins over `filename` and `copy`. */
  headerless?: boolean;
  /**
   * Drops the frame's border, corner and pane so the editor runs edge to edge inside a parent
   * surface that already draws them (a Card or a parent panel).
   */
  flush?: boolean;

  // State.
  /** Selectable and copyable, not editable. Tab moves focus as on any field. */
  readOnly?: boolean;
  /** Dims the editor and takes it and its copy control out of the focus order. */
  disabled?: boolean;
  /** Focuses the field on mount. */
  autoFocus?: boolean;

  // Editing.
  /** Spaces per indent step. Default 2. */
  tabSize?: number;
  /** The fewest lines the code area is tall. Default 3. */
  rows?: number;
  /** Caps the code area at this many lines; longer code scrolls inside, under the header. */
  maxRows?: number;

  // Copy.
  /** The text the copy control writes, in place of the current code. */
  copyValue?: string;
  /** Called with the copied text when the copy control is pressed. */
  onCopy?: (text: string, event: GestureResponderEvent) => void;

  // Focus.
  /** Called when the field takes focus. */
  onFocus?: () => void;
  /** Called when the field loses focus. */
  onBlur?: () => void;

  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width: the parent layout container provides the bounds. */
  style?: LayoutStyle;
}

export function densityOf(p: Pick<CodeEditorProps, "compact">) {
  if (p.compact) return "compact";
  return "default";
}

const hidden = { accessible: false, "aria-hidden": true, importantForAccessibility: "no-hide-descendants" } as const;
const concealed = { position: "absolute", opacity: 0, height: 0, overflow: "hidden" } as const;
const tabHint = "Press Escape, then Tab, to leave the editor.";
const Line = memo(function Line({ spans, typeStyle }: { spans: CodeToken[]; typeStyle: TextStyle }) {
  const { tokens, dark } = useTheme();
  return <Text style={typeStyle}>{spans.every(span => !span.text) ? "\u200b" : spans.map((span, i) =>
    <Text key={i} style={{ color: syntaxColor(span.kind, tokens, dark) }}>{span.text}</Text>)}</Text>;
}, (a,b) => a.typeStyle === b.typeStyle && sameSpans(a.spans, b.spans));

export function createCodeEditor(skin: CodeEditorSkin, { Button }: { Button: typeof WebButton }) {
  return function CodeEditor(p: CodeEditorProps) {
    const theme = useMaterialTheme({ layer: "content" });
    const { tokens, dark } = theme;
    const fill = useFillStyle("CodeEditor");
    const [value, change] = useControllableState(p.value, p.defaultValue ?? "", p.onChangeText);
    const [focused, setFocused] = useState(false);
    const selection = useRef({ start: 0, end: 0 });
    const [pending, setPending] = useState<typeof selection.current>();
    const leaves = useRef(false);
    const clip = useCopy("CodeEditor");
    const hintID = useId();
    const hint = [p.description, !CODE_INPUT_PAINTS && !p.readOnly && !p.disabled && tabHint].filter(Boolean).join(" ");
    const spans = useMemo(() => editorSpans(value, p.language), [value, p.language]);
    const coloured = useMemo(() => CODE_INPUT_PAINTS ? spans.map(line => line.map(span =>
      ({ text: span.text, color: syntaxColor(span.kind, tokens, dark) }))) : [], [spans, tokens, dark]);
    const frame = useAnatomyPart("Frame");
    const header = useAnatomyPart("Header");
    const title = useAnatomyPart("Title");
    const copyPart = useAnatomyPart("Copy button");
    const gutter = useAnatomyPart("Gutter");
    const code = useAnatomyPart("Code");
    const compact = densityOf(p) === "compact";
    const typeStyle = compact ? skin.compactType : skin.type;
    const inset = compact ? 8 : 12;
    const minLines = Math.max(1, p.rows ?? 3);
    const maxHeight = p.maxRows === undefined ? undefined : Math.max(minLines, p.maxRows) * typeStyle.lineHeight + inset * 2;
    const tabSize = p.tabSize ?? 2;
    const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
    const offsets = useRef<number[]>([]);
    const scrollY = useRef(0);
    const [gutterWidth, setGutterWidth] = useState(0);
    function commit(edit: Edit) {
      selection.current = { start: edit.start, end: edit.end };
      change(edit.value);
      setPending(selection.current);
    }
    const onKeyPress = useInputEscapeBridge(event => {
      if (CODE_INPUT_PAINTS || p.disabled || p.readOnly) return;
      const key = event.nativeEvent;
      if (key.key === "Escape") { leaves.current = true; return; }
      if (leaves.current && ["Tab", "Alt", "Control", "Meta", "Shift"].includes(key.key)) return;
      leaves.current = false;
      const edit = applyKey({ value, ...selection.current }, key, tabSize);
      if (edit) { event.preventDefault(); commit(edit); }
    });
    const minHeight = minLines * typeStyle.lineHeight;
    const left = p.numbered ? gutterWidth + 14 : 0;
    const measures = !CODE_INPUT_PAINTS || p.numbered || maxHeight !== undefined;
    const content = <View style={{ flexGrow: 1, paddingHorizontal: compact ? 12 : 16, paddingVertical: inset }}>
      <View style={{ minHeight }}>
        {p.numbered && <Text {...hidden} style={[typeStyle, concealed]} onLayout={e => setGutterWidth(Math.ceil(e.nativeEvent.layout.width) + 1)}>
          {"0".repeat(gutterDigits(spans.length))}
        </Text>}
        {measures && <View {...hidden} style={{ minHeight, pointerEvents: "none" }}>
          {spans.map((line, i) => <View key={i} style={{ flexDirection: "row" }}
            onLayout={CODE_INPUT_PAINTS ? e => { offsets.current[i] = e.nativeEvent.layout.y; } : undefined}>
            {p.numbered && <Text {...(i === 0 ? gutter : undefined)} numberOfLines={1} style={[typeStyle, skin.gutterText(tokens), { width: gutterWidth, marginEnd: 14, textAlign: "right" }]}>{i + 1}</Text>}
            <View style={{ flexGrow: 1, flexShrink: 1, minWidth: 0, opacity: CODE_INPUT_PAINTS ? 0 : 1 }}>
              <Line spans={line} typeStyle={typeStyle} />
            </View>
          </View>)}
        </View>}
        <CodeInput lines={coloured} ink={tokens.foreground} typeStyle={typeStyle} value={value}
          style={[{ minHeight, left }, CODE_INPUT_PAINTS && measures ? { position: "absolute", top: 0, right: 0, bottom: 0 } : null]}
          readOnly={p.readOnly || p.disabled} accessibilityState={{ disabled: p.disabled }} tabIndex={p.disabled ? -1 : 0}
          focusable={!p.disabled} autoFocus={!p.disabled && p.autoFocus} accessibilityLabel={editorLabel(p.accessibilityLabel, p.filename)}
          accessibilityHint={hint || undefined} aria-describedby={hint ? hintID : undefined} selectionColor={tokens.primary}
          placeholder={p.placeholder} placeholderTextColor={tokens["muted-foreground"]} autoCapitalize="none" autoCorrect={false}
          spellCheck={false} autoComplete="off" smartInsertDelete={false} selection={pending} onKeyPress={onKeyPress}
          onChangeText={next => {
            if (p.disabled || p.readOnly) return;
            const edit = CODE_INPUT_PAINTS && applyTyped(value, next, selection.current.start, tabSize);
            if (edit) commit(edit); else change(next);
          }}
          onSelectionChange={e => {
            selection.current = e.nativeEvent.selection;
            setPending(undefined);
            if (!CODE_INPUT_PAINTS || maxHeight === undefined) return;
            const y = offsets.current[caretLine(value, selection.current.start)] ?? 0;
            if (y < scrollY.current || y + typeStyle.lineHeight + 2 * inset > scrollY.current + maxHeight)
              scroll.current?.scrollTo({ y: y < scrollY.current ? y : y + typeStyle.lineHeight + 2 * inset - maxHeight, animated: false });
          }}
          onFocus={() => { setFocused(true); p.onFocus?.(); }}
          onBlur={() => { setFocused(false); leaves.current = false; p.onBlur?.(); }} />
      </View>
    </View>;
    const body = p.wrap || CODE_INPUT_PAINTS ? content : <ScrollView horizontal contentContainerStyle={{ flexGrow: 1 }}>{content}</ScrollView>;
    const children = <>
      {!!hint && <Text {...hidden} nativeID={hintID} style={concealed}>{hint}</Text>}
      {!p.headerless && !!(p.filename || p.copy) && <View {...header} style={{ flexDirection: "row", alignItems: "center",
        paddingHorizontal: 12, gap: 12, minHeight: 40, borderBottomWidth: 1, borderColor: tokens.border, backgroundColor: innerFill(theme, "muted") }}>
        {p.filename && <View {...hidden} style={{ flexDirection: "row", gap: 6 }}>
          {[0, 1, 2].map(index => <View key={index} style={[skin.dot, { backgroundColor: tokens["field-border"] ?? tokens.border }]} />)}
        </View>}
        <View style={{ flex: 1 }}>{!!p.filename && <Text {...title} numberOfLines={1} style={[skin.headerLabel(tokens), { fontSize: 13, lineHeight: 19.5, fontWeight: "400", color: tokens["muted-foreground"] }]}>{p.filename}</Text>}</View>
        {p.copy && <AnatomyPart part={copyPart}><Button ghost compactIcon disabled={p.disabled}
          icon iconLeft={<Icon {...{ [clip.state === "idle" ? "copy" : clip.state === "copied" ? "check" : "x"]: true }} size={12} decorative />}
          accessibilityLabel={clip.state === "idle" ? "Copy code" : COPY_WORDS[clip.state]}
          onPress={event => { const text = p.copyValue ?? value; p.onCopy?.(text, event); clip.copy(text, !!p.onCopy); }} /></AnatomyPart>}
      </View>}
      <View {...code}>{maxHeight === undefined ? body : <ScrollView ref={scroll} style={{ maxHeight }} scrollEventThrottle={16}
        onScroll={event => { scrollY.current = event.nativeEvent.contentOffset.y; }}>{body}</ScrollView>}</View>
    </>;
    const rootStyle = [fill, p.disabled ? { opacity: 0.45 } : null, p.style];
    return <AnatomyScope><AnatomyPart part={frame}>{p.flush
      ? <View testID={p.testID} style={rootStyle}>{children}
        {/* The parent supplies the resting frame. Keep this stroke inside its clip and above the editor's scrollports. */}
        {focused && <View {...hidden} style={[StyleSheet.absoluteFill, { borderWidth: 1, borderColor: tokens.ring, pointerEvents: "none" }]} />}
      </View>
      : <GlassSurface layer="content" stateBorder={focused} testID={p.testID} style={[skin.surface(tokens), rootStyle, focused && { borderColor: tokens.ring }]}>{children}</GlassSurface>}
    </AnatomyPart></AnatomyScope>;
  };
}
