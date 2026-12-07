import type { ReactElement, ReactNode } from "react";
import type { LayoutStyle } from "../../style/sizing.js";
import type { DropdownProps, DropdownItem } from "../../atoms/dropdown/dropdown.js";
import { useControllableState } from "../../style/use-controllable-state.js";

/** One choice in a ModelSelector: a model, an effort level, a mode. */
export interface ModelSelectorOption {
  /** The stored value the app reads and sends: a model id, an effort level. */
  value: string;
  /** The text on the row and, while it is chosen, on the trigger. */
  label: string;
  /**
   * The heading of the group this option belongs to, such as its provider. A heading is drawn
   * wherever the group changes from the option before, so list each group's options together.
   */
  group?: string;
  /** A muted second line under the label, such as "Best for long reasoning". */
  description?: string;
  /** A short muted trailing value, such as "200k" or "Preview". */
  detail?: string;
  /**
   * A small app-owned node before the label, such as a provider logo: hidden from assistive
   * technology, never tinted, drawn in a 20 px box. The kit ships no logo.
   */
  mark?: ReactNode;
  /** The option cannot be picked, as for a model the plan does not include. */
  disabled?: boolean;
}

export interface ModelSelectorProps {
  /** The choices, top to bottom. */
  options: readonly ModelSelectorOption[];

  // Selection
  /** The chosen option's `value` (CONTROLLED). Omit for uncontrolled use. */
  value?: string;
  /** The initially chosen `value`. Without it and without `value`, the first enabled option. */
  defaultValue?: string;
  /** Called with the newly chosen `value`. Picking the chosen option again calls nothing. */
  onValueChange?: (value: string) => void;

  // Text
  /**
   * The setting's name ("Model", "Effort"): it names the menu, and with the chosen option's
   * label names the trigger ("Model: GPT-5"). Defaults to "Model".
   */
  label?: string;
  /** Write the setting's name on the trigger too: "Effort: Medium" in place of "Medium". */
  labeled?: boolean;
  /** Trigger text while no option is chosen (a `value` that matches none). Defaults to `label`. */
  placeholder?: string;
  /** Overrides the trigger's accessible name. It must contain the trigger's visible text; one that does not is ignored and the trigger is named by its text (Dropdown's `triggerLabel` rule). */
  accessibilityLabel?: string;

  // Menu
  /** Controlled open state. Omit for uncontrolled use. */
  open?: boolean;
  /** The initial open state for uncontrolled use. */
  defaultOpen?: boolean;
  /** Called with the next open state on every open and close. */
  onOpenChange?: (open: boolean) => void;
  /** Align the menu's trailing edge with the trigger's, for a trigger at the end of a row. */
  end?: boolean;
  /** The trigger is inert and the menu never opens, as while a reply streams. */
  disabled?: boolean;

  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only: never a restyle and never a width. */
  style?: LayoutStyle;
}

export function firstEnabled(options: readonly ModelSelectorOption[]) {
  return options.find(option => !option.disabled)?.value;
}

export function itemsOf(options: readonly ModelSelectorOption[], current?: string): DropdownItem[] {
  return options.map(({ group, ...option }, index) => ({
    ...option,
    selected: option.value === current,
    sectionBefore: group !== options[index - 1]?.group ? group : undefined,
  }));
}

export function triggerText(options: readonly ModelSelectorOption[], current: string | undefined, label: string, labeled?: boolean, placeholder?: string) {
  const chosen = options.find(option => option.value === current);
  const name = chosen ? `${label}: ${chosen.label}` : label;
  const text = chosen ? (labeled ? name : chosen.label) : placeholder ?? label;
  return { name, text };
}

export function createModelSelector(Dropdown: (props: DropdownProps) => ReactElement) {
  return function ModelSelector(props: ModelSelectorProps) {
    const { options, label = "Model", onValueChange } = props;
    const [value, setValue] = useControllableState(props.value, props.defaultValue ?? firstEnabled(options));
    const [open, setOpen] = useControllableState(props.open, props.defaultOpen ?? false, props.onOpenChange);
    const trigger = triggerText(options, value, label, props.labeled, props.placeholder);
    return (
      <Dropdown
        trigger={trigger.text}
        triggerLabel={props.accessibilityLabel ?? trigger.name}
        accessibilityLabel={label}
        items={itemsOf(options, value)}
        open={open}
        onOpenChange={props.open === undefined ? setOpen : props.onOpenChange}
        onSelect={(_item, index) => {
          const next = options[index].value;
          if (next !== value) {
            setValue(next);
            onValueChange?.(next);
          }
        }}
        alignEnd={props.end}
        disabled={props.disabled}
        testID={props.testID}
        style={props.style}
      />
    );
  };
}
