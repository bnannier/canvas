import type { GestureResponderEvent } from "react-native";
import type { IconName } from "../../atoms/icon/icon.glyphs.js";
import type { LayoutStyle } from "../../style/index.js";
import { AnatomyPart, useAnatomyPart } from "../../style/anatomy.js";
import { useLiveDisclosure } from "../../style/use-live-disclosure.js";
import { Trace, TraceLine } from "../trace/trace.js";

/** One step the agent took for a task. Steps exist only once taken, so a step is never pending. */
export interface TaskItem {
  /** Stable identity, used as the row's key. Falls back to the index, which is safe while steps only append. */
  id?: string | number;
  /** The step in the past tense, or the present while it runs: "Read app/page.tsx". One line. */
  title: string;
  /** A short trailing value: a count, a duration, a diff stat. */
  detail?: string | number;
  /** The leading kit glyph, inked by the step's status. */
  icon?: IconName;
  /** The step is in progress: its title takes the running treatment and reports busy. */
  running?: boolean;
  /** The step failed: its line takes the destructive ink. Say so in `title`. */
  error?: boolean;
  /** Where the step links, for example the file it opened. A real anchor on the web. */
  href?: string;
  /** With `href`: open in the system browser on every platform. */
  external?: boolean;
  /** Press handler. Alone it makes the step a button; with `href` it receives the link's press first. */
  onPress?: (event: GestureResponderEvent) => void;
  /** Replaces the step's composed accessible name. */
  accessibilityLabel?: string;
}

/**
 * One task of an agent's work: a line that opens onto the steps taken for it so far.
 * FILL: it spans the parent it is given. Several tasks of one reply go in one `Trace`.
 */
export interface TaskProps {
  /** The task, in the present tense while it runs and the past once done: "Updating the page metadata". */
  title: string;
  /** A short trailing value on the task line, for example "3 files". */
  detail?: string | number;
  /** The task line's leading kit glyph, kept in every status. */
  icon?: IconName;
  /** The steps taken so far, in order. With none, the task is a plain line. */
  steps?: readonly TaskItem[];

  // Status (precedence: error, then running; none is done).
  /** The task is in progress: its title takes the running treatment, it reports busy, and it opens. */
  running?: boolean;
  /** The task failed: its line takes the destructive ink and it opens onto its steps. */
  error?: boolean;

  // Disclosure.
  /** Controlled open state. When passed, the task no longer opens or folds by itself. */
  open?: boolean;
  /** Initial open state when uncontrolled, for a task that is neither running nor failed. @default false */
  defaultOpen?: boolean;
  /** Called with the reader's choice when they open or fold the task. */
  onOpenChange?: (open: boolean) => void;
  /** The reader cannot open or fold the task: its line ignores presses and is skipped by Tab. The follow rule still opens and folds it. */
  disabled?: boolean;

  /** Replaces the task line's composed accessible name (title, then detail). */
  accessibilityLabel?: string;
  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width. */
  style?: LayoutStyle;
}

/** One task of an agent's work, with a disclosure for the steps taken so far. */
export function Task({
  steps, open, defaultOpen, onOpenChange, running, error, disabled, ...line
}: TaskProps) {
  const [shown, setShown] = useLiveDisclosure({ open, defaultOpen, onOpenChange, live: true, running: running || error });
  const stepPart = useAnatomyPart("Step");
  return (
    <TraceLine {...line} running={running} error={error} disabled={disabled} open={shown} onOpenChange={setShown}>
      {steps && steps.length > 0 && (
        <Trace>
          {steps.map(({ id, ...step }, index) => (
            <AnatomyPart key={id ?? index} part={index === 0 ? stepPart : undefined}>
              <TraceLine {...step} />
            </AnatomyPart>
          ))}
        </Trace>
      )}
    </TraceLine>
  );
}
