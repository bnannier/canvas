import { Children, type ReactNode } from "react";
import type { IconName } from "../../atoms/icon/icon.glyphs.js";
import { Text, useTheme, type LayoutStyle } from "../../style/index.js";
import { AnatomyPart, useAnatomyPart } from "../../style/anatomy.js";
import { useLiveDisclosure } from "../../style/use-live-disclosure.js";
import { Trace, TraceLine } from "../trace/trace.js";
import { statusOf } from "../trace/trace.shared.js";
import { PLAN_MARKS, planCount, planProgress, planStepLabel } from "./plan.logic.js";
import type { PlanSkin } from "./plan.styles.js";

/** One step of a plan. Every step is listed from the start; a step with no flag is done. */
export interface PlanItem {
  /** Stable identity, used as the row's key. Falls back to the index. */
  id?: string | number;
  /** The step, as the agent wrote it: "Update the page metadata". One line. */
  title: string;
  /** A short trailing value: a count, a duration. */
  detail?: string | number;

  // Status (precedence: error, then running, then pending; none is done).
  /** The step is the one in progress. It looks running only while the `Plan` is `running`. */
  running?: boolean;
  /** The step failed: its line takes the destructive ink. Say so in `title`: "Failed to update the metadata". */
  error?: boolean;
  /** The step has not started: its line recedes. */
  pending?: boolean;

  /** Replaces the step's composed accessible name ("title, detail, state word"). */
  accessibilityLabel?: string;
}

/**
 * The steps an agent settled on before it started, under one line that counts progress.
 * FILL: it spans the parent it is given.
 */
export interface PlanProps {
  /** The job the plan does: "Fix the failing build". One line. */
  title: string;
  /** Every step, in order, from the first update on. */
  steps: readonly PlanItem[];
  /** Replaces the computed count ("2 of 4 done") on the plan line, for example to translate it. */
  detail?: string | number;
  /** The plan line's leading kit glyph. @default "route" */
  icon?: IconName;

  // Status of the plan line (precedence: error, then running; none is at rest).
  /** The agent is working through the plan now: the plan line and the step in progress take the running treatment and report busy. Pass it only while the reply streams. */
  running?: boolean;
  /** The plan failed: the plan line takes the destructive ink, so the failure shows while folded. */
  error?: boolean;

  // Disclosure.
  /** Controlled open state. When passed, the plan no longer opens or folds by itself. */
  open?: boolean;
  /** Keep the plan open once every step is done, until the reader folds it. @default false */
  defaultOpen?: boolean;
  /** Called with the reader's choice when they open or fold the plan. */
  onOpenChange?: (open: boolean) => void;
  /** The reader cannot open or fold the plan: its line ignores presses and is skipped by Tab. The follow rule still opens and folds it. */
  disabled?: boolean;

  /** Content under the steps while open: a short rationale, an Approve button. A text child is drawn in the panel's note text. */
  children?: ReactNode;

  /** Replaces the plan line's composed accessible name (title, then the count). */
  accessibilityLabel?: string;
  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width. */
  style?: LayoutStyle;
}

export function createPlan(skin: PlanSkin) {
  return function Plan({
    title, steps, detail, icon = "route", running, error, open, defaultOpen,
    onOpenChange, disabled, accessibilityLabel, testID, style, children,
  }: PlanProps) {
    const { tokens } = useTheme();
    const stepPart = useAnatomyPart("Step");
    const statuses = steps.map(statusOf);
    const { done, total } = planCount(statuses);
    const [expanded, setExpanded] = useLiveDisclosure({
      open, defaultOpen, onOpenChange, live: true, running: done < total,
    });
    const working = statusOf({ running, error }) === "running";
    return (
      <TraceLine title={title} detail={detail ?? (total ? planProgress(done, total) : undefined)}
        icon={icon} running={running} error={error} open={expanded} onOpenChange={setExpanded}
        disabled={disabled} accessibilityLabel={accessibilityLabel} testID={testID} style={style}>
        {total > 0 && (
          <Trace>
            {steps.map((step, index) => {
              const status = statuses[index]!;
              return (
                <AnatomyPart key={step.id ?? index} part={index === 0 ? stepPart : undefined}>
                  <TraceLine title={step.title} detail={step.detail}
                    icon={PLAN_MARKS[status]} running={working && status === "running"}
                    error={status === "error"} pending={status === "pending"}
                    accessibilityLabel={step.accessibilityLabel ?? planStepLabel(step.title, step.detail, status)} />
                </AnatomyPart>
              );
            })}
          </Trace>
        )}
        {Children.map(children, child => typeof child === "number" || (typeof child === "string" && child !== "")
          ? <Text style={skin.noteText(tokens)}>{child}</Text>
          : child)}
      </TraceLine>
    );
  };
}
