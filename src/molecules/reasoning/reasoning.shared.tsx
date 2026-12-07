import type { ReactNode } from "react";
import type { IconName } from "../../atoms/icon/icon.glyphs.js";
import type { LayoutStyle } from "../../style/index.js";
import { ReasoningText } from "../../style/trace-content-text.js";
import { TraceLine } from "../trace/trace.js";

/** A model's thinking as one line that follows its stream. FILL: it spans the parent it is given. */
export interface ReasoningProps {
  /**
   * The reasoning so far. A string is drawn as plain muted text with its line breaks kept;
   * pass a node (a `Markdown`) to format it. While empty the line is plain text and cannot
   * be opened.
   */
  children?: ReactNode;
  /**
   * The reasoning is still arriving: the title reads `thinkingLabel`, takes the running
   * treatment, and the line stays open until the reader folds it. Pass "the reply is
   * streaming and this part is streaming", so a stream that stops early ends it.
   */
  streaming?: boolean;
  /** How long the thinking took, already formatted ("12s"). Shown after the title once `streaming` is off. */
  detail?: string | number;
  /** The leading kit glyph. @default "lightbulb" */
  icon?: IconName;

  /** The title while `streaming`. @default "Thinking" */
  thinkingLabel?: string;
  /** The title once `streaming` is off. @default "Thought" */
  thoughtLabel?: string;

  /** Controlled open state. The line then stops following the stream. */
  open?: boolean;
  /** Initial open state when uncontrolled. @default false */
  defaultOpen?: boolean;
  /** Called with the reader's choice when they open or fold the line. */
  onOpenChange?: (open: boolean) => void;
  /** The line ignores input and is skipped by Tab. It still follows the stream. */
  disabled?: boolean;

  /** Replaces the composed accessible name (the title, then the detail). */
  accessibilityLabel?: string;
  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width. */
  style?: LayoutStyle;
}

/** Show a model's reasoning as one disclosure that follows its stream. */
export function Reasoning({
  children, streaming = false, detail, icon = "lightbulb",
  thinkingLabel = "Thinking", thoughtLabel = "Thought",
  open, defaultOpen, onOpenChange, disabled, accessibilityLabel, testID, style,
}: ReasoningProps) {
  return (
    <TraceLine
      live running={streaming} title={streaming ? thinkingLabel : thoughtLabel}
      detail={streaming ? undefined : detail} icon={icon}
      open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}
      disabled={disabled} accessibilityLabel={accessibilityLabel} testID={testID} style={style}
    >
      {typeof children === "string" && children !== "" ? <ReasoningText>{children}</ReasoningText> : children}
    </TraceLine>
  );
}
