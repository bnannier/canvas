import type { ReactNode } from "react";
import type { IconName } from "../../atoms/icon/icon.glyphs.js";
import type { LayoutStyle } from "../../style/index.js";

import { Column } from "../../atoms/layout/layout.js";
import { Badge, BadgeGroup } from "../../atoms/badge/badge.js";
import { AnatomyPart, useAnatomyPart } from "../../style/anatomy.js";
import { ReasoningText } from "../../style/trace-content-text.js";
import { useLiveDisclosure } from "../../style/use-live-disclosure.js";
import { Trace, TraceLine } from "../trace/trace.js";
import { hasContent } from "../trace/trace.logic.js";

/**
 * Work the agent handed to another agent, as one line that opens onto the subagent's
 * calls and the report it returned. FILL: it spans the parent it is given.
 */
export interface SubagentProps {
  /**
   * The run, with its state in the words: "Running the research subagent",
   * "Ran the research subagent", "Failed to run the research subagent".
   */
  title: string;
  /** A short trailing value on the run line, usually the duration ("48s"). It never shrinks. */
  detail?: string | number;
  /** The run line's leading kit glyph, kept in every status. @default "bot" */
  icon?: IconName;
  /** A leading mark the app owns (the subagent's provider logo). Wins over `icon`. */
  mark?: ReactNode;

  // Details (optional; leave them out when the title already says what was asked).
  /** The model the subagent ran on, shown as the first badge: "anthropic/claude-sonnet-4.5". */
  model?: string;
  /** The tools the subagent could call, one badge each after the model. */
  tools?: readonly string[];
  /** What the subagent was asked to do, in one sentence under the badges. */
  task?: string;

  // Content.
  /** The subagent's calls, in the order they started: `ToolCall` or `TraceLine` elements. */
  children?: ReactNode;
  /**
   * What the subagent returned, after its calls. A string is drawn as plain muted text
   * with its line breaks kept; pass a node to format it.
   */
  report?: ReactNode;
  /** Names the list of calls for assistive technology, for example "Research calls". */
  label?: string;
  /** Names the group of model and tool badges. @default "Model and tools" */
  detailsLabel?: string;

  // Status (precedence: error, then running; none is done).
  /** The subagent is working: the title takes the running treatment, the line reports busy and opens. */
  running?: boolean;
  /** The run failed: the line takes the destructive ink. Say so in `title`. */
  error?: boolean;

  // Disclosure.
  /** Controlled open state. When passed, the line no longer opens or folds by itself. */
  open?: boolean;
  /** Initial open state when uncontrolled and not running. @default false */
  defaultOpen?: boolean;
  /** Called with the reader's choice when they open or fold the run. */
  onOpenChange?: (open: boolean) => void;
  /** The run line ignores input and is skipped by Tab. It still opens and folds with `running`. */
  disabled?: boolean;

  /** Replaces the run line's composed accessible name (the title, then the detail). */
  accessibilityLabel?: string;
  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width. */
  style?: LayoutStyle;
}

// The reference's metadata pills use the standard badge label and inset in a 20px box.
const badgeStyle = { height: 20 };

/** Work delegated to an agent, with its tool calls and returned report. */
export function Subagent({
  title, detail, icon = "bot", mark, model, tools, task, children, report, label,
  detailsLabel = "Model and tools", running, error, open, defaultOpen, onOpenChange,
  disabled, accessibilityLabel, testID, style,
}: SubagentProps) {
  const [shown, setShown] = useLiveDisclosure({ open, defaultOpen, onOpenChange, live: true, running });
  const detailsPart = useAnatomyPart("Details");
  const taskPart = useAnatomyPart("Task");
  const stepsPart = useAnatomyPart("Steps");
  const reportPart = useAnatomyPart("Report");
  const hasBadges = !!model || !!tools?.length;
  const hasCalls = hasContent(children);
  const hasReport = hasContent(report);
  return (
    <TraceLine title={title} detail={detail} icon={icon} mark={mark} running={running} error={error}
      open={shown} onOpenChange={setShown} disabled={disabled}
      accessibilityLabel={accessibilityLabel} testID={testID} style={style}>
      {(hasBadges || !!task || hasCalls || hasReport) && (
        <Column cozy>
          {hasBadges && <AnatomyPart part={detailsPart}>
            <BadgeGroup accessibilityLabel={detailsLabel}>
              {model ? <Badge secondary truncate style={badgeStyle}>{model}</Badge> : null}
              {tools?.map((tool, index) => <Badge key={index} outline mono truncate style={badgeStyle}>{tool}</Badge>)}
            </BadgeGroup>
          </AnatomyPart>}
          {task ? <AnatomyPart part={taskPart}><ReasoningText>{task}</ReasoningText></AnatomyPart> : null}
          {hasCalls && <AnatomyPart part={stepsPart}><Trace label={label}>{children}</Trace></AnatomyPart>}
          {hasReport && <AnatomyPart part={reportPart}>
            {typeof report === "string" || typeof report === "number" ? <ReasoningText>{String(report)}</ReasoningText> : report}
          </AnatomyPart>}
        </Column>
      )}
    </TraceLine>
  );
}
