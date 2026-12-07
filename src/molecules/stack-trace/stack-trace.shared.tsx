import type { GestureResponderEvent } from "react-native";
import type { LayoutStyle } from "../../style/index.js";
import { OUTPUT_LINES } from "../../style/output-lines.js";
import { Trace, TraceLine } from "../trace/trace.js";
import { CodeBlock } from "../code-block/code-block.js";
import { frameLabel, frameTitle, frameworkWords, isFrameworkFrame, stackCopy, stackTitle } from "./stack-trace.logic.js";

/** One call frame of a stack, parsed by the app. */
export interface StackFrame {
  /** The frame's raw line, shown when the frame is folded with the framework frames. */
  text: string;
  /** The function name; absent for an anonymous function. */
  name?: string;
  /** The file path as the stack printed it. A frame with no file is a framework frame. */
  file?: string;
  /** The 1-based line. */
  line?: number;
  /** The 1-based column. */
  column?: number;
  /**
   * Fold this frame with the framework frames. When absent, a frame is framework when it
   * has no `file`, or its `file` is in `node_modules/` or starts with `node:`.
   */
  framework?: boolean;
  /** Where the frame links: an editor URL or a repository URL. Own frames only. */
  href?: string;
  /** With `href`: open outside the app on every platform. */
  external?: boolean;
  /** Press handler; with `href` it runs first and may prevent the default. Own frames only. */
  onPress?: (event: GestureResponderEvent) => void;
  /** Replaces the frame line's composed accessible name. */
  accessibilityLabel?: string;
}

/** A tool call that threw, as one failed line that opens onto the error and its frames. FILL. */
export interface StackTraceProps {
  /**
   * The error: its first line ("TypeError: Cannot read properties of undefined") and any
   * further message lines, without the frames. Shown in full inside the line.
   */
  message: string;
  /** The call frames, innermost first, as the stack printed them. */
  frames?: readonly StackFrame[];

  /** Replaces the composed title, "Failed: " and the message's first line. */
  title?: string;
  /** A short trailing value: the duration, or the tool's name. */
  detail?: string | number;
  /** Words for the fold line. @default (n) => n === 1 ? "1 framework frame" : `${n} framework frames` */
  formatFrameworkFrames?: (count: number) => string;
  /** Names the list of frames inside the open line for assistive technology. @default "Stack frames" */
  framesLabel?: string;

  /** Show the copy control on the message block. */
  copy?: boolean;
  /** The exact text the copy control writes. @default the message, then each frame's text */
  copyValue?: string;
  /** Called with the copied text when the copy control is pressed. */
  onCopy?: (text: string, event: GestureResponderEvent) => void;

  /** Controlled open state of the failed line. */
  open?: boolean;
  /** Initial open state when uncontrolled; pass it when the failure is why the reply stopped. @default false */
  defaultOpen?: boolean;
  /** Called with the reader's choice when they open or fold the failed line. */
  onOpenChange?: (open: boolean) => void;
  /** The line cannot be opened or closed; it keeps its current state. */
  disabled?: boolean;

  /** Replaces the failed line's composed accessible name (title and detail). */
  accessibilityLabel?: string;
  /** E2E hook forwarded to the line's root. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width. */
  style?: LayoutStyle;
}

/** A failed tool step that opens onto the full message and its call frames. */
export function StackTrace({
  message, frames = [], title, detail, formatFrameworkFrames = frameworkWords,
  framesLabel = "Stack frames", copy, copyValue, onCopy, open, defaultOpen,
  onOpenChange, disabled, accessibilityLabel, testID, style,
}: StackTraceProps) {
  const appFrames = [];
  const frameworkLines = [];
  for (const [index, frame] of frames.entries()) {
    if (isFrameworkFrame(frame)) frameworkLines.push(frame.text);
    else appFrames.push({ index, frame });
  }
  return (
    <TraceLine error icon="circleX" title={stackTitle(message, title)} detail={detail}
      open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange} disabled={disabled}
      accessibilityLabel={accessibilityLabel} testID={testID} style={style}>
      <CodeBlock error compact wrap maxLines={OUTPUT_LINES} code={message} copy={copy}
        copyValue={copyValue ?? (copy ? stackCopy(message, frames) : undefined)} onCopy={onCopy} />
      {frames.length > 0 ? (
        <Trace label={framesLabel}>
          {appFrames.map(({ index, frame }) => (
            <TraceLine key={index} icon="fileCode" title={frameTitle(frame)}
              href={frame.href} external={frame.external} onPress={frame.onPress}
              accessibilityLabel={frameLabel(frame)} />
          ))}
          {frameworkLines.length > 0 ? (
            <TraceLine icon="layers" title={formatFrameworkFrames(frameworkLines.length)}>
              <CodeBlock compact wrap={false} maxLines={OUTPUT_LINES} code={frameworkLines.join("\n")} />
            </TraceLine>
          ) : null}
        </Trace>
      ) : null}
    </TraceLine>
  );
}
