import type { ReactNode } from "react";
import type { LayoutStyle } from "../../style/index.js";

import { Button as WebButton } from "../../atoms/button/button.js";
import { Icon } from "../../atoms/icon/icon.js";
import { Popover as WebPopover } from "../../atoms/popover/popover.js";
import { Progress as WebProgress } from "../../atoms/progress/progress.js";
import { Text, View, useControllableState, useHugStyle, useTheme } from "../../style/index.js";
import { LIST_ITEM, listProps } from "../../style/list-semantics.js";
import { CELL_AXIS, LayoutAxisProvider } from "../../style/sizing.js";
import { contextLabel, contextPercent, contextTotals, formatCompact, type ContextState } from "./context-meter.logic.js";
import type { ContextMeterSkin } from "./context-meter.styles.js";

/** One row of the breakdown. */
export interface ContextMeterItem {
  /** What is counted: "Input", "Output", "Reasoning". */
  label: string;
  /** The count, in tokens. */
  value: number;
  /** A part of the row above it, drawn indented: reasoning is part of output. */
  nested?: boolean;
}

/** How much of the model's context window the conversation uses. HUG. */
export interface ContextMeterProps {
  /** Tokens in the window now: the input plus the output of the latest step that reported usage. */
  used: number;
  /** The window's size in tokens, for the model in use. */
  limit: number;
  /** The breakdown rows, in order. Without them the card shows the bar alone. */
  items?: readonly ContextMeterItem[];
  /** Content under the rows: a sentence of advice, a Button that starts a new chat. */
  children?: ReactNode;
  /** How a count is written. @default the kit's compact form: 8420 is "8.4k" */
  formatValue?: (value: number) => string;

  // State (pick one; none is the resting meter). Precedence: `full`, then `warning`.
  /** The window is nearly full: a warning glyph on the control, the warning tone on the bar. */
  warning?: boolean;
  /** The window is full: the destructive control, the destructive tone on the bar. */
  full?: boolean;

  /** Controlled open state of the card. */
  open?: boolean;
  /** Initial open state when uncontrolled. @default false */
  defaultOpen?: boolean;
  /** Called when the reader, the pointer or the focus opens or closes the card. */
  onOpenChange?: (open: boolean) => void;
  /** The control ignores input, is skipped by Tab and opens no card. */
  disabled?: boolean;

  /** Replaces the control's composed accessible name ("8% context"). */
  accessibilityLabel?: string;
  /** E2E hook forwarded to the root. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width. */
  style?: LayoutStyle;
}

export function stateOf(p: Pick<ContextMeterProps, "full" | "warning">): ContextState {
  if (p.full) return "full";
  if (p.warning) return "warning";
  return "default";
}

interface ContextMeterParts {
  Button?: typeof WebButton;
  Popover?: typeof WebPopover;
  Progress?: typeof WebProgress;
}

export function createContextMeter(skin: ContextMeterSkin, parts: ContextMeterParts = {}) {
  const Button = parts.Button ?? WebButton;
  const Popover = parts.Popover ?? WebPopover;
  const Progress = parts.Progress ?? WebProgress;
  return function ContextMeter(props: ContextMeterProps) {
    const { used, limit, items, children, disabled, formatValue = formatCompact } = props;
    const [open, setOpen] = useControllableState(props.open, props.defaultOpen ?? false, props.onOpenChange);
    const { tokens } = useTheme();
    const hug = useHugStyle();
    const state = stateOf(props);
    const full = state === "full";
    const warning = state === "warning";
    const percent = contextPercent(used, limit);
    return (
      <Popover title="Context" opensOnHover={!disabled} open={!disabled && open}
        onOpenChange={props.open === undefined || props.onOpenChange ? setOpen : undefined}
        style={[hug, props.style]} testID={props.testID}
        trigger={<Button small outline={!full} destructive={full} disabled={disabled}
          expanded={!disabled && open} haspopup="dialog"
          onPress={() => { if (!open) setOpen(true); }}
          accessibilityLabel={props.accessibilityLabel ?? contextLabel(percent, state, true)}
          iconLeft={state === "default" ? undefined : <Icon alertTriangle size={14} warning={warning} decorative />}>
          {contextLabel(percent, state, false)}
        </Button>}>
        <LayoutAxisProvider value={CELL_AXIS}>
          <View style={{ gap: skin.bodyGap }}>
            <Progress small warning={warning} danger={full} value={percent / 100} accessibilityLabel="Context used"
              showValue status={full ? "Full" : warning ? "Nearly full" : undefined}>
              {contextTotals(used, limit, formatValue)}
            </Progress>
            {!!items?.length && <View {...listProps({ label: "Context breakdown" })} style={{ gap: skin.rowGap }}>
              {items.map((item, index) => (
                <View key={index} {...LIST_ITEM} style={{
                  flexDirection: "row", justifyContent: "space-between", gap: skin.bodyGap,
                  paddingStart: item.nested ? skin.nestedInset : 0,
                }}>
                  <Text style={skin.label(tokens, item.nested)}>{item.label}</Text>
                  <Text style={skin.value(tokens, item.nested)}>{formatValue(item.value)}</Text>
                </View>
              ))}
            </View>}
            {children}
          </View>
        </LayoutAxisProvider>
      </Popover>
    );
  };
}
