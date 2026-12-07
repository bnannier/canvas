import { useCallback, useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { Icon } from "../../atoms/icon/icon.js";
import type { ButtonProps } from "../../atoms/button/button.shared.js";
import type { CodeEditorProps } from "../../molecules/code-editor/code-editor.shared.js";
import type { TabsProps } from "../tabs/tabs.shared.js";
import type { WebPreviewLog, WebPreviewProps } from "../web-preview/web-preview.shared.js";
import { GlassSurface, Text, View, useFillStyle, useTheme, innerFill, useControllableState, type LayoutStyle } from "../../style/index.js";
import { useContainerBreakpoint } from "../../style/container.js";
import { AnatomyScope, AnatomyPart, useAnatomyPart, withPartLayout } from "../../style/anatomy.js";
import { devWarn } from "../../style/dev-warn.js";
import { arrangementOf, buildSandboxDocument, clampActive, DEFAULT_DELAY, DEFAULT_ROWS, languageOf, replaceCode, shouldRun, type SandboxFile } from "./sandbox.logic.js";
import type { SandboxSkin } from "./sandbox.styles.js";

export interface SandboxProps {
  // Files.
  /** The files, in order. Omit for uncontrolled use. The first HTML file is the page. */
  files?: ReadonlyArray<SandboxFile>;
  /** The files the playground starts with, uncontrolled. Read once. */
  defaultFiles?: ReadonlyArray<SandboxFile>;
  /** Called with every file after each edit, in both modes. */
  onFilesChange?: (files: SandboxFile[]) => void;

  // Open file.
  /** Index of the open file. Omit for uncontrolled use. */
  value?: number;
  /** Index of the file the editor opens on, uncontrolled. Default 0. */
  defaultValue?: number;
  /** Called with the pressed file tab's index, in both modes. */
  onValueChange?: (value: number) => void;

  // Arrangement (pick one; default splits a wide container and switches a narrow one).
  // Precedence when both are passed: stacked, then tabbed.
  /** The editor above the preview at every width. */
  stacked?: boolean;
  /** One pane at a time behind a Code and Preview switch, at every width. */
  tabbed?: boolean;

  // Editor.
  /** Draws line numbers in the editor. */
  numbered?: boolean;
  /** Wraps long lines in the editor. */
  wrap?: boolean;
  /** The files can be read and copied, not edited. The preview still runs. */
  readOnly?: boolean;

  // Preview.
  /** Published HTTP or HTTPS address for the preview’s Open in browser action. */
  url?: string;
  /** Draws the console under the page. */
  console?: boolean;
  /** Milliseconds of no editing before the preview reruns. Default 500. */
  delay?: number;
  /** The app's own page surface, in place of the kit's (where the kit has none). */
  children?: ReactNode;
  /** Called with each document the playground builds, as it starts to run. */
  onRun?: (html: string) => void;
  /** Called with each line the page logs. */
  onLog?: (log: WebPreviewLog) => void;

  // Size.
  /** The height of the panes, in code lines. Default 14. */
  rows?: number;

  // Words.
  /** The playground's name for assistive technology. Default "Sandbox". */
  accessibilityLabel?: string;
  /** Default "Code". */
  codeLabel?: string;
  /** Default "Preview". */
  previewLabel?: string;
  /** Default "Run again". */
  runLabel?: string;
  /** Default "Console". */
  consoleLabel?: string;

  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width: the parent layout container provides the bounds. */
  style?: LayoutStyle;
}

interface SandboxParts {
  Button: ComponentType<ButtonProps>;
  CodeEditor: ComponentType<CodeEditorProps>;
  Tabs: ComponentType<TabsProps>;
  WebPreview: ComponentType<WebPreviewProps>;
}

const NO_FILES: readonly SandboxFile[] = [];

export function createSandbox(skin: SandboxSkin, { Tabs, Button, CodeEditor, WebPreview }: SandboxParts) {
  return function Sandbox(p: SandboxProps) {
    const theme = useTheme();
    const { tokens } = theme;
    const fill = useFillStyle("Sandbox");
    const measure = useContainerBreakpoint({ base: false, sm: true }, { seedViewport: true });
    const arrangement = arrangementOf(p, measure.value);
    devWarn(!!p.stacked && !!p.tabbed, "[canvas] <Sandbox />: choose one arrangement, stacked or tabbed.");
    const [files, setFiles] = useControllableState(p.files, p.defaultFiles ?? NO_FILES, next => p.onFilesChange?.([...next]));
    const [active, select] = useControllableState(p.value, p.defaultValue ?? 0, p.onValueChange);
    const index = clampActive(active, files.length);
    const file = files[index];
    const [view, setView] = useState(0);
    const [consoleOpen, setConsoleOpen] = useState(true);
    const [editorHeight, setEditorHeight] = useState(0);
    const [fileHeaderHeight, setFileHeaderHeight] = useState(0);
    const [page, setPage] = useState(() => ({ html: buildSandboxDocument(files), run: 0 }));
    const last = useRef(page.html);
    const reported = useRef(false);
    const callback = useRef(p.onRun);
    useEffect(() => { callback.current = p.onRun; }, [p.onRun]);
    const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const run = useCallback((forced: boolean) => {
      clearTimeout(timer.current);
      const html = buildSandboxDocument(files);
      if (!shouldRun(last.current, html, forced)) return;
      last.current = html;
      setPage(previous => ({ html, run: previous.run + 1 }));
      callback.current?.(html);
    }, [files]);
    useEffect(() => {
      if (!reported.current) {
        reported.current = true;
        callback.current?.(last.current);
      } else {
        timer.current = setTimeout(() => run(false), p.delay ?? DEFAULT_DELAY);
      }
      return () => clearTimeout(timer.current);
    }, [p.delay, run]);

    const framePart = useAnatomyPart("Frame");
    const tabsPart = useAnatomyPart("File tabs");
    const editorPart = useAnatomyPart("Editor");
    const headerPart = useAnatomyPart("Preview header");
    const runPart = useAnatomyPart("Run again");
    const previewPart = useAnatomyPart("Preview");
    const rows = p.rows ?? DEFAULT_ROWS;
    const tabbed = arrangement === "tabbed";
    const split = arrangement === "split";
    const label = p.codeLabel ?? "Code";
    const previewLabel = p.previewLabel ?? "Preview";
    const borderColor = tokens.border;
    const header = [skin.header, { borderColor, backgroundColor: innerFill(theme, "muted", "faint") }];
    const ink = [skin.label, { color: tokens["muted-foreground"] }];
    const rerun = <AnatomyPart part={runPart}><Button ghost compactIcon icon accessibilityLabel={p.runLabel ?? "Run again"} onPress={() => run(true)}
      iconLeft={<Icon refreshCw decorative size={16} color={tokens["muted-foreground"]} />} /></AnatomyPart>;

    return <AnatomyScope><View {...framePart} onLayout={withPartLayout(framePart, measure.onLayout)}
      role="group" accessibilityLabel={p.accessibilityLabel ?? "Sandbox"} testID={p.testID} style={[fill, p.style]}>
      <GlassSurface layer="content" style={[skin.frame, { borderColor, backgroundColor: tokens["surface-sunken"] ?? tokens.background }]}>
        {tabbed && <View {...headerPart} style={header}><View style={skin.flex}><Tabs pills tabs={[label, previewLabel]} active={view} onSelect={setView} /></View>{rerun}</View>}
        <View style={{ flexDirection: split ? "row" : "column", minHeight: tabbed ? editorHeight : undefined }}>
          <View onLayout={e => { const height = e.nativeEvent.layout.height; if (height > 0) setEditorHeight(height); }}
            style={[split && skin.flex, tabbed && view !== 0 && skin.hidden]}>
            <View onLayout={e => { const height = e.nativeEvent.layout.height; if (height > 0) setFileHeaderHeight(height); }}
              style={[...header, files.length > 1 && skin.tabHeader]}>
              {files.length > 1 ? <View style={skin.flex}><AnatomyPart part={tabsPart}><Tabs underline tabs={files.map(f => f.name)} active={index} onSelect={select} /></AnatomyPart></View>
                : <Text style={ink}>{file?.name ?? label}</Text>}
            </View>
            <AnatomyPart part={editorPart}><CodeEditor flush headerless value={file?.code ?? ""} readOnly={p.readOnly || !file}
              onChangeText={code => { if (file && !p.readOnly) setFiles(replaceCode(files, index, code)); }}
              accessibilityLabel={file?.name ?? label} language={file && languageOf(file)} rows={rows} maxRows={rows} numbered={p.numbered} wrap={p.wrap} /></AnatomyPart>
          </View>
          <View style={[arrangement !== "stacked" && skin.flex, { borderColor, borderStartWidth: split ? 1 : 0, borderTopWidth: arrangement === "stacked" ? 1 : 0 }, tabbed && view !== 1 && skin.hidden]}>
            {!tabbed && <View {...headerPart} style={[...header, split && fileHeaderHeight > 0 && { minHeight: fileHeaderHeight }]}><Text style={ink}>{previewLabel}</Text>{rerun}</View>}
            <View {...previewPart} style={arrangement !== "stacked" && skin.flex}><WebPreview key={page.run} url={p.url ?? ""} html={page.html} flush headerless grow={arrangement !== "stacked"}
              accessibilityLabel={previewLabel} console={p.console} consoleLabel={p.consoleLabel} consoleOpen={consoleOpen}
              onConsoleOpenChange={setConsoleOpen} onLog={p.onLog}>{p.children}</WebPreview></View>
          </View>
        </View>
      </GlassSurface>
    </View></AnatomyScope>;
  };
}
