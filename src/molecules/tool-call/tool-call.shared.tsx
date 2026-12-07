import { useMemo, type ReactNode } from "react";
import type { GestureResponderEvent } from "react-native";
import type { IconName } from "../../atoms/icon/icon.glyphs.js";
import type { LayoutStyle } from "../../style/index.js";

import { Typography } from "../../atoms/typography/typography.js";
import { OUTPUT_LINES } from "../../style/output-lines.js";
import { CodeBlock } from "../code-block/code-block.js";
import { TraceLine } from "../trace/trace.js";
import { formatToolValue, hasValue } from "./tool-call.logic.js";

/** One tool call as a line that opens onto its input and output. FILL: it spans the parent it is given. */
export interface ToolCallProps {
  /** The call in words, with its state in the tense: "Running git status", "Ran git status", "Failed to run git status", "Denied rm -rf dist". */
  title: string;
  /** A short trailing value: a duration, an exit code, a result count. It never shrinks. */
  detail?: string | number;
  /** The tool's glyph. @default "wrench" */
  icon?: IconName;
  /** A leading mark the app owns (a connector's logo). Wins over `icon`. */
  mark?: ReactNode;

  /** The call is in progress: the title takes the running treatment and an output block follows its end. */
  running?: boolean;
  /** The call failed: the line takes the destructive ink and `output` is drawn as failed output. */
  error?: boolean;
  /** The reader refused the call, so it never ran: the line recedes. */
  denied?: boolean;
  /** The call has not started, or waits on something outside the reply: the line recedes. */
  pending?: boolean;

  /**
   * The call's arguments. A string is shown as given; any other value is shown as indented
   * JSON. Shown above the output under `inputLabel`.
   */
  input?: unknown;
  /**
   * What the call returned, or with `error` the failure text. A string is shown as given;
   * any other value is shown as indented JSON.
   */
  output?: unknown;
  /** The output carries terminal colour codes: draw the colours instead of the codes. */
  ansi?: boolean;
  /** Content after the blocks, for a result that is not text: a table, an image, a nested `Trace`. */
  children?: ReactNode;

  /** The header of the input block. @default "Input" */
  inputLabel?: string;
  /** The output header. Defaults to "Output" when shown with arguments. A lone result has no header unless labelled. */
  outputLabel?: string;
  /** The failure header. Defaults to "Error" when shown with arguments. A lone failure has no header unless labelled. */
  errorLabel?: string;

  /**
   * Press handler for a call with nothing to open in place: the line becomes a press
   * target, for a long result the app shows in its own `Dialog` or `Drawer`.
   */
  onPress?: (event: GestureResponderEvent) => void;

  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. @default false */
  defaultOpen?: boolean;
  /** Called with the reader's choice when they open or fold the line. */
  onOpenChange?: (open: boolean) => void;
  /** An interactive line that ignores input and is skipped by Tab. */
  disabled?: boolean;

  /** Replaces the composed accessible name (the title, then the detail). */
  accessibilityLabel?: string;
  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width. */
  style?: LayoutStyle;
}

export function statusOf(p: Pick<ToolCallProps, "error" | "running" | "denied" | "pending">) {
  if (p.error) return "error";
  if (p.running) return "running";
  if (p.denied) return "denied";
  if (p.pending) return "pending";
  return "done";
}

// TraceLine mounts the block on the first open, so folded results cost no formatting.
function ToolBlock({ value, label, error, ansi, running }: {
  value: unknown; label?: string; error?: boolean; ansi?: boolean; running?: boolean;
}) {
  const { text, json } = useMemo(() => formatToolValue(value), [value]);
  return <CodeBlock compact wrap copy={label != null} headerless={label == null} unbadged maxLines={OUTPUT_LINES} filename={label}
    language={json ? "json" : undefined} error={error} ansi={ansi}
    streaming={running} follows={running} code={text} />;
}

/** Show one tool call with an optional disclosure for its arguments and result. */
export function ToolCall({
  title, detail, icon = "wrench", mark, input, output, children, ansi,
  error, running, denied, pending, inputLabel = "Input", outputLabel, errorLabel,
  onPress, open, defaultOpen, onOpenChange, disabled, accessibilityLabel, testID, style,
}: ToolCallProps) {
  const status = statusOf({ error, running, denied, pending });
  const showInput = hasValue(input);
  const showOutput = hasValue(output);
  const label = status === "error" ? errorLabel ?? (showInput ? "Error" : undefined)
    : outputLabel ?? (showInput ? "Output" : undefined);
  return (
    <TraceLine title={title} detail={detail} icon={icon} mark={mark}
      running={status === "running"} error={status === "error"} pending={status === "denied" || status === "pending"}
      onPress={onPress} open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}
      disabled={disabled} accessibilityLabel={accessibilityLabel} testID={testID} style={style}>
      {showInput || showOutput ? <>
        {showInput && <ToolBlock value={input} label={inputLabel} />}
        {showOutput && <ToolBlock value={output} label={label}
          error={status === "error" && label != null} running={status === "running"} ansi={ansi} />}
        {typeof children === "string" || typeof children === "number" ? <Typography small muted>{children}</Typography> : children}
      </> : children}
    </TraceLine>
  );
}
