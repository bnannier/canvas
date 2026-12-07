import type { GestureResponderEvent } from "react-native";
import type { ComponentType } from "react";
import { Text, View, useTheme, type LayoutStyle } from "../../style/index.js";
import { AnatomyPart, AnatomyScope, useAnatomyPart, type AnatomyTarget } from "../../style/anatomy.js";
import { COPY_WORDS, useCopy } from "../../style/clipboard.js";
import { devWarn } from "../../style/dev-warn.js";
import { LIST_ITEM, listProps } from "../../style/list-semantics.js";
import { useControllableState } from "../../style/use-controllable-state.js";
import type { ButtonProps } from "../../atoms/button/button.shared.js";
import type { SwitchProps } from "../../atoms/switch/switch.shared.js";
import type { CardProps } from "../card/card.shared.js";
import { createBadge } from "../../atoms/badge/badge.shared.js";
import { Icon } from "../../atoms/icon/icon.js";
import { copyName, copyText, duplicateNames, MASK } from "./environment-variables.logic.js";
import { requiredSkin, type EnvironmentVariablesSkin } from "./environment-variables.styles.js";

/** One variable: its name, its value and whether the project needs it. */
export interface EnvironmentVariablesItem {
  /** The variable's name, shown left to right in the code face. Unique within the card. */
  name: string;
  /**
   * The value. Masked until the card shows values, but the mask is only visual: the value
   * is in your app's memory. Send a placeholder for a secret the reader must not have.
   */
  value: string;
  /** Marks the variable as needed with a Required badge. */
  required?: boolean;
  /** The exact text this row's copy button writes, in place of the one the card derives. */
  copyValue?: string;
  /** Replaces this row's copy button name ("Copy the value of DATABASE_URL"), to localise it. */
  copyLabel?: string;
}

export interface EnvironmentVariablesProps {
  /** The variables, one row each, in order. */
  items: readonly EnvironmentVariablesItem[];
  /** The card's heading. Default "Environment variables". Also names the list of rows. */
  title?: string;

  // Reveal.
  /** Whether every value is shown. Omit for uncontrolled use. */
  showValues?: boolean;
  /** Whether values start shown, uncontrolled. Default false. */
  defaultShowValues?: boolean;
  /** Called with true when values are shown and false when hidden, in both modes. */
  onShowValuesChange?: (show: boolean) => void;

  // Copy.
  /** Draws a copy button on every row. Off by default. */
  copy?: boolean;
  // What a copy button writes (pick one; default is the value). Precedence when more
  // than one is passed: copiesExport, then copiesName.
  /** Copies a shell line, export NAME='value', with single quotes in the value escaped. */
  copiesExport?: boolean;
  /** Copies the variable's name. */
  copiesName?: boolean;
  /** Called with the copied text when a copy button is pressed, before the clipboard write. */
  onCopy?: (text: string, event: GestureResponderEvent) => void;

  // Words.
  /** The switch's label. Default "Show values". */
  showValuesLabel?: string;
  /** The badge on a required row. Default "Required". */
  requiredLabel?: string;
  /** What a screen reader hears for a masked value. Default "Hidden". */
  maskedLabel?: string;

  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width: the parent layout container provides the bounds. */
  style?: LayoutStyle;
}

export function copiesOf(p: Pick<EnvironmentVariablesProps, "copiesExport" | "copiesName">) {
  if (p.copiesExport) return "copiesExport";
  if (p.copiesName) return "copiesName";
  return null;
}

const RequiredBadge = createBadge(requiredSkin);
type Parts = { Card: ComponentType<CardProps>; Switch: ComponentType<SwitchProps>; Button: ComponentType<ButtonProps> };

export function createEnvironmentVariables(skin: EnvironmentVariablesSkin, { Card, Switch, Button }: Parts) {
  function CopyButton({ item, copies, onCopy }: {
    item: EnvironmentVariablesItem;
    copies: ReturnType<typeof copiesOf>;
    onCopy: EnvironmentVariablesProps["onCopy"];
  }) {
    const { state, copy } = useCopy("EnvironmentVariables");
    const { tokens } = useTheme();
    function press(event: GestureResponderEvent) {
      const text = copyText(item, copies);
      onCopy?.(text, event);
      copy(text, onCopy != null);
    }
    return <Button ghost icon tinyIcon onPress={press}
      accessibilityLabel={state === "idle" ? item.copyLabel ?? copyName(item.name, copies) : COPY_WORDS[state]}
      iconLeft={<Icon copy={state === "idle"} check={state === "copied"} x={state === "failed"} decorative size={12} color={tokens["muted-foreground"]} />} />;
  }

  return function EnvironmentVariables(props: EnvironmentVariablesProps) {
    const { items, title = "Environment variables", showValuesLabel = "Show values",
      requiredLabel = "Required", maskedLabel = "Hidden" } = props;
    const [shown, setShown] = useControllableState(props.showValues, props.defaultShowValues ?? false, props.onShowValuesChange);
    const copies = copiesOf(props);
    devWarn(!!props.copiesExport && !!props.copiesName, "[canvas] <EnvironmentVariables />: multiple copy formats were passed; using copiesExport.");
    for (const name of duplicateNames(items)) {
      devWarn(true, `[canvas] <EnvironmentVariables />: duplicate variable name "${name}".`);
    }
    const { tokens } = useTheme();
    const ink = { color: tokens.foreground };
    const muted = { color: tokens["muted-foreground"] };
    const titlePart = useAnatomyPart("Title");
    const switchPart = useAnatomyPart("Show values");
    const rowPart = useAnatomyPart("Row");
    const namePart = useAnatomyPart("Name");
    const requiredPart = useAnatomyPart("Required");
    const valuePart = useAnatomyPart("Value");
    const copyPart = useAnatomyPart("Copy");

    return (
      <AnatomyScope>
        <Card compact outlined testID={props.testID} style={[skin.frame, props.style]}>
          <View style={skin.header}>
            <Text {...titlePart} role="heading" aria-level={3} style={[skin.title, ink]} numberOfLines={1}>{title}</Text>
            <View {...switchPart} style={skin.toggle}>
              <Icon eye={shown} eyeOff={!shown} size={14} decorative color={muted.color} />
              <Switch small checked={shown} onValueChange={setShown} accessibilityLabel={showValuesLabel} />
            </View>
          </View>
          {items.length > 0 && <View {...listProps({ label: title })}>
            {items.map((item, index) => {
              const first = (part: AnatomyTarget | undefined) => index === 0 ? part : undefined;
              return (
                <View key={`${index}-${item.name}`} {...LIST_ITEM} {...first(rowPart)} style={[skin.row, { borderColor: tokens.border }]}>
                  <View style={skin.nameGroup}>
                    <Text {...first(namePart)} numberOfLines={1} style={[skin.name, ink]}>{item.name}</Text>
                    {item.required && <AnatomyPart part={first(requiredPart)}><RequiredBadge secondary>{requiredLabel}</RequiredBadge></AnatomyPart>}
                  </View>
                  <View style={skin.valueGroup}>
                    {shown ? (
                      <Text {...first(valuePart)} selectable numberOfLines={1} style={[skin.value, muted]}>{item.value}</Text>
                    ) : (
                      <View {...first(valuePart)} role="img" accessible accessibilityRole="image" aria-label={maskedLabel} accessibilityLabel={maskedLabel} style={{ flexShrink: 1 }}>
                        <Text aria-hidden importantForAccessibility="no-hide-descendants" numberOfLines={1} style={[skin.value, muted]}>{MASK}</Text>
                      </View>
                    )}
                    {props.copy && <AnatomyPart part={first(copyPart)}><CopyButton item={item} copies={copies} onCopy={props.onCopy} /></AnatomyPart>}
                  </View>
                </View>
              );
            })}
          </View>}
        </Card>
      </AnatomyScope>
    );
  };
}
