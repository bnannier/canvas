import type { GestureResponderEvent } from "react-native";
import { createBadge } from "../../atoms/badge/badge.shared.js";
import { Icon } from "../../atoms/icon/icon.js";
import { CodeBlock, type CodeBlockAction } from "../../molecules/code-block/code-block.js";
import { RunDisclosure as WebCollapsible } from "../../molecules/collapsible/run-disclosure.js";
import { RunningText } from "../../molecules/trace/trace.running.js";
import { AnatomyPart, AnatomyScope, useAnatomyPart } from "../../style/anatomy.js";
import { devWarn } from "../../style/dev-warn.js";
import { Text, View, useTheme, type LayoutStyle } from "../../style/index.js";
import { useControllableState } from "../../style/use-controllable-state.js";
import { RunTabs as WebTabs } from "../tabs/run-tabs.js";
import { presentTabs, resolveTab, STATUS_WORDS, statusTone } from "./sandbox-run.logic.js";
import { runBadgeSkin, type SandboxRunSkin } from "./sandbox-run.styles.js";

export interface SandboxRunProps {
  /** What ran: a file name ("analyze.py") or a task ("Code execution"). One line; truncates. */
  title: string;

  // Status (pick one; none is a completed run). Precedence when more than one is
  // passed: error, running, pending.
  /** The run failed: the error badge, "Error", and the output in the error colour. */
  error?: boolean;
  /** The run is in progress: the info badge, "Running", pulsing; the output streams. */
  running?: boolean;
  /** The run has not started: the neutral badge, "Pending". */
  pending?: boolean;
  /** Replaces the status word on the badge and in the header's name, to localise it. */
  statusLabel?: string;

  // Disclosure.
  /** Whether the card is open. Omit for uncontrolled use. */
  open?: boolean;
  /** Whether the card starts open, uncontrolled. */
  defaultOpen?: boolean;
  /** The card starts folded. Ignored when `open` or `defaultOpen` is given. */
  collapsed?: boolean;
  /** Called with the new open state when the header is pressed, in both modes. */
  onOpenChange?: (open: boolean) => void;
  /** The header and the tabs stop responding; the card keeps its open state. */
  disabled?: boolean;

  // Panels: a tab is shown only for content that is present, in this order.
  /** The code that ran. Shown numbered in the Code tab. */
  code?: string;
  /** The code's grammar ("python", "ts"). */
  language?: string;
  /** The console output, ANSI colours included. Append to it as lines arrive. */
  output?: string;
  /** The paths of the files the run wrote, one per line in the Files tab. */
  files?: readonly string[];
  /** Caps each panel at this many lines; taller content scrolls, and the output follows its end. */
  maxLines?: number;

  // Selection.
  /** The selected tab. Omit for uncontrolled use. */
  value?: "code" | "output" | "files";
  /** The tab selected first, uncontrolled. Default: the first tab with content. */
  defaultValue?: "code" | "output" | "files";
  /** Called with the tab the reader selected, in both modes. */
  onValueChange?: (value: "code" | "output" | "files") => void;

  // Panel controls.
  /** Draws the copy control on each panel. */
  copy?: boolean;
  /** Called with the copied text when a panel's copy control is pressed. */
  onCopy?: (text: string, event: GestureResponderEvent) => void;
  /** Icon actions drawn in each panel's header before the copy control ("Download"). */
  actions?: ReadonlyArray<CodeBlockAction>;

  // Words.
  /** The Code tab's label. Default "Code". */
  codeLabel?: string;
  /** The Output tab's label. Default "Output". */
  outputLabel?: string;
  /** The Files tab's label. Default "Files". */
  filesLabel?: string;

  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width: the parent layout container provides the bounds. */
  style?: LayoutStyle;
}

export function statusOf(p: Pick<SandboxRunProps, "error" | "running" | "pending">) {
  if (p.error) return "error";
  if (p.running) return "running";
  if (p.pending) return "pending";
  return null;
}

const StatusBadge = createBadge(runBadgeSkin, (props, ink) => {
  if (props.info) return <View style={[runBadgeSkin.runningDot, { backgroundColor: ink }]} />;
  return <Icon circleCheck={props.success} circleX={props.error} clock={props.neutral} size={12} color={ink} decorative />;
});

interface SandboxRunParts {
  Collapsible?: typeof WebCollapsible;
  Tabs?: typeof WebTabs;
}

export function createSandboxRun(skin: SandboxRunSkin, parts: SandboxRunParts = {}) {
  const Collapsible = parts.Collapsible ?? WebCollapsible;
  const Tabs = parts.Tabs ?? WebTabs;
  return function SandboxRun(props: SandboxRunProps) {
    const { title, code, language, output, files, maxLines, disabled, copy, onCopy, actions } = props;
    const { tokens } = useTheme();
    const status = statusOf(props);
    const running = status === "running";
    const word = props.statusLabel ?? STATUS_WORDS[status ?? "done"];
    devWarn([props.error, props.running, props.pending].filter(Boolean).length > 1,
      `[canvas] <SandboxRun />: multiple status props were passed; using ${status}.`);
    const tabs = presentTabs({ code, output, files, running });
    const [value, select] = useControllableState(props.value, props.defaultValue ?? tabs[0], props.onValueChange);
    const active = resolveTab(value, tabs);
    devWarn(value != null && active !== value,
      `[canvas] <SandboxRun />: the selected ${value} panel has no content; showing the first available panel.`);
    const labels = { code: props.codeLabel ?? "Code", output: props.outputLabel ?? "Output", files: props.filesLabel ?? "Files" };
    const multiple = tabs.length > 1;
    const headerPart = useAnatomyPart("Header");
    const titlePart = useAnatomyPart("Title");
    const statusPart = useAnatomyPart("Status");
    const tabsPart = useAnatomyPart("Tabs");
    const panelPart = useAnatomyPart("Panel");

    return <AnatomyScope>
      <Collapsible card title={`${title}, ${word}`} open={props.open} defaultOpen={props.defaultOpen ?? !props.collapsed}
        onOpenChange={props.onOpenChange} disabled={disabled} style={props.style} testID={props.testID}
        trigger={<View {...headerPart} style={skin.header}>
          <Icon code size={16} color={tokens["muted-foreground"]} decorative />
          <Text {...titlePart} numberOfLines={1} style={[skin.title, { color: tokens.foreground }]}>{title}</Text>
          <AnatomyPart part={statusPart}>
            <RunningText running={running}><StatusBadge {...{ [statusTone(status)]: true }}>{word}</StatusBadge></RunningText>
          </AnatomyPart>
        </View>}>
        {multiple && active && <AnatomyPart part={tabsPart}>
          <Tabs disabled={disabled} active={tabs.indexOf(active)} onSelect={index => select(tabs[index]!)}
            tabs={tabs.map(key => ({ label: labels[key], badge: key === "files" ? String(files?.length) : undefined }))} />
        </AnatomyPart>}
        {active && <View {...panelPart} role={multiple ? "tabpanel" : undefined}
          accessibilityLabel={labels[active]} aria-label={labels[active]}
          accessibilityState={{ busy: running }} aria-busy={running}>
          <CodeBlock key={active} compact attached headerless={!actions?.length && !copy} numbered={active === "code"} language={active === "code" ? language : undefined}
            terminal={active === "output"} ansi={active === "output"} follows={active === "output" && maxLines != null}
            error={active === "output" && status === "error"} streaming={active === "output" && running}
            code={active === "code" ? code : active === "output" ? output : files?.join("\n")}
            maxLines={maxLines} copy={copy} onCopy={onCopy} actions={actions} />
        </View>}
      </Collapsible>
    </AnatomyScope>;
  };
}
