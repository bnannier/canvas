import type { GestureResponderEvent } from "react-native";
import { useLiveDisclosure, type LayoutStyle } from "../../style/index.js";
import { OUTPUT_LINES } from "../../style/output-lines.js";
import { CodeBlock } from "../code-block/code-block.js";
import { TraceLine } from "../trace/trace.js";
import { terminalStatus, terminalTitle } from "./terminal.logic.js";

export interface TerminalProps {
  /** The command as it was run, for example "pnpm build". The title is composed from it. */
  command: string;
  /**
   * Everything the command has printed so far, as one string. Empty or absent: the line is
   * plain text with no toggle. Replace the string as chunks arrive.
   */
  output?: string;
  /**
   * The exit code once the command has ended; `null` or absent while it runs or when it
   * never ran. A nonzero code is a failure and is named in the title.
   */
  exitCode?: number | null;

  /** The command is running: the title reads "Running …" and takes the running treatment. */
  running?: boolean;
  /**
   * The command failed without an exit code (the tool errored, or the run was stopped):
   * "Failed to run …". A nonzero `exitCode` is a failure without this prop.
   */
  error?: boolean;
  /** The command has not started: "Waiting to run …", and the line recedes. */
  pending?: boolean;

  /**
   * This is the newest command of its run: it stays open on its output after it ends.
   * Clear it when a later command starts, and the line folds unless the reader opened it.
   */
  latest?: boolean;

  /** Replaces the composed title words, for an app that localises or rewords them. */
  title?: string;
  /** A short trailing value, usually the duration: "4.8s". */
  detail?: string | number;

  /** The output carries ANSI escape sequences: draw their colours and keep them out of copies. */
  ansi?: boolean;
  /** Cap the output at this many lines before it scrolls. @default 12 */
  maxLines?: number;
  /** Show the command above its output in a terminal window with this prompt. */
  prompt?: string;

  /** Show the copy control in the output's chrome. */
  copy?: boolean;
  /** The exact text the copy control writes. @default the output, escapes stripped */
  copyValue?: string;
  /** Called with the copied text when the copy control is pressed. */
  onCopy?: (text: string, event: GestureResponderEvent) => void;

  /** Controlled open state. Passing it turns off the built-in open rule. */
  open?: boolean;
  /** Initial open state when uncontrolled, before the built-in rule applies. @default false */
  defaultOpen?: boolean;
  /** Called with the reader's choice when they open or fold the line. */
  onOpenChange?: (open: boolean) => void;
  /** The reader cannot open or fold the line: it ignores presses and is skipped by Tab. The open rule still opens and folds it. */
  disabled?: boolean;

  /** Replaces the line's composed accessible name (title and detail). */
  accessibilityLabel?: string;
  /** E2E hook forwarded to the line's root. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width. */
  style?: LayoutStyle;
}

/** A command an agent ran, with its exit status and expandable console output. */
export function Terminal(props: TerminalProps) {
  const { command, exitCode, output, title, detail, ansi, copy, copyValue, onCopy,
    maxLines = OUTPUT_LINES, prompt, latest, disabled, accessibilityLabel, testID, style } = props;
  const status = terminalStatus(props);
  const running = status === "running";
  const failed = status === "error";
  const [shown, setShown] = useLiveDisclosure({
    open: props.open, defaultOpen: props.defaultOpen, onOpenChange: props.onOpenChange,
    live: true, running: running || failed || !!latest,
  });
  return (
    <TraceLine icon="terminal" title={title ?? terminalTitle(command, exitCode, status)} detail={detail}
      error={failed} running={running} pending={status === "pending"}
      open={shown} onOpenChange={setShown} disabled={disabled}
      accessibilityLabel={accessibilityLabel} testID={testID} style={style}>
      {output ? (
        <CodeBlock terminal={prompt != null} compact wrap follows ansi={ansi} prompt={prompt}
          error={prompt != null && failed} streaming={running} maxLines={maxLines}
          copy={copy} copyValue={copyValue ?? output} onCopy={onCopy}
          code={prompt == null ? output : `${prompt} ${command}\n${output}`} />
      ) : null}
    </TraceLine>
  );
}
