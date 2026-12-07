import type { ReactNode } from "react";
import type { IconName } from "../../atoms/icon/icon.glyphs.js";
import type { LayoutStyle } from "../../style/index.js";

import { AnatomyPart, useAnatomyPart } from "../../style/anatomy.js";
import { useLiveDisclosure } from "../../style/use-live-disclosure.js";
import { Trace, TraceLine } from "../trace/trace.js";
import { hasContent } from "../trace/trace.logic.js";

/**
 * Several steps of an agent's work folded under one summary line that opens while the
 * work runs and folds when it ends. FILL: it spans the parent it is given.
 */
export interface ChainOfThoughtProps {
  /**
   * The summary, with its state and count in the words: "Researching" while it runs,
   * "Researched in 3 steps" once done, "Researched in 3 steps, 1 failed" after a failure.
   */
  title: string;
  /** A short trailing value on the summary line, for example a duration. It never shrinks. */
  detail?: string | number;
  /** The summary line's leading kit glyph, kept in every status. @default "listChecks" */
  icon?: IconName;
  /**
   * The steps, in the order they happened: `ToolCall` or `TraceLine` elements. They are
   * listed under the summary; with none, the summary is a plain line.
   */
  children?: ReactNode;
  /** Names the list of steps for assistive technology, for example "Research steps". */
  label?: string;

  // Status (precedence: error, then running; none is done).
  /** The work is in progress: the title takes the running treatment, the line reports busy and opens. */
  running?: boolean;
  /** A step failed: the summary takes the destructive ink. Say so in `title`. */
  error?: boolean;

  // Disclosure.
  /** Controlled open state. When passed, the line no longer opens or folds by itself. */
  open?: boolean;
  /** Initial open state when uncontrolled and not running. @default false */
  defaultOpen?: boolean;
  /** Called with the reader's choice when they open or fold the summary. */
  onOpenChange?: (open: boolean) => void;
  /** The summary ignores input and is skipped by Tab. It still opens and folds with `running`. */
  disabled?: boolean;

  /** Replaces the summary line's composed accessible name (the title, then the detail). */
  accessibilityLabel?: string;
  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width. */
  style?: LayoutStyle;
}

/** Several steps of an agent's work folded under one summary line that opens while the work runs. */
export function ChainOfThought({
  title, detail, icon = "listChecks", running, error, children, label, open, defaultOpen,
  onOpenChange, disabled, accessibilityLabel, testID, style,
}: ChainOfThoughtProps) {
  const [shown, setShown] = useLiveDisclosure({ open, defaultOpen, onOpenChange, live: true, running });
  const stepsPart = useAnatomyPart("Steps");
  return (
    <TraceLine
      title={title} detail={detail} icon={icon} running={running} error={error}
      open={shown} onOpenChange={setShown} disabled={disabled}
      accessibilityLabel={accessibilityLabel} testID={testID} style={style}
    >
      {hasContent(children) && <AnatomyPart part={stepsPart}><Trace label={label}>{children}</Trace></AnatomyPart>}
    </TraceLine>
  );
}
